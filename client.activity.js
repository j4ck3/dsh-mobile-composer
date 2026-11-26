// Activity rows: colour-coded tool and Think rows with a timer on every step.
// Package-local chunk of @local/dsh-mobile-composer, loaded on demand by
// client.js through require.async. Self-contained: it may require only
// platform modules, never another client*.js file.
//
// Applies in every window, desktop tabs included (unlike the phone rules).
//
// What it changes in the transcript:
//   - Every Think and tool row gets a colour-coded icon tile: one hue and one
//     drawn glyph per kind of work (shell, files, search, edits, web, agents,
//     MCP servers...). A dot on the tile's corner reports how the call ended
//     (green ok, red failed, amber stopped); a running call has no dot.
//   - The row that is running is not truncated or greyed out: its summary
//     wraps onto as many lines as it needs, in full-strength text, on a tinted
//     panel, without the stock shimmer.
//   - Opening a completed turn shows all its steps at once, without the
//     inner per-group folds.
//   - Every row shows a timer at its right edge. It counts up beside a small
//     spinner while the step runs and then shows how long that step took.
//
// Timing source: a hidden composer-dock entry reads the loaded transcript
// (useChat legacy nodes) for each Session. Tool calls take their call and
// result timestamps; a Think row takes its assistant step's start and
// completion (so its time is the whole model step, reasoning plus the text
// or tool arguments it wrote). Rows the transcript has no times for yet (a
// step still streaming) fall back to when this page first saw them running.
// Host timestamps are corrected for clock skew between Host and browser.
//
// The rows are stock React components. This file never replaces their
// children: it sets data-mx-* attributes on them, draws the icons with CSS
// masks on pseudo-elements, and appends one timer <span> to each row.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.activity.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    // ---- Icons (24px grid, 2px round stroke, drawn as CSS masks) ----------
    const ICON_PATHS = {
      think: 'M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z',
      shell: 'M4 17l6-6-6-6M12 19h8',
      read: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M8 13h8M8 17h5',
      search: 'M11 4a7 7 0 1 0 0 14a7 7 0 1 0 0-14zM21 21l-4.3-4.3',
      edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z',
      web: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zM2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20',
      agent: 'M12 8V4H8M4 8h16v12H4zM2 14h2M20 14h2M9 13v2M15 13v2',
      plan: 'M3 6l2 2 4-4M3 14l2 2 4-4M13 6h8M13 14h8M13 20h8',
      ask: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2zM9.5 8.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .8-1 1.5M12 14.5h.01',
      skill: 'M13 2L3 14h9l-1 8 10-12h-9z',
      inspect: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
      image: 'M3 3h18v18H3zM8.5 10a1.5 1.5 0 1 0 0-3a1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21',
      time: 'M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zM12 6v6l4 2',
      browser: 'M3 4h18v16H3zM3 9h18M7 6.5h.01M10 6.5h.01',
      memory: 'M12 3c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3zM4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6',
      home: 'M3 10l9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
      cad: 'M21 16V8l-9-5-9 5v8l9 5zM3.3 7.5L12 12l8.7-4.5M12 22V12',
      money: 'M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6',
      docs: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
      server: 'M2 3h20v8H2zM2 13h20v8H2zM6 7h.01M6 17h.01',
      mcp: 'M12 22v-5M9 8V2M15 8V2M18 8v5a6 6 0 0 1-12 0V8z',
      other: 'M12 3l1.9 5.8L20 10.5l-5.1 3.7L16.8 21 12 17.3 7.2 21l1.9-6.8L4 10.5l6.1-1.7z',
    };
    // OKLCH hue per kind. Lightness and chroma are fixed per theme in CSS,
    // so every kind reads at the same strength.
    const HUES = {
      think: 300, shell: 150, read: 235, search: 80, edit: 45, web: 195, agent: 345,
      plan: 125, ask: 95, skill: 275, inspect: 255, image: 325, time: 210, browser: 25,
      memory: 285, home: 200, cad: 60, money: 165, docs: 175, server: 220, mcp: 262, other: 250,
    };
    const MCP_KINDS = {
      'chrome-devtools': 'browser', openviking: 'memory', 'home-assistant': 'home', solidcraft: 'cad',
      stripe: 'money', avanza: 'money', context7: 'docs', blender: 'cad',
    };
    const TOOL_KINDS = {
      bash: 'shell', pwsh: 'shell', remote_ssh_exec: 'shell', run_code: 'shell',
      read: 'read', read_image: 'read', remote_ssh_cat: 'read', remote_ssh_ls: 'read', read_mcp_resource: 'read',
      list_mcp_resources: 'read', list_mcp_resource_templates: 'read',
      grep: 'search', glob: 'search', remote_ssh_grep: 'search', remote_ssh_glob: 'search',
      edit: 'edit', write: 'edit', apply_patch: 'edit', remote_ssh_write: 'edit', remote_ssh_mkdir: 'edit',
      remote_ssh_move: 'edit', remote_ssh_delete: 'edit',
      web_search: 'web', web_fetch: 'web', read_page: 'web', x_search: 'web', dsh_subscriptions_x_search: 'web',
      subagent: 'agent', subagent_fork: 'agent', send_message: 'agent', wait_agent: 'agent', list_agents: 'agent',
      workflow: 'agent', list_subagent_models: 'agent',
      todo_write: 'plan', create_goal: 'plan', update_goal: 'plan', get_goal: 'plan',
      ask_user_question: 'ask', skill: 'skill',
      image_generate: 'image', video_generate: 'image',
      present: 'read', working_directory: 'read', plugin_manager: 'mcp',
    };

    function kindOf(tool, variant) {
      if (variant === 'think') return 'think';
      if (tool) {
        if (TOOL_KINDS[tool]) return TOOL_KINDS[tool];
        const mcp = /^mcp__([^_]+(?:[-_][^_]+)*?)__/.exec(tool);
        if (mcp) return MCP_KINDS[mcp[1]] ?? 'mcp';
        if (tool.startsWith('cordis_')) return 'inspect';
        if (tool.startsWith('schedule_') || tool.startsWith('job_')) return 'time';
        if (tool.startsWith('remote_ssh')) return 'server';
      }
      switch (variant) {
        case 'bash': case 'code': return 'shell';
        case 'read': return 'read';
        case 'search': return 'search';
        case 'write': case 'edit': return 'edit';
        default: return 'other';
      }
    }

    const maskUrl = (d) =>
      'url("data:image/svg+xml,' +
      encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><path d='" + d + "'/></svg>",
      ) +
      '")';

    // ---- Styles -------------------------------------------------------------
    const R = '[data-mx-row]';
    const kindRules = Object.keys(ICON_PATHS)
      .map((kind) => R + '[data-mx-kind="' + kind + '"]{--mx-h:' + HUES[kind] + ';--mx-icon:' + maskUrl(ICON_PATHS[kind]) + '}')
      .join('');
    const LIVE = R + ':is([data-mx-state="running"],[data-mx-state="preparing"])';
    const CSS =
      kindRules +
      // Theme ramps: tile fill, glyph, and the running panel, per hue.
      R + '{--mx-tile:oklch(0.29 0.075 var(--mx-h));--mx-glyph:oklch(0.83 0.13 var(--mx-h));' +
      '--mx-panel:oklch(0.17 0.03 var(--mx-h));--mx-edge:oklch(0.34 0.07 var(--mx-h));--mx-accent:oklch(0.80 0.15 var(--mx-h));' +
      '--mx-ok:oklch(0.78 0.17 150);--mx-err:oklch(0.68 0.2 25);--mx-stop:oklch(0.8 0.15 80);--mx-ring-gap:var(--dsw-alias-bg-base,#000)}' +
      'body:not([data-ds-dark-theme]) ' + R + '{--mx-tile:oklch(0.93 0.05 var(--mx-h));--mx-glyph:oklch(0.47 0.16 var(--mx-h));' +
      '--mx-panel:oklch(0.975 0.018 var(--mx-h));--mx-edge:oklch(0.88 0.06 var(--mx-h));--mx-accent:oklch(0.5 0.17 var(--mx-h));' +
      '--mx-ok:oklch(0.58 0.16 150);--mx-err:oklch(0.55 0.21 25);--mx-stop:oklch(0.62 0.15 70);--mx-ring-gap:var(--dsw-alias-bg-base,#fff)}' +
      // Row: brighter than the stock tertiary grey; the title carries weight.
      R + '{color:var(--dsw-alias-label-secondary);gap:0}' +
      R + ' [data-mx-title]{color:var(--dsw-alias-label-primary);font-weight:550;letter-spacing:.005em}' +
      // Icon tile with the stock glyphs hidden; the chevron shows on hover.
      '[data-mx-lead]{position:relative;flex:none;width:20px!important;height:20px!important;margin-right:9px!important;' +
      'border-radius:6px;background:var(--mx-tile);color:var(--mx-glyph)}' +
      '[data-mx-lead] svg{display:none!important}' +
      '[data-mx-lead]::before{content:"";position:absolute;inset:3px;background:var(--mx-glyph);' +
      '-webkit-mask:var(--mx-icon) center/contain no-repeat;mask:var(--mx-icon) center/contain no-repeat;transition:opacity .12s ease}' +
      '@media (hover:hover){' + R + ':hover [data-mx-lead] svg[data-icon*="chevron"]{display:block!important;position:absolute;inset:0;margin:auto;opacity:1!important;width:14px;height:14px}' +
      R + ':hover [data-mx-lead]::before{opacity:0}}' +
      // Outcome dot on the tile corner.
      '[data-mx-lead]::after{content:"";position:absolute;right:-3px;bottom:-3px;width:8px;height:8px;border-radius:50%;' +
      'box-shadow:0 0 0 2px var(--mx-ring-gap);background:var(--mx-dot,transparent);opacity:0;transform:scale(.4);' +
      'transition:opacity .25s ease,transform .35s cubic-bezier(.16,1,.3,1)}' +
      R + '[data-mx-state="ok"]{--mx-dot:var(--mx-ok)}' +
      R + '[data-mx-state="error"]{--mx-dot:var(--mx-err)}' +
      R + '[data-mx-state="stopped"]{--mx-dot:var(--mx-stop)}' +
      R + ':is([data-mx-state="ok"],[data-mx-state="error"],[data-mx-state="stopped"]) [data-mx-lead]::after{opacity:1;transform:none}' +
      // Running panel: full text, wrapped, no shimmer, no grey.
      LIVE + '{height:auto!important;min-height:calc(24px + var(--dsh-content-font-delta,0px));align-items:flex-start;' +
      'padding:6px 10px 6px 6px;margin:2px 0;border-radius:10px;background:var(--mx-panel);box-shadow:inset 0 0 0 1px var(--mx-edge);' +
      'color:var(--dsw-alias-label-primary)!important;overflow:visible!important}' +
      LIVE + ' [data-mx-lead]{margin-top:2px}' +
      LIVE + ' [data-mx-wrap]{width:auto!important;flex:1 1 auto;min-width:0}' +
      LIVE + ' [data-mx-wrap]>[inert]{display:none!important}' +
      LIVE + ' [data-mx-wrap] *{white-space:normal!important;overflow:visible!important;text-overflow:clip!important;' +
      'mask-image:none!important;-webkit-mask-image:none!important;overflow-wrap:anywhere}' +
      LIVE + ' [data-mx-wrap]>span:first-child{align-items:flex-start!important;flex-wrap:nowrap}' +
      LIVE + ' [data-mx-summary]{flex:1 1 auto!important;min-width:0;color:var(--dsw-alias-label-primary)!important;line-height:20px!important;padding-top:2px}' +
      LIVE + ' [data-mx-title]{line-height:24px!important;color:var(--mx-accent)}' +
      LIVE + ' [data-shimmer-decoration]{margin-top:11px!important}' +
      // A running Think row: lift the stock fixed 24px box.
      '[data-mx-root][data-variant="think"][data-state="running"]{contain:none!important;height:auto!important}' +
      // Timer at the right edge.
      '[data-mx-time]{order:99;flex:none;margin-left:auto;padding-left:12px;align-self:center;font-size:12px;line-height:24px;' +
      'font-variant-numeric:tabular-nums;font-feature-settings:"tnum";white-space:nowrap;color:var(--dsw-alias-label-tertiary);letter-spacing:.01em}' +
      '[data-mx-time]:empty{display:none}' +
      '[data-mx-time][data-live]{align-self:flex-start;color:var(--mx-accent);font-weight:600;display:inline-flex;align-items:center;gap:6px}' +
      // Running: a plain spinner just before the counting timer.
      '[data-mx-time][data-live]::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;box-sizing:border-box;' +
      'border:1.5px solid color-mix(in oklch,currentColor 25%,transparent);border-top-color:currentColor;animation:mx-spin .8s linear infinite}' +
      '@keyframes mx-spin{to{transform:rotate(360deg)}}' +
      R + '[data-mx-state="error"] [data-mx-time]{color:var(--mx-err)}' +
      '[data-mx-time][data-fresh]{animation:mx-settle .5s cubic-bezier(.2,.8,.2,1)}' +
      '@keyframes mx-settle{from{color:var(--mx-accent);opacity:.4}to{opacity:1}}' +
      // Flat process: opening a turn's "Completed in" fold shows every step at
      // once. The inner step groups ("Ran commands and read files") lose their
      // header, their closed state (hidden=until-found on the body) and their
      // 400px scroll cap. A group whose whole turn is folded keeps its own
      // hidden root, so a folded turn stays folded.
      '[data-step-process]>div:first-child:has(>button[aria-expanded]){display:none}' +
      '[data-step-process]:not([hidden])>[data-step-process-body][hidden]{display:block!important;content-visibility:visible!important}' +
      '[data-step-process-body]{max-height:none!important;overflow:visible!important;mask-image:none!important;-webkit-mask-image:none!important;scrollbar-gutter:auto!important}' +
      '@media (prefers-reduced-motion:reduce){[data-mx-time][data-live]::before{animation-duration:2.4s}[data-mx-time][data-fresh]{animation:none}}';

    // ---- Timing data ------------------------------------------------------
    // sessionId -> { calls: Map<callId,{start,end}>, steps: Map<'turn:step',{start,end}>, last }
    const sessions = new Map();
    // Host clock minus browser clock is unknown; `skew` estimates
    // browser - host from the freshest event seen right after it arrived.
    let skew = null;
    const live = new Map(); // row key -> { start, end } in browser ms
    let wake = () => {};

    function digest(sessionId, nodes) {
      const calls = new Map();
      const steps = new Map();
      let last = null;
      for (const node of nodes ?? []) {
        const time = typeof node.time === 'number' ? node.time : null;
        if (node.kind === 'assistant') {
          const t = node.timing ?? {};
          const start = t.stepStartTime ?? last ?? t.firstTokenTime ?? null;
          const end = t.completedTime ?? time;
          if (node.turn !== undefined && node.step !== undefined) steps.set(node.turn + ':' + node.step, { start, end });
          for (const block of node.blocks ?? []) {
            if (block.kind === 'tool-call' && !calls.has(block.callId)) calls.set(block.callId, { start: time, end: null });
          }
        } else if (node.kind === 'tool-result') {
          const prev = calls.get(node.callId);
          calls.set(node.callId, { start: node.callTime ?? prev?.start ?? null, end: time });
        }
        if (time !== null && (last === null || time > last)) last = time;
      }
      const prev = sessions.get(sessionId);
      // A new newest event observed now bounds the skew from above.
      if (last !== null && (prev === undefined || prev.last === null || last > prev.last) && prev !== undefined) {
        const observed = Date.now() - last;
        if (skew === null || observed < skew) skew = observed;
      }
      sessions.set(sessionId, { calls, steps, last });
      wake();
    }

    const hostNow = () => Date.now() - (skew ?? 0);

    // Hidden dock entry: one per composer, i.e. per visible Session. It marks
    // the conversation column it sits in, so rows can find their Session.
    function ActivityTimes({ sessionId, useChat }) {
      const nodes = useChat((s) => s.legacy.nodes);
      const ref = React.useRef(null);
      React.useEffect(() => {
        digest(sessionId, nodes);
      }, [sessionId, nodes]);
      React.useLayoutEffect(() => {
        let el = ref.current?.parentElement ?? null;
        while (el !== null && el !== document.body && el.querySelector('[data-chat-node-key]') === null) el = el.parentElement;
        if (el === null || el === document.body) return undefined;
        el.setAttribute('data-mx-session', sessionId);
        wake();
        return () => {
          if (el.getAttribute('data-mx-session') === sessionId) el.removeAttribute('data-mx-session');
        };
      });
      return h('span', { ref, hidden: true, 'data-mx-times': '' });
    }

    // ---- Formatting ---------------------------------------------------------
    function fmt(ms) {
      if (!(ms >= 0) || !Number.isFinite(ms)) return '';
      if (ms < 10_000) return (Math.floor(ms / 100) / 10).toFixed(1) + 's';
      const s = Math.floor(ms / 1000);
      if (s < 60) return s + 's';
      const m = Math.floor(s / 60);
      if (m < 60) return m + 'm ' + String(s % 60).padStart(2, '0') + 's';
      return Math.floor(m / 60) + 'h ' + String(m % 60).padStart(2, '0') + 'm';
    }

    // ---- DOM pass -----------------------------------------------------------
    // Row anatomy (DSH 0.2.2): a root [data-variant][data-state]. ToolRow and
    // the Think row nest a DisclosureRow whose [data-disclosure-row] is the
    // visible line; the Bash row ([data-sample]) is itself the line. The
    // line's first child is the leading icon slot, then the shimmer wrapper
    // holding title, separator dot and summary.
    function lineOf(root) {
      if (root.hasAttribute('data-sample')) return root;
      return root.querySelector(':scope > div > [data-disclosure-header] > [data-disclosure-row]');
    }

    function keyOf(root) {
      const call = root.closest('[data-chat-call-id]');
      if (call !== null) return { type: 'call', id: call.getAttribute('data-chat-call-id') };
      const seat = root.closest('[data-chat-node-key]');
      const m = seat && /assistant-step(\d+):(\d+)/.exec(seat.getAttribute('data-chat-node-key') ?? '');
      if (m) return { type: 'step', id: m[1] + ':' + m[2] };
      return null;
    }

    function decorate(root) {
      const line = lineOf(root);
      if (line === null) return null;
      const variant = root.getAttribute('data-variant');
      const tool = root.getAttribute('data-tool') ?? (variant === 'bash' ? 'bash' : '');
      const kind = kindOf(tool, variant);
      if (line.getAttribute('data-mx-kind') !== kind) line.setAttribute('data-mx-kind', kind);
      if (!line.hasAttribute('data-mx-row')) line.setAttribute('data-mx-row', '');
      if (!root.hasAttribute('data-mx-root')) root.setAttribute('data-mx-root', '');
      const lead = line.firstElementChild;
      if (lead !== null && !lead.hasAttribute('data-mx-lead')) lead.setAttribute('data-mx-lead', '');
      const content = line.querySelector(':scope > span:not([data-mx-lead]):not([data-mx-time]) > span:first-child:has(> span + [data-shimmer-decoration])');
      if (content !== null) {
        const parts = content.children;
        if (parts[0] && !parts[0].hasAttribute('data-mx-title')) parts[0].setAttribute('data-mx-title', '');
        const summary = parts[2];
        if (summary && !summary.hasAttribute('data-mx-summary')) summary.setAttribute('data-mx-summary', '');
        // The shimmer wrapper (title, dot, summary) only carries data-shimmer
        // while active, so mark it by structure for the running rules.
        const wrap = content.parentElement;
        if (wrap !== null && wrap !== line && !wrap.hasAttribute('data-mx-wrap')) wrap.setAttribute('data-mx-wrap', '');
      }
      let timer = line.querySelector(':scope > [data-mx-time]');
      if (timer === null) {
        timer = document.createElement('span');
        timer.setAttribute('data-mx-time', '');
        line.appendChild(timer);
      }
      return { line, timer };
    }

    const tracked = new Map(); // root -> { line, timer, key, state }

    function timesFor(root, key, state) {
      const holder = root.closest('[data-mx-session]');
      const data = holder === null ? undefined : sessions.get(holder.getAttribute('data-mx-session'));
      const id = key === null ? null : key.type + ':' + key.id;
      const running = state === 'running' || state === 'preparing';
      let rec = id === null ? undefined : live.get(id);
      if (running && rec === undefined && id !== null) live.set(id, (rec = { start: Date.now(), end: null }));
      if (!running && rec !== undefined && rec.end === null) rec.end = Date.now();
      const known = data === undefined || key === null ? undefined : key.type === 'call' ? data.calls.get(key.id) : data.steps.get(key.id);
      if (running) {
        // Host start converted to browser time; else the step began after the
        // newest event (a streaming step); else when this page first saw it.
        let start = known?.start ?? (key?.type === 'step' && data?.last != null ? data.last : null);
        if (start !== null) return { live: true, start: start + (skew ?? 0) };
        return { live: true, start: rec?.start ?? Date.now() };
      }
      if (known && known.start != null && known.end != null) return { live: false, ms: known.end - known.start };
      if (rec && rec.end !== null) return { live: false, ms: rec.end - rec.start };
      return null;
    }

    function sync() {
      const roots = document.querySelectorAll('[data-chat-node-key] [data-variant][data-state]');
      const seen = new Set();
      for (const root of roots) {
        seen.add(root);
        let entry = tracked.get(root);
        if (entry === undefined || !entry.line.isConnected || entry.line.querySelector(':scope > [data-mx-time]') !== entry.timer) {
          const parts = decorate(root);
          if (parts === null) continue;
          entry = { ...parts, key: keyOf(root), state: null, times: null };
          tracked.set(root, entry);
        }
        const state = root.getAttribute('data-state');
        if (entry.line.getAttribute('data-mx-state') !== state) {
          if (entry.state !== null && (entry.state === 'running' || entry.state === 'preparing') && state !== 'running') {
            entry.timer.setAttribute('data-fresh', '');
            setTimeout(() => entry.timer.removeAttribute('data-fresh'), 600);
          }
          entry.line.setAttribute('data-mx-state', state);
        }
        entry.state = state;
        entry.times = timesFor(root, entry.key, state);
        paint(entry);
      }
      for (const root of tracked.keys()) if (!seen.has(root)) tracked.delete(root);
      schedule();
    }

    function paint(entry) {
      const t = entry.times;
      const timer = entry.timer;
      if (t === null) {
        if (timer.textContent !== '') timer.textContent = '';
        timer.removeAttribute('data-live');
        timer.removeAttribute('title');
        return;
      }
      const text = t.live ? fmt(Math.max(0, Date.now() - t.start)) : fmt(t.ms);
      if (timer.textContent !== text) timer.textContent = text;
      if (t.live !== timer.hasAttribute('data-live')) timer.toggleAttribute('data-live', t.live);
      const label = t.live ? 'Running for ' + text : 'Took ' + text;
      if (timer.getAttribute('title') !== label) timer.setAttribute('title', label);
    }

    // Live timers tick at 10 Hz only while something runs.
    let ticker = null;
    function schedule() {
      let any = false;
      for (const entry of tracked.values()) if (entry.times?.live) { any = true; break; }
      if (any && ticker === null) {
        ticker = setInterval(() => {
          for (const entry of tracked.values()) if (entry.times?.live) paint(entry);
        }, 100);
      } else if (!any && ticker !== null) {
        clearInterval(ticker);
        ticker = null;
      }
    }

    function installActivity(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/activity';
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: activity styles');

      ctx.effect(
        () =>
          ctx.slots.inject('conversation.composer.dock', () =>
            ctx.slots.register(
              { name: 'conversation.composer.dock', id: 'mobile-composer-activity-times', order: 102, label: 'Step timings' },
              ActivityTimes,
            ),
          ),
        'dsh-mobile-composer: activity timings',
      );

      ctx.effect(() => {
        let frame = 0;
        const run = () => {
          frame = 0;
          sync();
        };
        wake = () => {
          if (frame === 0) frame = requestAnimationFrame(run);
        };
        const observer = new MutationObserver((records) => {
          for (const record of records) {
            const target = record.target;
            if (target instanceof Element && target.closest('[data-mx-time]') !== null) continue;
            wake();
            return;
          }
        });
        observer.observe(document.body, {
          subtree: true,
          childList: true,
          attributes: true,
          attributeFilter: ['data-state', 'data-chat-node-key', 'data-chat-call-id'],
        });
        wake();
        return () => {
          observer.disconnect();
          if (frame !== 0) cancelAnimationFrame(frame);
          wake = () => {};
          if (ticker !== null) clearInterval(ticker);
          ticker = null;
          for (const entry of tracked.values()) entry.timer.remove();
          tracked.clear();
          for (const el of document.querySelectorAll('[data-mx-row],[data-mx-lead],[data-mx-root],[data-mx-title],[data-mx-summary],[data-mx-wrap]')) {
            for (const name of ['data-mx-row', 'data-mx-lead', 'data-mx-root', 'data-mx-title', 'data-mx-summary', 'data-mx-wrap', 'data-mx-kind', 'data-mx-state']) el.removeAttribute(name);
          }
        };
      }, 'dsh-mobile-composer: activity rows');
    }

    return { installActivity };
  },
});
