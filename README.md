# dsh-mobile-composer

A DeepSeek Harness (DSH) Web UI plugin that makes the harness usable on a phone or as an installed app window. Desktop browser tabs keep the stock UI: every rule is scoped to standalone/fullscreen/minimal-ui display modes and to touch devices (`hover: none` and `pointer: coarse`).

## What it changes

- **Claude-app look:** a charcoal background (warm off-white in light mode), assistant replies in a 17px serif with roomier lists and soft blue inline-code chips, a rounded composer card with round filled buttons (+, controls, model pill, mic, white send circle), a quieter response action row, and floating glass buttons at the top: the sidebar button on the left and a pill on the right with New session and the chat header menu. The transcript fades out under them.

- **Composer:** 16px text (iOS Safari stops zooming on focus), round touch-sized buttons, and a toggle that shows the permission and plan controls and the status line only when you need them.
- **Model picker:** a full-screen model page with search and the current model's reasoning-effort levels as a button row.
- **Chat header:** moved behind a hamburger button, so the transcript gets the full screen.
- **Sidebar:** opens full screen with a single top bar of icon buttons. Swipe right on the chat to open it and swipe left to close it.
- **New session:** one tap starts the session and closes the full-screen sidebar. The stock UI left the sidebar open over the new session, so a second tap was needed.
- **Session rows:** one tap opens a session. The archive and menu buttons are always visible instead of appearing on hover.
- **Search:** sidebar search includes archived sessions while a query is typed, and tapping an archived result unarchives and opens it. Full-text message search is enabled by turning on `session-query-sqlite` in `cordis.patch.yml`.
- **Keyboard:** stays down when a session opens and closes after a message is sent.
- **Question cards:** the whole card scrolls, so a long question never hides the answers.
- **Infinite scroll:** scrolling toward the top of a chat loads earlier history automatically, so the "Load earlier" button never needs a click. A page is requested only once scrolling has stopped, so a fling is never interrupted or thrown to another place. This applies on desktop too.
- **Session notifications:** a "Notifications" button in the sidebar footer turns on a "Session finished" notification. It fires when a top-level session stops running while the app is in the background or unfocused, and tapping it opens that session. The page does the watching, so it only works while the page is alive: on iOS, that means the app is open or was left recently. It needs HTTPS (or localhost); on iOS it also needs version 16.4 or later and the app added to the home screen. Without a secure context the button does not appear.

## Install

Clone the repository, then install the directory as a bundle in your DSH profile with the plugin manager (`install_bundle` with the absolute package path as the target).

## Compatibility

The composer, sidebar and header rules target the hashed CSS-module class names of DSH 0.2.2-rc.5 (for example `uV2eYG_*`, `hHd-Xa_*`, `YDXeBa_*`). A DSH upgrade that re-hashes or renames them makes those rules stop applying without an error. Update them from the shipped `client.js` of the matching stock plugin. The user message bubble is matched by its `data-message-bubble` attribute instead, since 0.2.2 moved it into a shared component.

It is designed to run alongside [`@canary-builds/dsh-mobile-ui`](https://github.com/Canary-Builds/dsh-mobile-ui), which provides the floating sidebar button and collapses the sidebar when a session row is tapped.

## Files

| File | Purpose |
|---|---|
| `client.js` | Main Client module: styles, composer toggle, header menu, focus handling, new-session sidebar close |
| `client.model-page.js` | Full-screen model page (loaded on demand) |
| `client.swipe.js` | Swipe gestures for the sidebar (loaded on demand) |
| `client.search.js` | Archived-session search behaviour (loaded on demand) |
| `client.notify.js` | Session-finished notifications and their sidebar toggle (loaded on demand) |
| `client.scroll.js` | Chat infinite scroll: loads earlier history as you scroll up (loaded on demand) |
| `client.sw.js` | Service worker that shows notifications and opens the session on tap; its scope is the plugin directory, so it controls no DSH page |
| `index.js` | Empty Host half |
| `cordis.patch.yml` | Bundle patch: mounts the plugin and enables full-text session search |
| `locale/en.json` | Plugin title and description |
| `icon.svg` | Plugin icon |
