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

    // ---- Mobile model page ------------------------------------------------
    // One full-screen page: every model in one list, and the current model's
    // effort levels always visible as a row of buttons above it. The page then closes and
    // the composer gets focus back. Data and submission go through the same
    // per-Session ModelDirectory the stock picker uses (ctx.modelDirectories,
    // from @deepseek-ai/dsh-client-ui-model-selection).
    const ReactDOMClient = require('react-dom/client');
    const PAGE_CSS = [
      '.mcomp-page{position:fixed;inset:0;box-sizing:border-box;overflow:hidden;z-index:2000;display:flex;flex-direction:column;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}',
      '.mcomp-head{display:flex;align-items:center;gap:8px;flex:none;padding:6px 8px 2px 14px}',
      '.mcomp-title{flex:1;font-size:15px;font-weight:600}',
      '.mcomp-close{margin-left:auto;flex:none;width:30px;height:30px;display:grid;place-items:center;border:0;border-radius:999px;background:var(--dsw-specific-selector);color:inherit;font-size:13px;cursor:pointer}',
      '.mcomp-search{flex:none;margin:4px 10px;height:34px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:16px;outline:none}',
      '.mcomp-list{flex:1;min-height:0;overflow-y:auto;padding:0 6px 12px;-webkit-overflow-scrolling:touch}',
      '.mcomp-group{position:sticky;top:0;z-index:1;padding:8px 8px 4px;font-size:11px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-base)}',
      '.mcomp-model{width:100%;display:flex;align-items:center;gap:6px;min-height:36px;margin:0 0 1px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:14px;text-align:left;cursor:pointer}',
      '.mcomp-model[data-selected]{background:var(--dsw-specific-selector)}',
      '.mcomp-model span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
      '.mcomp-foot{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;border-top:1px solid var(--dsw-alias-border-l2)}',
      '.mcomp-efforts{flex:1;min-width:0;display:flex;flex-wrap:nowrap;gap:5px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}',
      '.mcomp-efforts::-webkit-scrollbar{display:none}',
      '.mcomp-effort{flex:none;white-space:nowrap}',
      '.mcomp-effort{height:26px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:inherit;font:inherit;font-size:12px;cursor:pointer}',
      '.mcomp-effort[aria-checked="true"]{background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);border-color:transparent}',
      '.mcomp-page button:disabled{opacity:.5}',
      '.mcomp-note{padding:8px 14px;font-size:12px;color:var(--dsw-alias-label-tertiary)}',
      '.mcomp-error{margin:4px 10px;padding:6px 8px;border-radius:8px;font-size:12px;background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}',
    ].join('');

    const providerRank = (id) => (id === 'deepseek-account' ? 0 : id === 'deepseek-official' ? 1 : 2);
    // Effort chips for one model; a model with no declared default also offers
    // "Default" (no effort sent, the provider decides), as the stock menu does.
    const effortsOf = (model) => {
      const r = model.reasoning;
      if (r === undefined) return [];
      const list = r.efforts.map((e) => ({ key: e.id, effort: e.id, label: e.name }));
      return r.defaultEffort === undefined ? [{ key: '', effort: undefined, label: 'Default' }, ...list] : list;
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

    function ModelPage({ directory, onPick, onClose }) {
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
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
      }, [directory, onClose]);
      React.useLayoutEffect(() => {
        listRef.current?.querySelector('[data-selected]')?.scrollIntoView({ block: 'center' });
        pageRef.current?.querySelector('.mcomp-effort[aria-checked="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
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
        rows.push(h('div', { key: 'g:' + group.id, className: 'mcomp-group' }, groupName));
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

      // Effort levels of the current model only, always visible above the list.
      const currentModel =
        current === null
          ? undefined
          : state.groups.find((g) => g.id === current.provider)?.models.find((m) => m.id === current.model);
      const efforts = currentModel === undefined ? [] : effortsOf(currentModel);
      const activeEffort = current?.reasoningEffort ?? currentModel?.reasoning?.defaultEffort;
      const effortBar =
        efforts.length === 0
          ? null
          : h(
              'div',
              { className: 'mcomp-efforts', role: 'group', 'aria-label': 'Reasoning effort' },
              efforts.map((level) =>
                h(
                  'button',
                  {
                    key: level.key,
                    type: 'button',
                    className: 'mcomp-effort',
                    role: 'menuitemradio',
                    'aria-checked': activeEffort === level.effort,
                    disabled: busy,
                    onClick: () => pick(current.provider, current.model, level.effort),
                  },
                  level.label,
                ),
              ),
            );

      return h(
        'div',
        { ref: pageRef, className: 'mcomp-page', role: 'dialog', 'aria-modal': true, 'aria-label': 'Model' },
        h('div', { className: 'mcomp-head' }, h('div', { className: 'mcomp-title' }, 'Model')),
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

    // A capture-phase tap on the stock model trigger opens the page instead of
    // the stock popup, for the Session tagged on its composer card.
    function installModelPage(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/model-page';
        style.textContent = '@media ' + SCOPE + '{' + PAGE_CSS + '}';
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: model page styles');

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
          root.render(h(ModelPage, { directory, onPick, onClose: () => close(true) }));
          return true;
        };
        const onClick = (event) => {
          if (!window.matchMedia(SCOPE).matches) return;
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

    return { installModelPage };
  },
});
