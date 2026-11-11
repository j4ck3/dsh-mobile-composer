// Host half: edge-to-edge page on iOS home-screen apps.
//
// By default an installed iOS web app draws an opaque bar behind the status
// bar and starts the page below it. `viewport-fit=cover` plus the
// `black-translucent` status-bar style let the page run under the status bar
// and the Dynamic Island; client.js pads the floating top controls, the
// sidebar and full-screen pages by env(safe-area-inset-top) so nothing sits
// under them. iOS reads the status-bar style when the app launches, so the
// tags must be in the served index.html; a tag added later by script is
// ignored. Desktop browsers report zero insets, so the tags change nothing
// there.

export const inject = ['webServer'];

const STATUS_BAR =
  '<meta name="apple-mobile-web-app-capable" content="yes" />' +
  '<meta name="mobile-web-app-capable" content="yes" />' +
  '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />';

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
}
