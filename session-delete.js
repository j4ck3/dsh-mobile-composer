// Host half of "Delete session": removes a Session's history from disk.
//
// DSH only archives Sessions. This adds two routes on the authenticated
// `/api` channel (Connection applies its Host/Origin checks and browser login
// before a route runs):
//
//   POST /api/mobile-composer/delete-session  {"sessionId": "..."}
//   GET  /api/mobile-composer/deleted-sessions
//
// A delete archives the Session first (stopping its turn the way the stock
// archive does), waits for its Agent to go idle, then removes the Session's
// directory under the JSONL store (every log generation and its lock file),
// its projection-cache row and its slot in its Workspace. Subagent Sessions
// spawned by it are removed with it; forks are separate conversations and
// stay.
//
// DSH offers no way for a plugin to unload a Session that is resident in
// memory (one opened since the server started). Such a Session keeps showing
// in the archived list and search until restart, so every deleted id is kept
// in a tombstone file that the browser reads to hide it. On the next start the
// tombstones are settled: files a resident Session wrote back on shutdown are
// removed again, the id leaves the archive set, and the tombstone is dropped.

import { readFile, rename, rm, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';

const DELETE_PATH = '/api/mobile-composer/delete-session';
const LIST_PATH = '/api/mobile-composer/deleted-sessions';
const TOMBSTONE_FILE = 'mobile-composer-deleted-sessions.json';
const SESSION_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const IDLE_WAIT_MS = 10_000;

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

class DeleteError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Session deletion bound to one Host context.
 * @param {import('@deepseek-ai/cordis').Context} ctx - context with sessionPersistence and workspaceRegistry.
 */
function createSessionDeleter(ctx) {
  const persistence = ctx.sessionPersistence;
  const registry = ctx.workspaceRegistry;
  if (typeof persistence?.root !== 'string') throw new Error('session delete needs the JSONL session store (sessionPersistence.root)');
  const root = resolve(persistence.root);
  const tombstonePath = join(dirname(root), 'storages', TOMBSTONE_FILE);
  let tombstones = new Set();
  let chain = Promise.resolve();
  const serial = (operation) => {
    const result = chain.then(operation);
    chain = result.then(() => {}, () => {});
    return result;
  };

  const loadTombstones = async () => {
    try {
      const value = JSON.parse(await readFile(tombstonePath, 'utf8'));
      tombstones = new Set(Array.isArray(value?.sessionIds) ? value.sessionIds.filter((id) => typeof id === 'string' && SESSION_ID.test(id)) : []);
    } catch (error) {
      if (error?.code !== 'ENOENT') ctx.logger.warn('session delete: unreadable tombstone file %s: %s', tombstonePath, error);
      tombstones = new Set();
    }
  };
  const saveTombstones = async () => {
    const temp = tombstonePath + '.tmp';
    await writeFile(temp, JSON.stringify({ sessionIds: [...tombstones] }, null, 2) + '\n', { mode: 0o600 });
    await rename(temp, tombstonePath);
  };

  const liveSession = (id) => ctx.get('sessions')?.get(id);

  /** Every stored and live header, so subagent children can be found. */
  const allHeaders = async () => {
    const headers = new Map();
    for (const snapshot of await persistence.list()) headers.set(snapshot.header.id, snapshot.header);
    for (const session of ctx.get('sessions')?.list() ?? []) headers.set(session.id, session.header);
    return headers;
  };

  /** The Session plus every subagent Session below it, root first. */
  const withSubagents = (headers, rootId) => {
    const children = new Map();
    for (const header of headers.values()) {
      if (header.origin !== 'subagent' || header.parentSession === undefined) continue;
      const list = children.get(header.parentSession) ?? [];
      list.push(header.id);
      children.set(header.parentSession, list);
    }
    const ids = [];
    const queue = [rootId];
    while (queue.length > 0) {
      const id = queue.shift();
      if (ids.includes(id)) continue;
      ids.push(id);
      queue.push(...(children.get(id) ?? []));
    }
    return ids;
  };

  const waitIdle = async (ids) => {
    const agents = ctx.get('agents');
    if (agents === undefined) return;
    const until = Date.now() + IDLE_WAIT_MS;
    for (;;) {
      const running = ids.filter((id) => agents.get(id)?.status === 'running');
      if (running.length === 0) return;
      if (Date.now() > until) throw new DeleteError(409, 'the session is still running; stop it and try again');
      await new Promise((done) => setTimeout(done, 150));
    }
  };

  /** Remove the Session's directory, refusing any path outside the store. */
  const removeFiles = async (id) => {
    const snapshot = await persistence.stat(id);
    const path = snapshot?.location?.path;
    if (typeof path !== 'string') return false;
    const dir = dirname(resolve(path));
    if (dirname(dirname(dir)) !== root || basename(dir) !== id) {
      throw new DeleteError(500, `refusing to delete ${dir}: not a session directory under ${root}`);
    }
    await rm(dir, { recursive: true, force: true });
    return true;
  };

  const forgetDerived = async (id) => {
    for (const workspace of registry.list()) {
      if (typeof workspace.detachSession === 'function') await workspace.detachSession(id);
    }
    const table = ctx.get('sessionProjectionCache')?.table;
    if (table !== undefined && table.get?.(id) !== undefined) await table.delete(id);
  };

  /**
   * Delete one Session and its subagent Sessions.
   * @param {string} sessionId - Session to delete.
   * @returns {Promise<{deleted: string[], resident: string[]}>} removed ids, and those still loaded until restart.
   */
  const deleteSession = (sessionId) =>
    serial(async () => {
      if (typeof sessionId !== 'string' || !SESSION_ID.test(sessionId)) throw new DeleteError(400, 'invalid session id');
      const headers = await allHeaders();
      if (!headers.has(sessionId)) throw new DeleteError(404, `session ${sessionId} not found`);
      const ids = withSubagents(headers, sessionId);
      // The archive hides the Session everywhere and blocks new steps; the
      // stop cancels its turn instead of refusing.
      await registry.archiveSession(sessionId, { stopActivity: true });
      await waitIdle(ids);
      for (const id of ids) tombstones.add(id);
      await saveTombstones();
      const resident = [];
      for (const id of ids) {
        await removeFiles(id);
        await forgetDerived(id);
        if (liveSession(id) !== undefined) resident.push(id);
      }
      ctx.logger.info('session delete: removed %s', ids.join(', '));
      return { deleted: ids, resident };
    });

  /** Finish deletions whose Sessions were still loaded when they ran. */
  const settle = () =>
    serial(async () => {
      await loadTombstones();
      if (tombstones.size === 0) return;
      for (const id of [...tombstones]) {
        if (liveSession(id) !== undefined) continue;
        try {
          await removeFiles(id);
          await forgetDerived(id);
          if (registry.archivedSessionIds.includes(id)) await registry.unarchiveSession(id);
          tombstones.delete(id);
        } catch (error) {
          ctx.logger.warn('session delete: could not settle %s: %s', id, error);
        }
      }
      await saveTombstones();
    });

  return { deleteSession, settle, deletedIds: () => [...tombstones] };
}

/**
 * Mount the delete routes once the session store, Workspace registry and
 * Connection are up.
 * @param {import('@deepseek-ai/cordis').Context} ctx - this plugin's Host context.
 */
export function installSessionDelete(ctx) {
  ctx.inject(['connection', 'sessionPersistence', 'workspaceRegistry'], (inner) => {
    let deleter;
    try {
      deleter = createSessionDeleter(inner);
    } catch (error) {
      inner.logger.warn('session delete disabled: %s', error);
      return;
    }
    const ready = deleter.settle().catch((error) => inner.logger.warn('session delete: startup cleanup failed: %s', error));

    inner.effect(
      () =>
        inner.connection.fetch.register({
          path: DELETE_PATH,
          methods: ['POST'],
          requestBody: 'buffered',
          fetch: async (request) => {
            if (request.method !== 'POST') return json(405, { error: 'POST only' });
            if (!(request.headers.get('content-type') ?? '').startsWith('application/json')) return json(415, { error: 'expected application/json' });
            let body;
            try {
              body = await request.json();
            } catch {
              return json(400, { error: 'invalid JSON body' });
            }
            await ready;
            try {
              return json(200, { ok: true, ...(await deleter.deleteSession(body?.sessionId)) });
            } catch (error) {
              const status = error instanceof DeleteError ? error.status : 500;
              if (status === 500) inner.logger.warn('session delete failed: %s', error);
              return json(status, { ok: false, error: error instanceof Error ? error.message : String(error) });
            }
          },
        }),
      'dsh-mobile-composer: delete-session route',
    );
    inner.effect(
      () =>
        inner.connection.fetch.register({
          path: LIST_PATH,
          methods: ['GET', 'HEAD'],
          requestBody: 'buffered',
          fetch: async () => {
            await ready;
            return json(200, { sessionIds: deleter.deletedIds() });
          },
        }),
      'dsh-mobile-composer: deleted-sessions route',
    );
  });
}
