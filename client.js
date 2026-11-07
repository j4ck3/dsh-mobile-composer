// Client half of @local/dsh-mobile-composer: a simplified, touch-sized composer.
//
// Mostly CSS, scoped to installed app windows and touch devices (the same scope
// as @canary-builds/dsh-mobile-ui), so desktop browser tabs keep the stock UI.
// Also moves the chat header behind a hamburger button in shell.overlay.
//
// Selectors prefer the stable [data-slot] wrappers the slot renderer emits.
// The composer card, row and buttons expose only CSS-module classes, so those
// rules use the hashed names from dsh-client-ui-conversation (uV2eYG_*) and
// dsh-client-ui-model-selection (_7KE1Ra_*) of DSH 0.2.1-rc.2. After a DSH
// upgrade that re-hashes them, these rules silently stop applying; update the
// prefixes from /plugins/@deepseek-ai/dsh-client-ui-conversation/client.js.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    // Set on <html> while the extra composer controls and status are shown.
    const ATTR = 'data-mobile-composer-expanded';
    const STORAGE_KEY = 'dsh-mobile-composer.expanded';
    const SESSION_ATTR = 'data-mcomp-session';
    // Set on <html> while the chat header is open from the hamburger menu.
    const HEADER_ATTR = 'data-mcomp-header-open';
    const SCOPE =
      '(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui),(hover:none) and (pointer:coarse)';
    // The sidebar while it covers the whole screen (open, right panel closed).
    const SB = '.pI_x6G_frame:not([data-sidebar-collapsed])[data-rightbar-collapsed] ';

    const rules = [
      // Card: rounder, hairline border, tight padding.
      '.uV2eYG_card{border-radius:22px;border:1px solid var(--dsw-alias-border-l2);box-shadow:none;gap:2px;padding:4px 0 0}',
      '.uV2eYG_cardWorkspaceTrigger:after{border-radius:22px}',

      // Text: 16px is the smallest size that stops iOS Safari zooming on focus.
      '.uV2eYG_card{font-size:16px;line-height:22px}',
      '.uV2eYG_input{min-height:36px;padding:6px 12px 0 14px}',
      '.uV2eYG_placeholder{inset:6px 12px auto 14px}',
      '.uV2eYG_hero .uV2eYG_input{min-height:44px}',

      // Tool row: add, controls toggle, model and send. Permission, plan, the
      // input.right extras and the status dock below the card appear only while
      // the controls toggle is on. Every group may shrink so nothing overflows
      // the card on narrow phones.
      '.uV2eYG_row{padding:2px 6px 6px;gap:6px;flex-wrap:nowrap}',
      '.uV2eYG_tools,.uV2eYG_trailing,.uV2eYG_standardControls,.uV2eYG_modes{gap:6px;min-width:0}',
      '.uV2eYG_trailing{flex:0 1 auto}',
      'html:not([' + ATTR + ']) :is([data-slot="conversation.input.permission"],[data-slot="conversation.input.plan"],[data-slot="conversation.input.right"],[data-slot="conversation.composer.dock"]){display:none!important}',
      'html:not([' + ATTR + ']) :is(.uV2eYG_modes,.uV2eYG_dock){display:none}',
      'html[' + ATTR + '] .uV2eYG_row{flex-wrap:wrap}',
      'html[' + ATTR + '] .uV2eYG_tools{flex-wrap:wrap}',
      'html[' + ATTR + '] .uV2eYG_dock{padding:4px 0 0;flex-wrap:wrap;gap:8px}',

      // Controls toggle: same round shape as +, filled while on.
      '.mcomp-toggle{display:grid;place-items:center;flex:none;width:30px;height:30px;padding:0;border-radius:999px;border:1px solid var(--dsw-alias-border-l2);background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.mcomp-toggle svg{width:15px;height:15px}',
      '.mcomp-toggle[aria-pressed="true"]{background:var(--dsw-specific-selector);border-color:transparent}',
      '.mcomp-toggle:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}',

      // Round 30px buttons.
      '.uV2eYG_add{width:30px;height:30px;background:transparent;border:1px solid var(--dsw-alias-border-l2)}',
      '.uV2eYG_add svg{width:14px;height:14px}',
      '.uV2eYG_primary{width:32px;height:32px;transform:none;background:var(--dsw-alias-label-primary);color:var(--dsw-specific-input-major)}',
      '.uV2eYG_primary:hover:not(:disabled){background:var(--dsw-alias-label-primary)}',
      '.uV2eYG_primary:disabled{opacity:.35}',

      // Model selector as a filled pill that truncates instead of pushing
      // neighbours; on very narrow rows the stock compact icon takes over.
      '[data-slot="conversation.input.model"]{min-width:0}',
      '._7KE1Ra_root{min-width:0}',
      '._7KE1Ra_trigger{height:30px;max-width:min(180px,42vw);min-width:0;padding:0 10px 0 12px;border-radius:999px;background:var(--dsw-specific-selector);color:var(--dsw-alias-label-primary);font-size:13px}',
      '._7KE1Ra_chevron{display:none}',

      // Open sidebar covers the whole screen instead of squeezing the chat into
      // the space beside it, whenever the right panel is closed. (dsh-mobile-ui
      // keyed this off data-details-collapsed, which DSH 0.2 no longer sets.)
      '.pI_x6G_frame:not([data-sidebar-collapsed])[data-rightbar-collapsed]{grid-template-columns:0px minmax(0,1fr) 0px!important}',
      '.pI_x6G_frame:not([data-sidebar-collapsed])[data-rightbar-collapsed]>.pI_x6G_sidebarCol{position:absolute;inset:0;z-index:16;background:var(--dsw-specific-sidebar-fill);animation:mcomp-slide-in .16s cubic-bezier(.2,.8,.2,1)}',
      '.pI_x6G_frame:not([data-sidebar-collapsed])[data-rightbar-collapsed]>.pI_x6G_handle{display:none}',
      '.pI_x6G_frame:not([data-sidebar-collapsed])[data-rightbar-collapsed] .hHd-Xa_root{width:100%!important;background:var(--dsw-specific-sidebar-fill);padding-top:max(6px,env(safe-area-inset-top));padding-bottom:max(6px,env(safe-area-inset-bottom))}',

      // One header row on the full-screen sidebar: the logo mark on the left,
      // then icon-only buttons on the right. Right to left: collapse, add
      // workspace, view options, search, the global panels (plugins,
      // automation tasks, context insights) and new session. The pieces live
      // in separate stock containers, so each is pinned into the row with
      // absolute positions against the sidebar root; the in-between
      // containers are unpositioned, so their overflow does not clip them.
      // Offsets derive from --mcomp-b (button size) and --mcomp-g (gap between
      // groups), with 2px gaps inside a group and three buttons per group; a
      // stock change to a group's size needs new offsets here. Phones under
      // 400px wide get smaller buttons so the row still clears the logo.
      SB + '.hHd-Xa_root{--mcomp-b:36px;--mcomp-g:8px;position:relative;padding-top:calc(env(safe-area-inset-top) + 56px)}',
      SB + ':is(.hHd-Xa_logoRow,.hHd-Xa_newSession,.hHd-Xa_panelList,.bhn1Oq_sectionHeader){position:absolute;top:calc(env(safe-area-inset-top) + 8px);height:var(--mcomp-b);margin:0;padding:0;box-sizing:border-box}',
      SB + '.hHd-Xa_logoRow{left:10px;right:10px;align-items:center;gap:0}',
      SB + '.hHd-Xa_brand{flex:none;width:var(--mcomp-b);height:var(--mcomp-b);padding:0;justify-content:center;border-radius:10px}',
      SB + '.hHd-Xa_brandName{display:none}',
      SB + '.hHd-Xa_toggle{margin-left:auto}',
      SB + '.hHd-Xa_panelList{right:calc(14px + 4 * var(--mcomp-b) + 2 * var(--mcomp-g));flex-direction:row;gap:2px}',
      SB + '.hHd-Xa_panelRow{width:var(--mcomp-b);height:var(--mcomp-b);min-height:0;margin:0;padding:0;justify-content:center;border-radius:10px}',
      SB + '.hHd-Xa_panelTitle{display:none}',
      SB + '.hHd-Xa_newSession{right:calc(18px + 7 * var(--mcomp-b) + 3 * var(--mcomp-g));width:var(--mcomp-b);padding:0;border:none;border-radius:10px;background:transparent;box-shadow:none}',
      SB + '.hHd-Xa_newSessionLabel{display:none}',
      SB + ':is(.hHd-Xa_newSessionLabelMask,.hHd-Xa_newSessionContent){width:auto;justify-content:center}',
      SB + '.hHd-Xa_newSessionContent svg{width:16px;height:16px}',
      SB + '.bhn1Oq_sectionHeader{right:calc(10px + var(--mcomp-b) + var(--mcomp-g));z-index:2;gap:0;overflow:visible}',
      SB + '.bhn1Oq_sectionLabel{display:none}',
      SB + '.bhn1Oq_headerActions{width:auto;max-width:none;margin-left:2px;gap:2px}',
      SB + '.bhn1Oq_searchSlot{flex:none;width:var(--mcomp-b);max-width:none;height:var(--mcomp-b)}',
      SB + '.bhn1Oq_search{width:var(--mcomp-b);height:var(--mcomp-b)}',
      SB + ':is(.hHd-Xa_iconButton,.bhn1Oq_iconButton,.bhn1Oq_searchButton){width:var(--mcomp-b);height:var(--mcomp-b);border-radius:10px}',
      SB + ':is(.hHd-Xa_iconButton,.bhn1Oq_iconButton,.bhn1Oq_searchButton) svg{width:16px;height:16px}',
      // Nothing may clip the row's icons. The workspace buttons are pinned
      // up from inside the region area, whose overflow:hidden box starts
      // below the row; iOS WebKit clips them by it where Chrome does not.
      // The list keeps its own scroller, and min-height:0 keeps the sizing
      // overflow:hidden gave the flex item. Some stock glyphs (Context
      // Insights) also draw past their viewBox, so the svgs show overflow.
      SB + '.hHd-Xa_regionArea{overflow:visible;min-height:0}',
      SB + ':is(.hHd-Xa_newSession,.hHd-Xa_brand,.bhn1Oq_search){overflow:visible}',
      SB + ':is(.hHd-Xa_logoRow,.hHd-Xa_newSession,.hHd-Xa_panelList,.bhn1Oq_sectionHeader) svg{overflow:visible}',
      // Open search takes the whole row up to the collapse button and sits
      // over the other icons; the stock code already hides its siblings.
      SB + '.bhn1Oq_sectionHeader:has(.bhn1Oq_searchSlotExpanded){left:10px;background:var(--dsw-specific-sidebar-fill)}',
      SB + '.bhn1Oq_searchSlotExpanded{flex:1}',
      SB + '.bhn1Oq_searchSlotExpanded{width:auto}',
      SB + '.bhn1Oq_searchSlotExpanded .bhn1Oq_search{width:100%;overflow:hidden}',
      '@media (max-width:400px){' + SB + '.hHd-Xa_root{--mcomp-b:32px;--mcomp-g:4px}}',

      // Closing is instant: no column slide, no sidebar fade, no rail slide-in.
      // The collapsed rail is hidden by dsh-mobile-ui anyway; its fade-out
      // (.hHd-Xa_fading, ~0.2s) would leave the overlay visible, so it is
      // hidden outright the moment the frame reports collapsed.
      '.pI_x6G_frame,.pI_x6G_frame[data-animating],.pI_x6G_frame .pI_x6G_handle,.pI_x6G_centerCol{transition:none!important}',
      '.hHd-Xa_fading>*{transition:none!important}',
      '.hHd-Xa_railIn :is(.hHd-Xa_iconButton,.hHd-Xa_newSession,.hHd-Xa_panelList,.hHd-Xa_regionArea,.hHd-Xa_footArea){animation:none!important}',
      '.pI_x6G_frame[data-sidebar-collapsed]>.pI_x6G_sidebarCol{visibility:hidden;pointer-events:none}',

      // One tap opens a session. iOS spends the first tap on :hover when that
      // hover changes what is displayed: session rows swap their time for the
      // row actions on hover, so opening one took two taps. On touch, hover
      // no longer changes rows (values restate the stock non-hover ones);
      // the row menu still opens while menuOpen is set.
      '.YDXeBa_projectRow:hover:not(.YDXeBa_menuOpen) .YDXeBa_rowActions{display:none!important}',
      // Session rows always show their actions instead, so hover changes
      // nothing there either: the archive button (unarchive on an archived
      // row) and the ⋯ menu sit after the time, at a touch size. The stock
      // row-action list puts archive first and pin second; pin stays in the
      // ⋯ menu. The actions span stops its own clicks, so a tap on archive
      // never opens the session.
      '.YDXeBa_sessionRow .YDXeBa_rowActions{display:inline-flex!important;gap:0;margin-left:2px}',
      '.YDXeBa_sessionRow .YDXeBa_rowActions .YDXeBa_iconButton{width:32px;height:32px;border-radius:8px}',
      '.YDXeBa_sessionRow .YDXeBa_rowActions .YDXeBa_iconButton svg{width:16px;height:16px}',
      '.YDXeBa_sessionRow [data-slot="sidebar.workspaces.session.row.action"]>.YDXeBa_iconButton:not(:first-child){display:none}',
      '.YDXeBa_sessionRow .YDXeBa_rowActions>:first-child{order:2}',
      '.YDXeBa_sessionRow:hover:not(.YDXeBa_menuOpen) .YDXeBa_time{display:block!important}',
      '.YDXeBa_sessionRow:hover:not(.YDXeBa_menuOpen) .YDXeBa_pinIndicator{display:inline-flex!important}',
      '.YDXeBa_projectRow:hover .YDXeBa_chevron{display:none!important}',
      '.YDXeBa_projectRow:hover .YDXeBa_folder{display:inline-flex!important}',

      // Fallback only (the model page normally replaces it): keep the stock
      // popup on screen and opaque if it ever opens.
      '._7KE1Ra_menu{left:8px!important;right:8px!important;max-width:none!important;background:var(--dsw-alias-bg-base)}',

      // Question card (ask_user_question, Mbwy4a_* from dsh-client-ui-user-
      // questions). Stock, the question text sits in the fixed header and
      // only the answers scroll, inside a card capped at min(60vh,520px): a
      // long question leaves the answers a sliver. On mobile the whole card
      // scrolls as one, the card may grow to most of the screen, and the
      // pager and Skip/Next row stays pinned to the bottom of the card.
      '.Mbwy4a_frame{padding-left:6px;padding-right:6px}',
      '.Mbwy4a_card:not(.Mbwy4a_cardMinimized){max-height:calc(100dvh - 120px - env(safe-area-inset-top));overflow-y:auto;overscroll-behavior:contain;padding-bottom:0}',
      '.Mbwy4a_card:not(.Mbwy4a_cardMinimized) .Mbwy4a_body{flex:none;overflow:visible;min-height:auto}',
      // Minimize and close sit on the label row, so the question text gets
      // the card's full width instead of wrapping beside a button column.
      '.Mbwy4a_header{position:relative;display:block;padding:14px 16px 0}',
      '.Mbwy4a_headingBlock{min-height:24px}',
      '.Mbwy4a_eyebrow{min-height:24px;margin:0 0 4px;padding-right:72px;line-height:24px}',
      '.Mbwy4a_headerActions{position:absolute;top:10px;right:10px;flex-wrap:wrap;justify-content:flex-end;max-width:calc(100% - 20px)}',
      '.Mbwy4a_iconButton{width:32px;height:32px}',
      '.Mbwy4a_header:has(.Mbwy4a_waitStatus,.Mbwy4a_waitButton){display:flex;flex-direction:column-reverse;gap:6px}',
      '.Mbwy4a_header:has(.Mbwy4a_waitStatus,.Mbwy4a_waitButton) .Mbwy4a_headerActions{position:static;max-width:none}',
      '.Mbwy4a_header:has(.Mbwy4a_waitStatus,.Mbwy4a_waitButton) .Mbwy4a_eyebrow{padding-right:0}',
      '.Mbwy4a_title{font-size:16px;line-height:23px}',
      '.Mbwy4a_options{padding:4px 6px}',
      '.Mbwy4a_option,.Mbwy4a_customRow{min-height:48px;padding:10px 8px}',
      '.Mbwy4a_footer{position:sticky;bottom:0;z-index:1;margin-top:8px;padding:10px 10px 10px 14px;background:var(--dsw-specific-input-major);border-top:1px solid var(--dsw-alias-border-l2)}',

      // Chat header lives behind a hamburger button. Closed, the header is
      // gone and the transcript gets the full height; the menu button floats
      // top-right, mirroring dsh-mobile-ui's whale button top-left. Open, the
      // header drops down as a card below the two buttons. Scoped to the
      // centre column so sidebar chats keep their own header. The card only
      // shows while the sidebar is collapsed, so it never covers the sidebar.
      '.pI_x6G_centerCol .wSkVaW_header{display:none}',
      '.pI_x6G_centerCol .wSkVaW_scrollBody{padding-top:64px}',
      'html[' + HEADER_ATTR + '] .pI_x6G_frame[data-sidebar-collapsed] .pI_x6G_centerCol .wSkVaW_header{display:grid;position:absolute;top:68px;left:8px;right:8px;z-index:19;height:auto;padding:8px 12px 6px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.28);animation:mcomp-drop .14s cubic-bezier(.2,.8,.2,1)}',
      '.mcomp-menu,.whalefab-button{background:color-mix(in srgb,var(--dsw-alias-bg-base) 82%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
      '.mcomp-menu{position:absolute;top:25.5px;right:10px;z-index:30;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:36px;height:36px;padding:0;border:none;border-radius:10px;color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.mcomp-menu svg{width:20px;height:20px}',
      '.mcomp-menu[aria-expanded="true"]{background:var(--dsw-specific-selector)}',
      '.mcomp-menu:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}',
      '.pI_x6G_frame:not([data-sidebar-collapsed]) .mcomp-menu,.pI_x6G_frame:not(:has(.pI_x6G_centerCol .wSkVaW_header)) .mcomp-menu{display:none}',
    ];
    // The toggle only exists on mobile; desktop keeps the stock composer.
    // The sidebar slides in fast when it opens (keyframes live outside @media);
    // closing stays instant, and reduced-motion users get no slide.
    const css =
      '.mcomp-toggle,.mcomp-menu{display:none}' +
      '@keyframes mcomp-slide-in{from{transform:translateX(-100%)}to{transform:none}}' +
      '@keyframes mcomp-drop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}' +
      '@media ' + SCOPE + '{' + rules.join('') + '}' +
      '@media (prefers-reduced-motion:reduce){.pI_x6G_sidebarCol,.wSkVaW_header{animation:none!important}}';

    // Model page and swipe gestures live in package-local chunks.

    const readExpanded = () => {
      try {
        return localStorage.getItem(STORAGE_KEY) === '1';
      } catch {
        return false;
      }
    };
    const writeExpanded = (on) => {
      document.documentElement.toggleAttribute(ATTR, on);
      try {
        localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
      } catch {
        /* private mode: state just won't persist */
      }
    };

    // Sliders glyph.
    const icon = h(
      'svg',
      { viewBox: '0 0 20 20', width: 15, height: 15, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', 'aria-hidden': true },
      h('path', { d: 'M3 6h8M15 6h2M3 14h2M9 14h8' }),
      h('circle', { cx: 13, cy: 6, r: 2 }),
      h('circle', { cx: 7, cy: 14, r: 2 }),
    );

    function ControlsToggle({ sessionId }) {
      const [on, setOn] = React.useState(() => document.documentElement.hasAttribute(ATTR));
      const ref = React.useRef(null);
      // Tag the composer card with its Session so the model page can find the
      // right model directory from the stock trigger (it carries no such data).
      React.useLayoutEffect(() => {
        const card = ref.current?.closest('.uV2eYG_card');
        if (card == null || sessionId === undefined) return undefined;
        card.setAttribute(SESSION_ATTR, String(sessionId));
        return () => card.removeAttribute(SESSION_ATTR);
      }, [sessionId]);
      React.useEffect(() => {
        // Several composers can mount (one per open Session view); keep them in sync.
        const observer = new MutationObserver(() => setOn(document.documentElement.hasAttribute(ATTR)));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: [ATTR] });
        return () => observer.disconnect();
      }, []);
      const label = on ? 'Hide controls and status' : 'Show controls and status';
      return h(
        'button',
        {
          ref,
          type: 'button',
          className: 'mcomp-toggle',
          'aria-label': label,
          title: label,
          'aria-pressed': on,
          // Keep the editor focused so the keyboard stays open.
          onMouseDown: (event) => event.preventDefault(),
          onClick: () => writeExpanded(!on),
        },
        icon,
      );
    }

    // Hamburger glyph.
    const menuIcon = h(
      'svg',
      { viewBox: '0 0 20 20', width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', 'aria-hidden': true },
      h('path', { d: 'M3.5 6h13M3.5 10h13M3.5 14h13' }),
    );
    const setHeaderOpen = (open) => document.documentElement.toggleAttribute(HEADER_ATTR, open);

    function HeaderMenu() {
      const [open, setOpen] = React.useState(() => document.documentElement.hasAttribute(HEADER_ATTR));
      React.useEffect(() => {
        const observer = new MutationObserver(() => setOpen(document.documentElement.hasAttribute(HEADER_ATTR)));
        observer.observe(document.documentElement, { attributes: true, attributeFilter: [HEADER_ATTR] });
        return () => observer.disconnect();
      }, []);
      const label = open ? 'Hide chat header' : 'Show chat header';
      return h(
        'button',
        {
          type: 'button',
          className: 'mcomp-menu',
          'aria-label': label,
          title: label,
          'aria-expanded': open,
          onClick: () => setHeaderOpen(!open),
        },
        menuIcon,
      );
    }

    return {
      inject: ['slots', 'layout'],
      apply(ctx) {
        ctx.effect(() => {
          document.documentElement.toggleAttribute(ATTR, readExpanded());
          return () => document.documentElement.removeAttribute(ATTR);
        }, 'dsh-mobile-composer: expanded state');
        ctx.effect(
          () =>
            ctx.slots.inject('conversation.input.left', () =>
              ctx.slots.register(
                { name: 'conversation.input.left', id: 'mobile-composer-toggle', order: -100, label: 'Composer controls' },
                ControlsToggle,
              ),
            ),
          'dsh-mobile-composer: controls toggle',
        );
        ctx.effect(
          () =>
            ctx.slots.inject('shell.overlay', () =>
              ctx.slots.register({ name: 'shell.overlay', id: 'mobile-composer-header-menu', order: 10, label: 'Chat header menu' }, HeaderMenu),
            ),
          'dsh-mobile-composer: header menu button',
        );
        // The dropped-down header closes again on a tap in the transcript or
        // the sidebar (which also covers switching Session), after picking a
        // tab, and on Escape. Taps in popups opened from the header (more actions,
        // reminders) leave it open.
        ctx.effect(() => {
          const close = () => setHeaderOpen(false);
          const onPointerDown = (event) => {
            if (!document.documentElement.hasAttribute(HEADER_ATTR)) return;
            const target = event.target;
            if (!(target instanceof Element)) return;
            if (target.closest('.mcomp-menu,.wSkVaW_header') !== null) return;
            if (target.closest('.pI_x6G_centerCol .wSkVaW_body,.pI_x6G_sidebarCol') !== null) close();
          };
          const onClick = (event) => {
            const target = event.target;
            if (target instanceof Element && target.closest('.pI_x6G_centerCol .wSkVaW_header [role="tab"]') !== null) close();
          };
          const onKey = (event) => {
            if (event.key === 'Escape') close();
          };
          document.addEventListener('pointerdown', onPointerDown, true);
          document.addEventListener('click', onClick, true);
          document.addEventListener('keydown', onKey);
          return () => {
            document.removeEventListener('pointerdown', onPointerDown, true);
            document.removeEventListener('click', onClick, true);
            document.removeEventListener('keydown', onKey);
            document.documentElement.removeAttribute(HEADER_ATTR);
          };
        }, 'dsh-mobile-composer: header menu dismissal');
        // Load the chunks; their effects attach to this plugin's context, so
        // they are disposed with it.
        require.async('./client.model-page.js').then((m) => m.installModelPage(ctx), (e) => console.error('[dsh-mobile-composer] model page failed to load', e));
        require.async('./client.swipe.js').then((m) => m.installSwipe(ctx), (e) => console.error('[dsh-mobile-composer] swipe failed to load', e));
        require.async('./client.search.js').then((m) => m.installSearch(ctx), (e) => console.error('[dsh-mobile-composer] search failed to load', e));
        require.async('./client.notify.js').then((m) => m.installNotify(ctx), (e) => console.error('[dsh-mobile-composer] notifications failed to load', e));
        require.async('./client.scroll.js').then((m) => m.installScroll(ctx), (e) => console.error('[dsh-mobile-composer] infinite scroll failed to load', e));
        // No keyboard on opening a session. The composer focuses itself every
        // time its Session changes; on a phone that pops the keyboard over the
        // chat. Focus is kept only when the user's last touch was on the
        // composer card (typing, +, controls) or on the model page (its pick
        // returns focus on purpose); any other focus on the editor is undone.
        //
        // The keyboard also closes once a message is sent. A send is a tap on
        // the primary button or Enter in the editor that leaves the editor
        // empty; Enter that only adds a line and a tap on Stop keep the
        // keyboard. The composer refocuses itself after sending, so focus is
        // refused until the user touches the screen again.
        ctx.effect(() => {
          if (!window.matchMedia(SCOPE).matches) return () => {};
          const EDITOR = '[role="textbox"][data-lexical-editor="true"]';
          let lastTouch = { at: -Infinity, allowed: false };
          let sentUntil = 0;
          const textOf = (editor) => (editor.textContent ?? '').trim();
          const watchSend = (editor) => {
            if (textOf(editor) === '') return;
            // Sending may finish after an await, so look a few times.
            for (const delay of [60, 200, 500]) {
              setTimeout(() => {
                if (!editor.isConnected || textOf(editor) !== '') return;
                sentUntil = performance.now() + 2000;
                if (document.activeElement === editor) editor.blur();
              }, delay);
            }
          };
          const onPointerDown = (event) => {
            const target = event.target;
            const allowed = target instanceof Element && target.closest('.uV2eYG_card,.mcomp-page') !== null;
            lastTouch = { at: performance.now(), allowed };
            // A new touch on anything other than the send button ends the
            // post-send block, so tapping the editor opens the keyboard.
            if (!(target instanceof Element && target.closest('.uV2eYG_primary'))) sentUntil = 0;
          };
          const onClick = (event) => {
            const target = event.target;
            const button = target instanceof Element ? target.closest('.uV2eYG_primary') : null;
            const editor = button?.closest('.uV2eYG_card')?.querySelector(EDITOR);
            if (editor instanceof HTMLElement) watchSend(editor);
          };
          const onKeyDown = (event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
            const target = event.target;
            if (target instanceof HTMLElement && target.matches(EDITOR)) watchSend(target);
          };
          const onFocusIn = (event) => {
            const target = event.target;
            if (!(target instanceof HTMLElement) || !target.matches(EDITOR)) return;
            if (performance.now() >= sentUntil && lastTouch.allowed && performance.now() - lastTouch.at < 1500) return;
            target.blur();
          };
          document.addEventListener('pointerdown', onPointerDown, true);
          document.addEventListener('click', onClick, true);
          document.addEventListener('keydown', onKeyDown, true);
          document.addEventListener('focusin', onFocusIn, true);
          return () => {
            document.removeEventListener('pointerdown', onPointerDown, true);
            document.removeEventListener('click', onClick, true);
            document.removeEventListener('keydown', onKeyDown, true);
            document.removeEventListener('focusin', onFocusIn, true);
          };
        }, 'dsh-mobile-composer: keyboard focus');
        // Opening the session menu (the sidebar, by the whale button or a
        // swipe) closes the keyboard: focus left in the chat, usually the
        // composer, is dropped. Focus inside the sidebar (its search field) is
        // left alone. The focus guard above then keeps the composer from
        // grabbing focus back, since the last touch was outside it.
        ctx.effect(() => {
          if (!window.matchMedia(SCOPE).matches) return () => {};
          const isOpen = () => document.querySelector('.pI_x6G_frame:not([data-sidebar-collapsed])') !== null;
          let wasOpen = isOpen();
          const observer = new MutationObserver(() => {
            const open = isOpen();
            if (open && !wasOpen) {
              const active = document.activeElement;
              if (active instanceof HTMLElement && active.closest('.pI_x6G_centerCol') !== null) active.blur();
            }
            wasOpen = open;
          });
          observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-sidebar-collapsed'] });
          return () => observer.disconnect();
        }, 'dsh-mobile-composer: no keyboard over the session menu');
        // New session closes the full-screen sidebar. Stock, the tap starts the
        // new session underneath the sidebar, which stays open over it, so a
        // second tap (collapse) was needed to see it. Covers the sidebar's New
        // session button, the brand mark (also New session) and the per-
        // workspace buttons. The collapse waits a tick so the stock click
        // handler runs first; dsh-mobile-ui does the same for session rows.
        ctx.effect(() => {
          if (!window.matchMedia(SCOPE).matches) return () => {};
          const NEW_SESSION = '.hHd-Xa_newSession,.hHd-Xa_brand,.YDXeBa_rowActions button[aria-label^="New session"]';
          const onClick = (event) => {
            const target = event.target;
            if (!(target instanceof Element)) return;
            if (target.closest('.pI_x6G_sidebarCol') === null || target.closest(NEW_SESSION) === null) return;
            if (document.querySelector('.pI_x6G_frame:not([data-sidebar-collapsed])[data-rightbar-collapsed]') === null) return;
            setTimeout(() => {
              if (document.querySelector('.pI_x6G_frame:not([data-sidebar-collapsed])') !== null) ctx.layout.toggleSidebar();
            }, 0);
          };
          document.addEventListener('click', onClick, true);
          return () => document.removeEventListener('click', onClick, true);
        }, 'dsh-mobile-composer: new session closes the sidebar');
        // iOS zooms the page into any focused field under 16px and does not
        // zoom back, which pushed the whole UI off-screen. maximum-scale=1
        // stops that auto-zoom (iOS still allows pinch zoom). Touch only.
        ctx.effect(() => {
          if (!window.matchMedia(SCOPE).matches) return () => {};
          const meta = document.querySelector('meta[name="viewport"]');
          if (meta === null) return () => {};
          const original = meta.getAttribute('content');
          meta.setAttribute('content', (original ?? 'width=device-width, initial-scale=1') + ', maximum-scale=1');
          return () => {
            if (original === null) meta.removeAttribute('content');
            else meta.setAttribute('content', original);
          };
        }, 'dsh-mobile-composer: no input zoom');
        ctx.effect(() => {
          const tag = document.createElement('style');
          tag.dataset.pluginCss = '@local/dsh-mobile-composer';
          tag.textContent = css;
          document.head.appendChild(tag);
          return () => tag.remove();
        }, 'dsh-mobile-composer: styles');
      },
    };
  },
});
