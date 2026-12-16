// "Delete session" in the sidebar session menu. Package-local chunk of
// @local/dsh-mobile-composer, loaded on demand by client.js through
// require.async. Self-contained: it may require only platform modules, never
// another client*.js file.
//
// The entry sits last in the row's ⋯ menu, after Archive, through the stock
// context-menu registry (ctx.contextMenus). The right-click session menu of
// client.views.js shows its own entry, which calls window.__mcdDeleteSession. After a confirmation it posts the id to the
// Host route in session-delete.js, which archives the Session, then removes
// its files.
//
// A Session that was loaded in the server when it was deleted stays in the
// server's memory, and so in the archived list and search, until restart. The
// Host keeps those ids as tombstones; this chunk reads them and hides their
// sidebar rows and search results. Rows carry no session id in the DOM, so a
// hidden row-action entry stamps data-mcd-session on its row.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.delete.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const DELETE_URL = 'api/mobile-composer/delete-session';
    const LIST_URL = 'api/mobile-composer/deleted-sessions';
    const ROW_ATTR = 'data-mcd-session';

    let deleted = new Set();
    let style = null;
    const render = () => {
      if (style === null) return;
      const rules = ['.mcd-stamp{display:none}'];
      for (const id of deleted) rules.push('[role="treeitem"][' + ROW_ATTR + '="' + CSS.escape(id) + '"]{display:none!important}');
      style.textContent = rules.join('\n');
      hideSearchResults();
    };
    const remember = (ids) => {
      let changed = false;
      for (const id of ids) {
        if (typeof id === 'string' && !deleted.has(id)) {
          deleted.add(id);
          changed = true;
        }
      }
      if (changed) render();
    };
    const refresh = async () => {
      try {
        const response = await fetch(new URL(LIST_URL, document.baseURI), { credentials: 'include', cache: 'no-store' });
        if (!response.ok) return;
        const body = await response.json();
        deleted = new Set();
        remember(Array.isArray(body?.sessionIds) ? body.sessionIds : []);
        render();
      } catch (error) {
        console.warn('[dsh-mobile-composer] deleted-session list unavailable', error);
      }
    };

    // Search result rows carry their Session id only in React props.
    const fiberOf = (el) => {
      const key = Object.keys(el).find((k) => k.startsWith('__reactFiber$'));
      return key === undefined ? undefined : el[key];
    };
    const resultIdOf = (row) => {
      for (let f = fiberOf(row), depth = 0; f && depth < 12; f = f.return, depth++) {
        const result = f.memoizedProps?.result;
        if (result && typeof result.id === 'string') return result.id;
      }
      return undefined;
    };
    function hideSearchResults() {
      if (deleted.size === 0) return;
      for (const row of document.querySelectorAll('[class*="searchResultRow"]')) {
        const id = resultIdOf(row);
        if (id !== undefined && deleted.has(id)) row.style.display = 'none';
      }
    }

    const openSessionId = () =>
      document.querySelector('.pI_x6G_centerCol [data-mcomp-session]')?.getAttribute('data-mcomp-session') ?? null;

    const deleteSession = async (ctx, sessionId, title) => {
      const name = title ? '"' + title + '"' : 'this session';
      const ok = window.confirm(
        'Delete ' + name + '?\n\nThe conversation is removed from disk for good. Archive keeps it; delete does not. This cannot be undone.',
      );
      if (!ok) return;
      const wasOpen = openSessionId() === sessionId;
      let body = {};
      let status = 0;
      try {
        const response = await fetch(new URL(DELETE_URL, document.baseURI), {
          method: 'POST',
          credentials: 'include',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ sessionId }),
        });
        status = response.status;
        body = await response.json().catch(() => ({}));
      } catch (error) {
        body = { error: error instanceof Error ? error.message : String(error) };
      }
      if (status !== 200 || body.ok !== true) {
        window.alert('Could not delete the session: ' + (body.error ?? 'HTTP ' + status));
        return;
      }
      remember(body.deleted ?? [sessionId]);
      if (wasOpen) {
        try {
          ctx.get('uiWorkspace')?.startSession();
        } catch (error) {
          console.warn('[dsh-mobile-composer] could not leave the deleted session', error);
        }
      }
    };

    function RowStamp({ sessionId }) {
      const ref = React.useRef(null);
      React.useLayoutEffect(() => {
        const row = ref.current?.closest('[role="treeitem"]');
        if (row == null) return undefined;
        row.setAttribute(ROW_ATTR, String(sessionId));
        return () => row.removeAttribute(ROW_ATTR);
      }, [sessionId]);
      return h('span', { ref, className: 'mcd-stamp', 'aria-hidden': true });
    }

    function installDelete(ctx) {
      ctx.effect(() => {
        style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/delete';
        document.head.appendChild(style);
        render();
        void refresh();
        const observer = new MutationObserver(() => hideSearchResults());
        observer.observe(document.body, { subtree: true, childList: true });
        return () => {
          observer.disconnect();
          style.remove();
          style = null;
        };
      }, 'dsh-mobile-composer: deleted-session hiding');

      ctx.effect(
        () =>
          ctx.slots.inject('sidebar.workspaces.session.row.action', () =>
            ctx.slots.register(
              { name: 'sidebar.workspaces.session.row.action', id: 'mobile-composer-delete-stamp', order: 1001, label: 'Session id for delete' },
              RowStamp,
            ),
          ),
        'dsh-mobile-composer: delete row stamp',
      );

      // The right-click session menu of client.views.js calls this directly.
      ctx.effect(() => {
        const run = (sessionId, title) => deleteSession(ctx, sessionId, title);
        window.__mcdDeleteSession = run;
        return () => {
          if (window.__mcdDeleteSession === run) delete window.__mcdDeleteSession;
        };
      }, 'dsh-mobile-composer: delete for the session menu');

      const menus = ctx.get('contextMenus');
      if (menus === undefined) {
        console.warn('[dsh-mobile-composer] context menus unavailable; Delete session not added');
        return;
      }
      ctx.effect(
        () =>
          menus.register({
            id: 'session.mobile-composer-delete',
            target: 'session',
            order: 700,
            resolve: ({ sessionId, displayTitle }) => [
              {
                id: 'delete',
                label: 'Delete session',
                icon: { key: 'workspace.delete' },
                danger: true,
                separatorBefore: true,
                afterContent: true,
                run: () => {
                  void deleteSession(ctx, sessionId, displayTitle);
                },
              },
            ],
          }),
        'dsh-mobile-composer: delete session menu',
      );
    }

    return { installDelete };
  },
});
