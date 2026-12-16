// Session context menu in the left sidebar. Package-local chunk of
// @local/dsh-mobile-composer, loaded on demand by client.js through
// require.async. Self-contained: it may require only platform modules, never
// another client*.js file.
//
// On desktop the chat header (title, Chat / Trajectory / Benchmarks / Context
// / Fleet tabs, more-actions, right-sidebar button) is hidden by client.js.
// Its navigation moves here: right-clicking a session row in the left sidebar
// opens a menu with one entry per view, the right sidebar, the Stats tab and
// the entries of the row's own ⋯ menu (pin, rename, fork, archive, copy id),
// whose button is hidden on desktop. Picking a view opens that session (if it
// is not open already) and selects the view.
//
// Views are switched through the stock header tabs, which stay mounted
// (display:none) for the open session: the entry clicks the tab with the same
// label. The list is read live from that header, so a view another plugin
// adds gets an entry too.
//
// Rows carry no session id in the DOM, so a hidden row-action entry stamps
// data-mcv-session on its row; the menu reads it from the clicked row.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.views.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    const TABS = '.pI_x6G_centerCol .wSkVaW_header [role="tab"]';
    const ROW = '[role="treeitem"][data-mcv-session]';
    const STATS_KIND = 'mcomp-stats';

    const CSS =
      '.mcv-stamp{display:none}' +
      '.mcv-menu{position:fixed;z-index:1200;box-sizing:border-box;min-width:200px;max-width:280px;padding:5px;border-radius:12px;background:var(--dsw-specific-menu,var(--dsw-specific-input-major));-webkit-backdrop-filter:var(--dsw-menu-backdrop-filter,none);backdrop-filter:var(--dsw-menu-backdrop-filter,none);box-shadow:0 0 0 .5px var(--dsw-alias-border-l2),0 10px 30px rgba(0,0,0,.32);color:var(--dsw-alias-label-primary);font-size:13px;line-height:18px;animation:mcv-in .08s ease-out}' +
      '@keyframes mcv-in{from{opacity:0;transform:scale(.98)}to{opacity:1;transform:none}}' +
      '.mcv-title{padding:6px 9px 6px;color:var(--dsw-alias-label-tertiary);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}' +
      '.mcv-sep{height:1px;margin:4px 6px;background:var(--dsw-alias-border-l2)}' +
      '.mcv-item{display:flex;align-items:center;gap:10px;width:100%;height:30px;padding:0 9px;border:0;border-radius:7px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}' +
      '.mcv-item:is(:hover,:focus-visible){background:var(--dsw-alias-interactive-bg-hover);outline:none}' +
      '.mcv-item svg{flex:none;width:15px;height:15px;color:var(--dsw-alias-label-secondary)}' +
      '.mcv-item[aria-current="true"]{color:var(--dsw-alias-state-business-primary)}' +
      '.mcv-item[aria-current="true"] svg{color:currentColor}' +
      '.mcv-item-label{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
      '.mcv-item[data-danger]{color:var(--dsw-alias-state-error-primary,#f06464)}' +
      '.mcv-item[data-danger] svg{color:currentColor}' +
      '.mcv-item[data-danger]:is(:hover,:focus-visible){background:var(--dsw-alias-interactive-bg-hover-danger,var(--dsw-alias-interactive-bg-hover))}' +
      '.mcv-check{flex:none;color:var(--dsw-alias-state-business-primary);font-size:12px}' +
      '.mcv-stock-icon{display:grid;place-items:center;flex:none;width:15px;height:15px;color:var(--dsw-alias-label-secondary)}' +
      '.mcv-stock-icon svg{width:15px;height:15px}' +
      // With a mouse the row ⋯ button is gone (its entries live in the
      // right-click menu). It stays in the DOM, invisible, because that menu
      // drives it. Touch keeps it: data-mcv-mouse is set only by a mouse.
      'html[data-mcv-mouse] [role="treeitem"][data-mcv-session] :is([class*="rowActions"]>button[data-context-menu-trigger],[class*="rowActions"]>span:has(>button):not(:has(.mcv-stamp))){position:absolute;width:0;height:0;overflow:hidden;opacity:0;pointer-events:none}' +
      // While the stock menu is opened only to be read or replayed, keep it
      // invisible and out of the way.
      'html[data-mcv-probing] [role="menu"]:not(.mcv-menu){opacity:0!important;visibility:hidden!important;pointer-events:none!important;animation:none!important;transition:none!important}' +
      '@media (prefers-reduced-motion:reduce){.mcv-menu{animation:none}}';

    // ---- glyphs (15px, 1.5 stroke, drawn for this plugin) -------------------
    const glyph = (...paths) =>
      h(
        'svg',
        { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        ...paths.map((d, i) => h('path', { key: i, d })),
      );
    const GLYPHS = {
      chat: () => glyph('M2.5 4.5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7l-3 2.5v-2.5h0a2 2 0 0 1-1.5-2z'),
      trajectory: () => glyph('M3 3.5h.01M3 8h.01M3 12.5h.01', 'M6 3.5h7M6 8h5M6 12.5h7'),
      benchmarks: () => glyph('M3 13V9M8 13V3M13 13V6.5', 'M2 13.5h12'),
      context: () => glyph('M8 2.5 2.5 5.25 8 8l5.5-2.75z', 'M2.5 8 8 10.75 13.5 8', 'M2.5 10.75 8 13.5l5.5-2.75'),
      fleet: () => glyph('M2.5 2.5h4.5v4.5H2.5zM9 2.5h4.5v4.5H9zM2.5 9h4.5v4.5H2.5zM9 9h4.5v4.5H9z'),
      generic: () => glyph('M3 3.5h10v9H3z', 'M3 6h10'),
      sidebar: () => glyph('M2.5 3.5h11v9h-11z', 'M10 3.5v9'),
      stats: () => glyph('M2.5 8h2l1.5-4 2.5 8 1.5-4h3.5'),
      more: () => glyph('M4 8h.01M8 8h.01M12 8h.01'),
      trash: () => glyph('M2.5 4.5h11', 'M6.5 4.5V3a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1.5', 'M4 4.5l.7 8.6a1 1 0 0 0 1 .9h4.6a1 1 0 0 0 1-.9l.7-8.6', 'M6.75 7v4.5M9.25 7v4.5'),
    };
    const glyphFor = (label) => (GLYPHS[label.trim().toLowerCase()] ?? GLYPHS.generic)();
    // Labels to offer before any session has been opened in this page.
    const FALLBACK = ['Chat', 'Trajectory', 'Benchmarks', 'Context', 'Fleet'];

    // ---- menu state ---------------------------------------------------------
    let menu = null; // { x, y, sessionId, title, isOpen, row }
    const listeners = new Set();
    const setMenu = (next) => {
      menu = next;
      for (const fn of listeners) fn();
    };
    const subscribe = (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    };
    const useMenu = () => React.useSyncExternalStore(subscribe, () => menu);

    const headerTabs = () => [...document.querySelectorAll(TABS)];
    // Whether the centre column shows this Session yet. Opening another
    // Session swaps the header only after a render or two; until then the
    // header still belongs to the previous Session, and clicking its tab
    // selected the view there, so the new Session opened on Chat. The
    // composer card carries its Session id (data-mcomp-session, stamped by
    // client.js); a Session without a composer counts once its sidebar row
    // is selected and the header has had a moment to follow.
    const showing = (sessionId, since) => {
      const card = document.querySelector('.pI_x6G_centerCol .uV2eYG_card[data-mcomp-session]');
      if (card !== null) return card.getAttribute('data-mcomp-session') === sessionId;
      const row = document.querySelector('[role="treeitem"][data-mcv-session="' + CSS.escape(sessionId) + '"]');
      return row !== null && isSelectedRow(row) && performance.now() - since > 400;
    };
    // DSH 0.2.2 shows only pinned views as header tabs (often just Chat);
    // the rest sit in the header's "More conversation views" menu. A view
    // that is not a tab is picked there, with the menu kept invisible.
    const MORE_VIEWS = '.pI_x6G_centerCol .wSkVaW_header [aria-label="More conversation views"]';
    const pickFromMoreViews = async (label) => {
      const more = document.querySelector(MORE_VIEWS);
      if (!(more instanceof HTMLElement)) return false;
      document.documentElement.setAttribute('data-mcv-probing', '');
      try {
        more.click();
        const menu = await waitFor(() => document.querySelector('.wSkVaW_viewsMoreMenu'), 800);
        const item = menu && [...menu.querySelectorAll('[role="menuitem"]')].find((m) => m.textContent.trim() === label);
        if (item) item.click();
        else closeStock();
        await waitFor(() => document.querySelector('.wSkVaW_viewsMoreMenu') === null, 800);
        return item != null;
      } finally {
        document.documentElement.removeAttribute('data-mcv-probing');
      }
    };
    // Select the view with this label once that Session's header is up.
    const selectView = (sessionId, label, deadline, since = performance.now()) => {
      if (showing(sessionId, since)) {
        const tab = headerTabs().find((t) => t.textContent.trim() === label);
        if (tab) {
          if (tab.getAttribute('aria-selected') !== 'true') tab.click();
          return;
        }
        if (document.querySelector(MORE_VIEWS) !== null) {
          void pickFromMoreViews(label);
          return;
        }
      }
      if (performance.now() < deadline) requestAnimationFrame(() => selectView(sessionId, label, deadline, since));
    };
    // ---- the row's stock ⋯ menu ---------------------------------------------
    // The ⋯ trigger is hidden by CSS; its menu is opened and read while
    // invisible (html[data-mcv-probing] hides the stock menu surface), so the
    // entries are whatever the stock menu offers for that row right now.
    // DSH 0.2.2 puts the ⋯ button straight in rowActions; older builds wrap it
    // in a span.
    const ROW_TRIGGER =
      '[class*="rowActions"] > button[data-context-menu-trigger], [class*="rowActions"] > span > button[aria-haspopup], [class*="rowActions"] > span > button';
    const STOCK_MENU = '[role="menu"]:not(.mcv-menu)';
    const triggerOf = (row) => row?.querySelector(ROW_TRIGGER) ?? null;
    const waitFor = (test, ms) =>
      new Promise((resolve) => {
        const until = performance.now() + ms;
        const tick = () => {
          const value = test();
          if (value || performance.now() > until) resolve(value || null);
          else requestAnimationFrame(tick);
        };
        tick();
      });
    const closeStock = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    const readRowActionsNow = async (row) => {
      const trigger = triggerOf(row);
      if (trigger === null) return [];
      document.documentElement.setAttribute('data-mcv-probing', '');
      try {
        trigger.click();
        const stock = await waitFor(() => document.querySelector(STOCK_MENU), 600);
        if (stock === null) return [];
        const actions = [...stock.querySelectorAll('[role="menuitem"]')]
          .filter((m) => m.getAttribute('aria-disabled') !== 'true' && !m.disabled)
          .map((m) => ({ label: m.textContent.trim(), icon: m.querySelector('svg')?.outerHTML ?? '' }))
          .filter((a) => a.label !== '');
        closeStock();
        await waitFor(() => document.querySelector(STOCK_MENU) === null, 800);
        return actions;
      } finally {
        document.documentElement.removeAttribute('data-mcv-probing');
      }
    };
    // Runs one of the row's stock actions.
    //
    // Direct path first: the row carries its own quick-action buttons (pin,
    // archive) in rowActions, hidden by CSS but still mounted, labelled with
    // the same text as the menu entry ("Pin session", "Archive session").
    // Clicking that button runs the action without opening any menu, so
    // nothing can flash on screen.
    //
    // Fallback (rename, fork, copy id): replay the entry through the stock ⋯
    // menu while it is hidden. The menu stays hidden until it has fully left
    // the DOM; removing the probing mark right after the click let the
    // closing menu paint for a frame or two, which showed as a menu that
    // flashed and vanished.
    const directActionOf = (row, label) =>
      [...row.querySelectorAll('[class*="rowActions"] button[aria-label]')].find(
        (b) => !b.hasAttribute('data-context-menu-trigger') && b.getAttribute('aria-label').trim() === label,
      ) ?? null;
    let probing = Promise.resolve();
    const invokeRowAction = (row, label) => {
      // Serialise with any read still in flight, so two probes never share
      // the hidden stock menu.
      probing = probing.then(() => runRowAction(row, label)).catch((error) => {
        console.error('[dsh-mobile-composer] session action failed', error);
      });
      return probing;
    };
    const readRowActions = (row) => {
      const read = probing.then(() => readRowActionsNow(row));
      probing = read.catch(() => {});
      return read;
    };
    const runRowAction = async (row, label) => {
      if (!row?.isConnected) return;
      const direct = directActionOf(row, label);
      if (direct !== null) {
        direct.click();
        return;
      }
      const trigger = triggerOf(row);
      if (trigger === null) return;
      document.documentElement.setAttribute('data-mcv-probing', '');
      try {
        trigger.click();
        const stock = await waitFor(() => document.querySelector(STOCK_MENU), 600);
        if (stock === null) return;
        const target = [...stock.querySelectorAll('[role="menuitem"]')].find((m) => m.textContent.trim() === label);
        if (target) target.click();
        else closeStock();
        // Keep it hidden until the stock menu (and any exit animation) is gone.
        if ((await waitFor(() => document.querySelector(STOCK_MENU) === null, 800)) === null) closeStock();
        await waitFor(() => document.querySelector(STOCK_MENU) === null, 400);
      } finally {
        document.documentElement.removeAttribute('data-mcv-probing');
      }
    };

    const isSelectedRow = (row) => row.getAttribute('aria-selected') === 'true' || /(^|\s)\S*_selected(\s|$)/.test(row.className);

    // ---- hidden stamp: puts the session id on its sidebar row ---------------
    function RowStamp({ sessionId }) {
      const ref = React.useRef(null);
      React.useLayoutEffect(() => {
        const row = ref.current?.closest('[role="treeitem"]');
        if (row == null) return undefined;
        row.setAttribute('data-mcv-session', String(sessionId));
        return () => row.removeAttribute('data-mcv-session');
      }, [sessionId]);
      return h('span', { ref, className: 'mcv-stamp', 'aria-hidden': true });
    }

    // ---- the menu -----------------------------------------------------------
    const makeMenu = (openSession, sidebarRight, hasStats) =>
      function SessionMenu() {
        const state = useMenu();
        const ref = React.useRef(null);
        const [pos, setPos] = React.useState(null);

        // Fit inside the viewport (again when the row's entries arrive and the
        // menu grows), then focus the first entry once.
        React.useLayoutEffect(() => {
          if (state === null || ref.current === null) {
            setPos(null);
            return;
          }
          const r = ref.current.getBoundingClientRect();
          const x = Math.max(8, Math.min(state.x, window.innerWidth - r.width - 8));
          const y = state.y + r.height + 8 > window.innerHeight ? Math.max(8, window.innerHeight - r.height - 8) : state.y;
          setPos({ x, y });
          if (!ref.current.contains(document.activeElement)) ref.current.querySelector('.mcv-item')?.focus({ preventScroll: true });
        }, [state]);

        // Dismiss on outside press, Escape, scroll, resize and blur.
        React.useEffect(() => {
          if (state === null) return undefined;
          const close = () => setMenu(null);
          const onDown = (event) => {
            if (!event.isTrusted) return;
            if (!(event.target instanceof Element) || !ref.current?.contains(event.target)) close();
          };
          const onKey = (event) => {
            // Only real key presses: the Escape that closes the stock ⋯ menu
            // after it has been read is synthetic and must not close this one.
            if (!event.isTrusted) return;
            if (event.key === 'Escape') {
              event.preventDefault();
              close();
              return;
            }
            if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
            event.preventDefault();
            const items = [...(ref.current?.querySelectorAll('.mcv-item') ?? [])];
            const at = items.indexOf(document.activeElement);
            const next = items[(at + (event.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
            next?.focus();
          };
          // The wheel closes it, not any scroll: reading the row's ⋯ entries
          // hands focus back to the hidden ⋯ button, which can scroll the
          // sidebar a few pixels and must not close this menu.
          const onWheel = (event) => {
            if (!(event.target instanceof Element) || !ref.current?.contains(event.target)) close();
          };
          document.addEventListener('pointerdown', onDown, true);
          document.addEventListener('keydown', onKey, true);
          document.addEventListener('wheel', onWheel, { capture: true, passive: true });
          window.addEventListener('resize', close);
          window.addEventListener('blur', close);
          return () => {
            document.removeEventListener('pointerdown', onDown, true);
            document.removeEventListener('keydown', onKey, true);
            document.removeEventListener('wheel', onWheel, true);
            window.removeEventListener('resize', close);
            window.removeEventListener('blur', close);
          };
        }, [state === null]);

        if (state === null) return null;
        const tabs = state.isOpen ? headerTabs() : [];
        const labels = [...new Set([...tabs.map((t) => t.textContent.trim()).filter(Boolean), ...FALLBACK])];
        const active = tabs.find((t) => t.getAttribute('aria-selected') === 'true')?.textContent.trim() ?? null;
        const run = (fn) => () => {
          setMenu(null);
          try {
            fn();
          } catch (error) {
            console.error('[dsh-mobile-composer] session menu action failed', error);
          }
        };
        const ensureOpen = () => {
          if (!state.isOpen) openSession(state.sessionId);
        };
        const item = (key, icon, label, onClick, current = false, danger = false) =>
          h(
            'button',
            { key, type: 'button', role: 'menuitem', className: 'mcv-item', 'aria-current': current, 'data-danger': danger || undefined, onClick },
            icon,
            h('span', { className: 'mcv-item-label' }, label),
            current && h('span', { className: 'mcv-check', 'aria-hidden': true }, '●'),
          );

        const entries = [];
        if (state.title) entries.push(h('div', { key: 'title', className: 'mcv-title', title: state.title }, state.title));
        for (const label of labels) {
          entries.push(
            item('view:' + label, glyphFor(label), label, run(() => {
              ensureOpen();
              requestAnimationFrame(() => selectView(state.sessionId, label, performance.now() + 5000));
            }), state.isOpen && active === label),
          );
        }
        entries.push(h('div', { key: 'sep1', className: 'mcv-sep', role: 'separator' }));
        if (sidebarRight) {
          let expanded = false;
          try {
            expanded = state.isOpen && sidebarRight.isExpanded();
          } catch {
            expanded = false;
          }
          entries.push(
            item('sidebar', GLYPHS.sidebar(), expanded ? 'Close right sidebar' : 'Open right sidebar', run(() => {
              if (state.isOpen) {
                sidebarRight.toggleExpanded();
                return;
              }
              ensureOpen();
              // The sidebar acts on the session on screen; wait until it is.
              const since = performance.now();
              const until = since + 5000;
              const tryOpen = () => {
                if (!showing(state.sessionId, since)) {
                  if (performance.now() < until) requestAnimationFrame(tryOpen);
                  return;
                }
                try {
                  if (!sidebarRight.isExpanded()) sidebarRight.toggleExpanded();
                } catch {
                  if (performance.now() < until) requestAnimationFrame(tryOpen);
                }
              };
              requestAnimationFrame(tryOpen);
            })),
          );
          if (hasStats()) {
            entries.push(
              item('stats', GLYPHS.stats(), 'Session stats', run(() => {
                ensureOpen();
                const since = performance.now();
                const until = since + 5000;
                const tryOpen = () => {
                  if (!showing(state.sessionId, since)) {
                    if (performance.now() < until) requestAnimationFrame(tryOpen);
                    return;
                  }
                  try {
                    sidebarRight.openTab(STATS_KIND);
                  } catch {
                    if (performance.now() < until) requestAnimationFrame(tryOpen);
                  }
                };
                requestAnimationFrame(tryOpen);
              })),
            );
          }
        }
        // The row's own ⋯ menu entries (pin, rename, fork, archive, copy id),
        // read from the stock menu right after this one opened. Each one
        // replays its click on the stock item, so the stock action runs
        // unchanged.
        // "Delete session" (client.delete.js) is this menu's own entry, not a
        // copy of the stock one: it is there from the first frame, whether or
        // not the stock ⋯ menu could be read.
        const deleteSession = window.__mcdDeleteSession;
        const stockActions = (state.actions ?? []).filter((action) => typeof deleteSession !== 'function' || action.label !== 'Delete session');
        if (stockActions.length > 0) {
          entries.push(h('div', { key: 'sep2', className: 'mcv-sep', role: 'separator' }));
          stockActions.forEach((action, i) => {
            entries.push(
              item(
                'row:' + i,
                h('span', { className: 'mcv-stock-icon', 'aria-hidden': true, dangerouslySetInnerHTML: { __html: action.icon } }),
                action.label,
                run(() => invokeRowAction(state.row, action.label)),
              ),
            );
          });
        }
        if (typeof deleteSession === 'function' && state.sessionId) {
          entries.push(h('div', { key: 'sep3', className: 'mcv-sep', role: 'separator' }));
          entries.push(
            item('delete', GLYPHS.trash(), 'Delete session', run(() => deleteSession(state.sessionId, state.title)), false, true),
          );
        }

        return h(
          'div',
          {
            ref,
            className: 'mcv-menu',
            role: 'menu',
            'aria-label': state.title ? 'Session menu: ' + state.title : 'Session menu',
            style: pos ? { left: pos.x + 'px', top: pos.y + 'px' } : { left: state.x + 'px', top: state.y + 'px', visibility: 'hidden' },
            onContextMenu: (event) => event.preventDefault(),
          },
          entries,
        );
      };

    function installViews(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/views';
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: session menu styles');

      ctx.effect(
        () =>
          ctx.slots.inject('sidebar.workspaces.session.row.action', () =>
            ctx.slots.register(
              { name: 'sidebar.workspaces.session.row.action', id: 'mobile-composer-session-stamp', order: 1000, label: 'Session id' },
              RowStamp,
            ),
          ),
        'dsh-mobile-composer: session row stamp',
      );

      const sidebarRight = ctx.get('sidebarRight');
      const hasStats = () => document.documentElement.hasAttribute('data-mcd-stats');
      ctx.effect(
        () =>
          ctx.slots.inject('shell.overlay', () =>
            ctx.slots.register(
              { name: 'shell.overlay', id: 'mobile-composer-session-menu', order: 50, label: 'Session menu' },
              makeMenu((id) => ctx.uiWorkspace.openSession(id), sidebarRight, hasStats),
            ),
          ),
        'dsh-mobile-composer: session menu',
      );

      // Right-click on a session row opens the menu. Gated on the pointer, not
      // on the desktop media query: an installed-app window matches the
      // app-mode query yet is still used with a mouse. A touch long-press
      // (which also fires contextmenu on Android) keeps the stock behaviour.
      // html[data-mcv-mouse] marks that a mouse is in use; the CSS hides the
      // row ⋯ button only then, so touch users always keep it.
      ctx.effect(() => {
        let lastPointer = 'mouse';
        const onPointer = (event) => {
          lastPointer = event.pointerType || 'mouse';
          if (lastPointer === 'mouse' && !document.documentElement.hasAttribute('data-mcv-mouse')) {
            document.documentElement.setAttribute('data-mcv-mouse', '');
          }
        };
        document.addEventListener('pointerdown', onPointer, true);
        document.addEventListener('pointermove', onPointer, { capture: true, passive: true });
        const onContext = (event) => {
          if (event.shiftKey || lastPointer !== 'mouse') return;
          const target = event.target;
          if (!(target instanceof Element)) return;
          const row = target.closest(ROW);
          if (row === null) return;
          event.preventDefault();
          // Keep the stock row menu closed; its entries are added below.
          event.stopPropagation();
          const title = row.querySelector('[class*="_title"]')?.textContent.trim() ?? '';
          const base = {
            x: event.clientX,
            y: event.clientY,
            sessionId: row.getAttribute('data-mcv-session'),
            title,
            isOpen: isSelectedRow(row),
            row,
          };
          // Open at once with the views; the row's own entries are read from
          // its stock ⋯ menu right after and added while this same menu is
          // still the one showing. A failed read only leaves them out.
          const opened = { ...base, actions: [] };
          setMenu(opened);
          readRowActions(row).then(
            (actions) => {
              if (menu !== null && menu.row === row && menu.x === opened.x && menu.y === opened.y && actions.length > 0) {
                setMenu({ ...menu, actions });
              }
            },
            (error) => console.error('[dsh-mobile-composer] reading the session actions failed', error),
          );
        };
        // Capture phase: since DSH 0.2.2 the stock row menu handles the
        // contextmenu event on the row and stops it there, so a bubbling
        // listener never sees it. Here the event is taken before React does.
        document.addEventListener('contextmenu', onContext, true);
        return () => {
          document.removeEventListener('contextmenu', onContext, true);
          document.removeEventListener('pointerdown', onPointer, true);
          document.removeEventListener('pointermove', onPointer, true);
          document.documentElement.removeAttribute('data-mcv-mouse');
          setMenu(null);
        };
      }, 'dsh-mobile-composer: session row right-click');
    }

    return { installViews };
  },
});
