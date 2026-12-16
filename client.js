// Client half of @local/dsh-mobile-composer: a simplified, touch-sized composer.
//
// Mostly CSS, scoped to installed app windows and touch devices (the same scope
// as @canary-builds/dsh-mobile-ui), so desktop browser tabs keep the stock UI.
// Also moves the chat header behind a hamburger button in shell.overlay.
//
// Selectors prefer the stable [data-slot] wrappers the slot renderer emits.
// The composer card, row and buttons expose only CSS-module classes, so those
// rules use the hashed names from dsh-client-ui-conversation (uV2eYG_*) and
// dsh-client-ui-model-selection (_7KE1Ra_*), checked against DSH 0.2.2-rc.5.
// After a DSH upgrade that re-hashes or renames them, these rules silently
// stop applying; update them from the shipped client.js of the stock plugin
// (for example /plugins/@deepseek-ai/dsh-client-ui-conversation/client.js).
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    // Set on <html> while the extra composer controls and status are shown.
    const ATTR = 'data-mobile-composer-expanded';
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
      // Status info sits below the input box, shown only while the controls
      // toggle is on (off again after a reload).
      'html[' + ATTR + '] .uV2eYG_dock{position:relative;padding:4px 40px 0 8px;flex-wrap:wrap;gap:0 16px;justify-content:flex-start;align-items:center}',
      // Status text styled and placed like the transcript's "Deep diving"
      // line: left-aligned with the message text, 13px, its colour, no pill
      // chrome.
      'html[' + ATTR + '] .uV2eYG_dock button:not(.mcomp-dock-close){height:26px;padding:0!important;border-radius:0!important;background:transparent!important;font-size:13px!important;color:var(--dsw-alias-label-deep-diving,var(--dsw-alias-label-secondary))!important}',
      // Round close button for the status info, top-right of the dock. Shown
      // whenever the info is shown on mobile, so it can be hidden without
      // tapping into the input to reach the controls toggle (which is hidden
      // while the editor is not focused).
      '.mcomp-dock-close{position:absolute;top:0;right:0;display:flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:none;border-radius:999px;background:var(--mc-fill);color:var(--dsw-alias-label-primary);cursor:pointer;touch-action:manipulation}',
      '.mcomp-dock-close svg{width:14px;height:14px}',
      '.mcomp-dock-close:active{background:var(--dsw-alias-interactive-bg-hover)}',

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
      // DSH 0.2.2 drawer mode (narrow windows) gives the column an inline
      // 280px width; take the whole screen anyway, also while it slides out
      // after closing. The drawer slides in and
      // out with its own transform transition, so the slide-in keyframe above
      // is dropped here: both together played the slide twice.
      '.pI_x6G_frame[data-sidebar-drawer][data-rightbar-collapsed]>.pI_x6G_sidebarCol{width:auto!important;inset:0}',
      '.pI_x6G_frame[data-sidebar-drawer]:not([data-sidebar-collapsed])[data-rightbar-collapsed]>.pI_x6G_sidebarCol{animation:none}',
      // Its dimming mask stacks above the column; with nothing left to dim
      // it only greys the sidebar and swallows taps meant for its rows.
      '.pI_x6G_frame[data-sidebar-drawer]:not([data-sidebar-collapsed])[data-rightbar-collapsed] .pI_x6G_drawerMask{display:none}',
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
      //
      // DSH 0.2.2 moved the panel list into a positioned scroll region and
      // gave the workspace browser root a position too, so both are made
      // static again to keep the sidebar root as the containing block. The
      // panel list also gained a fourth entry (More), so New session sits
      // one button further left. The region's bottom fade would otherwise
      // anchor to the sidebar root and cover the footer, so it is hidden.
      SB + '.hHd-Xa_root{--mcomp-b:36px;--mcomp-g:8px;position:relative;padding-top:calc(env(safe-area-inset-top) + 56px)}',
      SB + ':is(.hHd-Xa_logoRow,.hHd-Xa_newSession,.hHd-Xa_panelList,.bhn1Oq_sectionHeader){position:absolute;top:calc(env(safe-area-inset-top) + 8px);height:var(--mcomp-b);margin:0;padding:0;box-sizing:border-box}',
      SB + '.hHd-Xa_logoRow{left:10px;right:10px;align-items:center;gap:0}',
      SB + '.hHd-Xa_brand{flex:none;width:var(--mcomp-b);height:var(--mcomp-b);padding:0;justify-content:center;border-radius:10px}',
      SB + '.hHd-Xa_brandName{display:none}',
      SB + '.hHd-Xa_toggle{margin-left:auto}',
      SB + ':is(.hHd-Xa_scrollRegion,.bhn1Oq_root){position:static}',
      SB + '.hHd-Xa_scrollFade{display:none}',
      SB + '.hHd-Xa_panelList{right:calc(14px + 4 * var(--mcomp-b) + 2 * var(--mcomp-g));flex-direction:row;gap:2px}',
      SB + '.hHd-Xa_panelEntry{width:var(--mcomp-b);padding:0;margin:0;border-inline:0}',
      SB + '.hHd-Xa_panelEntry .hHd-Xa_panelRow{padding:0;justify-content:center}',
      SB + '.hHd-Xa_panelUnpin{display:none}',
      SB + '.hHd-Xa_panelRow{width:var(--mcomp-b);height:var(--mcomp-b);min-height:0;margin:0;padding:0;justify-content:center;border-radius:10px}',
      SB + '.hHd-Xa_panelTitle{display:none}',
      SB + '.hHd-Xa_newSession{right:calc(20px + 8 * var(--mcomp-b) + 3 * var(--mcomp-g));width:var(--mcomp-b);padding:0;border:none;border-radius:10px;background:transparent;box-shadow:none}',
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

      // dsh-mobile-ui pulls the centre column 56px left to hide the collapsed
      // sidebar's icon rail. Since DSH 0.2.2 a narrow window runs the sidebar
      // as an overlay drawer (data-sidebar-drawer) whose grid column is 0px,
      // so there is no rail and that offset pushed the chat off the left edge.
      // Keep the offset only where the rail still exists.
      '.pI_x6G_frame[data-sidebar-drawer][data-sidebar-collapsed]>.pI_x6G_centerCol{margin-left:0}',

      // Chat header lives behind a hamburger button. Closed, the header is
      // gone and the transcript gets the full height; the menu button floats
      // top-right, mirroring dsh-mobile-ui's whale button top-left. Open, the
      // header drops down as a card below the two buttons. Scoped to the
      // centre column so sidebar chats keep their own header. The card only
      // shows while the sidebar is collapsed, so it never covers the sidebar.
      '.pI_x6G_centerCol .wSkVaW_header{display:none}',
      '.pI_x6G_centerCol .wSkVaW_scrollBody{padding-top:calc(env(safe-area-inset-top) + 48px)}',
      'html[' + HEADER_ATTR + '] .pI_x6G_frame[data-sidebar-collapsed] .pI_x6G_centerCol .wSkVaW_header{display:grid;position:absolute;top:calc(env(safe-area-inset-top) + 62px);left:8px;right:8px;z-index:19;height:auto;padding:8px 12px 6px;background:var(--dsw-alias-bg-base);border:1px solid var(--dsw-alias-border-l2);border-radius:16px;box-shadow:0 10px 30px rgba(0,0,0,.28);animation:mcomp-drop .14s cubic-bezier(.2,.8,.2,1)}',
      '.mcomp-menu,.whalefab-button{background:color-mix(in srgb,var(--dsw-alias-bg-base) 82%,transparent);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
      '.mcomp-menu{position:absolute;top:calc(env(safe-area-inset-top) + 9.5px);right:max(10px,env(safe-area-inset-right));z-index:30;display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:36px;height:36px;padding:0;border:none;border-radius:10px;color:var(--dsw-alias-label-primary);cursor:pointer}',
      '.mcomp-menu svg{width:20px;height:20px}',
      '.mcomp-menu[aria-expanded="true"]{background:var(--dsw-specific-selector)}',
      '.mcomp-menu:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:2px}',
      '.pI_x6G_frame:not([data-sidebar-collapsed]) .mcomp-menu,.pI_x6G_frame:not(:has(.pI_x6G_centerCol .wSkVaW_header)) .mcomp-menu{display:none}',

      // ---- Claude-app look ----------------------------------------------
      // Palette. Theme tokens arrive as inline styles on <body>, so the
      // overrides need !important to win. Dark mode uses a neutral charcoal
      // and light mode a warm off-white; --mc-* are this plugin's own fills.
      'body[data-ds-dark-theme]{--dsw-alias-bg-base:#151515!important;--dsw-specific-sidebar-fill:#151515!important;background-color:#151515;--mc-card:#1e1e1e;--mc-fill:#2e2e2e;--mc-glass:rgba(38,38,38,.78);--mc-hair:rgba(255,255,255,.08);--mc-code-bg:rgba(255,255,255,.07);--mc-code-fg:#8fb8f6;--mc-bubble:#2a2a2a;--mc-quiet:#a3a3a3}',
      'body{--mc-serif:ui-serif,"New York","Iowan Old Style",Georgia,"Noto Serif","Times New Roman",serif}',
      'body:not([data-ds-dark-theme]){--dsw-alias-bg-base:#faf9f5!important;--dsw-specific-sidebar-fill:#faf9f5!important;background-color:#faf9f5;--mc-card:#ffffff;--mc-fill:#efede6;--mc-glass:rgba(255,255,255,.8);--mc-hair:rgba(0,0,0,.09);--mc-code-bg:rgba(0,0,0,.05);--mc-code-fg:#1f5fbf;--mc-bubble:#ecebe4;--mc-quiet:#6b6a66}',

      // Floating top controls: round glass buttons over the transcript,
      // which scrolls underneath and fades out behind them.
      '.pI_x6G_frame .whalefab-button,.mcomp-pill{background:var(--mc-glass);border:1px solid var(--mc-hair);-webkit-backdrop-filter:blur(14px) saturate(1.4);backdrop-filter:blur(14px) saturate(1.4);box-shadow:0 4px 18px rgba(0,0,0,.18)}',
      '.pI_x6G_frame .whalefab-button{top:calc(env(safe-area-inset-top) + 6px);left:max(12px,env(safe-area-inset-left));width:52px;height:52px;border-radius:999px}',
      '.pI_x6G_frame .whalefab-mark{width:22px;height:22px}',
      '.mcomp-pill{position:absolute;top:calc(env(safe-area-inset-top) + 6px);right:max(12px,env(safe-area-inset-right));z-index:30;display:flex;align-items:center;box-sizing:border-box;height:52px;padding:0 3px;border-radius:999px}',
      '.mcomp-pill .mcomp-menu,.mcomp-new{position:static;display:flex;align-items:center;justify-content:center;width:48px;height:46px;padding:0;border:none;border-radius:999px;background:transparent;color:var(--dsw-alias-label-primary);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;-webkit-backdrop-filter:none;backdrop-filter:none}',
      // Visible press feedback, so a tap that starts a session reads as taken.
      '.mcomp-new:active,.mcomp-new[data-pressed]{background:var(--mc-fill)}',
      '.mcomp-pill .mcomp-menu[aria-expanded="true"]{background:var(--mc-fill)}',
      '.mcomp-new svg{width:24px;height:24px}',
      '.mcomp-pill .mcomp-menu svg{width:22px;height:22px}',
      '.mcomp-new:focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:-2px}',
      '.pI_x6G_frame:not([data-sidebar-collapsed]) .mcomp-pill,.pI_x6G_frame:not([data-sidebar-collapsed]) .mcomp-fade{display:none}',
      // Session name and output speed, always on screen: centred in the top
      // bar between the whale button (left, 56px) and the glass pill (right,
      // about 98px). The chat header that carries the title stays hidden and
      // the status dock with the tok/s pill is folded away, so this is the
      // only place both show. Click-through, like the rest of the overlay.
      '.mcomp-title{position:absolute;top:calc(env(safe-area-inset-top) + 6px);left:72px;right:122px;z-index:30;display:flex;flex-direction:column;align-items:center;justify-content:center;height:52px;min-width:0;pointer-events:none;text-align:center}',
      '.mcomp-title-name{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-primary);font-family:var(--mc-serif);font-size:15px;font-weight:500;line-height:20px;letter-spacing:-.01em}',
      '.mcomp-title-tps{color:var(--mc-quiet);font-size:11px;line-height:14px;font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.pI_x6G_frame:not([data-sidebar-collapsed]) .mcomp-title{display:none}',
      '.mcomp-fade{position:absolute;top:0;left:0;right:0;z-index:18;display:block;height:calc(env(safe-area-inset-top) + 76px);pointer-events:none;background:linear-gradient(var(--dsw-alias-bg-base) 55%,transparent)}',
      '.pI_x6G_centerCol .wSkVaW_scrollBody{padding-top:calc(env(safe-area-inset-top) + 60px)}',
      'html[' + HEADER_ATTR + '] .pI_x6G_frame[data-sidebar-collapsed] .pI_x6G_centerCol .wSkVaW_header{top:calc(env(safe-area-inset-top) + 60px);border-radius:20px;border-color:var(--mc-hair);background:var(--mc-card)}',

      // Safe areas: index.js serves viewport-fit=cover with the opaque
      // status bar, so the top inset is 0 in the iOS app and the rules below
      // pad by env(safe-area-inset-top) only where a device still reports
      // one (landscape notch, other browsers). The composer keeps clear of
      // the home indicator with a little less than the full bottom inset.
      // Full-screen settings and the right panel pad themselves the same way.
      '.VOzbGW_panel{box-sizing:border-box;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}',
      '.pI_x6G_rightbarCol{box-sizing:border-box;padding-top:env(safe-area-inset-top)}',
      // DSH 0.2.2 opens the right panel (file preview and the other tabs) as
      // an absolutely positioned layer at top:0 of that column, so the
      // column's padding no longer reaches it and its tab header sat under
      // the status bar, out of reach. Pad the panel itself.
      '.P3OORG_panel{box-sizing:border-box;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)}',

      // Transcript: Claude-style reading column. Assistant prose is set in
      // a serif at 15px; UI chrome and the user's own messages stay sans.
      '.pI_x6G_centerCol .EvIC1a_scroll{padding-left:18px;padding-right:18px}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5{font-family:var(--mc-serif);font-size:15px;line-height:24px;letter-spacing:-.003em}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 :is(h1,h2,h3,h4,h5,h6){font-family:var(--mc-serif);font-weight:600;letter-spacing:-.01em}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 h1{font-size:21px;line-height:28px;margin:24px 0 10px}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 h2{font-size:19px;line-height:26px;margin:24px 0 10px}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 h3{font-size:17px;line-height:24px;margin:20px 0 8px}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 h4{font-size:15px;line-height:24px}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 p{margin:12px 0}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 :where(ul,ol){margin:12px 0;padding-left:20px}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 li:not(:first-child){margin-top:9px}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 li::marker{line-height:24px;color:var(--dsw-alias-label-primary)}',
      '.pI_x6G_centerCol .hWmORq_body ._markdown_1ypvv_5 :not(pre)>code{padding:0 6px;border:1px solid var(--mc-hair);border-radius:6px;background:var(--mc-code-bg);color:var(--mc-code-fg);font-size:.85em!important;line-height:1.5}',
      '.pXSMma_titleGroup>:first-child{font-family:var(--mc-serif);font-weight:500;letter-spacing:-.01em}',
      '.pI_x6G_centerCol [data-message-bubble]{background:var(--mc-bubble);border-radius:20px;padding:9px 15px;font-size:15px;line-height:22px}',
      // Response actions: a quiet, evenly spaced icon row without the clock.
      '.pI_x6G_centerCol .TS9iAW_actions{gap:14px;margin-top:10px;margin-left:-6px}',
      '.pI_x6G_centerCol .TS9iAW_actions :is(.xzv4MW_action,._8_XoUG_action){width:32px;height:32px;color:var(--mc-quiet)}',
      '.pI_x6G_centerCol .TS9iAW_actions :is(.xzv4MW_action,._8_XoUG_action) svg{width:18px;height:18px}',
      '.pI_x6G_centerCol .xzv4MW_timeEnd{display:none}',

      // Composer: a soft rounded card with the text on top and a row of
      // round filled buttons below: + and the model pill on the left, mic
      // and a white send circle on the right.
      '.uV2eYG_root{padding:0 10px max(6px,calc(env(safe-area-inset-bottom) - 12px))}',
      '.uV2eYG_card{border-radius:28px;border:1px solid var(--mc-hair);background:var(--mc-card);padding:10px 0 0;gap:4px;font-size:17px;line-height:24px}',
      '.uV2eYG_cardWorkspaceTrigger:after{border-radius:28px}',
      '.uV2eYG_input{min-height:30px;padding:3px 14px 0 18px}',
      '.uV2eYG_placeholder{inset:3px 14px auto 18px;color:var(--mc-quiet)}',
      '.uV2eYG_hero .uV2eYG_input{min-height:52px}',
      '.uV2eYG_row{padding:4px 8px 8px;gap:8px}',
      '.uV2eYG_card>.mcomp-live{top:13px;right:14px}',
      '.uV2eYG_tools,.uV2eYG_trailing,.uV2eYG_standardControls{gap:8px}',
      '.uV2eYG_trailing{flex:1 1 auto;justify-content:flex-end}',
      '.uV2eYG_standardControls{margin-right:auto}',
      ':is(.uV2eYG_add,.mcomp-toggle,.mcomp-photo,.uV2eYG_card .ddpbLW_trigger){width:36px;height:36px;border:none;border-radius:999px;background:var(--mc-fill);color:var(--dsw-alias-label-primary)}',
      // Photo button: opens the system photo picker in one tap. It replaces
      // the + attach menu on mobile; the + button is hidden (its hidden file
      // input stays in place, the photo button uses it).
      '.mcomp-photo{display:grid;place-items:center;flex:none;padding:0;cursor:pointer;touch-action:manipulation}',
      '.uV2eYG_card .uV2eYG_add{display:none!important}',
      // The dictation button shows only while the input is not being typed
      // in; a recording in progress (expanded) always stays visible.
      '.uV2eYG_card:has([role="textbox"]:focus) .uV2eYG_activity:not(.uV2eYG_activityExpanded){display:none!important}',
      '.mcomp-photo svg{width:18px;height:18px}',
      '.uV2eYG_add svg,.uV2eYG_card .ddpbLW_trigger svg{width:17px;height:17px}',
      '.mcomp-toggle[aria-pressed="true"]{background:var(--dsw-alias-label-primary);color:var(--mc-card)}',
      '.uV2eYG_primary{width:36px;height:36px;background:var(--dsw-alias-label-primary);color:var(--mc-card)}',
      '.uV2eYG_primary svg{width:16px;height:16px}',
      '.uV2eYG_primary:disabled{opacity:.55}',
      '._7KE1Ra_trigger{height:36px;max-width:none;padding:0 13px;gap:5px;background:var(--mc-fill);font-size:14px}',
      '[data-slot="conversation.input.model"],._7KE1Ra_root{flex:0 1 auto;min-width:0;max-width:100%}',
      '._7KE1Ra_triggerIcon{display:none}',
      '._7KE1Ra_triggerEffort{color:var(--mc-quiet)}',

      // Resting composer: while the editor is not focused the card is one
      // row, + then the text then mic and send, like the Claude app before
      // you tap it. The row wrapper dissolves (display:contents) so its two
      // groups sit beside the text, and the controls toggle and model pill
      // hide. Focusing the editor restores text over buttons. Buttons taking
      // focus do not count, so a tap on + or the mic never reflows the card
      // under the finger. Attachments and an active recording keep the full
      // layout.
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)){flex-direction:row;align-items:center;gap:6px;padding:6px}',
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)) .uV2eYG_row{display:contents}',
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)) .uV2eYG_tools{order:0;flex:none}',
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)) .uV2eYG_scroll{order:1;flex:1 1 auto;min-width:0;max-height:24px;margin:0;overflow:hidden}',
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)) .uV2eYG_trailing{order:2;flex:none}',
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)) :is(.uV2eYG_standardControls,.uV2eYG_modes,[data-slot="conversation.input.left"]>:not(.mcomp-photo)){display:none!important}',
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)) .uV2eYG_input{min-height:24px;padding:0 4px}',
      '.uV2eYG_card:not(:has([role="textbox"]:focus,.uV2eYG_activityExpanded,[data-slot="conversation.input.attachments"]>*)) .uV2eYG_placeholder{inset:0 4px auto;white-space:nowrap;display:block}',
    ];
    // Desktop composer, Claude-web style: the visible box holds only the text
    // and a return-glyph send button; the tool row sits under the box with +
    // and mic on the left and the model and access mode as plain text on the
    // right. The card element keeps its full height (so the stock overlay and
    // menus still anchor to it); its background moves to a ::before that
    // stops above the tool row. The row's group wrappers dissolve so slot
    // occupants can be reordered; slot wrappers are display:contents, so
    // `order` goes on their children. Same hashed-class caveat as above.
    // Switch for the Claude-web desktop layout below. false restores the
    // stock desktop composer, status line and message actions (mobile is
    // unaffected); handy for comparing against stock.
    const DESKTOP_LAYOUT_ON = true;
    const DESKTOP = 'not ' + '((display-mode: standalone) or (display-mode: fullscreen) or (display-mode: minimal-ui) or ((hover:none) and (pointer:coarse)))';
    const RETURN_ICON =
      'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27none%27 stroke=%27black%27 stroke-width=%271.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M16 4.5v5.5a2 2 0 0 1-2 2H4.5%27/%3E%3Cpath d=%27M8 8.5 4.5 12 8 15.5%27/%3E%3C/svg%3E")';
    // Up arrow for the send button (the blue square in the box).
    const SEND_ICON =
      'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 20 20%27 fill=%27none%27 stroke=%27black%27 stroke-width=%271.8%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M10 16V4M5 9l5-5 5 5%27/%3E%3C/svg%3E")';
    // Check mark for the dictation stop button (stop and transcribe).
    const CHECK_ICON =
      'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27 fill=%27none%27 stroke=%27black%27 stroke-width=%271.5%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27%3E%3Cpath d=%27M2.25 8.5L5.5 11.75L13.75 4%27/%3E%3C/svg%3E")';
    const desktopRules = [
      // Sizes shared by the card, the tool row and the dock pinned over it.
      '.uV2eYG_root{--mcd-row:30px;--mcd-gap:6px}',
      '.uV2eYG_card{--mcd-return:' + RETURN_ICON + ';isolation:isolate;background:transparent;box-shadow:none;border-radius:0;padding:0;gap:var(--mcd-gap);font-size:14px;line-height:22px}',
      '.uV2eYG_card::before{content:"";position:absolute;inset:0 0 calc(var(--mcd-row) + var(--mcd-gap)) 0;z-index:-1;border-radius:22px;background:var(--dsw-specific-input-major);box-shadow:0 0 0 1px rgba(255,255,255,.07),0 6px 24px rgba(0,0,0,.18);pointer-events:none}',
      'body:not([data-ds-dark-theme]) .uV2eYG_card::before{box-shadow:0 0 0 1px rgba(0,0,0,.09),0 6px 24px rgba(0,0,0,.06)}',
      '.uV2eYG_cardWorkspaceTrigger::after{inset:0 0 calc(var(--mcd-row) + var(--mcd-gap)) 0;border-radius:22px}',
      // The box holds the text on top and a toolbar row under it (like Claude's
      // composer), so the text scroll leaves 44px at the bottom for the buttons.
      '.uV2eYG_scroll{margin:0;padding:0 0 44px 0}',
      '.uV2eYG_input,.uV2eYG_hero .uV2eYG_input{min-height:46px;padding:11px 0 11px 18px}',
      '.uV2eYG_placeholder{inset:11px 0 auto 18px}',
      // Send (and stop) inside the box, bottom right: a DeepSeek-blue rounded square
      // with a white up arrow, like Claude's composer.
      '.uV2eYG_primary{position:absolute;right:10px;bottom:calc(var(--mcd-row) + var(--mcd-gap) + 8px);width:36px;height:36px;border-radius:12px;transform:none;background:#4d6bfe;color:#fff}',
      '.uV2eYG_primary:hover:not(:disabled){background:#3d5ae8}',
      '.uV2eYG_primary:disabled{opacity:.5}',
      '.uV2eYG_primary[aria-label="Send message"] svg{display:none}',
      '.uV2eYG_primary[aria-label="Send message"]::after{content:"";width:20px;height:20px;background:currentColor;-webkit-mask:' + SEND_ICON + ' center/contain no-repeat;mask:' + SEND_ICON + ' center/contain no-repeat}',
      // Tool row under the box: + and mic, a spacer, then the right-hand text.
      '.uV2eYG_row{height:var(--mcd-row);padding:0 2px;gap:2px;flex-wrap:nowrap;justify-content:flex-start}',
      '.uV2eYG_row::before{content:"";order:2;flex:1 1 auto}',
      '.uV2eYG_tools,.uV2eYG_trailing,.uV2eYG_standardControls,.uV2eYG_modes{display:contents}',
      // Attach (+): a plain plus at the bottom left inside the box, like
      // Claude's composer.
      '.uV2eYG_add{position:absolute;left:10px;bottom:calc(var(--mcd-row) + var(--mcd-gap) + 8px);order:0;width:36px;height:36px;border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary)}',
      '.uV2eYG_add svg{width:18px;height:18px}',
      '.uV2eYG_add:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}',
      // Dictation (mic): inside the box, right next to the send button.
      // While dictating, the capture row (cancel, waveform, stop) takes the
      // mic's place in the box, left of the send button, instead of the tool
      // row below. The text keeps clear of it.
      '.uV2eYG_activity{position:absolute;right:52px;bottom:calc(var(--mcd-row) + var(--mcd-gap) + 12px);order:1}',
      '.uV2eYG_activityExpanded{position:absolute;right:52px;bottom:calc(var(--mcd-row) + var(--mcd-gap) + 9px);flex:none;width:260px;max-width:calc(100% - 120px);order:1}',
      '[data-slot="conversation.input.left"]>*{order:1}',
      '[data-slot="conversation.input.right"]>*{order:3}',
      '[data-slot="conversation.input.model"]>*{order:4}',
      // The desktop effort stepper (▼ level ▲) sits just after the model.
      '[data-slot="conversation.input.right"]>.mcomp-dstep{order:5}',
      '[data-slot="conversation.input.permission"]>*{order:6}',
      // Access mode is hidden while it is Full access (the usual setting); a
      // different mode shows here as a reminder. The model dialog has an
      // "Access mode" row that brings the control back to change it.
      'html:not([data-mcomp-show-access]) [data-slot="conversation.input.permission"]>:has(.iWlSmW_trigger[aria-label$="Full access"]){display:none}',
      '[data-slot="conversation.input.plan"]>*{order:7}',
      // Model and access mode as plain text: no fill, icon or chevron.
      ':is(._7KE1Ra_trigger,.iWlSmW_trigger){height:26px;padding:0 6px;background:transparent;font-size:13px;color:var(--dsw-alias-label-primary)}',
      '._7KE1Ra_trigger>svg:last-child,.iWlSmW_triggerIcon,.iWlSmW_chevron{display:none}',
      '._7KE1Ra_triggerEffort{margin-left:2px;color:var(--dsw-alias-label-tertiary)}',
      // No chat header. Its views (Chat, Trajectory, ...) and the right
      // sidebar toggle are in the right-click menu of the session rows in
      // the left sidebar (client.views.js); the session title is the row.
      // The header stays mounted but hidden: those icons drive its tabs, and
      // the session row's own ⋯ menu covers the header's More actions.
      // (A chunk's ?rev= follows this file; edit it to ship chunk changes.)
      // The session rows' ⋯ button is hidden on desktop too; its entries are
      // in the same right-click menu.
      // wSkVaW_* are dsh-client-ui-conversation's hashed classes.
      '.pI_x6G_centerCol .wSkVaW_header{display:none}',
      // No per-message action row (copy, feedback, context jump, branch, turn
      // usage, time) under assistant replies. The "Completed in" summary at
      // the top of each turn stays.
      '.pI_x6G_centerCol .TS9iAW_actions{display:none}',
      // One-word placeholder. The stock text stays in the DOM (and in the
      // editor's aria-label); only its rendering is swapped. The "choose a
      // workspace" prompt on the trigger card keeps its stock text.
      '.uV2eYG_card:not(.uV2eYG_cardWorkspaceTrigger) .uV2eYG_placeholder{font-size:0}',
      '.uV2eYG_card:not(.uV2eYG_cardWorkspaceTrigger) .uV2eYG_placeholder::before{content:"Reply";font-size:14px}',
      '.uV2eYG_hero .uV2eYG_card:not(.uV2eYG_cardWorkspaceTrigger) .uV2eYG_placeholder::before{content:"Ask"}',
      // Status dock moves into the tool row, right after the mic. It stays a
      // sibling of the card in the DOM, so it is pinned over the row by
      // absolute position: card left edge (the card is centred and capped at
      // the stock max width) plus the + and mic buttons. The pills show
      // short labels (data-mcd-short, set by the dock effect below); a pill
      // without one is hidden. Their stock detail panels open on hover. A recording widens the mic area, so the dock hides.
      '.uV2eYG_root{position:relative;--mcd-card-w:min(var(--dsh-composer-card-max-width,800px),100% - 2 * var(--dsh-composer-side-clearance,16px))}',
      '.uV2eYG_dock{position:absolute;left:calc(50% - var(--mcd-card-w) / 2);bottom:1px;height:var(--mcd-row);max-width:calc(var(--mcd-card-w) - 260px);padding:0;gap:6px 0;flex-wrap:wrap;align-items:center;align-content:flex-start;justify-content:flex-start;overflow:hidden}',
      // In a narrow column (right sidebar open) items that do not fit wrap to
      // a second line, which the fixed height clips, so whole items drop off
      // the end instead of squeezing into each other.
      '.uV2eYG_dock>*,.uV2eYG_dock [data-slot]>*,.uV2eYG_dock button[data-mcd-short]{flex:none}',
      '.uV2eYG_root:has(.uV2eYG_activityExpanded) .uV2eYG_dock{display:none}',
      '.uV2eYG_dock button[aria-haspopup="dialog"]:not([data-mcd-short]){display:none!important}',
      '.uV2eYG_dock button[data-mcd-short]{height:24px;padding:0 6px!important;border-radius:6px!important;background:transparent!important;color:var(--dsw-alias-label-tertiary)!important;font-size:12px!important;line-height:24px!important;font-variant-numeric:tabular-nums;white-space:nowrap}',
      '.uV2eYG_dock button[data-mcd-short]>*{display:none!important}',
      '.uV2eYG_dock button[data-mcd-short]::after{content:attr(data-mcd-short)}',
      // Progress rings. The context pill keeps its own stock ring (the SVG
      // meter). The Claude 5-hour pill gets the same ring drawn in CSS: 14px
      // box, circle of radius 5.5 with a 2px stroke (4.5px to 6.5px), track
      // in border-l3 and the arc in the label colour from 12 o'clock.
      '.uV2eYG_dock button[data-mcd-ring]{display:inline-flex!important;align-items:center;gap:5px}',
      '.uV2eYG_dock .JObwrW_trigger[data-mcd-ring]>svg{display:block!important;flex:none}',
      '.uV2eYG_dock .JObwrW_trigger[data-mcd-ring]>svg .JObwrW_fill{stroke:currentColor}',
      '.uV2eYG_dock .dsh-subscription-usage-pill[data-mcd-ring]::before{content:"";flex:none;width:14px;height:14px;border-radius:50%;background:conic-gradient(currentColor calc(var(--mcd-pct,0) * 1%),var(--dsw-alias-border-l3) 0);-webkit-mask:radial-gradient(circle,transparent 4.4px,#000 4.6px,#000 6.4px,transparent 6.6px);mask:radial-gradient(circle,transparent 4.4px,#000 4.6px,#000 6.4px,transparent 6.6px)}',
      '.uV2eYG_dock button[data-mcd-short]:is(:hover,[aria-expanded="true"]){background:var(--dsw-alias-interactive-bg-hover)!important;color:var(--dsw-alias-label-primary)!important}',
    ];
    // The toggle only exists on mobile; desktop keeps the stock composer.
    // dsh-mobile-ui styles its whale button only inside its mobile @media
    // query, so on desktop it rendered as a bare grey <button> in the top-left
    // corner; it is hidden there too. On mobile its own
    // [data-sidebar-collapsed] rule is more specific and still shows it.
    // The sidebar slides in fast when it opens (keyframes live outside @media);
    // closing stays instant, and reduced-motion users get no slide.
    const css =
      '.mcomp-toggle,.mcomp-photo,.mcomp-menu,.mcomp-pill,.mcomp-fade,.mcomp-title,.mcomp-dock-close,.whalefab-button{display:none}' +
      '@keyframes mcomp-slide-in{from{transform:translateX(-100%)}to{transform:none}}' +
      '@keyframes mcomp-drop{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}' +
      // Live dictation transcript: shown inside the input box, where the text
      // would appear (see installLiveDictation).
      '.uV2eYG_card>.mcomp-live{position:absolute;left:18px;right:18px;top:11px;z-index:6;max-height:40px;overflow:hidden;color:var(--dsw-alias-label-primary);font:inherit;white-space:pre-wrap;pointer-events:none}' +
      '.uV2eYG_card>.mcomp-live:empty{display:none}' +
      '.uV2eYG_card:has(>.mcomp-live:not(:empty)) .uV2eYG_placeholder{visibility:hidden}' +
      '@media ' + SCOPE + '{' + rules.join('') + '}' +
      (DESKTOP_LAYOUT_ON ? '@media ' + DESKTOP + '{' + desktopRules.join('') + '}' : '') +
      // Dictation capture row, recording or not: the waveform (or status text)
      // on the left, the buttons (cancel, stop) together on the right. The
      // stop button shows a check mark instead of the stock stop square.
      '[data-voice-activity]>button{order:1}' +
      '.ddpbLW_captureRow button:has(use[href="#dsw-icon-stop-fill-regular"]) svg{display:none}' +
      '.ddpbLW_captureRow button:has(use[href="#dsw-icon-stop-fill-regular"])::after{content:"";display:block;width:16px;height:16px;background:currentColor;-webkit-mask:' + CHECK_ICON + ' center/contain no-repeat;mask:' + CHECK_ICON + ' center/contain no-repeat}' +
      '@media (prefers-reduced-motion:reduce){.pI_x6G_sidebarCol,.wSkVaW_header{animation:none!important}}';

    // Model page and swipe gestures live in package-local chunks.

    // Not persisted: the controls and status start hidden on every load.
    const writeExpanded = (on) => {
      document.documentElement.toggleAttribute(ATTR, on);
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

    // X glyph for the status close button.
    const closeIcon = h(
      'svg',
      { viewBox: '0 0 20 20', width: 14, height: 14, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', 'aria-hidden': true },
      h('path', { d: 'M5.5 5.5l9 9M14.5 5.5l-9 9' }),
    );

    // Close button for the mobile status dock. The dock is only shown while
    // the expanded state is on, so this shows exactly when the info does.
    // On desktop it is hidden by the base CSS.
    function DockClose() {
      return h(
        'button',
        {
          type: 'button',
          className: 'mcomp-dock-close',
          'aria-label': 'Hide controls and status',
          title: 'Hide controls and status',
          onClick: () => writeExpanded(false),
        },
        closeIcon,
      );
    }

    // Photo glyph (picture frame).
    const photoIcon = h(
      'svg',
      { viewBox: '0 0 20 20', width: 18, height: 18, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      h('rect', { x: 2.75, y: 3.75, width: 14.5, height: 12.5, rx: 2.5 }),
      h('circle', { cx: 7, cy: 8, r: 1.4 }),
      h('path', { d: 'M3 14l4-3.8 3 2.6 3.2-3.3 3.8 3.8' }),
    );

    // Mobile only: opens the system photo picker straight away (on iOS it
    // starts at the most recent photos), skipping the + menu. It reuses the
    // composer's own hidden file input, limited to images for this one pick,
    // so the chosen photos attach exactly as through the menu.
    function PhotoButton() {
      const ref = React.useRef(null);
      const pick = () => {
        const input = ref.current?.closest('.uV2eYG_card')?.querySelector('input[type="file"]');
        if (!(input instanceof HTMLInputElement)) return;
        const previous = input.getAttribute('accept');
        input.setAttribute('accept', 'image/*');
        const restore = () => {
          if (previous === null) input.removeAttribute('accept');
          else input.setAttribute('accept', previous);
          input.removeEventListener('change', restore);
          input.removeEventListener('cancel', restore);
        };
        input.addEventListener('change', restore);
        input.addEventListener('cancel', restore);
        input.click();
      };
      return h(
        'button',
        {
          ref,
          type: 'button',
          className: 'mcomp-photo',
          'aria-label': 'Attach photos',
          title: 'Attach photos',
          // Keep the editor focused so the layout does not shift under the finger.
          onMouseDown: (event) => event.preventDefault(),
          onClick: pick,
        },
        photoIcon,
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

    // Pencil-on-square glyph for New session.
    const newIcon = h(
      'svg',
      { viewBox: '0 0 20 20', width: 20, height: 20, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
      h('path', { d: 'M9.5 3.5H6a2.5 2.5 0 0 0-2.5 2.5v8A2.5 2.5 0 0 0 6 16.5h8a2.5 2.5 0 0 0 2.5-2.5v-3.5' }),
      h('path', { d: 'M14.6 2.9a1.6 1.6 0 0 1 2.3 2.3L10.5 11.6 7.8 12.2l.6-2.7z' }),
    );

    // Top-right glass pill, Claude-app style: New session, then the chat
    // header menu. New session starts a draft in the current workspace.
    //
    // On touch, New session runs on touchend rather than on the synthetic
    // click. With the keyboard open, the first tap on iOS went to dismissing
    // it: focus left the composer, the page shifted under the finger and the
    // click never reached the button, so the tap seemed to do nothing.
    // Running on touchend (and cancelling the synthetic click) acts on the
    // first tap whatever the keyboard does. A touch that moves off the button
    // or scrolls does not count. Mouse and keyboard keep the plain click.
    const makeTopPill = (startSession) =>
      function TopPill() {
        const touch = React.useRef(null);
        const run = () => {
          setHeaderOpen(false);
          startSession();
        };
        return h(
          'div',
          { className: 'mcomp-pill' },
          h(
            'button',
            {
              type: 'button',
              className: 'mcomp-new',
              'aria-label': 'New session',
              title: 'New session',
              onTouchStart: (event) => {
                const t = event.touches[0];
                touch.current = event.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
                event.currentTarget.setAttribute('data-pressed', '');
              },
              onTouchMove: (event) => {
                const t = event.touches[0];
                if (touch.current !== null && Math.hypot(t.clientX - touch.current.x, t.clientY - touch.current.y) > 12) touch.current = null;
              },
              onTouchCancel: (event) => {
                touch.current = null;
                event.currentTarget.removeAttribute('data-pressed');
              },
              onTouchEnd: (event) => {
                const button = event.currentTarget;
                button.removeAttribute('data-pressed');
                const start = touch.current;
                touch.current = null;
                if (start === null) return;
                const t = event.changedTouches[0];
                const r = button.getBoundingClientRect();
                // Generous slop: the finger may land just outside the pill.
                if (t.clientX < r.left - 8 || t.clientX > r.right + 8 || t.clientY < r.top - 8 || t.clientY > r.bottom + 8) return;
                event.preventDefault(); // no synthetic click, no focus change
                document.activeElement instanceof HTMLElement && document.activeElement.blur();
                run();
              },
              onClick: run,
            },
            newIcon,
          ),
          h(HeaderMenu),
        );
      };

    // Hidden dock entry carrying tool-call statistics for the Session
    // statistics panel (filled in by the desktop status row effect). Turns
    // and steps come from the whole-log sessionStats projection. Tool calls
    // are counted from the tool-call blocks of the loaded transcript window;
    // when that window holds fewer steps than the projection counts (a long
    // or compacted Session), the count is marked partial.
    function ToolStats({ useChat, useProjection }) {
      const nodes = useChat((s) => s.legacy.nodes);
      const projected = useProjection('sessionStats');
      const value = React.useMemo(() => {
        let steps = 0;
        let tools = 0;
        const turns = new Set();
        const byName = new Map();
        for (const node of nodes ?? []) {
          if (node.kind !== 'assistant') continue;
          steps += 1;
          turns.add(node.turn);
          for (const block of node.blocks ?? []) {
            if (block.kind !== 'tool-call') continue;
            tools += 1;
            byName.set(block.name, (byName.get(block.name) ?? 0) + 1);
          }
        }
        const totalSteps = projected?.steps ?? steps;
        const top = [...byName].sort((a, b) => b[1] - a[1]).slice(0, 3);
        return JSON.stringify({
          turns: projected?.turns ?? turns.size,
          steps: totalSteps,
          tools,
          partial: steps < totalSteps,
          top,
        });
      }, [nodes, projected]);
      return h('span', { hidden: true, 'data-mcd-tool-stats': value });
    }

    // Top-bar title: the main Session's name and output speed. The overlay is
    // root-scoped and has no Session, so a hidden dock entry of each composer
    // publishes its Session's values here; only the composer inside the centre
    // column counts, so a sidebar chat never takes over the title. The
    // publisher token makes an unmount clear only its own values.
    let topInfo = null; // { token, title, tps }
    const topListeners = new Set();
    const setTopInfo = (next) => {
      topInfo = next;
      for (const fn of topListeners) fn();
    };
    const subscribeTop = (fn) => {
      topListeners.add(fn);
      return () => topListeners.delete(fn);
    };
    const formatTps = (stats) => {
      if (!stats || !(stats.decodeMs > 0) || !(stats.decodeTokens > 0)) return null;
      const tps = stats.decodeTokens / (stats.decodeMs / 1000);
      return (tps < 10 ? tps.toFixed(1) : String(Math.round(tps))) + ' tok/s';
    };

    function TopInfoSource({ sessionId, useSessions, useProjection }) {
      const ref = React.useRef(null);
      const title = useSessions((s) => s.byId[sessionId]?.displayTitle ?? '');
      const tps = formatTps(useProjection('sessionStats'));
      React.useLayoutEffect(() => {
        if (ref.current?.closest('.pI_x6G_centerCol') == null) return undefined;
        const token = {};
        setTopInfo({ token, title, tps });
        return () => {
          if (topInfo?.token === token) setTopInfo(null);
        };
      }, [title, tps]);
      return h('span', { ref, hidden: true });
    }

    function TopTitle() {
      const info = React.useSyncExternalStore(subscribeTop, () => topInfo);
      if (info === null || (info.title === '' && info.tps === null)) return null;
      return h(
        'div',
        { className: 'mcomp-title' },
        info.title !== '' && h('span', { className: 'mcomp-title-name' }, info.title),
        info.tps !== null && h('span', { className: 'mcomp-title-tps' }, info.tps),
      );
    }

    // Background fade under the floating top controls.
    function TopFade() {
      return h('div', { className: 'mcomp-fade', 'aria-hidden': true });
    }

    // ---- Live dictation ----------------------------------------------------
    // The stock dictation records the whole clip and transcribes it once, when
    // you stop. To show the words as you speak, the same microphone stream is
    // read here as well: the audio since the last committed phrase is
    // re-transcribed every few hundred milliseconds with the same provider and
    // the text is written into the input box. When a pause is heard the phrase
    // is committed, so only the next phrase has to be transcribed. The
    // check-mark stop button inserts the live text straight away and cancels
    // the stock wait for the whole-clip transcription.
    const liveInputActions = new Map(); // sessionId -> InputActions
    function LiveDictationProbe({ sessionId, inputActions }) {
      liveInputActions.set(sessionId, inputActions);
      React.useEffect(
        () => () => {
          if (liveInputActions.get(sessionId) === inputActions) liveInputActions.delete(sessionId);
        },
        [sessionId, inputActions],
      );
      return null;
    }

    function installLiveDictation(ctx) {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices) return () => {};
      let lastStream = null;
      const media = navigator.mediaDevices;
      let restore = null;
      if (typeof media.getUserMedia === 'function' && !media.getUserMedia.__mcomp) {
        const original = media.getUserMedia.bind(media);
        const wrapped = async (...args) => {
          const stream = await original(...args);
          lastStream = stream;
          return stream;
        };
        wrapped.__mcomp = true;
        media.getUserMedia = wrapped;
        restore = () => {
          if (media.getUserMedia === wrapped) media.getUserMedia = original;
        };
      }
      let live = null;

      const base64 = (bytes) => {
        let text = '';
        for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return btoa(text);
      };
      // Mono 16 kHz PCM16 WAV from float samples at any sample rate.
      const wave = (samples, rate) => {
        const n = Math.max(1, Math.round((samples.length * 16000) / rate));
        const bytes = new Uint8Array(44 + n * 2);
        const view = new DataView(bytes.buffer);
        const put = (at, text) => {
          for (let i = 0; i < text.length; i++) bytes[at + i] = text.charCodeAt(i);
        };
        put(0, 'RIFF');
        view.setUint32(4, 36 + n * 2, true);
        put(8, 'WAVE');
        put(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, 1, true);
        view.setUint16(22, 1, true);
        view.setUint32(24, 16000, true);
        view.setUint32(28, 32000, true);
        view.setUint16(32, 2, true);
        view.setUint16(34, 16, true);
        put(36, 'data');
        view.setUint32(40, n * 2, true);
        const step = rate / 16000;
        for (let i = 0; i < n; i++) {
          const x = i * step;
          const j = Math.floor(x);
          const f = x - j;
          const a = samples[Math.min(j, samples.length - 1)] ?? 0;
          const b = samples[Math.min(j + 1, samples.length - 1)] ?? 0;
          const value = Math.max(-1, Math.min(1, a + (b - a) * f));
          view.setInt16(44 + i * 2, Math.round(value * (value < 0 ? 32768 : 32767)), true);
        }
        return bytes;
      };
      const range = (s, startAt, endAt) => {
        const out = new Float32Array(Math.max(0, endAt - startAt));
        let at = 0;
        for (const chunk of s.chunks) {
          const chunkEnd = at + chunk.length;
          if (chunkEnd <= startAt) {
            at = chunkEnd;
            continue;
          }
          if (at >= endAt) break;
          const from = Math.max(0, startAt - at);
          const to = Math.min(chunk.length, endAt - at);
          out.set(chunk.subarray(from, to), at + from - startAt);
          at = chunkEnd;
        }
        return out;
      };
      const loudness = (s, startAt, endAt) => {
        const samples = range(s, startAt, endAt);
        let sum = 0;
        for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
        return Math.sqrt(sum / Math.max(1, samples.length));
      };
      const wordKey = (word) => word.toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');
      // Append a chunk's text to the committed text, dropping the words the
      // overlap made it repeat.
      const join = (committed, chunk) => {
        const a = committed.trim();
        const b = chunk.trim();
        if (a === '') return b;
        if (b === '') return a;
        const aw = a.split(/\s+/);
        const bw = b.split(/\s+/);
        const max = Math.min(aw.length, bw.length);
        for (let k = max; k > 0; k--) {
          let same = true;
          for (let i = 0; i < k; i++) {
            const key = wordKey(bw[i]);
            if (key === '' || key !== wordKey(aw[aw.length - k + i])) {
              same = false;
              break;
            }
          }
          if (same) return k < bw.length ? a + ' ' + bw.slice(k).join(' ') : a;
        }
        return a + ' ' + b;
      };

      const stopLive = () => {
        const s = live;
        live = null;
        if (s === null) return;
        s.active = false;
        clearTimeout(s.timer);
        s.abort.abort();
        try {
          s.source.disconnect();
        } catch {}
        try {
          s.processor.disconnect();
        } catch {}
        try {
          s.mute.disconnect();
        } catch {}
        s.context.close().catch(() => {});
        s.panel.remove();
        disarmSend(s);
      };

      const startLive = () => {
        const row = document.querySelector('[data-voice-activity="recording"]');
        const card = row?.closest('.uV2eYG_card');
        const remote = ctx.get('remote.speech');
        const stream = lastStream;
        if (card == null || remote == null || stream == null) return;
        const sessionId = card.getAttribute(SESSION_ATTR);
        const actions = sessionId === null ? null : liveInputActions.get(sessionId) ?? null;
        let context;
        try {
          context = new AudioContext({ sampleRate: 16000 });
        } catch {
          try {
            context = new AudioContext();
          } catch {
            return;
          }
        }
        const s = {
          active: true,
          abort: new AbortController(),
          chunks: [],
          length: 0,
          timer: 0,
          context,
          rate: context.sampleRate,
          remote,
          actions,
          span: actions?.captureInsertion?.() ?? null,
          committed: '',
          committedAt: 0,
          text: '',
          selection: undefined,
          finishing: false,
        };
        live = s;
        const panel = document.createElement('div');
        panel.className = 'mcomp-live';
        panel.setAttribute('role', 'status');
        card.appendChild(panel);
        s.panel = panel;
        s.card = card;
        armSend(s);
        try {
          s.source = context.createMediaStreamSource(stream);
          s.processor = context.createScriptProcessor(4096, 1, 1);
          s.mute = context.createGain();
          s.mute.gain.value = 0;
          s.processor.onaudioprocess = (event) => {
            if (!s.active) return;
            const data = event.inputBuffer.getChannelData(0);
            s.chunks.push(new Float32Array(data));
            s.length += data.length;
          };
          s.source.connect(s.processor);
          s.processor.connect(s.mute);
          s.mute.connect(context.destination);
        } catch {
          stopLive();
          return;
        }
        context.resume?.().catch(() => {});
        // Same provider and language as the stock dictation.
        Promise.resolve(remote.catalog?.())
          .then((result) => {
            if (s.active && result?.ok) s.selection = result.value?.selection;
          })
          .catch(() => {});
        const step = async () => {
          if (!s.active || s.finishing) return;
          if (document.querySelector('[data-voice-activity="recording"]') === null) {
            stopLive();
            return;
          }
          const end = s.length;
          const pending = end - s.committedAt;
          if (pending >= s.rate * 0.25) {
            const started = performance.now();
            try {
              const overlap = Math.round(s.rate * 0.3);
              const from = Math.max(0, s.committedAt - overlap);
              const samples = range(s, from, end);
              const request = { audioBase64: base64(wave(samples, s.rate)), ...(s.selection ?? {}) };
              const result = await remote.transcribe(request, s.abort.signal);
              if (s.active && !s.finishing && result?.ok && typeof result.value?.text === 'string') {
                const joined = join(s.committed, result.value.text);
                if (joined !== '') {
                  s.text = joined;
                  s.panel.textContent = joined;
                  s.panel.scrollTop = s.panel.scrollHeight;
                }
                // Commit on a pause (or a long run without one) so only the
                // next phrase is transcribed.
                const quiet = loudness(s, Math.max(0, end - Math.round(s.rate * 0.3)), end) < 0.012;
                if ((quiet && pending > s.rate * 0.5) || pending > s.rate * 5) {
                  s.committed = joined;
                  s.committedAt = end;
                }
              }
            } catch {}
            if (!s.active || s.finishing) return;
            const took = performance.now() - started;
            s.timer = setTimeout(step, Math.max(40, 250 - took));
            return;
          }
          s.timer = setTimeout(step, 80);
        };
        s.timer = setTimeout(step, 60);
      };

      // Stop (the check mark): settle the uncommitted tail, write the text into
      // the composer, then dismiss the stock recording without its whole-clip
      // transcription.
      const finishLive = async (button, send = false) => {
        const s = live;
        if (s === null || s.finishing) return;
        s.finishing = true;
        clearTimeout(s.timer);
        const end = s.length;
        let text = s.text;
        try {
          const overlap = Math.round(s.rate * 0.3);
          const from = Math.max(0, s.committedAt - overlap);
          const samples = range(s, from, end);
          const request = { audioBase64: base64(wave(samples, s.rate)), ...(s.selection ?? {}) };
          const result = await s.remote.transcribe(request, s.abort.signal);
          if (result?.ok && typeof result.value?.text === 'string') {
            const joined = join(s.committed, result.value.text);
            if (joined !== '') text = joined;
          }
        } catch {}
        if (text !== '' && s.actions !== null && s.span !== null) {
          s.actions.insertText(text, s.span);
        }
        const row = s.card?.querySelector('[data-voice-activity="recording"]') ?? button.closest('[data-voice-activity="recording"]');
        const cancel = row?.querySelector('button');
        stopLive();
        cancel?.click();
        // Send straight away: let the composer take the inserted text first.
        if (send && text !== '' && s.actions !== null) setTimeout(() => s.actions.submit(), 60);
      };

      // While dictating, the composer's send button sends the dictation: it
      // finishes the transcript, inserts it and submits, in one tap. The stock
      // button is disabled while the draft is empty, so it is enabled for the
      // recording and given back its state when the recording ends.
      const SEND = '.uV2eYG_primary';
      const isSend = (button) => /^send/i.test(button.getAttribute('aria-label') ?? '');
      const armSend = (s) => {
        const button = s.card?.querySelector(SEND);
        if (!(button instanceof HTMLButtonElement) || !isSend(button)) return;
        s.sendButton = button;
        s.sendWasDisabled = button.disabled;
        if (button.disabled) button.disabled = false;
      };
      const disarmSend = (s) => {
        const button = s.sendButton;
        if (button === undefined || !button.isConnected) return;
        // Restore only what we changed and only while the draft is still empty
        // (an inserted transcript enables it legitimately).
        const empty = (s.card?.querySelector('[role="textbox"]')?.textContent ?? '').trim() === '';
        if (s.sendWasDisabled && empty) button.disabled = true;
      };

      const onCaptureClick = (event) => {
        if (live === null || live.finishing) return;
        const target = event.target instanceof Element ? event.target.closest('button') : null;
        if (target === null) return;
        if (target === live.sendButton && isSend(target)) {
          if (live.actions === null || live.span === null) return;
          event.preventDefault();
          event.stopPropagation();
          void finishLive(target, true);
          return;
        }
        if (target.closest('[data-voice-activity="recording"]') === null) return;
        if (target.querySelector('use[href="#dsw-icon-stop-fill-regular"]') === null) return;
        if (live.actions === null || live.span === null) return; // leave it to the stock flow
        event.preventDefault();
        event.stopPropagation();
        void finishLive(target);
      };

      const check = () => {
        const row = document.querySelector('[data-voice-activity="recording"]');
        if (row !== null && live === null) startLive();
        else if (row === null && live !== null) stopLive();
      };
      const observer = new MutationObserver(check);
      observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-voice-activity'] });
      document.addEventListener('click', onCaptureClick, true);
      return () => {
        observer.disconnect();
        document.removeEventListener('click', onCaptureClick, true);
        stopLive();
        restore?.();
      };
    }

    return {
      inject: ['slots', 'layout', 'uiWorkspace'],
      apply(ctx) {
        ctx.effect(() => {
          // Start hidden on every load; the toggle shows the controls and
          // status only until the next reload.
          document.documentElement.toggleAttribute(ATTR, false);
          return () => document.documentElement.removeAttribute(ATTR);
        }, 'dsh-mobile-composer: expanded state');
        ctx.effect(() => installLiveDictation(ctx), 'dsh-mobile-composer: live dictation preview');
        ctx.effect(
          () =>
            ctx.slots.inject('conversation.composer.dock', () =>
              ctx.slots.register(
                { name: 'conversation.composer.dock', id: 'mobile-composer-live-actions', order: 103, label: 'Live dictation actions' },
                LiveDictationProbe,
              ),
            ),
          'dsh-mobile-composer: live dictation actions',
        );
        // Also in the tool row: the hero composer of a blank Session renders
        // this slot but not the dock, and the live dictation needs the
        // composer actions there too.
        ctx.effect(
          () =>
            ctx.slots.inject('conversation.input.right', () =>
              ctx.slots.register(
                { name: 'conversation.input.right', id: 'mobile-composer-live-actions', order: 900, label: 'Live dictation actions' },
                LiveDictationProbe,
              ),
            ),
          'dsh-mobile-composer: live dictation actions (tool row)',
        );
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
            ctx.slots.inject('conversation.input.left', () =>
              ctx.slots.register(
                { name: 'conversation.input.left', id: 'mobile-composer-photo', order: -200, label: 'Attach photos' },
                PhotoButton,
              ),
            ),
          'dsh-mobile-composer: photo button',
        );
        ctx.effect(
          () =>
            ctx.slots.inject('shell.overlay', () =>
              ctx.slots.register(
                { name: 'shell.overlay', id: 'mobile-composer-header-menu', order: 10, label: 'New session and chat header menu' },
                makeTopPill(() => ctx.uiWorkspace.startSession()),
              ),
            ),
          'dsh-mobile-composer: top pill',
        );
        ctx.effect(
          () =>
            ctx.slots.inject('conversation.composer.dock', () =>
              ctx.slots.register({ name: 'conversation.composer.dock', id: 'mobile-composer-tool-stats', order: 100, label: 'Tool call statistics' }, ToolStats),
            ),
          'dsh-mobile-composer: tool call statistics',
        );
        ctx.effect(
          () =>
            ctx.slots.inject('conversation.composer.dock', () =>
              ctx.slots.register({ name: 'conversation.composer.dock', id: 'mobile-composer-top-info', order: 101, label: 'Top bar session title source' }, TopInfoSource),
            ),
          'dsh-mobile-composer: top title source',
        );
        ctx.effect(
          () =>
            ctx.slots.inject('conversation.composer.dock', () =>
              ctx.slots.register(
                { name: 'conversation.composer.dock', id: 'mobile-composer-dock-close', order: 102, label: 'Status close' },
                DockClose,
              ),
            ),
          'dsh-mobile-composer: status close',
        );
        ctx.effect(
          () =>
            ctx.slots.inject('shell.overlay', () =>
              ctx.slots.register({ name: 'shell.overlay', id: 'mobile-composer-top-title', order: 5, label: 'Session title and speed' }, TopTitle),
            ),
          'dsh-mobile-composer: top title',
        );
        ctx.effect(
          () =>
            ctx.slots.inject('shell.overlay', () =>
              ctx.slots.register({ name: 'shell.overlay', id: 'mobile-composer-top-fade', order: -10, label: 'Top fade' }, TopFade),
            ),
          'dsh-mobile-composer: top fade',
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
        // they are disposed with it. A chunk's ?rev= follows client.js, so a
        // chunk-only change needs a client.js edit before browsers refetch it.
        require.async('./client.model-page.js').then(
          (m) => {
            m.installModelPage(ctx);
            // Desktop: ▼ effort ▲ right of the stock model button, which drops its own effort label; the level opens an effort list (larger controls). v2.58.0
            // Desktop: the model button opens a popover at the button (search, effort chips, models, settings). v2.61.0; v2.61.1 black popover
            m.installEffortStepper(ctx);
          },
          (e) => console.error('[dsh-mobile-composer] model page failed to load', e),
        );
        // Swipe chunk: v2.38.2 accepts the 0.2.2 drawer sidebar (a modal dialog).
        require.async('./client.swipe.js').then((m) => m.installSwipe(ctx), (e) => console.error('[dsh-mobile-composer] swipe failed to load', e));
        require.async('./client.search.js').then((m) => m.installSearch(ctx), (e) => console.error('[dsh-mobile-composer] search failed to load', e));
        require.async('./client.notify.js').then((m) => m.installNotify(ctx), (e) => console.error('[dsh-mobile-composer] notifications failed to load', e));
        require.async('./client.questions.js').then((m) => m.installQuestions(ctx), (e) => console.error('[dsh-mobile-composer] question list failed to load', e));
        // Every window: colour-coded Think and tool rows with a timer per step. v2.41.0
        require.async('./client.activity.js').then((m) => m.installActivity(ctx), (e) => console.error('[dsh-mobile-composer] activity rows failed to load', e));
        // Every window: "Delete session" in the session menu, removing its files on the Host. v2.59.0; v2.59.2 right-click menu reads session actions from ctx.contextMenus (one menu)
        require.async('./client.delete.js').then((m) => m.installDelete(ctx), (e) => console.error('[dsh-mobile-composer] delete session failed to load', e));
        // Right-click session menu (any window used with a mouse). v2.36.1; v2.60.0 adds the view icon rail above the turn navigation; v2.60.1 plain white rail icons that grow on hover; v2.60.2 solid black rail background
        // Session menu (v2.54.1 waits for the target Session and opens views from More views): v2.42.1 runs pin/archive through the row's own buttons
        // and keeps the replayed stock ⋯ menu hidden until it has closed.
        if (DESKTOP_LAYOUT_ON) require.async('./client.views.js').then((m) => m.installViews(ctx), (e) => console.error('[dsh-mobile-composer] session menu failed to load', e));
        // Desktop only: right-sidebar Stats tab (opened from the sidebar guide).
        if (DESKTOP_LAYOUT_ON) require.async('./client.stats.js').then((m) => m.installStats(ctx), (e) => console.error('[dsh-mobile-composer] stats tab failed to load', e));
        // Opening the session menu (the sidebar, by the whale button or a
        // swipe) closes the keyboard: focus left in the chat, usually the
        // composer, is dropped. Focus inside the sidebar (its search field) is
        // left alone. DSH does not refocus the composer on phones, so the
        // keyboard stays down until the user taps the editor again.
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
        // Desktop status in the tool row: short labels for the dock pills and
        // hover-to-open for their stock detail panels. Labels derive from each
        // pill's aria-label, which the stock pill keeps current:
        //   activity "1 turns 13 steps · 192 tok/s"      -> "192 tok/s"
        //   usage    "1.4M tok · Cache hit 97%"          -> "1.4M tok"
        //   subscription "Subscription usage · Claude · 8% used / 15% used" -> "Claude 8%"
        //   context  "12% of context used"               -> "Context 12%"
        // (the first percentage is the session window). The subscription and
        // context pills also get data-mcd-ring and --mcd-pct, which draw the
        // stock context meter's progress ring in front of the label. Every stock pill
        // gets a label, so each detail panel stays reachable on hover; a pill
        // whose text no longer matches stays hidden by the CSS.
        ctx.effect(() => {
          if (!DESKTOP_LAYOUT_ON) return () => {};
          const DOCK_PILL = '.uV2eYG_dock button[aria-haspopup="dialog"]';
          const shortOf = (button) => {
            const label = button.getAttribute('aria-label') ?? '';
            const parts = label.split('·').map((part) => part.trim());
            const stat = button.closest('[data-composer-stat]')?.getAttribute('data-composer-stat');
            if (stat === 'activity') return parts.find((part) => /tok\/s$/.test(part)) ?? null;
            if (stat === 'usage') return parts.find((part) => /tok$/.test(part)) ?? null;
            if (button.closest('.JObwrW_root') !== null) {
              const pct = label.match(/^(\d+(?:\.\d+)?)%/);
              return pct ? { text: 'Context ' + pct[1] + '%', ring: Number(pct[1]) } : null;
            }
            if (button.classList.contains('dsh-subscription-usage-pill')) {
              // dsh-plugin-subscriptions >= 0.9.14 shows only the session's
              // provider: "Subscription usage · Claude · 8% used / 15% used"
              // (or "92% left" in remaining mode). The first percentage is the
              // session window; the ring always shows the used share.
              const name = parts[1];
              const pct = parts[2]?.match(/^(\d+(?:\.\d+)?)%\s*(used|left)/);
              if (!name || !pct) return null;
              const used = pct[2] === 'left' ? 100 - Number(pct[1]) : Number(pct[1]);
              return { text: name + ' ' + pct[1] + '%' + (pct[2] === 'left' ? ' left' : ''), ring: used };
            }
            return null;
          };
          // Extra rows at the top of the Session statistics panel: turns,
          // steps, tool calls and the most used tools, read from the hidden
          // ToolStats entry in the same dock. The stock panel re-measures its
          // size, so it stays anchored above the pill as the rows are added.
          const STATS_PANEL = '[role="dialog"] dl[data-session-stats-details]';
          const rowsFor = (stats) => {
            const rows = [
              ['Turns', String(stats.turns)],
              ['Steps', String(stats.steps)],
              ['Tool calls', (stats.partial ? '≥ ' : '') + stats.tools],
            ];
            if (stats.top.length > 0) rows.push(['Top tools', stats.top.map(([name, n]) => name + ' ' + n).join(' · ')]);
            return rows;
          };
          const augment = () => {
            const dl = document.querySelector(STATS_PANEL);
            if (dl === null) return;
            const pill = document.querySelector('.uV2eYG_dock [data-composer-stat="activity"] button[aria-expanded="true"]');
            const source = pill?.closest('.uV2eYG_dock')?.querySelector('[data-mcd-tool-stats]');
            if (source == null) return;
            let stats;
            try {
              stats = JSON.parse(source.getAttribute('data-mcd-tool-stats') ?? '');
            } catch {
              return;
            }
            const rows = rowsFor(stats);
            const key = JSON.stringify(rows);
            if (dl.getAttribute('data-mcd-rows') === key) return;
            for (const old of dl.querySelectorAll('[data-mcd-row]')) old.remove();
            const first = dl.firstChild;
            for (const [term, value] of rows) {
              const dt = document.createElement('dt');
              const dd = document.createElement('dd');
              dt.setAttribute('data-mcd-row', '');
              dd.setAttribute('data-mcd-row', '');
              dt.textContent = term;
              dd.textContent = value;
              dl.insertBefore(dt, first);
              dl.insertBefore(dd, first);
            }
            dl.setAttribute('data-mcd-rows', key);
          };
          const label = () => {
            for (const button of document.querySelectorAll(DOCK_PILL)) {
              const found = shortOf(button);
              const short = typeof found === 'string' ? found : found?.text ?? null;
              const ring = typeof found === 'object' && found !== null ? String(Math.max(0, Math.min(100, found.ring))) : null;
              if (short === null) button.removeAttribute('data-mcd-short');
              else if (button.getAttribute('data-mcd-short') !== short) button.setAttribute('data-mcd-short', short);
              if (ring === null) {
                button.removeAttribute('data-mcd-ring');
                button.style.removeProperty('--mcd-pct');
              } else if (button.getAttribute('data-mcd-ring') !== ring) {
                button.setAttribute('data-mcd-ring', ring);
                button.style.setProperty('--mcd-pct', ring);
              }
            }
            augment();
          };
          label();
          const observer = new MutationObserver(label);
          observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-label', 'aria-expanded', 'data-mcd-tool-stats'] });

          // Hover opens a pill's panel (a stock click toggle); leaving both the
          // pill and the open panel closes it after a short grace period, so
          // the pointer can travel from the pill into the panel.
          const desktop = window.matchMedia(DESKTOP);
          const PANEL = '[role="dialog"]';
          let open = null;
          let closeTimer = 0;
          const cancelClose = () => {
            clearTimeout(closeTimer);
            closeTimer = 0;
          };
          const closeOpen = () => {
            cancelClose();
            if (open?.isConnected && open.getAttribute('aria-expanded') === 'true') open.click();
            open = null;
          };
          const onOver = (event) => {
            if (!desktop.matches) return;
            const target = event.target;
            if (!(target instanceof Element)) return;
            const pill = target.closest(DOCK_PILL + '[data-mcd-short]');
            if (pill !== null) {
              cancelClose();
              if (open !== pill) closeOpen();
              if (pill.getAttribute('aria-expanded') !== 'true') pill.click();
              open = pill;
              return;
            }
            if (open !== null && target.closest(PANEL) !== null) cancelClose();
          };
          const onOut = (event) => {
            if (open === null) return;
            const next = event.relatedTarget;
            if (next instanceof Element && (next.closest(PANEL) !== null || next.closest(DOCK_PILL) === open)) return;
            cancelClose();
            closeTimer = setTimeout(closeOpen, 180);
          };
          // Typing in the composer closes any open pill panel, whether hover or
          // a click opened it, so the panel does not cover the text.
          const onInput = (event) => {
            const target = event.target;
            if (!(target instanceof Element) || target.closest('.uV2eYG_root') === null || target.closest(PANEL) !== null) return;
            closeOpen();
            for (const pill of document.querySelectorAll(DOCK_PILL + '[aria-expanded="true"]')) pill.click();
          };
          document.addEventListener('pointerover', onOver);
          document.addEventListener('pointerout', onOut);
          document.addEventListener('input', onInput, true);
          return () => {
            observer.disconnect();
            document.removeEventListener('pointerover', onOver);
            document.removeEventListener('pointerout', onOut);
            document.removeEventListener('input', onInput, true);
            cancelClose();
            for (const button of document.querySelectorAll('[data-mcd-short]')) button.removeAttribute('data-mcd-short');
          };
        }, 'dsh-mobile-composer: desktop status row');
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
