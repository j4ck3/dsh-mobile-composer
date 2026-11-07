// Infinite scroll for the chat transcript: earlier history loads by itself as
// the reader scrolls toward the top, instead of waiting for a click on the
// stock "Load earlier" button. Package-local chunk of
// @local/dsh-mobile-composer, loaded on demand by client.js through
// require.async. Self-contained: it may require only platform modules, never
// another client*.js file.
//
// The stock button stays in charge of paging: this chunk clicks it, so the
// core keeps the reader's scroll position while the page is prepended. Applies
// on every layout, desktop included. The button is found by the hashed
// CSS-module class suffix `_older` from dsh-client-ui-conversation of DSH
// 0.2.1-rc.2; if a DSH upgrade renames it, auto-loading stops and the manual
// button keeps working.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.scroll.js',
  factory() {
    // Distance in px above the visible top at which the next page is requested.
    const THRESHOLD = 1200;
    // Minimum gap between two automatic requests.
    const COOLDOWN_MS = 250;

    const findLoadButton = () => document.querySelector('[class$="_older"] > button, [class*="_older "] > button');

    // Nearest scrolling ancestor, whose visible box is the reader's viewport.
    const scrollParent = (el) => {
      for (let node = el.parentElement; node; node = node.parentElement) {
        const overflow = getComputedStyle(node).overflowY;
        if ((overflow === 'auto' || overflow === 'scroll') && node.scrollHeight > node.clientHeight) return node;
      }
      return null;
    };

    function installScroll(ctx) {
      ctx.effect(() => {
        let frame = 0;
        let lastClick = 0;
        const schedule = () => {
          if (!frame) frame = requestAnimationFrame(check);
        };
        function check() {
          frame = 0;
          const button = findLoadButton();
          if (!button || button.disabled) return;
          if (Date.now() - lastClick < COOLDOWN_MS) {
            schedule();
            return;
          }
          const scroller = scrollParent(button);
          const top = scroller ? scroller.getBoundingClientRect().top : 0;
          if (button.getBoundingClientRect().bottom < top - THRESHOLD) return;
          lastClick = Date.now();
          button.click();
        }

        document.addEventListener('scroll', schedule, { capture: true, passive: true });
        document.addEventListener('wheel', schedule, { capture: true, passive: true });
        document.addEventListener('touchmove', schedule, { capture: true, passive: true });
        // Re-check when a page finishes loading (the button re-enables) or
        // the transcript changes, such as on switching Session.
        const observer = new MutationObserver(schedule);
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] });

        return () => {
          if (frame) cancelAnimationFrame(frame);
          observer.disconnect();
          document.removeEventListener('scroll', schedule, { capture: true });
          document.removeEventListener('wheel', schedule, { capture: true });
          document.removeEventListener('touchmove', schedule, { capture: true });
        };
      }, 'dsh-mobile-composer: chat infinite scroll');
    }

    return { installScroll };
  },
});
