// ask_user_question as one scrolling list. Package-local chunk of
// @local/dsh-mobile-composer, loaded on demand by client.js through
// require.async. Self-contained: it may require only platform modules, never
// another client*.js file.
//
// The stock card (dsh-client-ui-user-questions) shows a batch one question at
// a time behind a pager. This entry takes the same request off the composer
// chain first and renders every question at once: each with its options, a
// free-text answer and its own Skip, then one Submit for the batch.
//
// Only the presentation changes. The matched request is the stock
// PendingQuestion carrier, and every verb goes through it: answer(), dismiss(),
// takeTime(), engage(), holdFocus()/releaseFocus(), plus its observable
// snapshot for the countdown, channel and continued state. Answers are built in
// the same shape the stock card submits. Plan reviews and anything that is not
// a plain question batch fall through to the stock entries.
//
// Drafts persist per request in localStorage, so a reload or a Session switch
// keeps unfinished answers; a closed card clears its own.
window.__ModuleLoader__.load({
  id: '@local/dsh-mobile-composer',
  chunk: 'client.questions.js',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    let Markdown = null;
    try {
      Markdown = require('@deepseek-ai/dsh-client-ui-primitives').MarkdownText ?? null;
    } catch {
      Markdown = null;
    }

    const DRAFT_PREFIX = 'dsh-mobile-composer.question-draft.';
    const REMOVED = { state: 'open', waitState: 'counting', countdown: undefined, channel: 'none', closed: true };

    const CSS =
      '.mcq-frame{display:flex;justify-content:center;padding:6px calc(var(--dsh-composer-side-clearance,16px) + 16px) 10px}' +
      '.mcq-card{box-sizing:border-box;display:flex;flex-direction:column;width:100%;max-width:var(--dsh-chat-content-width,800px);max-height:min(72vh,680px);overflow:hidden;border-radius:18px;background:var(--dsw-specific-input-major);box-shadow:0 0 0 1px var(--dsw-alias-border-l2),0 8px 28px rgba(0,0,0,.22);color:var(--dsw-alias-label-primary)}' +
      '.mcq-card *{box-sizing:border-box}' +
      '.mcq-head{display:flex;align-items:center;gap:8px;flex:none;padding:12px 12px 10px 18px;border-bottom:1px solid var(--dsw-alias-border-l2)}' +
      '.mcq-head-title{font-size:13px;font-weight:600;line-height:20px}' +
      '.mcq-head-count{color:var(--dsw-alias-label-tertiary);font-size:12px}' +
      '.mcq-head-status{margin-left:auto;color:var(--dsw-alias-label-secondary);font-size:12px;white-space:nowrap}' +
      '.mcq-head-status+.mcq-icon,.mcq-head .mcq-take+.mcq-icon{margin-left:0}' +
      '.mcq-head>.mcq-icon:first-of-type{margin-left:auto}' +
      '.mcq-head-status~.mcq-icon:first-of-type{margin-left:0}' +
      '.mcq-icon{display:grid;place-items:center;flex:none;width:26px;height:26px;padding:0;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-tertiary);cursor:pointer}' +
      '.mcq-icon:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}' +
      '.mcq-icon svg{width:15px;height:15px}' +
      '.mcq-take{height:26px;padding:0 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap}' +
      '.mcq-take:hover{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}' +
      '.mcq-list{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;padding:4px 12px}' +
      '.mcq-q{padding:14px 6px;border-top:1px solid var(--dsw-alias-border-l2);scroll-margin:8px}' +
      '.mcq-q:first-child{border-top:0}' +
      '.mcq-q[data-missing]{border-radius:10px;box-shadow:inset 0 0 0 1px var(--dsw-alias-state-error-primary,#e5534b)}' +
      '.mcq-q-top{display:flex;align-items:flex-start;gap:10px}' +
      '.mcq-q-num{flex:none;display:grid;place-items:center;width:22px;height:22px;margin-top:1px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:12px;font-weight:600}' +
      '.mcq-q[data-state="done"] .mcq-q-num{background:var(--dsw-alias-label-primary);color:var(--dsw-specific-input-major)}' +
      '.mcq-q[data-state="skipped"] .mcq-q-num{text-decoration:line-through}' +
      '.mcq-q-text{flex:1 1 auto;min-width:0}' +
      '.mcq-eyebrow{color:var(--dsw-alias-label-tertiary);font-size:11px;line-height:16px;text-transform:uppercase;letter-spacing:.03em}' +
      '.mcq-title{margin:0;font-size:15px;font-weight:500;line-height:22px}' +
      '.mcq-skip{flex:none;height:24px;padding:0 9px;border:0;border-radius:999px;background:transparent;color:var(--dsw-alias-label-tertiary);font:inherit;font-size:12px;cursor:pointer}' +
      '.mcq-skip:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}' +
      '.mcq-skip[aria-pressed="true"]{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-interactive-bg-hover)}' +
      '.mcq-detail{margin:6px 0 0 32px;color:var(--dsw-alias-label-secondary);font-size:13px;line-height:20px;white-space:pre-wrap}' +
      '.mcq-detail p{margin:0 0 6px}' +
      '.mcq-opts{display:flex;flex-direction:column;gap:2px;margin:8px 0 0 26px}' +
      '.mcq-opt{display:flex;align-items:flex-start;gap:10px;width:100%;padding:7px 8px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:14px;line-height:20px;text-align:left;cursor:pointer}' +
      '.mcq-opt:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}' +
      '.mcq-opt:disabled{cursor:default}' +
      '.mcq-opt[aria-checked="true"]{background:var(--dsw-alias-interactive-bg-hover)}' +
      '.mcq-mark{flex:none;display:grid;place-items:center;width:16px;height:16px;margin-top:2px;border:1.5px solid var(--dsw-alias-label-tertiary);border-radius:999px}' +
      '.mcq-mark[data-multi]{border-radius:4px}' +
      '.mcq-opt[aria-checked="true"] .mcq-mark{border-color:var(--dsw-alias-label-primary);background:var(--dsw-alias-label-primary);color:var(--dsw-specific-input-major)}' +
      '.mcq-mark svg{width:10px;height:10px}' +
      '.mcq-opt-copy{display:flex;flex-direction:column;min-width:0}' +
      '.mcq-opt-label{font-weight:500}' +
      '.mcq-badge{display:inline-block;margin-left:6px;padding:0 6px;border-radius:999px;background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary);font-size:11px;font-weight:500;line-height:18px;vertical-align:1px}' +
      '.mcq-opt-desc{color:var(--dsw-alias-label-secondary);font-size:13px;line-height:19px}' +
      '.mcq-custom{display:block;width:100%;min-height:36px;max-height:160px;margin:6px 0 0;padding:8px 10px;border:1px solid var(--dsw-alias-border-l2);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:14px;line-height:20px;resize:none;field-sizing:content}' +
      '.mcq-opts+.mcq-custom{margin-left:26px;width:calc(100% - 26px)}' +
      '.mcq-q>.mcq-custom{margin-left:32px;width:calc(100% - 32px)}' +
      '.mcq-custom:focus{outline:none;border-color:var(--dsw-alias-label-tertiary)}' +
      '.mcq-custom:disabled{opacity:.7}' +
      '.mcq-note{margin:8px 0 0 32px;color:var(--dsw-alias-label-tertiary);font-size:13px}' +
      '.mcq-foot{display:flex;align-items:center;gap:10px;flex:none;padding:10px 12px 12px 18px;border-top:1px solid var(--dsw-alias-border-l2)}' +
      '.mcq-progress{color:var(--dsw-alias-label-secondary);font-size:12px;white-space:nowrap}' +
      '.mcq-feedback{flex:1 1 auto;min-width:0;color:var(--dsw-alias-state-error-primary,#e5534b);font-size:12px;line-height:16px}' +
      '.mcq-submit{flex:none;height:32px;padding:0 16px;border:0;border-radius:999px;background:var(--dsw-alias-label-primary);color:var(--dsw-specific-input-major);font:inherit;font-size:13px;font-weight:600;cursor:pointer}' +
      '.mcq-submit:disabled{opacity:.45;cursor:default}' +
      '.mcq-card[data-minimized] .mcq-list,.mcq-card[data-minimized] .mcq-foot{display:none}' +
      '.mcq-card[data-minimized] .mcq-head{border-bottom:0}' +
      ':is(.mcq-opt,.mcq-skip,.mcq-icon,.mcq-take,.mcq-submit):focus-visible{outline:2px solid var(--dsw-alias-state-business-primary);outline-offset:1px}' +
      // Phones and installed app windows: full width, roomier touch targets.
      '@media (display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui),(hover:none) and (pointer:coarse){' +
      '.mcq-frame{padding:6px 6px 8px}' +
      '.mcq-card{max-height:calc(100dvh - 120px - env(safe-area-inset-top))}' +
      '.mcq-opt{min-height:44px;padding:10px 8px}' +
      '.mcq-custom{font-size:16px}' +
      '.mcq-opts{margin-left:0}.mcq-opts+.mcq-custom,.mcq-q>.mcq-custom{margin-left:0;width:100%}.mcq-detail,.mcq-note{margin-left:0}' +
      '}';

    // ---- glyphs -------------------------------------------------------------
    const svg = (d, extra = {}) =>
      h('svg', { viewBox: '0 0 16 16', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, ...extra }, h('path', { d }));
    const iconClose = () => svg('M4 4l8 8M12 4l-8 8');
    const iconDown = () => svg('M4 6l4 4 4-4');
    const iconUp = () => svg('M4 10l4-4 4 4');
    const iconCheck = () => svg('M3.5 8.5l3 3 6-7', { strokeWidth: 2.2 });

    // ---- helpers ------------------------------------------------------------
    const RECOMMENDED = /\s*(?:\((?:recommended|推荐)\)|（(?:recommended|推荐)）)\s*$/i;
    const parseLabel = (label) =>
      RECOMMENDED.test(label) ? { label: label.replace(RECOMMENDED, ''), recommended: true } : { label, recommended: false };
    const recommendedFirst = (question) => {
      const label = question.options?.[0]?.label;
      return label !== undefined && parseLabel(label).recommended ? label : undefined;
    };
    const answered = (d) => d.selected.length > 0 || d.custom.trim() !== '';
    const completed = (d) => answered(d) || d.skipped;

    const initialDrafts = (questions, review) => {
      const recorded = new Map((review ?? []).map((a) => [a.id, a]));
      return questions.map((q) => {
        const a = recorded.get(q.id);
        const custom = a?.custom ?? '';
        const rec = review === undefined ? recommendedFirst(q) : undefined;
        return {
          selected: a === undefined && rec !== undefined ? [rec] : [...(a?.selected ?? [])],
          custom,
          skipped: a !== undefined && a.selected.length === 0 && custom === '',
        };
      });
    };
    const loadDrafts = (key, count) => {
      try {
        const raw = JSON.parse(localStorage.getItem(DRAFT_PREFIX + key) ?? 'null');
        if (!raw || !Array.isArray(raw.drafts) || raw.drafts.length !== count) return null;
        const ok = raw.drafts.every(
          (d) => d && Array.isArray(d.selected) && d.selected.every((s) => typeof s === 'string') && typeof d.custom === 'string' && typeof d.skipped === 'boolean',
        );
        return ok ? raw : null;
      } catch {
        return null;
      }
    };
    const saveDrafts = (key, value) => {
      try {
        localStorage.setItem(DRAFT_PREFIX + key, JSON.stringify(value));
      } catch {
        /* storage full or private mode: the draft lives in memory only */
      }
    };
    const clearDrafts = (key) => {
      try {
        localStorage.removeItem(DRAFT_PREFIX + key);
      } catch {
        /* nothing stored */
      }
    };
    // The stock carrier, recognised by shape so no import is needed.
    const isQuestionCarrier = (p) =>
      p != null &&
      p.kind === 'question' &&
      Array.isArray(p.questions) &&
      p.questions.length > 0 &&
      typeof p.key === 'string' &&
      typeof p.answer === 'function' &&
      typeof p.subscribe === 'function' &&
      typeof p.getSnapshot === 'function';

    // ---- the list -----------------------------------------------------------
    function QuestionList({ matched: pending }) {
      const questions = pending.questions;
      const review = pending.review;
      const readOnly = review !== undefined;
      const card = React.useSyncExternalStore(pending.subscribe, () => pending.getSnapshot() ?? REMOVED);
      const stored = React.useMemo(() => (readOnly ? null : loadDrafts(pending.key, questions.length)), [pending.key]);
      const [drafts, setDrafts] = React.useState(() => stored?.drafts ?? initialDrafts(questions, review));
      const [busy, setBusy] = React.useState(null);
      const [error, setError] = React.useState(null);
      const [missing, setMissing] = React.useState(-1);
      const [minimized, setMinimized] = React.useState(false);
      const wait = React.useRef(stored?.wait);
      const sentVia = React.useRef(null);
      const listRef = React.useRef(null);
      const canSubmit = card.channel !== 'none';
      const locked = busy !== null || readOnly;

      // Restore the stored wait choice on the carrier once.
      React.useEffect(() => {
        if (wait.current === 'waiting') pending.takeTime();
        if (wait.current === 'editing') pending.engage();
      }, [pending]);
      // Persist drafts; a removed card drops its own.
      React.useEffect(() => {
        if (readOnly) return;
        if (card.closed) clearDrafts(pending.key);
        else saveDrafts(pending.key, { drafts, ...(wait.current ? { wait: wait.current } : {}) });
      }, [drafts, card.closed, pending.key, readOnly]);
      // An answer sent through the live request that never landed before the
      // work continued: re-arm so the same draft goes through the Remote path.
      React.useEffect(() => {
        if (sentVia.current !== 'waterfall' || card.state !== 'continued') return;
        sentVia.current = null;
        setBusy(null);
        setError('The answer did not arrive before work continued; submit it again.');
      }, [card.state]);
      // Window focus feeds the stock countdown pause.
      React.useEffect(() => {
        const release = () => pending.releaseFocus();
        const refocus = () => {
          if (wait.current === 'editing') pending.engage();
          else if (listRef.current?.contains(document.activeElement)) pending.holdFocus();
        };
        const visibility = () => (document.hidden ? release() : refocus());
        window.addEventListener('blur', release);
        window.addEventListener('focus', refocus);
        document.addEventListener('visibilitychange', visibility);
        return () => {
          release();
          window.removeEventListener('blur', release);
          window.removeEventListener('focus', refocus);
          document.removeEventListener('visibilitychange', visibility);
        };
      }, [pending]);

      const engage = () => {
        if (wait.current !== undefined) return;
        wait.current = 'editing';
        pending.engage();
      };
      const takeTime = () => {
        wait.current = 'waiting';
        pending.takeTime();
        setDrafts((d) => [...d]);
      };
      const update = (index, fn) => {
        engage();
        setDrafts((all) => all.map((d, i) => (i === index ? fn(d) : d)));
        setError(null);
        if (missing === index) setMissing(-1);
      };
      const choose = (index, label) =>
        update(index, (d) => {
          if (questions[index].multiSelect === true) {
            const selected = d.selected.includes(label) ? d.selected.filter((s) => s !== label) : [...d.selected, label];
            return { ...d, selected, skipped: false };
          }
          return { selected: [label], custom: '', skipped: false };
        });
      const typeCustom = (index, value) =>
        update(index, (d) => ({ ...d, selected: questions[index].multiSelect === true ? d.selected : value.trim() === '' ? d.selected : [], custom: value, skipped: false }));
      const toggleSkip = (index) => update(index, (d) => (d.skipped ? { ...d, skipped: false } : { selected: [], custom: '', skipped: true }));

      const submit = () => {
        const firstMissing = drafts.findIndex((d) => !completed(d));
        if (firstMissing >= 0) {
          setMissing(firstMissing);
          setError('Answer or skip every question first.');
          listRef.current?.querySelector('[data-index="' + firstMissing + '"]')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          return;
        }
        if (!canSubmit) {
          setError('Cannot submit right now; try again in a moment.');
          return;
        }
        const answer = {
          answers: questions.map((q, i) => {
            const d = drafts[i];
            if (d.skipped) return { id: q.id, selected: [] };
            const custom = d.custom.trim();
            return { id: q.id, selected: custom === '' || q.multiSelect === true ? d.selected : [], ...(custom === '' ? {} : { custom }) };
          }),
        };
        setBusy('answer');
        setError(null);
        const channel = pending.getSnapshot().channel;
        sentVia.current = channel === 'waterfall' ? 'waterfall' : null;
        pending
          .answer(answer)
          .then(() => {
            if (channel !== 'rpc') return;
            sentVia.current = null;
            setBusy(null);
            clearDrafts(pending.key);
            pending.dismiss().catch(() => setError('Reply sent; the panel could not close.'));
          })
          .catch((cause) => {
            sentVia.current = null;
            setBusy(null);
            setError(cause instanceof Error ? cause.message : String(cause));
          });
      };
      const close = () => {
        if (pending.dismissal === 'hide') {
          pending.dismiss();
          return;
        }
        if (!canSubmit) {
          setError('Cannot submit right now; try again in a moment.');
          return;
        }
        setBusy('cancel');
        setError(null);
        sentVia.current = 'waterfall';
        pending.dismiss().catch((cause) => {
          sentVia.current = null;
          setBusy(null);
          setError(cause instanceof Error ? cause.message : String(cause));
        });
      };

      // Header status, mirroring the stock card's wait states.
      const cd = card.countdown;
      let status = null;
      let showTake = false;
      if (readOnly) status = 'Answered';
      else if (card.state === 'continued') status = 'Work continued — you can still answer';
      else if (cd !== undefined && (card.waitState === 'waiting' || card.waitState === 'editing')) status = 'Waiting until you answer';
      else if (cd !== undefined) {
        const s = Math.ceil(cd.remainingMs / 1000);
        status = cd.running ? 'Continuing in ' + s + 's' : 'Paused · ' + s + 's left';
        showTake = true;
      }
      const done = drafts.filter(completed).length;

      const renderQuestion = (q, i) => {
        const d = drafts[i];
        const multi = q.multiSelect === true;
        const hasOptions = (q.options?.length ?? 0) > 0;
        const stateAttr = d.skipped ? 'skipped' : answered(d) ? 'done' : 'open';
        return h(
          'section',
          { key: q.id ?? i, className: 'mcq-q', 'data-index': i, 'data-state': stateAttr, 'data-missing': missing === i ? '' : undefined, 'aria-labelledby': 'mcq-' + pending.key + '-' + i },
          h(
            'div',
            { className: 'mcq-q-top' },
            h('span', { className: 'mcq-q-num', 'aria-hidden': true }, i + 1),
            h(
              'div',
              { className: 'mcq-q-text' },
              q.header !== undefined && q.header !== q.question && h('div', { className: 'mcq-eyebrow' }, q.header),
              h('h3', { className: 'mcq-title', id: 'mcq-' + pending.key + '-' + i }, q.question),
            ),
            !readOnly &&
              h(
                'button',
                { type: 'button', className: 'mcq-skip', 'aria-pressed': d.skipped, disabled: locked, onClick: () => toggleSkip(i) },
                d.skipped ? 'Skipped' : 'Skip',
              ),
          ),
          q.detail !== undefined &&
            h('div', { className: 'mcq-detail' }, Markdown ? h(Markdown, { text: q.detail }) : q.detail),
          hasOptions &&
            h(
              'div',
              { className: 'mcq-opts', role: multi ? 'group' : 'radiogroup', 'aria-labelledby': 'mcq-' + pending.key + '-' + i },
              q.options.map((o, oi) => {
                const checked = d.selected.includes(o.label);
                const shown = parseLabel(o.label);
                return h(
                  'button',
                  {
                    key: o.label + '-' + oi,
                    type: 'button',
                    className: 'mcq-opt',
                    role: multi ? 'checkbox' : 'radio',
                    'aria-checked': checked,
                    disabled: locked,
                    onClick: () => choose(i, o.label),
                  },
                  h('span', { className: 'mcq-mark', 'data-multi': multi ? '' : undefined, 'aria-hidden': true }, checked && iconCheck()),
                  h(
                    'span',
                    { className: 'mcq-opt-copy' },
                    h('span', null, h('span', { className: 'mcq-opt-label' }, shown.label), shown.recommended && h('span', { className: 'mcq-badge' }, 'Recommended')),
                    o.description !== undefined && h('span', { className: 'mcq-opt-desc' }, o.description),
                  ),
                );
              }),
            ),
          readOnly && d.skipped && h('p', { className: 'mcq-note' }, 'This question was skipped.'),
          (!readOnly || d.custom !== '') &&
            h('textarea', {
              className: 'mcq-custom',
              rows: 1,
              value: d.custom,
              disabled: locked,
              placeholder: hasOptions ? 'Or type your own answer' : 'Type your answer',
              'aria-label': (hasOptions ? 'Custom answer for ' : 'Answer for ') + q.question,
              onChange: (event) => typeCustom(i, event.target.value),
              onKeyDown: (event) => {
                if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
                event.preventDefault();
                // Enter moves to the next unanswered question, or submits.
                const next = drafts.findIndex((x, xi) => xi > i && !completed(x));
                if (next >= 0) listRef.current?.querySelector('[data-index="' + next + '"] :is(.mcq-opt,.mcq-custom)')?.focus();
                else submit();
              },
            }),
        );
      };

      return h(
        'div',
        { className: 'mcq-frame', 'data-question-key': pending.key },
        h(
          'div',
          { className: 'mcq-card', role: 'group', 'aria-label': 'Questions', 'data-minimized': minimized ? '' : undefined },
          h(
            'header',
            { className: 'mcq-head' },
            h('span', { className: 'mcq-head-title' }, questions.length === 1 ? 'Question' : questions.length + ' questions'),
            !readOnly && questions.length > 1 && h('span', { className: 'mcq-head-count' }, done + ' of ' + questions.length + ' done'),
            status && h('span', { className: 'mcq-head-status' }, status),
            showTake && h('button', { type: 'button', className: 'mcq-take', onClick: takeTime }, 'Take time'),
            h(
              'button',
              {
                type: 'button',
                className: 'mcq-icon',
                'aria-label': minimized ? 'Expand the questions' : 'Collapse the questions',
                title: minimized ? 'Expand' : 'Collapse',
                'aria-expanded': !minimized,
                disabled: busy !== null,
                onClick: () => setMinimized((m) => !m),
              },
              minimized ? iconUp() : iconDown(),
            ),
            h(
              'button',
              {
                type: 'button',
                className: 'mcq-icon',
                'aria-label': pending.dismissal === 'hide' ? 'Close the panel — reopen it from the tool call' : 'Dismiss all questions',
                title: pending.dismissal === 'hide' ? 'Close (reopen from the tool call)' : 'Dismiss all questions',
                disabled: busy !== null,
                onClick: close,
              },
              iconClose(),
            ),
          ),
          h(
            'div',
            {
              ref: listRef,
              className: 'mcq-list',
              'data-question-scroll': true,
              onFocusCapture: (event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) pending.holdFocus();
              },
              onBlurCapture: (event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) pending.releaseFocus();
              },
            },
            questions.map(renderQuestion),
          ),
          !readOnly &&
            h(
              'footer',
              { className: 'mcq-foot' },
              h('span', { className: 'mcq-progress' }, done + ' / ' + questions.length),
              h('div', { className: 'mcq-feedback', role: 'status' }, error),
              h(
                'button',
                { type: 'button', className: 'mcq-submit', disabled: busy !== null || !canSubmit, onClick: submit },
                busy === 'answer' ? 'Submitting…' : 'Submit',
              ),
            ),
        ),
      );
    }

    function installQuestions(ctx) {
      ctx.effect(() => {
        const style = document.createElement('style');
        style.dataset.pluginCss = '@local/dsh-mobile-composer/questions';
        style.textContent = CSS;
        document.head.appendChild(style);
        return () => style.remove();
      }, 'dsh-mobile-composer: question list styles');
      // Chain entries run in ascending priority: -5 runs before the stock
      // question entry (0). Read-only subagent views (-10) still win, and the
      // selector only claims question carriers, so approvals (1) and plan
      // reviews keep their own cards.
      ctx.effect(
        () =>
          ctx.slots.inject('conversation.composer', () =>
            ctx.slots.register(
              {
                name: 'conversation.composer',
                priority: -5,
                select: ({ pendingInteraction }) => (isQuestionCarrier(pendingInteraction) ? pendingInteraction : null),
              },
              QuestionList,
            ),
          ),
        'dsh-mobile-composer: question list',
      );
    }

    return { installQuestions };
  },
});
