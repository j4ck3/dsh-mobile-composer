// Session stats in the right sidebar. Package-local chunk of
// @local/dsh-mobile-composer, loaded on demand by client.js through
// require.async. Self-contained: it may require only platform modules, never
// another client*.js file.
//
// Registers a right-sidebar tab type ("Stats") whose body shows, all at once,
// what the composer status pills only showed one hover panel at a time:
//   - activity: turns, steps, tool calls (with every tool by count), LLM and
//     tool time, average time to first token and output speed;
//   - the latest turn: steps, tool calls, wall time and its tools;
//   - tokens: total, cache hit, uncached, cached, cache write and output;
//   - context: share of the window with the system / tools / messages split;
//   - plan usage: every subscription window of every signed-in account.
// Session figures come from the Host's whole-log projections (sessionStats,
// tokenUsage, contextPressure, contextBreakdown). Tool calls are counted from
// the loaded transcript window, so a long or compacted Session marks them as
// a lower bound. Plan usage is read from dsh-plugin-subscriptions' RPC
// endpoints and refreshed every minute while something shows it.
//
// The composer's status row is left as it is; this tab is opened from the
// right sidebar's guide. When the right sidebar is not installed nothing here
// registers.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.stats.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const TAB_ID = '@local/dsh-mobile-composer/stats';
    const TAB_KIND = 'mcomp-stats';
    // Present on <html> while the tab type is registered; the desktop rules in
    // client.js hide the stock status pills only while it is set.
    const READY_ATTR = 'data-mcd-stats';
    const DESKTOP =
      'not ((display-mode: standalone) or (display-mode: fullscreen) or (display-mode: minimal-ui) or ((hover:none) and (pointer:coarse)))';

    const CSS =
      '.mcs{box-sizing:border-box;height:100%;overflow-y:auto;padding:14px 16px 24px;color:var(--dsw-alias-label-primary);font-size:13px;line-height:20px;font-variant-numeric:tabular-nums}' +
      '.mcs-section{padding:12px 0;border-top:1px solid var(--dsw-alias-border-l2)}' +
      '.mcs-section:first-child{border-top:0;padding-top:0}' +
      '.mcs-head{display:flex;align-items:center;gap:8px;margin:0 0 8px;color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:500;letter-spacing:.02em;text-transform:uppercase}' +
      '.mcs-head-value{margin-left:auto;color:var(--dsw-alias-label-primary);font-size:13px;letter-spacing:0;text-transform:none}' +
      '.mcs-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}' +
      '.mcs-tile{min-width:0;padding:8px 10px;border-radius:10px;background:var(--dsw-alias-interactive-bg-hover)}' +
      '.mcs-tile-value{font-size:16px;line-height:22px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.mcs-tile-label{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:16px}' +
      '.mcs-rows{margin:0}' +
      '.mcs-row{display:flex;justify-content:space-between;gap:12px;padding:2px 0}' +
      '.mcs-row dt{color:var(--dsw-alias-label-secondary);min-width:0}' +
      '.mcs-row dd{margin:0;text-align:right;white-space:nowrap}' +
      '.mcs-swatch{display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:2px;background:var(--mcs-tint)}' +
      '.mcs-bar{display:flex;gap:1px;height:6px;margin:4px 0 8px;overflow:hidden;border-radius:999px;background:var(--dsw-alias-border-l2)}' +
      '.mcs-bar>span{flex:none;min-width:2px;height:100%;background:var(--mcs-tint,var(--dsw-alias-label-tertiary))}' +
      '.mcs-meter{display:flex;align-items:center;gap:10px;margin:0 0 8px}' +
      '.mcs-meter-text{display:flex;flex-direction:column;min-width:0}' +
      '.mcs-meter-big{font-size:16px;line-height:22px;font-weight:600}' +
      '.mcs-meter-sub{color:var(--dsw-alias-label-tertiary);font-size:12px;line-height:16px}' +
      '.mcs-ring{flex:none;display:block}' +
      '.mcs-ring .mcs-track{fill:none;stroke:var(--dsw-alias-border-l3)}' +
      '.mcs-ring .mcs-fill{fill:none;stroke:currentColor;stroke-linecap:round}' +
      '.mcs-account{margin:10px 0 4px;color:var(--dsw-alias-label-secondary);font-size:12px;display:flex;gap:6px;align-items:baseline;flex-wrap:wrap}' +
      '.mcs-account b{color:var(--dsw-alias-label-primary);font-weight:600}' +
      '.mcs-window{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 12px;margin:6px 0}' +
      '.mcs-window-bar{grid-column:1/-1;height:4px;border-radius:999px;background:var(--dsw-alias-border-l2);overflow:hidden}' +
      '.mcs-window-bar>span{display:block;height:100%;background:var(--dsw-alias-label-tertiary)}' +
      '.mcs-window[data-level="high"] .mcs-window-bar>span{background:#e0a246}' +
      '.mcs-window[data-level="full"] .mcs-window-bar>span{background:#e5534b}' +
      '.mcs-tools{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px}' +
      '.mcs-chip{padding:1px 8px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:12px;line-height:20px;white-space:nowrap}' +
      '.mcs-chip b{color:var(--dsw-alias-label-primary);font-weight:500;margin-left:4px}' +
      '.mcs-muted{color:var(--dsw-alias-label-tertiary)}' +
      '.mcs-refresh{margin-left:auto;padding:0 6px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;cursor:pointer;text-transform:none;letter-spacing:0}' +
      '.mcs-refresh:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}' +
      // Composer button: two small rings, desktop only.
      '.mcs-open{display:none}' +
      '@media ' + DESKTOP + '{' +
      '.mcs-open{order:1;display:inline-flex;align-items:center;gap:6px;height:26px;padding:0 7px;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;font-variant-numeric:tabular-nums;cursor:pointer}' +
      '.mcs-open:hover,.mcs-open[aria-pressed="true"]{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}' +
      '.mcs-open:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}' +
      '.mcs-open-item{display:inline-flex;align-items:center;gap:4px}' +
      '}';

    // ---- formatting ---------------------------------------------------------
    const GROUPED = new Intl.NumberFormat('en-US');
    const grouped = (n) => GROUPED.format(Math.round(n));
    const compact = (n) => {
      if (!Number.isFinite(n)) return '–';
      if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B';
      if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M';
      if (n >= 1e3) return (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K';
      return String(Math.round(n));
    };
    const duration = (ms) => {
      if (!Number.isFinite(ms) || ms <= 0) return '–';
      const s = ms / 1000;
      if (s < 60) return s.toFixed(1) + 's';
      const m = Math.floor(s / 60);
      if (m < 60) return m + 'm ' + Math.round(s % 60) + 's';
      return Math.floor(m / 60) + 'h ' + (m % 60) + 'm';
    };
    const untilReset = (at) => {
      if (!Number.isFinite(at)) return '';
      const ms = at - Date.now();
      if (ms <= 0) return 'resetting';
      const mins = Math.round(ms / 60000);
      if (mins < 60) return mins + 'm';
      const hours = Math.floor(mins / 60);
      if (hours < 24) return hours + 'h ' + (mins % 60) + 'm';
      return Math.floor(hours / 24) + 'd ' + (hours % 24) + 'h';
    };
    const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 1000) / 10 : 0);

    // ---- pieces -------------------------------------------------------------
    // Progress ring drawn like the stock context meter: circle r=5.5 in a 14
    // box, 2px stroke, arc from 12 o'clock. `size` scales it.
    function Ring({ percent, size = 14 }) {
      const r = 5.5;
      const c = 2 * Math.PI * r;
      const p = Math.max(0, Math.min(100, Number(percent) || 0));
      return h(
        'svg',
        { className: 'mcs-ring', viewBox: '0 0 14 14', width: size, height: size, 'aria-hidden': true },
        h('circle', { className: 'mcs-track', cx: 7, cy: 7, r, strokeWidth: 2 }),
        p > 0 &&
          h('circle', {
            className: 'mcs-fill',
            cx: 7,
            cy: 7,
            r,
            strokeWidth: 2,
            strokeDasharray: (c * p) / 100 + ' ' + c,
            transform: 'rotate(-90 7 7)',
          }),
      );
    }
    const Section = ({ title, value, extra, children }) =>
      h(
        'section',
        { className: 'mcs-section' },
        h('h3', { className: 'mcs-head' }, title, value != null && h('span', { className: 'mcs-head-value' }, value), extra),
        children,
      );
    const Tile = ({ value, label }) =>
      h('div', { className: 'mcs-tile' }, h('div', { className: 'mcs-tile-value', title: String(value) }, value), h('div', { className: 'mcs-tile-label' }, label));
    const Rows = ({ rows }) =>
      h(
        'dl',
        { className: 'mcs-rows' },
        rows.filter(Boolean).map(([term, value, tint]) =>
          h(
            'div',
            { className: 'mcs-row', key: term },
            h('dt', null, tint && h('span', { className: 'mcs-swatch', style: { '--mcs-tint': tint } }), term),
            h('dd', null, value),
          ),
        ),
      );
    const ToolChips = ({ tools }) =>
      tools.length === 0
        ? null
        : h(
            'div',
            { className: 'mcs-tools' },
            tools.map(([name, n]) => h('span', { className: 'mcs-chip', key: name }, name, h('b', null, n))),
          );

    // ---- transcript-derived figures -----------------------------------------
    // Walks the loaded window once: counts every assistant step and its
    // tool-call blocks, overall and for the latest turn.
    function scanNodes(nodes) {
      const all = new Map();
      const turnTools = new Map();
      let steps = 0;
      let tools = 0;
      let lastTurn = null;
      let turnSteps = 0;
      let turnCalls = 0;
      let turnStart = Infinity;
      let turnEnd = 0;
      for (const node of nodes ?? []) {
        if (node?.kind !== 'assistant') continue;
        steps += 1;
        if (node.turn !== lastTurn) {
          lastTurn = node.turn;
          turnSteps = 0;
          turnCalls = 0;
          turnStart = Infinity;
          turnEnd = 0;
          turnTools.clear();
        }
        turnSteps += 1;
        const timing = node.timing;
        if (timing?.stepStartTime != null) turnStart = Math.min(turnStart, timing.stepStartTime);
        if (timing?.completedTime != null) turnEnd = Math.max(turnEnd, timing.completedTime);
        for (const block of node.blocks ?? []) {
          if (block?.kind !== 'tool-call') continue;
          tools += 1;
          turnCalls += 1;
          all.set(block.name, (all.get(block.name) ?? 0) + 1);
          turnTools.set(block.name, (turnTools.get(block.name) ?? 0) + 1);
        }
      }
      const sort = (map) => [...map].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
      return {
        steps,
        tools,
        byTool: sort(all),
        turn:
          lastTurn === null
            ? null
            : {
                number: lastTurn,
                steps: turnSteps,
                tools: turnCalls,
                byTool: sort(turnTools),
                wallMs: turnEnd > turnStart ? turnEnd - turnStart : 0,
              },
      };
    }

    // ---- plan usage (dsh-plugin-subscriptions) ------------------------------
    // One shared poller for the tab and the composer button. The RPC is the
    // same one the subscription pill uses; a failure leaves the last value.
    function createPlanStore(rpc) {
      let snapshot = { providers: [], updatedAt: 0, error: null };
      const listeners = new Set();
      let timer = 0;
      let inflight = false;
      const call = async (endpoint, payload) => {
        const result = await rpc.call('/api', 'subscriptions-auth.' + endpoint, payload);
        if (!result?.ok) throw new Error(result?.error?.message ?? 'request failed');
        return result.value;
      };
      const emit = (next) => {
        snapshot = next;
        for (const fn of listeners) fn();
      };
      const refresh = async (force = false) => {
        if (inflight) return;
        inflight = true;
        try {
          const status = await call('status', {});
          const providers = [];
          for (const [provider, info] of Object.entries(status?.providers ?? {})) {
            const accounts = [];
            for (const account of info?.accounts ?? []) {
              try {
                const usage = await call('usage', { provider, account: account.key, ...(force ? { force: true } : {}) });
                if (!usage?.supported || !Array.isArray(usage.windows) || usage.windows.length === 0) continue;
                accounts.push({
                  key: account.key,
                  label: account.account ?? account.key,
                  isDefault: account.isDefault === true,
                  plan: usage.plan ?? account.plan,
                  windows: usage.windows,
                });
              } catch {
                /* one account failing keeps the others */
              }
            }
            if (accounts.length > 0) {
              accounts.sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
              providers.push({ provider, name: info?.displayName || PROVIDER_NAMES[provider] || provider, accounts });
            }
          }
          // Claude first: its 5-hour window is the one the composer shows.
          providers.sort((a, b) => Number(b.provider === 'claude') - Number(a.provider === 'claude'));
          emit({ providers, updatedAt: Date.now(), error: null });
        } catch (error) {
          emit({ ...snapshot, error: error instanceof Error ? error.message : String(error) });
        } finally {
          inflight = false;
        }
      };
      return {
        getSnapshot: () => snapshot,
        refresh,
        subscribe(fn) {
          listeners.add(fn);
          if (listeners.size === 1) {
            void refresh();
            timer = setInterval(() => void refresh(), 60000);
          }
          return () => {
            listeners.delete(fn);
            if (listeners.size === 0) {
              clearInterval(timer);
              timer = 0;
            }
          };
        },
      };
    }
    const PROVIDER_NAMES = { claude: 'Claude', codex: 'Codex', openai: 'OpenAI', gemini: 'Gemini', grok: 'Grok' };
    const EMPTY_PLAN = { providers: [], updatedAt: 0, error: null };
    const usePlan = (store) =>
      React.useSyncExternalStore(store ? store.subscribe : () => () => {}, store ? store.getSnapshot : () => EMPTY_PLAN);
    // The default Claude account's 5-hour window, as the composer pill showed.
    const claudeSession = (plan) => {
      const claude = plan.providers.find((p) => p.provider === 'claude');
      const account = claude?.accounts[0];
      return account?.windows.find((w) => w.kind === 'session') ?? null;
    };
    const windowLabel = (w) => {
      const base = w.kind === 'session' ? '5-hour window' : w.kind === 'weekly' ? 'Weekly' : w.kind === 'monthly' ? 'Monthly' : 'Window';
      return w.scope ? base + ' · ' + w.scope : base;
    };

    // ---- the tab body -------------------------------------------------------
    const makeBody = (planStore) =>
      function StatsBody({ useChat, useProjection }) {
        const nodes = useChat((s) => s.legacy.nodes);
        const stats = useProjection('sessionStats');
        const usage = useProjection('tokenUsage');
        const pressure = useProjection('contextPressure');
        const breakdown = useProjection('contextBreakdown');
        const plan = usePlan(planStore);
        const scan = React.useMemo(() => scanNodes(nodes), [nodes]);
        // Re-render once a minute so reset countdowns stay current.
        const [, tick] = React.useState(0);
        React.useEffect(() => {
          const id = setInterval(() => tick((n) => n + 1), 60000);
          return () => clearInterval(id);
        }, []);

        const sections = [];

        // Activity.
        const turns = stats?.turns ?? 0;
        const steps = stats?.steps ?? scan.steps;
        const partial = scan.steps < steps;
        const tps = stats && stats.decodeMs > 0 ? stats.decodeTokens / (stats.decodeMs / 1000) : null;
        sections.push(
          h(
            Section,
            { key: 'activity', title: 'Activity' },
            h(
              'div',
              { className: 'mcs-grid' },
              h(Tile, { value: tps === null ? '–' : tps.toFixed(tps < 100 ? 1 : 0), label: 'tok/s' }),
              h(Tile, { value: grouped(turns), label: 'turns' }),
              h(Tile, { value: grouped(steps), label: 'steps' }),
              h(Tile, { value: (partial ? '≥ ' : '') + grouped(scan.tools), label: 'tool calls' }),
            ),
            h(
              'div',
              { style: { marginTop: '8px' } },
              h(Rows, {
                rows: [
                  ['LLM time', duration(stats?.llmMs)],
                  ['Tool time', duration(stats?.toolMs)],
                  ['Avg time to first token', stats && stats.ttftSteps > 0 ? duration(stats.ttftMs / stats.ttftSteps) : '–'],
                  ['Output tokens (timed)', stats ? grouped(stats.decodeTokens) : '–'],
                ],
              }),
            ),
            h(ToolChips, { tools: scan.byTool }),
            partial && h('div', { className: 'mcs-muted', style: { marginTop: '6px', fontSize: '12px' } }, 'Tool calls count the loaded part of the transcript.'),
          ),
        );

        // Latest turn.
        if (scan.turn !== null) {
          sections.push(
            h(
              Section,
              { key: 'turn', title: 'Latest turn', value: '#' + scan.turn.number },
              h(Rows, {
                rows: [
                  ['Steps', grouped(scan.turn.steps)],
                  ['Tool calls', grouped(scan.turn.tools)],
                  ['Wall time', duration(scan.turn.wallMs)],
                ],
              }),
              h(ToolChips, { tools: scan.turn.byTool }),
            ),
          );
        }

        // Tokens.
        if (usage) {
          const uncached = usage.uncachedInputTokens ?? 0;
          const cached = usage.cacheReadTokens ?? 0;
          const written = usage.cacheWriteTokens ?? 0;
          const output = usage.outputTokens ?? 0;
          const input = uncached + cached + written;
          const total = input + output;
          sections.push(
            h(
              Section,
              { key: 'tokens', title: 'Tokens', value: grouped(total) },
              h('div', { className: 'mcs-bar', 'aria-hidden': true }, [
                [cached, 'var(--dsw-static-blue-450, #4c8dff)'],
                [written, '#a78bfa'],
                [uncached, 'var(--dsw-static-neutral-bluish-400, #8a94a6)'],
                [output, '#4cc38a'],
              ].map(([n, tint], i) => (n > 0 ? h('span', { key: i, style: { width: pct(n, total) + '%', '--mcs-tint': tint } }) : null))),
              h(Rows, {
                rows: [
                  ['Cache hit', input > 0 ? pct(cached, input) + '%' : '–'],
                  ['Cached input', grouped(cached), 'var(--dsw-static-blue-450, #4c8dff)'],
                  ['Cache write', grouped(written), '#a78bfa'],
                  ['Uncached input', grouped(uncached), 'var(--dsw-static-neutral-bluish-400, #8a94a6)'],
                  ['Output', grouped(output), '#4cc38a'],
                ],
              }),
            ),
          );
        }

        // Context.
        if (pressure && pressure.contextWindow > 0) {
          const used = pressure.pressureTokens ?? 0;
          const percent = Math.round((used / pressure.contextWindow) * 100);
          const parts = breakdown
            ? [
                ['System prompt', breakdown.systemTokens ?? 0, 'var(--dsw-static-neutral-bluish-400, #8a94a6)'],
                ['Tool definitions', breakdown.toolsTokens ?? 0, '#a78bfa'],
                ['Messages', breakdown.messageTokens ?? 0, 'var(--dsw-static-blue-450, #4c8dff)'],
              ]
            : [];
          sections.push(
            h(
              Section,
              { key: 'context', title: 'Context' },
              h(
                'div',
                { className: 'mcs-meter' },
                h(Ring, { percent, size: 34 }),
                h(
                  'div',
                  { className: 'mcs-meter-text' },
                  h('span', { className: 'mcs-meter-big' }, percent + '% used'),
                  h('span', { className: 'mcs-meter-sub' }, '~' + compact(used) + ' of ' + compact(pressure.contextWindow) + ' tokens'),
                ),
              ),
              parts.length > 0 &&
                h('div', { className: 'mcs-bar', 'aria-hidden': true }, parts.map(([name, n, tint]) =>
                  n > 0 ? h('span', { key: name, style: { width: pct(n, pressure.contextWindow) + '%', '--mcs-tint': tint } }) : null,
                )),
              parts.length > 0 && h(Rows, { rows: parts.map(([name, n, tint]) => [name, '~' + compact(n), tint]) }),
            ),
          );
        }

        // Plan usage.
        if (planStore) {
          const updated = plan.updatedAt ? new Date(plan.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : null;
          sections.push(
            h(
              Section,
              {
                key: 'plan',
                title: 'Plan usage',
                extra: h(
                  'button',
                  { type: 'button', className: 'mcs-refresh', title: 'Refresh now', onClick: () => void planStore.refresh(true) },
                  updated ? 'Updated ' + updated : 'Loading…',
                ),
              },
              plan.providers.length === 0
                ? h('div', { className: 'mcs-muted' }, plan.error ? 'Could not load: ' + plan.error : plan.updatedAt ? 'No signed-in subscriptions.' : 'Loading…')
                : plan.providers.map((provider) =>
                    provider.accounts.map((account) =>
                      h(
                        'div',
                        { key: provider.provider + ':' + account.key },
                        h(
                          'div',
                          { className: 'mcs-account' },
                          h('b', null, provider.name),
                          account.isDefault && h('span', null, '★'),
                          h('span', null, account.label),
                          account.plan && h('span', null, '· ' + account.plan),
                        ),
                        account.windows.map((w, i) => {
                          const used = Math.max(0, Math.min(100, Number(w.usedPercent) || 0));
                          return h(
                            'div',
                            { className: 'mcs-window', key: i, 'data-level': used >= 90 ? 'full' : used >= 70 ? 'high' : 'ok' },
                            h('span', null, windowLabel(w)),
                            h('span', null, used + '%' + (w.resetsAt ? ' · ' + untilReset(w.resetsAt) : '')),
                            h('div', { className: 'mcs-window-bar' }, h('span', { style: { width: used + '%' } })),
                          );
                        }),
                      ),
                    ),
                  ),
            ),
          );
        }

        return h('div', { className: 'mcs' }, sections);
      };

    // ---- composer button ----------------------------------------------------
    const makeOpenButton = (planStore, sidebar) =>
      function StatsButton({ useProjection }) {
        const pressure = useProjection('contextPressure');
        const plan = usePlan(planStore);
        const session = claudeSession(plan);
        const contextPct = pressure && pressure.contextWindow > 0 ? Math.round((pressure.pressureTokens / pressure.contextWindow) * 100) : null;
        // Open means a Stats body is on screen: the column is expanded and the
        // tab is the selected one in its pane.
        // A collapsed column keeps its bodies mounted, slid off-screen and
        // visibility:hidden, so presence alone is not enough.
        const isOpen = () => {
          if (document.querySelector('[data-rightbar-collapsed]') !== null) return false;
          const body = document.querySelector('.mcs');
          if (body === null || getComputedStyle(body).visibility === 'hidden') return false;
          const rect = body.getBoundingClientRect();
          return rect.width > 0 && rect.left < window.innerWidth;
        };
        const [open, setOpen] = React.useState(isOpen);
        React.useEffect(() => {
          const sync = () => setOpen(isOpen());
          const observer = new MutationObserver(sync);
          observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['class', 'style', 'hidden', 'data-sidebar-collapsed', 'data-rightbar-collapsed'] });
          return () => observer.disconnect();
        }, []);
        const label =
          'Session stats' +
          (contextPct === null ? '' : ' · context ' + contextPct + '%') +
          (session ? ' · Claude 5-hour ' + session.usedPercent + '%' : '');
        return h(
          'button',
          {
            type: 'button',
            className: 'mcs-open',
            'aria-label': label,
            title: label,
            'aria-pressed': open,
            onMouseDown: (event) => event.preventDefault(),
            onClick: () => {
              try {
                if (isOpen()) sidebar.toggleExpanded();
                else sidebar.openTab(TAB_KIND);
              } catch (error) {
                console.error('[dsh-mobile-composer] stats tab failed to open', error);
              }
            },
          },
          session && h('span', { className: 'mcs-open-item' }, h(Ring, { percent: session.usedPercent }), 'Claude ' + session.usedPercent + '%'),
          contextPct !== null && h('span', { className: 'mcs-open-item' }, h(Ring, { percent: contextPct }), contextPct + '%'),
          !session && contextPct === null && 'Stats',
        );
      };

    function installStats(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/stats';
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: stats styles');

      // Soft dependencies: without the right sidebar there is nowhere to show
      // the tab, so nothing registers and the stock status pills remain.
      ctx.inject(['sidebarRightTabs', 'sidebarRight', 'slots'], (scope) => {
        const rpc = scope.get('connection')?.rpc;
        const planStore = rpc && typeof rpc.call === 'function' ? createPlanStore(rpc) : null;
        const disposers = [];
        try {
          disposers.push(
            scope.sidebarRightTabs.register({
              id: TAB_ID,
              kind: TAB_KIND,
              title: () => 'Stats',
              guide: [
                {
                  id: 'open',
                  order: 15,
                  title: () => 'Session stats',
                  description: () => 'Speed, tokens, tools, context and plan usage',
                },
              ],
            }),
          );
          disposers.push(
            scope.slots.inject('sidebar.right.pane.tab', () =>
              scope.slots.register({ name: 'sidebar.right.pane.tab', key: TAB_ID }, makeBody(planStore)),
            ),
          );
          // The composer keeps its own status row (labels + hover panels); the
          // Stats tab is reached from the right sidebar's guide. The compact
          // ring button (makeOpenButton) is kept but not registered.
          document.documentElement.setAttribute(READY_ATTR, '');
        } catch (error) {
          console.error('[dsh-mobile-composer] stats tab failed to register', error);
          for (const dispose of disposers.reverse()) dispose?.();
          return undefined;
        }
        return () => {
          document.documentElement.removeAttribute(READY_ATTR);
          for (const dispose of disposers.reverse()) dispose?.();
        };
      });
    }

    return { installStats };
  },
});
