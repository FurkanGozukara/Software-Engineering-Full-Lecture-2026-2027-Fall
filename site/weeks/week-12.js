/* =====================================================================
   Week 12 · Maintenance, evolution, and sustainable change
   Central question: How can a useful system change without losing the
   behavior people rely on?

   Shared controls, palette, modes and print live in site/shared/.
   Every number, identifier and scenario is read from CAMPUS_ROOMS_FIXTURES.
   Each prediction keeps its decide card on screen in the state that reveals
   its answer, with the correct option marked; each Step reveals one item.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  const { el, s, text, arrow } = window.VC;
  const A = F.anchors;
  const C = F.case;
  const UBC = A['w12/understand-before-changing'];
  const UBCD = UBC.deck;
  const SSC = A['w12/safe-small-change'];
  const SSCD = SSC.deck;
  const EMC = A['w12/expand-migrate-contract'];
  const EMCD = EMC.deck;
  const DEBT = A['w12/technical-debt-with-interest'];
  const PRI = A['w12/prioritize-by-consequence'];
  const PRID = PRI.deck;
  const RET = A['w12/dependency-and-interface-retirement'];
  const RES = F.resources;
  const RESD = A['w12/resource-per-useful-outcome'].deck;
  const EVO = A['w12/evolution-record'];
  const TRANSFER = F.transfer_checks.w12;
  const OPEN = EMCD.opening;

  const FILE = 'week-12.html';
  const WEEK_Q = 'How can a useful system change without losing the behavior people rely on?';
  const ARI = C.users[0];
  const BO = C.users[1];
  const userName = (id) => (C.users.find((u) => u.id === id) || {}).name || id;

  // ------------------------------------------------------------------ helpers
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const title = (str) => el('div', { class: 'w12-title' }, nb(str));
  const card = (children, cls = '') => el('div', { class: `card w12-card ${cls}`.trim() }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((item) => el('li', {}, item)));
  const thead = (cols) => el('thead', {}, el('tr', {}, cols.map((col) => {
    const isObj = typeof col === 'object' && col !== null;
    return el('th', { scope: 'col', class: isObj ? col.cls : '' }, isObj ? col.label : col);
  })));
  const mark = (kind) => el('span', { class: `w12-mark is-${kind}`, 'aria-hidden': 'true' },
    kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'warn' ? '!' : '?');
  const fmtInt = (n) => Number(n).toLocaleString('en-US');
  const fmtPct = (x) => `${Math.round(x * 100)}%`;
  /** First letter upper case; fixture strings here start with plain words, never an identifier. */
  const upper1 = (str) => String(str).charAt(0).toUpperCase() + String(str).slice(1);
  const lower1 = (str) => String(str).charAt(0).toLowerCase() + String(str).slice(1);

  // identifiers stay whole and keep their case
  const ID_SRC = 'R-0[1-6]|U-0[12]|B-0\\d{2}|C[12]0[12]|S\\d{2}|durationMinutes|duration_ok|worth_reminding|form_duration_ok|assistant-instructions\\.md|02:00|11:30|14:00|10:00|11:00';
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) =>
    (i % 2 ? el('span', { class: 'w12-nw' }, part) : document.createTextNode(part)));
  function protectIds(caption) {
    return caption.split(/(\*\*[^*]+\*\*)/).map((part) => {
      if (!part.startsWith('**')) return part.replace(new RegExp(`(${ID_SRC})`, 'g'), '`$1`');
      const pieces = part.slice(2, -2).split(new RegExp(`(${ID_SRC})`));
      return pieces.length === 1 ? part
        : pieces.map((seg, i) => (i % 2 ? `\`${seg}\`` : seg ? `**${seg}**` : '')).join('');
    }).join('');
  }

  function status(str, kind = 'warn') {
    const sym = (k) => (k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'violet' ? 'i' : '?');
    const node = el('div', { class: `w12-status w12-status--${kind}`, role: 'status' }, [
      el('span', { class: 'w12-symbol', 'aria-hidden': 'true' }, sym(kind)),
      el('span', {}, nb(str)),
    ]);
    node.set = (txt, k) => {
      ['ok', 'bad', 'warn', 'violet'].forEach((x) => node.classList.toggle(`w12-status--${x}`, x === k));
      node.children[0].textContent = sym(k);
      node.children[1].replaceChildren(...nb(txt));
    };
    return node;
  }

  const GREEN = '111,220,154';
  const RED = '255,139,123';
  const VIOLET = '199,166,255';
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
  function growX(api, node, delay = 0, duration = 700) {
    if (api.motion && node) {
      api.animate(node, [
        { transform: 'scaleX(0.04)', transformOrigin: 'left center', opacity: 0.5 },
        { transform: 'scaleX(1)', transformOrigin: 'left center', opacity: 1 },
      ], { duration, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }
  /** Move an SVG group to (x, y), gliding from its previous place when motion is on. */
  function glide(api, g, from, to, duration = 780) {
    g.setAttribute('transform', `translate(${to[0]} ${to[1]})`);
    if (api.motion && from && (from[0] !== to[0] || from[1] !== to[1])) {
      api.animate(g, [
        { transform: `translate(${from[0]}px,${from[1]}px)` },
        { transform: `translate(${to[0]}px,${to[1]}px)` },
      ], { duration, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }
  /** Slide an HTML element vertically from an offset (row reordering). */
  function slideY(api, node, dy, duration = 700) {
    if (api.motion && node && dy) {
      api.animate(node, [{ transform: `translateY(${dy}px)` }, { transform: 'translateY(0)' }], { duration, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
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

  /** A prediction: the open state and the reveal state share one question and three options. */
  const predict = (question, options, answer) => ({ prompt: { question, options }, answer });
  const ask = (p, caption) => ({ caption, prompt: p.prompt });
  const reveal = (p, caption, extra = {}) => Object.assign({ caption, prompt: p.prompt, answer: p.answer }, extra);
  const answerText = (p) => `(${String.fromCharCode(65 + p.answer)}) ${p.prompt.options[p.answer]}`;

  const SCENE_NO = {
    'understand-before-changing': 1,
    'safe-small-change': 2,
    'expand-migrate-contract': 3,
    'technical-debt-with-interest': 4,
    'prioritize-by-consequence': 5,
    'dependency-and-interface-retirement': 6,
    'resource-per-useful-outcome': 7,
    'evolution-record': 8,
  };

  // record formatting for the data transition
  const recText = (obj) => Object.entries(obj).map(([k, v]) => `${k}: ${typeof v === 'string' ? `"${v}"` : v}`).join(', ');

  // ================================================================== Page 1: Opening
  const opening = {
    kind: 'page',
    id: 'opening',
    heading: 'Bookings will show start and end. Is that just a rename?',
    lead: `Every Campus Rooms booking stores durationMinutes today. The change request looks small; check what already relies on the field.`,
    printRole: 'Opening situation',
    build(body, api) {
      const b = OPEN.booking;
      const rec = cue(api, card([
        title(`Booking ${b.id} today`),
        el('dl', { class: 'w12-kv', style: 'grid-template-columns:200px minmax(0,1fr)' }, [
          el('dt', {}, 'id'), el('dd', { class: 'w12-mono' }, nb(b.id)),
          el('dt', {}, 'room'), el('dd', { class: 'w12-mono' }, nb(b.room)),
          el('dt', {}, 'owner'), el('dd', {}, nb(`${b.owner} (${userName(b.owner)})`)),
          el('dt', {}, 'start'), el('dd', { class: 'w12-mono' }, `"${b.start}"`),
          el('dt', {}, 'durationMinutes'), el('dd', { class: 'w12-mono' }, String(b.durationMinutes)),
        ]),
      ]), 'booking-record');
      const req = cue(api, card([
        title('Change request'),
        el('p', { class: 'w12-big' }, nb(OPEN.change_request)),
      ], 'is-focus'), 'change-request');
      const decide = cue(api, card([
        title('Decide before you open the cards'),
        el('p', { class: 'w12-big' }, nb('Renaming durationMinutes looks like one line of code. What else already relies on it?')),
      ]), 'opening-prompt');
      const deps = OPEN.dependents.map((d, i) => {
        const detail = rv(el('p', { class: 'w12-body', style: 'margin-top:6px' }, nb(d.detail)));
        const tag = rv(el('span', { class: 'w12-tag w12-tag--violet' }, `scene ${SCENE_NO[d.scene]}`));
        const btn = cue(api, el('button', { type: 'button', class: 'card w12-card', style: 'text-align:left;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;font:inherit;color:inherit;min-height:150px' }, [
          el('span', { style: 'display:flex;justify-content:space-between;align-items:center;gap:10px' }, [
            el('span', { class: 'w12-big' }, d.label), tag,
          ]),
          detail,
        ]), `dependent-${i + 1}`);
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
      body.append(el('div', { class: 'w12-grid', style: 'grid-template-columns:600px 976px;gap:24px;align-items:start' }, [
        el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:14px' }, [rec, req]),
        el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:14px' }, [
          decide,
          el('div', { class: 'w12-grid w12-two', style: 'gap:14px' }, deps),
        ]),
      ]));
      body.reset = () => deps.forEach((d) => d.reset());
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      const b = OPEN.booking;
      body.append(
        el('p', {}, `Booking ${b.id} (room ${b.room}, owner ${b.owner}, ${userName(b.owner)}) stores start "${b.start}" and durationMinutes ${b.durationMinutes}. Change request: ${OPEN.change_request}.`),
        el('h3', {}, 'What already relies on durationMinutes'),
        list(OPEN.dependents.map((d) => `${d.label}: ${d.detail} (scene ${SCENE_NO[d.scene]}).`)),
      );
    },
  };

  // ================================================================== Page 2: Outcomes
  const OUTCOMES = [
    'Distinguish observed existing behavior from intended required behavior.',
    'Explain a compatibility-preserving data transition and its recovery conditions.',
    'Identify the future change cost and risk represented by a specific debt item.',
    'Prioritize maintenance using evidence about impact, uncertainty, and reversibility.',
    'Compare resource use per successful task without overstating environmental conclusions.',
  ];
  const RECALL = [
    'Stored-state compatibility limits rollback once a format has changed.',
    'Owned, testable follow-up checks after an incident.',
    'R-01 no overlaps, R-02 30 to 120 minutes, R-03 own future bookings, R-04 notification never undoes a booking.',
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'What you will be able to explain',
    lead: 'Five outcomes, the rules carried from Week 11, and the question for this lecture.',
    printRole: 'Recall and outcomes',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', { style: 'padding:10px 14px' }, [
        el('span', { class: 'n' }, String(i + 1)),
        el('span', {}, t),
      ]), `outcome-${i + 1}`));
      const qCard = cue(api, card([title('The question for this lecture'), el('p', { class: 'w12-big' }, WEEK_Q)]), 'central-question');
      const recall = cue(api, card([
        title('Carried from Week 11'),
        el('ul', { class: 'w12-list' }, RECALL.map((r) => el('li', {}, [mark('ok'), el('span', {}, nb(r))]))),
      ]), 'recall');
      const fictional = cue(api, el('div', { class: 'w12-note' },
        'Campus Rooms is fictional. Records, consumers, counts and times here are simulated teaching values.'), 'fictional');
      body.append(el('div', { class: 'w12-grid', style: 'grid-template-columns:820px 760px;gap:24px;align-items:start' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:14px' }, [qCard, recall, fictional]),
      ]));
    },
    print(body) {
      body.append(
        el('h3', {}, 'What you will be able to explain'),
        list(OUTCOMES),
        el('h3', {}, 'Carried from Week 11'),
        list(RECALL),
      );
    },
  };

  // ================================================================== Scene 1: understand-before-changing (Bridge)
  const OBS = UBCD.observations;
  const obsOf = (m) => OBS.find((o) => o.minutes === m);
  const LEGACY = UBC.snippets[0];
  const FIXED = DEBT.snippets.find((sn) => sn.name === 'handler copy after the correction');
  const codeLines = (code) => code.replace(/\n$/, '').split('\n');
  const P1a = predict('Should a check of today\u2019s behavior keep 121 minutes accepted?', [
    'Yes: what runs today is the rule',
    'Yes, until someone complains',
    'No: R-02 decides; the check records',
  ], 2);
  const P1b = predict('You change the bound from 121 to 120. Is that a refactoring?', [
    'Yes: only one character changes',
    'No: one result changes on purpose',
    'Yes, if the other checks still pass',
  ], 1);
  const CHAR_ROWS = [121, 120, 122];

  const understandScene = {
    id: 'understand-before-changing',
    role: 'bridge',
    heading: 'Should a check keep everything the old code does?',
    lead: 'Read the code, record what it does today, and compare each result with the rule it must meet.',
    principle: 'Understand current behavior before changing it, then decide explicitly which behavior should remain.',
    principleShort: 'Learn what the code does, then choose what stays.',
    conditions: [
      {
        id: 'characterize',
        baseline: true,
        label: 'Record today\u2019s results beside R-02',
        short: 'Record today',
        states: [
          ask(P1a, 'The booking handler decides lengths today.'),
          reveal(P1a, '**121 minutes:** observed accepted; R-02 requires rejected.'),
          { caption: '**120 minutes:** accepted today and required by R-02. Keep this behavior.' },
          { caption: '**122 minutes:** rejected today and rejected by R-02. Keep this behavior too.' },
          { caption: 'A characterization check **records** what exists. R-02 decides what remains: two rows stay, 121 goes on the correction list.' },
        ],
      },
      {
        id: 'correct-boundary',
        label: 'Change the upper bound as a bug fix',
        short: 'Fix the bound',
        states: [
          ask(P1b, 'One bound in the handler changes.'),
          reveal(P1b, '**A bug fix:** 121 now returns rejected on purpose, so this is not a refactoring.'),
          { caption: '**Observed today** for 121: accepted. This is what the old code does.' },
          { caption: '**Required by R-02** for 121: rejected. The rule, not the old output, decides.' },
          { caption: '**Corrected expectation** for 121: rejected, derived from R-02.' },
          { caption: 'A check that froze today\u2019s 121 result **fails on the fix**. Kept as it is, it would protect the defect.' },
          { caption: '29, 30, 120 and 122 keep their results: only the intended behavior changed.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // code card: legacy code, or the diff in the bug-fix condition
      h.code = el('div', { class: 'w12-code' });
      h.codeCard = cue(api, card([el('div', { class: 'w12-title', 'data-title': '' }, `${UBCD.legacy_location} today`), h.code]), 'handler-code');
      const rule = cue(api, card([
        title('Required rule'),
        el('div', { class: 'w12-rule' }, [el('span', { class: 'w12-rule-id' }, 'R-02'), el('span', {}, UBCD.required_rule.replace(/^R-02:\s*/, ''))]),
      ]), 'r02-rule');
      h.top = el('div', { class: 'w12-grid', style: 'grid-template-columns:700px minmax(0,1fr);gap:14px' }, [h.codeCard, rule]);

      // characterize: table rows, one per Step
      h.rows = CHAR_ROWS.map((m) => {
        const o = obsOf(m);
        const bad = o.observed !== o.required;
        const tr = cue(api, rv(el('tr', { class: bad ? 'is-bad' : '' }, [
          el('th', { scope: 'row', class: 'num w12-mono' }, String(m)),
          el('td', { class: o.observed === 'accepted' ? 'is-ok' : 'is-bad' }, upper1(o.observed)),
          el('td', { class: o.required === 'accepted' ? 'is-ok' : 'is-bad' }, upper1(o.required)),
          el('td', {}, bad ? 'Defect: mark for correction' : 'Keep: matches R-02'),
        ])), `row-${m}`);
        return tr;
      });
      h.table = cue(api, card([
        title('Observations beside the rule'),
        el('table', { class: 'w12-table', 'aria-label': 'Observed results of the handler beside R-02' }, [
          thead([{ label: 'Minutes', cls: 'num' }, 'Observed today', 'Required by R-02', 'Decision']),
          el('tbody', {}, h.rows),
        ]),
      ]), 'observation-table');
      h.recordNote = cue(api, rv(el('div', { class: 'w12-note w12-note--violet' }, nb('Characterization records what exists. Requirements decide what should happen.'))), 'record-note');
      h.charPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'characterize' }, [h.table, h.recordNote]);

      // correct-boundary: kind of change, three expectations, frozen check, unrelated results
      h.kind = cue(api, rv(el('div', { class: 'w12-grid w12-two' }, [
        el('div', { class: 'w12-note w12-note--ok' }, [el('b', {}, 'Bug fix: '), UBCD.correction.kind.replace(/^bug fix:\s*/i, ''), '.']),
        el('div', { class: 'w12-note' }, [el('b', {}, 'Refactoring: '), 'every observable result stays the same.']),
      ])), 'change-kind');
      const exp = (label, value, kind, name) => cue(api, rv(card([
        title(label),
        el('p', { class: `w12-big w12-${kind}` }, [mark(kind === 'ok' ? 'ok' : kind === 'warn' ? 'warn' : 'bad'), upper1(value)]),
      ], kind === 'bad' ? 'is-bad' : 'is-ok')), name);
      const o121 = obsOf(121);
      h.exp = [
        exp('Observed today · 121', o121.observed, 'warn', 'observed-121'),
        exp('Required by R-02 · 121', o121.required, 'ok', 'required-121'),
        exp('Corrected expectation · 121', o121.required, 'ok', 'corrected-121'),
      ];
      h.exp[0].classList.remove('is-ok'); h.exp[0].classList.add('is-focus');
      h.frozen = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(`Frozen check ${UBCD.frozen_check}: it fails after the fix, and keeping it would keep the defect.`))), 'frozen-check');
      h.unrelated = cue(api, rv(el('div', { class: 'w12-note w12-note--ok', style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap' }, [
        el('b', {}, 'Unchanged results:'),
        ...UBCD.unrelated_inputs.map((m) => el('span', { class: 'w12-chip w12-chip--ok' }, `${m} · ${obsOf(m).observed}`)),
      ])), 'unrelated-results');
      h.fixPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'correct-boundary' }, [
        h.kind, el('div', { class: 'w12-grid w12-three' }, h.exp), h.frozen, h.unrelated,
      ]);
      h.st = cue(api, status('Read the code before changing it'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [h.top, h.charPanel, h.fixPanel, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const legacy = codeLines(LEGACY.code);
      const fixed = codeLines(FIXED.code);
      if (v.conditionId === 'characterize') {
        h.code.replaceChildren(el('span', {}, legacy[0]), '\n', el('span', {}, legacy[1]));
        h.codeCard.querySelector('[data-title]').textContent = `${UBCD.legacy_location} today`;
        h.rows.forEach((r, i) => show(r, st >= i + 1));
        show(h.recordNote, st >= 4);
        const S = [
          ['Read the code and the rule before deciding anything', 'warn'],
          ['121 minutes: the code accepts it, R-02 rejects it', 'bad'],
          ['120 minutes: the code and R-02 agree', 'ok'],
          ['122 minutes: the code and R-02 agree', 'ok'],
          ['Two observations stay; 121 is marked for correction', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st >= 1 && st <= 3) { pulse(api, h.rows[st - 1]); glow(api, h.rows[st - 1], st === 1 ? RED : GREEN); }
        if (st === 4) pulse(api, h.recordNote);
      } else {
        h.codeCard.querySelector('[data-title]').textContent = `${UBCD.legacy_location}: the change`;
        h.code.replaceChildren(el('span', {}, ` ${legacy[0]}`), '\n',
          el('span', { class: 'del' }, `-${legacy[1]}`), el('span', { class: 'add' }, `+${fixed[1]}`));
        show(h.kind, st >= 1);
        h.exp.forEach((e, i) => show(e, st >= i + 2));
        show(h.frozen, st >= 5);
        show(h.unrelated, st >= 6);
        const S = [
          ['One bound changes; decide what kind of change this is', 'warn'],
          ['Bug fix: an observable result changes to meet R-02', 'ok'],
          ['Observed today: the old code accepts 121', 'warn'],
          ['Required by R-02: 121 is rejected', 'ok'],
          ['Corrected expectation: rejected, taken from R-02', 'ok'],
          ['A frozen check of the old output fails on the fix', 'bad'],
          ['Unrelated results unchanged: 29, 30, 120 and 122', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pulse(api, h.kind); glow(api, h.codeCard, GREEN); }
        if (st >= 2 && st <= 4) pop(api, h.exp[st - 2]);
        if (st === 5) { pulse(api, h.frozen); glow(api, h.frozen, RED); }
        if (st === 6) h.unrelated.querySelectorAll('.w12-chip').forEach((c, i) => pop(api, c, i * 90));
      }
    },
    print: [
      { title: 'Observed behavior beside R-02', condition: 'characterize', state: 4, showPrompt: true,
        note: `Answer to the question: ${answerText(P1a)}. The handler accepts 121 minutes; R-02 requires 30 through 120 inclusive. The check records 120 and 122 as they are and marks 121 for correction.` },
      { title: 'The intentional correction', condition: 'correct-boundary', state: 6, principle: true,
        note: `Answer: ${answerText(P1b)}. For 121: observed accepted, required rejected, corrected expectation rejected. A check that froze the old 121 result would fail on the fix. 29, 30, 120 and 122 keep their results.` },
    ],
  };

  // ================================================================== Scene 2: safe-small-change (Anchor)
  const STEPS = SSC.extraction_steps;
  const CHECKS_KEPT = SSC.checks_preserved;
  const SURF_X = SSC.change_surface_extraction;
  const SURF_R = SSC.change_surface_rewrite;
  const RE_X = SSC.behaviors_to_reestablish.extraction;
  const RE_R = SSC.behaviors_to_reestablish.rewrite;
  const P2a = predict('You move both rules behind a Policy interface. What evidence carries over?', [
    'The same behavior checks, rerun',
    'None: new structure, new evidence',
    'The count of edited lines',
  ], 0);
  const P2b = predict('A rewrite keeps the same features. What must be shown to hold again?', [
    'Only code that looks different',
    'Nothing, if the code is cleaner',
    'Every promise the old path kept',
  ], 2);

  const safeScene = {
    id: 'safe-small-change',
    role: 'anchor',
    heading: 'Extract one responsibility, or replace the whole path?',
    lead: 'Follow what each strategy changes and which behavior must be shown to hold afterward.',
    principle: 'Choose a change strategy by its uncertainty, constraints, and evidence needs, not by whether the code is new.',
    principleShort: 'Choose how to change by risk and checks, not by code age.',
    conditions: [
      {
        id: 'extract-policy',
        baseline: true,
        label: 'Extract Policy behind an interface, step by step',
        short: 'Extract Policy',
        states: [
          ask(P2a, 'The Handler holds both rules today.'),
          reveal(P2a, `**Step 1:** ${STEPS[0]}. The same four checks rerun and pass.`),
          { caption: `**Step 2:** ${STEPS[1]}. The boundary table still passes.` },
          { caption: `**Step 3:** ${STEPS[2]}. The interval cases still pass.` },
          { caption: `**Step 4:** ${STEPS[3]}. Every check still passes.` },
          { caption: `**Change surface:** ${SURF_X.length} parts, ${SURF_X.join(' and ')}.` },
          { caption: `**To re-establish:** ${RE_X[0]}. **Refactoring** means observable behavior is preserved, whatever the line count.` },
        ],
      },
      {
        id: 'rewrite',
        label: 'Replace the whole booking path at once',
        short: 'Whole rewrite',
        states: [
          ask(P2b, 'Same features, all new code.'),
          reveal(P2b, `**To re-establish:** ${RE_R.length} promises, R-01 to R-05 and two behaviors from Week 6.`),
          { caption: `**Change surface:** all ${SURF_R.length} parts of the booking path are new.` },
          { caption: `**Compare the surfaces:** ${SURF_X.length} parts for the extraction, ${SURF_R.length} for the rewrite.` },
          { caption: `**Compare what must hold again:** ${RE_X.length} item for the extraction, ${RE_R.length} for the rewrite.` },
          { caption: 'A rewrite can be right. It needs reasons, a transition strategy and evidence for each promise.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const svg = window.VC.svg(1264, 300, { label: 'Booking path components with the duration and interval rules', uid: api.uid });
      svg.classList.add('w12-svg');
      svg.style.height = '300px';
      cue(api, svg, 'impact-graph');
      h.svg = svg;
      const box = (x, y, w, hh, label, name, cls = '') => {
        const g = s('g', { class: `w12-box ${cls}`.trim() }, [
          s('rect', { x, y, width: w, height: hh, rx: 14 }),
          text(x + w / 2, y + 36, label, { class: 'lbl', 'text-anchor': 'middle' }),
        ]);
        g.box = { x, y, w, h: hh };
        svg.appendChild(g);
        return cue(api, g, name);
      };
      h.ui = box(0, 105, 220, 80, 'UI messages', 'node-ui');
      h.handler = box(280, 10, 440, 190, 'Handler', 'node-handler');
      h.policy = box(800, 10, 460, 190, 'Policy interface', 'node-policy', 'is-dashed');
      h.storage = box(280, 230, 440, 64, 'Storage adapter', 'node-storage');
      h.notify = box(800, 230, 460, 64, 'Notification handoff', 'node-notification');
      [h.storage, h.notify].forEach((g) => g.querySelector('text').setAttribute('y', String(g.box.y + 41)));
      arrow(svg, { from: { x: 220, y: 145 }, to: { x: 278, y: 145 }, kind: 'accent', uid: api.uid });
      arrow(svg, { from: { x: 500, y: 200 }, to: { x: 500, y: 228 }, kind: 'accent', uid: api.uid });
      arrow(svg, { from: { x: 720, y: 190 }, to: { x: 800, y: 240 }, kind: 'accent', uid: api.uid });
      h.call = arrow(svg, { from: { x: 720, y: 56 }, to: { x: 798, y: 56 }, kind: 'ok', uid: api.uid, cls: 'rv' });
      cue(api, h.call, 'handler-calls-policy');
      const pill = (label, name) => {
        const w = Math.round(label.length * 12 + 40);
        const g = s('g', { class: 'w12-pill' }, [s('rect', { x: -w / 2, y: -21, width: w, height: 42, rx: 10 }), text(0, 8, label)]);
        svg.appendChild(g);
        return cue(api, g, name);
      };
      h.pills = SSCD.rules_moved.map((r, i) => pill(r, `rule-${i + 1}`));
      h.pillPos = [null, null];
      h.home = [[500, 95], [500, 150]];
      h.away = [[1030, 95], [1030, 150]];

      h.checks = CHECKS_KEPT.map((c, i) => {
        const stl = el('span', { style: 'display:inline-flex' }, '');
        const node = cue(api, card([el('div', { class: 'w12-strong w12-body', style: 'display:flex;align-items:center;white-space:nowrap' }, [stl, upper1(c)])], ''), `check-${i + 1}`);
        node.set = (txt, kind) => {
          stl.replaceChildren(mark(kind));
          node.setAttribute('aria-label', `${upper1(c)}: ${txt}`);
          node.classList.toggle('is-ok', kind === 'ok');
          node.classList.toggle('is-focus', kind === 'warn');
        };
        return node;
      });
      h.checkRow = el('div', { class: 'w12-grid w12-four', style: 'gap:12px' }, h.checks);

      const chips = (items, kind) => el('div', { class: 'w12-chips' }, items.map((t) => el('span', { class: `w12-chip w12-chip--${kind}` }, nb(t))));
      h.surfX = cue(api, rv(card([title('Change surface'), chips(SURF_X, 'warn')], 'is-focus')), 'surface-extraction');
      h.reX = cue(api, rv(card([title('Behavior to re-establish'), chips(RE_X, 'violet')])), 'reestablish-extraction');
      h.panelX = el('div', { class: 'w12-grid w12-two', 'data-cond': 'extract-policy' }, [h.surfX, h.reX]);

      h.reR = cue(api, rv(card([title(`Behavior to re-establish · ${RE_R.length} items`), chips(RE_R, 'violet')])), 'reestablish-rewrite');
      h.cmpRows = [
        ['Change surface', `${SURF_X.length} parts`, `${SURF_R.length} parts`],
        ['To re-establish', `${RE_X.length} item`, `${RE_R.length} items`],
        ['The decision needs', 'checks rerun after each step', SSCD.rewrite_decision_needs.join('; ')],
      ].map((r, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, r[0]), el('td', {}, r[1]), el('td', {}, r[2])])), `compare-row-${i + 1}`));
      h.cmp = cue(api, rv(card([
        title('Extraction beside rewrite'),
        el('table', { class: 'w12-table', 'aria-label': 'Extraction and rewrite compared' }, [
          thead(['', 'Extraction', 'Rewrite']),
          el('tbody', {}, h.cmpRows),
        ]),
      ])), 'comparison');
      h.panelR = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'rewrite' }, [h.reR, h.cmp]);
      h.st = cue(api, status('The Handler holds both rules'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [svg, h.checkRow, h.panelX, h.panelR, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setBox = (g, cls) => { g.setAttribute('class', `w12-box ${cls}`.trim()); };
      const place = (i, pos) => { glide(api, h.pills[i], h.pillPos[i], pos); h.pillPos[i] = pos; };
      if (v.conditionId === 'extract-policy') {
        h.policy.querySelector('text').textContent = 'Policy interface';
        setBox(h.policy, st >= 1 ? 'is-dashed is-violet' : 'is-absent');
        setBox(h.handler, st >= 1 && st <= 4 ? 'is-warn' : '');
        setBox(h.ui, ''); setBox(h.storage, ''); setBox(h.notify, '');
        if (st >= 5) { setBox(h.policy, 'is-warn'); setBox(h.handler, 'is-warn'); }
        place(0, st >= 2 ? h.away[0] : h.home[0]);
        place(1, st >= 3 ? h.away[1] : h.home[1]);
        h.pills.forEach((p, i) => p.setAttribute('class', `w12-pill ${(i === 0 ? st >= 2 : st >= 3) ? 'is-ok' : ''}`));
        show(h.call, st >= 4);
        h.svg.style.display = '';
        h.checks.forEach((c) => (st === 0 ? c.set('passes today', 'ok') : c.set(`passes after step ${Math.min(st, 4)}`, 'ok')));
        show(h.surfX, st >= 5); show(h.reX, st >= 6);
        const S = [
          ['Four behavior checks pass today; nothing has moved yet', 'warn'],
          ['Step 1: the interface exists; the same checks pass', 'ok'],
          ['Step 2: the duration rule moved; the checks pass', 'ok'],
          ['Step 3: the interval rule moved; the checks pass', 'ok'],
          ['Step 4: the Handler calls Policy; the checks pass', 'ok'],
          ['Change surface: Policy module and Handler call sites', 'warn'],
          ['Behavior preserved under the same checks: a refactoring', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pop(api, h.policy); h.checks.forEach((c, i) => pulse(api, c, i * 90)); }
        if (st === 2 || st === 3) { glow(api, h.pills[st - 2], GREEN); h.checks.forEach((c, i) => pulse(api, c, 300 + i * 60)); }
        if (st === 4) { glow(api, h.call, GREEN); h.checks.forEach((c, i) => pulse(api, c, 200 + i * 60)); }
        if (st === 5) pulse(api, h.surfX);
        if (st === 6) pulse(api, h.reX);
      } else {
        h.policy.querySelector('text').textContent = 'Policy (new code)';
        setBox(h.policy, st >= 2 ? 'is-warn' : 'is-absent');
        [h.ui, h.handler, h.storage, h.notify].forEach((g) => setBox(g, st >= 2 ? 'is-warn' : ''));
        place(0, h.home[0]); place(1, h.home[1]);
        h.pills.forEach((p) => p.setAttribute('class', `w12-pill ${st >= 2 ? 'is-warn' : ''}`));
        show(h.call, false);
        h.checks.forEach((c) => (st === 0 ? c.set('passes on the old path', 'ok') : c.set('must pass again', 'warn')));
        h.svg.style.display = st >= 3 ? 'none' : '';
        show(h.reR, st >= 1);
        show(h.cmp, st >= 3); h.cmp.hidden = st < 3;
        h.cmpRows.forEach((r, i) => show(r, st >= i + 3));
        const S = [
          ['Same intended features; the whole path will be new code', 'warn'],
          ['Every promise of the old path must be shown again', 'warn'],
          ['Change surface: all five parts are new', 'bad'],
          ['Surfaces: 2 parts against 5', 'violet'],
          ['To re-establish: 1 item against 7', 'violet'],
          ['A rewrite decision needs reasons, a transition and evidence', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) h.reR.querySelectorAll('.w12-chip').forEach((c, i) => pop(api, c, i * 70));
        if (st === 2) [h.ui, h.handler, h.policy, h.storage, h.notify].forEach((g, i) => pop(api, g, i * 80));
        if (st >= 3) pulse(api, h.cmpRows[st - 3]);
      }
    },
    print: [
      { title: 'Extraction under unchanged behavior checks', condition: 'extract-policy', state: 6,
        note: `Answer to the question: ${answerText(P2a)}. Four steps (${STEPS.join('; ')}) each rerun the same checks: ${CHECKS_KEPT.join(', ')}. Change surface: ${SURF_X.join(' and ')}. To re-establish: ${RE_X[0]}.` },
      { title: 'A whole rewrite: the larger set to re-establish', condition: 'rewrite', state: 5, principle: true,
        note: `Answer: ${answerText(P2b)}. Change surface: ${SURF_R.join(', ')}. To re-establish: ${RE_R.join(', ')}. A rewrite can be justified when its decision states ${SSCD.rewrite_decision_needs.join(', ')}.` },
    ],
  };

  // ================================================================== Scene 3: expand-migrate-contract (Anchor)
  const MATRIX = EMC.compatibility_matrix;
  const RECORD_FORMS = ['old', 'both', 'new only'];
  const cellOf = (reader, record) => MATRIX.find((c) => c.reader === reader && c.record === record).result;
  const COND3 = EMC.contraction_condition.split(', ');
  const BK = EMCD.backup;
  const RESTORE = EMC.curriculum_refinement;
  const P3a = predict('Old readers still run. Is renaming durationMinutes in one release safe?', [
    'Yes: new fields, same fact',
    'No: old readers need durationMinutes',
    'Yes, if the release is quick',
  ], 1);
  const P3b = predict('You stop writing durationMinutes while an old reader runs. What happens?', [
    'That reader fails on new records',
    'Nothing: new readers handle all',
    'Stored records get damaged',
  ], 0);
  const P3c = predict('The nightly backup job succeeded. Is contraction now recoverable?', [
    'Yes: a backup means recovery',
    'Yes, if it is from today',
    'Not yet: test the restore itself',
  ], 2);

  const emcScene = {
    id: 'expand-migrate-contract',
    role: 'anchor',
    heading: 'Can you rename a stored field while old readers still run?',
    lead: 'Follow one booking record through the transition and check every reader against every record form.',
    principle: 'Evolution is safer when compatibility is maintained deliberately across the states that actually coexist.',
    principleShort: 'Keep old and new working together until the old is gone.',
    conditions: [
      {
        id: 'deliberate',
        baseline: true,
        label: 'Expand, migrate, then contract after checks',
        short: 'Stepwise',
        states: [
          ask(P3a, 'Old and new readers run side by side.'),
          reveal(P3a, '**A new-only record:** the new reader reads it; the old reader fails, with no durationMinutes.'),
          { caption: `**Expand:** writers ${EMC.stages[0].writers}. Every new record carries both forms, and both readers read it.` },
          { caption: '**An old record:** both readers read it; the new reader derives end.' },
          { caption: '**Migrate:** backfill end for existing records, so stored records carry both forms too.' },
          { caption: `**Readers agree:** ${EMCD.reader_agreement.old_reader}; ${EMCD.reader_agreement.new_reader}.` },
          { caption: `**Before contracting:** ${EMC.contraction_condition}.` },
          { caption: `**Contract:** ${EMC.stages[2].action}. The old reader row retires.` },
          { caption: '**Rollback narrows:** after contraction, the old reader cannot read new-only records.', principle: true },
        ],
      },
      {
        id: 'contract-early',
        label: 'Stop old writes; an old reader still runs',
        short: 'Contract now',
        states: [
          ask(P3b, `The ${EMCD.remaining_old_reader} still reads the old form.`),
          reveal(P3b, `**The ${EMCD.remaining_old_reader} fails:** new-only records have no durationMinutes.`),
          { caption: `**Rollback does not repair it:** ${EMCD.rollback.early.charAt(0).toLowerCase()}${EMCD.rollback.early.slice(1)}.` },
          { caption: `**The verified path waits:** ${COND3[0]} is unmet while the ${EMCD.remaining_old_reader} runs.` },
        ],
      },
      {
        id: 'backup-check',
        label: 'A backup exists before the destructive step',
        short: 'Backup',
        states: [
          ask(P3c, `Contraction is next, at ${BK.destructive_step}.`),
          reveal(P3c, `**${upper1(RESTORE.restore_evidence[0])}:** a test restore shows it; the backup job does not.`),
          { caption: `**${upper1(RESTORE.restore_evidence[1])}:** readers of the restored copy agree on each booking.` },
          { caption: `**${upper1(RESTORE.restore_evidence[2])}:** ${BK.later_writes.charAt(0).toLowerCase()}${BK.later_writes.slice(1)} are not in the backup.` },
          { caption: `**${upper1(RESTORE.restore_evidence[3])}:** a restore makes the service unavailable for a while.` },
          { caption: `**${upper1(RESTORE.requirements[0])} and ${RESTORE.requirements[1]}** are requirements, set by the people who rely on Campus Rooms. No target is stated here.` },
          { caption: `**${RESTORE.external_effect_limit}:** Bo\u2019s email sent at ${BK.notification.match(/\d\d:\d\d/)[0]} stays delivered. Say so before contracting.` },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // ---- stages (left)
      h.stageCards = EMC.stages.map((sg, i) => {
        const act = sg.action || `writers ${sg.writers}; readers ${sg.readers}`;
        return cue(api, el('div', { class: 'w12-stagecard' }, [
          el('span', { class: 'st-name' }, `${i + 1} · ${upper1(sg.stage)}`),
          el('span', { class: 'st-act' }, nb(upper1(act))),
        ]), `stage-${sg.stage}`);
      });
      h.rollRows = ['contract'].map((k) => cue(api, rv(el('li', {}, [
        el('span', { class: 'w12-strong', style: 'min-width:120px' }, `${upper1(k)}:`),
        el('span', {}, nb(EMCD.rollback[k])),
      ])), `rollback-${k}`));
      h.roll = cue(api, rv(card([title('Rollback after contraction'), el('ul', { class: 'w12-list' }, h.rollRows)])), 'rollback');
      h.rollEarly = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(EMCD.rollback.early))), 'rollback-early');
      const left = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [...h.stageCards, h.roll, h.rollEarly]);

      // ---- records (right)
      const recRow = (label, lines, name) => cue(api, rv(el('div', { style: 'display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px;align-items:start;padding:4px 0' }, [
        el('span', { class: 'w12-strong' }, label),
        el('span', { class: 'w12-mono w12-body', style: 'white-space:pre' }, lines.join('\n')),
      ])), name);
      const both = EMCD.both_representation;
      h.recOld = recRow('Old', [recText(EMC.old_representation)], 'record-old');
      h.recBoth = recRow('Both', [`durationMinutes: ${both.durationMinutes},`, recText({ start: both.start, end: both.end })], 'record-both');
      h.recNew = recRow('New only', [recText(EMC.new_representation)], 'record-new');
      h.agree = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, [mark('ok'), ...nb(`Readers agree: ${EMCD.reader_agreement.old_reader} · ${EMCD.reader_agreement.new_reader}`)])), 'readers-agree');
      h.recCard = cue(api, card([title('Record forms for B-001'), h.recOld, h.recBoth, h.recNew, h.agree]), 'records');

      // ---- matrix
      h.cells = {};
      const rowsM = ['old', 'new'].map((reader) => {
        const tr = el('tr', {}, [el('th', { scope: 'row' }, `${upper1(reader)} reader`),
          ...RECORD_FORMS.map((rec) => {
            const td = cue(api, el('td', { class: 'cell is-open' }, '?'), `cell-${reader}-${rec.replace(' ', '-')}`);
            h.cells[`${reader}|${rec}`] = td;
            return td;
          })]);
        cue(api, tr, `reader-${reader}`);
        return tr;
      });
      h.rowOld = rowsM[0];
      h.matrix = cue(api, card([
        title('Who can read which record?'),
        el('table', { class: 'w12-table w12-matrix', 'aria-label': 'Compatibility of old and new readers with old, both and new-only records' }, [
          thead(['Reader \u2193 · record \u2192', 'Old', 'Both', 'New only']),
          el('tbody', {}, rowsM),
        ]),
      ]), 'matrix');

      // ---- contraction condition
      h.condItems = COND3.map((c, i) => cue(api, el('li', {}, [el('span', { class: 'w12-mark is-open', 'aria-hidden': 'true' }, '?'), el('span', {}, nb(upper1(c)))]), `condition-${i + 1}`));
      h.condCard = cue(api, rv(card([title('Before contraction'), el('ul', { class: 'w12-list' }, h.condItems)])), 'contraction-conditions');
      const right = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [h.recCard, h.matrix, h.condCard]);
      h.mainPanel = el('div', { class: 'w12-grid', 'data-cond': 'deliberate,contract-early', style: 'grid-template-columns:520px minmax(0,1fr);gap:14px;align-items:start' }, [left, right]);

      // ---- backup panel
      const svg = window.VC.svg(1264, 176, { label: 'Backup, later writes, a delivered email and the destructive step on one timeline', uid: api.uid });
      svg.classList.add('w12-svg');
      svg.style.height = '176px';
      cue(api, svg, 'timeline');
      const tx = (hhmm) => { const [hh, mm] = hhmm.split(':').map(Number); return 60 + ((hh + mm / 60) / 16) * 1150; };
      svg.appendChild(s('line', { x1: 40, y1: 108, x2: 1230, y2: 108, stroke: 'var(--line-strong)', 'stroke-width': 3 }));
      const marker = (t, label, y, kind, name) => {
        const x = tx(t);
        const g = s('g', { class: `w12-pill is-${kind}` }, [
          s('line', { x1: x, y1: y + 14, x2: x, y2: 108, stroke: `var(--${kind === 'ok' ? 'ok' : kind === 'bad' ? 'bad' : kind === 'warn' ? 'warn' : 'accent'})`, 'stroke-width': 3 }),
          s('circle', { cx: x, cy: 108, r: 9, fill: `var(--${kind === 'ok' ? 'ok' : kind === 'bad' ? 'bad' : kind === 'warn' ? 'warn' : 'accent'})` }),
        ]);
        const w = Math.round(label.length * 11.6 + 34);
        const bx = Math.max(0, Math.min(1264 - w, x - w / 2));
        g.appendChild(s('rect', { x: bx, y: y - 22, width: w, height: 40, rx: 10 }));
        g.appendChild(text(bx + w / 2, y + 6, label));
        svg.appendChild(g);
        return cue(api, g, name);
      };
      h.mBackup = marker(BK.recovery_point, `${BK.recovery_point} backup · recovery point`, 70, 'ok', 'recovery-point');
      h.mStep = marker(BK.destructive_step, `${BK.destructive_step} contraction`, 70, 'bad', 'destructive-step');
      h.mEmail = marker(BK.notification.match(/\d\d:\d\d/)[0], `${BK.notification.match(/\d\d:\d\d/)[0]} email to Bo sent`, 24, 'warn', 'email-sent');
      h.mEmail.classList.add('rv');
      const x0 = tx(BK.recovery_point), x1 = tx(BK.destructive_step);
      h.bracket = cue(api, s('g', { class: 'rv' }, [
        s('path', { d: `M${x0},126 L${x0},136 L${x1},136 L${x1},126`, fill: 'none', stroke: 'var(--warn)', 'stroke-width': 3 }),
        text((x0 + x1) / 2, 166, `Later writes: ${BK.later_writes.charAt(0).toLowerCase()}${BK.later_writes.slice(1)}`, { class: 'sub', 'text-anchor': 'middle' }),
      ]), 'later-writes');
      svg.appendChild(h.bracket);
      h.job = cue(api, el('div', { class: 'w12-rule' }, [mark('ok'), el('span', {}, nb(`${BK.job_status} · ${BK.destructive_step_label} at ${BK.destructive_step}`))]), 'backup-job');
      h.evid = RESTORE.restore_evidence.map((e, i) => cue(api, rv(el('div', { class: 'w12-check is-warn' }, [mark('warn'), el('span', {}, [el('b', {}, upper1(e)), ` · ${['needs a test restore', 'needs a test restore', `writes after ${BK.recovery_point} are missing`, 'the service pauses during a restore'][i]}`])])), `restore-evidence-${i + 1}`));
      h.evidCard = card([title('Restore evidence'), el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:8px' }, h.evid)]);
      h.reqCard = cue(api, rv(card([
        title('Requirements, not invented targets'),
        el('ul', { class: 'w12-list' }, RESTORE.requirements.map((r) => el('li', {}, [mark('open'), el('span', {}, upper1(r))]))),
        el('p', { class: 'w12-body w12-muted', style: 'margin-top:8px' }, BK.requirements_status),
      ])), 'requirements');
      h.emailNote = cue(api, rv(el('div', { class: 'w12-note w12-note--warn' }, nb(`A restore rewinds stored data, not the email delivered at ${BK.notification.match(/\d\d:\d\d/)[0]}.`))), 'email-note');
      h.backupPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'backup-check', style: 'gap:10px' }, [
        h.job, svg,
        el('div', { class: 'w12-grid', style: 'grid-template-columns:680px minmax(0,1fr);gap:14px;align-items:start' }, [h.evidCard, h.reqCard]),
        h.emailNote,
      ]);
      h.st = cue(api, status('Old and new readers run side by side'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:10px' }, [h.mainPanel, h.backupPanel, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setCell = (reader, rec, on, muted) => {
        const td = h.cells[`${reader}|${rec}`];
        const res = cellOf(reader, rec);
        const kind = res === 'ok' ? 'is-ok' : res === 'fails' ? 'is-bad' : 'is-warn';
        td.className = `cell ${on ? (muted ? 'is-muted' : kind) : 'is-open'}`;
        td.textContent = on ? res : '?';
      };
      const stageState = (i, cls) => { h.stageCards[i].className = `w12-stagecard ${cls}`.trim(); };
      const setCond = (i, kind) => {
        const m = h.condItems[i].querySelector('.w12-mark');
        m.className = `w12-mark is-${kind}`;
        m.textContent = kind === 'ok' ? '✓' : kind === 'bad' ? '×' : '?';
      };
      if (v.conditionId === 'deliberate') {
        stageState(0, st === 2 || st === 3 ? 'is-now' : st > 3 ? 'is-done' : '');
        stageState(1, st === 4 || st === 5 ? 'is-now' : st > 5 ? 'is-done' : '');
        stageState(2, st === 6 ? 'is-wait' : st >= 7 ? 'is-now' : '');
        show(h.recOld, true); show(h.recBoth, st >= 2); show(h.recNew, st >= 1);
        show(h.agree, st >= 5);
        h.recCard.hidden = st >= 6; h.condCard.hidden = st < 6;
        RECORD_FORMS.forEach((rec) => ['old', 'new'].forEach((rd) => {
          const on = (rec === 'new only' && st >= 1) || (rec === 'both' && st >= 2) || (rec === 'old' && st >= 3);
          setCell(rd, rec, on, rd === 'old' && st >= 7);
        }));
        h.rowOld.classList.toggle('is-dim', st >= 7);
        show(h.condCard, st >= 6);
        COND3.forEach((_, i) => setCond(i, st >= 6 ? 'ok' : 'open'));
        show(h.roll, st >= 8); h.rollRows.forEach((r) => show(r, st >= 8));
        show(h.rollEarly, false);
        const S = [
          ['Old and new readers run side by side; every cell is still open', 'warn'],
          ['Old reader on a new-only record: fails', 'bad'],
          ['Expand: every new record carries both forms', 'ok'],
          ['Old records: the new reader derives end', 'ok'],
          ['Migrate: existing records gain end', 'ok'],
          ['Sampled readers agree on 60 minutes', 'ok'],
          ['All three contraction conditions hold', 'ok'],
          ['Contract: durationMinutes and the old reader are gone', 'violet'],
          ['After contraction, rollback to the old reader no longer works', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pop(api, h.cells['old|new only']); pop(api, h.cells['new|new only'], 120); pulse(api, h.recNew); }
        if (st === 2) { pulse(api, h.recBoth); pop(api, h.cells['old|both']); pop(api, h.cells['new|both'], 120); glow(api, h.stageCards[0]); }
        if (st === 3) { pop(api, h.cells['old|old']); pop(api, h.cells['new|old'], 120); }
        if (st === 4) { glow(api, h.stageCards[1]); glow(api, h.recBoth, GREEN); }
        if (st === 5) pulse(api, h.agree);
        if (st === 6) h.condItems.forEach((c, i) => pulse(api, c, i * 100));
        if (st === 7) { glow(api, h.stageCards[2], VIOLET); pulse(api, h.rowOld); }
        if (st === 8) { pulse(api, h.roll); glow(api, h.roll, RED); }
      } else if (v.conditionId === 'contract-early') {
        stageState(0, 'is-done');
        stageState(1, 'is-wait');
        stageState(2, st >= 1 ? 'is-bad' : '');
        show(h.recOld, true); show(h.recBoth, true); show(h.recNew, st >= 1);
        h.recCard.hidden = st >= 3; h.condCard.hidden = st < 3;
        show(h.agree, false);
        RECORD_FORMS.forEach((rec) => ['old', 'new'].forEach((rd) => setCell(rd, rec, rec !== 'new only' || st >= 1, false)));
        h.rowOld.classList.remove('is-dim');
        show(h.condCard, st >= 3);
        setCond(0, 'bad'); setCond(1, 'open'); setCond(2, 'open');
        show(h.roll, false); h.rollRows.forEach((r) => show(r, false));
        show(h.rollEarly, st >= 2);
        const S = [
          [`Contraction is proposed while the ${EMCD.remaining_old_reader} still runs`, 'warn'],
          [`Old reader on a new-only record: fails (${EMCD.remaining_old_reader})`, 'bad'],
          ['Rolling the writer back leaves the new-only records as they are', 'bad'],
          ['First contraction condition unmet: an old reader is active', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pulse(api, h.recNew); pop(api, h.cells['old|new only']); glow(api, h.cells['old|new only'], RED); }
        if (st === 2) pulse(api, h.rollEarly);
        if (st === 3) { pulse(api, h.condCard); glow(api, h.condItems[0], RED); }
      } else {
        h.evid.forEach((e, i) => show(e, st >= i + 1));
        show(h.bracket, st >= 3);
        show(h.reqCard, st >= 5);
        show(h.mEmail, st >= 6);
        show(h.emailNote, st >= 6);
        const S = [
          [`Backup job succeeded; contraction is next at ${BK.destructive_step}`, 'warn'],
          ['Usable data: not shown until a test restore', 'warn'],
          ['Consistency: not shown until a test restore', 'warn'],
          [`Writes after ${BK.recovery_point} are missing from the backup`, 'bad'],
          ['Restoration interrupts the service for a while', 'warn'],
          ['Acceptable loss and restoration time come from requirements', 'violet'],
          ['A delivered email cannot be restored away', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st >= 1 && st <= 4) pulse(api, h.evid[st - 1]);
        if (st === 3) glow(api, h.bracket, AMBER);
        if (st === 5) pulse(api, h.reqCard);
        if (st === 6) { pop(api, h.mEmail); pulse(api, h.emailNote, 120); }
      }
    },
    print: [
      { title: 'Expand, migrate, contract with the reader-record matrix', condition: 'deliberate', state: 8, principle: true,
        note: `Answer to the question: ${answerText(P3a)}. Expand: writers ${EMC.stages[0].writers}, readers ${EMC.stages[0].readers}. Migrate: ${EMC.stages[1].action}. Contract only when ${EMC.contraction_condition}. Rollback after expand: ${lower1(EMCD.rollback.expand)}; after migrate: ${lower1(EMCD.rollback.migrate)}; after contract: ${lower1(EMCD.rollback.contract)}.` },
      { title: 'Contracting while an old reader runs', condition: 'contract-early', state: 3,
        note: `Answer: ${answerText(P3b)}. The ${EMCD.remaining_old_reader} reads durationMinutes and fails on new-only records. ${EMCD.rollback.early}.` },
      { title: 'A backup before the destructive step', condition: 'backup-check', state: 6,
        note: `Answer: ${answerText(P3c)}. Restore evidence: ${RESTORE.restore_evidence.join('; ')}. ${upper1(RESTORE.requirements[0])} and ${RESTORE.requirements[1]} are requirements; no target is stated in this example. ${RESTORE.external_effect_limit}.` },
    ],
  };

  // ================================================================== Scene 4: technical-debt-with-interest (Bridge)
  const CAND = DEBT.candidates;
  const COPIES = DEBT.copies.map((c) => {
    const sn = DEBT.snippets.find((x) => x.function === c.function && x.name !== 'handler copy before the correction' && x.name !== 'repaid: one Policy rule');
    return { where: c.where, fn: c.function, expr: codeLines(sn.code)[1].replace(/^\s*return\s+/, '') };
  });
  const REC = DEBT.record;
  const FQ = DEBT.frequency_conditions;
  const P4a = predict('Which of these is technical debt with interest?', [
    'The rule copied into three places',
    'Any function you find untidy',
    'Every open defect',
  ], 0);
  const P4b = predict('R-02 will now change often. Does that change the case for repaying now?', [
    'No: the code is the same',
    'Yes: interest at every change',
    'No: debt matters only if rare',
  ], 1);

  const debtScene = {
    id: 'technical-debt-with-interest',
    role: 'bridge',
    heading: 'Is every untidy function technical debt?',
    lead: 'Name the future cost of a shortcut, what triggers it, and what would repay it.',
    principle: 'A useful debt discussion identifies the deferred cost, the condition that triggers it, and the evidence supporting action.',
    principleShort: 'Say what the shortcut will cost later, and when.',
    conditions: [
      {
        id: 'rare-change',
        baseline: true,
        label: FQ.rare.label,
        short: 'Rare change',
        states: [
          ask(P4a, 'Three candidates for the debt label.'),
          reveal(P4a, '**The copied rule:** each R-02 change needs three edits.'),
          { caption: '**The untidy formatter** names no future cost. It is not a debt item yet.' },
          { caption: '**The 121-minute defect** is a defect: correct it against R-02.' },
          { caption: `**Copy 1:** the ${COPIES[0].where.toLowerCase()} checks R-02 in duration_ok.` },
          { caption: `**Copy 2:** the ${COPIES[1].where.toLowerCase()} spells the same rule in worth_reminding.` },
          { caption: `**Copy 3:** the ${COPIES[2].where.toLowerCase()} spells it a third way. Three edits per R-02 change.` },
          { caption: `**The risk:** ${REC.failure_risk.charAt(0).toLowerCase()}${REC.failure_risk.slice(1)}` },
          { caption: '**The debt record:** shortcut, interest, trigger, repayment and when to revisit. No money total.' },
          { caption: `**Rare changes:** ${FQ.rare.decision.charAt(0).toLowerCase()}${FQ.rare.decision.slice(1)}` },
        ],
      },
      {
        id: 'frequent-change',
        label: FQ.frequent.label,
        short: 'Frequent change',
        states: [
          ask(P4b, 'Same record, new assumption.'),
          reveal(P4b, '**Frequent changes** pay the three-edit interest again at every change.'),
          { caption: `**Decision:** ${FQ.frequent.decision}` },
          { caption: 'The estimate stays uncertain, and another risk may come first.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.cands = CAND.map((c) => {
        const verdict = rv(el('p', { class: 'w12-body', style: 'margin-top:8px;font-weight:650' }, nb(c.verdict)));
        const node = cue(api, card([el('p', { class: 'w12-big', style: 'font-size:24px' }, nb(c.label)), verdict]), `candidate-${c.id}`);
        node.verdict = verdict;
        return node;
      });
      h.candRow = el('div', { class: 'w12-grid w12-three' }, h.cands);
      h.copyRows = COPIES.map((c, i) => cue(api, rv(el('tr', {}, [
        el('th', { scope: 'row' }, c.where),
        el('td', { class: 'w12-mono' }, nb(c.fn)),
        el('td', { class: 'w12-mono' }, c.expr),
      ])), `copy-${i + 1}`));
      h.copies = cue(api, rv(card([
        title('One rule, three copies'),
        el('table', { class: 'w12-table', 'aria-label': 'The three copies of the R-02 duration rule' }, [thead(['Where', 'Function', 'Returns']), el('tbody', {}, h.copyRows)]),
      ])), 'copies');
      h.risk = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(REC.failure_risk))), 'risk');
      h.rec = cue(api, rv(card([
        title('Debt record'),
        el('dl', { class: 'w12-kv' }, [
          el('dt', {}, 'Shortcut'), el('dd', {}, nb(REC.shortcut)),
          el('dt', {}, 'Interest'), el('dd', {}, nb(REC.interest)),
          el('dt', {}, 'Trigger'), el('dd', {}, nb(REC.trigger)),
          el('dt', {}, 'Repayment'), el('dd', {}, nb(REC.repayment)),
          el('dt', {}, 'Assumptions'), el('dd', {}, nb(REC.assumptions.map((x, i) => (i ? x.charAt(0).toLowerCase() + x.slice(1) : x)).join('; '))),
          el('dt', {}, 'Revisit when'), el('dd', {}, nb(REC.revisit_trigger)),
        ]),
      ], 'is-violet')), 'debt-record');
      h.rareDecision = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, nb(`Rare change: ${FQ.rare.decision.charAt(0).toLowerCase()}${FQ.rare.decision.slice(1)}`))), 'decision-rare');
      h.rarePanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'rare-change' }, [h.candRow, h.copies, h.risk, h.rec, h.rareDecision]);

      const edits = (n) => el('div', { class: 'w12-chips' }, COPIES.map((c) => el('span', { class: `w12-chip w12-chip--${n}` }, `edit ${c.where}`)));
      h.recSmall = cue(api, card([title('Debt record'), el('p', { class: 'w12-body' }, nb(`Shortcut: ${REC.shortcut}`)), el('p', { class: 'w12-body', style: 'margin-top:4px' }, nb(`Trigger: ${REC.trigger}`))], 'is-violet'), 'debt-record-summary');
      h.freqCmp = cue(api, rv(el('div', { class: 'w12-grid w12-two' }, [
        card([title(FQ.rare.label), el('p', { class: 'w12-body', style: 'margin-bottom:8px' }, 'Each change: the same three edits, now and then.'), edits('muted')]),
        card([title(FQ.frequent.label), el('p', { class: 'w12-body', style: 'margin-bottom:8px' }, 'Each change: the same three edits, again and again.'), edits('warn'), el('p', { class: 'w12-body w12-warn', style: 'margin-top:8px' }, '… at every change')], 'is-focus'),
      ])), 'frequency-compare');
      h.freqDecision = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, nb(FQ.frequent.decision))), 'decision-frequent');
      h.uncertain = cue(api, rv(el('div', { class: 'w12-note w12-note--violet' }, DEBT.uncertainty_note)), 'uncertainty');
      h.freqPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'frequent-change' }, [h.recSmall, h.freqCmp, h.freqDecision, h.uncertain]);
      h.st = cue(api, status('Three candidates for the debt label'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [h.rarePanel, h.freqPanel, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      if (v.conditionId === 'rare-change') {
        const order = [2, 0, 1]; // copies, formatter, defect
        h.cands.forEach((c, i) => {
          const at = order.indexOf(i) + 1;
          show(c.verdict, st >= at);
          c.classList.toggle('is-violet', i === 2 && st >= 1);
          c.classList.toggle('is-dim', i !== 2 && st >= 4);
        });
        h.candRow.hidden = st >= 8;
        show(h.copies, st >= 4); h.copies.hidden = st >= 8;
        h.copyRows.forEach((r, i) => show(r, st >= 4 + i));
        show(h.risk, st >= 7); h.risk.hidden = st >= 8;
        show(h.rec, st >= 8); h.rec.hidden = st < 8;
        show(h.rareDecision, st >= 9); h.rareDecision.hidden = st < 8;
        const S = [
          ['Three candidates; decide which one carries interest', 'warn'],
          ['Copied rule: a named future cost at every R-02 change', 'violet'],
          ['Untidy formatter: no future cost named', 'warn'],
          ['121-minute defect: a correction, not debt', 'warn'],
          [`Copy 1: ${COPIES[0].where}`, 'violet'],
          [`Copy 2: ${COPIES[1].where}`, 'violet'],
          [`Copy 3: ${COPIES[2].where}; three edits per change`, 'violet'],
          ['Risk: the copies drift apart', 'bad'],
          ['The record states cost, trigger and repayment', 'violet'],
          ['Rare change: record it and revisit at the next R-02 change', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st >= 1 && st <= 3) { pulse(api, h.cands[[2, 0, 1][st - 1]].verdict); glow(api, h.cands[[2, 0, 1][st - 1]], st === 1 ? VIOLET : AMBER); }
        if (st >= 4 && st <= 6) { pulse(api, h.copyRows[st - 4]); glow(api, h.copyRows[st - 4], VIOLET); }
        if (st === 7) { pulse(api, h.risk); glow(api, h.risk, RED); }
        if (st === 8) h.rec.querySelectorAll('dd').forEach((d, i) => pulse(api, d, i * 70));
        if (st === 9) pulse(api, h.rareDecision);
      } else {
        show(h.freqCmp, st >= 1);
        h.recSmall.querySelector('p').replaceChildren(...nb(st >= 1 ? `Interest: ${REC.interest}` : `Shortcut: ${REC.shortcut}`));
        show(h.freqDecision, st >= 2);
        show(h.uncertain, st >= 3);
        const S = [
          ['Same debt record; R-02 is now expected to change often', 'warn'],
          ['The three-edit interest repeats at every change', 'bad'],
          ['Repay now: one Policy rule for all three callers', 'ok'],
          ['The estimate is uncertain; other risks may come first', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) h.freqCmp.querySelectorAll('.w12-chip--warn').forEach((c, i) => pop(api, c, i * 120));
        if (st === 2) pulse(api, h.freqDecision);
        if (st === 3) pulse(api, h.uncertain);
      }
    },
    print: [
      { title: 'Untidy code, a defect, and a debt item', condition: 'rare-change', state: 7,
        note: `Answer to the question: ${answerText(P4a)}. ${CAND.map((c) => `${c.label}: ${lower1(c.verdict)}.`).join(' ')}` },
      { title: 'The debt record with its trigger', condition: 'rare-change', state: 9,
        note: `${FQ.rare.label}: ${lower1(FQ.rare.decision)} No monetary total is attached; the record names cost, trigger and evidence.` },
      { title: 'Frequent policy changes', condition: 'frequent-change', state: 3, principle: true,
        note: `Answer: ${answerText(P4b)}. ${FQ.frequent.decision} ${DEBT.uncertainty_note}` },
    ],
  };

  // ================================================================== Scene 5: prioritize-by-consequence (Anchor)
  const ITEMS = PRI.items.map((it) => it.item);
  const PROPS = [
    { key: 'complaints', label: 'Complaints', get: (it) => PRID.complaints[it.item] },
    { key: 'impact', label: 'User impact', get: (it) => it.impact },
    { key: 'exposure', label: 'Exposure', get: (it) => it.exposure },
    { key: 'frequency', label: 'Frequency', get: (it) => it.frequency },
    { key: 'uncertainty', label: 'Uncertainty', get: (it) => it.uncertainty },
    { key: 'reversibility', label: 'Reversibility', get: (it) => PRID.reversibility[it.item] },
  ];
  const CHG = PRID.changed_values;
  const orderOf = (id) => (id === 'public' ? PRI.changed_conditions[0].order : id === 'unsupported' ? PRI.changed_conditions[1].order : PRI.baseline_order);
  const P5a = predict('The display inconsistency draws the most complaints. Does it go first?', [
    'Yes: the loudest goes first',
    'Yes: it reaches every user',
    'Not before comparing consequences',
  ], 2);
  const P5b = predict('The authorization flaw becomes reachable from a public path. What changes?', [
    'Same order; act on it now',
    'The display issue moves first',
    'Nothing: impact was already high',
  ], 0);
  const P5c = predict('The fictional dependency loses support. Where does its update path move?', [
    'Down: only maintainers feel it',
    'To first: no more fixes arrive',
    'Off the list: it is abandoned',
  ], 1);
  const shortName = (item) => upper1(item);
  const boldHead = (r) => { const k = r.indexOf(': '); return `**${r.slice(0, k)}:** ${r.slice(k + 2)}`; };

  const priorityScene = {
    id: 'prioritize-by-consequence',
    role: 'anchor',
    heading: 'Which maintenance need goes first, and why?',
    lead: 'Compare four needs by consequence and evidence, one property at a time.',
    principle: 'Maintenance priority should respond to consequences and evidence, with assumptions open to revision.',
    principleShort: 'Fix what matters most first, not what is loudest.',
    conditions: [
      {
        id: 'baseline',
        baseline: true,
        label: 'Internal path; dependency still supported',
        short: 'Baseline',
        states: [
          ask(P5a, 'Complaints are what you hear first.'),
          reveal(P5a, `**User impact:** ${PRI.items[0].impact} for the flaw, ${PRI.items[1].impact} for the display issue.`),
          { caption: `**Exposure:** the flaw sits on an ${PRI.items[0].exposure.replace(/^low: /, '')}; the display issue reaches ${PRI.items[1].exposure}.` },
          { caption: `**Frequency:** the display issue is ${PRI.items[1].frequency}; the flaw is ${PRI.items[0].frequency}.` },
          { caption: `**Uncertainty:** only the dependency update path is ${PRI.items[2].uncertainty}.` },
          { caption: `**Reversibility:** for the flaw, ${PRID.reversibility[ITEMS[0]].replace(/^hard: /, '')}.` },
          { caption: boldHead(PRID.baseline_rationale[0]) },
          { caption: boldHead(PRID.baseline_rationale[1]) },
          { caption: boldHead(PRID.baseline_rationale[2]) },
          { caption: boldHead(PRID.baseline_rationale[3]) },
        ],
      },
      {
        id: 'public',
        label: 'The authorization flaw is on a public path',
        short: 'Public path',
        states: [
          ask(P5b, 'Same four needs, one changed fact.'),
          reveal(P5b, '**The order holds:** the authorization flaw stays first, and its fix becomes immediate.'),
          { caption: `**Reason:** ${PRID.condition_rationale.public}` },
        ],
      },
      {
        id: 'unsupported',
        label: 'The dependency loses support (fictional)',
        short: 'No support',
        states: [
          ask(P5c, 'Same four needs, one changed fact.'),
          reveal(P5c, '**The update path moves to first;** the authorization flaw stays urgent, second.'),
          { caption: '**Reason:** no further fixes will arrive. The assumptions stay open to revision.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const head = el('tr', {}, [el('th', { scope: 'col' }, ''), ...PRI.items.map((it, i) => cue(api, el('th', { scope: 'col', class: 'need' }, shortName(it.item)), `need-${i + 1}`))]);
      h.propRows = PROPS.map((p) => {
        const cells = PRI.items.map((it, i) => cue(api, el('td', {}, ''), `${p.key}-${i + 1}`));
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, p.label), ...cells]), `row-${p.key}`);
        tr.cells_ = cells;
        return tr;
      });
      h.rankCells = PRI.items.map((it, i) => cue(api, el('td', { class: 'rank' }, el('span', { class: 'w12-rank is-open' }, '?')), `rank-${i + 1}`));
      const rankRow = cue(api, el('tr', {}, [el('th', { scope: 'row' }, 'Order'), ...h.rankCells]), 'row-order');
      h.table = cue(api, card([
        el('table', { class: 'w12-table w12-port', 'aria-label': 'Four maintenance needs compared by consequence' }, [
          el('colgroup', {}, [el('col', { style: 'width:190px' }), ...PRI.items.map(() => el('col', {}))]),
          el('thead', {}, head),
          el('tbody', {}, [...h.propRows, rankRow]),
        ]),
      ]), 'portfolio');
      h.orderList = el('ol', { class: 'w12-order' });
      h.orderItems = {};
      ITEMS.forEach((item, i) => {
        const li = cue(api, el('li', {}, [el('span', { class: 'w12-rank' }, String(i + 1)), el('span', {}, '')]), `reason-${i + 1}`);
        h.orderItems[item] = li;
      });
      h.orderCard = cue(api, rv(card([h.orderList])), 'reasoned-order');
      h.st = cue(api, status('Complaints first'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [h.table, h.orderCard, el('div', { style: 'flex:1' }), h.st]));
      h.prevOrder = null;
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const id = v.conditionId;
      const order = orderOf(id);
      // property rows
      PROPS.forEach((p, r) => {
        const visible = id !== 'baseline' || st >= r;
        h.propRows[r].cells_.forEach((td, i) => {
          const it = PRI.items[i];
          let val = p.get(it);
          let changed = false;
          if (id === 'public' && it.item === CHG.public.item && p.key === CHG.public.field) { val = CHG.public.value; changed = true; }
          if (id === 'unsupported' && it.item === CHG.unsupported.item && p.key === CHG.unsupported.field) { val = CHG.unsupported.value; changed = true; }
          td.textContent = visible ? val : '';
          td.className = changed ? 'is-focus' : '';
          if (changed && st === 0) pop(api, td);
        });
        h.propRows[r].classList.toggle('is-focus', id === 'baseline' && st === r && st >= 1);
        if (id === 'baseline' && st === r && st >= 1) h.propRows[r].cells_.forEach((td, i) => pulse(api, td, i * 70));
      });
      // ranks
      const rankShown = (k) => (id === 'baseline' ? st >= 6 + k : st >= 1);
      PRI.items.forEach((it, i) => {
        const k = order.indexOf(it.item);
        const span = h.rankCells[i].firstChild;
        const on = rankShown(k);
        span.className = `w12-rank${on ? '' : ' is-open'}`;
        span.textContent = on ? String(k + 1) : '?';
        if (on && ((id === 'baseline' && st === 6 + k) || (id !== 'baseline' && st === 1))) pop(api, span);
      });
      // reasoned order list
      const reasons = id === 'baseline' ? PRID.baseline_rationale : null;
      const lis = order.map((item, k) => {
        const li = h.orderItems[item];
        li.firstChild.textContent = String(k + 1);
        let txt = '';
        if (id === 'baseline') txt = st >= 6 + k ? reasons[k] : shortName(item);
        else if (id === 'public') txt = st >= 2 && k === 0 ? `${shortName(item)}: ${lower1(PRID.condition_rationale.public)}` : shortName(item);
        else txt = st >= 2 && k === 0 ? `${PRID.condition_rationale.unsupported.split('. ')[0]}.` : shortName(item);
        li.lastChild.replaceChildren(...nb(txt));
        const shown = id === 'baseline' ? st >= 6 + k : st >= 1;
        li.style.visibility = shown ? 'visible' : 'hidden';
        return li;
      });
      show(h.orderCard, id === 'baseline' ? st >= 6 : st >= 1);
      // glide rows to their new place
      const before = new Map(lis.map((li) => [li, li.getBoundingClientRect().top]));
      h.orderList.replaceChildren(...lis);
      if (h.prevOrder && h.prevOrder.join() !== order.join()) lis.forEach((li) => slideY(api, li, before.get(li) - li.getBoundingClientRect().top));
      h.prevOrder = order.slice();
      if (id === 'baseline' && st >= 6) pulse(api, lis[st - 6]);
      if (id !== 'baseline' && st === 2) { pulse(api, lis[0]); glow(api, lis[0], id === 'public' ? RED : GREEN); }
      let S;
      if (id === 'baseline') {
        S = [
          ['Complaints are known; consequences are not compared yet', 'warn'],
          ['Impact: high for the authorization flaw, low for the display issue', 'violet'],
          ['Exposure: internal path for the flaw, all users for the display', 'violet'],
          ['Frequency: constant display issue, rare flaw', 'violet'],
          ['Uncertainty: high only for the dependency path', 'violet'],
          ['Reversibility: the flaw is hard to undo', 'bad'],
          ['First: the authorization flaw', 'ok'],
          ['Second: the fragile dependency update path', 'ok'],
          ['Third: the display inconsistency', 'ok'],
          ['Fourth: the slow infrequent report', 'ok'],
        ][st];
      } else if (id === 'public') {
        S = [['Exposure is now a public path; order still open', 'warn'], ['Same order; the authorization fix is immediate', 'bad'], ['Public exposure raises urgency, not the order', 'ok']][st];
      } else {
        S = [['The dependency gets no further fixes; order still open', 'warn'], ['The dependency path moves to first', 'bad'], ['New order with open assumptions', 'ok']][st];
      }
      h.st.set(S[0], S[1]);
    },
    print: [
      { title: 'Four needs compared one property at a time', condition: 'baseline', state: 9,
        note: `Answer to the question: ${answerText(P5a)}. Baseline order: ${PRI.baseline_order.join(' → ')}. No numeric score is used; each place has a stated reason.` },
      { title: 'Changed exposure of the authorization flaw', condition: 'public', state: 2,
        note: `Answer: ${answerText(P5b)}. ${upper1(PRI.changed_conditions[0].label)}: ${lower1(PRID.condition_rationale.public)}` },
      { title: 'The fictional dependency loses support', condition: 'unsupported', state: 2, principle: true,
        note: `Answer: ${answerText(P5c)}. Order: ${PRI.changed_conditions[1].order.join(' → ')}. ${PRID.condition_rationale.unsupported} ${PRID.scenario_note}` },
    ],
  };

  // ================================================================== Scene 6: dependency-and-interface-retirement (Bridge)
  const CONS = RET.consumers;
  const P6a = predict('The removal date was announced a month ago. Are consumers ready?', [
    'Yes: every consumer was told',
    'Unknown: check who still calls it',
    'Yes, once the date passes',
  ], 1);
  const P6b = predict('Migration is verified and a fallback tested. What still needs a decision?', [
    'Nothing: delete it all today',
    'A new announcement date',
    'What to keep, and for what',
  ], 2);
  const consumerOrder = [2, 0, 1, 3]; // door display, web app, export, monthly report

  const retireScene = {
    id: 'dependency-and-interface-retirement',
    role: 'bridge',
    heading: 'When can the old booking interface be switched off?',
    lead: 'Attach usage evidence, communication, transition support and removal conditions to the old interface.',
    principle: 'Retirement requires evidence about remaining dependence and an intentional treatment of data and recovery.',
    principleShort: 'Remove something only when no one still depends on it.',
    conditions: [
      {
        id: 'announced',
        baseline: true,
        label: 'Removal announced; usage still observed',
        short: 'Announced',
        states: [
          ask(P6a, 'Removal is announced to every consumer.'),
          reveal(P6a, `**Usage evidence:** the ${CONS[2].name} ${CONS[2].baseline}.`),
          { caption: `**${CONS[0].name}:** ${CONS[0].baseline}.` },
          { caption: `**${CONS[1].name}:** ${CONS[1].baseline}.` },
          { caption: `**${CONS[3].name}:** ${CONS[3].baseline}.` },
          { caption: `**Observation window:** ${RET.observation_window.baseline.charAt(0).toLowerCase()}${RET.observation_window.baseline.slice(1)}.` },
          { caption: '**Not ready:** an old client remains and the window is incomplete. Recall the matrix: an old reader fails on a new-only record.' },
        ],
      },
      {
        id: 'verified',
        label: 'Migration verified; fallback tested',
        short: 'Verified',
        states: [
          ask(P6b, 'Every readiness condition is met.'),
          reveal(P6b, `**Keep for a purpose:** ${RET.retention[0].what.toLowerCase()}, for ${RET.retention[0].purpose}.`),
          { caption: `**${RET.retention[1].what}:** kept for ${RET.retention[1].purpose}.` },
          { caption: '**Open policy questions** stay explicit here; this example answers none of them.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.iface = cue(api, card([title('Old interface'), el('p', { class: 'w12-big', style: 'font-size:24px' }, nb(RET.old_interface))], 'is-focus'), 'old-interface');
      h.comm = cue(api, card([title('Communication'), el('p', { class: 'w12-body' }, RET.communication)]), 'communication');
      h.support = cue(api, card([title('Transition support'), el('p', { class: 'w12-body' }, nb(upper1(RET.transition_support)))]), 'transition-support');
      h.ret = cue(api, rv(card([
        title('Kept, each for a stated purpose'),
        el('ul', { class: 'w12-list' }, RET.retention.map((r, i) => cue(api, rv(el('li', {}, [mark('ok'), el('span', {}, [el('b', {}, `${r.what}: `), r.purpose])])), `retention-${i + 1}`))),
      ], 'is-ok')), 'retention');
      h.retItems = Array.from(h.ret.querySelectorAll('li'));
      h.questions = cue(api, rv(card([
        title('Open policy questions'),
        el('ul', { class: 'w12-list' }, RET.open_policy_questions.map((q) => el('li', {}, [mark('open'), el('span', {}, q)]))),
      ], 'is-violet')), 'policy-questions');
      h.left = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [h.iface, h.comm, h.support, h.ret, h.questions]);

      h.consRows = CONS.map((c, i) => {
        const td = el('td', {}, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, c.name), td]), `consumer-${i + 1}`);
        tr.val = td;
        return tr;
      });
      h.usage = cue(api, card([
        title('Usage evidence'),
        el('table', { class: 'w12-table', 'aria-label': 'Which consumers still read the old interface' }, [thead(['Consumer', 'What it reads']), el('tbody', {}, h.consRows)]),
      ]), 'usage-evidence');
      h.windowNote = cue(api, rv(el('div', { class: 'w12-note w12-note--warn' }, '')), 'observation-window');
      h.right = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [h.usage, h.windowNote]);

      h.readyItems = RET.readiness_conditions.map((c, i) => {
        const m = mark('open');
        const t = el('span', {}, '');
        const node = cue(api, el('div', { class: 'w12-check' }, [m, t]), `readiness-${i + 1}`);
        node.set = (kind, txt) => {
          m.className = `w12-mark is-${kind}`; m.textContent = kind === 'ok' ? '✓' : kind === 'bad' ? '×' : '?';
          node.className = `w12-check ${kind === 'ok' ? 'is-ok' : kind === 'bad' ? 'is-bad' : ''}`;
          t.replaceChildren(el('b', {}, `${c.condition}: `), ...nb(txt));
        };
        return node;
      });
      h.ready = cue(api, rv(card([title('Removal conditions'), el('div', { class: 'w12-grid w12-two', style: 'gap:8px' }, h.readyItems)])), 'removal-conditions');
      h.st = cue(api, status('Removal is announced'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [
        el('div', { class: 'w12-grid', style: 'grid-template-columns:520px minmax(0,1fr);gap:14px;align-items:start' }, [h.left, h.right]),
        h.ready, el('div', { style: 'flex:1' }), h.st,
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      if (v.conditionId === 'announced') {
        h.iface.hidden = false; h.comm.hidden = false; h.support.hidden = false;
        h.ret.hidden = true; h.questions.hidden = true;
        consumerOrder.forEach((ci, k) => {
          const on = st >= k + 1;
          h.consRows[ci].val.replaceChildren(...nb(on ? CONS[ci].baseline : '?'));
          h.consRows[ci].className = on && ci === 2 ? 'is-bad' : on && ci === 3 ? 'is-focus' : '';
          if (st === k + 1) pulse(api, h.consRows[ci]);
        });
        h.windowNote.replaceChildren(...nb(`Observation window: ${RET.observation_window.baseline.charAt(0).toLowerCase()}${RET.observation_window.baseline.slice(1)}`));
        h.windowNote.className = 'w12-note w12-note--warn rv rv--rise';
        show(h.windowNote, st >= 5);
        show(h.ready, st >= 6);
        h.readyItems.forEach((n, i) => n.set('bad', RET.readiness_conditions[i].baseline.replace(/^unmet: /, '')));
        const S = [
          ['Removal announced; who still uses the old interface?', 'warn'],
          [`${CONS[2].name}: still reads durationMinutes`, 'bad'],
          [`${CONS[0].name}: on start and end`, 'ok'],
          [`${CONS[1].name}: on start and end`, 'ok'],
          [`${CONS[3].name}: not seen yet`, 'warn'],
          ['Two weeks observed; a monthly consumer can hide', 'warn'],
          ['Not ready: four removal conditions unmet', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 5) pulse(api, h.windowNote);
        if (st === 6) h.readyItems.forEach((n, i) => pulse(api, n, i * 90));
      } else {
        h.iface.hidden = st >= 1; h.comm.hidden = true; h.support.hidden = true;
        h.ret.hidden = st < 1; h.questions.hidden = st < 1;
        show(h.ret, st >= 1); h.retItems.forEach((li, i) => show(li, st >= i + 1));
        show(h.questions, st >= 3);
        CONS.forEach((c, i) => { h.consRows[i].val.replaceChildren(...nb(c.verified)); h.consRows[i].className = 'is-ok'; });
        h.windowNote.replaceChildren(...nb(`Observation window: ${RET.observation_window.verified.charAt(0).toLowerCase()}${RET.observation_window.verified.slice(1)}`));
        h.windowNote.className = 'w12-note w12-note--ok rv rv--rise is-shown';
        show(h.ready, true);
        h.readyItems.forEach((n, i) => n.set('ok', RET.readiness_conditions[i].verified));
        const S = [
          ['Every removal condition is met', 'ok'],
          [`Booking records kept for ${RET.retention[0].purpose}`, 'ok'],
          ['Access logs kept only until the fallback period ends', 'ok'],
          ['Retention length and access remain open policy questions', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1 || st === 2) pulse(api, h.retItems[st - 1]);
        if (st === 3) pulse(api, h.questions);
      }
    },
    print: [
      { title: 'Readiness conditions and what remains unknown', condition: 'announced', state: 6,
        note: `Answer to the question: ${answerText(P6a)}. ${CONS.map((c) => `${c.name}: ${c.baseline}`).join('; ')}. Observation window: ${lower1(RET.observation_window.baseline)}.` },
      { title: 'Verified migration, tested fallback and retained data', condition: 'verified', state: 3, principle: true,
        note: `Answer: ${answerText(P6b)}. ${RET.retention.map((r) => `${r.what}: kept for ${r.purpose}`).join('; ')}. Open policy questions: ${RET.open_policy_questions.join(' ')}` },
    ],
  };

  // ================================================================== Scene 7: resource-per-useful-outcome (Bridge)
  const PER_BEFORE = RES.expected_reads_per_success_before;
  const PER_AFTER = RES.expected_reads_per_success_after;
  const SV = RESD.stale_variant;
  const P7a = predict(`Reads fall from ${fmtInt(RES.before_storage_reads)} to ${fmtInt(RES.after_storage_reads)} for ${RES.successful_searches} searches. Is that an improvement?`, [
    'Only if the same promise holds',
    'Yes: fewer reads is always better',
    'Only if each read is faster',
  ], 0);
  const P7b = predict('Serving cached results past the freshness limit cuts reads further. Better?', [
    'Yes: the number improved',
    'Yes, if the cache is fast',
    'No: the search breaks its promise',
  ], 2);

  const resourceScene = {
    id: 'resource-per-useful-outcome',
    role: 'bridge',
    heading: 'Is a search that reads less always better?',
    lead: 'Count storage reads per successful search, with the correctness and freshness conditions beside the bars.',
    principle: 'Compare resource use per useful outcome under equivalent requirements, and label proxies honestly.',
    principleShort: 'Count resources per useful result, and name what you measured.',
    conditions: [
      {
        id: 'same-promise',
        baseline: true,
        label: 'Same correctness and freshness for both',
        short: 'Same promise',
        states: [
          ask(P7a, `Same ${RES.successful_searches} successful searches.`),
          reveal(P7a, '**Same promise first:** availability, the R-01 check and freshness must hold in both.'),
          { caption: `**Before:** ${fmtInt(RES.before_storage_reads)} reads for ${RES.successful_searches} successful searches: ${PER_BEFORE} per successful search.` },
          { caption: `**After:** ${fmtInt(RES.after_storage_reads)} reads for ${RES.successful_searches} successful searches: ${PER_AFTER} per successful search.` },
          { caption: `**${PER_BEFORE} to ${PER_AFTER}:** an ${fmtPct(RES.expected_reduction_fraction)} reduction under the same stated conditions.` },
          { caption: `**How:** ${RESD.mechanism.charAt(0).toLowerCase()}${RESD.mechanism.slice(1)}.` },
          { caption: '**Reads are a proxy, not measured emissions.** No SCI score is calculated here.', principle: true },
        ],
      },
      {
        id: 'stale-cache',
        label: SV.label,
        short: 'Stale cache',
        states: [
          ask(P7b, 'Same searches, older cached answers.'),
          reveal(P7b, '**Stale result:** search shows C101 at 10:00 as free after B-001 was confirmed.'),
          { caption: `**Fewer reads again:** ${SV.reads}. The count looks better.` },
          { caption: `**The R-01 check still holds.** ${SV.authoritative}.` },
          { caption: 'A cheaper search that shows wrong availability is not a useful outcome.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const barRow = (label, name) => {
        const bar = el('div', { class: 'w12-bar' }, '');
        const val = el('span', { class: 'w12-barval' }, '');
        const row = cue(api, el('div', { class: 'w12-barrow' }, [el('span', { class: 'w12-barlbl' }, label), el('div', { class: 'w12-bartrack' }, [bar, val])]), name);
        row.bar = bar; row.val = val;
        return row;
      };
      h.bBefore = barRow('Before', 'bar-before');
      h.bAfter = barRow('After', 'bar-after');
      h.bStale = barRow('Stale cache', 'bar-stale');
      const trow = (cells, name) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, cells[0]), ...cells.slice(1).map((c) => el('td', { class: 'num' }, c))])), name);
      h.tBefore = trow(['Before', fmtInt(RES.before_storage_reads), String(RES.successful_searches), String(PER_BEFORE)], 'table-before');
      h.tAfter = trow(['After', fmtInt(RES.after_storage_reads), String(RES.successful_searches), String(PER_AFTER)], 'table-after');
      h.tStale = trow(['Stale cache', 'not counted', String(RES.successful_searches), 'below 2'], 'table-stale');
      h.reduction = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, [el('b', {}, `${fmtPct(RES.expected_reduction_fraction)} fewer reads per successful search`), ` (${PER_BEFORE} \u2192 ${PER_AFTER}) under the same conditions`])), 'reduction');
      h.barCard = cue(api, card([
        title('Storage reads per successful search'),
        el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [h.bBefore, h.bAfter, h.bStale]),
        el('table', { class: 'w12-table', style: 'margin-top:10px', 'aria-label': 'Storage reads, successful searches and reads per successful search' }, [
          thead(['Version', { label: 'Reads', cls: 'num' }, { label: 'Searches', cls: 'num' }, { label: 'Per search', cls: 'num' }]),
          el('tbody', {}, [h.tBefore, h.tAfter, h.tStale]),
        ]),
      ]), 'bars');
      h.condRows = RESD.conditions_fixed.map((c, i) => {
        const marks = el('span', { class: 'w12-body', style: 'display:flex;gap:16px;margin-top:4px' }, '');
        marks.style.cssText = 'display:flex;gap:14px;margin:0 0 0 auto';
        const node = cue(api, el('div', { class: 'w12-check', style: 'flex-direction:column;gap:0' }, [el('div', { style: 'display:flex;align-items:baseline;gap:10px;width:100%' }, [el('b', {}, c.name), marks]), el('span', { class: 'w12-body' }, nb(c.detail))]), `condition-${i + 1}`);
        node.marks = marks;
        return node;
      });
      h.condCard = cue(api, card([title('Held fixed beside the bars'), el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:8px' }, h.condRows)]), 'fixed-conditions');
      h.proxy = cue(api, rv(el('div', { class: 'w12-note w12-note--violet' }, [el('b', {}, 'Resource proxy. '), RESD.proxy_label.replace(/^Reads per successful search are a resource proxy\. /, ''), ` A carbon claim also needs ${RESD.carbon_needs.items.join(', ')} (${RESD.carbon_needs.source}).`])), 'proxy-label');
      h.mech = cue(api, rv(el('div', { class: 'w12-note' }, [el('b', {}, 'How the reads fell: '), RESD.mechanism, '.'])), 'mechanism');
      h.staleNote = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(`${SV.failure}.`))), 'stale-result');
      h.authNote = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, nb(`${SV.authoritative}.`))), 'authoritative-check');
      h.st = cue(api, status('Same successful searches'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:10px' }, [
        el('div', { class: 'w12-grid', style: 'grid-template-columns:720px minmax(0,1fr);gap:14px;align-items:start' }, [h.barCard, h.condCard]),
        h.reduction, h.mech, h.proxy, h.staleNote, h.authNote, el('div', { style: 'flex:1' }), h.st,
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setBar = (row, frac, txt, cls, animate) => {
        row.bar.style.width = frac ? `${Math.max(frac * 100, 3)}%` : '0%';
        row.bar.className = `w12-bar ${cls || ''}`.trim();
        row.bar.style.visibility = frac ? 'visible' : 'hidden';
        row.val.textContent = txt;
        row.val.style.left = frac > 0.6 ? '16px' : frac ? `calc(${Math.max(frac * 100, 3)}% + 14px)` : '14px';
        if (animate) growX(api, row.bar);
      };
      const setMarks = (all) => h.condRows.forEach((r, i) => {
        const states = typeof all === 'function' ? all(i) : all;
        r.marks.replaceChildren(...states.map(([lbl, k]) => el('span', { class: `w12-${k === 'ok' ? 'ok' : k === 'bad' ? 'bad' : 'muted'}`, style: 'font-weight:700;white-space:nowrap' }, `${lbl} ${k === 'ok' ? '✓' : k === 'bad' ? '×' : '?'}`)));
        const bad = states.some(([, k]) => k === 'bad');
        r.className = `w12-check ${bad ? 'is-bad' : states.every(([, k]) => k === 'ok') ? 'is-ok' : ''}`;
      });
      if (v.conditionId === 'same-promise') {
        setBar(h.bBefore, st >= 2 ? 1 : 0, st >= 2 ? `${PER_BEFORE} per successful search` : '?', '', st === 2);
        setBar(h.bAfter, st >= 3 ? PER_AFTER / PER_BEFORE : 0, st >= 3 ? `${PER_AFTER} per successful search` : '?', 'is-ok', st === 3);
        h.bStale.hidden = true; h.tStale.hidden = true;
        show(h.tBefore, st >= 2); show(h.tAfter, st >= 3);
        setMarks(st >= 1 ? [['Before', 'ok'], ['After', 'ok']] : [['Before', 'open'], ['After', 'open']]);
        show(h.reduction, st >= 4); h.reduction.hidden = false;
        show(h.mech, st >= 5); h.mech.hidden = false;
        show(h.proxy, st >= 6); h.proxy.hidden = false;
        h.staleNote.hidden = true; h.authNote.hidden = true;
        const S = [
          ['Same searches; are the two versions comparable?', 'warn'],
          ['Both versions keep the same correctness and freshness', 'ok'],
          [`Before: ${PER_BEFORE} reads per successful search`, 'violet'],
          [`After: ${PER_AFTER} reads per successful search`, 'violet'],
          [`${fmtPct(RES.expected_reduction_fraction)} fewer reads per successful search, same promise`, 'ok'],
          ['Fewer repeated reads, cache inside the freshness contract', 'ok'],
          ['A labeled resource proxy: no emissions figure', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) h.condRows.forEach((r, i) => pulse(api, r, i * 90));
        if (st === 2) pulse(api, h.tBefore);
        if (st === 3) pulse(api, h.tAfter);
        if (st === 4) { pulse(api, h.reduction); glow(api, h.reduction, GREEN); }
        if (st === 5) pulse(api, h.mech);
        if (st === 6) pulse(api, h.proxy);
      } else {
        setBar(h.bBefore, 1, `${PER_BEFORE} per successful search`, '', false);
        setBar(h.bAfter, PER_AFTER / PER_BEFORE, `${PER_AFTER} per successful search`, 'is-ok', false);
        h.bStale.hidden = false; h.tStale.hidden = false;
        setBar(h.bStale, st >= 2 ? 0.08 : 0, st >= 2 ? SV.reads : '?', 'is-bad', st === 2);
        show(h.tBefore, true); show(h.tAfter, true); show(h.tStale, st >= 2);
        // the stale variant breaks availability and freshness; the authoritative R-01 check still holds (shown at its own Step)
        setMarks((i) => [['Before', 'ok'], ['After', 'ok'], ['Stale', i === 1 ? (st >= 3 ? 'ok' : 'open') : (st >= 1 ? 'bad' : 'open')]]);
        h.reduction.hidden = true; h.mech.hidden = true; h.proxy.hidden = true;
        h.staleNote.hidden = false; h.authNote.hidden = false;
        show(h.staleNote, st >= 1);
        show(h.authNote, st >= 3);
        const S = [
          ['Same searches, answered from older cached results', 'warn'],
          ['Freshness broken: the search shows a booked slot as free', 'bad'],
          ['The read count falls again', 'warn'],
          ['R-01 still rejects the conflicting booking', 'ok'],
          ['A smaller number with a broken promise is no improvement', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pulse(api, h.staleNote); glow(api, h.condRows[2], RED); }
        if (st === 2) pulse(api, h.tStale);
        if (st === 3) pulse(api, h.authNote);
        if (st === 4) { pulse(api, h.bStale); glow(api, h.condRows[0], RED); }
      }
    },
    print: [
      { title: 'Counts, denominators and fixed conditions', condition: 'same-promise', state: 6, principle: true,
        note: `Answer to the question: ${answerText(P7a)}. ${fmtInt(RES.before_storage_reads)} reads / ${RES.successful_searches} successful searches = ${PER_BEFORE}; ${fmtInt(RES.after_storage_reads)} / ${RES.successful_searches} = ${PER_AFTER}; ${fmtPct(RES.expected_reduction_fraction)} reduction under the same correctness and freshness conditions. ${RESD.proxy_label}` },
      { title: 'Fewer reads from stale results', condition: 'stale-cache', state: 4,
        note: `Answer: ${answerText(P7b)}. ${SV.failure}. ${SV.authoritative}. The freshness contract is broken, so these searches are not useful outcomes.` },
    ],
  };

  // ================================================================== Scene 8: evolution-record (Bridge)
  const ROWS = EVO.rows;
  const AF = EVO.assistant_file;
  const P8a = predict('A new maintainer joins halfway through. What lets them continue safely?', [
    'The original design diagram',
    'A record: done, pending, unknown',
    'The commit history alone',
  ], 1);
  const P8b = predict('Which document now misleads the next maintainer?', [
    'The \u201cmigration complete\u201d diagram',
    'The record updated today',
    'Neither: the code says it all',
  ], 0);
  const STATUS_LABEL = { completed: 'Completed', pending: 'Pending', uncertain: 'Uncertain' };

  const recordScene = {
    id: 'evolution-record',
    role: 'bridge',
    heading: 'What does the next maintainer need to continue this change?',
    lead: 'Keep one record of the transition in step with its actual state.',
    principle: 'Maintainability includes preserving enough shared understanding to continue a change responsibly.',
    principleShort: 'Write down where the change stands so others can continue.',
    conditions: [
      {
        id: 'current-record',
        baseline: true,
        label: 'Record kept in step with the transition',
        short: 'Current record',
        states: [
          ask(P8a, 'A maintainer joins mid-migration.'),
          reveal(P8a, '**Changed requirement:** completed, done and checked.'),
          { caption: '**Expand release:** completed. Writers write both forms.' },
          { caption: '**Correctness check:** completed. Sampled readers agree.' },
          { caption: '**Backfill of end:** pending. Known work, not done yet.' },
          { caption: '**Old readers left:** uncertain. The monthly report has not been seen yet.' },
          { caption: '**Rollback:** completed. Safe until contraction, not after it.' },
          { caption: '**Contraction:** pending. It waits for its three conditions.' },
          { caption: '**Three status words** let the next maintainer continue without guessing.' },
        ],
      },
      {
        id: 'changed-condition',
        label: 'One migration condition changes',
        short: 'Condition changes',
        states: [
          ask(P8b, 'The monthly report turns out to read durationMinutes.'),
          reveal(P8b, '**The obsolete diagram** still claims every reader moved and contraction is next.'),
          { caption: '**Record updated:** two old readers are now known, both pending.' },
          { caption: '**Contraction moves later:** both old readers must move first.' },
          { caption: `**${AF.name}** still describes the pre-migration state. An assistant would act on it.` },
          { caption: 'Updated with the record, the instruction file tells people and assistants the same facts.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.rows = ROWS.map((r, i) => {
        const val = el('td', {}, '');
        const stc = el('td', {}, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, r.field), val, stc]), `record-row-${i + 1}`);
        tr.val = val; tr.stc = stc;
        return tr;
      });
      h.table = cue(api, card([
        title('Evolution record · start and end replace durationMinutes'),
        el('table', { class: 'w12-table w12-tight', 'aria-label': 'Evolution record of the data transition' }, [
          el('colgroup', {}, [el('col', { style: 'width:250px' }), el('col', {}), el('col', { style: 'width:190px' })]),
          thead(['Item', 'Current state', 'Status']),
          el('tbody', {}, h.rows),
        ]),
      ]), 'evolution-record');
      h.legend = cue(api, rv(card([
        title('Status words'),
        el('div', { class: 'w12-chips' }, Object.entries(EVO.status_meaning).map(([k, m]) => el('span', { class: `w12-st is-${k}`, style: 'margin-right:18px' }, `${STATUS_LABEL[k]}: ${m}`))),
      ])), 'status-words');
      h.diagram = cue(api, rv(card([
        title(EVO.obsolete_diagram.title),
        el('ul', { class: 'w12-list' }, EVO.obsolete_diagram.claims.map((c) => el('li', {}, [mark('bad'), el('span', {}, c)]))),
        el('p', { class: 'w12-body w12-bad', style: 'margin-top:6px;font-weight:700' }, 'Obsolete: confident, and no longer true'),
      ], 'is-bad')), 'obsolete-diagram');
      h.file = cue(api, rv(card([
        title(`Assistant instructions · ${AF.name}`),
        el('div', { class: 'w12-file' }, [el('span', { class: 'old' }, nb(AF.stale_line)), el('span', { class: 'new rv' }, nb(AF.updated_line))]),
      ], 'is-focus')), 'assistant-file');
      h.fileNew = h.file.querySelector('.new');
      h.bottom = el('div', { class: 'w12-grid w12-two', style: 'align-items:start' }, [h.diagram, h.file]);
      h.st = cue(api, status('A maintainer joins mid-migration'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [h.table, h.legend, h.bottom, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setRow = (tr, value, status, on) => {
        tr.val.replaceChildren(...nb(on ? value : ''));
        tr.stc.replaceChildren(on ? el('span', { class: `w12-st is-${status}` }, STATUS_LABEL[status]) : el('span', { class: 'w12-muted' }, '?'));
      };
      if (v.conditionId === 'current-record') {
        ROWS.forEach((r, i) => {
          const on = st >= i + 1;
          setRow(h.rows[i], r.value, r.baseline, on);
          h.rows[i].className = st === i + 1 ? 'is-focus' : '';
          if (st === i + 1) pulse(api, h.rows[i]);
        });
        show(h.legend, st >= ROWS.length + 1); h.legend.hidden = false;
        if (st === ROWS.length + 1) pulse(api, h.legend);
        h.bottom.hidden = true;
        const S = [
          ['A maintainer joins mid-migration', 'warn'],
          ...ROWS.map((r) => [`${r.field}: ${r.baseline}`, r.baseline === 'completed' ? 'ok' : r.baseline === 'pending' ? 'warn' : 'violet']),
          ['Completed, pending and uncertain, each stated', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        ROWS.forEach((r, i) => {
          const upd = (r.field === 'Old readers left' && st >= 2) || (r.field === 'Contraction' && st >= 3);
          setRow(h.rows[i], upd ? r.changed_value : r.value, upd ? r.changed : r.baseline, true);
          const now = (r.field === 'Old readers left' && st === 2) || (r.field === 'Contraction' && st === 3);
          h.rows[i].className = now ? 'is-focus' : '';
          if (now) pop(api, h.rows[i].val);
        });
        h.legend.hidden = true;
        h.bottom.hidden = false;
        show(h.diagram, st >= 1);
        show(h.file, st >= 4);
        show(h.fileNew, st >= 5);
        const S = [
          ['One migration condition changes', 'warn'],
          ['The plan diagram claims a finished migration', 'bad'],
          ['Record: two old readers known, both pending', 'warn'],
          ['Record: contraction waits for both readers', 'warn'],
          [`${AF.name} still describes the pre-migration state`, 'bad'],
          ['The instruction file now matches the record', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pulse(api, h.diagram); glow(api, h.diagram, RED); }
        if (st === 4) pulse(api, h.file);
        if (st === 5) { pulse(api, h.fileNew); glow(api, h.file, GREEN); }
      }
    },
    print: [
      { title: 'Completed, pending and uncertain conditions', condition: 'current-record', state: 8,
        note: `Answer to the question: ${answerText(P8a)}. ${ROWS.map((r) => `${r.field}: ${r.value} (${STATUS_LABEL[r.baseline].toLowerCase()})`).join('; ')}.` },
      { title: 'One condition changes: diagram, record and instruction file', condition: 'changed-condition', state: 5, principle: true,
        note: `Answer: ${answerText(P8b)}. ${EVO.changed_condition}. The record now lists two pending old readers and a later contraction. ${AF.name} said: "${AF.stale_line}" It now says: "${AF.updated_line}"` },
    ],
  };

  const SCENES = [understandScene, safeScene, emcScene, debtScene, priorityScene, retireScene, resourceScene, recordScene];
  SCENES.forEach((sc) => sc.conditions.forEach((c) => c.states.forEach((st) => {
    if (st.caption) st.caption = protectIds(st.caption);
  })));
  SCENES.forEach(instantConditionChange);

  // ================================================================== Page 11: Principles
  const principles = {
    kind: 'page',
    id: 'principles',
    heading: 'Eight principles for changing a system people rely on',
    lead: 'Each principle summarizes the mechanism shown in its scene. Open a card to revisit the demonstration.',
    printRole: 'Principles',
    build(body, api) {
      const linkAttrs = (sc) => (api.record
        ? {
          class: 'w12-pcard', role: 'link', tabindex: '0', style: 'cursor:pointer',
          onclick: () => { location.hash = `#/${sc.id}`; },
          onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; },
        }
        : { class: 'w12-pcard', href: `#/${sc.id}` });
      body.append(el('div', { class: 'w12-pgrid' }, SCENES.map((sc, i) => cue(api, el('a', linkAttrs(sc), [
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

  // ================================================================== Page 12: Checks (Section 8 with answers)
  const CHECKS = [
    { q: 'When may the old representation be removed safely in the depicted transition?', a: 'After relevant consumers and stored data have migrated, compatibility evidence is sufficient, and recovery implications are understood.' },
    { q: 'Is fixing an incorrect boundary a pure refactoring?', a: 'No. It intentionally changes externally observable behavior to satisfy the rule.' },
    { q: 'What makes a debt item actionable?', a: 'A specific deferred cost or risk, the conditions that cause it, a possible change, and evidence for its priority.' },
    { q: 'What is the resource reduction in the declared fixture?', a: `Reads per successful search decrease from ${PER_BEFORE} to ${PER_AFTER}, an ${fmtPct(RES.expected_reduction_fraction)} reduction under the same stated conditions; this is not an emissions measurement.` },
    { q: 'Why does a successful backup job not settle migration recovery?', a: 'The data must be restorable and consistent, later writes must be accounted for, and the restoration interruption must meet the relevant requirement.' },
    { q: TRANSFER.question, a: TRANSFER.answer },
  ];
  const checks = {
    kind: 'page',
    id: 'checks',
    heading: 'Six checks: decide before opening each answer',
    lead: 'Answer from the scenes first. Question 6 applies the same reasoning to a desktop application.',
    printRole: 'Checks with answers',
    build(body, api) {
      const items = CHECKS.map((item, i) => {
        const answerNode = el('p', { class: 'qa-a', id: `w12-answer-${i + 1}`, hidden: '' }, nb(item.a));
        const button = cue(api, el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': answerNode.id }, [
          el('span', {}, `${i + 1}. ${item.q}`),
          el('span', { class: 'tw', 'aria-hidden': 'true' }, '+'),
        ]), `question-${i + 1}`);
        return { button, answerNode, li: el('li', { class: 'qa-item' }, [button, answerNode]) };
      });
      // one answer open at a time, so every opened answer stays readable on the page
      items.forEach((it) => it.button.addEventListener('click', () => {
        const open = it.button.getAttribute('aria-expanded') === 'true';
        items.forEach((o) => { o.button.setAttribute('aria-expanded', 'false'); o.answerNode.hidden = true; });
        if (!open) { it.button.setAttribute('aria-expanded', 'true'); it.answerNode.hidden = false; pulse(api, it.answerNode); }
      }));
      body.append(el('ol', { class: 'w12-qalist' }, items.map((it) => it.li)));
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

  // ================================================================== Page 13: Sources and handoff
  const TERMS = [
    ['Characterization check', 'A check that records what existing code does today, before a change.'],
    ['Refactoring', 'A structural change that keeps externally observable behavior the same.'],
    ['Bug fix', 'A change that alters an observable result on purpose to meet a requirement.'],
    ['Change surface', 'The parts of a system a change touches.'],
    ['Expand, migrate, contract', 'Add the new form beside the old, move data and readers, then remove the old form.'],
    ['Compatibility matrix', 'Which reader versions can read which record forms.'],
    ['Recovery point', 'The moment a backup represents; later writes are not in it.'],
    ['Technical debt', 'A shortcut with a named future cost, a trigger and a repayment path.'],
    ['Deprecation', 'An announced plan to remove an interface, before its removal.'],
    ['Resource proxy', 'A countable stand-in, such as storage reads, that is not energy or emissions.'],
    ['Evolution record', 'One record of a transition: done, pending and uncertain conditions.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK Guide V4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S23', 'Pramod Sadalage and Martin Fowler · Evolutionary Database Design', 'https://martinfowler.com/articles/evodb.html'],
    ['S24', 'Software Engineering at Google · What Is Software Engineering?', 'https://abseil.io/resources/swe-book/html/ch01.html'],
    ['S37', 'Green Software Foundation · Software Carbon Intensity (SCI) Specification', 'https://sci.greensoftware.foundation/'],
    ['S56', 'Google SRE · Data Integrity', 'https://sre.google/sre-book/data-integrity/'],
  ];
  const PRACTICE = 'Dated examples, 2026: Renovate and Dependabot propose dependency updates as reviewable changes; Flyway and Liquibase apply database migrations one step at a time; feature flags keep old and new paths switchable during a transition.';
  const CARRIED = [
    'The requirement: R-02 and the start and end booking form.',
    'The checks: boundary table, interval cases, compatibility matrix.',
    'The change rationale: why each step was taken, in the evolution record.',
    'The maintenance constraints: old readers, restore evidence, retirement conditions.',
  ];
  const HANDOFF = 'Does faster code generation change the evidence needed to accept a change?';
  const sources = {
    kind: 'page',
    id: 'sources',
    heading: 'The transition is recorded. What changes when code arrives faster?',
    lead: 'Week 13 takes the requirement, checks, rationale and constraints into AI-assisted engineering.',
    printRole: 'Handoff, tools, terms and sources',
    build(body, api) {
      const left = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:12px' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:26px;padding:14px 20px' }, [
          el('span', { class: 'muted', style: 'font-size:22px;display:block;margin-bottom:6px' }, 'Week 13 starts from this question:'),
          HANDOFF,
        ]), 'handoff'),
        cue(api, card([title('What carries into Week 13'), el('ul', { class: 'w12-list' }, CARRIED.map((c) => el('li', {}, [mark('ok'), el('span', {}, nb(c))])))]), 'carried-forward'),
        cue(api, card([title('In practice'), el('p', { class: 'w12-body' }, PRACTICE)]), 'in-practice'),
      ]);
      const right = cue(api, card([
        title('Primary sources for Week 12'),
        el('ul', { class: 'w12-sources' }, SOURCES.map(([key, name, url]) => el('li', {}, [
          el('span', { class: 'key' }, key),
          el('span', {}, [name, el(api.record ? 'span' : 'a', api.record ? { class: 'url' } : { class: 'url', href: url }, url)]),
        ]))),
      ]), 'sources-list');
      body.append(el('div', { class: 'w12-grid', style: 'grid-template-columns:780px 780px;gap:24px;align-items:start' }, [left, right]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Week 13 starts here'),
          el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF),
          el('h3', {}, 'What carries forward'),
          list(CARRIED),
          el('h3', {}, 'In practice'),
          el('p', {}, PRACTICE),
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
    week: 12,
    file: FILE,
    title: 'Maintenance, evolution, and sustainable change',
    question: WEEK_Q,
    coverLead: 'Reading notes for Lecture 12. Record existing behavior before changing it and decide which behavior remains, compare an extraction with a whole rewrite by what each must re-establish, move a stored field through expand, migrate and contract with a reader-record compatibility matrix and restore evidence, name the interest of a debt item, order maintenance needs by consequence, retire an interface on usage evidence, compare resource use per successful search under the same promise, and keep an evolution record in step with the transition.',
    coverNote: 'Campus Rooms is a fictional worked example. Its records, consumers, times, read counts and maintenance needs are simulated teaching values; no live service measurement is implied. Code is Python-like pseudocode.',
    pages: [
      opening,
      outcomes,
      { kind: 'scene', scene: understandScene },
      { kind: 'scene', scene: safeScene },
      { kind: 'scene', scene: emcScene },
      { kind: 'scene', scene: debtScene },
      { kind: 'scene', scene: priorityScene },
      { kind: 'scene', scene: retireScene },
      { kind: 'scene', scene: resourceScene },
      { kind: 'scene', scene: recordScene },
      principles,
      checks,
      sources,
    ],
  });
})();
