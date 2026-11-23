// Swipe gestures that open and close the sidebar on touch screens.
// Package-local chunk of @local/dsh-mobile-composer, loaded on demand by
// client.js through require.async. Self-contained: it may require only
// platform modules, never another client*.js file.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.swipe.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const SESSION_ATTR = 'data-mcomp-session';
    const SCOPE =
      '(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui),(hover:none) and (pointer:coarse)';

    // ---- Swipe to open/close the sidebar -----------------------------------
    // Swipe right on the chat opens the sidebar; swipe left on the open
    // sidebar closes it. Mostly-horizontal, fast-enough swipes only, so
    // vertical scrolling, text selection and horizontally scrolling content
    // (code blocks, tables, the effort row) keep working.
    function installSwipe(ctx) {
      ctx.effect(() => {
        const MIN_DX = 60; // px of horizontal travel
        const MAX_MS = 600; // a flick, not a slow drag
        let start = null;
        const sidebarOpen = () => document.querySelector('.pI_x6G_frame:not([data-sidebar-collapsed])') !== null;
        // Any horizontally scrollable ancestor that can still scroll in this
        // direction keeps the gesture for itself.
        const scrollsSideways = (el, dx) => {
          for (let n = el; n instanceof Element && n !== document.body; n = n.parentElement) {
            if (n.scrollWidth <= n.clientWidth + 1) continue;
            const ox = getComputedStyle(n).overflowX;
            if (ox !== 'auto' && ox !== 'scroll') continue;
            if (dx > 0 ? n.scrollLeft > 0 : n.scrollLeft + n.clientWidth < n.scrollWidth - 1) return true;
          }
          return false;
        };
        const onStart = (event) => {
          start = null;
          if (event.touches.length !== 1 || !window.matchMedia(SCOPE).matches) return;
          const target = event.target;
          if (!(target instanceof Element)) return;
          // Not inside our model page, dialogs or text being edited. Since DSH
          // 0.2.2 the sidebar itself is a modal dialog in drawer mode
          // (narrow windows), so that one dialog still takes the gesture.
          if (target.closest('.mcomp-page,input,textarea,[contenteditable="true"]') !== null) return;
          const dialog = target.closest('[role="dialog"]');
          if (dialog !== null && !dialog.matches('.hHd-Xa_root')) return;
          const inSidebar = target.closest('.pI_x6G_sidebarCol') !== null;
          const inChat = target.closest('.pI_x6G_centerCol') !== null;
          if (!inSidebar && !inChat) return;
          const t = event.touches[0];
          start = { x: t.clientX, y: t.clientY, at: performance.now(), target, inSidebar };
        };
        const onEnd = (event) => {
          if (start === null) return;
          const s0 = start;
          start = null;
          const t = event.changedTouches[0];
          const dx = t.clientX - s0.x;
          const dy = t.clientY - s0.y;
          if (performance.now() - s0.at > MAX_MS) return;
          if (Math.abs(dx) < MIN_DX || Math.abs(dx) < Math.abs(dy) * 2) return;
          if (window.getSelection()?.toString()) return;
          if (scrollsSideways(s0.target, dx)) return;
          const open = sidebarOpen();
          if (dx > 0 && !open && !s0.inSidebar) ctx.layout.toggleSidebar();
          else if (dx < 0 && open && s0.inSidebar) ctx.layout.toggleSidebar();
        };
        const onCancel = () => {
          start = null;
        };
        document.addEventListener('touchstart', onStart, { passive: true, capture: true });
        document.addEventListener('touchend', onEnd, { passive: true, capture: true });
        document.addEventListener('touchcancel', onCancel, { passive: true, capture: true });
        return () => {
          document.removeEventListener('touchstart', onStart, { capture: true });
          document.removeEventListener('touchend', onEnd, { capture: true });
          document.removeEventListener('touchcancel', onCancel, { capture: true });
        };
      }, 'dsh-mobile-composer: swipe sidebar');
    }

    return { installSwipe };
  },
});
