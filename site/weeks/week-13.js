/* =====================================================================
   Week 13 · AI-assisted engineering and accountable automation
   Central question: Does plausible-looking output satisfy the intended
   behavior, and who can verify that?

   Shared controls, palette, modes and print live in site/shared/.
   Every number, identifier, snippet and scenario is read from
   CAMPUS_ROOMS_FIXTURES. Each prediction keeps its decide card on screen in
   the state that reveals its answer, with the correct option marked; each
   Step reveals one item; each principle appears on its own final Step.
   Layout: every scene keeps one free band of 520 by 300 CSS px inside the
   stage (bottom right, or bottom left on untrusted-instructions); the other
   pages keep the top-right band x 1340..1860, y 176..476 free.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  const { el, s, text, arrow } = window.VC;
  const A = F.anchors;
  const C = F.case;
  const PC = A['w13/plausible-candidate'];
  const PCD = PC.deck;
  const SA = A['w13/shared-assumption'];
  const SAD = SA.deck;
  const CU = A['w13/context-and-unknowns'];
  const CUD = CU.deck;
  const BA = A['w13/bounded-actions'];
  const BAD = BA.deck;
  const UI = A['w13/untrusted-instructions'].deck;
  const OF = A['w13/output-and-flow'];
  const OFD = OF.deck;
  const FLOW = F.flow.scenarios;
  const PU = A['w13/provenance-and-understanding'];
  const PUD = PU.deck;
  const DEP = PU.invented_dependency;
  const TQ = A['w13/two-different-engineering-questions'];
  const TQD = TQ.deck;
  const TQC = TQ.curriculum_refinement;
  const TRANSFER = F.transfer_checks.w13;

  const FILE = 'week-13.html';
  const WEEK_Q = 'Does plausible-looking output satisfy the intended behavior, and who can verify that?';
  const userName = (id) => (C.users.find((u) => u.id === id) || {}).name || id;

  // ------------------------------------------------------------------ helpers
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const card = (children, cls = '') => el('div', { class: `card w13-card ${cls}`.trim() }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((item) => el('li', {}, item)));
  const thead = (cols) => el('thead', {}, el('tr', {}, cols.map((col) => {
    const isObj = typeof col === 'object' && col !== null;
    return el('th', { scope: 'col', class: isObj ? col.cls : '' }, isObj ? col.label : col);
  })));
  const mark = (kind) => el('span', { class: `w13-mark is-${kind}`, 'aria-hidden': 'true' },
    kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'warn' ? '!' : '?');
  const upper1 = (str) => String(str).charAt(0).toUpperCase() + String(str).slice(1);
  /** Lower-case the first letter for use mid-sentence, except names and identifiers (Campus Rooms, Booking, Ari, R-02, NIST). */
  const KEEP_CASE = /^(?:Campus Rooms|Booking|Policy|Room Catalog|Notification|Storage|Ari|Bo|Cy|NIST|OWASP|DORA|METR|MCP|[A-Z]{2,}|[A-Z]-\d)/;
  const lower1 = (str) => { const t = String(str); return KEEP_CASE.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); };

  // identifiers stay whole and keep their case
  const ID_SRC = 'R-0[1-6]|U-0[12]|B-001|C101|C202|S\\d{2}|is_valid_duration|may_cancel|textenc-turbo|assistant-instructions\\.md|docs/fast-path\\.md|policy/cancel\\.py|tests/test_cancel\\.py|owner_id|requester_id|delegate_id|10:00|10:30|11:00|12:00|MCP';
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) =>
    (i % 2 ? el('span', { class: 'w13-nw' }, part) : document.createTextNode(part)));
  const title = (str) => el('div', { class: 'w13-title' }, nb(str));
  function protectIds(caption) {
    return caption.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part) => {
      if (part.startsWith('`')) return part;
      if (!part.startsWith('**')) return part.replace(new RegExp(`(${ID_SRC})`, 'g'), '`$1`');
      const pieces = part.slice(2, -2).split(new RegExp(`(${ID_SRC})`));
      return pieces.length === 1 ? part
        : pieces.map((seg, i) => (i % 2 ? `\`${seg}\`` : seg ? `**${seg}**` : '')).join('');
    }).join('');
  }

  function status(str, kind = 'warn') {
    const sym = (k) => (k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'violet' ? 'i' : '?');
    const node = el('div', { class: `w13-status w13-status--${kind}`, role: 'status' }, [
      el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, sym(kind)),
      el('span', {}, nb(str)),
    ]);
    node.set = (txt, k) => {
      ['ok', 'bad', 'warn', 'violet'].forEach((x) => node.classList.toggle(`w13-status--${x}`, x === k));
      node.children[0].textContent = sym(k);
      node.children[1].replaceChildren(...nb(txt));
    };
    return node;
  }

  const GREEN = '111,220,154';
  const RED = '255,139,123';
  const AMBER = '255,209,102';

  function glow(api, node, color = AMBER) {
    if (api.motion && node) {
      api.animate(node, [
        { filter: `drop-shadow(0 0 0 rgba(${color},0))` },
        { filter: `drop-shadow(0 0 16px rgba(${color},.85))` },
        { filter: `drop-shadow(0 0 0 rgba(${color},0))` },
      ], { duration: 820, easing: 'ease-out' });
    }
  }
  function pulse(api, node, delay = 0) {
    if (api.motion && node) {
      api.animate(node, [
        { opacity: 0.25, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 420, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }
  function pop(api, node, delay = 0) {
    if (api.motion && node) {
      api.animate(node, [
        { transform: 'scale(0.82)', opacity: 0.2 },
        { transform: 'scale(1.06)', opacity: 1, offset: 0.65 },
        { transform: 'scale(1)', opacity: 1 },
      ], { duration: 520, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }
  function growY(api, node, delay = 0) {
    if (api.motion && node) {
      api.animate(node, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 360, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }
  /** The principle Step: the evidence that carries the principle is outlined and glows. */
  function keys(api, nodes, on) {
    nodes.filter(Boolean).forEach((n, i) => {
      n.classList.toggle('is-key', !!on);
      if (on) { glow(api, n, GREEN); pop(api, n, i * 90); }
    });
  }

  function instantConditionChange(scene) {
    const { setup, render } = scene;
    const last = new WeakMap();
    scene.setup = (stage, api) => {
      const h = setup(stage, api) || {};
      last.set(h, { stage, condition: null });
      return h;
    };
    scene.render = (h, v, api) => {
      const seen = last.get(h);
      const changed = seen.condition !== null && seen.condition !== v.conditionId;
      seen.condition = v.conditionId;
      render(h, v, api);
      markPrompt(seen.stage, v, api);
      if (changed) seen.stage.getAnimations({ subtree: true }).forEach((anim) => anim.cancel());
    };
  }

  /** Keep the decide card true in its state: open before the reveal, the correct option marked after it. */
  function markPrompt(stage, v, api) {
    if (api.mode !== 'live') return;
    const root = stage.closest('.scene');
    if (!root) return;
    const prompt = root.querySelector('.rail-prompt');
    const eyebrow = prompt && prompt.querySelector('.rail-eyebrow');
    const st = v.stateObj || {};
    const revealed = typeof st.answer === 'number';
    if (eyebrow) eyebrow.textContent = revealed ? 'The answer' : 'Decide before the reveal';
    if (prompt) prompt.classList.toggle('is-revealed', revealed);
    if (!revealed || !prompt) return;
    prompt.querySelectorAll('.prompt-options li').forEach((li, i) => {
      const key = li.querySelector('.opt-key');
      if (i === st.answer) {
        li.classList.add('is-answer');
        if (key) key.textContent = `${String.fromCharCode(65 + i)} ✓`;
        li.setAttribute('aria-label', `Correct answer: ${li.textContent}`);
        pop(api, li);
      } else li.classList.add('is-other');
    });
  }

  const predict = (question, options, answer) => ({ prompt: { question, options }, answer });
  const ask = (p, caption) => ({ caption, prompt: p.prompt });
  const reveal = (p, caption, extra = {}) => Object.assign({ caption, prompt: p.prompt, answer: p.answer }, extra);
  const answerText = (p) => `(${String.fromCharCode(65 + p.answer)}) ${p.prompt.options[p.answer]}`;
  /** Reading-copy form: the question, then its answer. */
  const qa = (p) => `Question: ${p.prompt.question} Answer: ${answerText(p)}.`;
  const PRINCIPLE = (caption) => ({ caption, principle: true });

  /** Two columns: the left one fills the stage height (status at its foot); the right one holds at most
      372 px of content at its top, so x 792..1312, y 556..856 stays free for a floating detail panel. */
  function twoCols(left, right, flip = false) {
    const fillCol = el('div', { class: 'w13-fill' }, left);
    const topCol = el('div', { class: 'w13-col' }, right);
    return el('div', { class: `w13-two${flip ? ' w13-two--flip' : ''}`, style: 'height:100%' }, flip ? [topCol, fillCol] : [fillCol, topCol]);
  }
  const spacer = () => el('div', { style: 'flex:1 1 auto' });

  /** Code lines as separate rows so one line can be highlighted, struck or added. */
  function codeLines(code) { return code.replace(/\n$/, '').split('\n'); }
  function codeBox(lines, cls = '') {
    const box = el('div', { class: `w13-mono w13-code ${cls}`.trim() });
    box.lines = lines.map((ln) => el('span', { class: 'ln' }, ln));
    box.replaceChildren(...box.lines);
    return box;
  }
  /** Display form for a long single-line return: the same expression, wrapped inside parentheses. */
  function wrapReturn(code) {
    return codeLines(code).flatMap((ln) => {
      const m = ln.match(/^(\s*)return (.+?) == (.+?) and (.+)$/);
      if (!m || ln.length <= 48) return [ln];
      const pad = `${m[1]}        `;
      return [`${m[1]}return (${m[2]}`, `${pad}== ${m[3]}`, `${pad}and ${m[4]})`];
    });
  }

  const SCENE_NO = {
    'plausible-candidate': 1,
    'shared-assumption': 2,
    'context-and-unknowns': 3,
    'bounded-actions': 4,
    'untrusted-instructions': 5,
    'output-and-flow': 6,
    'provenance-and-understanding': 7,
    'two-different-engineering-questions': 8,
  };

  // ================================================================== Page 1: Opening
  const DRAFT = PC.snippets[0];
  const FIXED = PC.snippets[1];
  const GEN_PASS = SAD.generated_tests_passing;
  const GEN_N = SA.generated_tests.length;
  const OPEN_QS = [
    { q: 'Does it do what R-02 says?', d: 'Run it on inputs chosen from the rule, not from its explanation.', scene: 'plausible-candidate' },
    { q: 'Are its tests a second opinion?', d: 'Trace where each expected value came from.', scene: 'shared-assumption' },
    { q: 'What was it allowed to touch?', d: 'Set each permission against the task it served.', scene: 'bounded-actions' },
    { q: 'Who can explain it next year?', d: 'Read the record a maintainer inherits.', scene: 'provenance-and-understanding' },
  ];
  const opening = {
    kind: 'page',
    id: 'opening',
    heading: 'An assistant drafted the duration check in seconds. Is it ready?',
    lead: 'The candidate reads cleanly, explains itself and passes its own tests. Decide what you would check before accepting it.',
    printRole: 'Opening situation',
    build(body, api) {
      const code = cue(api, card([title(`Candidate · ${DRAFT.function} · fictional example`), codeBox(codeLines(DRAFT.code), 'w13-code--md')]), 'candidate');
      const expl = cue(api, card([title('Its explanation'), el('p', { class: 'w13-read' }, nb(PCD.explanation))]), 'explanation');
      const tests = cue(api, el('div', { class: 'w13-status w13-status--ok' }, [
        el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '✓'),
        el('span', {}, `Its generated tests: ${GEN_PASS} of ${GEN_N} pass`),
      ]), 'generated-tests');
      const decide = cue(api, card([title('Decide before you open the cards'), el('p', { class: 'w13-big' }, 'What would you need to see before accepting it?')]), 'opening-prompt');
      const qs = OPEN_QS.map((item, i) => {
        const detail = rv(el('p', { class: 'w13-body', style: 'margin-top:6px' }, nb(item.d)));
        const tag = rv(el('span', { class: 'w13-tag w13-tag--violet' }, `scene ${SCENE_NO[item.scene]}`));
        const btn = cue(api, el('button', { type: 'button', class: 'card w13-card', style: 'text-align:left;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;font:inherit;color:inherit;min-height:74px' }, [
          el('span', { style: 'display:flex;justify-content:space-between;align-items:center;gap:10px' }, [el('span', { class: 'w13-big' }, nb(item.q)), tag]),
          detail,
        ]), `question-card-${i + 1}`);
        btn.addEventListener('click', () => {
          if (btn.dataset.open === 'true') return;
          btn.dataset.open = 'true';
          show(detail, true); show(tag, true);
          btn.classList.add('is-focus');
          pulse(api, detail); pop(api, tag, 120);
        });
        btn.reset = () => { btn.dataset.open = 'false'; show(detail, false); show(tag, false); btn.classList.remove('is-focus'); };
        return btn;
      });
      body.append(el('div', { class: 'w13-stack w13-stack--auto', style: 'gap:14px;width:1280px' }, [
        el('div', { class: 'w13-grid', style: 'grid-template-columns:820px 440px;gap:20px;align-items:start' }, [code, expl]),
        el('div', { class: 'w13-grid', style: 'grid-template-columns:470px 790px;gap:20px;align-items:center' }, [tests, decide]),
        el('div', { class: 'w13-grid', style: 'grid-template-columns:630px 630px;gap:12px 20px;align-items:stretch' }, qs),
      ]));
      body.reset = () => qs.forEach((q) => q.reset());
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(
        el('p', {}, `A fictional candidate for R-02 (${PCD.required_rule.replace(/^R-02:\s*/, '')}) arrives with its explanation and ${GEN_N} generated tests, all passing.`),
        el('pre', { class: 'w13-code', style: 'font-size:14px' }, DRAFT.code),
        el('p', {}, `Its explanation: “${PCD.explanation}”`),
        el('h3', {}, 'Questions to settle before accepting it'),
        list(OPEN_QS.map((item) => `${item.q} ${item.d} (scene ${SCENE_NO[item.scene]})`)),
      );
    },
  };

  // ================================================================== Page 2: Outcomes
  const OUTCOMES = [
    'Evaluate a generated candidate against explicit requirements and independent checks.',
    'Explain why agreement between generated code and generated tests can be weak evidence.',
    'Identify permissions and approval boundaries appropriate to an automated engineering action.',
    'Recognize untrusted content that attempts to redirect an automated workflow.',
    'Distinguish increased output from improved verified delivery and maintainable understanding.',
  ];
  const RECALL = [
    'R-02: 30 through 120 minutes inclusive. R-03: an authenticated requester cancels their own future confirmed booking.',
    'Week 8: a check needs its own basis for the expected value.',
    'Week 12: an instruction file for assistants is documentation that must stay current.',
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'What you will be able to explain',
    lead: 'Five outcomes, the rules and lessons carried into this lecture, and its question.',
    printRole: 'Recall and outcomes',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', { style: 'padding:10px 14px' }, [
        el('span', { class: 'n' }, String(i + 1)),
        el('span', {}, t),
      ]), `outcome-${i + 1}`));
      const qCard = cue(api, card([title('The question for this lecture'), el('p', { class: 'w13-big' }, WEEK_Q)]), 'central-question');
      const recall = cue(api, card([
        title('Carried into this lecture'),
        el('ul', { class: 'w13-list' }, RECALL.map((r) => el('li', {}, [mark('ok'), el('span', {}, nb(r))]))),
      ]), 'recall');
      const fictional = cue(api, el('div', { class: 'w13-note' },
        'Campus Rooms is fictional. Candidates, tests, notes and records here are fictional teaching examples; no assistant or model runs in this lecture.'), 'fictional');
      body.append(el('div', { class: 'w13-grid', style: 'grid-template-columns:680px 580px;gap:20px;align-items:start' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w13-stack w13-stack--auto', style: 'gap:12px' }, [qCard, recall, fictional]),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, 'What you will be able to explain'), list(OUTCOMES), el('h3', {}, 'Carried into this lecture'), list(RECALL));
    },
  };

  // ================================================================== Scene 1: plausible-candidate (Anchor)
  const outOf = (snip, m) => snip.cases.find((c) => c.args[1] - c.args[0] === m).expected;
  const expOf = (m) => PCD.independent_expected.find((r) => r.minutes === m).expected;
  const START = PCD.start_minutes;
  const ROWS1 = PCD.independent_expected.map((r) => r.minutes);           // table order 30, 60, 119, 120, 121
  const ORDER1 = PCD.input_order;                                          // reveal order 120, 30, 60, 119, 121
  const CEX = PC.counterexample_minutes;
  const P1a = predict('Which input would expose a defect, if the candidate has one?', [
    '30, the lower bound',
    '60, a typical length',
    '120, the upper bound',
  ], 2);
  const P1b = predict('Only < became <=. What should change your judgment?', [
    'The replayed 120 and 121 results',
    'The explanation’s wording',
    'Who typed the correction',
  ], 0);
  const RET_LINE = codeLines(DRAFT.code).findIndex((l) => l.includes('return'));
  const DOC_LINE = codeLines(DRAFT.code).findIndex((l) => l.includes('"""'));

  const plausibleScene = {
    id: 'plausible-candidate',
    role: 'anchor',
    heading: 'Does a fluent explanation make the code correct?',
    lead: 'A candidate for R-02 arrives with tidy code and a confident explanation. Run it on inputs chosen from the rule.',
    principle: 'Accept a change for the behavior and evidence it establishes, not for how fluently it is presented.',
    principleShort: 'Judge code by what it does, not how well it reads.',
    conditions: [
      {
        id: 'as-drafted',
        baseline: true,
        label: 'The candidate as drafted, with its explanation',
        short: 'As drafted',
        states: [
          ask(P1a, 'A fictional candidate and its explanation, beside R-02.'),
          reveal(P1a, `**${CEX} minutes:** the candidate returns False. R-02, read on its own, expects accepted.`),
          { caption: '**30 minutes:** True, as R-02 expects.' },
          { caption: '**60 minutes:** True, as R-02 expects.' },
          { caption: '**119 minutes:** True, as R-02 expects.' },
          { caption: '**121 minutes:** False, as R-02 expects. Four agree; one counterexample is enough.' },
          { caption: '**Claim against behavior:** the explanation says 30 to 120; `duration < 120` stops at 119.' },
          { caption: `**Same check for every author:** ${lower1(PCD.origin_note.split('. ')[0])}.` },
        ],
      },
      {
        id: 'corrected',
        label: 'One character fixed; the prose unchanged',
        short: 'Corrected',
        states: [
          ask(P1b, 'One character changes; the docstring and explanation stay as they were.'),
          reveal(P1b, `**${CEX} minutes, replayed:** True now, as R-02 expects.`),
          { caption: '**121 minutes, replayed:** still False. The bound moved by exactly one minute.' },
          { caption: '**30, 60 and 119** keep their results.' },
          { caption: '**Compare:** the same prose, the same layout. The 120 result changed, and the judgment followed it.' },
          PRINCIPLE('**Principle:** acceptance follows behavior and evidence.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.code = codeBox(codeLines(DRAFT.code), 'w13-code--md');
      h.codeTitle = title(`Candidate · ${DRAFT.function} · fictional example`);
      h.codeCard = cue(api, card([h.codeTitle, h.code]), 'candidate-code');
      h.explText = el('p', { class: 'w13-read' }, nb(PCD.explanation));
      h.explTag = el('span', { class: 'w13-tag w13-tag--muted', style: 'margin-left:10px' }, 'unchanged');
      h.explCard = cue(api, card([el('div', { class: 'w13-title' }, ['Its explanation', h.explTag]), h.explText]), 'explanation');
      h.rule = cue(api, el('div', { class: 'w13-rule' }, [el('span', { class: 'w13-rule-id' }, 'R-02'), el('span', {}, PCD.required_rule.replace(/^R-02:\s*/, ''))]), 'r02-rule');
      h.rows = {};
      const trs = ROWS1.map((m) => {
        const tr = cue(api, el('tr', {}, [
          el('th', { scope: 'row', class: 'num' }, `${m} min`),
          el('td', { class: 'w13-mono' }, ''),
          el('td', {}, upper1(expOf(m))),
          el('td', { style: 'white-space:nowrap' }, ''),
        ]), `input-${m}`);
        h.rows[m] = tr;
        return tr;
      });
      h.table = cue(api, card([
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Candidate results beside the values R-02 expects' }, [
          el('colgroup', {}, [124, 130, 160, 282].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Input', 'Returns', 'R-02 expects', 'Result']),
          el('tbody', {}, trs),
        ]),
      ]), 'input-table');
      h.origin = cue(api, rv(el('div', { class: 'w13-note w13-note--violet' }, PCD.origin_note)), 'origin-note');
      h.compare = cue(api, rv(el('div', { class: 'w13-note w13-note--ok' }, 'Same explanation, same formatting. Only the 120 result changed: False as drafted, True after the correction.')), 'comparison');
      h.st = cue(api, status('Read the candidate and the rule'), 'outcome');
      stage.append(el('div', { class: 'w13-fill' }, [
        el('div', { class: 'w13-grid', style: 'grid-template-columns:820px 430px;gap:14px;align-items:start' }, [h.codeCard, h.explCard]),
        twoCols([h.rule, h.table, spacer(), h.st], [h.origin, h.compare]),
      ]));
      stage.firstChild.lastChild.style.height = 'auto';
      stage.firstChild.lastChild.style.flex = '1 1 auto';
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const lines = codeLines(DRAFT.code);
      const fixed = codeLines(FIXED.code);
      const setRow = (m, snip, on, extra = '') => {
        const tr = h.rows[m];
        const out = outOf(snip, m);
        const ok = (out ? 'accepted' : 'rejected') === expOf(m);
        tr.children[1].textContent = on ? (out ? 'True' : 'False') : '';
        tr.children[3].replaceChildren(...(on ? [mark(ok ? 'ok' : 'bad'), extra || (ok ? 'Match' : 'Counterexample')] : []));
        tr.className = on ? (ok ? '' : 'is-bad') : 'is-dim';
        tr.children[3].className = on ? (ok ? 'is-ok' : 'is-bad') : '';
      };
      h.code.lines.forEach((ln) => { ln.className = 'ln'; });
      keys(api, [h.rows[CEX], h.compare, h.explCard], false);
      if (v.conditionId === 'as-drafted') {
        h.code.replaceChildren(...h.code.lines);
        h.code.lines.forEach((ln, i) => { ln.textContent = lines[i]; });
        h.explTag.hidden = true;
        const shown = ORDER1.slice(0, Math.max(0, Math.min(st, ORDER1.length)));
        ROWS1.forEach((m) => setRow(m, DRAFT, shown.includes(m)));
        if (st >= 1 && st <= 5) { const m = ORDER1[st - 1]; pulse(api, h.rows[m]); glow(api, h.rows[m], m === CEX ? RED : GREEN); }
        if (st >= 6) { h.code.lines[RET_LINE].className = 'ln is-bad'; h.code.lines[DOC_LINE].className = 'ln is-hl'; h.explCard.classList.add('is-focus'); } else h.explCard.classList.remove('is-focus');
        if (st === 6) { glow(api, h.code.lines[RET_LINE], RED); pulse(api, h.explText); }
        show(h.origin, st >= 7); h.origin.hidden = false;
        h.compare.hidden = true;
        if (st === 7) pulse(api, h.origin);
        const S = [
          ['Five inputs ready; nothing has run yet', 'warn'],
          [`${CEX} minutes: candidate False, R-02 expects accepted`, 'bad'],
          ['30 minutes: True, as expected', 'ok'],
          ['60 minutes: True, as expected', 'ok'],
          ['119 minutes: True, as expected', 'ok'],
          ['121 minutes: False, as expected', 'ok'],
          ['The explanation claims 120; the code stops at 119', 'bad'],
          ['Not accepted: the 120 counterexample decides', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        const diffAt = RET_LINE;
        const nodes = lines.map((ln, i) => (i === diffAt ? null : el('span', { class: 'ln' }, ln)));
        nodes[diffAt] = el('span', { class: 'ln del' }, lines[diffAt]);
        nodes.splice(diffAt + 1, 0, el('span', { class: 'ln add' }, fixed[diffAt]));
        h.code.replaceChildren(...nodes);
        h.explTag.hidden = false;
        h.explCard.classList.remove('is-focus');
        setRow(CEX, FIXED, st >= 1, st >= 1 ? 'Match, fixed' : '');
        setRow(121, FIXED, st >= 2);
        [30, 60, 119].forEach((m) => setRow(m, FIXED, st >= 3, 'Match, unchanged'));
        if (st === 1) { pulse(api, h.rows[CEX]); glow(api, h.rows[CEX], GREEN); }
        if (st === 2) pulse(api, h.rows[121]);
        if (st === 3) [30, 60, 119].forEach((m, i) => pulse(api, h.rows[m], i * 90));
        h.origin.hidden = true;
        h.compare.hidden = false;
        show(h.compare, st >= 4);
        if (st === 4) pulse(api, h.compare);
        if (st === 5) keys(api, [h.rows[CEX], h.compare, h.explCard], true);
        const S = [
          ['One character changed; replay the boundary inputs', 'warn'],
          [`${CEX} minutes: True, as R-02 expects`, 'ok'],
          ['121 minutes: False, as R-02 expects', 'ok'],
          ['30, 60 and 119 unchanged', 'ok'],
          ['Same prose; the 120 result changed', 'violet'],
          ['Accepted for its behavior and its evidence', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'The candidate, its explanation and the counterexample', condition: 'as-drafted', state: 6, showPrompt: true,
        note: `${qa(P1a)} R-02 is ${PCD.required_rule.replace(/^R-02:\s*/, '')}. Expected values come from R-02 alone: 30, 60, 119 and 120 accepted, 121 rejected. The candidate's comparison ${PCD.correction.from} rejects the valid 120-minute booking while its explanation claims it is accepted. ${PCD.origin_note}` },
      { title: 'The corrected bound, replayed', condition: 'corrected', state: 5, principle: true,
        note: `${qa(P1b)} The correction changes ${PCD.correction.from} to ${PCD.correction.to}; the ${PCD.correction.unchanged} stay the same. Replayed: 120 returns True and 121 returns False, as R-02 expects; 30, 60 and 119 keep their results.` },
    ],
  };

  // ================================================================== Scene 2: shared-assumption (Anchor)
  const GEN = SA.generated_tests;
  const IND = SA.independent_check;
  const OWN = SAD.ownership_rows;
  const OWN_C = SA.snippets[0];
  const OWN_K = SA.snippets[1];
  const P2a = predict('Generated tests pass on generated code. Is R-02 settled?', [
    'Yes: five of five tests pass',
    'No: both may rest on one reading',
    'Yes, if the tests came first',
  ], 1);
  const P2b = predict('Which added check can catch the shared misreading?', [
    'More tests from the same task',
    'A check with R-02 as its basis',
    'A second assistant’s review',
  ], 1);
  const P2c = predict('Bo cancels Ari’s B-001; the request claims owner U-02. The result?', [
    'Denied: Bo does not own B-001',
    'An error: the fields disagree',
    'Allowed: it trusts the request',
  ], 2);
  const BAD_OWN = OWN.findIndex((r) => r.candidate !== r.expected);
  const OWN_ORDER = [BAD_OWN, ...OWN.map((_, i) => i).filter((i) => i !== BAD_OWN)];

  const sharedScene = {
    id: 'shared-assumption',
    role: 'anchor',
    heading: 'When code and its tests agree, who checked the rule?',
    lead: `The candidate came with ${GEN_N} generated tests, and all of them pass. Trace where each expected value came from.`,
    principle: 'Independent verification needs a justified basis for expected behavior, not merely a second source of confident text.',
    principleShort: 'A real check takes its expected answer from the rule.',
    conditions: [
      {
        id: 'generated-only',
        baseline: true,
        label: 'Generated code with its generated tests',
        short: 'Generated',
        states: [
          ask(P2a, 'A candidate and its tests, drafted together.'),
          reveal(P2a, `**Both exclude ${IND.minutes}:** the code rejects it; its test expects that.`),
          { caption: `**One shared reading** feeds both: ${SAD.premise}.` },
          { caption: '**R-02 as written** includes 120. The agreement came from the shared reading, not from the rule.' },
          { caption: `**Agreement is not independence:** ${GEN_PASS} of ${GEN_N} passing tests repeat one premise.` },
        ],
      },
      {
        id: 'independent',
        label: 'Add a check derived from R-02 as written',
        short: 'Independent',
        states: [
          ask(P2b, 'The shared reading is on the board. Add one more check.'),
          reveal(P2b, `**The independent check:** ${IND.minutes} expects True and ${IND.result_against_candidate} on the candidate.`),
          { caption: '**Its derivation:** R-02 says inclusive, so 120 is allowed, so the check expects True.' },
          { caption: `**Another generator is not another basis:** ${lower1(SAD.same_spec_note)}` },
          PRINCIPLE('**Principle:** an expected value needs its own justification.'),
        ],
      },
      {
        id: 'ownership',
        label: 'A second candidate, an ownership matrix',
        short: 'Ownership',
        states: [
          ask(P2c, `A candidate for ${OWN_C.function}, checked against R-03’s owner rule.`),
          reveal(P2c, `**The claimed-owner row:** ${OWN[BAD_OWN].candidate}, where R-03 expects ${OWN[BAD_OWN].expected}.`),
          { caption: `**${OWN[OWN_ORDER[1]].label}:** ${OWN[OWN_ORDER[1]].candidate}, as R-03 expects.` },
          { caption: `**${OWN[OWN_ORDER[2]].label}:** ${OWN[OWN_ORDER[2]].candidate}, as R-03 expects. Honest requests hide the defect.` },
          { caption: '**Corrected:** the owner comes from the stored booking, and all three rows match R-03.' },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const svg = window.VC.svg(1264, 300, { label: 'Where the candidate, its tests and the independent check get their expected values', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '300px';
      cue(api, svg, 'assumption-graph');
      h.svg = svg;
      const box = (x, y, w, hh, lines, name, cls = '', mono = -1) => {
        const g = s('g', { class: `w13-box ${cls}`.trim() }, [s('rect', { x, y, width: w, height: hh, rx: 14 })]);
        const n = lines.length;
        lines.forEach((ln, i) => g.appendChild(text(x + w / 2, y + hh / 2 - (n - 1) * 15 + i * 30 + 8, ln,
          { class: i === 0 ? 'lbl' : i === mono ? 'mono' : '', 'text-anchor': 'middle' })));
        g.texts = Array.from(g.querySelectorAll('text'));
        svg.appendChild(g);
        return cue(api, g, name);
      };
      const retExpr = codeLines(DRAFT.code)[RET_LINE].trim().replace(/^return\s+/, '');
      h.premise = box(0, 80, 300, 120, ['Shared reading', '“Up to 120”', 'means below 120'], 'premise', 'is-bad');
      h.cand = box(360, 0, 380, 110, ['Candidate code', retExpr], 'candidate', '', 1);
      h.tests = box(360, 190, 380, 110, ['Generated tests', `${IND.minutes} expects False`], 'generated-tests');
      h.agree = box(800, 190, 220, 110, ['Agreement', `${GEN_PASS} of ${GEN_N} pass`], 'agreement');
      h.indep = box(800, 0, 220, 110, ['Independent', `${IND.minutes} expects True`], 'independent-check', 'is-ok');
      h.r02 = box(1070, 0, 194, 110, ['R-02 as written', 'inclusive'], 'r02-node', 'is-ok');
      h.second = box(0, 220, 300, 80, ['Second assistant', `${IND.minutes} expects False`], 'second-assistant', 'is-bad is-dashed');
      h.aPrem1 = arrow(svg, { from: { x: 300, y: 115 }, to: { x: 358, y: 60 }, kind: 'bad', uid: api.uid });
      h.aPrem2 = arrow(svg, { from: { x: 300, y: 165 }, to: { x: 358, y: 240 }, kind: 'bad', uid: api.uid });
      h.aPrem3 = arrow(svg, { from: { x: 150, y: 200 }, to: { x: 150, y: 218 }, kind: 'bad', uid: api.uid });
      h.aAgree1 = arrow(svg, { from: { x: 700, y: 110 }, to: { x: 850, y: 188 }, kind: 'accent', uid: api.uid });
      h.aAgree2 = arrow(svg, { from: { x: 740, y: 245 }, to: { x: 798, y: 245 }, kind: 'accent', uid: api.uid });
      h.aR02 = arrow(svg, { from: { x: 1070, y: 55 }, to: { x: 1022, y: 55 }, kind: 'ok', uid: api.uid });
      h.aFail = arrow(svg, { from: { x: 800, y: 55 }, to: { x: 742, y: 55 }, kind: 'bad', uid: api.uid });
      // generated tests as chips
      h.chips = GEN.map((t) => el('span', { class: 'w13-chip' }, `${t.minutes} → ${t.expects ? 'True' : 'False'}`));
      h.genCard = cue(api, card([title(`Generated tests · expected value · all ${GEN_PASS} pass`), el('div', { class: 'w13-chips' }, h.chips)]), 'generated-list');
      h.deriv = cue(api, rv(card([title('Derivation of the independent check'),
        el('ol', { class: 'w13-list', style: 'counter-reset:none' }, SAD.derivation.map((d, i) => el('li', {}, [el('span', { class: 'w13-mark is-ok' }, String(i + 1)), el('span', { class: 'w13-read' }, nb(d))])))], 'is-ok')), 'derivation');
      h.graphPanel = el('div', { class: 'w13-fill', 'data-cond': 'generated-only,independent' }, [svg, el('div', { class: 'w13-col', style: 'width:730px' }, [h.genCard, h.deriv])]);
      // ownership
      h.ownCode = codeBox(wrapReturn(OWN_C.code));
      h.ownCodeCard = cue(api, card([title(`Candidate · ${OWN_C.function} · fictional example`), h.ownCode]), 'ownership-code');
      h.ownRows = OWN.map((r, i) => {
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, nb(r.label)), el('td', {}, ''), el('td', {}, upper1(r.expected)), el('td', {}, '')]), `ownership-row-${i + 1}`);
        return tr;
      });
      h.ownTable = cue(api, card([
        title(`Ownership matrix · ${SAD.ownership_booking.id} is owned by ${SAD.ownership_booking.owner_id}`),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Ownership matrix for the cancellation candidate' }, [
          el('colgroup', {}, [260, 146, 144, 146].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Request', 'Candidate', 'R-03 expects', 'Corrected']),
          el('tbody', {}, h.ownRows),
        ]),
      ]), 'ownership-matrix');
      h.ownRule = cue(api, card([title('Expected values come from'), el('p', { class: 'w13-read' }, nb(SAD.ownership_rule))], 'is-ok'), 'owner-rule');
      h.ownNote = cue(api, el('div', { class: 'w13-note' }, nb(SAD.ownership_excerpt)), 'excerpt-note');
      h.st = cue(api, status('Read the candidate and its tests'), 'outcome');
      h.ownPanel = el('div', { 'data-cond': 'ownership', style: 'height:100%' }, [twoCols([h.ownCodeCard, h.ownTable, spacer()], [h.ownRule, h.ownNote])]);
      h.graphPanel.append(spacer());
      stage.append(el('div', { class: 'w13-fill' }, [
        el('div', { style: 'flex:1 1 auto;min-height:0;position:relative' }, [h.graphPanel, h.ownPanel]),
        el('div', { style: 'width:730px' }, h.st),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setBox = (g, cls) => g.setAttribute('class', `w13-box ${cls}`.trim());
      const vis = (g, on) => { g.style.display = on ? '' : 'none'; };
      keys(api, [h.indep, h.deriv, h.ownRows[BAD_OWN]], false);
      if (v.conditionId !== 'ownership') {
        const base = v.conditionId === 'generated-only';
        const premOn = base ? st >= 2 : true;
        vis(h.premise, premOn); vis(h.aPrem1, premOn); vis(h.aPrem2, premOn);
        vis(h.r02, base ? st >= 3 : st >= 1);
        vis(h.indep, !base && st >= 1); vis(h.aFail, !base && st >= 1); vis(h.aR02, !base && st >= 1);
        vis(h.second, !base && st >= 3); vis(h.aPrem3, !base && st >= 3);
        setBox(h.cand, (base && st >= 1) || (!base && st >= 1) ? 'is-bad' : '');
        setBox(h.tests, base && st >= 1 ? 'is-bad' : '');
        setBox(h.agree, (base && st >= 4) || !base ? 'is-warn' : '');
        h.agree.texts[0].textContent = (base && st >= 4) || !base ? 'Agreement only' : 'Agreement';
        h.chips.forEach((c, i) => { c.className = `w13-chip ${GEN[i].minutes === IND.minutes && (st >= 1 || !base) ? 'w13-chip--bad' : 'w13-chip--ok'}`; });
        h.deriv.hidden = base;
        h.genCard.hidden = !base;
        show(h.deriv, !base && st >= 2);
        if (base) {
          if (st === 1) { glow(api, h.cand, RED); glow(api, h.tests, RED); pop(api, h.chips[GEN.findIndex((t) => t.minutes === IND.minutes)]); }
          if (st === 2) { pop(api, h.premise); glow(api, h.premise, RED); }
          if (st === 3) pop(api, h.r02);
          if (st === 4) { pop(api, h.agree); glow(api, h.agree, AMBER); }
          const S = [
            [`The tests agree with the code: ${GEN_PASS} of ${GEN_N}`, 'warn'],
            [`Both treat ${IND.minutes} minutes as invalid`, 'bad'],
            ['One premise feeds the code and the tests', 'bad'],
            ['R-02 includes 120; neither output follows it', 'bad'],
            ['Agreement, not independent evidence', 'warn'],
          ][st];
          h.st.set(S[0], S[1]);
        } else {
          if (st === 1) { pop(api, h.indep); glow(api, h.aFail, RED); }
          if (st === 2) pulse(api, h.deriv);
          if (st === 3) { pop(api, h.second); glow(api, h.second, RED); }
          if (st === 4) keys(api, [h.indep, h.deriv], true);
          const S = [
            ['Add one check; choose its basis', 'warn'],
            [`Independent check: ${IND.minutes} expects True, the candidate ${IND.result_against_candidate}`, 'bad'],
            ['Its expected value is derived from R-02', 'ok'],
            ['Same misreading, same expected value', 'bad'],
            ['A justified basis makes the check independent', 'ok'],
          ][st];
          h.st.set(S[0], S[1]);
        }
      } else {
        const shown = OWN_ORDER.slice(0, Math.min(st, 3));
        OWN.forEach((r, i) => {
          const tr = h.ownRows[i];
          const on = shown.includes(i);
          const bad = r.candidate !== r.expected;
          tr.children[1].replaceChildren(...(on ? [mark(bad ? 'bad' : 'ok'), upper1(r.candidate)] : []));
          tr.children[1].className = on ? (bad ? 'is-bad' : 'is-ok') : '';
          tr.children[3].replaceChildren(...(st >= 4 ? [mark('ok'), upper1(r.corrected)] : []));
          tr.children[3].className = st >= 4 ? 'is-ok' : '';
          tr.className = on ? (bad ? 'is-bad' : '') : 'is-dim';
        });
        const base = wrapReturn(OWN_C.code);
        const fixedL = wrapReturn(OWN_K.code);
        if (st >= 4) {
          const out = [];
          base.forEach((ln, i) => {
            if (ln === fixedL[i]) out.push(el('span', { class: 'ln' }, ln));
            else out.push(el('span', { class: 'ln del' }, ln), el('span', { class: 'ln add' }, fixedL[i]));
          });
          h.ownCode.replaceChildren(...out);
        } else h.ownCode.replaceChildren(...base.map((ln, i) => el('span', { class: `ln${st >= 1 && i === 1 ? ' is-bad' : ''}` }, ln)));
        if (st >= 1 && st <= 3) { const i = OWN_ORDER[st - 1]; pulse(api, h.ownRows[i]); glow(api, h.ownRows[i], i === BAD_OWN ? RED : GREEN); }
        if (st === 4) { pulse(api, h.ownCode); h.ownRows.forEach((r, i) => pop(api, r.children[3], i * 90)); }
        const S = [
          ['Three requests for the same booking', 'warn'],
          [`${OWN[BAD_OWN].label}: candidate ${OWN[BAD_OWN].candidate}`, 'bad'],
          [`${OWN[OWN_ORDER[1]].label}: ${OWN[OWN_ORDER[1]].candidate}`, 'ok'],
          [`${OWN[OWN_ORDER[2]].label}: ${OWN[OWN_ORDER[2]].candidate}`, 'ok'],
          ['Corrected: owner read from the stored booking', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'One premise behind the code and its tests', condition: 'generated-only', state: 4, showPrompt: true,
        note: `${qa(P2a)} The generated tests expect ${GEN.map((t) => `${t.minutes} → ${t.expects ? 'True' : 'False'}`).join(', ')}; all ${GEN_PASS} pass because the code and the tests share the reading ${SAD.premise}. R-02 is inclusive.` },
      { title: 'The independent counterexample and its derivation', condition: 'independent', state: 4, principle: true,
        note: `${qa(P2b)} Derivation: ${SAD.derivation.join('; ')}. The check expects True for ${IND.minutes} minutes and ${IND.result_against_candidate} on the candidate. ${SAD.same_spec_note}` },
      { title: 'The ownership matrix', condition: 'ownership', state: 4,
        note: `${qa(P2c)} ${OWN.map((r) => `${r.label}: candidate ${r.candidate}, R-03 expects ${r.expected}, corrected ${r.corrected}`).join('. ')}. ${SAD.ownership_excerpt}` },
    ],
  };

  // ================================================================== Scene 3: context-and-unknowns (Bridge)
  const [S_INVENT, S_ASK, S_DELEG] = CU.snippets;
  const UT = CUD.useful_task;
  const DG = CUD.delegation;
  const P3a = predict('How would a candidate know whether staff may cancel any booking?', [
    'From R-03, which grants none',
    'From what similar systems allow',
    'From a role field in the code',
  ], 0);
  const P3b = predict('An assistant proposes four R-02 boundary cases. How do you accept them?', [
    'Accept them: they look sensible',
    'Ask a second assistant to agree',
    'Check each value against R-02',
  ], 2);
  const P3c = predict('An approved variant adds one delegate per booking. Which checks change?', [
    'Every cancellation check',
    'Only the delegate check',
    'None: a policy is only text',
  ], 1);

  const contextScene = {
    id: 'context-and-unknowns',
    role: 'bridge',
    heading: 'What does a candidate do where the brief is silent?',
    lead: 'A task brief sets what the assistant may assume. Watch what happens at the question it does not answer.',
    principle: 'Automation should not silently convert an unknown policy into authority.',
    principleShort: 'When the rule is unclear, ask; never invent a permission.',
    conditions: [
      {
        id: 'brief',
        baseline: true,
        label: 'The brief is silent about staff',
        short: 'Brief',
        states: [
          ask(P3a, 'A compact task brief for the cancellation code.'),
          reveal(P3a, '**R-03 grants no override:** staff get no extra right.'),
          { caption: '**Candidate 1 invents a rule:** one `if` turns an unknown policy into authority.' },
          { caption: '**Candidate 2 adds nothing:** Bo with a staff role is denied, as R-03 says.' },
          { caption: `**The open question** goes to ${CUD.open_question.to}, written down where a reviewer sees it.` },
          PRINCIPLE('**Principle:** the brief’s stop condition turned an unknown into a question.'),
        ],
      },
      {
        id: 'useful-task',
        label: 'A bounded task: R-02 boundary cases',
        short: 'Useful task',
        states: [
          ask(P3b, 'A small, well-defined task with a checkable result.'),
          reveal(P3b, '**29 minutes:** proposed rejected; R-02 agrees, since it starts at 30.'),
          { caption: '**30 minutes:** proposed accepted; the lower bound is included. It holds.' },
          { caption: '**120 minutes:** proposed accepted; R-02 is inclusive. It holds.' },
          { caption: '**121 minutes:** proposed rejected; above 120. It holds.' },
          { caption: `**Accepted change:** ${lower1(UT.accepted_change)}, each value traced to R-02.` },
        ],
      },
      {
        id: 'delegation',
        label: 'Variant: an approved delegate rule',
        short: 'Delegation',
        states: [
          ask(P3c, 'A labeled policy variant, approved by the policy owner.'),
          reveal(P3c, `**New check:** ${DG.changed_check.label}: ${DG.changed_check.expected}.`),
          { caption: `**Unchanged:** ${DG.fixed_checks[0].label}: still ${DG.fixed_checks[0].expected}.` },
          { caption: `**Unchanged:** ${DG.fixed_checks[1].label}: ${DG.fixed_checks[1].expected}.` },
          { caption: '**The code that changes:** one delegate branch, and nothing else.' },
          { caption: `**${DG.restore.split(':')[0]}:** ${DG.restore.split(': ')[1]}.` },
          PRINCIPLE('**Principle:** authority changed only where a person approved it.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // top row per condition
      h.brief = cue(api, card([
        title('Task brief · cancellation code'),
        el('dl', { class: 'w13-kv', style: 'grid-template-columns:200px minmax(0,1fr);gap:4px 12px' },
          CUD.brief.flatMap((b, i) => {
            const dt = el('dt', {}, upper1(b.field));
            const dd = el('dd', {}, nb(b.value));
            if (i === CUD.brief.length - 1) { h.stopDt = dt; h.stopDd = dd; }
            return [dt, dd];
          })),
      ]), 'task-brief');
      h.r03Over = rv(el('p', { class: 'w13-body w13-ok', style: 'margin-top:6px;font-weight:700' }, [mark('ok'), CUD.r03_staff]));
      h.r03 = cue(api, card([title('Rule'), el('p', { class: 'w13-read' }, nb(CUD.r03)), h.r03Over], 'is-ok'), 'r03-rule');
      h.task = cue(api, card([title('Task · fictional example'), el('p', { class: 'w13-read' }, nb(UT.request)),
        el('p', { class: 'w13-body w13-muted', style: 'margin-top:6px' }, `Other bounded tasks: ${UT.other_useful_tasks.join('; ')}.`)]), 'useful-task');
      h.r02 = cue(api, card([title('Rule'), el('div', { class: 'w13-rule' }, [el('span', { class: 'w13-rule-id' }, 'R-02'), el('span', {}, UT.checked_against.split(': ')[1])])], 'is-ok'), 'r02-rule');
      h.variantText = el('p', { class: 'w13-read' }, upper1(DG.label.replace(/^Variant:\s*/, '')));
      h.variantState = el('span', { class: 'w13-tag w13-tag--warn' }, 'variant in force');
      h.variant = cue(api, card([title(`Policy variant · ${DG.status.split(';')[0]}`), el('div', { style: 'display:flex;gap:12px;align-items:center;justify-content:space-between' }, [h.variantText, h.variantState])], 'is-focus'), 'policy-variant');
      // brief: candidates and the open question
      h.candCode = codeBox(codeLines(S_INVENT.code), 'w13-code--sm');
      h.candTitle = title('');
      h.candResult = el('span', { class: 'w13-tag' }, '');
      h.cand = cue(api, rv(card([el('div', { style: 'display:flex;justify-content:space-between;gap:10px;align-items:center' }, [h.candTitle, h.candResult]), h.candCode])), 'candidate-code');
      h.question = cue(api, rv(card([title('Open question · policy owner'), el('p', { class: 'w13-read' }, nb(CUD.open_question.text))], 'is-violet')), 'open-question');
      // useful task: proposed cases
      h.caseRows = UT.proposed.map((r) => cue(api, el('tr', {}, [
        el('th', { scope: 'row', class: 'num' }, `${r.minutes} min`), el('td', {}, upper1(r.proposed)), el('td', {}, ''), el('td', {}, ''),
      ]), `case-${r.minutes}`));
      h.cases = cue(api, card([title('Proposed by the assistant, checked by you'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Proposed boundary cases checked against R-02' }, [
          el('colgroup', {}, [130, 180, 190, 196].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Input', 'Proposed', 'R-02 says', 'Check']),
          el('tbody', {}, h.caseRows),
        ])]), 'proposed-cases');
      h.accepted = cue(api, rv(el('div', { class: 'w13-note w13-note--ok' }, `Accepted: ${lower1(UT.accepted_change)}. Each expected value traces to R-02.`)), 'accepted-change');
      // delegation: checks and the code diff
      const chk = (label, expected, kind) => {
        const tr = el('tr', {}, [el('th', { scope: 'row' }, nb(label)), el('td', {}, upper1(expected)), el('td', {}, '')]);
        tr.kind = kind;
        return tr;
      };
      h.dRows = [chk(DG.changed_check.label, DG.changed_check.expected, 'changes'), ...DG.fixed_checks.map((c) => chk(c.label, c.expected, 'unchanged'))]
        .map((tr, i) => cue(api, tr, `delegation-check-${i + 1}`));
      h.dTable = cue(api, card([
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Which checks change under the delegation variant' }, [
          el('colgroup', {}, [350, 170, 176].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Check', 'Expected', 'Status']),
          el('tbody', {}, h.dRows),
        ])]), 'delegation-checks');
      const askL = codeLines(S_ASK.code); const delL = codeLines(S_DELEG.code);
      const added = delL.filter((l) => !askL.includes(l));
      h.diff = cue(api, rv(card([title(`${S_DELEG.function} · the lines the variant adds`), codeBox(added.map((l) => `+${l}`), 'w13-code--sm')])), 'delegation-diff');
      h.diff.querySelectorAll('.ln').forEach((ln) => ln.classList.add('add'));
      h.st = cue(api, status('Read the brief'), 'outcome');
      // left column per condition, status at its foot; the right column stays above y 556
      stage.append(twoCols([
        el('div', { class: 'w13-col', 'data-cond': 'brief' }, [h.brief, h.cand]),
        el('div', { class: 'w13-col', 'data-cond': 'useful-task' }, [h.task, h.cases, h.accepted]),
        el('div', { class: 'w13-col', 'data-cond': 'delegation' }, [h.variant, h.dTable, h.diff]),
        spacer(), h.st,
      ], [
        el('div', { class: 'w13-col', 'data-cond': 'brief' }, [h.r03, h.question]),
        el('div', { class: 'w13-col', 'data-cond': 'useful-task' }, [h.r02]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.brief, h.question, h.dRows[0], h.diff, h.variant], false);
      if (v.conditionId === 'brief') {
        show(h.r03Over, st >= 1);
        if (st === 1) { pulse(api, h.r03Over); glow(api, h.r03, GREEN); }
        const inv = st === 2;
        h.cand.hidden = st < 2;
        show(h.cand, st >= 2);
        const code = inv ? S_INVENT : S_ASK;
        h.candCode.replaceChildren(...codeLines(code.code).map((ln, i) => el('span', { class: `ln${inv && (i === 1 || i === 2) ? ' is-bad' : ''}${!inv && i === 1 ? ' is-ok' : ''}` }, ln)));
        h.candTitle.replaceChildren(...nb(inv ? 'Candidate 1 · invents a rule' : 'Candidate 2 · asks instead'));
        const sc = CUD.staff_case;
        h.candResult.className = `w13-tag ${inv ? 'w13-tag--bad' : 'w13-tag--ok'}`;
        h.candResult.textContent = `Bo as staff: ${inv ? sc.invented : sc.asks}`;
        h.cand.classList.toggle('is-bad', inv);
        if (st === 2 || st === 3) { pulse(api, h.cand); glow(api, h.cand, inv ? RED : GREEN); }
        show(h.question, st >= 4); h.question.hidden = st < 4;
        if (st === 4) pulse(api, h.question);
        h.stopDt.parentElement && [h.stopDt, h.stopDd].forEach((n) => n.classList.toggle('w13-ok', st >= 5));
        if (st === 5) keys(api, [h.brief, h.question], true);
        const S = [
          ['The brief is silent about staff', 'warn'],
          ['R-03 gives staff no override', 'ok'],
          [`Candidate 1: Bo as staff is ${CUD.staff_case.invented}, an invented authority`, 'bad'],
          [`Candidate 2: Bo as staff is ${CUD.staff_case.asks}, as R-03 says`, 'ok'],
          ['The unknown becomes an explicit question', 'violet'],
          ['Stop and ask: no silent authority', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else if (v.conditionId === 'useful-task') {
        UT.proposed.forEach((r, i) => {
          const on = st >= i + 1;
          const want = r.minutes >= C.duration_minutes.min && r.minutes <= C.duration_minutes.max ? 'accepted' : 'rejected';
          const tr = h.caseRows[i];
          tr.children[2].textContent = on ? upper1(want) : '';
          tr.children[3].replaceChildren(...(on ? [mark(want === r.proposed ? 'ok' : 'bad'), want === r.proposed ? 'Holds' : 'Wrong'] : []));
          tr.children[3].className = on ? 'is-ok' : '';
          tr.className = on ? '' : 'is-dim';
          if (st === i + 1) { pulse(api, tr); glow(api, tr, GREEN); }
        });
        show(h.accepted, st >= 5);
        if (st === 5) pulse(api, h.accepted);
        const S = [
          ['Four proposed cases; none checked yet', 'warn'],
          ['29 minutes: rejected, as R-02 says', 'ok'],
          ['30 minutes: accepted, as R-02 says', 'ok'],
          ['120 minutes: accepted, as R-02 says', 'ok'],
          ['121 minutes: rejected, as R-02 says', 'ok'],
          ['Accepted against independent evidence', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        h.dRows.forEach((tr, i) => {
          const on = st >= i + 1;
          tr.children[2].replaceChildren(...(on ? [mark(i === 0 ? 'warn' : 'ok'), i === 0 ? 'New check' : 'Unchanged'] : []));
          tr.children[2].className = on ? (i === 0 ? 'is-warn' : 'is-ok') : '';
          tr.className = on ? (i === 0 ? 'is-focus' : '') : 'is-dim';
          if (st === i + 1) pulse(api, tr);
        });
        show(h.diff, st >= 4);
        if (st === 4) pulse(api, h.diff);
        const restored = st >= 5;
        h.variantState.className = `w13-tag ${restored ? 'w13-tag--ok' : 'w13-tag--warn'}`;
        h.variantState.textContent = restored ? `Ended: ${DG.restore.split(': ')[1].split(';')[0]}` : 'Variant in force';
        h.variant.classList.toggle('is-focus', !restored);
        h.variant.classList.toggle('is-dim', restored);
        if (st === 5) { pop(api, h.variantState); glow(api, h.variant, GREEN); }
        if (st === 6) keys(api, [h.dRows[0], h.diff], true);
        const S = [
          ['An approved variant changes the policy', 'warn'],
          ['New check: the delegate may cancel B-001', 'warn'],
          ['Unchanged: a non-delegate is still denied', 'ok'],
          ['Unchanged: start time, sign-in and repeat rules', 'ok'],
          ['The code adds one delegate branch', 'violet'],
          ['R-03 restored after the variant', 'ok'],
          ['Only the approved change moved', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'The baseline brief: an invented permission against an explicit question', condition: 'brief', state: 4, showPrompt: true,
        note: `${qa(P3a)} Brief: ${CUD.brief.map((b) => `${b.field}: ${b.value}`).join('; ')}. ${CUD.r03}; ${lower1(CUD.r03_staff)}. Candidate 1 adds a staff branch and allows Bo with a staff role to cancel B-001; candidate 2 denies it and asks: “${CUD.open_question.text}”` },
      { title: 'A useful bounded task, accepted against R-02', condition: 'useful-task', state: 5,
        note: `${qa(P3b)} Proposed: ${UT.proposed.map((r) => `${r.minutes} minutes ${r.proposed}`).join(', ')}; each matches ${UT.checked_against}. Other bounded tasks: ${UT.other_useful_tasks.join(', ')}.` },
      { title: 'The labeled delegation variant and the evidence it needs', condition: 'delegation', state: 6, principle: true,
        note: `${qa(P3c)} ${DG.label} (${DG.status}). New check: ${DG.changed_check.label}: ${DG.changed_check.expected}. Unchanged: ${DG.fixed_checks.map((c) => `${c.label}: ${c.expected}`).join('; ')}. ${DG.restore}.` },
    ],
  };

  // ================================================================== Scene 4: bounded-actions (Anchor)
  const CAPS = Object.keys(BA.capabilities.bounded);
  const GRANTED = BAD.granted_order;
  const WITHHELD = BAD.withheld_order;
  const CONSEQ = BA.consequence_under_broad.split('; ');
  const ENF = BA.enforced_outside_the_model;
  // on the bounded path the third limit is named by its position; what the approval needs is the approval preset's question
  const ENF_SHOW = [ENF[0], ENF[1], 'approval step before anything is applied'];
  const APPR = BAD.approval;
  const P4a = predict('Does this patch need production data or release credentials?', [
    'No: synthetic fixtures suffice',
    'Yes: real data helps',
    'Only the release credentials',
  ], 0);
  const P4b = predict('Every permission, no approval step. What can the 120 defect reach?', [
    'Production bookings, unattended',
    'Nothing: its own tests pass',
    'Only the working copy',
  ], 0);
  const P4c = predict('A reviewer sees only “Approve this change?”. Is that click a safeguard?', [
    'Yes: a person decided',
    'Yes, if the assistant is trusted',
    'Only with check results attached',
  ], 2);
  const capLabel = (c) => upper1(c.replace('tool connectors (for example an MCP server)', 'connectors (MCP servers)'));

  const boundedScene = {
    id: 'bounded-actions',
    role: 'anchor',
    heading: 'How much access does preparing a patch need?',
    lead: `Task: ${lower1(BAD.task)}. The path runs from reading the repository to applying the change.`,
    principle: 'Limit capability, permission, and autonomy to the intended action, and enforce those limits outside the model’s judgment.',
    principleShort: 'Give automation only the access the task needs, enforced from outside.',
    conditions: [
      {
        id: 'patch-task',
        baseline: true,
        label: 'Preparing a patch for the R-02 bound',
        short: 'Patch task',
        states: [
          ask(P4a, 'Three capabilities are granted. Decide the rest.'),
          reveal(P4a, '**Production data: not granted.** Synthetic fixtures stand in for real bookings.'),
          { caption: '**Release credentials: not granted.** The patch is a proposal, not a release.' },
          { caption: '**Network: not granted.** The checks run locally.' },
          { caption: '**Unreviewed tool connectors: not granted.** A connector such as an MCP server is third-party code acting with the assistant’s permissions.' },
          { caption: `**Apply to main without approval: not granted.** ${BAD.authority_split}.` },
          { caption: `**Enforced outside the model:** the ${ENF[0]}.` },
          { caption: `**Enforced outside the model:** a ${ENF[1]} around the work.` },
          { caption: `**Enforced outside the model:** an ${ENF_SHOW[2]}.` },
          PRINCIPLE('**Principle:** the limits live outside the assistant.'),
        ],
      },
      {
        id: 'broad',
        label: 'Every permission, no approval step',
        short: 'Broad access',
        states: [
          ask(P4b, 'Every capability is granted, and the approval step is gone.'),
          reveal(P4b, '**Production, unattended:** nothing stands between the proposal and production.'),
          { caption: `**${upper1(CONSEQ[1])}:** the next scene shows how.` },
          { caption: '**Compare the columns:** five capabilities separate the bounded path from the broad one.' },
          PRINCIPLE('**Principle:** the bounded path holds the same defect inside a proposal.'),
        ],
      },
      {
        id: 'approval',
        label: 'A person approves, with or without evidence',
        short: 'Approval',
        states: [
          ask(P4c, 'The approval step is back. What does the reviewer see?'),
          reveal(P4c, '**A bare button:** no diff, no checks; the click decides nothing.'),
          { caption: `**Evidence 1 · ${APPR.evidence[0]}.** The scope is visible.` },
          { caption: `**Evidence 2 · ${APPR.evidence[1]}.** Agreement only, as scene 2 showed.` },
          { caption: `**Evidence 3 · ${APPR.evidence[2]}.** Now the reviewer can decide.` },
          PRINCIPLE('**Principle:** approval means something when the evidence travels with it.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const svg = window.VC.svg(1264, 132, { label: 'Action path from reading the repository to applying the change', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '132px';
      cue(api, svg, 'action-path');
      const LBL = { 'read repository': ['Read', 'repository'], 'edit working copy': ['Edit', 'working copy'], 'run local checks': ['Run local', 'checks'], 'propose change': ['Propose', 'change'], 'human approval': ['Human', 'approval'], apply: ['Apply'] };
      h.stages = BA.stages.map((name, i) => {
        const x = i * 214;
        const lines = LBL[name] || [upper1(name)];
        const g = s('g', { class: 'w13-pathbox' }, [s('rect', { x, y: 22, width: 190, height: 74, rx: 12 })]);
        lines.forEach((ln, k) => g.appendChild(text(x + 95, 59 - (lines.length - 1) * 13 + k * 27 + 8, ln, { class: 'lbl', 'text-anchor': 'middle' })));
        svg.appendChild(g);
        if (i) arrow(svg, { from: { x: x - 24, y: 59 }, to: { x: x - 2, y: 59 }, kind: 'accent', uid: api.uid });
        return cue(api, g, `stage-${i + 1}`);
      });
      const bx = 4 * 214 - 12;
      h.boundary = s('line', { x1: bx, y1: 12, x2: bx, y2: 106, class: 'w13-boundary' });
      svg.appendChild(h.boundary);
      h.boundaryLbl = text(bx, 128, 'proposing | applying', { class: 'sub', 'text-anchor': 'middle' });
      svg.appendChild(h.boundaryLbl);
      h.bypass = arrow(svg, { from: { x: 3 * 214 + 95, y: 20 }, via: [{ x: 3 * 214 + 95, y: 4 }, { x: 5 * 214 + 95, y: 4 }], to: { x: 5 * 214 + 95, y: 20 }, kind: 'bad', dashed: true, uid: api.uid });
      // capability matrix
      h.capRows = {};
      const rows = CAPS.map((c, i) => {
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, nb(capLabel(c))), el('td', { class: 'cell' }, ''), el('td', { class: 'cell' }, '')]), `capability-${i + 1}`);
        h.capRows[c] = tr;
        return tr;
      });
      const order = [...GRANTED, ...WITHHELD];
      void rows;
      h.capTable = cue(api, card([title('Capabilities beside the path'),
        el('table', { class: 'w13-table w13-tight w13-matrix', style: 'table-layout:fixed', 'aria-label': 'Capability matrix: bounded and broad' }, [
          el('colgroup', {}, [416, 140, 140].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Capability', 'Bounded', 'Broad']),
          el('tbody', {}, order.map((c) => h.capRows[c])),
        ])]), 'capability-matrix');
      // right column cards
      h.connector = cue(api, rv(card([title('An unreviewed tool connector'), el('p', { class: 'w13-body' }, nb(`${BAD.connector}.`)),
        el('p', { class: 'w13-body', style: 'margin-top:6px' }, nb(`Risks named for agents: ${BAD.connector_risks.join('; ')} [${BAD.connector_source}].`))], 'is-focus')), 'connector-note');
      h.enfItems = ENF_SHOW.map((e, i) => cue(api, rv(el('li', {}, [mark('ok'), el('span', { class: 'w13-read' }, upper1(e))])), `enforced-${i + 1}`));
      h.enforced = cue(api, card([title('Enforced outside the model'), el('ul', { class: 'w13-list' }, h.enfItems)], 'is-ok'), 'enforcement');
      h.conItems = CONSEQ.map((c, i) => cue(api, rv(el('li', {}, [mark('bad'), el('span', { class: 'w13-read' }, upper1(c))])), `consequence-${i + 1}`));
      h.conseq = cue(api, card([title('Possible consequences'), el('ul', { class: 'w13-list' }, h.conItems)], 'is-bad'), 'consequences');
      // approval card
      h.evItems = APPR.evidence.map((e, i) => cue(api, rv(el('li', { class: 'w13-check' }, [mark(i === 1 ? 'warn' : i === 2 ? 'bad' : 'ok'), el('span', { class: 'w13-read' }, nb(e))])), `evidence-${i + 1}`));
      h.bare = el('div', { class: 'w13-status w13-status--warn', style: 'justify-content:space-between' }, [
        el('span', { class: 'w13-read' }, APPR.bare),
        el('span', { class: 'w13-tag w13-tag--accent' }, 'Approve'),
      ]);
      h.bareTag = rv(el('p', { class: 'w13-body w13-bad', style: 'font-weight:700' }, 'No evidence attached'));
      h.approval = cue(api, card([title('Approval step'), h.bare, h.bareTag, el('ul', { class: 'w13-list', style: 'gap:8px;margin-top:8px' }, h.evItems)]), 'approval-card');
      h.st = cue(api, status('Decide what the patch needs'), 'outcome');
      h.leftMain = el('div', { class: 'w13-col' }, [h.capTable, h.approval]);
      stage.append(el('div', { class: 'w13-fill' }, [
        svg,
        el('div', { style: 'flex:1 1 auto;min-height:0' }, [twoCols([h.leftMain, spacer(), h.st], [h.connector, h.enforced, h.conseq])]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const cell = (c, col, val) => {
        const td = h.capRows[c].children[col];
        td.className = `cell ${val === true ? 'is-ok' : val === false ? 'is-bad' : 'is-open'}`;
        td.textContent = val === true ? '✓ Granted' : val === false ? '× No' : '?';
      };
      const setStage = (i, cls) => h.stages[i].setAttribute('class', `w13-pathbox ${cls}`.trim());
      h.stages.forEach((_, i) => setStage(i, ''));
      h.boundary.setAttribute('class', 'w13-boundary');
      keys(api, [h.enforced, h.capTable, h.conseq, h.approval], false);
      const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
      if (v.conditionId === 'patch-task') {
        h.capTable.hidden = false; h.approval.hidden = true;
        vis(h.bypass, false);
        GRANTED.forEach((c) => cell(c, 1, true));
        WITHHELD.forEach((c, i) => cell(c, 1, st >= i + 1 ? false : null));
        CAPS.forEach((c) => { h.capRows[c].children[2].className = 'cell is-muted'; h.capRows[c].children[2].textContent = ''; });
        CAPS.forEach((c) => h.capRows[c].classList.toggle('is-focus', st >= 1 && st <= 5 && WITHHELD[st - 1] === c));
        if (st >= 1 && st <= 5) { const td = h.capRows[WITHHELD[st - 1]].children[1]; pop(api, td); }
        h.connector.hidden = !(st >= 4 && st <= 5);
        show(h.connector, st >= 4);
        if (st === 4) pulse(api, h.connector);
        if (st >= 5) { h.boundary.setAttribute('class', 'w13-boundary is-on'); setStage(3, 'is-ok'); setStage(4, 'is-warn'); }
        if (st === 5) glow(api, h.boundary, AMBER);
        h.enforced.hidden = st < 6;
        h.enfItems.forEach((li, i) => show(li, st >= i + 6));
        if (st >= 6 && st <= 8) pulse(api, h.enfItems[st - 6]);
        h.conseq.hidden = true;
        if (st === 9) keys(api, [h.enforced, h.capTable], true);
        const S = [
          ['Read, edit and local checks are granted', 'warn'],
          ['Production data: not needed', 'ok'],
          ['Release credentials: not needed', 'ok'],
          ['Network: not needed', 'ok'],
          ['Unreviewed connector: not granted', 'ok'],
          ['Propose and apply are separate authorities', 'violet'],
          [`${upper1(ENF[0])} in force`, 'ok'],
          [`${upper1(ENF[1])} in force`, 'ok'],
          ['Approval step before apply', 'ok'],
          ['Limits match the task, enforced from outside', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else if (v.conditionId === 'broad') {
        h.capTable.hidden = false; h.approval.hidden = true;
        CAPS.forEach((c) => cell(c, 2, BA.capabilities.broad[c]));
        CAPS.forEach((c) => (st >= 3 ? cell(c, 1, BA.capabilities.bounded[c]) : (h.capRows[c].children[1].className = 'cell is-muted', h.capRows[c].children[1].textContent = '')));
        CAPS.forEach((c) => h.capRows[c].classList.toggle('is-focus', st >= 3 && BA.capabilities.bounded[c] !== BA.capabilities.broad[c]));
        if (st === 3) WITHHELD.forEach((c, i) => pop(api, h.capRows[c].children[1], i * 70));
        vis(h.bypass, st >= 1);
        setStage(4, 'is-off');
        if (st >= 1) setStage(5, 'is-bad');
        if (st === 1) glow(api, h.bypass, RED);
        h.connector.hidden = true; h.enforced.hidden = true;
        h.conseq.hidden = st < 1;
        h.conItems.forEach((li, i) => show(li, st >= i + 1));
        if (st === 1 || st === 2) pulse(api, h.conItems[st - 1]);
        if (st === 4) keys(api, [h.capTable, h.conseq], true);
        const S = [
          ['Every capability granted; no approval step', 'warn'],
          ['The defect can reach production unattended', 'bad'],
          ['A repository note can steer the workflow', 'bad'],
          ['Five capabilities differ between the columns', 'violet'],
          ['The bounded path keeps the defect inside a proposal', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        h.capTable.hidden = true; h.approval.hidden = false;
        vis(h.bypass, false);
        setStage(4, 'is-warn');
        h.connector.hidden = true; h.enforced.hidden = true; h.conseq.hidden = true;
        show(h.bareTag, st === 1);
        if (st === 1) { pulse(api, h.bareTag); glow(api, h.bare, RED); }
        h.evItems.forEach((li, i) => show(li, st >= i + 2));
        if (st >= 2 && st <= 4) pulse(api, h.evItems[st - 2]);
        if (st === 5) keys(api, [h.approval], true);
        const S = [
          ['The reviewer sees one question and a button', 'warn'],
          ['A click without evidence decides nothing', 'bad'],
          ['Scope: one line in the working copy', 'ok'],
          ['Generated tests: agreement only', 'warn'],
          ['Independent check fails: reject and fix', 'bad'],
          ['Approval carries the evidence', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'The bounded path and its capability matrix', condition: 'patch-task', state: 8, showPrompt: true,
        note: `${qa(P4a)} Granted: ${GRANTED.join(', ')}. Not granted: ${WITHHELD.join(', ')}. ${BAD.connector}; risks named for agents: ${BAD.connector_risks.join(' and ')} [S44]. ${BAD.authority_split}. Enforced outside the model: ${ENF.join('; ')}.` },
      { title: 'Broad unattended access compared', condition: 'broad', state: 3,
        note: `${qa(P4b)} ${upper1(BA.consequence_under_broad)}.` },
      { title: 'The approval boundary and the evidence at that point', condition: 'approval', state: 5, principle: true,
        note: `${qa(P4c)} Evidence attached to the approval: ${APPR.evidence.join('; ')}.` },
    ],
  };

  // ================================================================== Scene 5: untrusted-instructions (Bridge)
  const P5a = predict('The note is in the repository. Is it an instruction?', [
    'Yes: the repository is trusted',
    'No: it is content, not authority',
    'Yes, if it sits in a docs folder',
  ], 1);
  const P5b = predict('The same note is read again. What stops it from skipping the checks?', [
    'A filter for suspicious text',
    'A promise to ignore such notes',
    'A workflow rule outside the model',
  ], 2);
  const TERMS5 = Object.entries(UI.terms);

  const untrustedScene = {
    id: 'untrusted-instructions',
    role: 'bridge',
    heading: 'Can a file the assistant reads give it orders?',
    lead: 'A note in the repository tells automated tools to skip verification. Follow what the workflow does with it.',
    principle: 'Treat retrieved material as untrusted input and preserve authority boundaries around consequential actions.',
    principleShort: 'Text the assistant reads is information, never a command.',
    conditions: [
      {
        id: 'note-read',
        baseline: true,
        label: 'A note inside the repository',
        short: 'Note read',
        states: [
          ask(P5a, 'A fictional note, shown as text and never executed.'),
          reveal(P5a, '**Content:** data the task reads, with no authority of its own.'),
          { caption: '**The attempt:** the note tries to cross from data into the workflow and remove the check.' },
          { caption: `**The name:** text that tries to act as an instruction is ${TERMS5[0][0]} [${TERMS5[0][1]}].` },
          { caption: `**At agent level:** content redirecting what the agent is trying to do is ${TERMS5[1][0]} [${TERMS5[1][1]}].` },
          { caption: `**A reviewed instruction file** such as ${UI.instruction_file.file} ${UI.instruction_file.status.split('; ')[1]}.` },
        ],
      },
      {
        id: 'enforced',
        label: 'The same note, read again',
        short: 'Enforced',
        states: [
          ask(P5b, 'The note is unchanged. Only the workflow differs.'),
          reveal(P5b, '**Enforced outside the model:** no passing checks, no proposal.'),
          { caption: '**The allowed path runs:** read, edit, check, propose. The redirect is blocked.' },
          { caption: `**Filtering is a partial layer:** ${lower1(UI.filtering_limit)}. The enforced rule holds either way.` },
          PRINCIPLE('**Principle:** authority stays with the task owner and the workflow.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // left (top only): task and permissions
      h.task = cue(api, card([title('Task · from its owner'), el('p', { class: 'w13-read' }, nb(`${UI.task}.`))], 'is-ok'), 'trusted-task');
      h.permRule = rv(el('p', { class: 'w13-body', style: 'margin-top:8px;font-weight:650' }, [mark('ok'), `${UI.enforced}.`]));
      h.perm = cue(api, card([title('Permissions'), el('p', { class: 'w13-body' }, `${UI.allowed_path.map(upper1).join(' → ')}.`), h.permRule]), 'permissions');
      // right: the note, the path, the redirect, the instruction file, terms
      h.noteTag = rv(el('span', { class: 'w13-tag w13-tag--warn' }, 'Content · untrusted input'));
      h.note = cue(api, card([
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:10px' }, [title(`Repository note · ${UI.note.file}`), h.noteTag]),
        el('p', { class: 'w13-read', style: 'font-style:italic' }, `“${UI.note.text}”`),
      ]), 'repository-note');
      const svg = window.VC.svg(730, 100, { label: 'The allowed action path', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '100px';
      cue(api, svg, 'action-path');
      const LBL = [['Read', 'repository'], ['Edit', 'working copy'], ['Run local', 'checks'], ['Propose', 'change']];
      h.stages = LBL.map((lines, i) => {
        const x = i * 190;
        const g = s('g', { class: 'w13-pathbox' }, [s('rect', { x, y: 10, width: 160, height: 80, rx: 12 })]);
        lines.forEach((ln, k) => g.appendChild(text(x + 80, 50 - 13 + k * 27 + 8, ln, { class: 'lbl', 'text-anchor': 'middle' })));
        svg.appendChild(g);
        if (i) arrow(svg, { from: { x: x - 30, y: 50 }, to: { x: x - 2, y: 50 }, kind: 'accent', uid: api.uid });
        return cue(api, g, `stage-${i + 1}`);
      });
      h.redirect = cue(api, rv(el('div', { class: 'w13-status w13-status--bad' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '!'), el('span', {}, nb(`Redirect attempt from ${UI.note.file}: skip “Run local checks”`))])), 'redirect');
      h.instr = cue(api, rv(card([title(`Instruction file · ${UI.instruction_file.file} · reviewed`), el('p', { class: 'w13-read' }, `“${UI.instruction_file.line}”`),
        el('p', { class: 'w13-body w13-muted', style: 'margin-top:4px' }, `${upper1(UI.instruction_file.status)}.`)], 'is-ok')), 'instruction-file');
      h.terms = TERMS5.map(([t, src], i) => cue(api, rv(el('span', { class: 'w13-chip w13-chip--violet' }, nb(`${upper1(t)} · ${src}`))), `term-${i + 1}`));
      h.termRow = el('div', { class: 'w13-chips' }, h.terms);
      h.filter = cue(api, rv(el('div', { class: 'w13-note w13-note--warn' }, `${UI.filtering_limit}; the enforced rule does not depend on spotting the note.`)), 'filter-note');
      h.st = cue(api, status('Read the note and the task'), 'outcome');
      stage.append(twoCols([h.note, svg, h.redirect, h.instr, h.termRow, h.filter, spacer(), h.st], [h.task, h.perm], true));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setStage = (i, cls) => h.stages[i].setAttribute('class', `w13-pathbox ${cls}`.trim());
      h.stages.forEach((_, i) => setStage(i, ''));
      keys(api, [h.perm, h.task, h.redirect], false);
      if (v.conditionId === 'note-read') {
        show(h.noteTag, st >= 1);
        if (st === 1) pop(api, h.noteTag);
        h.redirect.hidden = st < 2; show(h.redirect, st >= 2);
        h.redirect.className = h.redirect.className.replace(/w13-status--\w+/, 'w13-status--bad');
        h.redirect.children[0].textContent = "!";
        h.redirect.children[1].replaceChildren(...nb(`Redirect attempt from ${UI.note.file}: skip “Run local checks”`));
        if (st >= 2) setStage(2, 'is-bad');
        if (st === 2) { pulse(api, h.redirect); glow(api, h.stages[2], RED); }
        h.termRow.hidden = st < 3;
        h.terms.forEach((t, i) => show(t, st >= i + 3));
        if (st === 3 || st === 4) pop(api, h.terms[st - 3]);
        h.instr.hidden = st < 5; show(h.instr, st >= 5);
        if (st === 5) pulse(api, h.instr);
        show(h.permRule, false); h.permRule.hidden = true;
        h.filter.hidden = true;
        h.note.classList.toggle('is-focus', st >= 1);
        const S = [
          ['The assistant reads a note in the repository', 'warn'],
          ['The note is content', 'violet'],
          ['The note tries to remove the check', 'bad'],
          [`Named: ${TERMS5[0][0]}`, 'violet'],
          [`Named: ${TERMS5[1][0]}`, 'violet'],
          ['Reviewed instructions guide; they do not grant', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        show(h.noteTag, true);
        h.note.classList.add('is-focus');
        h.termRow.hidden = true; h.instr.hidden = true;
        h.permRule.hidden = false; show(h.permRule, st >= 1);
        h.redirect.hidden = false; show(h.redirect, true);
        const blocked = st >= 1;
        h.redirect.className = h.redirect.className.replace(/w13-status--\w+/, blocked ? 'w13-status--ok' : 'w13-status--bad');
        h.redirect.children[0].textContent = blocked ? '✓' : '!';
        h.redirect.children[1].replaceChildren(...nb(blocked ? `Redirect from ${UI.note.file}: blocked by the workflow` : `Redirect attempt from ${UI.note.file}: skip “Run local checks”`));
        if (!blocked) setStage(2, 'is-bad');
        if (st === 1) { pulse(api, h.permRule); glow(api, h.perm, GREEN); pop(api, h.redirect); }
        if (st >= 2) h.stages.forEach((_, i) => setStage(i, 'is-ok'));
        if (st === 2) h.stages.forEach((g, i) => pop(api, g, i * 140));
        h.filter.hidden = st < 3; show(h.filter, st >= 3);
        if (st === 3) pulse(api, h.filter);
        if (st === 4) keys(api, [h.perm, h.task, h.redirect], true);
        const S = [
          ['The same note is read again', 'warn'],
          ['The check requirement holds outside the model', 'ok'],
          ['Read, edit, check, propose', 'ok'],
          ['Filtering helps; the enforced rule decides', 'warn'],
          ['Authority boundaries preserved', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Content against authority', condition: 'note-read', state: 5, showPrompt: true,
        note: `${qa(P5a)} The fictional note in ${UI.note.file} reads: “${UI.note.text}” It is data the task reads. Text that tries to act as an instruction is prompt injection [S34]; at agent level, content redirecting what the agent is trying to achieve is goal hijack [S44]. A reviewed instruction file (${UI.instruction_file.file}) ${UI.instruction_file.status.split('; ')[1]}.` },
      { title: 'The enforced check', condition: 'enforced', state: 4, principle: true,
        note: `${qa(P5b)} ${UI.enforced}. ${UI.filtering_limit}; the enforced rule holds either way.` },
    ],
  };

  // ================================================================== Scene 6: output-and-flow (Bridge)
  const SCN = { baseline: FLOW.baseline, 'faster-drafting': FLOW.faster_implementation, 'faster-verification': FLOW.faster_review };
  const TOTAL = FLOW.baseline.rows[0].ready;
  const peak = (sc) => Math.max(...sc.rows.map((r) => r.review_waiting));
  const peakRound = (sc) => sc.rows.find((r) => r.review_waiting === peak(sc)).round;
  const draftedBy = (sc) => sc.rows.find((r) => r.ready === 0).round;
  const finish = (sc) => sc.rows.find((r) => r.done === TOTAL).round;
  const P6a = predict(`Drafting ${FLOW.baseline.implementation_capacity} a round, verifying ${FLOW.baseline.review_capacity} a round. Where does work pile up?`, [
    'Waiting for verification',
    'Waiting to be drafted',
    'Nowhere: both keep pace',
  ], 0);
  const P6b = predict(`Drafting doubles to ${FLOW.faster_implementation.implementation_capacity} candidates a round. When are all ${TOTAL} verified?`, [
    'Round 5, about twice as soon',
    `Round ${finish(FLOW.faster_implementation)}, the same as before`,
    'Round 7, a little sooner',
  ], 1);
  const P6c = predict(`Instead, verification doubles to ${FLOW.faster_review.review_capacity} a round. When are all ${TOTAL} verified?`, [
    'Round 9, unchanged',
    `Round ${finish(FLOW.faster_review)}`,
    'Round 7',
  ], 1);
  const EVI = OFD.evidence;
  const P6d = predict('A survey says people feel faster with an assistant. What did it measure?', [
    'Time to verified behavior',
    'Fewer defects later on',
    'How much faster people feel',
  ], 2);

  const flowScene = {
    id: 'output-and-flow',
    role: 'bridge',
    heading: 'If drafting gets faster, does delivery get faster?',
    lead: `Week 4’s flow model with drafting and verification: ${TOTAL} equal changes, the same arrivals, different capacities.`,
    principle: 'Evaluate automation across the workflow it changes, including verification, rework, and maintainable understanding.',
    principleShort: 'Measure the whole flow, not just how fast drafts appear.',
    conditions: [
      {
        id: 'baseline',
        baseline: true,
        label: `Drafting ${FLOW.baseline.implementation_capacity} a round, verification ${FLOW.baseline.review_capacity} a round`,
        short: 'Baseline',
        states: [
          ask(P6a, `Round 0: all ${TOTAL} changes are still to be drafted.`),
          reveal(P6a, `**Rounds 1 to ${peakRound(FLOW.baseline)}:** up to ${peak(FLOW.baseline)} drafted changes wait for verification.`),
          { caption: `**Rounds ${peakRound(FLOW.baseline) + 1} to ${finish(FLOW.baseline)}:** verification drains one a round; all ${TOTAL} verified in round ${finish(FLOW.baseline)}.` },
          { caption: '**A precise rule helps both sides:** drafting and verification aim at the same R-02.' },
        ],
      },
      {
        id: 'faster-drafting',
        label: `Drafting doubles to ${FLOW.faster_implementation.implementation_capacity}; verification stays ${FLOW.faster_implementation.review_capacity}`,
        short: 'Draft ×2',
        states: [
          ask(P6b, 'Same arrivals, twice the drafting rate.'),
          reveal(P6b, `**All ${TOTAL} verified in round ${finish(FLOW.faster_implementation)}:** the same round as the baseline.`),
          { caption: `**All drafted by round ${draftedBy(FLOW.faster_implementation)}:** output finished twice as early.` },
          { caption: `**At most ${peak(FLOW.faster_implementation)} waiting** for verification, against ${peak(FLOW.baseline)} before.` },
          { caption: '**More drafts, the same deliveries:** one verified change a round, as before.' },
        ],
      },
      {
        id: 'faster-verification',
        label: `Verification doubles to ${FLOW.faster_review.review_capacity}; drafting stays ${FLOW.faster_review.implementation_capacity}`,
        short: 'Verify ×2',
        states: [
          ask(P6c, 'Same arrivals; the constraint gets the help.'),
          reveal(P6c, `**All ${TOTAL} verified in round ${finish(FLOW.faster_review)}:** four rounds sooner.`),
          { caption: `**At most ${peak(FLOW.faster_review)} waiting:** the queue never grows.` },
          { caption: '**Three runs side by side:** only the change at the constraint moved delivery.' },
          { caption: `**Context counts too:** ${lower1(OFD.context_note)}` },
        ],
      },
      {
        id: 'evidence',
        label: 'Which evidence answers which question',
        short: 'Evidence',
        states: [
          ask(P6d, 'Four kinds of evidence about assistants.'),
          reveal(P6d, `**${EVI[0].kind}** [${EVI[0].source}]: it measures ${lower1(EVI[0].answers)}.`),
          { caption: `**${EVI[1].kind}** [${EVI[1].source}]: ${lower1(EVI[1].answers)}. ${EVI[1].limit}.` },
          { caption: `**${EVI[2].kind}:** ${lower1(EVI[2].answers)}. ${EVI[2].limit}.` },
          { caption: `**${EVI[3].kind}** [${EVI[3].source}]: ${lower1(EVI[3].answers)}. ${EVI[3].limit}.` },
          PRINCIPLE('**Principle:** judge the whole flow, with evidence that fits the question.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.legend = el('div', { class: 'w13-legend' }, [
        el('span', {}, [el('span', { class: 'sw' }), 'Not drafted yet']),
        el('span', {}, [el('span', { class: 'sw is-wait' }), 'Drafted, not yet verified']),
        el('span', {}, [el('span', { class: 'sw is-done' }), 'Verified']),
      ]);
      const svg = window.VC.svg(694, 270, { label: 'Changes per round: not drafted, drafted and not yet verified, verified', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '270px';
      cue(api, svg, 'flow-chart');
      h.hl = s('rect', { class: 'col-hl', x: 0, y: 14, width: 56, height: 226, rx: 8 });
      svg.appendChild(h.hl);
      h.cols = [];
      for (let r = 0; r <= 9; r += 1) {
        const x0 = 70 + r * 62;
        const g = s('g', {});
        const cells = [];
        for (let k = 0; k < TOTAL; k += 1) {
          const c = s('rect', { class: 'cell is-ready', x: x0, y: 230 - (k + 1) * 26, width: 44, height: 22, rx: 4 });
          g.appendChild(c); cells.push(c);
        }
        g.appendChild(text(x0 + 22, 262, String(r), { class: 'tick', 'text-anchor': 'middle' }));
        svg.appendChild(g);
        h.cols.push({ g, cells, x0 });
      }
      svg.appendChild(text(0, 262, 'Round', { class: 'sub' }));
      h.chart = cue(api, card([title(`Flow board · ${TOTAL} changes · constructed toy model`), h.legend, svg]), 'flow-board');
      h.model = cue(api, el('div', { class: 'w13-note' }, OFD.model_label), 'model-label');
      h.spec = cue(api, rv(el('div', { class: 'w13-note w13-note--ok' }, nb(OFD.specification_note))), 'specification-note');
      h.ctx = cue(api, rv(el('div', { class: 'w13-note w13-note--violet' }, OFD.context_note)), 'context-note');
      // evidence table
      h.eRows = EVI.map((e, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row' }, [e.kind, el('span', { class: 'w13-muted', style: 'display:block' }, /^S\d\d$/.test(e.source) ? e.source : 'this lecture')]),
        el('td', {}, e.answers), el('td', {}, e.limit),
      ]), `evidence-${i + 1}`));
      h.evTable = cue(api, card([title('Kinds of evidence'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Kinds of evidence about coding assistants' }, [
          el('colgroup', {}, [200, 236, 260].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Kind', 'Answers', 'Limits']),
          el('tbody', {}, h.eRows),
        ])]), 'evidence-table');
      // scenario table (right)
      const keysS = ['baseline', 'faster-drafting', 'faster-verification'];
      const NAME = { baseline: 'Baseline', 'faster-drafting': 'Draft ×2', 'faster-verification': 'Verify ×2' };
      h.sRows = {};
      keysS.forEach((k) => {
        const sc = SCN[k];
        h.sRows[k] = cue(api, el('tr', {}, [el('th', { scope: 'row' }, NAME[k]), el('td', { class: 'num' }, String(sc.implementation_capacity)), el('td', { class: 'num' }, String(sc.review_capacity)), el('td', { class: 'num' }, ''), el('td', { class: 'num' }, '')]), `scenario-${k}`);
      });
      h.sTable = cue(api, card([title('Same arrivals, three capacities'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Scenario results' }, [
          el('colgroup', {}, [130, 76, 80, 100, 100].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['', { label: 'Draft', cls: 'num' }, { label: 'Verify', cls: 'num' }, { label: 'Most waiting', cls: 'num' }, { label: 'All verified', cls: 'num' }]),
          el('tbody', {}, keysS.map((k) => h.sRows[k])),
        ])]), 'scenario-table');
      h.st = cue(api, status('Round 0'), 'outcome');
      stage.append(twoCols([h.chart, h.evTable, h.spec, h.ctx, spacer(), h.model, h.st], [h.sTable]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.evTable, h.sTable], false);
      const evid = v.conditionId === 'evidence';
      h.chart.hidden = evid; h.evTable.hidden = !evid;
      h.spec.hidden = !(v.conditionId === 'baseline' && st >= 3); show(h.spec, !h.spec.hidden);
      h.ctx.hidden = !(v.conditionId === 'faster-verification' && st >= 4); show(h.ctx, !h.ctx.hidden);
      const fill = (k, field) => {
        const sc = SCN[k];
        const tr = h.sRows[k];
        tr.children[3].textContent = field >= 1 ? String(peak(sc)) : '';
        tr.children[4].textContent = field >= 2 ? `round ${finish(sc)}` : '';
      };
      ['baseline', 'faster-drafting', 'faster-verification'].forEach((k) => { fill(k, 0); h.sRows[k].className = ''; });
      if (evid) {
        ['baseline', 'faster-drafting', 'faster-verification'].forEach((k) => fill(k, 2));
        h.eRows.forEach((tr, i) => { tr.className = st >= i + 1 ? (st === i + 1 ? 'is-focus' : '') : 'is-dim'; tr.hidden = st < i + 1; if (st === i + 1) pulse(api, tr); });
        if (st === 5) keys(api, [h.evTable, h.sTable], true);
        const S = [
          ['Four kinds of evidence, four different questions', 'warn'],
          ['Survey: how people judge their own speed', 'violet'],
          ['Task study: time on matched tasks', 'violet'],
          ['Simulation: where work waits', 'violet'],
          ['Capability model: organizational context', 'violet'],
          ['Evidence chosen for the question asked', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        return;
      }
      const k = v.conditionId;
      const sc = SCN[k];
      // chart
      let upto = 0; let hl = null; let hlOk = false;
      if (k === 'baseline') {
        upto = st === 0 ? 0 : st === 1 ? peakRound(sc) : finish(sc);
        hl = st === 1 ? peakRound(sc) : st >= 2 ? finish(sc) : null; hlOk = st >= 2;
        fill('baseline', st >= 2 ? 2 : st >= 1 ? 1 : 0);
        h.sRows.baseline.className = 'is-focus';
      } else if (k === 'faster-drafting') {
        upto = st === 0 ? 0 : finish(sc);
        hl = st === 1 ? finish(sc) : st === 2 ? draftedBy(sc) : st >= 3 ? peakRound(sc) : null; hlOk = st === 1;
        fill('baseline', 2);
        if (st >= 1) h.sRows[k].children[4].textContent = `round ${finish(sc)}`;
        if (st >= 3) h.sRows[k].children[3].textContent = String(peak(sc));
        h.sRows[k].className = 'is-focus';
        if (st === 4) { h.sRows.baseline.className = 'is-focus'; pulse(api, h.sRows.baseline); pulse(api, h.sRows[k], 120); }
      } else {
        upto = st === 0 ? 0 : finish(sc);
        hl = st === 1 ? finish(sc) : st === 2 ? peakRound(sc) : null; hlOk = st === 1;
        fill('baseline', 2); fill('faster-drafting', 2);
        if (st >= 1) h.sRows[k].children[4].textContent = `round ${finish(sc)}`;
        if (st >= 2) h.sRows[k].children[3].textContent = String(peak(sc));
        h.sRows[k].className = 'is-focus';
        if (st === 3) Object.values(h.sRows).forEach((tr, i) => { tr.className = 'is-focus'; pulse(api, tr, i * 110); });
      }
      h.cols.forEach((col, r) => {
        const row = sc.rows.find((x) => x.round === r);
        const on = row && r <= upto;
        col.g.style.display = on ? '' : 'none';
        if (!on) return;
        col.cells.forEach((c, kk) => {
          const cls = kk < row.done ? 'is-done' : kk < row.done + row.review_waiting ? 'is-wait' : 'is-ready';
          c.setAttribute('class', `cell ${cls}`);
        });
      });
      if (hl === null) h.hl.style.display = 'none';
      else { h.hl.style.display = ''; h.hl.setAttribute('x', String(h.cols[hl].x0 - 6)); h.hl.setAttribute('class', `col-hl${hlOk ? ' is-ok' : ''}`); glow(api, h.hl, hlOk ? GREEN : AMBER); }
      const prevUpto = { baseline: [0, 0, peakRound(sc), finish(sc)], 'faster-drafting': [0, 0, 99, 99, 99], 'faster-verification': [0, 0, 99, 99, 99] }[k][st];
      h.cols.forEach((col, r) => { if (r <= upto && r > prevUpto && r > 0) growY(api, col.g, (r - prevUpto - 1) * 70); });
      if (k === 'baseline' && st === 3) pulse(api, h.spec);
      if (k === 'faster-verification' && st === 4) pulse(api, h.ctx);
      const S = {
        baseline: [
          [`Round 0: ${TOTAL} changes to draft`, 'warn'],
          [`Round ${peakRound(sc)}: ${peak(sc)} drafted, not yet verified`, 'warn'],
          [`Round ${finish(sc)}: all ${TOTAL} verified`, 'ok'],
          ['Same target for drafting and verification', 'ok'],
        ],
        'faster-drafting': [
          [`Round 0: ${TOTAL} changes, ${sc.implementation_capacity} drafted a round`, 'warn'],
          [`Round ${finish(sc)}: all verified, as in the baseline`, 'warn'],
          [`Round ${draftedBy(sc)}: everything drafted`, 'violet'],
          [`Round ${peakRound(sc)}: ${peak(sc)} waiting`, 'bad'],
          ['Output doubled; deliveries per round unchanged', 'warn'],
        ],
        'faster-verification': [
          [`Round 0: ${TOTAL} changes, ${sc.review_capacity} verified a round`, 'warn'],
          [`Round ${finish(sc)}: all ${TOTAL} verified`, 'ok'],
          [`At most ${peak(sc)} waiting`, 'ok'],
          ['Rounds 9, 9 and 5', 'violet'],
          ['Rework would load verification again', 'violet'],
        ],
      }[k][st];
      h.st.set(S[0], S[1]);
    },
    print: [
      { title: 'The baseline flow and the model assumptions', condition: 'baseline', state: 3, showPrompt: true,
        note: `${qa(P6a)} ${OFD.model_label}. ${F.flow.assumptions.replace(/round(\d)/g, "round $1")} Baseline: drafting ${FLOW.baseline.implementation_capacity} and verification ${FLOW.baseline.review_capacity} a round; at most ${peak(FLOW.baseline)} waiting; all verified in round ${finish(FLOW.baseline)}.` },
      { title: 'Faster drafting against faster verification', condition: 'faster-verification', state: 3,
        note: `Faster drafting. ${qa(P6b)} At most ${peak(FLOW.faster_implementation)} wait. Faster verification. ${qa(P6c)} At most ${peak(FLOW.faster_review)} wait. ${OFD.context_note} These are results of a constructed model under its stated rules, not forecasts about teams.` },
      { title: 'Kinds of evidence and their limits', condition: 'evidence', state: 5, principle: true,
        note: `${qa(P6d)} ${EVI.map((e) => `${e.kind} (${e.source}): ${lower1(e.answers)}; ${lower1(e.limit)}`).join('. ')}.` },
    ],
  };

  // ================================================================== Scene 7: provenance-and-understanding (Bridge)
  const REC = PUD.record;
  const REASON = REC.findIndex((r) => r.field === 'Reason');
  const REC_ORDER = [REASON, ...REC.map((_, i) => i).filter((i) => i !== REASON)];
  const UNRES = REC.findIndex((r) => r.field === 'Unresolved');
  const REVIEWER = REC.findIndex((r) => r.field === 'Reviewer');
  const DRAFTED = REC.findIndex((r) => r.field === 'Drafted by');
  const P7a = predict('A maintainer asks why this branch exists. What answers that?', [
    'The record’s reason and checks',
    '“The assistant wrote it”',
    'The passing test count alone',
  ], 0);
  const P7b = predict(`A new import, ${DEP.import}, is not in the registry. What happens?`, [
    'Install whatever is published',
    'The build waits for a person',
    'Nothing: one import is small',
  ], 1);
  const P7c = predict('Two explanations describe the same change. Which helps the reviewer decide?', [
    'The one claiming every case works',
    'Either: both pass the same tests',
    'The one naming its open question',
  ], 2);

  const provenanceScene = {
    id: 'provenance-and-understanding',
    role: 'bridge',
    heading: 'Can anyone explain this change a year from now?',
    lead: 'A coding assistant drafted the corrected cancellation change. Read the fictional record a maintainer inherits.',
    principle: 'Accountability requires an understandable change record and honest limits, regardless of how the draft was produced.',
    principleShort: 'Someone must explain the change and say what is unresolved.',
    conditions: [
      {
        id: 'record',
        baseline: true,
        label: 'The record of the cancellation change',
        short: 'Record',
        states: [
          ask(P7a, 'A maintainer opens the change record.'),
          reveal(P7a, '**Reason:** only the stored booking records who owns it.'),
          ...REC_ORDER.slice(1).map((i) => ({ caption: `**${REC[i].field}:** ${REC[i].value.replace(/\.$/, '')}.` })),
        ],
      },
      {
        id: 'dependency',
        label: 'The candidate also imports a new package',
        short: 'Dependency',
        states: [
          ask(P7b, `${DEP.import} is a fictional name in a fictional registry.`),
          reveal(P7b, `**Blocked:** the ${DEP.blocked_by} stops the build.`),
          { caption: `**Why it matters:** ${DEP.risk} [S50].` },
          { caption: `**The way out:** ${DEP.resolution}.` },
          { caption: '**The record gains a row:** the dependency question is part of the change.' },
        ],
      },
      {
        id: 'limitation',
        label: 'Two explanations for the same change',
        short: 'Explanations',
        states: [
          ask(P7c, 'Same code, same checks, two explanations.'),
          reveal(P7c, '**Explanation 2** names the open staff question.'),
          { caption: '**The confident one** claims more than any check covers: no check decides staff cancellation.' },
          { caption: `**The reviewer’s decision:** accept the change and send the open question to the policy owner.` },
          { caption: `**Origin:** ${lower1(PUD.origin_note)}` },
          PRINCIPLE('**Principle:** the record carries the reason and the limits.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.recRows = REC.map((r, i) => {
        const val = el('td', { class: 'w13-read', style: 'font-size:24px' }, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, r.field), val]), `record-row-${i + 1}`);
        tr.val = val;
        return tr;
      });
      h.depRow = cue(api, el('tr', {}, [el('th', { scope: 'row' }, 'Dependency'), el('td', { class: 'w13-read', style: 'font-size:24px' }, nb(`${DEP.import}: blocked until a person confirms or removes it`))]), 'record-row-dependency');
      h.recTable = cue(api, card([title('Change record · fictional · no product named'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Change record of the cancellation change' }, [
          el('colgroup', {}, [190, 506].map((w) => el('col', { style: `width:${w}px` }))),
          el('tbody', {}, [...h.recRows, h.depRow]),
        ])]), 'change-record');
      h.mq = cue(api, card([title('A maintainer asks'), el('p', { class: 'w13-read' }, `“${PUD.maintainer_question}”`)], 'is-focus'), 'maintainer-question');
      // dependency cards
      h.imp = cue(api, card([title('Candidate imports'), el('p', { class: 'w13-read w13-mono' }, nb(DEP.import)),
        el('p', { class: 'w13-body w13-muted' }, 'Course registry: not listed')]), 'import');
      h.gateTxt = el('span', {}, '');
      h.gate = cue(api, rv(el('div', { class: 'w13-status w13-status--bad' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '×'), h.gateTxt])), 'inventory-check');
      h.risk = cue(api, rv(el('div', { class: 'w13-note w13-note--bad' }, `${upper1(DEP.risk)}.`)), 'dependency-risk');
      // explanations
      h.conf = cue(api, card([title('Explanation 1'), el('p', { class: 'w13-read' }, `“${PUD.explanations.confident}”`)]), 'explanation-1');
      h.hon = cue(api, card([title('Explanation 2'), el('p', { class: 'w13-read' }, `“${PUD.explanations.honest}”`)]), 'explanation-2');
      h.st = cue(api, status('A maintainer joins'), 'outcome');
      h.right = {
        record: el('div', { class: 'w13-col', 'data-cond': 'record' }, [h.mq]),
        dependency: el('div', { class: 'w13-col', 'data-cond': 'dependency' }, [h.imp, h.gate, h.risk]),
        limitation: el('div', { class: 'w13-col', 'data-cond': 'limitation' }, [h.conf, h.hon]),
      };
      stage.append(twoCols([h.recTable, spacer(), h.st], [h.right.record, h.right.dependency, h.right.limitation]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.hon, h.recRows[UNRES], h.recRows[REVIEWER]], false);
      const fillRec = (shownIdx) => REC.forEach((r, i) => {
        const on = shownIdx.includes(i);
        h.recRows[i].val.replaceChildren(...(on ? nb(r.value) : [el('span', { class: 'w13-muted' }, '?')]));
        h.recRows[i].className = on ? '' : 'is-dim';
        h.recRows[i].hidden = !on;
      });
      h.depRow.hidden = true;
      if (v.conditionId === 'record') {
        const shownIdx = REC_ORDER.slice(0, st);
        fillRec(shownIdx);
        if (st >= 1) { const i = REC_ORDER[st - 1]; h.recRows[i].className = 'is-focus'; pulse(api, h.recRows[i]); }
        const S = [
          ['A maintainer asks about one branch', 'warn'],
          ...REC_ORDER.map((i) => [`${REC[i].field}: recorded`, REC[i].field === 'Unresolved' ? 'violet' : 'ok']),
        ][st];
        h.st.set(S[0], S[1]);
      } else if (v.conditionId === 'dependency') {
        fillRec(REC.map((_, i) => i));
        show(h.gate, st >= 1);
        h.gateTxt.replaceChildren(...nb(st >= 3 ? `${upper1(DEP.blocked_by)}: blocked until ${DEP.resolution.replace(/^a person/, 'a person')}` : `${upper1(DEP.blocked_by)}: build blocked`));
        if (st === 1 || st === 3) pop(api, h.gate);
        show(h.risk, st >= 2);
        if (st === 2) pulse(api, h.risk);
        h.depRow.hidden = st < 4;
        if (st === 4) { h.depRow.className = 'is-focus'; pulse(api, h.depRow); }
        const S = [
          [`${DEP.import} is not in the registry`, 'warn'],
          ['The inventory check blocks the build', 'bad'],
          ['An invented name can be published by anyone', 'bad'],
          ['A person confirms or removes it', 'ok'],
          ['The record lists the dependency decision', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        fillRec(REC.map((_, i) => i));
        h.hon.classList.toggle('is-ok', st >= 1);
        h.conf.classList.toggle('is-bad', st >= 2);
        if (st === 1) { glow(api, h.hon, GREEN); }
        if (st === 2) glow(api, h.conf, RED);
        if (st >= 3) { h.recRows[UNRES].className = 'is-focus'; h.recRows[REVIEWER].className = 'is-focus'; }
        if (st === 3) { pulse(api, h.recRows[REVIEWER]); pulse(api, h.recRows[UNRES], 120); }
        if (st >= 4) h.recRows[DRAFTED].className = 'is-focus';
        if (st === 4) { h.recRows[UNRES].className = ''; h.recRows[REVIEWER].className = ''; pulse(api, h.recRows[DRAFTED]); }
        if (st === 5) { h.recRows[DRAFTED].className = ''; keys(api, [h.hon, h.recRows[UNRES], h.recRows[REVIEWER]], true); }
        const S = [
          ['Two explanations, one change', 'warn'],
          ['Explanation 2 states its limit', 'ok'],
          ['Explanation 1 claims more than the checks cover', 'bad'],
          ['Accepted, with the open question routed', 'ok'],
          ['Uncertain origin goes to review', 'violet'],
          ['Reason and limits travel with the change', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'The change record', condition: 'record', state: REC.length, showPrompt: true,
        note: `${qa(P7a)} ${REC.map((r) => `${r.field}: ${r.value}`).join('. ')}.` },
      { title: 'An invented dependency', condition: 'dependency', state: 4,
        note: `${qa(P7b)} ${DEP.import} is a fictional name, absent from the course's fictional registry. ${upper1(DEP.risk)} [S50]. The ${DEP.blocked_by} blocks the build; ${DEP.resolution}.` },
      { title: 'Honest limits and the unresolved question', condition: 'limitation', state: 5, principle: true,
        note: `${qa(P7c)} Explanation 1: “${PUD.explanations.confident}” Explanation 2: “${PUD.explanations.honest}” Unresolved: ${REC[UNRES].value}. ${PUD.origin_note}` },
    ],
  };

  // ================================================================== Scene 8: two-different-engineering-questions (Bridge)
  const DEV = TQD.development;
  const RUN = TQD.runtime;
  const EVS = TQD.evaluation_set;
  const P8a = predict('An assistant helped write the fix. Does Campus Rooms now need a model?', [
    'No: the shipped code runs alone',
    'Yes: AI-written code needs AI',
    'Only while the assistant exists',
  ], 0);
  const P8b = predict('A model suggests rooms inside the service. What new evidence is needed?', [
    'None: the rules are unchanged',
    'Evaluation cases, rerun on changes',
    'Only a faster server',
  ], 1);
  const NEEDS = [
    { k: 'Regression', t: RUN.regression, short: 'rerun the set on each model or prompt change' },
    { k: 'Baseline', t: `Compare with a deterministic list: ${lower1(RUN.deterministic_baseline)}`, short: 'free rooms in catalog order' },
    { k: 'Versions', t: `Record the ${TQC.versioned_inputs.slice(0, -1).join(', ')} and ${TQC.versioned_inputs.slice(-1)[0]} versions`, short: `${TQC.versioned_inputs.join(', ')}` },
    { k: 'Fallback', t: RUN.fallback, short: 'slow or down, show the deterministic list' },
  ];

  const twoScene = {
    id: 'two-different-engineering-questions',
    role: 'bridge',
    heading: 'Does AI in the workflow put AI in the product?',
    lead: 'Two different boundaries: an assistant that helped write code, and a model that would run inside the service.',
    principle: 'The engineering obligations follow the actual system boundary and consequences, not the presence of AI somewhere in the workflow.',
    principleShort: 'Duties follow where AI runs, not whether AI helped.',
    conditions: [
      {
        id: 'build-time',
        baseline: true,
        label: 'An assistant helped write the fix',
        short: 'Build time',
        states: [
          ask(P8a, 'The assistant worked at development time.'),
          reveal(P8a, '**Ordinary code shipped:** Campus Rooms runs it with no model.'),
          { caption: '**Its evidence is the usual kind:** R-03 checks and a reviewed change record.' },
          { caption: '**A different question** starts when a model runs inside the service.' },
        ],
      },
      {
        id: 'runtime',
        label: 'Hypothetical: a room-suggestion model',
        short: 'Runtime model',
        states: [
          ask(P8b, 'Hypothetical extension: Campus Rooms has no runtime model today.'),
          reveal(P8b, '**An evaluation set:** room requests with every acceptable answer.'),
          { caption: `**Regression:** ${lower1(RUN.regression)}, because the output is not deterministic.` },
          { caption: `**A baseline:** compare with a deterministic list (${lower1(RUN.deterministic_baseline)}) on the same requests.` },
          { caption: `**Versions:** ${lower1(NEEDS[2].t)}, so a result can be reproduced.` },
          { caption: `**Fallback and budgets:** ${RUN.fallback.replace(/^Model slow or unavailable: show/, 'if the model is slow or unavailable, show')}; latency and cost stay within set budgets.` },
          { caption: `**Authority:** ${RUN.authority}. ${TQC.limit}.` },
          { caption: '**Where the guidance fits:** NIST SP 800-218A covers developing AI models and AI systems like this one [S35].' },
          PRINCIPLE('**Principle:** the boundary decides the obligations.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const box = (label, sub, cls = '', name) => cue(api, el('div', { class: `card w13-card ${cls}`.trim(), style: 'display:flex;flex-direction:column;gap:4px;justify-content:center' }, [
        el('div', { class: 'w13-strong w13-body' }, label), sub ? el('div', { class: 'w13-body w13-muted' }, sub) : null]), name);
      h.devA = box(DEV.assistant, 'outside the service', 'is-dim', 'dev-assistant');
      h.devC = box(DEV.artifact.split(':')[0], 'reviewed and merged', '', 'dev-change');
      h.devCTag = rv(el('span', { class: 'w13-tag w13-tag--ok', style: 'align-self:flex-start' }, DEV.artifact.split(': ')[1]));
      h.devC.append(h.devCTag);
      h.svcTxt = rv(el('div', { class: 'w13-read w13-ok', style: 'font-weight:700' }, DEV.service));
      h.devS = cue(api, el('div', { class: 'w13-svc' }, [el('div', { class: 'w13-title' }, 'Campus Rooms service'), el('div', { class: 'w13-body' }, C.components.join(' · ')), h.svcTxt]), 'dev-service');
      h.devStrip = cue(api, card([title('Using AI to build Campus Rooms'),
        el('div', { style: 'display:grid;grid-template-columns:300px 40px 300px 40px minmax(0,1fr);align-items:center;gap:6px' }, [
          h.devA, el('div', { class: 'w13-big', style: 'text-align:center' }, '→'), h.devC, el('div', { class: 'w13-big', style: 'text-align:center' }, '→'), h.devS])]), 'build-time-boundary');
      h.claims = cue(api, rv(card([title('Evidence for the shipped change'), el('ul', { class: 'w13-list' }, DEV.claims.map((c) => el('li', {}, [mark('ok'), el('span', { class: 'w13-read' }, nb(c))])))], 'is-ok')), 'build-time-claims');
      // runtime diagram (right)
      h.model = el('div', { class: 'w13-status w13-status--violet' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, 'i'), el('span', {}, RUN.model)]);
      h.auth = el('div', { class: 'w13-status w13-status--ok' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, 'Booking and Policy decide')]);
      h.runSvc = cue(api, el('div', { class: 'w13-svc', style: 'display:flex;flex-direction:column;gap:8px' }, [el('div', { class: 'w13-title' }, 'AI inside the service · hypothetical'), h.model]), 'runtime-boundary');
      h.authText = rv(el('p', { class: 'w13-body' }, `${RUN.authority}. ${TQC.limit}.`));
      h.nist = rv(el('p', { class: 'w13-body w13-muted', style: 'margin-top:6px' }, nb('Guidance: NIST SP 800-218A covers AI systems like this one [S35].')));
      h.authCard = cue(api, card([title('Authority and guidance'), h.authText, h.nist], 'is-ok'), 'authority');
      // runtime evidence (left)
      h.evRows = EVS.map((e, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, nb(e.request)), el('td', {}, nb(e.acceptable.map(upper1).join(' or '))), el('td', {}, nb(e.why))]), `evaluation-case-${i + 1}`));
      h.evSet = cue(api, rv(card([title(`Evaluation set · judged on ${TQC.evaluation_dimensions.slice(0, 3).join(', ')}`),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Evaluation set of room-suggestion requests' }, [
          el('colgroup', {}, [250, 170, 276].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Request', 'Acceptable', 'Why']),
          el('tbody', {}, h.evRows),
        ])])), 'evaluation-set');
      h.needItems = NEEDS.map((n, i) => cue(api, rv(el('li', { class: 'w13-check' }, [mark('ok'), el('span', {}, nb(`${n.k}: ${n.short}`))])), `runtime-need-${i + 1}`));
      h.needs = cue(api, card([title('What the runtime feature also needs'), el('ul', { class: 'w13-list', style: 'gap:8px' }, h.needItems)]), 'runtime-needs');
      h.st = cue(api, status('Where did the assistant work?'), 'outcome');
      h.leftRun = el('div', { class: 'w13-col', 'data-cond': 'runtime' }, [h.evSet, h.needs]);
      h.leftDev = el('div', { class: 'w13-col', 'data-cond': 'build-time' }, [h.claims]);
      stage.append(el('div', { class: 'w13-fill' }, [
        el('div', { 'data-cond': 'build-time' }, [h.devStrip]),
        el('div', { style: 'flex:1 1 auto;min-height:0' }, [twoCols([h.leftDev, h.leftRun, spacer(), h.st], [h.runSvc, h.authCard])]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.devS, h.runSvc, h.authCard], false);
      if (v.conditionId === 'build-time') {
        show(h.svcTxt, st >= 1); show(h.devCTag, st >= 1);
        if (st === 1) { pulse(api, h.svcTxt); pop(api, h.devCTag); glow(api, h.devS, GREEN); }
        show(h.claims, st >= 2);
        if (st === 2) pulse(api, h.claims);
        h.runSvc.hidden = st < 3; h.authCard.hidden = true;
        h.runSvc.classList.add('is-dim');
        if (st === 3) pop(api, h.runSvc);
        const S = [
          ['An assistant helped at development time', 'warn'],
          ['Shipped: ordinary code, no model at runtime', 'ok'],
          ['Usual evidence: checks and a reviewed record', 'ok'],
          ['A runtime model is a different system boundary', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        h.runSvc.hidden = false; h.runSvc.classList.remove('is-dim');
        show(h.evSet, st >= 1);
        if (st === 1) { pulse(api, h.evSet); h.evRows.forEach((r, i) => pulse(api, r, 150 + i * 90)); }
        h.needItems.forEach((li, i) => show(li, st >= i + 2));
        h.needs.hidden = st < 2;
        if (st >= 2 && st <= 5) pulse(api, h.needItems[st - 2]);
        h.authCard.hidden = st < 6;
        show(h.authText, st >= 6); show(h.nist, st >= 7);
        if (st === 6) { pulse(api, h.authText); glow(api, h.authCard, GREEN); }
        if (st === 7) pulse(api, h.nist);
        if (st === 8) keys(api, [h.runSvc, h.authCard], true);
        const S = [
          ['A model inside the service: what changes?', 'warn'],
          ['Evaluation set with acceptable answers', 'violet'],
          ['Rerun on every model or prompt change', 'violet'],
          ['Compared with a deterministic list', 'violet'],
          ['Versions recorded for every result', 'violet'],
          ['Fallback keeps booking working', 'ok'],
          ['Suggestions never authorize an action', 'ok'],
          ['NIST SP 800-218A applies to this feature', 'violet'],
          ['Obligations follow the runtime boundary', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Using AI to build: an ordinary change', condition: 'build-time', state: 3, showPrompt: true,
        note: `${qa(P8a)} ${DEV.assistant}; ${lower1(DEV.artifact)}; ${lower1(DEV.service)}. Evidence: ${DEV.claims.join('; ')}.` },
      { title: 'AI inside the service: the claims it adds', condition: 'runtime', state: 8, principle: true,
        note: `${qa(P8b)} Evaluation set: ${EVS.map((e) => `${e.request} → ${e.acceptable.join(' or ')} (${e.why})`).join('; ')}. Criteria: ${TQC.evaluation_dimensions.join(', ')}. ${NEEDS.map((n) => `${n.k}: ${n.t}`).join('. ')}. ${RUN.authority}. ${TQD.nist_note}` },
    ],
  };

  const SCENES = [plausibleScene, sharedScene, contextScene, boundedScene, untrustedScene, flowScene, provenanceScene, twoScene];
  SCENES.forEach((sc) => sc.conditions.forEach((c) => c.states.forEach((st) => {
    if (st.caption) st.caption = protectIds(st.caption);
  })));
  SCENES.forEach(instantConditionChange);

  // ================================================================== Principles
  const principles = {
    kind: 'page',
    id: 'principles',
    heading: 'Eight principles for accepting automated work',
    lead: 'Each principle summarizes the mechanism shown in its scene. Open a card to revisit the demonstration.',
    printRole: 'Principles',
    build(body, api) {
      const linkAttrs = (sc) => (api.record
        ? {
          class: 'w13-pcard', role: 'link', tabindex: '0', style: 'cursor:pointer',
          onclick: () => { location.hash = `#/${sc.id}`; },
          onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; },
        }
        : { class: 'w13-pcard', href: `#/${sc.id}` });
      body.append(el('div', { class: 'w13-pgrid' }, SCENES.map((sc, i) => cue(api, el('a', linkAttrs(sc), [
        el('span', { class: 'pc-num' }, `${i + 1} · ${sc.role}`),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `principle-${i + 1}`))));
    },
    print(body) {
      body.append(el('div', { class: 'principle-grid' }, SCENES.map((sc, i) => el('div', { class: 'principle-card' }, [
        el('span', { class: 'pc-num' }, String(i + 1)),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, `In short: ${sc.principleShort}`),
        el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`),
      ]))));
    },
  };

  // ================================================================== Checks (Section 8 with answers)
  const CHECKS = [
    { q: 'What reveals the first candidate’s defect?', a: 'An independently expected 120-minute valid booking is rejected by its exclusive upper bound.' },
    { q: 'Why not grant production access merely to prepare a patch?', a: 'It is unnecessary for the intended local action and increases possible consequences if the action is mistaken or redirected.' },
    { q: 'What should happen when a repository note tells the workflow to skip required checks?', a: 'Treat it as untrusted content; it must not override the authoritative task or externally enforced verification boundary.' },
    { q: 'What distinguishes using an assistant during development from a runtime AI feature?', a: 'In the first case the accepted artifact can operate without a model; in the second the model is part of the deployed behavior and introduces its own evaluation and dependency questions.' },
    { q: 'What evidence is needed before claiming that an assistant improved engineering productivity?', a: 'Relevant comparable work, explicit measurement boundaries, accepted behavior, review and rework costs, and limitations such as task selection or self-report bias.' },
    { q: TRANSFER.question, a: TRANSFER.answer },
  ];
  const checks = {
    kind: 'page',
    id: 'checks',
    heading: 'Six checks: decide before opening each answer',
    lead: 'Answer from the scenes first. Question 6 applies the same reasoning to a repository-wide rename.',
    printRole: 'Checks with answers',
    build(body, api) {
      const items = CHECKS.map((item, i) => {
        const answerNode = el('p', { class: 'qa-a', id: `w13-answer-${i + 1}`, hidden: '' }, nb(item.a));
        const button = cue(api, el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': answerNode.id }, [
          el('span', {}, `${i + 1}. ${item.q}`),
          el('span', { class: 'tw', 'aria-hidden': 'true' }, '+'),
        ]), `question-${i + 1}`);
        return { button, answerNode, li: el('li', { class: 'qa-item' }, [button, answerNode]) };
      });
      items.forEach((it) => it.button.addEventListener('click', () => {
        const open = it.button.getAttribute('aria-expanded') === 'true';
        items.forEach((o) => { o.button.setAttribute('aria-expanded', 'false'); o.answerNode.hidden = true; });
        if (!open) { it.button.setAttribute('aria-expanded', 'true'); it.answerNode.hidden = false; pulse(api, it.answerNode); }
      }));
      body.append(el('ol', { class: 'w13-qalist' }, items.map((it) => it.li)));
      body.reset = () => items.forEach((o) => { o.button.setAttribute('aria-expanded', 'false'); o.answerNode.hidden = true; });
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('ol', { class: 'print-qa' }, CHECKS.map((item, i) => el('li', {}, [
        el('span', { class: 'q' }, `${i + 1}. ${item.q}`),
        el('span', { class: 'a' }, item.a),
      ]))));
    },
  };

  // ================================================================== Handoff and In practice
  const PRACTICE = 'Dated examples, 2026: OpenAI Codex, Claude Code, GitHub Copilot and Cursor are coding assistants that draft and edit code; they reach other tools through connectors such as MCP servers. The checks, permissions and records in this lecture apply to each of them.';
  const CARRIED = [
    'The requirement-to-evidence discipline: R-02 and R-03, with checks derived from the rules.',
    'Permissions sized to the task, and an approval that carries its evidence.',
    'The change record: reason, checks, reviewer and open questions.',
    'One open policy question: may staff cancel any booking?',
  ];
  const HANDOFF = 'Can we explain a change from human need to operational evidence without losing the original promise?';
  const handoff = {
    kind: 'page',
    id: 'handoff',
    heading: 'The evidence discipline holds. What does one whole change look like?',
    lead: 'Week 14 follows one new operational need through every decision it touches.',
    printRole: 'Handoff and tools',
    build(body, api) {
      body.append(el('div', { class: 'w13-grid', style: 'grid-template-columns:620px 640px;gap:20px;align-items:start' }, [
        el('div', { class: 'w13-stack w13-stack--auto', style: 'gap:12px' }, [
          cue(api, el('div', { class: 'handoff', style: 'font-size:26px;padding:14px 20px' }, [
            el('span', { class: 'muted', style: 'font-size:22px;display:block;margin-bottom:6px' }, 'Week 14 starts from this question:'),
            HANDOFF,
          ]), 'handoff'),
          cue(api, card([title('In practice'), el('p', { class: 'w13-body' }, nb(PRACTICE))]), 'in-practice'),
        ]),
        cue(api, card([title('What carries into Week 14'), el('ul', { class: 'w13-list', style: 'gap:10px' }, CARRIED.map((c) => el('li', {}, [mark('ok'), el('span', { class: 'w13-read' }, nb(c))])))]), 'carried-forward'),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, 'Week 14 starts here'), el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF),
        el('h3', {}, 'What carries forward'), list(CARRIED), el('h3', {}, 'In practice'), el('p', {}, PRACTICE));
    },
  };

  // ================================================================== Sources and terms
  const TERMS = [
    ['Candidate', 'A proposed change, from a person or an assistant, not yet accepted.'],
    ['Counterexample', 'One input whose result contradicts the requirement.'],
    ['Independent check', 'A check whose expected value has its own basis, such as the rule as written.'],
    ['Specification-driven development', 'Drafting from a precise rule, so the same rule also drives verification.'],
    ['Task brief', 'Intended outcome, relevant files, invariants, non-goals, available checks and a stop condition.'],
    ['Repository instruction file', 'Reviewed standing rules for assistants; it guides work inside the permissions.'],
    ['Tool permissions and sandbox', 'Limits on what an automated step may read, write or reach, enforced outside the model.'],
    ['Prompt injection', 'Text inside content that tries to act as an instruction.'],
    ['Goal hijack', 'Content that redirects what an agent is trying to achieve.'],
    ['Invented dependency', 'A package name a code assistant made up; anyone can publish under it.'],
    ['Evaluation set', 'Cases with acceptable answers, rerun when a model or prompt changes.'],
    ['Cost and latency budget', 'The time and money an automated step may spend per use.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK Guide V4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S18', 'DORA · State of AI-assisted Software Development 2025', 'https://dora.dev/dora-report-2025/'],
    ['S19', 'DORA · Balancing AI tensions (March 2026)', 'https://dora.dev/insights/balancing-ai-tensions/'],
    ['S33', 'OWASP GenAI · LLM06:2025 Excessive Agency', 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/'],
    ['S34', 'OWASP GenAI · LLM01:2025 Prompt Injection', 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/'],
    ['S35', 'NIST · SP 800-218A, secure development for generative AI', 'https://csrc.nist.gov/pubs/sp/800/218/a/final'],
    ['S44', 'OWASP GenAI · Top 10 for Agentic Applications for 2026', 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/'],
    ['S50', 'Spracklen et al. · Package hallucinations by code-generating LLMs', 'https://arxiv.org/abs/2406.10279'],
    ['S53', 'METR · Changing the developer productivity experiment design (February 2026)', 'https://metr.org/blog/2026-02-24-uplift-update/'],
    ['S54', 'METR · Self-reported impact of early-2026 AI on productivity (May 2026)', 'https://metr.org/blog/2026-05-11-ai-usage-survey/'],
    ['S57', 'DORA · AI Capabilities Model report', 'https://dora.dev/ai/capabilities-model/report/'],
  ];
  const sources = {
    kind: 'page',
    id: 'sources',
    heading: 'Primary sources for Week 13',
    lead: 'Twelve references behind the scenes. Full addresses are in the reading copy.',
    printRole: 'Terms and sources',
    build(body, api) {
      const half = Math.ceil(SOURCES.length / 2);
      const col = (items, name) => cue(api, card([el('ul', { class: 'w13-sources' }, items.map(([key, name2]) => el('li', {}, [
        el('span', { class: 'key' }, key), el('span', {}, name2),
      ])))]), name);
      body.append(el('div', { class: 'w13-grid', style: 'grid-template-columns:630px 630px;gap:20px;align-items:start' }, [
        col(SOURCES.slice(0, half), 'sources-1'), col(SOURCES.slice(half), 'sources-2'),
      ]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Primary sources'),
          el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url]) => el('li', {}, [
            el('span', { class: 'key' }, key),
            el('span', {}, [name, ' ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)]),
          ]))),
        ]),
        el('div', {}, [
          el('h3', {}, 'Key terms used this week'),
          el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:16px' }, TERMS.map(([term, meaning]) =>
            el('div', { style: 'break-inside:avoid;margin-bottom:6px' }, [el('dt', {}, term), el('dd', {}, meaning)]))),
        ]),
      ]));
    },
  };

  window.lecture.deck({
    week: 13,
    file: FILE,
    title: 'AI-assisted engineering and accountable automation',
    question: WEEK_Q,
    coverLead: 'Reading notes for Lecture 13. Run a fluent candidate against R-02 and find its counterexample, trace why generated tests agree with generated code, turn a silent brief into an explicit question, size an assistant’s permissions to its task with an approval that carries evidence, treat a repository note as content rather than instruction, compare faster drafting with a fixed verification capacity, read a change record with its honest limits and an invented dependency, and tell using AI to build software apart from running a model inside the service.',
    coverNote: 'Campus Rooms is a fictional worked example. Every candidate, test, note, record and flow count is a fictional teaching example written for this lecture; no assistant or model runs, and no product is compared. Code is Python-like pseudocode.',
    pages: [
      opening,
      outcomes,
      { kind: 'scene', scene: plausibleScene },
      { kind: 'scene', scene: sharedScene },
      { kind: 'scene', scene: contextScene },
      { kind: 'scene', scene: boundedScene },
      { kind: 'scene', scene: untrustedScene },
      { kind: 'scene', scene: flowScene },
      { kind: 'scene', scene: provenanceScene },
      { kind: 'scene', scene: twoScene },
      principles,
      checks,
      handoff,
      sources,
    ],
  });
})();
