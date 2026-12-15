// "Session finished" and "Question waiting" notifications. Package-local chunk of
// @local/dsh-mobile-composer, loaded on demand by client.js through
// require.async. Self-contained: it may require only platform modules, never
// another client*.js file.
//
// The page watches the Host session list (ctx.sessions.list). When a top-level
// session stops running while the app is in the background or unfocused, it
// shows a notification through the plugin's service worker (client.sw.js);
// tapping it opens that session. Nothing runs on the Host, so this only works
// while the page is alive: on iOS that means the app is open or was left
// recently, not after the system has suspended it.
//
// Notifications need a secure context (HTTPS or localhost) and, on iOS 16.4+,
// the app added to the home screen. Turning them on is a button in the sidebar
// footer, because browsers ask for permission only from a tap.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.notify.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const SCOPE =
      '(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui),(hover:none) and (pointer:coarse)';
    const STORAGE_KEY = 'dsh-mobile-composer.notify';

    const CSS =
      '.mcomp-notify{display:none}' +
      '@media ' + SCOPE + '{' +
      '.mcomp-notify{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:var(--dsw-alias-label-primary);font:inherit;font-size:14px;text-align:left;cursor:pointer}' +
      '.mcomp-notify:active{background:var(--dsw-alias-interactive-bg-hover)}' +
      '.mcomp-notify svg{flex:none;width:18px;height:18px}' +
      '.mcomp-notify[data-state="off"]{color:var(--dsw-alias-label-secondary)}' +
      '}';

    const supported = () =>
      window.isSecureContext && typeof Notification !== 'undefined' && 'serviceWorker' in navigator;
    const wanted = () => {
      try {
        return localStorage.getItem(STORAGE_KEY) === '1';
      } catch {
        return false;
      }
    };
    const setWanted = (on) => {
      try {
        localStorage.setItem(STORAGE_KEY, on ? '1' : '0');
      } catch {
        /* private mode: the choice lasts until reload */
      }
    };
    const active = () => supported() && Notification.permission === 'granted' && wanted();

    // The worker is a package-local file served next to this chunk, at the
    // same revision: the loader serves chunks as /plugins/<id>/<file>?rev=…
    // (chunkUrl in dsh-client-modules). Its default scope is that directory,
    // so it controls no DSH page and intercepts no request.
    const workerUrl = () => {
      const urls = performance.getEntriesByType('resource').map((entry) => entry.name);
      const own = urls.find((url) => /\/@local\/dsh-mobile-composer\/client\.[a-z-]+\.js\?/.test(url) && /[?&]rev=/.test(url));
      if (own === undefined) return undefined;
      return own.replace(/\/client\.[a-z-]+\.js\?/, '/client.sw.js?');
    };
    let registration;
    const register = () => {
      if (registration === undefined) {
        const url = workerUrl();
        // `serviceWorker.ready` never settles here (no page is in the worker's
        // scope), so wait for this registration's own worker to activate.
        registration =
          url === undefined
            ? Promise.reject(new Error('plugin URL not found'))
            : navigator.serviceWorker.register(url).then(
                (reg) =>
                  new Promise((resolve) => {
                    const worker = reg.installing ?? reg.waiting ?? reg.active;
                    if (worker === null || worker.state === 'activated') return resolve(reg);
                    worker.addEventListener('statechange', () => {
                      if (worker.state === 'activated' || worker.state === 'redundant') resolve(reg);
                    });
                  }),
              );
        registration.catch((error) => {
          console.error('[dsh-mobile-composer] notification worker failed to register', error);
          registration = undefined;
        });
      }
      return registration;
    };
    const show = async (title, options) => {
      try {
        const reg = await register();
        if (reg !== undefined) {
          await reg.showNotification(title, options);
          return;
        }
      } catch {
        /* fall through to the page API, which desktop browsers support */
      }
      try {
        new Notification(title, options);
      } catch (error) {
        console.error('[dsh-mobile-composer] notification failed', error);
      }
    };

    // Bell glyph, struck through while off.
    const bell = (on) =>
      h(
        'svg',
        { viewBox: '0 0 20 20', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true },
        h('path', { d: 'M5 13.5V9a5 5 0 0 1 10 0v4.5l1.5 1.5h-13Z' }),
        h('path', { d: 'M8.5 17a1.6 1.6 0 0 0 3 0' }),
        on ? null : h('path', { d: 'M3 3l14 14' }),
      );

    function NotifyButton() {
      const [, rerender] = React.useReducer((n) => n + 1, 0);
      if (!supported()) return null;
      const on = active();
      const denied = Notification.permission === 'denied';
      const label = denied ? 'Notifications blocked' : on ? 'Notifications on' : 'Notifications off';
      const onClick = () => {
        if (denied) {
          window.alert('Notifications are blocked for this app. Allow them in the system or browser settings, then tap here again.');
          return;
        }
        if (on) {
          setWanted(false);
          rerender();
          return;
        }
        // requestPermission must start inside the tap.
        const asked = Notification.permission === 'granted' ? Promise.resolve('granted') : Notification.requestPermission();
        asked.then((permission) => {
          if (permission === 'granted') {
            setWanted(true);
            void show('Notifications on', { body: 'You will be told when a session finishes or asks you a question.', tag: 'mcomp-notify-test' });
          }
          rerender();
        });
      };
      return h(
        'button',
        { type: 'button', className: 'mcomp-notify', 'data-state': on ? 'on' : 'off', 'aria-pressed': on, title: label, onClick },
        bell(on),
        h('span', null, label),
      );
    }

    // A session asking the user a question (the ask_user_question card) is a
    // pending interaction of kind "question" in the shared Session status
    // (useSessionStatus, the source of the sidebar's "Answer" badge). Each new
    // request (a new key) notifies once; the first snapshot only records
    // what is already pending, so a reload does not replay them.
    function makeQuestionWatcher(titleOf) {
      let seen;
      return function QuestionWatcher({ useSessionStatus }) {
        const statuses = useSessionStatus((snapshot) => snapshot);
        React.useEffect(() => {
          const pending = new Map();
          for (const [id, status] of statuses ?? []) {
            const interaction = status?.pendingInteraction;
            if (interaction?.kind === 'question') pending.set(id, interaction.key);
          }
          const before = seen;
          seen = new Set(pending.values());
          if (before === undefined || !active()) return;
          if (document.visibilityState === 'visible' && document.hasFocus()) return;
          for (const [id, key] of pending) {
            if (before.has(key)) continue;
            void show('Question waiting', {
              body: titleOf(id) || 'A session is asking you a question',
              tag: 'mcomp-question-' + id,
              data: { sessionId: id },
            });
          }
        }, [statuses]);
        return null;
      };
    }

    function installNotify(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/notify';
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: notify styles');

      ctx.effect(
        () =>
          ctx.slots.inject('sidebar.footer.action', () =>
            ctx.slots.register(
              { name: 'sidebar.footer.action', id: 'mobile-composer-notify', order: -10, label: 'Session notifications' },
              NotifyButton,
            ),
          ),
        'dsh-mobile-composer: notify toggle',
      );

      // A notification tap reaches the page through the worker.
      ctx.effect(() => {
        if (!supported()) return () => {};
        const onMessage = (event) => {
          const data = event.data;
          if (data?.type !== 'mcomp-open-session' || typeof data.sessionId !== 'string') return;
          ctx.get('uiWorkspace')?.openSession(data.sessionId);
        };
        navigator.serviceWorker.addEventListener('message', onMessage);
        if (active()) void register();
        return () => navigator.serviceWorker.removeEventListener('message', onMessage);
      }, 'dsh-mobile-composer: notification taps');

      ctx.inject(['sessions'], (scope) => {
        const titleOf = (id) => scope.sessions.list.getSnapshot().byId[id]?.displayTitle ?? '';
        scope.effect(
          () =>
            ctx.slots.inject('shell.overlay', () =>
              ctx.slots.register(
                { name: 'shell.overlay', id: 'mobile-composer-question-notify', order: 1000, label: 'Question notifications' },
                makeQuestionWatcher(titleOf),
              ),
            ),
          'dsh-mobile-composer: question notifications',
        );
      });

      // Running -> not running on a top-level session is "finished". The first
      // snapshot only records state, so a reload never replays old endings.
      ctx.inject(['sessions'], (scope) => {
        const list = scope.sessions.list;
        let previous;
        const check = () => {
          const state = list.getSnapshot();
          const running = new Map();
          for (const id of state.ids) running.set(id, state.byId[id]?.running === true);
          const before = previous;
          previous = running;
          if (before === undefined || !active()) return;
          if (document.visibilityState === 'visible' && document.hasFocus()) return;
          for (const [id, isRunning] of running) {
            if (isRunning || before.get(id) !== true) continue;
            const row = state.byId[id];
            if (row === undefined || row.parentId !== undefined || row.origin === 'subagent') continue;
            void show('Session finished', {
              body: row.displayTitle || 'A session is done',
              tag: 'mcomp-session-' + id,
              data: { sessionId: id },
            });
          }
        };
        check();
        return list.subscribe(check);
      });
    }

    return { installNotify };
  },
});
