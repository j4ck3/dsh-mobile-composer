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
//
// Click only while the reader is at rest. A click starts the core's paging
// anchor, which pins the row under the reader and writes scrollTop back to it
// on every scroll event until the next touch, wheel, pointer or key event.
// Momentum scrolling sends none of those, so a click in the middle of a fling
// froze the transcript, ate the rest of the fling and left the reader at the
// wrong place once the page landed. Waiting until the reader is at rest (no
// finger on the screen and no scroll event for SETTLE_MS) keeps the anchor
// and the reader from fighting. The prefetch distance stays large, so the
// next page still arrives before the reader reaches the top.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.scroll.js',
  factory() {
    // Distance in px above the visible top at which the next page is requested.
    const THRESHOLD = 1200;
    // Quiet time after the last scroll event that counts as "at rest".
    const SETTLE_MS = 150;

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
        let settleTimer = 0;
        // A finger is on the screen: the reader is not at rest.
        let pressed = false;
        // Last scroll movement; a click waits until it is SETTLE_MS old.
        let lastScroll = 0;

        const schedule = () => {
          if (!frame) frame = requestAnimationFrame(check);
        };
        const scheduleSettle = () => {
          clearTimeout(settleTimer);
          settleTimer = setTimeout(schedule, SETTLE_MS);
        };

        function check() {
          frame = 0;
          const button = findLoadButton();
          if (!button || button.disabled || pressed) return;
          if (performance.now() - lastScroll < SETTLE_MS) {
            scheduleSettle();
            return;
          }
          const scroller = scrollParent(button);
          const top = scroller ? scroller.getBoundingClientRect().top : 0;
          if (button.getBoundingClientRect().bottom < top - THRESHOLD) return;
          button.click();
        }

        const onScroll = () => {
          lastScroll = performance.now();
          scheduleSettle();
        };
        // Chromium fires scrollend after each instant scroll write and wheel
        // tick, not only when the reader stops, so it cannot open the gate on
        // its own. Only SETTLE_MS of quiet does; scrollend just re-checks.
        const onScrollEnd = scheduleSettle;
        const onPress = () => {
          pressed = true;
        };
        const onRelease = () => {
          pressed = false;
          lastScroll = performance.now();
          scheduleSettle();
        };

        const listeners = [
          ['scroll', onScroll],
          ['wheel', onScroll],
          ['scrollend', onScrollEnd],
          ['touchstart', onPress],
          ['touchend', onRelease],
          ['touchcancel', onRelease],
        ];
        for (const [type, fn] of listeners) document.addEventListener(type, fn, { capture: true, passive: true });
        // Re-check when a page finishes loading (the button re-enables) or
        // the transcript changes, such as on switching Session.
        const observer = new MutationObserver(scheduleSettle);
        observer.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['disabled'] });

        return () => {
          if (frame) cancelAnimationFrame(frame);
          clearTimeout(settleTimer);
          observer.disconnect();
          for (const [type, fn] of listeners) document.removeEventListener(type, fn, { capture: true });
        };
      }, 'dsh-mobile-composer: chat infinite scroll');
    }

    return { installScroll };
  },
});
