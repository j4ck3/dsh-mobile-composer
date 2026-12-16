# dsh-mobile-composer

A DeepSeek Harness (DSH) Web UI plugin that makes the harness usable on a phone or as an installed app window. Desktop browser tabs keep the stock UI: every rule is scoped to standalone/fullscreen/minimal-ui display modes and to touch devices (`hover: none` and `pointer: coarse`).

## What it changes

- **Claude-app look:** a charcoal background (warm off-white in light mode), assistant replies in a 17px serif with roomier lists and soft blue inline-code chips, a rounded composer card with round filled buttons (+, controls, model pill, mic, white send circle), a quieter response action row, and floating glass buttons at the top: the sidebar button on the left and a pill on the right with New session and the chat header menu. The transcript fades out under them.

- **Composer:** 16px text (iOS Safari stops zooming on focus), round touch-sized buttons, and a toggle that shows the permission and plan controls and the status line only when you need them.
- **Photo button:** on mobile it replaces the + attach button: one tap opens the system photo picker (on iOS it starts at the most recent photos), and the picked photos attach as through the + menu. The + menu itself is hidden on mobile.
- **Status info (mobile):** hidden by default and after every reload. The controls toggle shows the status line below the input box, left-aligned and styled like the transcript's "Deep diving" line, with a round close button at its right, so they can be hidden without tapping into the input to reach the toggle.
- **Model picker:** on the phone, clicking the model opens the model page full screen: search, the model list, a down/up stepper for the current model's reasoning effort (stepping keeps the page open), and the "Enable agent teamwork" switch. On desktop it opens a popover right at the model button instead: a search field that has focus (arrow keys move through the models, Enter picks the first match), the current model's effort levels as one row of chips (one click sets the level and the popover stays open), the model list grouped by provider, and the teamwork and access-mode settings at the bottom. Escape, a click outside or a second click on the button closes it.
- **Dictation:** while recording, the stop button sits where the mic was, so a second click on the mic spot stops and transcribes. Cancel takes the + button's place. On mobile the dictation button is hidden while you are typing in the input box.
- **Live dictation:** while you speak, the audio since the last pause is re-transcribed every few hundred milliseconds with the same speech provider and the text is shown inside the input box. The check-mark stop button writes the text into the composer at once and dismisses the stock recording without waiting for its whole-clip transcription. The send button sends the dictation in one tap: it finishes the transcript, inserts it and submits.
- **Effort stepper (desktop):** a compact `▼ level ▲` control right of the stock model button, in the composer tool row. Click the level to pick any effort from a list.
- **Composer (desktop):** one rounded box like Claude's composer: the text on top, and a toolbar row inside the box with a plain + at the left and the dictation button and a DeepSeek-blue square send button with an up arrow at the right. While dictating, the cancel and stop buttons take the dictation button's place inside the box; the waveform sits on the left of that row, the buttons on its right, and the stop button is a check mark. The model, effort and status line stay in the row below the box. The access mode is hidden there while it is Full access (another mode shows as a reminder); the model dialog's "Access mode" row opens its menu to change it.
- **Chat header:** moved behind a hamburger button, so the transcript gets the full screen.
- **Sidebar:** opens full screen with a single top bar of icon buttons. Swipe right on the chat to open it and swipe left to close it. Opening it closes the keyboard.
- **New session:** the top-right button is touch-sized and acts on the first tap, even with the keyboard open. In the sidebar, one tap starts the session and closes the full-screen sidebar. The stock UI left the sidebar open over the new session, so a second tap was needed.
- **Session rows:** one tap opens a session. The archive and menu buttons are always visible instead of appearing on hover.
- **View rail (desktop):** Chat, Trajectory, Benchmarks, Context and Fleet (and any view another plugin adds) are icon buttons at the right edge of the open session, stacked just above the turn navigation strip. The current view is highlighted; hover shows its name. Where the strip is absent (short chats, other views) the rail stays at the same right edge.
- **Delete session (every window):** the session menu (the row's ⋯ button, and the right-click menu) gets "Delete session" below Archive. After a confirmation it removes the conversation from disk: the Host archives it (stopping a running turn), then deletes its directory under `~/.dsh/sessions` (every log generation and the lock file), its projection-cache row and its slot in the workspace. Subagent sessions it started go with it; forks are separate conversations and stay. DSH gives plugins no way to unload a session the server has loaded since it started, so such a session stays in the server's memory until restart: its id is kept in `~/.dsh/storages/mobile-composer-deleted-sessions.json`, the browser hides its row and search results, and the next start removes any file it wrote back on shutdown and clears the entry. The routes are `POST /api/mobile-composer/delete-session` (`{"sessionId": "..."}`) and `GET /api/mobile-composer/deleted-sessions`, on the authenticated `/api` channel.
- **Search:** sidebar search includes archived sessions while a query is typed, and tapping an archived result unarchives and opens it. Full-text message search is enabled by turning on `session-query-sqlite` in `cordis.patch.yml`.
- **Question cards:** the whole card scrolls, so a long question never hides the answers.
- **Session notifications:** a "Notifications" button in the sidebar footer turns on "Session finished" and "Question waiting" notifications. The first fires when a top-level session stops running, the second when a session asks you a question (the question card); both only while the app is in the background or unfocused, and tapping one opens that session. The page does the watching, so it only works while the page is alive: on iOS, that means the app is open or was left recently. It needs HTTPS (or localhost); on iOS it also needs version 16.4 or later and the app added to the home screen. Without a secure context the button does not appear.

- **Activity rows (every window, desktop included):** each Think and tool row in the transcript gets a colour-coded icon tile, one hue and one glyph per kind of work (shell, files, search, edits, web, agents, plans, questions, skills, images, and the browser, memory, Home Assistant, CAD, payments and docs MCP servers). A dot on the tile reports how the call ended: green for ok, red for failed, amber for stopped. The step that is running shows its summary in full, wrapped and in full-strength text on a tinted panel, instead of a greyed-out, truncated line. Opening a completed turn ("Completed in …") shows all of its steps at once: the inner step groups ("Ran commands and read files") are unfolded, without their headers or scroll cap. Every row has a timer at its right edge that counts up beside a small spinner while the step runs and then shows how long it took. Tool times come from the call and result timestamps; a Think row shows its whole model step (reasoning plus the text or tool arguments it wrote).

## Install

Clone the repository, then install the directory as a bundle in your DSH profile with the plugin manager (`install_bundle` with the absolute package path as the target).

## Compatibility

The composer, sidebar and header rules target the hashed CSS-module class names of DSH 0.2.2-rc.5 (for example `uV2eYG_*`, `hHd-Xa_*`, `YDXeBa_*`). A DSH upgrade that re-hashes or renames them makes those rules stop applying without an error. Update them from the shipped `client.js` of the matching stock plugin. The user message bubble is matched by its `data-message-bubble` attribute instead, since 0.2.2 moved it into a shared component. The activity rows use no hashed names: they find rows by the `data-variant`, `data-state`, `data-disclosure-row`, `data-chat-call-id` and `data-chat-node-key` attributes of DSH 0.2.2, and read times from the composer's `useChat` transcript.

It is designed to run alongside [`@canary-builds/dsh-mobile-ui`](https://github.com/Canary-Builds/dsh-mobile-ui), which provides the floating sidebar button and collapses the sidebar when a session row is tapped.

## Files

| File | Purpose |
|---|---|
| `client.js` | Main Client module: styles, composer toggle, header menu, focus handling, new-session sidebar close |
| `client.model-page.js` | Full-screen model page (loaded on demand) |
| `client.swipe.js` | Swipe gestures for the sidebar (loaded on demand) |
| `client.search.js` | Archived-session search behaviour (loaded on demand) |
| `client.notify.js` | Session-finished notifications and their sidebar toggle (loaded on demand) |
| `client.delete.js` | "Delete session" menu entry and hiding of deleted sessions that are still loaded (loaded on demand) |
| `client.activity.js` | Colour-coded Think and tool rows with per-step timers; applies in every window (loaded on demand) |
| `client.sw.js` | Service worker that shows notifications and opens the session on tap; its scope is the plugin directory, so it controls no DSH page |
| `index.js` | Host half: iOS home-screen tags and the delete-session routes |
| `session-delete.js` | Host side of Delete session: archive, file removal, tombstones and startup cleanup |
| `cordis.patch.yml` | Bundle patch: mounts the plugin and enables full-text session search |
| `locale/en.json` | Plugin title and description |
| `icon.svg` | Plugin icon |
