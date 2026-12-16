// Host half: home-screen app tags for iOS.
//
// The installed iOS web app gets `viewport-fit=cover` and the opaque `black`
// status-bar style. The page starts below the status bar, so the window iOS
// reports is the area the app really has, and the composer keeps clear of
// the home indicator through env(safe-area-inset-bottom). iOS reads the
// status-bar style when the app launches, so the tags must be in the served
// index.html; a tag added later by script is ignored. Desktop browsers report
// zero insets, so the tags change nothing there.
//
// Until 2.39.0 this served `black-translucent`, which draws the page under
// the status bar. iOS then reports a window one status bar shorter than the
// screen and leaves a strip at the bottom, which client.js covered by
// stretching a fixed body to the screen height. Since DSH 0.2.2 adds
// composited layers (the drawer sidebar, the right panel, the composer
// seat), iOS clips that body to the reported window and the composer was
// cut off at the bottom. The opaque style removes the cause instead.
//
// It also mounts the "Delete session" routes (session-delete.js).

import { installSessionDelete } from './session-delete.js';

export const inject = ['webServer'];

const STATUS_BAR =
  '<meta name="apple-mobile-web-app-capable" content="yes" />' +
  '<meta name="mobile-web-app-capable" content="yes" />' +
  '<meta name="apple-mobile-web-app-status-bar-style" content="black" />';

/**
 * Add viewport-fit=cover to the viewport tag and the status-bar tags after it.
 * @param {string} html - index.html body.
 * @returns {string} the body with edge-to-edge tags, unchanged if already present.
 */
export function edgeToEdge(html) {
  if (html.includes('apple-mobile-web-app-status-bar-style')) return html;
  const viewport = /<meta\s+name="viewport"\s+content="([^"]*)"\s*\/?>/i;
  const match = viewport.exec(html);
  if (match === null) return html.replace(/<head[^>]*>/i, (head) => head + STATUS_BAR);
  const content = match[1].includes('viewport-fit') ? match[1] : match[1] + ', viewport-fit=cover';
  return html.replace(match[0], '<meta name="viewport" content="' + content + '" />' + STATUS_BAR);
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.tapIndex(edgeToEdge), 'dsh-mobile-composer: edge-to-edge index');
  installSessionDelete(ctx);
}
