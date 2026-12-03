/* =====================================================================
   Week 11 · Reliability, observability, and performance reasoning
   Central question: Which observation would help distinguish the possible
   causes of a failure?

   Shared controls, palette, modes and print live in site/shared/.
   Every number, identifier and scenario is read from CAMPUS_ROOMS_FIXTURES.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  const { el, s, text, arrow, browser, field, histogram } = window.VC;
  const A = F.anchors;
  const C = F.case;
  const SLO = F.booking_SLO;
  const LAT = F.latency;
  const RM = F.retry_model;
  const Q01 = A['w02/quality-with-conditions'];
  const DGS = A['w11/define-good-service'];
  const COR = A['w11/correlate-the-observations'];
  const HYP = A['w11/hypothesis-before-fix'];
  const MIT = A['w11/mitigate-and-communicate'];
  const ALR = A['w11/actionable-alerts'];
  const LRN = A['w11/learn-after-the-incident'];
  const TRANSFER = F.transfer_checks.w11;

  const FILE = 'week-11.html';
  const WEEK_Q = 'Which observation would help distinguish the possible causes of a failure?';
  const ARI = C.users[0];

  // ------------------------------------------------------------------ helpers
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const title = (str) => el('div', { class: 'w11-title' }, str);
  const card = (children, cls = '') => el('div', { class: `card w11-card ${cls}`.trim() }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((item) => el('li', {}, item)));
  const thead = (cols) => el('thead', {}, el('tr', {}, cols.map((col) => {
    const isObj = typeof col === 'object' && col !== null;
    return el('th', { scope: 'col', class: isObj ? col.cls : '' }, isObj ? col.label : col);
  })));
  const mark = (kind) => el('span', { class: `w11-mark is-${kind}`, 'aria-hidden': 'true' },
    kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'warn' ? '!' : '–');
  const verdict = (kind, label) => el('span', { class: 'w11-verdict' }, [mark(kind), label]);
  const fmtInt = (n) => Number(n).toLocaleString('en-US');
  const fmtPct = (x) => {
    const p = x * 100;
    return `${Math.abs(p - Math.round(p)) < 1e-9 ? Math.round(p) : p.toFixed(1)}%`;
  };
  const nearestRank = (values, p) => {
    const ordered = values.slice().sort((a, b) => a - b);
    return ordered[Math.ceil(p * ordered.length) - 1];
  };
  const meanOf = (values) => values.reduce((a, b) => a + b, 0) / values.length;

  const ID_SRC = '[A-Z]{1,2}-\\d{2,3}[a-z]?|req-[a-z0-9]+|Q[1-6]#[1-9]|app-[1-9]|pool_waiting|quick_rebook';
  const isId = (word) => /[0-9_#]/.test(word) || /^[A-Z]{2,}/.test(word) || /^[A-Z]-/.test(word);
  const cap = (str) => {
    const first = String(str).split(/\s/)[0];
    return isId(first) ? String(str) : String(str).charAt(0).toUpperCase() + String(str).slice(1);
  };
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) =>
    (i % 2 ? el('span', { class: 'w11-nw' }, part) : document.createTextNode(part)));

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
    const node = el('div', { class: `w11-status w11-status--${kind}`, role: 'status' }, [
      el('span', { class: 'w11-symbol', 'aria-hidden': 'true' }, sym(kind)),
      el('span', {}, nb(str)),
    ]);
    node.set = (txt, k) => {
      ['ok', 'bad', 'warn', 'violet'].forEach((x) => node.classList.toggle(`w11-status--${x}`, x === k));
      node.children[0].textContent = sym(k);
      node.children[1].replaceChildren(...nb(txt));
    };
    return node;
  }

  function wrapLines(str, max) {
    const out = [];
    String(str).split(' ').forEach((w) => {
      if (out.length && (out[out.length - 1] + ' ' + w).length <= max) out[out.length - 1] += ` ${w}`;
      else out.push(w);
    });
    return out;
  }

  const GREEN = '111,220,154';
  const RED = '255,139,123';
  const VIOLET = '199,166,255';
  const AMBER = '255,209,102';

  function glow(api, node, color = AMBER) {
    if (api.motion) {
      api.animate(node, [
        { filter: `drop-shadow(0 0 0 rgba(${color},0))` },
        { filter: `drop-shadow(0 0 16px rgba(${color},.8))` },
        { filter: `drop-shadow(0 0 0 rgba(${color},0))` },
      ], { duration: 850, easing: 'ease-out' });
    }
  }

  function changePulse(api, node, delay = 0) {
    if (api.motion) {
      api.animate(node, [
        { opacity: 0.3, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 420, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }

  function slide(api, g, from, to, duration = 760) {
    g.setAttribute('transform', `translate(${to[0]} ${to[1]})`);
    if (api.motion && from && (from[0] !== to[0] || from[1] !== to[1])) {
      api.animate(g, [
        { transform: `translate(${from[0]}px,${from[1]}px)` },
        { transform: `translate(${to[0]}px,${to[1]}px)` },
      ], { duration, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }

  function growBar(api, node, origin = 'left center', delay = 0, duration = 620) {
    if (api.motion) {
      api.animate(node, [
        { transform: 'scaleX(0.06)', opacity: 0.45, transformOrigin: origin },
        { transform: 'scaleX(1)', opacity: 1, transformOrigin: origin },
      ], { duration, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }

  function slideInX(api, node, dx = -22, delay = 0) {
    if (api.motion) {
      api.animate(node, [
        { opacity: 0.2, transform: `translateX(${dx}px)` },
        { opacity: 1, transform: 'translateX(0)' },
      ], { duration: 420, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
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
      if (changed) seen.stage.getAnimations({ subtree: true }).forEach((anim) => anim.cancel());
    };
  }

  const SCENE_NO = {
    'define-good-service': 1,
    'latency-is-a-distribution': 2,
    'correlate-the-observations': 3,
    'hypothesis-before-fix': 4,
    'retry-amplification': 5,
    'mitigate-and-communicate': 6,
    'actionable-alerts': 7,
    'learn-after-the-incident': 8,
  };

  // ================================================================== Page 1: Opening
  const OP = DGS.opening;
  const opening = {
    kind: 'page',
    id: 'opening',
    heading: 'Ari waited 2.4 seconds to book C101. Where did the time go?',
    lead: `Release ${OP.release} is live. Ari books ${OP.room} and waits ${fmtInt(OP.wait_ms)} ms while the top-line checks look healthy.`,
    printRole: 'Opening situation',
    build(body, api) {
      const br = cue(api, browser({
        who: `${ARI.name} (${OP.user})`,
        url: 'campus-rooms.example/book',
        body: [
          field('Room', OP.room),
          field('Time', OP.slot),
          field('Release', OP.release),
          el('div', { class: 'w11-status w11-status--warn', role: 'status' }, [
            el('span', { class: 'w11-symbol', 'aria-hidden': 'true' }, '!'),
            el('span', {}, nb(`Confirmed after ${fmtInt(OP.wait_ms)} ms · ${OP.request_id}`)),
          ]),
        ],
      }), 'ari-browser');
      const dashBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w11-action' }, 'Check the summary'), 'check-summary');
      const askBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w11-action', disabled: true }, 'What stays open?'), 'ask-open');

      const checks = OP.headline_checks.map((item, i) => cue(api, rv(el('div', { class: 'w11-check is-ok' }, [
        mark('ok'),
        el('span', {}, [el('b', {}, item.label), el('span', { class: 'w11-small', style: 'display:block' }, item.note)]),
        el('span', { class: 'k' }, item.value),
      ])), `summary-${i + 1}`));
      const summaryNote = cue(api, rv(el('div', { class: 'w11-note w11-note--warn' }, nb(OP.headline_answers))), 'summary-note');

      const question = cue(api, card([
        title('Decide before the reveal'),
        el('p', { class: 'w11-big' }, 'Ari waited 2.4 seconds, yet the status is 200 OK and the mean is 200 ms. What do you inspect next?'),
      ]), 'opening-prompt');
      const opens = OP.open_questions.map((q, i) => cue(api, rv(el('div', { class: 'w11-open' }, [
        el('span', {}, nb(q.question)),
        el('span', { class: 'w11-tag w11-tag--warn' }, `scene ${SCENE_NO[q.scene]}`),
      ])), `open-question-${i + 1}`));

      body.append(el('div', { class: 'w11-grid', style: 'grid-template-columns:520px 560px 660px;gap:28px;align-items:start' }, [
        el('div', { class: 'w11-stack w11-stack--auto' }, [br, el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;margin-top:4px' }, [dashBtn, askBtn])]),
        el('div', { class: 'w11-stack w11-stack--auto', style: 'gap:10px' }, [title('Top-line summary'), ...checks, summaryNote]),
        el('div', { class: 'w11-stack w11-stack--auto', style: 'gap:10px;max-width:560px' }, [question, ...opens]),
      ]));

      const render = (st) => {
        body.dataset.state = String(st);
        checks.forEach((c) => show(c, st >= 1));
        show(summaryNote, st >= 2);
        opens.forEach((o) => show(o, st >= 2));
        dashBtn.disabled = st >= 1;
        askBtn.disabled = st !== 1;
        if (st === 1) checks.forEach((c, i) => changePulse(api, c, i * 110));
        if (st === 2) opens.forEach((o, i) => changePulse(api, o, i * 140));
      };
      dashBtn.addEventListener('click', () => render(1));
      askBtn.addEventListener('click', () => render(2));
      body.reset = () => render(0);
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(
        el('p', {}, `Ari (${OP.user}) books ${OP.room} (${OP.slot}) on release ${OP.release}. Request ${OP.request_id} confirms after ${fmtInt(OP.wait_ms)} ms.`),
        el('h3', {}, 'What the top-line summary shows'),
        list(OP.headline_checks.map((c) => `${c.label}: ${c.value} — ${c.note}.`)),
        el('p', { style: 'margin:10px 0' }, OP.headline_answers),
        el('h3', {}, 'Three diagnostic questions'),
        list(OP.open_questions.map((q) => `${q.question} (scene ${SCENE_NO[q.scene]})`)),
      );
    },
  };

  // ================================================================== Page 2: Outcomes
  const OUTCOMES = [
    'Define an eligible event, a good event, an indicator, and an objective for a specific service promise.',
    'Interpret a latency distribution without relying only on its average.',
    'Use correlated observations to distinguish plausible incident causes.',
    'Explain how retries can increase load and why recovery controls need conditions.',
    'Separate immediate mitigation from later causal learning.',
  ];
  const RECALL = [
    `Release ${OP.release} running in production with its release record.`,
    'Real production traffic including week-view searches.',
    'Stored-state compatibility limits when considering rollback.',
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'Release A-101 is running. How do you explain a failure?',
    lead: 'Connect user-visible symptoms to discriminating observations, then protect shared capacity.',
    printRole: 'Recall and outcomes',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', { style: 'font-size:21px;padding:10px 14px' }, [
        el('span', { class: 'n' }, String(i + 1)),
        el('span', {}, t),
      ]), `outcome-${i + 1}`));
      const promises = cue(api, card([
        title('Two distinct promises'),
        el('p', { class: 'w11-small', style: 'margin-bottom:8px' }, [
          el('b', { class: 'w11-mono w11-accent' }, 'Q-01  '),
          `Search API: p95 ≤ ${Q01.p95_ms_max} ms at ${Q01.concurrent_users} concurrent users under its declared fixture.`,
        ]),
        el('p', { class: 'w11-small', style: 'margin-bottom:8px' }, [
          el('b', { class: 'w11-mono w11-violet' }, 'Q-02  '),
          `Booking SLO: ≥ ${fmtPct(SLO.objective_good_fraction)} good eligible requests within 2 s over ${SLO.window_days} days.`,
        ]),
        el('p', { class: 'w11-small' }, [
          el('b', { class: 'w11-mono w11-ok' }, 'R-01 & R-04  '),
          'No overlapping confirmed bookings; notification delay never undoes a confirmation.',
        ]),
      ]), 'promises');
      const recall = cue(api, card([
        title('Carried from Week 10'),
        list(RECALL, { class: 'w11-small', style: 'display:flex;flex-direction:column;gap:6px' }),
      ]), 'recall');
      const qCard = cue(api, card([
        title('The question for this lecture'),
        el('p', { class: 'w11-big' }, WEEK_Q),
      ]), 'central-question');
      const fictional = cue(api, el('div', { class: 'w11-note' },
        'All counts, latency sets, traces, logs and queue rounds here are simulated teaching fixtures.'), 'fictional');

      body.append(el('div', { class: 'w11-grid', style: 'grid-template-columns:640px 560px 560px;gap:24px;align-items:start' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w11-stack w11-stack--auto' }, [promises, recall]),
        el('div', { class: 'w11-stack w11-stack--auto', style: 'max-width:440px' }, [qCard, fictional]),
      ]));
    },
    print(body) {
      body.append(
        el('h3', {}, 'What you will be able to explain'),
        list(OUTCOMES),
        el('h3', {}, 'Distinct promises in play'),
        list([
          `Q-01: Search API p95 at most ${Q01.p95_ms_max} ms with ${Q01.concurrent_users} concurrent users under its declared fixture.`,
          `Q-02: Over ${SLO.window_days} days, at least ${fmtPct(SLO.objective_good_fraction)} of eligible booking requests receive a correct outcome within 2 seconds.`,
          'R-01: No overlapping confirmed bookings for the same room. R-04: Notification failure does not undo a confirmed booking.',
        ]),
        el('h3', {}, 'Carried from Week 10'),
        list(RECALL),
      );
    },
  };

  // ================================================================== Scene 1: define-good-service (Anchor)
  const EX_TIMES = DGS.example_timings_ms;
  const CLASS_ROWS = DGS.classification_examples.map((ex) => {
    const ms = EX_TIMES[ex.event];
    const outcome = !ex.eligible ? 'Excluded' : ex.good ? 'Good event' : `Bad (${ex.reason})`;
    const kind = !ex.eligible ? 'skip' : ex.good ? 'ok' : 'bad';
    return {
      event: cap(ex.event),
      short: !ex.eligible ? 'Health check' : ex.good ? 'Conflict (400 ms)' : ex.reason === 'incorrect' ? 'Overlap (200 ms)' : 'Slow (2.4 s)',
      eligible: ex.eligible ? 'Yes' : 'No',
      correct: !ex.eligible ? '—' : ex.reason === 'incorrect' ? 'No (R-01)' : 'Yes',
      timing: ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`,
      outcome,
      kind,
    };
  });

  const sloScene = {
    id: 'define-good-service',
    role: 'anchor',
    heading: 'A successful status code is not the complete promise',
    lead: 'Define which requests belong in the population and what counts as good before reading a percentage.',
    principle: 'A reliability indicator is meaningful only after the user promise, event population, and observation window are defined.',
    principleShort: 'Define eligible events, good outcomes, and the window first.',
    conditions: [
      {
        id: 'classify-and-measure',
        baseline: true,
        label: 'Classify four outcomes under Q-02, then count 1,000 requests',
        short: 'Classify & measure',
        states: [
          {
            caption: 'Four requests arrive. Q-02 promises a correct booking outcome within 2 s.',
            prompt: {
              question: 'Is a timely "room unavailable" conflict rejection a failure?',
              options: [
                'Yes: every rejection is a failure',
                'No: a timely conflict meets Q-02',
                'Only when HTTP 500 is returned',
              ],
            },
          },
          { caption: '**Timely conflict rejection (400 ms):** eligible, correct and within 2 s. That is a **good event** under Q-02.' },
          { caption: '**Fast overlap confirmation (200 ms):** quick HTTP 200, yet it breaks R-01. Fast and wrong is a **bad event**.' },
          { caption: '**Correct response at 2.4 s:** right answer, past the 2-second promise. Correct and late is a **bad event**.' },
          { caption: '**Health check (15 ms):** excluded from the denominator. Fix eligibility before observing numbers.' },
          { caption: `Over ${SLO.window_days} days (${fmtInt(SLO.eligible_requests)} eligible): **${fmtInt(SLO.good_correct_within_2s)} good (${fmtPct(SLO.expected_good_fraction)})** against the **${fmtPct(SLO.objective_good_fraction)} objective**.` },
        ],
      },
      {
        id: 'error-budget',
        label: 'Same 1,000 requests: 20 bad events, 10-event budget, burn rate 2',
        short: 'Error budget',
        states: [
          {
            caption: `Same ${SLO.window_days}-day record of ${fmtInt(SLO.eligible_requests)} eligible requests and ${fmtPct(SLO.objective_good_fraction)} objective.`,
            prompt: {
              question: 'At 99% over 1,000 eligible requests, how many bad events are allowed?',
              options: [
                '20 bad events (2%)',
                '1 bad event (0.1%)',
                '10 bad events (1%)',
              ],
            },
          },
          { caption: `**Error budget:** ${SLO.bad_event_allowance} bad events allowed. **Observed:** ${SLO.observed_bad_events} (${SLO.correct_but_slow} slow, ${SLO.timeouts} timeouts, ${SLO.unexpected_server_failures} server failures).` },
          { caption: `**Burn rate ${SLO.expected_burn_rate}:** uses a fresh ${SLO.window_days}-day budget in **${SLO.expected_days_to_exhaust_budget} days**. Budget never excuses harmful overlap bugs.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const ruleText = el('span', {}, nb('7 days · Promise: correct booking outcome ≤ 2 s'));
      const rule = cue(api, el('div', { class: 'w11-rule' }, [
        el('span', { class: 'w11-rule-id' }, 'Q-02'),
        ruleText,
      ]), 'q02-rule');

      // SVG classification flow strip (1264 x 136, 1:1 scale) with gliding request token pill
      const svg = window.VC.svg(1264, 136, { label: 'Four request tokens routed through eligibility, correctness and 2-second timing checks', uid: api.uid });
      svg.classList.add('w11-svg');
      svg.style.height = '136px';
      cue(api, svg, 'slo-flow');
      const gateSpecs = [
        { x: 10, w: 266, lbl: '1. Incoming request', sub: 'Booking or probe' },
        { x: 332, w: 266, lbl: '2. Eligible under Q-02?', sub: 'Excludes health checks' },
        { x: 654, w: 266, lbl: '3. Correct & ≤ 2 s?', sub: 'Honors R-01 + timing' },
        { x: 976, w: 278, lbl: '4. Count in 7-day SLI', sub: 'Good / Bad / Excluded' },
      ];
      const flowBoxes = gateSpecs.map((g, i) => {
        const box = s('g', { class: 'w11-box' }, [
          s('rect', { x: g.x, y: 44, width: g.w, height: 84, rx: 12 }),
          text(g.x + g.w / 2, 78, g.lbl, { class: 'lbl', 'text-anchor': 'middle' }),
          text(g.x + g.w / 2, 106, g.sub, { class: 'sub', 'text-anchor': 'middle' }),
        ]);
        if (i < 3) arrow(svg, { from: { x: g.x + g.w, y: 86 }, to: { x: gateSpecs[i + 1].x - 2, y: 86 }, kind: 'accent', uid: api.uid });
        svg.append(box);
        return cue(api, box, `slo-step-${i + 1}`);
      });
      const tokRect = s('rect', { x: -120, y: -16, width: 240, height: 32, rx: 9 });
      const tokText = text(0, 6, 'incoming request', { 'text-anchor': 'middle' });
      const token = s('g', { class: 'w11-pill' }, [tokRect, tokText]);
      token.setPill = (lbl, cls) => {
        const w = Math.max(170, Math.round(lbl.length * 10.6 + 30));
        tokRect.setAttribute('x', String(-w / 2));
        tokRect.setAttribute('width', String(w));
        tokText.textContent = lbl;
        token.setAttribute('class', `w11-pill ${cls}`.trim());
        return w;
      };
      svg.append(cue(api, token, 'request-token'));

      const cRows = CLASS_ROWS.map((r, i) => cue(api, rv(el('tr', {
        class: r.kind === 'ok' ? 'is-ok' : r.kind === 'bad' ? 'is-bad' : '',
      }, [
        el('th', { scope: 'row' }, r.event),
        el('td', {}, r.eligible),
        el('td', {}, r.correct),
        el('td', { class: 'num w11-mono' }, r.timing),
        el('td', { class: r.kind === 'ok' ? 'is-ok' : r.kind === 'bad' ? 'is-bad' : '' }, verdict(r.kind, r.outcome)),
      ])), `class-row-${i + 1}`));
      const classCard = cue(api, card([
        title('Event classification before counting'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Good and bad event classification examples' }, [
          thead(['Request event', 'Eligible', 'Correct', { label: 'Time', cls: 'num' }, 'Classification']),
          el('tbody', {}, cRows),
        ]),
      ]), 'classification-table');

      const summaryStrip = cue(api, rv(el('div', { class: 'w11-grid w11-three' }, [
        el('div', { class: 'w11-kpi is-ok' }, [el('span', { class: 'lbl' }, 'Good events'), el('span', { class: 'val' }, `${fmtInt(SLO.good_correct_within_2s)} / ${fmtInt(SLO.eligible_requests)}`), el('span', { class: 'sub' }, 'Correct within 2 s')]),
        el('div', { class: 'w11-kpi is-warn' }, [el('span', { class: 'lbl' }, 'Observed indicator (SLI)'), el('span', { class: 'val' }, fmtPct(SLO.expected_good_fraction)), el('span', { class: 'sub' }, `${SLO.observed_bad_events} bad events observed`)]),
        el('div', { class: 'w11-kpi is-violet' }, [el('span', { class: 'lbl' }, 'Objective (SLO)'), el('span', { class: 'val' }, fmtPct(SLO.objective_good_fraction)), el('span', { class: 'sub' }, `${SLO.window_days}-day window`)]),
      ])), 'slo-summary');
      const basePanel = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'classify-and-measure', style: 'gap:10px' }, [svg, classCard, summaryStrip]);

      // Error budget panel (condition 2)
      const propBar = cue(api, el('div', { class: 'w11-bar', role: 'img', 'aria-label': '980 good events, 10 slow, 5 timeouts, 5 server failures out of 1,000 eligible requests' }, [
        el('div', { class: 'seg seg--ok', style: 'width:76%' }, `${fmtInt(SLO.good_correct_within_2s)} good (${fmtPct(SLO.expected_good_fraction)})`),
        el('div', { class: 'seg seg--warn', style: 'width:10%' }, `${SLO.correct_but_slow} slow`),
        el('div', { class: 'seg seg--bad', style: 'width:7%' }, `${SLO.timeouts} t/o`),
        el('div', { class: 'seg seg--bad', style: 'width:7%' }, `${SLO.unexpected_server_failures} err`),
      ]), 'proportion-bar');

      const bRows = [
        ['Correct within 2 s', fmtInt(SLO.good_correct_within_2s), fmtPct(SLO.expected_good_fraction), 'ok', 'Meets Q-02'],
        ['Correct but slow (> 2 s)', String(SLO.correct_but_slow), '1.0%', 'warn', 'Misses 2 s target'],
        ['Timeouts', String(SLO.timeouts), '0.5%', 'bad', 'No timely outcome'],
        ['Unexpected server failures', String(SLO.unexpected_server_failures), '0.5%', 'bad', 'Error response'],
      ].map(([name, cnt, pct, k, note], i) => cue(api, el('tr', { class: k === 'ok' ? 'is-ok' : k === 'bad' ? 'is-bad' : 'is-focus' }, [
        el('th', { scope: 'row' }, name),
        el('td', { class: 'num w11-mono' }, cnt),
        el('td', { class: 'num w11-mono' }, pct),
        el('td', {}, note),
      ]), `budget-row-${i + 1}`));
      const breakCard = cue(api, rv(card([
        title(`7-day breakdown · ${fmtInt(SLO.eligible_requests)} eligible booking requests`),
        propBar,
        el('div', { style: 'height:8px' }),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Seven-day booking request outcomes' }, [
          thead(['Outcome category', { label: 'Count', cls: 'num' }, { label: 'Share', cls: 'num' }, 'Status']),
          el('tbody', {}, bRows),
        ]),
      ])), 'breakdown-card');

      const burnCards = cue(api, rv(el('div', { class: 'w11-grid w11-three' }, [
        el('div', { class: 'w11-kpi is-accent' }, [el('span', { class: 'lbl' }, 'Error budget'), el('span', { class: 'val' }, `${SLO.bad_event_allowance} events`), el('span', { class: 'sub' }, '1% allowed by 99% SLO')]),
        el('div', { class: 'w11-kpi is-bad' }, [el('span', { class: 'lbl' }, 'Burn rate'), el('span', { class: 'val' }, `${SLO.expected_burn_rate}×`), el('span', { class: 'sub' }, `${SLO.observed_bad_events} observed / ${SLO.bad_event_allowance} allowed`)]),
        el('div', { class: 'w11-kpi is-warn' }, [el('span', { class: 'lbl' }, 'Fresh-window pace'), el('span', { class: 'val' }, `${SLO.expected_days_to_exhaust_budget} days`), el('span', { class: 'sub' }, 'Observed window already over')]),
      ])), 'burn-cards');

      const budPanel = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'error-budget', style: 'gap:10px' }, [breakCard, burnCards]);
      const st_ = cue(api, status('Define eligible and good events before counting'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [rule, basePanel, budPanel, st_]));
      return { ruleText, flowBoxes, gateSpecs, token, tpos: null, propBar, cRows, summaryStrip, breakCard, burnCards, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      const fullRule = '7 days · Eligible: authenticated valid bookings (conflicts included; no health checks) · Good: correct ≤ 2 s';
      const openRule = '7 days · Promise: correct booking outcome ≤ 2 s (define eligibility & good events)';
      h.ruleText.replaceChildren(...nb(id === 'classify-and-measure' && st === 0 ? openRule : fullRule));
      if (id === 'classify-and-measure') {
        h.flowBoxes.forEach((b, i) => {
          b.classList.remove('is-ok', 'is-warn', 'is-bad', 'is-violet', 'is-dim');
          if (st === 1) b.classList.add('is-ok');
          else if (st === 2 || st === 3) b.classList.add(i === 2 ? 'is-bad' : i < 2 ? 'is-ok' : 'is-warn');
          else if (st === 4) b.classList.add(i === 1 ? 'is-violet' : i === 0 ? 'is-ok' : 'is-dim');
          else if (st === 5) b.classList.add(i === 3 ? 'is-warn' : 'is-ok');
        });
        const tokSpecs = [
          [0, 'incoming request', ''],
          [3, 'conflict · 400 ms → good', 'is-ok'],
          [2, 'overlap · 200 ms → bad', 'is-dup'],
          [2, 'slow · 2.4 s → bad', 'is-dup'],
          [1, 'health check → excluded', 'is-retry'],
          [3, '980 / 1,000 = 98%', 'is-retry'],
        ][st];
        const tw = h.token.setPill(tokSpecs[1], tokSpecs[2]);
        const g = h.gateSpecs[tokSpecs[0]];
        const tx = Math.max(tw / 2 + 8, Math.min(1256 - tw / 2, g.x + g.w / 2));
        slide(api, h.token, h.tpos, [tx, 20]);
        h.tpos = [tx, 20];
        h.cRows.forEach((r, i) => show(r, st >= i + 1));
        show(h.summaryStrip, st >= 5);
        const S = [
          ['Four requests arrive — decide how Q-02 classifies each one', 'warn'],
          ['Honest, timely conflict rejection is a good outcome under Q-02', 'ok'],
          ['Fast incorrect overlap confirmation is a bad event (breaks R-01)', 'bad'],
          ['Correct response at 2.4 s exceeds the 2 s promise — bad event', 'bad'],
          ['Health check is excluded; population stays fixed before counting', 'violet'],
          [`7-day result: ${fmtInt(SLO.good_correct_within_2s)} / ${fmtInt(SLO.eligible_requests)} = ${fmtPct(SLO.expected_good_fraction)} observed vs ${fmtPct(SLO.objective_good_fraction)} objective`, 'warn'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st >= 1 && st <= 4) {
          changePulse(api, h.cRows[st - 1]);
          glow(api, h.flowBoxes[tokSpecs[0]], st === 1 ? GREEN : st === 4 ? VIOLET : RED);
        }
        if (st === 5) glow(api, h.summaryStrip, AMBER);
      } else {
        show(h.breakCard, st >= 1);
        show(h.burnCards, st >= 2);
        const S = [
          ['99% objective over 1,000 eligible requests — compute the error budget', 'warn'],
          ['10 bad events allowed (error budget); 20 bad events observed', 'bad'],
          ['Burn rate 2 uses a fresh 7-day budget in 3.5 days; this window already exceeded it', 'bad'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) {
          growBar(api, h.propBar, 'left center');
          glow(api, h.breakCard, AMBER);
        }
        if (st === 2) {
          [...h.burnCards.children].forEach((c, i) => changePulse(api, c, i * 100));
          glow(api, h.burnCards, RED);
        }
      }
    },
    print: [
      {
        title: 'Event eligibility and classification under Q-02',
        condition: 'classify-and-measure',
        state: 5,
        note: `Population: ${SLO.eligibility} A timely conflict rejection is good; a fast overlap confirmation and a 2.4 s response are bad; health checks are excluded. Over ${SLO.window_days} days: ${fmtInt(SLO.good_correct_within_2s)} of ${fmtInt(SLO.eligible_requests)} (${fmtPct(SLO.expected_good_fraction)}) against the ${fmtPct(SLO.objective_good_fraction)} objective.`,
      },
      {
        title: 'Error budget and burn rate over the 7-day record',
        condition: 'error-budget',
        state: 2,
        principle: true,
        note: `10 permitted bad events (1% error budget) vs 20 observed (${SLO.correct_but_slow} slow, ${SLO.timeouts} timeouts, ${SLO.unexpected_server_failures} server failures) gives a burn rate of ${SLO.expected_burn_rate}. ${SLO.interpretation_note}`,
      },
    ],
  };

  // ================================================================== Scene 2: latency-is-a-distribution (Bridge)
  const LAT_N = LAT.A.length;
  const LAT_RANK = Math.ceil(0.95 * LAT_N);
  const LAT_MEAN = { A: meanOf(LAT.A), B: meanOf(LAT.B) };
  const LAT_P95 = { A: nearestRank(LAT.A, 0.95), B: nearestRank(LAT.B, 0.95) };
  const LAT_B_FAST = LAT.B.filter((x) => x === 100).length;
  const LAT_B_SLOW = LAT.B.filter((x) => x === 1100).length;

  const latencyScene = {
    id: 'latency-is-a-distribution',
    role: 'bridge',
    heading: 'The average can hide the experience we need to improve',
    lead: `Two sets of ${LAT_N} response times both average ${fmtInt(LAT_MEAN.A)} ms. Inspect their distributions before comparing.`,
    principle: 'Use a distribution and a defined percentile method when the question concerns uneven user experience.',
    principleShort: 'Check the distribution and tail percentile, not the average alone.',
    conditions: [
      {
        id: 'compare-average',
        baseline: true,
        label: 'Compare Dataset A and Dataset B by their average',
        short: 'By the average',
        states: [
          {
            caption: 'Twenty synthetic response times per dataset, in milliseconds.',
            prompt: {
              question: `Both sets average ${fmtInt(LAT_MEAN.A)} ms. Are they equally responsive?`,
              options: [
                'No: the mean can hide a slow tail',
                'Yes: equal means, equal waits',
                'Only above 1,000 samples',
              ],
            },
          },
          { caption: `**Dataset A:** all ${LAT_N} responses sit at ${fmtInt(LAT.A[0])} ms. One tight bar, uniform wait.` },
          { caption: `**Dataset B:** ${LAT_B_FAST} responses at 100 ms and ${LAT_B_SLOW} at ${fmtInt(1100)} ms. Two people wait over a second.` },
          { caption: `**Same mean (${fmtInt(LAT_MEAN.A)} ms):** the mean line lands at the exact same spot on both charts.` },
          { caption: `Two people out of ${LAT_N} in Dataset B waited **${fmtInt(1100)} ms**, invisible in the ${fmtInt(LAT_MEAN.A)} ms average. Switch to the tail.` },
        ],
      },
      {
        id: 'compare-tail',
        label: 'Same data, compared by nearest-rank p95',
        short: 'By the tail (p95)',
        states: [
          {
            caption: `Same ${LAT_N} values per dataset. Now compare the tail with **nearest-rank p95**.`,
            prompt: {
              question: `In ${LAT_N} sorted values, which rank is nearest-rank p95?`,
              options: [
                'The 20th value (the maximum)',
                'The 10th value (the median)',
                `The ${LAT_RANK}th value: ceil(0.95 × ${LAT_N})`,
              ],
            },
          },
          { caption: `**p95 of A: ${fmtInt(LAT_P95.A)} ms. p95 of B: ${fmtInt(LAT_P95.B)} ms.** Same mean, tail over five times longer.` },
          { caption: `Q-01 sets p95 ≤ ${Q01.p95_ms_max} ms at ${Q01.concurrent_users} users. These ${LAT_N} synthetic values show the method, not a load run.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const edges = Array.from({ length: 13 }, (_, i) => i * 100);
      h.chartA = histogram({ values: LAT.A, unit: LAT.unit, binEdges: edges, title: 'Dataset A', width: 590, height: 295, color: '--accent', maxY: 22, stepSize: 200 });
      h.chartB = histogram({ values: LAT.B, unit: LAT.unit, binEdges: edges, title: 'Dataset B', width: 590, height: 295, color: '--violet', maxY: 22, stepSize: 200 });

      const chartBox = (hist, key) => {
        h[`stat${key}`] = el('span', {}, '');
        const c = el('div', { class: 'card w11-hist-card rv rv--scale' }, [
          hist.canvas,
          el('div', { class: 'w11-hist-stat' }, [
            el('span', { class: 'w11-accent' }, `mean ${fmtInt(LAT_MEAN[key])} ms`),
            h[`stat${key}`],
          ]),
        ]);
        return cue(api, c, `chart-${key.toLowerCase()}`);
      };
      h.boxA = chartBox(h.chartA, 'A');
      h.boxB = chartBox(h.chartB, 'B');

      h.methodFormula = el('p', { class: 'w11-small', style: 'margin-bottom:6px' }, '');
      const method = cue(api, card([
        title('Percentile method & Q-01 scope (synthetic data)'),
        h.methodFormula,
        el('p', { class: 'w11-small' }, nb(`Q-01 target: p95 ≤ ${Q01.p95_ms_max} ms at ${Q01.concurrent_users} concurrent users. ${LAT.scope}`)),
      ]), 'method-card');

      const tables = cue(api, el('div', { class: 'w11-grid w11-two w11-hist-tables', style: 'gap:12px' }, [
        card([h.chartA.table]),
        card([h.chartB.table]),
      ]), 'data-tables');

      h.st_ = cue(api, status(`Both sets average ${fmtInt(LAT_MEAN.A)} ms — inspect their shapes`), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [
        el('div', { class: 'w11-grid w11-two', style: 'gap:16px' }, [h.boxA, h.boxB]),
        el('div', { class: 'w11-grid', style: 'grid-template-columns:520px minmax(0,1fr);gap:14px;align-items:start' }, [method, tables]),
        h.st_,
      ]));
      h.ready = new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return h;
    },
    render(h, v, api) {
      const tail = v.conditionId === 'compare-tail';
      const st = v.state;
      show(h.boxA, tail || st >= 1);
      show(h.boxB, tail || st >= 2);
      const showMean = tail || st >= 3;
      const showP95 = tail && st >= 1;
      if (tail && st === 0) {
        h.methodFormula.replaceChildren(el('b', { style: 'color:var(--text)' }, 'Nearest-rank p95: '), 'decide which sorted position represents the 95th percentile of 20 values.');
      } else {
        h.methodFormula.replaceChildren(el('b', { style: 'color:var(--text)' }, 'Nearest-rank p95: '), `sorted[ceil(0.95 × ${LAT_N}) − 1] = ${LAT_RANK}th sorted value.`);
      }
      const markers = (key) => {
        const m = [];
        if (showMean) m.push({ x: LAT_MEAN[key], label: `mean ${fmtInt(LAT_MEAN[key])} ms`, color: '--warn', dash: [6, 4], dy: 4, align: 'left' });
        if (showP95) m.push({ x: LAT_P95[key], label: `p95 ${fmtInt(LAT_P95[key])} ms`, color: '--bad', dy: key === 'A' ? 32 : 30, align: 'right' });
        return m;
      };
      h.chartA.update(markers('A'));
      h.chartB.update(markers('B'));
      h.statA.textContent = showP95 ? `p95 ${fmtInt(LAT_P95.A)} ms` : '';
      h.statB.textContent = showP95 ? `p95 ${fmtInt(LAT_P95.B)} ms` : '';
      h.statA.className = showP95 ? 'w11-ok' : '';
      h.statB.className = showP95 ? 'w11-bad' : '';
      if (!tail && st === 3) { glow(api, h.boxA, AMBER); glow(api, h.boxB, AMBER); }
      if (!tail && st === 4) glow(api, h.boxB, RED);
      if (tail && st === 1) { glow(api, h.boxB, RED); changePulse(api, h.statA); changePulse(api, h.statB, 100); }

      if (!tail) {
        const S = [
          [`Two synthetic sets of ${LAT_N} requests, both averaging ${fmtInt(LAT_MEAN.A)} ms`, 'warn'],
          [`Dataset A: all ${LAT_N} responses at ${fmtInt(LAT.A[0])} ms`, 'ok'],
          [`Dataset B: ${LAT_B_FAST} at 100 ms and ${LAT_B_SLOW} at ${fmtInt(1100)} ms`, 'warn'],
          [`Mean lands at ${fmtInt(LAT_MEAN.A)} ms on both charts`, 'warn'],
          [`The ${fmtInt(LAT_MEAN.A)} ms average hides the two ${fmtInt(1100)} ms waits in Dataset B`, 'bad'],
        ][st];
        h.st_.set(S[0], S[1]);
      } else {
        const S = [
          [`Same ${LAT_N} values — now compare the two datasets by nearest-rank p95`, 'warn'],
          [`p95 of A = ${fmtInt(LAT_P95.A)} ms vs p95 of B = ${fmtInt(LAT_P95.B)} ms`, 'bad'],
          [`Use nearest-rank p95 on the declared Q-01 workload (≤ ${Q01.p95_ms_max} ms at ${Q01.concurrent_users} users)`, 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
      }
    },
    print: [
      {
        title: 'Two datasets with the same 200 ms average',
        condition: 'compare-average',
        state: 3,
        note: `Dataset A: ${LAT_N} values at 200 ms. Dataset B: ${LAT_B_FAST} at 100 ms and ${LAT_B_SLOW} at 1,100 ms. Both arithmetic means are 200 ms. Synthetic data; every value is in the tables.`,
      },
      {
        title: 'Same data compared by nearest-rank p95',
        condition: 'compare-tail',
        state: 2,
        principle: true,
        note: `Nearest-rank p95 = sorted[ceil(0.95 × ${LAT_N}) − 1] = ${LAT_RANK}th value: ${fmtInt(LAT_P95.A)} ms for A and ${fmtInt(LAT_P95.B)} ms for B. Q-01 asks for p95 ≤ ${Q01.p95_ms_max} ms at ${Q01.concurrent_users} concurrent users on its declared fixture.`,
      },
    ],
  };

  // ================================================================== Scene 3: correlate-the-observations (Anchor)
  const PK = COR.packet;
  const CC = COR.changed_condition;

  const correlateScene = {
    id: 'correlate-the-observations',
    role: 'anchor',
    heading: 'Each signal answers a different part of the question',
    lead: `Follow one request identifier (${PK.request_id}) across a metric, a distributed trace and a redacted log.`,
    principle: 'Telemetry becomes useful evidence when it connects a symptom to a discriminating question about the system.',
    principleShort: 'Connect metrics, traces, and logs by request ID to locate causes.',
    conditions: [
      {
        id: 'storage-wait',
        baseline: true,
        label: `${PK.request_id} on ${PK.release} completes in ${fmtInt(PK.latency_ms)} ms`,
        short: 'Slow confirmation',
        states: [
          {
            caption: `Latency spikes on ${PK.release}. One request is ${PK.request_id} (${fmtInt(PK.latency_ms)} ms).`,
            prompt: {
              question: 'Does the 2,400 ms metric spike alone identify the slow component?',
              options: [
                'Yes: it points straight to Storage',
                'Yes: once release A-101 is known',
                'No: it flags the symptom, not where',
              ],
            },
          },
          { caption: `**Metric + release:** tail latency jumped on ${PK.release}; ${PK.request_id} took **${fmtInt(PK.latency_ms)} ms**. Where inside the request did it wait?` },
          { caption: '**Distributed trace:** identity 40 ms, policy 5 ms, **storage wait 2,300 ms**, write 35 ms, response 20 ms. The trace localizes the wait.' },
          { caption: `**Redacted log + queue:** ${PK.request_id} logs **${PK.log.event}** with pool_waiting = ${PK.queue_depth}. Sensitive fields stay omitted.` },
          { caption: `Metric spots the symptom, trace localizes the boundary, log explains the wait — joined by ${PK.request_id}.`, principle: true },
        ],
      },
      {
        id: 'delayed-email',
        label: 'User reports a 9-second wait; confirmation ends at 125 ms',
        short: 'User waits 9 s',
        states: [
          {
            caption: `A user says "my booking took nine seconds." Inspect ${COR.changed_request_id} on ${PK.release}.`,
            prompt: {
              question: 'The confirmation trace ends at 125 ms, yet the user waited 9 s. Why?',
              options: [
                'Delay sits on the separate email path',
                'Trace dropped 8,875 ms of storage',
                'The booking failed and rolled back',
              ],
            },
          },
          { caption: '**Confirmation path:** storage 60 ms, **response total 125 ms**. The room confirmed quickly under R-04.' },
          { caption: '**Off-path notification:** notification (later) waited **9,000 ms** asynchronously after confirmation succeeded.' },
          { caption: `Same report, different path: ${cap(CC.lesson)}. Correlation keeps you on the right path.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const hdrReq = el('span', { class: 'w11-tag w11-tag--accent w11-mono' }, PK.request_id);
      const hdrRel = el('span', { class: 'w11-tag w11-tag--violet w11-mono' }, `release ${PK.release}`);
      const hdrLat = el('span', { class: 'w11-tag w11-tag--warn w11-mono' }, `${fmtInt(PK.latency_ms)} ms`);
      const hdrBar = cue(api, el('div', { class: 'w11-rule', style: 'justify-content:space-between' }, [
        el('span', {}, 'Correlated incident packet'),
        el('div', { style: 'display:flex;gap:10px;align-items:center' }, [hdrReq, hdrRel, hdrLat]),
      ]), 'packet-header');

      const svgBase = window.VC.svg(1264, 246, { label: 'Trace waterfall for req-7f3a showing 2,300 ms storage wait out of 2,400 ms total', uid: api.uid });
      svgBase.classList.add('w11-svg');
      svgBase.style.height = '246px';
      cue(api, svgBase, 'trace-baseline');

      const X0 = 230, XW = 860, TOTAL = PK.latency_ms;
      [0, 600, 1200, 1800, 2400].forEach((ms) => {
        const x = X0 + (ms / TOTAL) * XW;
        svgBase.append(s('line', { x1: x, y1: 24, x2: x, y2: 230, stroke: 'var(--line)', 'stroke-dasharray': '4 5' }));
        svgBase.append(text(x, 18, `${fmtInt(ms)} ms`, { class: 'sub', 'text-anchor': 'middle' }));
      });
      let offset = 0;
      const baseSpanBars = [];
      const baseSpanNodes = PK.trace.map((sp, i) => {
        const y = 34 + i * 39;
        const bx = X0 + (offset / TOTAL) * XW;
        const bw = Math.max(14, (sp.ms / TOTAL) * XW);
        offset += sp.ms;
        const isWait = sp.span === 'storage wait';
        const g = s('g', { class: 'rv' });
        const barRect = s('rect', {
          x: bx, y: y + 2, width: bw, height: 28, rx: 6,
          fill: isWait ? 'var(--bad-fill)' : 'var(--accent-fill)',
          stroke: isWait ? 'var(--bad)' : 'var(--accent)',
          'stroke-width': isWait ? 3 : 2,
        });
        baseSpanBars.push({ rect: barRect, origin: `${bx}px ${y + 16}px` });
        g.append(text(12, y + 23, cap(sp.span), { class: 'lbl' }));
        g.append(barRect);
        const tx = isWait ? bx + bw / 2 : bx + bw + 12;
        g.append(text(tx, y + 23, `${fmtInt(sp.ms)} ms`, {
          class: 'mono',
          'text-anchor': isWait ? 'middle' : 'start',
          fill: isWait ? 'var(--bad)' : 'var(--accent-strong)',
        }));
        svgBase.append(g);
        return cue(api, g, `span-${sp.span.replace(/\s+/g, '-')}`);
      });

      const svgMail = window.VC.svg(1264, 246, { label: 'Trace showing 125 ms booking confirmation and separate 9,000 ms notification delay', uid: api.uid });
      svgMail.classList.add('w11-svg');
      svgMail.style.height = '246px';
      cue(api, svgMail, 'trace-notification');
      svgMail.append(s('rect', { x: 8, y: 12, width: 1248, height: 102, rx: 12, fill: 'var(--ok-fill)', stroke: 'var(--ok)', 'stroke-width': 2 }));
      svgMail.append(text(26, 42, 'Confirmation path (synchronous · booking confirmed)', { class: 'lbl', fill: 'var(--ok)' }));
      const mailSync1 = cue(api, s('g', { class: 'rv' }, [
        text(26, 86, 'Storage: 60 ms', { class: 'mono', fill: 'var(--text)' }),
        s('rect', { x: 250, y: 64, width: 80, height: 28, rx: 6, fill: 'var(--accent-fill)', stroke: 'var(--accent)', 'stroke-width': 2 }),
        text(360, 86, 'Response total: 125 ms  ✓ Confirmed', { class: 'mono', fill: 'var(--ok)' }),
      ]), 'mail-confirm-spans');
      svgMail.append(mailSync1);

      const mailAsync = cue(api, s('g', { class: 'rv' }, [
        s('rect', { x: 8, y: 132, width: 1248, height: 104, rx: 12, fill: 'var(--warn-fill)', stroke: 'var(--warn)', 'stroke-width': 2.5, 'stroke-dasharray': '10 6' }),
        text(26, 162, 'Notification path (asynchronous · off confirmation path, R-04)', { class: 'lbl', fill: 'var(--warn)' }),
        text(26, 206, 'Notification (later)', { class: 'lbl' }),
        s('rect', { x: 250, y: 184, width: 760, height: 28, rx: 6, fill: 'var(--bad-fill)', stroke: 'var(--bad)', 'stroke-width': 2.5 }),
        text(1030, 206, '9,000 ms', { class: 'mono', fill: 'var(--bad)' }),
      ]), 'mail-async-span');
      svgMail.append(mailAsync);

      const traceCardBase = cue(api, card([title(`Trace · ${PK.request_id} (${fmtInt(PK.latency_ms)} ms total)`), svgBase]), 'trace-card-base');
      const traceCardMail = cue(api, card([title(`Trace · ${COR.changed_request_id} (booking vs notification)`), svgMail]), 'trace-card-mail');

      const logCard = cue(api, rv(card([
        title('Redacted structured log + queue'),
        el('div', { class: 'w11-log' }, [
          el('div', {}, [el('span', { class: 'k' }, 'request_id='), el('span', { class: 'v' }, PK.request_id), '  ', el('span', { class: 'k' }, 'release='), el('span', { class: 'v' }, PK.release)]),
          el('div', {}, [el('span', { class: 'k' }, 'level='), el('span', { class: 'bad' }, PK.log.level), '  ', el('span', { class: 'k' }, 'event='), el('span', { class: 'bad' }, `"${PK.log.event}"`)]),
          el('div', {}, [el('span', { class: 'k' }, 'pool_waiting='), el('span', { class: 'bad' }, String(PK.queue_depth)), '  ', el('span', { class: 'w11-small' }, '(credentials redacted)')]),
        ]),
      ])), 'log-card');

      const rolesRows = COR.signal_roles.map((r, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row', class: 'w11-nw' }, r.signal),
        el('td', {}, nb(r.answers)),
      ]), `signal-role-${i + 1}`));
      const rolesCard = cue(api, rv(card([
        title('What each signal answers'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Role of metric, trace and structured log' }, [
          thead(['Signal', 'Question it answers']),
          el('tbody', {}, rolesRows),
        ]),
      ])), 'roles-card');

      const baseGrid = el('div', { class: 'w11-grid', style: 'grid-template-columns:560px minmax(0,1fr);gap:14px', 'data-cond': 'storage-wait' }, [logCard, rolesCard]);
      const baseWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'storage-wait' }, [traceCardBase, baseGrid]);

      const mailCompare = cue(api, rv(card([
        title('Compare the two incidents'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Comparison of storage wait versus delayed notification' }, [
          thead(['Case', 'Confirmation trace', 'Where time went', 'System meaning']),
          el('tbody', {}, [
            el('tr', {}, [el('th', { scope: 'row', class: 'w11-mono' }, PK.request_id), el('td', { class: 'is-bad' }, '2,400 ms'), el('td', {}, 'storage wait (2,300 ms)'), el('td', {}, 'Booking path congested')]),
            el('tr', { class: 'is-focus' }, [el('th', { scope: 'row', class: 'w11-mono' }, COR.changed_request_id), el('td', { class: 'is-ok' }, '125 ms'), el('td', {}, 'notification later (9,000 ms)'), el('td', {}, 'Email delayed; booking confirmed')]),
          ]),
        ]),
      ])), 'mail-compare');
      const mailWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'delayed-email' }, [traceCardMail, mailCompare]);

      const st_ = cue(api, status('Latency metric flagged the spike — trace and log answer why'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [hdrBar, baseWrap, mailWrap, st_]));
      return { hdrReq, hdrLat, baseSpanNodes, baseSpanBars, logCard, rolesCard, mailSync1, mailAsync, mailCompare, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      if (id === 'storage-wait') {
        h.hdrReq.textContent = PK.request_id;
        h.hdrLat.textContent = `${fmtInt(PK.latency_ms)} ms`;
        h.baseSpanNodes.forEach((n) => show(n, st >= 2));
        show(h.logCard, st >= 3);
        show(h.rolesCard, st >= 4);
        const S = [
          [`Metric spikes to ${fmtInt(PK.latency_ms)} ms on ${PK.release} — what does it tell you?`, 'warn'],
          [`Metric flags the symptom (${PK.request_id}: ${fmtInt(PK.latency_ms)} ms); inspect the trace next`, 'warn'],
          ['Trace localizes 2,300 ms of the 2,400 ms in storage wait', 'bad'],
          [`Correlated log explains why: "${PK.log.event}" (pool_waiting = ${PK.queue_depth})`, 'bad'],
          ['Metric spots symptom, trace locates wait, log explains cause — joined by request ID', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) glow(api, h.hdrLat, AMBER);
        if (st === 2) {
          h.baseSpanBars.forEach((b, i) => growBar(api, b.rect, b.origin, i * 95, 520));
          glow(api, h.baseSpanNodes[2], RED);
        }
        if (st === 3) { changePulse(api, h.logCard); glow(api, h.logCard, AMBER); }
        if (st === 4) { changePulse(api, h.rolesCard); glow(api, h.rolesCard, GREEN); }
      } else {
        h.hdrReq.textContent = COR.changed_request_id;
        h.hdrLat.textContent = st === 0 ? 'user reports 9 s' : st === 1 ? 'confirm 125 ms' : '125 ms + 9,000 ms email';
        show(h.mailSync1, st >= 1);
        show(h.mailAsync, st >= 2);
        show(h.mailCompare, st >= 3);
        const S = [
          ['User reports a nine-second wait — check what the correlated trace shows', 'warn'],
          ['Booking confirmation finished in 125 ms (storage 60 ms)', 'ok'],
          ['Notification email waited 9,000 ms asynchronously off the booking path', 'warn'],
          [cap(CC.lesson) + ' — R-04 keeps confirmation and email separate', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) glow(api, h.mailSync1, GREEN);
        if (st === 2) { growBar(api, h.mailAsync.querySelector('rect:nth-of-type(2)'), '250px 198px', 80, 680); glow(api, h.mailAsync, AMBER); }
        if (st === 3) changePulse(api, h.mailCompare);
      }
    },
    print: [
      {
        title: `Correlated packet for ${PK.request_id} on release ${PK.release}`,
        condition: 'storage-wait',
        state: 4,
        principle: true,
        note: `Request ${PK.request_id} took ${fmtInt(PK.latency_ms)} ms: identity 40 ms, policy 5 ms, storage wait 2,300 ms, storage write 35 ms, response 20 ms. Correlated redacted log: level=warn, "${PK.log.event}", pool_waiting=${PK.queue_depth}.`,
      },
      {
        title: 'Changed cause: delayed notification off the confirmation path',
        condition: 'delayed-email',
        state: 3,
        note: `Request ${COR.changed_request_id} confirmed in 125 ms (storage 60 ms); notification ran later in 9,000 ms. ${cap(CC.lesson)}.`,
      },
    ],
  };

  // ================================================================== Scene 4: hypothesis-before-fix (Bridge)
  const OPT_LOOK = HYP.optional_lookup_comparison;
  const hypothesisScene = {
    id: 'hypothesis-before-fix',
    role: 'bridge',
    heading: 'A plausible story needs a distinguishing observation',
    lead: 'Write down what each candidate cause would predict, then rule out only what the evidence contradicts.',
    principle: 'Diagnosis advances by testing predictions and acknowledging gaps, not by naming the first familiar cause.',
    principleShort: 'Test competing hypotheses with observations that can rule them out.',
    conditions: [
      {
        id: 'full-packet',
        baseline: true,
        label: 'Three candidate causes tested against trace and queue',
        short: 'Trace & queue',
        states: [
          {
            caption: 'Three plausible causes fit a 2.4 s wait: storage, identity, or capacity.',
            prompt: {
              question: 'What is the right first diagnostic move before changing code?',
              options: [
                'Optimize the largest function first',
                'Predict observations, then check',
                'Restart the identity service now',
              ],
            },
          },
          { caption: '**Predicted observations:** each cause predicts a distinct trace or queueing signature.' },
          { caption: '**Evidence applied:** identity took 40 ms (ruled out); storage wait 2,300 ms + pool_waiting 17 supports slow storage.' },
          { caption: '**Wait vs compute:** a trace locates waits across boundaries; a profile locates expensive computation inside a function.', principle: true },
        ],
      },
      {
        id: 'missing-trace',
        label: 'The trace sample is missing from the packet',
        short: 'No trace',
        states: [
          {
            caption: 'Remove the trace. Only 2,400 ms latency and pool_waiting = 17 remain.',
            prompt: {
              question: 'The trace is missing and no identity log appears. What follows?',
              options: [
                'Identity is confirmed healthy',
                'Storage is the single cause',
                'Multiple causes stay open',
              ],
            },
          },
          { caption: '**Weaker conclusion:** without the span breakdown, you see storage pressure yet cannot rule out upstream waits.' },
          { caption: 'An absent log entry can reflect incomplete collection or sampling rather than an event that never occurred.', principle: true },
        ],
      },
      {
        id: 'lookup-index',
        label: 'Optional depth: hold query and R-01 fixed, grow stored bookings',
        short: 'Scan vs index',
        states: [
          {
            caption: 'Compare scanning every booking against an index with R-01 fixed.',
            prompt: {
              question: 'Stored bookings grow while the query stays fixed. What does an index add?',
              options: [
                'Narrower lookup, plus write upkeep',
                'Faster reads and writes, no cost',
                'Same speedup for every workload',
              ],
            },
          },
          { caption: '**Qualitative comparison (no timings):** scanning grows with every row; an index narrows lookup while adding storage and write work.' },
          { caption: 'Operation counts are not elapsed time. Test with a **representative read/write workload** while keeping R-01 authoritative.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const hRows = HYP.hypotheses.map((item) => {
        const pred = el('td', {}, '');
        const evid = el('td', {}, '');
        const verd = el('td', {}, '');
        const tr = cue(api, el('tr', {}, [
          el('th', { scope: 'row', class: 'w11-nw' }, item.cause),
          pred, evid, verd,
        ]), `hyp-${item.id}`);
        return { tr, pred, evid, verd, item };
      });
      const hypCard = cue(api, card([
        title('Hypothesis · prediction · evidence'),
        el('table', { class: 'w11-table', 'aria-label': 'Candidate causes, predicted observations, observed evidence and verdicts' }, [
          thead(['Candidate cause', 'Predicted observation', 'Observed evidence', 'Verdict']),
          el('tbody', {}, hRows.map((r) => r.tr)),
        ]),
      ]), 'hyp-table');

      const traceProfile = cue(api, rv(el('div', { class: 'w11-grid w11-two' }, [
        card([
          title('Waiting across a boundary → Trace'),
          el('p', { class: 'w11-small' }, cap(HYP.curriculum_refinement.observations.trace) + '. Here storage wait takes 2,300 ms — rewriting local parsing code will not shorten it.'),
        ], 'is-ok'),
        card([
          title('Computation inside a function → Profile'),
          el('p', { class: 'w11-small' }, cap(HYP.curriculum_refinement.observations.profile) + '. Check which work actually limits the user outcome before optimizing.'),
        ], 'is-violet'),
      ])), 'trace-vs-profile');

      const missingNote = cue(api, rv(el('div', { class: 'w11-note w11-note--warn' },
        'Trace sample unavailable (sampled out or not collected). Absent log entries indicate an observation gap, not an absent failure.')), 'missing-note');

      const diagWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'full-packet,missing-trace' }, [hypCard, traceProfile, missingNote]);

      const heldBar = cue(api, el('div', { class: 'w11-rule w11-rule--violet' }, [
        el('span', { class: 'w11-rule-id' }, 'HELD FIXED'),
        el('span', {}, 'Same overlap query · same required result · authoritative R-01 no-overlap check'),
      ]), 'lookup-fixed');

      const lookRows = HYP.lookup_qualitative.sizes.map((row, i) => cue(api, rv(el('tr', {}, [
        el('th', { scope: 'row' }, row.label),
        el('td', {}, row.scan),
        el('td', {}, row.index),
      ])), `lookup-row-${i + 1}`));
      const lookTable = cue(api, card([
        title('Qualitative comparison as stored data grows (no benchmark timings)'),
        el('table', { class: 'w11-table', 'aria-label': 'Qualitative comparison of scanning every booking versus using an index' }, [
          thead(['Stored data size', 'Examine every booking (scan)', 'Use room-time index (subset)']),
          el('tbody', {}, lookRows),
        ]),
      ]), 'lookup-table');

      const costCard = cue(api, rv(card([
        title('Three costs & next evidence needed'),
        el('div', { class: 'w11-grid w11-three', style: 'gap:12px;margin-bottom:8px' }, [
          el('div', { class: 'w11-note w11-note--ok' }, [el('b', {}, 'Lookup work: '), 'narrows scanned subset']),
          el('div', { class: 'w11-note w11-note--warn' }, [el('b', {}, 'Index storage: '), 'extra structure on disk/memory']),
          el('div', { class: 'w11-note w11-note--bad' }, [el('b', {}, 'Write upkeep: '), 'maintained on every booking write']),
        ]),
        el('p', { class: 'w11-small' }, [el('b', { style: 'color:var(--text)' }, 'Next evidence: '), cap(OPT_LOOK.next_evidence), '. ', OPT_LOOK.scope]),
      ])), 'lookup-costs');

      const lookWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'lookup-index' }, [heldBar, lookTable, costCard]);
      const st_ = cue(api, status('List competing hypotheses and predictions before editing code'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [diagWrap, lookWrap, st_]));
      return { hRows, traceProfile, missingNote, lookRows, costCard, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      if (id === 'full-packet') {
        h.hRows.forEach(({ tr, pred, evid, verd, item }) => {
          pred.textContent = st >= 1 ? item.predicted : '—';
          evid.textContent = st >= 2 ? item.evidence_full : '—';
          tr.classList.remove('is-ok', 'is-bad', 'is-focus', 'is-dim');
          if (st >= 2) {
            const k = item.verdict_full === 'supported' ? 'ok' : item.verdict_full === 'ruled out' ? 'bad' : 'warn';
            verd.replaceChildren(verdict(k, cap(item.verdict_full)));
            if (k === 'ok') tr.classList.add('is-ok');
            else if (k === 'bad') tr.classList.add('is-dim');
            else tr.classList.add('is-focus');
          } else {
            verd.textContent = 'Open';
          }
        });
        show(h.traceProfile, st >= 3);
        show(h.missingNote, false);
        const S = [
          ['Three candidate causes — state what observation separates them', 'warn'],
          ['Each cause predicts a distinct trace or queue signature', 'warn'],
          ['Identity ruled out (40 ms); slow storage supported (2,300 ms, pool_waiting = 17)', 'ok'],
          ['Trace locates external waits; profile locates CPU work inside a function', 'violet'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.hRows.forEach((r, i) => changePulse(api, r.tr, i * 90));
        if (st === 2) { h.hRows.forEach((r, i) => changePulse(api, r.tr, i * 90)); glow(api, h.hRows[0].tr, GREEN); }
        if (st === 3) { changePulse(api, h.traceProfile); glow(api, h.traceProfile, VIOLET); }
      } else if (id === 'missing-trace') {
        h.hRows.forEach(({ tr, pred, evid, verd, item }) => {
          pred.textContent = item.predicted;
          evid.textContent = st >= 1 ? item.evidence_no_trace : 'Trace sample removed';
          tr.classList.remove('is-ok', 'is-bad', 'is-focus', 'is-dim');
          if (st >= 1) {
            verd.replaceChildren(verdict('warn', 'Open'));
            tr.classList.add('is-focus');
          } else {
            verd.textContent = 'Open';
          }
        });
        show(h.traceProfile, false);
        show(h.missingNote, st >= 2);
        const S = [
          ['Trace sample removed — compare what conclusions remain justified', 'warn'],
          ['Without the trace, all three causes remain open to further check', 'warn'],
          ['An absent log reflects an observation gap, not certainty that nothing failed', 'bad'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.hRows.forEach((r, i) => changePulse(api, r.tr, i * 90));
        if (st === 2) { changePulse(api, h.missingNote); glow(api, h.missingNote, AMBER); }
      } else {
        h.lookRows.forEach((r) => show(r, st >= 1));
        show(h.costCard, st >= 2);
        const S = [
          ['Hold query and R-01 fixed; vary stored bookings to compare scan vs index', 'warn'],
          ['Scanning grows with every row; an index narrows lookup while adding write work', 'violet'],
          ['Measure the trade-off on a representative read/write workload; counts are not timings', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.lookRows.forEach((r, i) => changePulse(api, r, i * 110));
        if (st === 2) { changePulse(api, h.costCard); glow(api, h.costCard, VIOLET); }
      }
    },
    print: [
      {
        title: 'Testing three hypotheses with trace and queue evidence',
        condition: 'full-packet',
        state: 3,
        principle: true,
        note: 'Identity failure is ruled out by the 40 ms identity span; slow storage is supported by 2,300 ms storage wait and pool_waiting = 17. Traces localize waits across boundaries; profiles locate computation inside functions.',
      },
      {
        title: 'Changed evidence: missing trace sample',
        condition: 'missing-trace',
        state: 2,
        note: 'Without the trace segment, multiple causes stay open. Absent log entries reflect incomplete collection or sampling rather than confirmation that an event never occurred.',
      },
      {
        title: 'Optional depth: qualitative scan versus index trade-off',
        condition: 'lookup-index',
        state: 2,
        note: 'Fixed: overlap query, required result and authoritative R-01 decision. Changed: stored data size. An index narrows lookup work while adding storage and write maintenance; evaluate on a representative read/write workload (no benchmark speedup figures).',
      },
    ],
  };

  // ================================================================== Scene 5: retry-amplification (Anchor + Run)
  const NAIVE_ROWS = RM.rows.naive;
  const BOUND_ROWS = RM.rows.bounded;
  const NAIVE_SUM = RM.summary.naive;
  const BOUND_SUM = RM.summary.bounded;

  function simulateQueues(rows) {
    let q = ['Q1#1', 'Q2#1', 'Q3#1', 'Q4#1', 'Q5#1', 'Q6#1'];
    const states = [{ round: 0, served: [], dropped: [], submitted: [], queue: q.slice(), timeouts: 0, circuit: false, unique: 0, dup: 0 }];
    rows.forEach((r) => {
      const rem = new Set([...r.served, ...r.dropped]);
      q = q.filter((x) => !rem.has(x)).concat(r.submitted);
      states.push({
        round: r.round,
        served: r.served,
        dropped: r.dropped,
        submitted: r.submitted,
        queue: q.slice(),
        timeouts: r.timeouts,
        circuit: r.circuit_open,
        unique: r.unique_done_cum,
        dup: r.duplicates_cum,
      });
    });
    return states;
  }
  const SIM = { naive: simulateQueues(NAIVE_ROWS), bounded: simulateQueues(BOUND_ROWS) };

  const retryScene = {
    id: 'retry-amplification',
    role: 'anchor',
    run: { intervalMs: 1200 },
    heading: 'Trying harder can increase the pressure on a failing dependency',
    lead: 'Six unique requests (Q1–Q6) arrive at a dependency serving 2 attempts per round; Q6#1 drops in round 1.',
    principle: 'Recovery behavior must account for shared capacity and the possibility that an earlier attempt already had an effect.',
    principleShort: 'Bound retries with backoff and limits; protect shared capacity.',
    conditions: [
      {
        id: 'naive',
        baseline: true,
        label: 'Immediate retries while earlier attempts stay queued',
        short: 'Naive retries',
        states: [
          {
            caption: 'Six originals (Q1#1–Q6#1) enter FIFO at 2/round; Q6#1 drops in round 1.',
            prompt: {
              question: 'Four requests time out in round 1. What happens if all retry right away?',
              options: [
                'Queue clears faster as retries push ahead',
                'Retries pile up and cause duplicates',
                'Only Q6 retries because it dropped',
              ],
            },
          },
          { caption: '**Round 1:** Q1#1 and Q2#1 succeed; Q6#1 drops. Four timeouts add Q3#2–Q6#2 — **queue jumps to 7**.' },
          { caption: '**Round 2:** Q3#1 and Q4#1 succeed; Q5 and Q6 add Q5#3 and Q6#3. **Queue stays at peak 7**.' },
          { caption: '**Round 3:** Q5#1 succeeds, then **Q3#2 runs as duplicate #1** — Q3 already succeeded in round 2.' },
          { caption: '**Round 4:** Q4#2 and Q5#2 both run as **duplicates (3 total)** while Q6 still waits behind them.' },
          { caption: '**Round 5:** Q6#2 finishes (all 6 unique done), Q5#3 is duplicate #4, and **3 stale Q6 retries** remain.' },
          { caption: '**Round 6:** Q6#3 and Q6#4 both execute as **duplicates (6 total)**; Q6#5 remains.' },
          { caption: `**Round 7 drain:** Q6#5 is **duplicate #7**. Naive served **${NAIVE_SUM.served_attempts_total} attempts** for 6 requests (${NAIVE_SUM.duplicate_effects} duplicates).` },
        ],
      },
      {
        id: 'bounded',
        label: 'Max 1 retry, 2-round backoff, 4-round budget, circuit breaker',
        short: 'Bounded + circuit',
        states: [
          {
            caption: 'Same 6 requests, capacity 2/round, dropped Q6#1 — now bounded with circuit.',
            prompt: {
              question: 'With max 1 retry, 2-round backoff and a circuit breaker, what changes?',
              options: [
                'Peak queue stays at 7, only slower',
                'Q6 never finishes and fails',
                'Peak drops to 3 with 0 duplicates',
              ],
            },
          },
          { caption: '**Round 1:** Q1#1, Q2#1 succeed; Q6#1 drops. 4 timeouts **open the circuit** for 2 rounds — **0 retries added, queue 3**.' },
          { caption: '**Round 2:** Q3#1, Q4#1 succeed; circuit stays **open** so waiting clients hold back. Queue drops to **1**.' },
          { caption: '**Round 3:** Q5#1 succeeds; circuit **closes**. Q6 waited 2 rounds and submits its single retry **Q6#2**.' },
          { caption: `**Round 4 drain:** Q6#2 succeeds. All 6 done in round 4, **peak 3, 0 duplicates, ${BOUND_SUM.served_attempts_total} served**. Recall Week 6 operation keys.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const kRound = el('span', { class: 'val' }, '0');
      const kQueue = el('span', { class: 'val' }, '6');
      const kDone = el('span', { class: 'val' }, '0 / 6');
      const kDup = el('span', { class: 'val' }, '0');
      const kCirc = el('span', { class: 'val' }, 'Closed');
      const kpiQ = el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Queue depth'), kQueue]);
      const kpiD = el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Duplicates'), kDup]);
      const kpiC = el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Circuit gate'), kCirc]);
      const kpiRow = cue(api, el('div', { class: 'w11-grid', style: 'grid-template-columns:repeat(5,minmax(0,1fr));gap:10px' }, [
        el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Round'), kRound]),
        kpiQ,
        el('div', { class: 'w11-kpi is-ok' }, [el('span', { class: 'lbl' }, 'Unique done'), kDone]),
        kpiD,
        kpiC,
      ]), 'retry-counters');

      const svg = window.VC.svg(1264, 232, { label: 'FIFO queue of original and retry attempts feeding a 2-per-round dependency behind a circuit gate', uid: api.uid });
      svg.classList.add('w11-svg');
      svg.style.height = '232px';
      cue(api, svg, 'queue-diagram');

      svg.append(s('rect', { x: 8, y: 12, width: 704, height: 142, rx: 14, fill: 'var(--surface)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
      svg.append(text(24, 40, 'FIFO Queue (originals in blue · retries in amber)', { class: 'sub' }));
      arrow(svg, { from: { x: 712, y: 84 }, to: { x: 754, y: 84 }, kind: 'accent', uid: api.uid });

      const circuitBar = s('g', {});
      const circuitRect = s('rect', { x: 756, y: 12, width: 148, height: 142, rx: 14, fill: 'var(--surface-2)', stroke: 'var(--ok)', 'stroke-width': 2.5 });
      const circuitLbl = text(830, 72, 'Circuit', { class: 'lbl', 'text-anchor': 'middle' });
      const circuitState = text(830, 104, 'CLOSED', { class: 'mono', 'text-anchor': 'middle', fill: 'var(--ok)' });
      circuitBar.append(circuitRect, circuitLbl, circuitState);
      svg.append(cue(api, circuitBar, 'circuit-gate'));
      arrow(svg, { from: { x: 904, y: 84 }, to: { x: 946, y: 84 }, kind: 'accent', uid: api.uid });

      svg.append(s('rect', { x: 948, y: 12, width: 308, height: 142, rx: 14, fill: 'var(--surface-2)', stroke: 'var(--accent)', 'stroke-width': 2.5 }));
      svg.append(text(1102, 40, 'Dependency (2 / round)', { class: 'lbl', 'text-anchor': 'middle' }));
      svg.append(text(948, 194, 'Served this round:', { class: 'sub' }));
      svg.append(text(24, 194, 'Submitted / dropped:', { class: 'sub' }));

      const queueGroup = s('g', {});
      const servedGroup = s('g', {});
      const eventGroup = s('g', {});
      svg.append(queueGroup, servedGroup, eventGroup);

      const drawPill = (x, y, label, cls) => {
        const w = 82, h = 36;
        return s('g', { class: `w11-pill ${cls}`.trim() }, [
          s('rect', { x, y, width: w, height: h, rx: 9 }),
          text(x + w / 2, y + 24, label),
        ]);
      };

      const naiveCmpRow = el('tr', { class: 'is-bad' }, [
        el('th', { scope: 'row' }, 'Naive (immediate)'),
        el('td', { class: 'num w11-mono' }, String(NAIVE_SUM.peak_queue_after_round)),
        el('td', { class: 'num w11-mono' }, `Round ${NAIVE_SUM.all_unique_done_round}`),
        el('td', { class: 'num w11-mono is-bad' }, String(NAIVE_SUM.duplicate_effects)),
        el('td', { class: 'num w11-mono' }, `Round ${NAIVE_SUM.queue_empty_round}`),
        el('td', { class: 'num w11-mono' }, String(NAIVE_SUM.served_attempts_total)),
      ]);
      const boundCmpRow = el('tr', { class: 'is-ok' }, [
        el('th', { scope: 'row' }, 'Bounded + circuit'),
        el('td', { class: 'num w11-mono' }, String(BOUND_SUM.peak_queue_after_round)),
        el('td', { class: 'num w11-mono' }, `Round ${BOUND_SUM.all_unique_done_round}`),
        el('td', { class: 'num w11-mono is-ok' }, String(BOUND_SUM.duplicate_effects)),
        el('td', { class: 'num w11-mono' }, `Round ${BOUND_SUM.queue_empty_round}`),
        el('td', { class: 'num w11-mono' }, String(BOUND_SUM.served_attempts_total)),
      ]);
      const cmpCard = cue(api, rv(card([
        title('Toy model comparison (identical arrivals, Q6#1 dropped in round 1)'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Naive retries versus bounded retries with circuit breaker' }, [
          thead([
            'Policy',
            { label: 'Peak queue', cls: 'num' },
            { label: 'All 6 done', cls: 'num' },
            { label: 'Duplicates', cls: 'num' },
            { label: 'Drains', cls: 'num' },
            { label: 'Served', cls: 'num' },
          ]),
          el('tbody', {}, [naiveCmpRow, boundCmpRow]),
        ]),
      ])), 'retry-comparison');

      const guardNote = cue(api, rv(el('div', { class: 'w11-note w11-note--violet' },
        nb('Admission control (bounded queues, load shedding) protects admitted work and keeps honest unavailability over false confirmation. Operation keys (Week 6) guard against duplicates; jitter spreads synchronized retries.'))), 'admission-note');

      const st_ = cue(api, status('Step or click Run to watch attempts enter the 2-per-round dependency'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [kpiRow, card([svg]), cmpCard, guardNote, st_]));
      return { kRound, kQueue, kDone, kDup, kCirc, kpiQ, kpiD, kpiC, circuitBar, circuitRect, circuitState, queueGroup, servedGroup, eventGroup, drawPill, cmpCard, naiveCmpRow, boundCmpRow, guardNote, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      const snap = SIM[id][st] || SIM[id][0];
      const prev = st > 0 ? SIM[id][st - 1] : null;
      const prevDup = prev ? prev.dup : 0;

      h.kRound.textContent = String(snap.round);
      h.kQueue.textContent = String(snap.queue.length);
      h.kDone.textContent = `${snap.unique} / 6`;
      h.kDup.textContent = String(snap.dup);
      h.kCirc.textContent = snap.circuit ? 'OPEN' : 'Closed';

      h.kpiQ.className = `w11-kpi ${snap.queue.length >= 6 ? 'is-bad' : snap.queue.length >= 4 ? 'is-warn' : 'is-ok'}`;
      h.kpiD.className = `w11-kpi ${snap.dup > 0 ? 'is-bad' : 'is-ok'}`;
      h.kpiC.className = `w11-kpi ${snap.circuit ? 'is-warn' : 'is-ok'}`;

      h.circuitRect.setAttribute('stroke', snap.circuit ? 'var(--bad)' : 'var(--ok)');
      h.circuitRect.setAttribute('fill', snap.circuit ? 'var(--bad-fill)' : 'var(--surface-2)');
      h.circuitState.textContent = snap.circuit ? 'OPEN' : 'CLOSED';
      h.circuitState.setAttribute('fill', snap.circuit ? 'var(--bad)' : 'var(--ok)');

      const qNodes = snap.queue.map((tok, i) => {
        const isRetry = !tok.endsWith('#1');
        return h.drawPill(22 + i * 94, 78, tok, isRetry ? 'is-retry' : '');
      });
      if (!qNodes.length) qNodes.push(text(360, 104, 'Queue empty', { class: 'sub', 'text-anchor': 'middle' }));
      h.queueGroup.replaceChildren(...qNodes);

      const sNodes = snap.served.map((tok, i) => {
        const isRetry = !tok.endsWith('#1');
        const isDup = isRetry && snap.dup > prevDup && !(id === 'bounded' && tok === 'Q6#2') && !(id === 'naive' && tok === 'Q6#2');
        const pillNode = h.drawPill(972 + i * 116, 78, tok, isDup ? 'is-dup' : 'is-ok');
        if (st > 0) slideInX(api, pillNode, -26, i * 90);
        return pillNode;
      });
      if (!sNodes.length) sNodes.push(text(1102, 104, 'Idle (Round 0)', { class: 'sub', 'text-anchor': 'middle' }));
      h.servedGroup.replaceChildren(...sNodes);

      const evNodes = [];
      let ex = 236;
      snap.dropped.forEach((tok) => {
        const p = h.drawPill(ex, 170, `${tok} ×`, 'is-drop');
        if (st > 0) changePulse(api, p);
        evNodes.push(p);
        ex += 94;
      });
      snap.submitted.forEach((tok, i) => {
        const p = h.drawPill(ex, 170, `+${tok}`, 'is-retry');
        if (st > 0) slideInX(api, p, 18, i * 65);
        evNodes.push(p);
        ex += 94;
      });
      if (!evNodes.length) evNodes.push(text(236, 194, snap.circuit ? 'Retries held while circuit is open' : 'No new retries submitted', { class: 'sub' }));
      h.eventGroup.replaceChildren(...evNodes);

      const servedTxt = snap.served.length ? snap.served.join(', ') : 'none yet';
      h.servedGroup.append(text(1122, 194, servedTxt, { class: 'mono', fill: snap.dup > prevDup ? 'var(--bad)' : 'var(--ok)' }));

      // Keep prediction answers hidden at state 0: reveal summary rows only after each policy finishes.
      const showCmp = (id === 'naive' && st >= 7) || (id === 'bounded' && st >= 4);
      show(h.cmpCard, showCmp);
      h.boundCmpRow.hidden = !(id === 'bounded' && st >= 4);
      show(h.guardNote, (id === 'naive' && st >= 7) || (id === 'bounded' && st >= 3));

      if (st > 0 && prev && snap.circuit !== prev.circuit) glow(api, h.circuitBar, snap.circuit ? RED : GREEN);
      if (st > 0 && snap.dup > prevDup) glow(api, h.kpiD, RED);
      if ((id === 'naive' && st === 7) || (id === 'bounded' && st === 4)) glow(api, h.cmpCard, id === 'bounded' ? GREEN : RED);

      if (id === 'naive') {
        const msgs = [
          ['Round 0: 6 originals queued — Q6#1 will drop in round 1', 'warn'],
          ['Round 1: 4 timeouts add 4 retries immediately → queue jumps to 7', 'bad'],
          ['Round 2: Q3#1 and Q4#1 succeed; 2 more retries keep queue at 7', 'bad'],
          ['Round 3: Q3#2 runs after Q3 already succeeded → first duplicate effect', 'bad'],
          ['Round 4: Q4#2 and Q5#2 waste both slots on duplicates (3 total)', 'bad'],
          ['Round 5: all 6 unique requests finish, yet 3 stale Q6 retries remain', 'warn'],
          ['Round 6: Q6#3 and Q6#4 add 2 more duplicate effects (6 total)', 'bad'],
          ['Round 7: drained after 13 served attempts and 7 duplicate effects', 'bad'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
      } else {
        const msgs = [
          ['Round 0: bounded policy (max 1 retry, 2-round backoff, circuit breaker)', 'warn'],
          ['Round 1: 4 timeouts open circuit → 0 retries added, queue drops to 3', 'warn'],
          ['Round 2: circuit stays open; originals drain smoothly (queue 1)', 'ok'],
          ['Round 3: circuit closes; Q6 submits single allowed retry Q6#2', 'ok'],
          ['Round 4: Q6#2 succeeds — all 6 done in round 4, peak 3, 0 duplicates', 'ok'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
      }
    },
    print: [
      {
        title: 'Naive immediate retries peak at 7 queued attempts and 7 duplicate effects',
        condition: 'naive',
        state: 7,
        note: 'Capacity 2/round, Q1–Q6 arrive in round 1, Q6#1 drops in round 1. Naive retries peak at 7 queued attempts, complete all 6 unique requests in round 5 with 7 duplicate effects, and drain in round 7 (13 served attempts). Toy mechanism model, not a live measurement.',
      },
      {
        title: 'Bounded retries with backoff and circuit breaker',
        condition: 'bounded',
        state: 4,
        principle: true,
        note: 'Max 1 retry after 2-round backoff, 4-round timeout budget, circuit opens at ≥ 4 timeouts for 2 rounds. Peak queue drops to 3, all 6 complete in round 4 with 0 duplicate effects (6 served attempts). Operation keys (Week 6) prevent duplicate writes; bounded queues and load shedding preserve honest unavailability.',
      },
    ],
  };

  // ================================================================== Scene 6: mitigate-and-communicate (Bridge)
  const mitigateScene = {
    id: 'mitigate-and-communicate',
    role: 'bridge',
    heading: 'Restoring a useful service and explaining a cause are different jobs',
    lead: 'Separate fast, safe harm reduction from later causal investigation and keep updates accurate.',
    principle: 'Incident response should reduce harm, preserve evidence, and keep claims proportionate to what is known.',
    principleShort: 'Reduce harm first, preserve evidence, and report only known facts.',
    conditions: [
      {
        id: 'safe-mitigation',
        baseline: true,
        label: 'Bookings slow to 2.4 s; exposure rollback is safe',
        short: 'Slow bookings',
        states: [
          {
            caption: 'Users face 2.4 s booking waits and timeouts. Decide the order.',
            prompt: {
              question: 'Must the team confirm full root cause before mitigating?',
              options: [
                'No: restore safely, then investigate',
                'Yes: settle root cause before acting',
                'Yes: updates wait for final report',
              ],
            },
          },
          { caption: '**Detect & assess impact:** coordinator confirms booking slowdown and preserves traces and logs before changing anything.' },
          { caption: '**Mitigate & verify:** operator rolls back exposure of quick_rebook; pool_waiting drops to 0 and bookings return within 2 s.' },
          { caption: '**Communicate & investigate:** communicator shares verified impact without guessing cause; causal work follows.', principle: true },
        ],
      },
      {
        id: 'unsafe-rollback',
        label: 'Code rollback is unsafe: 300 records use a newer format',
        short: 'Rollback unsafe',
        states: [
          {
            caption: 'Rolling back code would break 300 stored bookings in the new format.',
            prompt: {
              question: 'Code rollback is unsafe. Which mitigation protects users?',
              options: [
                'Force rollback and repair data later',
                'Degrade nonessential work; keep R-01',
                'Wait until post-incident review ends',
              ],
            },
          },
          { caption: '**Rollback blocked:** previous code cannot read the 300 new records. Blind rollback would widen the outage.' },
          { caption: '**Safe degradation:** keep A-101 live, pause week-view search, shed retries, keep R-01 intact and state exact scope.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 186, { label: 'Six-stage incident timeline separating immediate response from later causal investigation', uid: api.uid });
      svg.classList.add('w11-svg');
      svg.style.height = '186px';
      cue(api, svg, 'incident-timeline');

      svg.append(s('rect', { x: 8, y: 10, width: 1018, height: 164, rx: 14, fill: 'var(--accent-fill)', stroke: 'var(--accent)', 'stroke-width': 2 }));
      svg.append(text(24, 38, 'IMMEDIATE RESPONSE (REDUCE HARM & PRESERVE EVIDENCE)', { class: 'sub', fill: 'var(--accent-strong)' }));
      svg.append(s('rect', { x: 1042, y: 10, width: 214, height: 164, rx: 14, fill: 'var(--violet-fill)', stroke: 'var(--violet)', 'stroke-width': 2, 'stroke-dasharray': '8 6' }));
      svg.append(text(1149, 38, 'LATER WORK', { class: 'sub', 'text-anchor': 'middle', fill: 'var(--violet)' }));

      const stageBoxes = MIT.stages.map((stObj, i) => {
        const x = i < 5 ? 22 + i * 200 : 1060;
        const w = 172;
        const g = s('g', { class: 'w11-box' }, [
          s('rect', { x, y: 56, width: w, height: 96, rx: 12 }),
          text(x + w / 2, 92, `${i + 1}. ${stObj.label}`, { class: 'lbl', 'text-anchor': 'middle' }),
          text(x + w / 2, 122, wrapLines(stObj.phase === 'later' ? 'Causal review' : 'Live incident', 18), { class: 'sub', 'text-anchor': 'middle' }),
        ]);
        if (i < 4) arrow(svg, { from: { x: x + w, y: 104 }, to: { x: x + 198, y: 104 }, kind: 'accent', uid: api.uid });
        if (i === 4) arrow(svg, { from: { x: x + w, y: 104 }, to: { x: 1058, y: 104 }, kind: 'violet', dashed: true, uid: api.uid });
        svg.append(g);
        return cue(api, g, `stage-${stObj.id}`);
      });

      const roleRows = MIT.roles.map((r, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row', class: 'w11-nw' }, r.role),
        el('td', {}, r.job),
      ]), `role-${i + 1}`));
      const rolesCard = cue(api, card([
        title('Explicit roles & handoff'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Incident response roles' }, [
          thead(['Role', 'Responsibility']),
          el('tbody', {}, roleRows),
        ]),
        el('p', { class: 'w11-small', style: 'margin-top:8px' }, MIT.small_team_note),
      ]), 'roles-card');

      const mTitle = title('Selected mitigation');
      const mAction = el('dd', {});
      const mWhy = el('dd', {});
      const mVer = el('dd', {});
      const mMsg = el('dd', {});
      const mitCard = cue(api, rv(card([
        mTitle,
        el('dl', { class: 'w11-kv', style: 'grid-template-columns:150px minmax(0,1fr)' }, [
          el('dt', {}, 'Action'), mAction,
          el('dt', {}, 'Why safe'), mWhy,
          el('dt', {}, 'Verified by'), mVer,
          el('dt', {}, 'User notice'), mMsg,
        ]),
      ])), 'mitigation-card');

      const st_ = cue(api, status('Choose a safe mitigation before chasing the complete root cause'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [
        card([svg]),
        el('div', { class: 'w11-grid', style: 'grid-template-columns:560px minmax(0,1fr);gap:14px' }, [rolesCard, mitCard]),
        st_,
      ]));
      return { stageBoxes, mTitle, mAction, mWhy, mVer, mMsg, mitCard, st_ };
    },
    render(h, v, api) {
      const base = v.conditionId === 'safe-mitigation';
      const st = v.state;
      h.stageBoxes.forEach((b, i) => {
        b.classList.remove('is-ok', 'is-warn', 'is-bad', 'is-violet', 'is-dim');
        if (base) {
          if (st === 1) b.classList.add(i <= 1 ? 'is-warn' : 'is-dim');
          else if (st === 2) b.classList.add(i <= 1 ? 'is-ok' : i <= 3 ? 'is-warn' : 'is-dim');
          else if (st >= 3) b.classList.add(i <= 4 ? 'is-ok' : 'is-violet');
        } else {
          if (st === 1) b.classList.add(i === 2 ? 'is-bad' : i < 2 ? 'is-ok' : 'is-dim');
          else if (st >= 2) b.classList.add(i <= 4 ? 'is-ok' : 'is-violet');
        }
      });

      if (base) {
        const S = MIT.safe_mitigation;
        show(h.mitCard, st >= 2);
        h.mTitle.textContent = 'Safe mitigation · exposure rollback';
        h.mAction.replaceChildren(...nb(S.action));
        h.mAction.className = 'is-focus';
        h.mWhy.replaceChildren(...nb(S.why_safe));
        h.mVer.replaceChildren(...nb(S.verification));
        h.mVer.className = 'is-ok';
        h.mMsg.textContent = st >= 3 ? `“${S.status_message}”` : 'Drafted once recovery evidence arrives';
        const msgs = [
          ['Booking slowdown detected — decide whether mitigation waits for root cause', 'warn'],
          ['Detect & assess: scope confirmed, traces and logs preserved before action', 'warn'],
          ['Mitigate & verify: exposure rolled back, pool_waiting drops to 0 (< 2 s)', 'ok'],
          ['Communicate known facts accurately; investigate cause on preserved evidence', 'ok'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
        if (st === 1) { glow(api, h.stageBoxes[0], AMBER); glow(api, h.stageBoxes[1], AMBER); }
        if (st === 2) { glow(api, h.stageBoxes[2], GREEN); glow(api, h.stageBoxes[3], GREEN); changePulse(api, h.mitCard); glow(api, h.mitCard, GREEN); }
        if (st === 3) { glow(api, h.stageBoxes[4], GREEN); glow(api, h.stageBoxes[5], VIOLET); }
      } else {
        const U = MIT.unsafe_rollback;
        show(h.mitCard, st >= 1);
        h.mTitle.textContent = st === 1 ? 'Code rollback blocked' : 'Alternative mitigation · graceful degradation';
        h.mAction.replaceChildren(...nb(st === 1 ? U.blocker : U.alternative));
        h.mAction.className = st === 1 ? 'is-bad' : 'is-focus';
        h.mWhy.replaceChildren(...nb(st === 1 ? 'Rollback would break state compatibility' : U.why_safe));
        h.mVer.replaceChildren(...nb(st === 1 ? 'Wait for compatibility-safe option' : U.verification));
        h.mVer.className = st === 1 ? '' : 'is-ok';
        h.mMsg.textContent = st >= 2 ? `“${U.status_message}”` : 'Not sent until safe mitigation is chosen';
        const msgs = [
          ['Code rollback conflicts with 300 stored bookings in the new format', 'warn'],
          ['Rollback unsafe: previous release cannot read the 300 stored records', 'bad'],
          ['Pause nonessential week-view search & shed retries while preserving R-01', 'ok'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
        if (st === 1) { glow(api, h.stageBoxes[2], RED); changePulse(api, h.mitCard); glow(api, h.mitCard, RED); }
        if (st === 2) { glow(api, h.stageBoxes[4], GREEN); glow(api, h.stageBoxes[5], VIOLET); changePulse(api, h.mitCard); glow(api, h.mitCard, GREEN); }
      }
    },
    print: [
      {
        title: 'Incident timeline and safe exposure rollback',
        condition: 'safe-mitigation',
        state: 3,
        principle: true,
        note: 'Stages: Detect → Assess impact → Mitigate → Verify recovery → Communicate → Investigate. Safe here because stored format is unchanged and R-01 holds. Roles (coordinator, operator, communicator) keep handoffs explicit.',
      },
      {
        title: 'Changed condition: rollback unsafe due to state compatibility',
        condition: 'unsafe-rollback',
        state: 2,
        note: 'When 300 stored records make code rollback unsafe, degrade nonessential week-view search and shed retries while preserving R-01 and communicating exact scope.',
      },
    ],
  };

  // ================================================================== Scene 7: actionable-alerts (Bridge)
  const alertsScene = {
    id: 'actionable-alerts',
    role: 'bridge',
    heading: 'An alert should help someone decide what to do',
    lead: 'Compare noisy resource pings against a signal tied to the service objective and a next check.',
    principle: 'Alerting should connect a meaningful condition to an appropriate response, not merely report that a number changed.',
    principleShort: 'Page on user-impact conditions with a clear next action.',
    conditions: [
      {
        id: 'noisy-vs-actionable',
        baseline: true,
        label: 'Noisy CPU alert stream versus a user-impact alert',
        short: 'Noisy vs SLO',
        states: [
          {
            caption: 'Resource monitors fire whenever CPU crosses a fixed threshold.',
            prompt: {
              question: 'CPU spikes to 82% for two minutes. Should that wake someone?',
              options: [
                'Yes: over 80% is always an outage',
                'Yes: CPU replaces user checks',
                'No: check impact and next action',
              ],
            },
          },
          { caption: '**Noisy stream:** CPU 82%, CPU 79%, Memory 71% — no service objective named, no decision attached.' },
          { caption: '**Actionable alert:** names Q-02, Booking, corroborating burn windows and the next diagnostic question.', principle: true },
        ],
      },
      {
        id: 'counterexamples',
        label: 'High CPU with healthy bookings; low CPU with failing bookings',
        short: 'CPU vs Q-02',
        states: [
          {
            caption: 'Separate CPU utilization from user outcomes in two workloads.',
            prompt: {
              question: 'CPU sits at 22% while booking errors climb. What does a CPU alert do?',
              options: [
                'Stays silent while users see failure',
                'Pages because CPU dropped low',
                'Confirms storage is under 200 ms',
              ],
            },
          },
          { caption: '**Counterexample 1 (simulated):** CPU 88% during cache warm-up while 99.6% of bookings meet Q-02. False urgency.' },
          { caption: '**Counterexample 2 (simulated):** CPU 22% while 94% succeed and waits hit 2.4 s (workers blocked on storage). Silent failure.', principle: true },
        ],
      },
      {
        id: 'burn-rate-alert',
        label: 'Burn rate 2 in a fresh 7-day window vs the observed window',
        short: 'Burn rate',
        states: [
          {
            caption: 'The 7-day fixture had 20 bad events (budget 10, burn rate 2).',
            prompt: {
              question: 'Does "3.5 days" mean 3.5 days of error budget remain right now?',
              options: [
                'Yes: 3.5 days left before Q-02 fails',
                'No: that window already spent 200%',
                'Yes: burn rate counts from today',
              ],
            },
          },
          { caption: '**Fresh vs observed:** steady burn rate 2 spends a **fresh** 7-day budget in 3.5 days; the **displayed** window is already over.' },
          { caption: '**Multi-window urgency:** base urgency on impact, remaining budget and corroborating windows — not one ratio alone.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const noisyCard = cue(api, rv(card([
        title('Noisy low-level stream'),
        ...ALR.noisy_stream.map((it, i) => cue(api, el('div', { class: 'w11-check is-bad', style: 'margin-bottom:8px' }, [
          mark('bad'),
          el('span', {}, [el('b', { class: 'w11-mono' }, `${it.time}  `), it.text]),
          el('span', { class: 'w11-small' }, it.decision),
        ]), `noisy-${i + 1}`)),
        el('div', { class: 'w11-note w11-note--bad', style: 'margin-top:6px' }, 'No service objective, no workload context, no action to take.'),
      ])), 'noisy-card');

      const A1 = ALR.actionable_alert;
      const actCard = cue(api, rv(card([
        title('Actionable user-impact alert'),
        el('dl', { class: 'w11-kv', style: 'grid-template-columns:160px minmax(0,1fr)' }, [
          el('dt', {}, 'Objective'), el('dd', { class: 'is-ok' }, nb(A1.promise.replace('>=', '≥'))),
          el('dt', {}, 'Service'), el('dd', {}, nb(A1.service)),
          el('dt', {}, 'Condition'), el('dd', { class: 'is-focus' }, A1.condition),
          el('dt', {}, 'Next check'), el('dd', {}, nb(A1.next_question)),
          el('dt', {}, 'Response'), el('dd', {}, nb(A1.response)),
        ]),
      ], 'is-ok')), 'actionable-card');
      const c1Wrap = el('div', { class: 'w11-grid w11-two', 'data-cond': 'noisy-vs-actionable', style: 'align-items:start' }, [noisyCard, actCard]);

      const ceCards = ALR.counterexamples.map((ce, i) => cue(api, rv(card([
        title(`Counterexample ${i + 1} · simulated`),
        el('p', { class: 'w11-big', style: 'margin-bottom:10px' }, ce.label),
        el('div', { class: 'w11-grid w11-three', style: 'gap:10px;margin-bottom:10px' }, [
          el('div', { class: `w11-kpi ${ce.cpu_pct > 75 ? 'is-bad' : 'is-ok'}` }, [el('span', { class: 'lbl' }, 'CPU'), el('span', { class: 'val' }, `${ce.cpu_pct}%`)]),
          el('div', { class: `w11-kpi ${ce.good_pct >= 99 ? 'is-ok' : 'is-bad'}` }, [el('span', { class: 'lbl' }, 'Good'), el('span', { class: 'val' }, `${ce.good_pct}%`)]),
          el('div', { class: `w11-kpi ${ce.p95_ms <= 500 ? 'is-ok' : 'is-bad'}` }, [el('span', { class: 'lbl' }, 'p95'), el('span', { class: 'val' }, `${fmtInt(ce.p95_ms)} ms`)]),
        ]),
        el('div', { class: `w11-note ${i === 0 ? 'w11-note--warn' : 'w11-note--bad'}` }, nb(ce.verdict)),
      ])), `counterexample-${i + 1}`));
      const c2Wrap = el('div', { class: 'w11-grid w11-two', 'data-cond': 'counterexamples', style: 'align-items:start' }, ceCards);

      const BR = ALR.burn_rate;
      const winCard = cue(api, rv(card([
        title('Fresh 7-day window vs already-observed window (steady-traffic assumption)'),
        el('div', { class: 'w11-grid w11-two', style: 'gap:16px' }, [
          el('div', { class: 'w11-card card is-focus' }, [
            title('Fresh 7-day window · burn rate 2'),
            el('div', { class: 'w11-bar', style: 'margin:8px 0' }, [
              el('div', { class: 'seg seg--warn', style: 'width:50%' }, 'Days 1–3.5: 10 bad spent'),
              el('div', { class: 'seg seg--bad', style: 'width:50%' }, 'Days 3.5–7: budget empty'),
            ]),
            el('p', { class: 'w11-small' }, `Sustained burn rate ${BR.burn_rate} from day 0 spends the ${BR.allowance}-event budget in ${BR.fresh_window_days} days.`),
          ]),
          el('div', { class: 'w11-card card is-bad' }, [
            title('Displayed 7-day fixture · already over'),
            el('div', { class: 'w11-bar', style: 'margin:8px 0' }, [
              el('div', { class: 'seg seg--bad', style: 'width:100%' }, `${BR.observed_bad} bad observed vs ${BR.allowance} allowed (200%)`),
            ]),
            el('p', { class: 'w11-small' }, 'Zero budget remains in that window; 3.5 days is NOT remaining time after it.'),
          ]),
        ]),
      ])), 'burn-window-card');

      const multiCard = cue(api, rv(card([
        title('Choosing alert urgency (S45 multi-window guidance)'),
        el('div', { class: 'w11-grid w11-three', style: 'gap:12px;margin-bottom:8px' }, BR.urgency_factors.map((f, i) =>
          el('div', { class: 'w11-note w11-note--accent' }, [el('b', {}, `${i + 1}. `), f]))),
        el('p', { class: 'w11-small' }, BR.corroborating_windows),
      ])), 'multi-window-card');

      const c3Wrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'burn-rate-alert' }, [winCard, multiCard]);
      const st_ = cue(api, status('Tie alerts to the service objective and a decision, not a raw CPU line'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [c1Wrap, c2Wrap, c3Wrap, st_]));
      return { noisyCard, actCard, ceCards, winCard, multiCard, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      if (id === 'noisy-vs-actionable') {
        show(h.noisyCard, st >= 1);
        show(h.actCard, st >= 2);
        const S = [
          ['CPU reaches 82% — should a number crossing a threshold page someone?', 'warn'],
          ['Raw resource alerts carry no service objective and no clear action', 'bad'],
          ['Actionable alerts tie Q-02 impact to the next diagnostic question', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) [...h.noisyCard.querySelectorAll('.w11-check')].forEach((n, i) => changePulse(api, n, i * 100));
        if (st === 2) { changePulse(api, h.actCard); glow(api, h.actCard, GREEN); }
      } else if (id === 'counterexamples') {
        show(h.ceCards[0], st >= 1);
        show(h.ceCards[1], st >= 2);
        const S = [
          ['Compare resource utilization against user outcomes in two cases', 'warn'],
          ['High CPU (88%) with 99.6% good bookings → CPU alert creates false urgency', 'warn'],
          ['Low CPU (22%) with 94% good bookings → CPU alert misses blocked storage', 'bad'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) { changePulse(api, h.ceCards[0]); glow(api, h.ceCards[0], AMBER); }
        if (st === 2) { changePulse(api, h.ceCards[1]); glow(api, h.ceCards[1], RED); }
      } else {
        show(h.winCard, st >= 1);
        show(h.multiCard, st >= 2);
        const S = [
          ['Check what "3.5 days" at burn rate 2 actually measures', 'warn'],
          ['3.5 days applies to a fresh 7-day window; the displayed window is already over budget', 'bad'],
          ['Set urgency from impact, remaining budget and corroborating windows', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.winCard.querySelectorAll('.w11-bar').forEach((b, i) => growBar(api, b, 'left center', i * 140));
        if (st === 2) { changePulse(api, h.multiCard); glow(api, h.multiCard, AMBER); }
      }
    },
    print: [
      {
        title: 'Noisy resource alerts versus an actionable user-impact alert',
        condition: 'noisy-vs-actionable',
        state: 2,
        note: 'Contrast raw CPU and memory alerts (missing service objective and decision) against an alert naming Q-02, Booking, corroborating burn windows and the next diagnostic check.',
      },
      {
        title: 'Two counterexamples separating resource utilization from Q-02',
        condition: 'counterexamples',
        state: 2,
        note: 'Simulated counterexamples: 88% CPU with 99.6% good bookings (false urgency) versus 22% CPU with 94% good bookings blocked on storage (missed failure).',
      },
      {
        title: 'Burn-rate alerting: fresh window versus already-spent window',
        condition: 'burn-rate-alert',
        state: 2,
        principle: true,
        note: 'Under steady traffic, burn rate 2 exhausts a fresh 7-day budget in 3.5 days. The displayed 7-day fixture (20 bad vs 10 allowed) has already exceeded its allowance. Base urgency on impact, remaining budget and corroborating windows.',
      },
    ],
  };

  // ================================================================== Scene 8: learn-after-the-incident (Bridge)
  const learnScene = {
    id: 'learn-after-the-incident',
    role: 'bridge',
    heading: 'The explanation should improve the system, not find a scapegoat',
    lead: 'Separate facts from hypotheses and tie each follow-up change to an owner role and evidence.',
    principle: 'Learning from an incident requires testable improvements to the conditions that shaped it.',
    principleShort: 'Fix systemic conditions with owned, verifiable follow-up checks.',
    conditions: [
      {
        id: 'causal-timeline',
        baseline: true,
        label: 'Conditions, observations and decisions that shaped the incident',
        short: 'Causal timeline',
        states: [
          {
            caption: 'Service is restored. Review how the incident unfolded without blame.',
            prompt: {
              question: 'What does "someone made a mistake" fail to explain?',
              options: [
                'Which person clicked deploy',
                'Which safeguards and feedback failed',
                'Which language the service uses',
              ],
            },
          },
          { caption: '**Causal timeline:** untested week-view load, exhausted pool, immediate retries and a 200 ms average interacted.' },
          { caption: '**Facts vs open hypotheses:** keep verified measurements separate from ideas that still need workload testing.' },
          { caption: 'Replacing blame with systemic conditions exposes concrete safeguards you can repair and test.', principle: true },
        ],
      },
      {
        id: 'vague-vs-verifiable',
        label: 'A reassuring slogan versus owned, verifiable changes',
        short: 'Testable follow-ups',
        states: [
          {
            caption: 'Compare a reassuring slogan with a testable system change.',
            prompt: {
              question: 'Which follow-up lets the team verify that risk actually dropped?',
              options: [
                'Bound retries + backoff, queue-tested',
                'Remind people to watch storage closely',
                'Review dashboards carefully next term',
              ],
            },
          },
          { caption: '**Unverifiable slogan:** "be more careful" changes no safeguard, assigns no role and has no test that could fail.' },
          { caption: '**Testable map:** each action pairs one system change with an owner role and concrete verification evidence.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const tlCards = LRN.timeline.map((t, i) => cue(api, rv(card([
        title(`${i + 1}. ${t.stage}`),
        el('p', { class: 'w11-small' }, nb(t.detail)),
      ], i === 3 ? 'is-ok' : '')), `causal-${i + 1}`));
      const tlRow = el('div', { class: 'w11-grid', style: 'grid-template-columns:repeat(4,minmax(0,1fr));gap:12px' }, tlCards);

      const factCard = cue(api, rv(card([
        title('Observed facts (verified in packet)'),
        el('ul', { class: 'w11-list' }, LRN.facts.map((f) => el('li', {}, [mark('ok'), el('span', {}, nb(f))]))),
      ], 'is-ok')), 'facts-card');
      const hypCard = cue(api, rv(card([
        title('Open hypotheses (need further evidence)'),
        el('ul', { class: 'w11-list' }, LRN.open_hypotheses.map((x) => el('li', {}, [mark('warn'), el('span', {}, nb(x))]))),
      ], 'is-focus')), 'hypotheses-card');
      const fhRow = el('div', { class: 'w11-grid w11-two', style: 'gap:14px' }, [factCard, hypCard]);
      const c1Wrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'causal-timeline' }, [tlRow, fhRow]);

      const vagueCard = cue(api, rv(card([
        title('Reassuring but unverifiable action'),
        el('p', { class: 'w11-big w11-bad', style: 'margin-bottom:8px' }, `“${LRN.vague_action.text}”`),
        el('div', { class: 'w11-grid w11-three', style: 'gap:10px' }, LRN.vague_action.gaps.map((g) =>
          el('div', { class: 'w11-note w11-note--bad' }, g))),
      ], 'is-bad')), 'vague-action');

      const actRows = LRN.verifiable_actions.map((a, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row' }, nb(a.change)),
        el('td', { class: 'w11-nw' }, a.owner_role),
        el('td', { class: 'is-ok' }, nb(a.verification.replace('<=', '≤'))),
      ]), `action-${i + 1}`));
      const verCard = cue(api, rv(card([
        title('Improvement-to-verification map'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Specific system changes, owner roles and verification evidence' }, [
          thead(['Specific system change', 'Owner role', 'Verification evidence']),
          el('tbody', {}, actRows),
        ]),
      ], 'is-ok')), 'verifiable-actions');

      const c2Wrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'vague-vs-verifiable' }, [vagueCard, verCard]);
      const st_ = cue(api, status('Focus on conditions and testable fixes, not personal blame'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [c1Wrap, c2Wrap, st_]));
      return { tlCards, factCard, hypCard, vagueCard, verCard, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      if (id === 'causal-timeline') {
        h.tlCards.forEach((c) => show(c, st >= 1));
        show(h.factCard, st >= 2);
        show(h.hypCard, st >= 2);
        const S = [
          ['Service is stable — ask what "someone made a mistake" leaves unexplained', 'warn'],
          ['Four systemic conditions combined to create the 2.4 s wait and retry surge', 'warn'],
          ['Observed facts stay separate from open hypotheses awaiting workload evidence', 'ok'],
          ['Systemic findings point directly to testable safeguards you can verify', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.tlCards.forEach((c, i) => changePulse(api, c, i * 95));
        if (st === 2) { changePulse(api, h.factCard); changePulse(api, h.hypCard, 120); }
        if (st === 3) glow(api, h.factCard, GREEN);
      } else {
        show(h.vagueCard, st >= 1);
        show(h.verCard, st >= 2);
        const S = [
          ['Compare a reassuring slogan with concrete, verifiable follow-ups', 'warn'],
          ['"Be more careful" changes no safeguard and has no verification check', 'bad'],
          ['Three owned changes carry verification checks — and feed into Week 12', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) { changePulse(api, h.vagueCard); glow(api, h.vagueCard, RED); }
        if (st === 2) {
          h.verCard.querySelectorAll('tbody tr').forEach((r, i) => changePulse(api, r, i * 100));
          glow(api, h.verCard, GREEN);
        }
      }
    },
    print: [
      {
        title: 'Factual causal timeline separating observed facts from open hypotheses',
        condition: 'causal-timeline',
        state: 3,
        note: 'Connects untested workload mix, pool exhaustion (pool_waiting = 17), naive retries and misleading averages without personal blame, keeping verified facts apart from open hypotheses.',
      },
      {
        title: 'Improvement-to-verification map versus unverifiable slogans',
        condition: 'vague-vs-verifiable',
        state: 2,
        principle: true,
        note: 'Every follow-up pairs one specific system change with an owner role and concrete verification evidence (bounded retry queue test, multi-window Q-02 alert replay, and pre-release compatibility check).',
      },
    ],
  };

  const SCENES = [
    sloScene,
    latencyScene,
    correlateScene,
    hypothesisScene,
    retryScene,
    mitigateScene,
    alertsScene,
    learnScene,
  ];
  SCENES.forEach((sc) => sc.conditions.forEach((c) => c.states.forEach((st) => {
    if (st.caption) st.caption = protectIds(st.caption);
  })));
  SCENES.forEach(instantConditionChange);

  // ================================================================== Page 11: Principles
  const principles = {
    kind: 'page',
    id: 'principles',
    heading: 'Eight principles for reliable, observable systems',
    lead: 'Each principle summarizes the mechanism tested in its scene. Open any card to revisit its demonstration.',
    printRole: 'Principles',
    build(body, api) {
      const linkAttrs = (sc) => (api.record
        ? {
          class: 'w11-pcard', role: 'link', tabindex: '0', style: 'cursor:pointer',
          onclick: () => { location.hash = `#/${sc.id}`; },
          onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; },
        }
        : { class: 'w11-pcard', href: `#/${sc.id}` });

      const cards = el('div', { class: 'w11-pgrid' }, SCENES.map((sc, i) => cue(api, el('a', linkAttrs(sc), [
        el('span', { class: 'pc-num' }, `${i + 1} · ${sc.role}`),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `principle-${i + 1}`)));
      body.append(cards);
    },
    print(body) {
      body.append(
        el('div', { class: 'principle-grid' }, SCENES.map((sc, i) => el('div', { class: 'principle-card' }, [
          el('span', { class: 'pc-num' }, String(i + 1)),
          el('span', { class: 'pc-text' }, sc.principle),
          el('span', { class: 'pc-short' }, `In short: ${sc.principleShort}`),
          el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`),
        ]))),
      );
    },
  };

  // ================================================================== Page 12: Checks (verbatim Section 8 + transfer)
  const CHECKS = [
    { q: 'What is the observed good-event rate for the declared fixture?', a: '980 divided by 1,000, or 98%.' },
    { q: 'How many bad events does the illustrative 99% objective allow in that window?', a: 'Ten of 1,000, which is the error budget; twenty are observed, a burn rate of 2.' },
    { q: 'Which signal helps locate where one request spent time?', a: 'A correlated trace can localize time across the observed request path, within its sampling and instrumentation limits.' },
    { q: 'Why might a high CPU reading not justify an urgent incident alert by itself?', a: 'Its significance depends on user impact, capacity risk, and an actionable response, not the number alone.' },
    { q: 'Does the historical burn-rate illustration tell us how much budget remains now?', a: 'No. Remaining budget depends on the current window and observations; the 3.5-day calculation assumes a fresh window and a sustained rate.' },
    { q: TRANSFER.question, a: TRANSFER.answer },
  ];

  const checks = {
    kind: 'page',
    id: 'checks',
    heading: 'Six checks: decide before opening each answer',
    lead: 'Check your reasoning on the fixture values first. Question 6 applies the same principle outside room booking.',
    printRole: 'Checks with answers',
    build(body, api) {
      const qa = el('ol', { class: 'w11-qalist' }, CHECKS.map((item, i) => {
        const answerNode = el('p', { class: 'qa-a', id: `w11-answer-${i + 1}`, hidden: '' }, nb(item.a));
        const button = cue(api, el('button', {
          type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': answerNode.id,
        }, [
          el('span', {}, `${i + 1}. ${item.q}`),
          el('span', { class: 'tw', 'aria-hidden': 'true' }, '+'),
        ]), `question-${i + 1}`);
        button.addEventListener('click', () => {
          const open = button.getAttribute('aria-expanded') === 'true';
          button.setAttribute('aria-expanded', String(!open));
          answerNode.hidden = open;
        });
        return el('li', { class: 'qa-item' }, [button, answerNode]);
      }));
      body.append(qa);
      body.reset = () => body.querySelectorAll('.qa-q').forEach((button) => {
        button.setAttribute('aria-expanded', 'false');
        document.getElementById(button.getAttribute('aria-controls')).hidden = true;
      });
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(
        el('ol', { class: 'print-qa' }, CHECKS.map((item, i) => el('li', {}, [
          el('span', { class: 'q' }, `${i + 1}. ${item.q}`),
          el('span', { class: 'a' }, item.a),
        ]))),
      );
    },
  };

  // ================================================================== Page 13: Sources & Handoff
  const TERMS = [
    ['Eligible event', 'A request belonging to the defined SLO population before counting.'],
    ['Good event', 'An eligible request meeting both correctness and timing promises.'],
    ['SLI (indicator)', 'The observed fraction of eligible events that were good.'],
    ['SLO (objective)', 'The target good-event rate over a stated window (here 99% over 7 days).'],
    ['Error budget', 'Bad events permitted by the SLO (here 10 of 1,000).'],
    ['Burn rate', 'Observed bad-event rate divided by the allowed error-budget rate.'],
    ['Nearest-rank p95', 'The value at sorted position ceil(0.95 × n).'],
    ['Metric', 'An aggregate numeric measurement over time (spots symptoms).'],
    ['Trace', 'The timed spans of one request across components (localizes waits).'],
    ['Structured log', 'A redacted event record correlated by request ID (explains why).'],
    ['Profile', 'Execution sampling locating expensive computation inside functions.'],
    ['Retry amplification', 'Extra retries competing with originals for the same limited capacity.'],
    ['Circuit breaker', 'Deliberate temporary refusal to call an unhealthy dependency.'],
    ['Load shedding', 'Dropping excess or nonessential work to protect admitted requests.'],
  ];

  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK v4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S20', 'OpenTelemetry · Signals (traces, metrics, logs)', 'https://opentelemetry.io/docs/concepts/signals/'],
    ['S21', 'Google SRE · Service Level Objectives', 'https://sre.google/sre-book/service-level-objectives/'],
    ['S22', 'Google SRE · Monitoring Distributed Systems', 'https://sre.google/sre-book/monitoring-distributed-systems/'],
    ['S45', 'Google SRE Workbook · Alerting on SLOs', 'https://sre.google/workbook/alerting-on-slos/'],
    ['S55', 'Google SRE · Handling Overload', 'https://sre.google/sre-book/handling-overload/'],
    ['S59', 'PostgreSQL 18 · Indexes Introduction', 'https://www.postgresql.org/docs/18/indexes-intro.html'],
  ];

  const PRACTICE = 'OpenTelemetry collects logs, metrics and traces; Prometheus stores metrics and evaluates alert rules; Grafana draws dashboards; Jaeger shows individual traces.';
  const CARRIED = [
    'The state-compatibility limit that blocked code rollback.',
    'The incident’s testable follow-up checks and owner roles.',
    'Q-01, Q-02 and booking invariants R-01 through R-04.',
  ];
  const HANDOFF = 'How can a useful system change without losing the behavior people rely on?';

  const sources = {
    kind: 'page',
    id: 'sources',
    heading: 'The incident is understood. How does the system evolve safely?',
    lead: 'Week 12 carries the compatibility limit and incident lessons into maintenance and safe evolution.',
    printRole: 'Handoff, tools, terms and sources',
    build(body, api) {
      const left = el('div', { class: 'w11-stack w11-stack--auto' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:25px;padding:16px 20px' }, [
          el('span', { class: 'muted', style: 'font-size:19px;display:block;margin-bottom:6px' }, 'Week 12 starts from this question:'),
          HANDOFF,
        ]), 'handoff'),
        cue(api, card([
          title('What carries forward to Week 12'),
          list(CARRIED, { class: 'w11-small', style: 'display:flex;flex-direction:column;gap:6px' }),
        ]), 'carried-forward'),
        cue(api, card([
          title('In practice · dated examples (2026)'),
          el('p', { class: 'w11-small' }, PRACTICE),
        ]), 'in-practice'),
      ]);

      const right = cue(api, card([
        title('Primary sources for Week 11'),
        el('ul', { class: 'w11-sources' }, SOURCES.map(([key, name, url]) => el('li', {}, [
          el('span', { class: 'key' }, key),
          el('span', {}, [
            name,
            el(api.record ? 'span' : 'a', api.record ? { class: 'url' } : { class: 'url', href: url }, url),
          ]),
        ]))),
      ]), 'sources-list');

      body.append(el('div', { class: 'w11-grid', style: 'grid-template-columns:700px 860px;gap:24px;align-items:start' }, [left, right]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Week 12 starts here'),
          el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF),
          el('h3', {}, 'What carries forward'),
          list(CARRIED),
          el('h3', {}, 'In practice · dated examples (2026)'),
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
    week: 11,
    file: FILE,
    title: 'Reliability, observability, and performance reasoning',
    question: WEEK_Q,
    coverLead: 'Student notes for Lecture 11. Define eligible and good service events before computing an objective and burn rate, inspect latency distributions with nearest-rank p95, correlate metrics traces and redacted logs by request ID, test competing hypotheses against distinguishing observations, bound retries with backoff and a circuit breaker, separate immediate mitigation from causal investigation, design actionable alerts, and turn incidents into verifiable system improvements.',
    coverNote: 'Campus Rooms is a fictional worked example. Its 1,000-request record, latency datasets, correlated incident packet, retry model and workload counterexamples are simulated teaching fixtures; no live service measurement is implied. Code is Python-like pseudocode.',
    pages: [
      opening,
      outcomes,
      { kind: 'scene', scene: sloScene },
      { kind: 'scene', scene: latencyScene },
      { kind: 'scene', scene: correlateScene },
      { kind: 'scene', scene: hypothesisScene },
      { kind: 'scene', scene: retryScene },
      { kind: 'scene', scene: mitigateScene },
      { kind: 'scene', scene: alertsScene },
      { kind: 'scene', scene: learnScene },
      principles,
      checks,
      sources,
    ],
  });
})();
