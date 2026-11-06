// Service worker of @local/dsh-mobile-composer. It exists only so the page can
// show notifications: iOS home-screen apps (and Android Chrome) show them
// through a service worker registration, never through `new Notification()`.
// Registered by client.notify.js with the plugin directory as its scope, so it
// controls no DSH page and intercepts no request.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));

// A tap on a "session finished" notification brings the app forward and asks
// it to open that session.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const sessionId = event.notification.data?.sessionId;
  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
      const client = windows.find((w) => new URL(w.url).origin === self.location.origin);
      if (client === undefined) {
        await self.clients.openWindow('/');
        return;
      }
      await client.focus();
      if (sessionId !== undefined) client.postMessage({ type: 'mcomp-open-session', sessionId });
    })(),
  );
});
