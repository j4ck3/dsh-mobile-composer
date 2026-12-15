// Full-screen mobile model page and its opener.
// Package-local chunk of @local/dsh-mobile-composer, loaded on demand by
// client.js through require.async. Self-contained: it may require only
// platform modules, never another client*.js file.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.model-page.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const SESSION_ATTR = 'data-mcomp-session';
    const SCOPE =
      '(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui),(hover:none) and (pointer:coarse)';
    const DESKTOP =
      'not ' + '((display-mode: standalone) or (display-mode: fullscreen) or (display-mode: minimal-ui) or ((hover:none) and (pointer:coarse)))';

    // ---- Mobile model page ------------------------------------------------
    // One full-screen page: every model in one list, and the current model's
    // effort levels always visible as a row of buttons above it. The page then closes and
    // the composer gets focus back. Data and submission go through the same
    // per-Session ModelDirectory the stock picker uses (ctx.modelDirectories,
    // from @deepseek-ai/dsh-client-ui-model-selection).
    const ReactDOMClient = require('react-dom/client');
    const ReactDOM = require('react-dom');
    const PAGE_CSS = [
      '.mcomp-page{position:fixed;inset:0;box-sizing:border-box;overflow:hidden;z-index:2000;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}',
      '.mcomp-head{display:flex;align-items:center;gap:8px;flex:none;padding:6px 8px 2px 14px}',
      '.mcomp-page-title{flex:1;font-size:15px;font-weight:600;line-height:30px}',
      '.mcomp-close{margin-left:auto;flex:none;width:30px;height:30px;display:grid;place-items:center;border:0;border-radius:999px;background:var(--dsw-specific-selector);color:inherit;font-size:13px;cursor:pointer}',
      '.mcomp-search{flex:none;margin:4px 10px;height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:16px;outline:none}',
      '.mcomp-list{flex:1;min-height:0;overflow-y:auto;padding:0 6px 12px;-webkit-overflow-scrolling:touch}',
      '.mcomp-group{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:7px;padding:6px 8px 2px;font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-base)}',
      '.mcomp-logo{flex:none;width:16px;height:16px;display:grid;place-items:center;border-radius:4px;color:#fff}',
      '.mcomp-logo svg{width:12px;height:12px}',
      '.mcomp-model{width:100%;display:flex;align-items:center;gap:6px;min-height:30px;margin:0;padding:0 10px 0 31px;border:0;border-radius:8px;background:transparent;color:inherit;font:inherit;font-size:14px;line-height:18px;text-align:left;cursor:pointer}',
      '.mcomp-model[data-selected]{background:var(--dsw-specific-selector)}',
      '.mcomp-model span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mcomp-foot{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:1px solid var(--dsw-alias-border-l2)}',
      '.mcomp-efforts{flex:1;min-width:0;display:flex;align-items:center;gap:8px}',
      '.mcomp-effort-step{flex:none;width:36px;height:30px;display:grid;place-items:center;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer;touch-action:manipulation}',
      '.mcomp-effort-value{flex:1;min-width:0;padding-left:4px;text-align:left;font-size:13px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mcomp-effort-value small{display:block;font-size:10px;font-weight:400;color:var(--dsw-alias-label-tertiary)}',
      '.mcomp-page button:disabled{opacity:.5}',
      '.mcomp-note{padding:8px 14px;font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.mcomp-error{margin:4px 10px;padding:6px 8px;border-radius:8px;font-size:12px;background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}',
      // Settings shown above the model list (the stock popup's other entries).
      '.mcomp-setting{display:flex;align-items:center;gap:10px;min-height:36px;margin:0 8px 4px;padding:0 4px}',
      '.mcomp-setting-label{flex:1;min-width:0;font-size:13px;color:var(--dsw-alias-label-primary)}',
      '.mcomp-setting-error{margin:0 8px 4px;font-size:12px;color:var(--dsw-alias-state-error-primary)}',
      '.mcomp-switch{position:relative;flex:none;width:38px;height:22px;padding:0;border:0;border-radius:999px;background:var(--dsw-alias-border-l3);cursor:pointer}',
      '.mcomp-switch[aria-checked="true"]{background:var(--dsw-alias-state-business-primary)}',
      '.mcomp-switch::after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;transition:transform .12s}',
      '.mcomp-switch[aria-checked="true"]::after{transform:translateX(16px)}',
      '.mcomp-switch:disabled{opacity:.5}',
    ].join('');
    // Desktop: the same page as a centred dialog instead of full screen.
    const PAGE_DESKTOP_CSS = [
      '.mcomp-page{inset:10vh auto auto 50%;right:auto;bottom:auto;transform:translateX(-50%);width:min(520px,92vw);max-height:78vh;border-radius:16px;box-shadow:0 0 0 1px var(--dsw-alias-border-l2),0 24px 70px rgba(0,0,0,.45)}',
      '.mcomp-model{min-height:26px;font-size:13px}',
      '.mcomp-model:hover:not([data-selected]){background:var(--dsw-alias-interactive-bg-hover)}',
      '.mcomp-group{padding-top:8px}',
    ].join('');

    // Small provider marks for the group headers, matched on the group's id
    // and name. Simplified glyphs drawn for this plugin, each on its brand
    // colour; an unknown provider gets a neutral chip with its initial.
    const svg = (viewBox, ...children) => h('svg', { viewBox, fill: 'currentColor', 'aria-hidden': true }, ...children);
    const LOGOS = [
      {
        test: /deepseek/,
        bg: '#4d6bfe',
        // Whale tail.
        icon: () => svg('0 0 16 16', h('path', { d: 'M1.5 8.5c0 3 2.6 5 5.8 5 2.7 0 4.9-1.5 5.7-3.7.9.1 1.8-.4 2-1.3-.9.2-1.6-.1-2-.7l.1-1.3C13.1 4 11 2.5 8.6 2.5 5.7 2.5 4 4.6 4.4 7c-1.1-.3-2-.9-2.9-1.9z' })),
      },
      {
        test: /claude|anthropic/,
        bg: '#d97757',
        // Eight-point burst.
        icon: () =>
          svg(
            '0 0 16 16',
            h('path', {
              d: 'M8 1.5l1 4.1 3.6-2.3-2.3 3.6 4.1 1-4.1 1 2.3 3.6-3.6-2.3-1 4.1-1-4.1-3.6 2.3 2.3-3.6-4.1-1 4.1-1-2.3-3.6 3.6 2.3z',
            }),
          ),
      },
      {
        test: /chatgpt|openai|codex|gpt/,
        bg: '#10a37f',
        // Interlocking ring.
        icon: () =>
          h(
            'svg',
            { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.4, 'aria-hidden': true },
            h('path', { d: 'M8 2.2a2.8 2.8 0 0 1 2.7 2l.4 1.4 1.4.4a2.8 2.8 0 0 1 0 5.4l-1.4.4-.4 1.4a2.8 2.8 0 0 1-5.4 0l-.4-1.4-1.4-.4a2.8 2.8 0 0 1 0-5.4l1.4-.4.4-1.4A2.8 2.8 0 0 1 8 2.2z' }),
            h('circle', { cx: 8, cy: 8, r: 1.6 }),
          ),
      },
      {
        test: /qwen/,
        bg: '#615ced',
        // Hexagon.
        icon: () => svg('0 0 16 16', h('path', { d: 'M8 1.5l5.6 3.2v6.6L8 14.5l-5.6-3.2V4.7z M8 4.6L5.1 6.3v3.4L8 11.4l2.9-1.7V6.3z', fillRule: 'evenodd' })),
      },
      {
        test: /glm|zhipu|z\.ai/,
        bg: '#2f3fd1',
        icon: () => svg('0 0 16 16', h('path', { d: 'M3 3.5h10v2L6.2 11h6.8v1.5H3v-2L9.8 5H3z' })),
      },
    ];
    const ProviderLogo = ({ group, name }) => {
      const key = (group.id + ' ' + name).toLowerCase();
      const hit = LOGOS.find((logo) => logo.test.test(key));
      const models = group.models.map((m) => (m.id + ' ' + m.name).toLowerCase()).join(' ');
      // Mixed routers (e.g. "refuseless") take the mark of their first model.
      const byModel = hit ?? LOGOS.find((logo) => logo.test.test(models));
      if (byModel !== undefined) return h('span', { className: 'mcomp-logo', style: { background: byModel.bg }, 'aria-hidden': true }, byModel.icon());
      return h(
        'span',
        { className: 'mcomp-logo', style: { background: 'var(--dsw-alias-border-l3)', fontSize: '10px', fontWeight: 700 }, 'aria-hidden': true },
        name.trim().charAt(0).toUpperCase(),
      );
    };

    const providerRank = (id) => (id === 'deepseek-account' ? 0 : id === 'deepseek-official' ? 1 : 2);
    // Effort chips for one model; a model with no declared default also offers
    // "Default" (no effort sent, the provider decides), as the stock menu does.
    const effortsOf = (model) => {
      const r = model.reasoning;
      if (r === undefined) return [];
      const list = r.efforts.map((e) => ({ key: e.id, effort: e.id, label: e.name }));
      return r.defaultEffort === undefined ? [{ key: '', effort: undefined, label: 'Default' }, ...list] : list;
    };
    // Effort levels of the Session's current model, the active one's index, and
    // the selection that switches to the level at a given index (undefined when
    // out of range). Shared by the phone page and the desktop stepper.
    const effortStateOf = (state) => {
      const current = state.current;
      const currentModel =
        current === null
          ? undefined
          : state.groups.find((g) => g.id === current.provider)?.models.find((m) => m.id === current.model);
      const efforts = currentModel === undefined ? [] : effortsOf(currentModel);
      const activeEffort = current?.reasoningEffort ?? currentModel?.reasoning?.defaultEffort;
      const activeIndex = efforts.findIndex((level) => level.effort === activeEffort);
      const selectionAt = (index) => {
        const level = efforts[index];
        if (level === undefined || current === null) return undefined;
        return {
          provider: current.provider,
          model: current.model,
          ...(level.effort === undefined ? {} : { reasoningEffort: level.effort }),
        };
      };
      return { efforts, activeIndex, selectionAt };
    };
    // Case-insensitive ordered-subsequence match, like the stock search.
    const fuzzy = (name, query) => {
      let i = 0;
      const hay = name.toLowerCase();
      for (const ch of query.toLowerCase()) {
        i = hay.indexOf(ch, i);
        if (i === -1) return false;
        i += 1;
      }
      return true;
    };
    const focusComposer = (card) => {
      const editor =
        card?.querySelector('[role="textbox"][data-lexical-editor="true"]') ??
        document.querySelector('[role="textbox"][data-lexical-editor="true"]');
      if (editor instanceof HTMLElement) editor.focus({ preventScroll: true });
    };
    // Bring the chat that owns this composer card to its newest message. Every
    // scrollable ancestor of the card is pinned to its end (the conversation
    // body normally, but this also covers layouts where an outer box scrolls).
    // The chat's "Back to bottom" button is pressed first when shown, so the
    // chat re-arms its own tail following and does not pull the view back.
    const scrollChatToEnd = (card) => {
      if (!(card instanceof Element) || !card.isConnected) return;
      const conversation = card.closest('[data-conversation-scroll]');
      const toBottom = conversation?.querySelector('.EvIC1a_toBottom');
      if (toBottom instanceof HTMLElement) toBottom.click();
      for (let el = card.parentElement; el !== null; el = el.parentElement) {
        const overflowY = getComputedStyle(el).overflowY;
        if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
          el.scrollTop = el.scrollHeight;
        }
      }
    };
    // Keep pinning for ~1s: the keyboard opening, the new model label and the
    // chat's own layout passes all move the end after the first jump.
    const keepChatAtEnd = (card) => {
      const until = performance.now() + 1000;
      const step = () => {
        scrollChatToEnd(card);
        if (performance.now() < until) requestAnimationFrame(step);
      };
      step();
    };

    // Teamwork switch (the stock model menu's "Enable agent teamwork"), using
    // the Session's projections and the agentTeams remote.
    function TeamSetting({ sessionId, hooks, agentTeams }) {
      const addressedChild = hooks?.useSession ? hooks.useSession((snap) => snap.subagent !== null) : false;
      const listedChild = hooks?.useSessions ? hooks.useSessions((state) => state.byId[sessionId]?.origin === 'subagent') : false;
      const mode = hooks?.useProjection ? hooks.useProjection('agentTeam') : undefined;
      const [pending, setPending] = React.useState(false);
      const [error, setError] = React.useState('');
      if (addressedChild || listedChild || mode === undefined || agentTeams === undefined || agentTeams === null) return null;
      const toggle = () => {
        if (pending) return;
        setPending(true);
        setError('');
        Promise.resolve(agentTeams.setEnabled(sessionId, !mode.enabled)).then(
          (result) => {
            if (result && result.ok === false) setError(result.error?.message ?? 'Could not change agent teamwork');
          },
          (failure) => setError(failure && failure.message ? failure.message : String(failure)),
        ).then(() => setPending(false));
      };
      return h(
        React.Fragment,
        null,
        h(
          'div',
          { className: 'mcomp-setting' },
          h('span', { className: 'mcomp-setting-label' }, 'Enable agent teamwork'),
          h('button', {
            type: 'button',
            role: 'switch',
            className: 'mcomp-switch',
            'aria-checked': mode.enabled === true,
            'aria-label': 'Enable agent teamwork',
            disabled: pending,
            onClick: toggle,
          }),
        ),
        error === '' ? null : h('div', { className: 'mcomp-setting-error', role: 'alert' }, error),
      );
    }

    function ModelPage({ directory, sessionId, hooks, agentTeams, onPick, onEffort, onClose }) {
      const state = React.useSyncExternalStore(
        (fn) => directory.store.subscribe(fn),
        () => directory.store.getSnapshot(),
      );
      const [query, setQuery] = React.useState('');
      const listRef = React.useRef(null);
      const pageRef = React.useRef(null);
      React.useEffect(() => {
        directory.load().catch(() => {});
        const onKey = (event) => event.key === 'Escape' && onClose();
        const onDown = (event) => {
          if (pageRef.current !== null && event.target instanceof Node && !pageRef.current.contains(event.target)) onClose();
        };
        document.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onDown, true);
        return () => {
          document.removeEventListener('keydown', onKey);
          document.removeEventListener('pointerdown', onDown, true);
        };
      }, [directory, onClose]);
      React.useLayoutEffect(() => {
        listRef.current?.querySelector('[data-selected]')?.scrollIntoView({ block: 'center' });
      }, []);

      const { current, pending } = state;
      const busy = pending !== null;
      const groups = [...state.groups].sort((l, r) => providerRank(l.id) - providerRank(r.id));
      const total = groups.reduce((n, g) => n + g.models.length, 0);
      const q = query.trim();
      const pick = (provider, model, effort) =>
        onPick({ provider, model, ...(effort === undefined ? {} : { reasoningEffort: effort }) });
      const rows = [];
      for (const group of groups) {
        const models = q === '' ? group.models : group.models.filter((m) => fuzzy(m.name, q));
        if (models.length === 0) continue;
        const groupName = group.id === 'deepseek-account' ? 'DeepSeek Account' : group.name;
        rows.push(h('div', { key: 'g:' + group.id, className: 'mcomp-group' }, h(ProviderLogo, { group, name: groupName }), groupName));
        for (const model of models) {
          const selected = current !== null && current.provider === group.id && current.model === model.id;
          rows.push(
            h(
              'button',
              {
                key: 'm:' + group.id + '/' + model.id,
                type: 'button',
                className: 'mcomp-model',
                role: 'menuitemradio',
                'aria-checked': selected,
                'data-selected': selected ? '' : undefined,
                disabled: busy,
                // A new model starts at its default effort; the current one keeps its effort.
                onClick: () =>
                  pick(group.id, model.id, selected ? current.reasoningEffort : model.reasoning?.defaultEffort),
              },
              h('span', null, model.name),
              selected ? h('b', { 'aria-hidden': true }, '\u2713') : null,
            ),
          );
        }
      }

      // Effort of the current model as a down/up stepper. Levels are ordered
      // lowest first, so up moves to the next index. Stepping keeps the page
      // open; only picking a model or Close dismisses it.
      const { efforts, activeIndex, selectionAt } = effortStateOf(state);
      const step = (delta) => {
        const selection = selectionAt(activeIndex + delta);
        if (selection !== undefined) onEffort(selection);
      };
      const stepButton = (delta, glyph, label) =>
        h(
          'button',
          {
            type: 'button',
            className: 'mcomp-effort-step',
            'aria-label': label,
            disabled: busy || efforts[activeIndex + delta] === undefined,
            onClick: () => step(delta),
          },
          glyph,
        );
      const effortBar =
        efforts.length === 0
          ? null
          : h(
              'div',
              { className: 'mcomp-efforts', role: 'group', 'aria-label': 'Reasoning effort' },
              // Level on the left, both steps together on the right, next to
              // Close, so one thumb reaches all of them.
              h(
                'div',
                { className: 'mcomp-effort-value', 'aria-live': 'polite' },
                h('small', null, 'Effort'),
                activeIndex === -1 ? '\u2014' : efforts[activeIndex].label,
              ),
              stepButton(-1, '\u25BC', 'Lower reasoning effort'),
              stepButton(1, '\u25B2', 'Raise reasoning effort'),
            );

      return h(
        'div',
        { ref: pageRef, className: 'mcomp-page', role: 'dialog', 'aria-modal': true, 'aria-label': 'Model' },
        h('div', { className: 'mcomp-head' }, h('div', { className: 'mcomp-page-title' }, 'Model')),
        // Never auto-focused: the keyboard stays down until the field is tapped.
        total > 6
          ? h('input', {
              className: 'mcomp-search',
              type: 'search',
              placeholder: 'Search models\u2026',
              'aria-label': 'Search models',
              value: query,
              onChange: (event) => setQuery(event.target.value),
            })
          : null,
        state.error === null ? null : h('div', { className: 'mcomp-error', role: 'alert' }, state.error),
        ...state.failures.map((f) => h('div', { key: 'f:' + f.id, className: 'mcomp-error' }, f.name + ' failed to load: ' + f.message)),
        h(TeamSetting, { sessionId, hooks, agentTeams }),
        total === 0 ? h('div', { className: 'mcomp-note' }, state.status === 'loading' ? 'Loading models\u2026' : 'No models available.') : null,
        h('div', { ref: listRef, className: 'mcomp-list', role: 'menu' }, rows),
        total > 0 && rows.length === 0 ? h('div', { className: 'mcomp-note' }, 'No matching models.') : null,
        // Bottom bar within thumb reach: current model's effort levels, then Close.
        h(
          'div',
          { className: 'mcomp-foot' },
          effortBar,
          h('button', { type: 'button', className: 'mcomp-close', 'aria-label': 'Close', onClick: onClose }, '\u2715'),
        ),
      );
    }

    // ---- Desktop effort stepper -------------------------------------------
    // Desktop keeps the stock model popup; this adds "▼ level ▲" beside it in
    // the composer tool row. Hidden in phone/PWA windows, where the model page
    // carries the same stepper.
    const STEPPER_CSS = [
      '.mcomp-dstep{display:inline-flex;align-items:center;gap:3px;height:30px;padding:0 2px;border-radius:999px;color:var(--dsw-alias-label-secondary);font-size:13px;user-select:none}',
      '.mcomp-dstep button{width:28px;height:28px;display:grid;place-items:center;padding:0;border:0;border-radius:999px;background:transparent;color:inherit;font-size:12px;line-height:1;cursor:pointer}',
      '.mcomp-dstep button:hover:not(:disabled){background:var(--dsw-specific-selector);color:var(--dsw-alias-label-primary)}',
      '.mcomp-dstep button:disabled{opacity:.35;cursor:default}',
      // Fixed-width label: the arrow buttons stay put whatever the level's text
      // is (Default, Xhigh, ...).
      '.mcomp-dstep .mcomp-dstep-level{flex:none;width:5.5em;height:28px;padding:0 8px;box-sizing:border-box;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
      '.mcomp-dstep .mcomp-dstep-level[aria-expanded="true"]{background:var(--dsw-specific-selector);color:var(--dsw-alias-label-primary)}',
      // Effort list opened from the level label. Portaled to the body and
      // placed above the label, since the composer sits at the bottom.
      '.mcomp-dmenu{position:fixed;z-index:1200;box-sizing:border-box;min-width:160px;padding:6px;border-radius:12px;background:var(--dsw-specific-menu,var(--dsw-specific-input-major));-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter,none);backdrop-filter:var(--dsw-menu-backdrop-filter,none);box-shadow:0 0 0 .5px var(--dsw-alias-border-l2),0 10px 30px rgba(0,0,0,.32);color:var(--dsw-alias-label-primary);font-size:14px;line-height:18px}',
      '.mcomp-dmenu-title{padding:5px 9px 4px;color:var(--dsw-alias-label-tertiary);font-size:12px}',
      '.mcomp-dmenu-item{display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 12px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}',
      '.mcomp-dmenu-item:is(:hover,:focus-visible){background:var(--dsw-alias-interactive-bg-hover);outline:none}',
      '.mcomp-dmenu-item span{flex:1 1 auto;white-space:nowrap}',
      '.mcomp-dmenu-item[aria-checked="true"]{color:var(--dsw-alias-state-business-primary)}',
      '.mcomp-dmenu-item:disabled{opacity:.5;cursor:default}',
      // The stepper already shows the level, so the model button drops its
      // own effort label while the stepper is there. Phone/PWA windows hide
      // the stepper and keep the label (stock display: block).
      '.uV2eYG_row:has(.mcomp-dstep) ._7KE1Ra_triggerEffort{display:none}',
      '@media ' + SCOPE + '{.mcomp-dstep{display:none}.uV2eYG_row:has(.mcomp-dstep) ._7KE1Ra_triggerEffort{display:block}}',
    ].join('');

    function makeEffortStepper(modelDirectories) {
      return function EffortStepper({ sessionId }) {
        const directory = React.useMemo(() => {
          try {
            return modelDirectories.directoryFor(sessionId);
          } catch {
            return null;
          }
        }, [sessionId]);
        const state = React.useSyncExternalStore(
          (fn) => (directory === null ? () => {} : directory.store.subscribe(fn)),
          () => (directory === null ? null : directory.store.getSnapshot()),
        );
        React.useEffect(() => {
          directory?.load().catch(() => {});
        }, [directory]);
        const [open, setOpen] = React.useState(false);
        const levelRef = React.useRef(null);
        if (state === null) return null;
        const { efforts, activeIndex, selectionAt } = effortStateOf(state);
        if (efforts.length < 2) return null;
        const busy = state.pending !== null;
        const button = (delta, glyph, label) => {
          const selection = selectionAt(activeIndex + delta);
          return h(
            'button',
            {
              type: 'button',
              'aria-label': label,
              title: label,
              disabled: busy || activeIndex === -1 || selection === undefined,
              onClick: () => directory.select(selection).catch(() => {}),
            },
            glyph,
          );
        };
        return h(
          'div',
          { className: 'mcomp-dstep', role: 'group', 'aria-label': 'Reasoning effort' },
          button(-1, '\u25BC', 'Lower reasoning effort'),
          h(
            'button',
            {
              ref: levelRef,
              type: 'button',
              className: 'mcomp-dstep-level',
              'aria-haspopup': 'menu',
              'aria-expanded': open,
              'aria-live': 'polite',
              title: 'Choose reasoning effort',
              disabled: busy,
              onClick: () => setOpen((was) => !was),
            },
            activeIndex === -1 ? '\u2014' : efforts[activeIndex].label,
          ),
          button(1, '\u25B2', 'Raise reasoning effort'),
          open &&
            h(EffortMenu, {
              anchor: levelRef.current,
              efforts,
              activeIndex,
              busy,
              onPick: (index) => {
                setOpen(false);
                levelRef.current?.focus();
                const selection = selectionAt(index);
                if (selection !== undefined && index !== activeIndex) directory.select(selection).catch(() => {});
              },
              onClose: (refocus) => {
                setOpen(false);
                if (refocus) levelRef.current?.focus();
              },
            }),
        );
      };
    }

    // The effort list under the level label: one entry per level of the
    // current model, the active one checked. Closes on a pick, Escape, a press
    // outside, the wheel outside it and resize.
    function EffortMenu({ anchor, efforts, activeIndex, busy, onPick, onClose }) {
      const ref = React.useRef(null);
      const [pos, setPos] = React.useState(null);
      React.useLayoutEffect(() => {
        if (anchor == null || ref.current === null) return;
        const a = anchor.getBoundingClientRect();
        const r = ref.current.getBoundingClientRect();
        const x = Math.max(8, Math.min(a.left + a.width / 2 - r.width / 2, window.innerWidth - r.width - 8));
        const above = a.top - r.height - 6;
        setPos({ x, y: above >= 8 ? above : Math.min(a.bottom + 6, window.innerHeight - r.height - 8) });
        const items = ref.current.querySelectorAll('.mcomp-dmenu-item');
        (items[activeIndex] ?? items[0])?.focus({ preventScroll: true });
      }, [anchor]);
      React.useEffect(() => {
        const inside = (event) => event.target instanceof Node && (ref.current?.contains(event.target) || anchor?.contains(event.target));
        const onDown = (event) => {
          if (!inside(event)) onClose(false);
        };
        const onKey = (event) => {
          if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            onClose(true);
            return;
          }
          if (event.key === 'Tab') {
            onClose(false);
            return;
          }
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') return;
          if (!ref.current?.contains(document.activeElement)) return;
          event.preventDefault();
          const items = [...ref.current.querySelectorAll('.mcomp-dmenu-item')];
          const at = items.indexOf(document.activeElement);
          const next =
            event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1 : (at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
          items[next]?.focus();
        };
        const onWheel = (event) => {
          if (!inside(event)) onClose(false);
        };
        const onResize = () => onClose(false);
        document.addEventListener('pointerdown', onDown, true);
        document.addEventListener('keydown', onKey, true);
        document.addEventListener('wheel', onWheel, { capture: true, passive: true });
        window.addEventListener('resize', onResize);
        return () => {
          document.removeEventListener('pointerdown', onDown, true);
          document.removeEventListener('keydown', onKey, true);
          document.removeEventListener('wheel', onWheel, true);
          window.removeEventListener('resize', onResize);
        };
      }, [anchor, onClose]);
      return ReactDOM.createPortal(
        h(
          'div',
          {
            ref,
            className: 'mcomp-dmenu',
            role: 'menu',
            'aria-label': 'Reasoning effort',
            style: pos === null ? { left: 0, top: 0, visibility: 'hidden' } : { left: pos.x + 'px', top: pos.y + 'px' },
          },
          h('div', { className: 'mcomp-dmenu-title', 'aria-hidden': true }, 'Reasoning effort'),
          efforts.map((level, index) =>
            h(
              'button',
              {
                key: level.key,
                type: 'button',
                role: 'menuitemradio',
                className: 'mcomp-dmenu-item',
                'aria-checked': index === activeIndex,
                disabled: busy,
                onClick: () => onPick(index),
              },
              h('span', null, level.label),
              index === activeIndex ? '\u2713' : null,
            ),
          ),
        ),
        document.body,
      );
    }

    function installEffortStepper(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/effort-stepper';
        style.textContent = STEPPER_CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: effort stepper styles');
      ctx.inject(['modelDirectories'], (scope) =>
        ctx.slots.inject('conversation.input.right', () =>
          ctx.slots.register(
            { name: 'conversation.input.right', id: 'mobile-composer-effort-stepper', order: -10, label: 'Reasoning effort' },
            makeEffortStepper(scope.modelDirectories),
          ),
        ),
      );
    }

    // A capture-phase click on the stock model trigger opens the page instead of
    // the stock popup, for the Session tagged on its composer card.
    // Slot-injected Session hooks (useProjection, useSession, useSessions)
    // for the page, which is rendered outside the slot tree.
    const sessionHooks = new Map();
    function ModelPageHooks(props) {
      sessionHooks.set(props.sessionId, props);
      React.useEffect(
        () => () => {
          if (sessionHooks.get(props.sessionId) === props) sessionHooks.delete(props.sessionId);
        },
        [props.sessionId, props],
      );
      return null;
    }

    function installModelPage(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/model-page';
        style.textContent = PAGE_CSS + '@media ' + DESKTOP + '{' + PAGE_DESKTOP_CSS + '}';
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: model page styles');
      ctx.slots.inject('conversation.input.right', () =>
        ctx.slots.register(
          { name: 'conversation.input.right', id: 'mobile-composer-model-hooks', order: 901, label: 'Model page session hooks' },
          ModelPageHooks,
        ),
      );

      ctx.inject(['modelDirectories'], (scope) => {
        let host = null;
        const close = (refocus) => {
          if (host === null) return;
          const { root, node, card } = host;
          host = null;
          root.unmount();
          node.remove();
          if (refocus) focusComposer(card);
        };
        const open = (trigger) => {
          const card = trigger.closest('.uV2eYG_card');
          const sessionId = card?.getAttribute(SESSION_ATTR);
          if (!sessionId) return false;
          let directory;
          try {
            directory = scope.modelDirectories.directoryFor(sessionId);
          } catch {
            return false;
          }
          close(false);
          // Drop the keyboard here, inside the completed tap. Doing it on
          // pointerdown moved the layout under the finger and iOS cancelled
          // the tap. The stock root cancels mousedown, so the editor still
          // holds focus at this point.
          const active = document.activeElement;
          if (active instanceof HTMLElement && active !== document.body) active.blur();
          const node = document.createElement('div');
          node.dataset.mcompModelPage = '';
          document.body.appendChild(node);
          const root = ReactDOMClient.createRoot(node);
          host = { root, node, card };
          const onPick = (selection) => {
            // Focus inside the tap so iOS raises the keyboard for the composer.
            focusComposer(card);
            // Unmount after this event finishes; the page's own root is handling it.
            setTimeout(() => close(false), 0);
            keepChatAtEnd(card);
            directory.select(selection).then(() => keepChatAtEnd(card), () => {});
          };
          // Effort steps apply in place; the page stays open for further taps.
          const onEffort = (selection) => {
            directory.select(selection).catch(() => {});
          };
          root.render(
            h(ModelPage, {
              directory,
              sessionId,
              hooks: sessionHooks.get(sessionId) ?? null,
              agentTeams: ctx.get('remote.agentTeams') ?? null,
              onPick,
              onEffort,
              onClose: () => close(true),
            }),
          );
          return true;
        };
        const onClick = (event) => {
          const target = event.target;
          const trigger = target instanceof Element ? target.closest('._7KE1Ra_trigger') : null;
          if (trigger === null || trigger.disabled) return;
          // Swallow the tap before React sees it; on failure the stock popup opens.
          if (!open(trigger)) return;
          event.preventDefault();
          event.stopPropagation();
        };
        document.addEventListener('click', onClick, true);
        return () => {
          document.removeEventListener('click', onClick, true);
          close(false);
        };
      });
    }

    return { installModelPage, installEffortStepper };
  },
});
