/* =====================================================================
   Week 14 · Connecting the lifecycle through one engineering decision
   Central question: Can we explain a change from human need to
   operational evidence without losing the original promise?

   Shared controls, palette, modes and print live in site/shared/.
   Identifiers, intervals, records and scenarios are read from
   CAMPUS_ROOMS_FIXTURES (anchors w14/*). Each prediction keeps its decide
   card on screen in the state that reveals its answer, with the correct
   option marked; each Step reveals one item; each principle appears on
   its own final Step. Scenes that need room continue on a page with the
   id <scene-id>-2 (data-scene-id keeps the scene id).
   Layout: every scene stage keeps x 712..1232, y 556..856 free (520 by
   300 CSS px); the other pages keep x 1340..1860, y 176..476 free.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  const { el, s } = window.VC;
  const A = F.anchors;
  const C = F.case;
  const NN = A['w14/new-need-old-promises'];
  const NND = NN.deck;
  const TRC = A['w14/trace-the-change'];
  const LA = A['w14/locate-authority'];
  const VW = A['w14/verification-weave'];
  const RF = A['w14/release-with-a-fault'];
  const RFD = RF.deck;
  const CO = A['w14/compare-defensible-options'];
  const COD = CO.deck;
  const CP = A['w14/course-principles'];
  const EE = A['w14/engineering-explanation'];
  const TRANSFER = F.transfer_checks.w14;

  const FILE = 'week-14.html';
  const WEEK_Q = 'Can we explain a change from human need to operational evidence without losing the original promise?';
  const userName = (id) => (C.users.find((u) => u.id === id) || {}).name || id;
  const CLOSURE = NN.closure;                 // C101 [13:00,17:00), staff S-01, R-06
  const B002 = NN.existing_booking;           // Bo, C101 [14:00,15:00), Confirmed
  const B001 = C.booking;                     // Ari, C101 10:00-11:00, Confirmed
  const REQ = NN.new_request;                 // Ari, C101 [15:00,16:00)
  const ADJ = NN.adjacent_request;            // Ari, C101 [17:00,18:00)
  const BO = userName(B002.owner);
  const ARI = userName(REQ.user);
  const STAFF = CLOSURE.recorded_by.replace(/^staff\s+/, '');   // S-01
  const ivl = (str) => str.replace(/^\[|\)$/g, '').split(',');   // "[13:00,17:00)" -> ['13:00', '17:00']
  const dash = (str) => ivl(str).join('–');                       // 13:00–17:00
  const REC = RF.release_record;

  // ------------------------------------------------------------------ helpers
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((item) => el('li', {}, item)));
  const region = (cls, children) => el('div', { class: `w14-r ${cls}` }, children);
  const mark = (kind) => el('span', { class: `w14-mark is-${kind}`, 'aria-hidden': 'true' },
    kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'warn' ? '!' : '?');
  const upper1 = (str) => String(str).charAt(0).toUpperCase() + String(str).slice(1);

  // identifiers stay whole and keep their case
  const ID_SRC = '\\[\\d\\d:\\d\\d,\\d\\d:\\d\\d\\)|\\d\\d:\\d\\d–\\d\\d:\\d\\d|\\d\\d:\\d\\d|R-0[1-6]|U-0[12]|B-00[1-3]|C101|C202|S-01|S\\d{2}|A-11[01]|DR-00[12]|v[12]|GitHub Actions|GitHub Issues|OpenTelemetry|Campus Rooms|My bookings|closure-cue|Week \\d+|[Ss]cene \\d';
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) =>
    (i % 2 ? el('span', { class: 'w14-nw' }, part) : document.createTextNode(part)));
  const title = (str) => el('div', { class: 'w14-title' }, nb(str));
  /** Lower-case only a leading capitalized word, so identifiers (R-06, B-002, UI) keep their case. */
  const lc = (s) => String(s).replace(/^([A-Z])(?=[a-z])/, (c) => c.toLowerCase());
  const ID_RE = new RegExp(`(${ID_SRC})`);
  /** Wrap identifiers in every text node under root (idempotent): ids never break across lines. */
  function protectTree(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const todo = [];
    for (let n; (n = walker.nextNode());) {
      const parent = n.parentElement;
      if (!parent || parent.closest('.w14-nw, code, svg, script, style')) continue;
      if (ID_RE.test(n.textContent)) todo.push(n);
    }
    // one inline wrapper: a flex parent would otherwise trim the spaces around each piece
    todo.forEach((n) => n.replaceWith(el('span', {}, nb(n.textContent))));
  }
  const card = (children, cls = '') => el('div', { class: `w14-card ${cls}`.trim() }, children);
  // captions: identifiers become code spans (kept whole by the shell's caption style);
  // week and scene numbers keep a non-breaking space so bold lead-ins stay bold
  const CAP_SRC = ID_SRC.replace('|Week \\d+|[Ss]cene \\d', '');
  function protectIds(caption) {
    caption = caption.replace(/\b(Week|Weeks|[Ss]cene|[Ss]cenes) (\d)/g, '$1\u00a0$2');
    return caption.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part) => {
      if (part.startsWith('`')) return part;
      if (!part.startsWith('**')) return part.replace(new RegExp(`(${CAP_SRC})`, 'g'), '`$1`');
      const pieces = part.slice(2, -2).split(new RegExp(`(${CAP_SRC})`));
      return pieces.length === 1 ? part
        : pieces.map((seg, i) => (i % 2 ? `\`${seg}\`` : seg ? `**${seg}**` : '')).join('');
    }).join('');
  }

  function status(str, kind = 'warn') {
    const sym = (k) => (k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'violet' ? 'i' : '?');
    const node = el('div', { class: `w14-status w14-status--${kind}`, role: 'status' }, [
      el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, sym(kind)),
      el('span', {}, nb(str)),
    ]);
    node.set = (txt, k) => {
      ['ok', 'bad', 'warn', 'violet'].forEach((x) => node.classList.toggle(`w14-status--${x}`, x === k));
      node.children[0].textContent = sym(k);
      node.children[1].replaceChildren(...nb(txt));
    };
    return node;
  }

  /** Light motion only: opacity and transform, about half a second, never continuous. */
  function pulse(api, node, delay = 0) {
    if (api.motion && node) {
      api.animate(node, [
        { opacity: 0.25, transform: 'translateY(10px)' },
        { opacity: 1, transform: 'translateY(0)' },
      ], { duration: 460, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }
  function pop(api, node, delay = 0) {
    if (api.motion && node) {
      api.animate(node, [
        { transform: 'scale(0.9)', opacity: 0.3 },
        { transform: 'scale(1.03)', opacity: 1, offset: 0.65 },
        { transform: 'scale(1)', opacity: 1 },
      ], { duration: 520, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }
  /** The principle Step: the evidence that carries the principle gets a static green outline. */
  function keys(api, nodes, on) {
    nodes.filter(Boolean).forEach((n, i) => {
      n.classList.toggle('is-key', !!on);
      if (on) pop(api, n, i * 90);
    });
  }

  function instantConditionChange(scene) {
    const { setup, render } = scene;
    const last = new WeakMap();
    scene.setup = (stage, api) => {
      const h = setup(stage, api) || {};
      protectTree(stage);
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
    root.querySelectorAll('.condition-label, .prompt-q, .prompt-options li > span:last-child, .principle-text').forEach(protectTree);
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

  /** A table with fixed column widths; returns the table and its body rows. */
  function table(cols, widths, rows, label, cls = '') {
    const trs = rows.map((cells) => el('tr', {}, cells.map((c, i) => (i === 0
      ? el('th', { scope: 'row' }, typeof c === 'string' ? nb(c) : c)
      : el('td', {}, typeof c === 'string' ? nb(c) : c)))));
    const t = el('table', { class: `w14-table ${cls}`.trim(), 'aria-label': label }, [
      el('colgroup', {}, widths.map((w) => el('col', { style: `width:${w}px` }))),
      cols ? el('thead', {}, el('tr', {}, cols.map((c) => el('th', { scope: 'col' }, nb(c))))) : null,
      el('tbody', {}, trs),
    ]);
    return { t, trs };
  }
  /** Set one cell: text (with identifiers kept whole), a result class and an optional mark. */
  function cell(td, txt, kind) {
    td.replaceChildren(...(txt ? [['ok', 'bad', 'warn'].includes(kind) ? mark(kind) : null, ...nb(txt)].filter(Boolean) : []));
    td.className = txt ? (kind ? `is-${kind}` : '') : 'blank';
  }

  // ------------------------------------------------------------------ time lines (SVG at 1:1 scale)
  const hm = (str) => { const [h, m] = str.split(':').map(Number); return h + m / 60; };
  function timeline(w, hgt, h0, h1, label) {
    const padL = 34, padR = 34;
    const svgEl = s('svg', { class: 'w14-svg', width: w, height: hgt, viewBox: `0 0 ${w} ${hgt}`, role: 'img', 'aria-label': label, focusable: 'false' });
    const x = (t) => padL + ((hm(t) - h0) / (h1 - h0)) * (w - padL - padR);
    return { svg: svgEl, x, w, hgt, h0, h1 };
  }
  function ticks(t, y) {
    const g = s('g', {});
    for (let h = t.h0; h <= t.h1; h += 1) {
      const str = `${String(h).padStart(2, '0')}:00`;
      g.append(s('line', { x1: t.x(str), x2: t.x(str), y1: 30, y2: y - 26, class: 'grid' }));
      g.append(s('text', { x: t.x(str), y, 'text-anchor': 'middle', class: 'tick' }, str));
    }
    return g;
  }
  function bar(t, start, end, y, hgt, lines, cls = '') {
    const g = s('g', { class: `w14-bar ${cls}`.trim() });
    const x0 = t.x(start), x1 = t.x(end);
    g.rect = s('rect', { x: x0 + 2, y, width: x1 - x0 - 4, height: hgt, rx: 10 });
    g.append(g.rect);
    g.texts = lines.map((ln, i) => {
      const n = s('text', { x: (x0 + x1) / 2, y: y + (hgt < 80 ? 30 : 32) + i * (hgt < 80 ? 32 : 34), 'text-anchor': 'middle', class: i === 0 ? 'lbl' : '' }, ln);
      g.append(n);
      return n;
    });
    return g;
  }
  function band(t, start, end, y0, y1, labelText, cls = '') {
    const g = s('g', { class: cls });
    g.append(s('rect', { x: t.x(start), y: y0, width: t.x(end) - t.x(start), height: y1 - y0, rx: 8, class: `w14-band ${cls}` }));
    g.label = s('text', { x: (t.x(start) + t.x(end)) / 2, y: 26, 'text-anchor': 'middle', class: 'lbl' }, labelText);
    g.append(g.label);
    return g;
  }
  const svgShow = (node, on) => { node.style.display = on ? '' : 'none'; };

  const SCENE_NO = {
    'new-need-old-promises': 1,
    'trace-the-change': 2,
    'locate-authority': 3,
    'verification-weave': 4,
    'release-with-a-fault': 5,
    'compare-defensible-options': 6,
    'course-principles': 7,
    'engineering-explanation': 8,
  };
  const goTo = (api, id) => (api.record
    ? { role: 'link', tabindex: '0', onclick: () => { location.hash = `#/${id}`; }, onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${id}`; } }
    : { href: `#/${id}` });

  // ================================================================== Page 1: Opening
  const PEOPLE = [
    { who: `${BO} · ${B002.owner}`, fact: `Holds ${B002.id}, ${dash(B002.interval)}`, more: `Confirmed ${B002.id} days ago and relies on it.`, bar: 'b002' },
    { who: `${ARI} · ${REQ.user}`, fact: `Holds ${B001.id}; asks for ${dash(REQ.interval)}`, more: 'Wants to know if the new request can be booked.', bar: 'req' },
    { who: `${STAFF} · staff`, fact: 'Reported the maintenance need', more: 'Needs a clear, permitted way to record it.', bar: 'band' },
  ];
  function openingCalendar(api) {
    const t = timeline(1248, 230, 9, 18, `${CLOSURE.room} next Thursday: ${B001.id} for ${ARI} 10:00 to 11:00, ${B002.id} for ${BO} 14:00 to 15:00, and ${ARI}'s request for 15:00 to 16:00, under a vague afternoon closure`);
    const vague = band(t, '12:00', '18:00', 32, 200, '“afternoon”', 'is-vague');
    const b1 = bar(t, B001.start, B001.end, 36, 76, [B001.id, ARI]);
    const b2 = bar(t, ivl(B002.interval)[0], ivl(B002.interval)[1], 36, 76, [B002.id, BO]);
    const rq = bar(t, ivl(REQ.interval)[0], ivl(REQ.interval)[1], 120, 76, [ARI, 'asks'], 'is-dashed');
    t.svg.append(ticks(t, 226), vague, b1, b2, rq);
    return { svg: t.svg, bars: { b002: b2, req: rq, band: vague } };
  }
  const opening = {
    kind: 'page',
    id: 'opening',
    heading: `${CLOSURE.room} must close for maintenance. Who already relies on it?`,
    lead: `A fictional staff report arrives about ${CLOSURE.room} next Thursday afternoon.`,
    printRole: 'Opening situation',
    build(body, api) {
      const report = cue(api, card([title(`Staff report · fictional · from ${STAFF}`), el('p', { class: 'w14-read' }, nb(`“${NND.report}”`))]), 'staff-report');
      const cal = openingCalendar(api);
      const calCard = cue(api, card([title(`${CLOSURE.room} · next Thursday · bookings and one request`), cal.svg]), 'calendar');
      const people = PEOPLE.map((p, i) => {
        const more = rv(el('p', { class: 'w14-body w14-accent' }, nb(p.more)));
        const btn = cue(api, el('button', { type: 'button', class: 'w14-card w14-btn', 'aria-expanded': 'false' }, [
          el('span', { class: 'w14-big' }, nb(p.who)),
          el('span', { class: 'w14-body' }, nb(p.fact)),
          more,
        ]), `person-${i + 1}`);
        btn.addEventListener('click', () => {
          const open = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', open ? 'false' : 'true');
          show(more, !open);
          btn.classList.toggle('is-focus', !open);
          cal.bars[p.bar].classList.toggle('is-warn', !open);
          if (!open) pulse(api, more);
        });
        btn.reset = () => { btn.setAttribute('aria-expanded', 'false'); show(more, false); btn.classList.remove('is-focus'); cal.bars[p.bar].classList.remove('is-warn'); };
        return btn;
      });
      body.append(el('div', { class: 'w14-page' }, [
        report,
        calCard,
        el('div', { class: 'w14-grid', style: 'grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;align-items:start' }, people),
        cue(api, el('div', { class: 'w14-note w14-note--violet' }, nb(`This lecture follows this one change to its release, then returns to ${BO}.`)), 'arc'),
      ]));
      protectTree(body);
      body.reset = () => people.forEach((p) => p.reset());
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(
        el('p', {}, `Fictional staff report from ${STAFF}: “${NND.report}”`),
        el('p', {}, `${CLOSURE.room} next Thursday already holds ${B001.id} (${ARI}, ${B001.start} to ${B001.end}, Confirmed) and ${B002.id} (${BO}, ${B002.interval}, Confirmed). ${ARI} also asks for ${REQ.interval}.`),
        el('h3', {}, 'The people involved'),
        list(PEOPLE.map((p) => `${p.who}: ${p.fact}. ${p.more}`)),
      );
    },
  };

  // ================================================================== Page 2: Recall
  const RULES = [
    ['R-01', 'No overlap; intervals [start,end)'],
    ['R-02', '30 to 120 minutes, inclusive'],
    ['R-03', 'Only owners cancel, before start'],
    ['R-04', 'Failed notice keeps the booking'],
    ['R-05', 'Keyboard use; status perceivable'],
  ];
  const RECORD = [
    ['Need', 'new-need-old-promises'], ['Rule', 'new-need-old-promises'], ['Design', 'locate-authority'],
    ['Checks', 'verification-weave'], ['Release', 'release-with-a-fault'], ['Observation', 'release-with-a-fault'],
    ['Open question', 'engineering-explanation'],
  ];
  const recall = {
    kind: 'page',
    id: 'recall',
    heading: 'Five rules still hold. One thread has waited since Week 1.',
    lead: 'R-01 to R-05 carry into this lecture unchanged; the closure question comes due.',
    printRole: 'Recall',
    build(body, api) {
      const rules = cue(api, card([title('Rules carried in'), el('ul', { class: 'w14-list' }, RULES.map(([id, txt]) => el('li', {}, [
        el('span', { class: 'w14-rule-id', style: 'width:92px;flex:0 0 92px' }, id), el('span', {}, nb(txt)),
      ])))]), 'rules');
      const thread = cue(api, card([title('The closure thread, left open on purpose'), el('ul', { class: 'w14-list', style: 'gap:10px' }, NND.thread.map((t) => el('li', {}, [
        el('span', { class: 'w14-tag w14-tag--violet', style: 'margin-right:12px;margin-top:3px' }, `Week ${t.week}`), el('span', {}, nb(t.text)),
      ])))]), 'closure-thread');
      const chips = RECORD.map(([name, id], i) => cue(api, el('a', Object.assign({ class: 'w14-tile w14-link', style: 'min-height:50px;padding:4px 14px' }, goTo(api, id)), [
        el('span', {}, name), el('span', { class: 'n' }, String(SCENE_NO[id])),
      ]), `record-${i + 1}`));
      const flow = [];
      chips.forEach((c, i) => { flow.push(c); if (i < chips.length - 1) flow.push(el('span', { class: 'w14-soft', 'aria-hidden': 'true', style: 'font-size:30px' }, '→')); });
      body.append(el('div', { class: 'w14-page' }, [
        el('div', { class: 'w14-grid', style: 'grid-template-columns:560px 706px;gap:14px;align-items:start' }, [rules, thread]),
        cue(api, card([title('This lecture fills one decision record; each part opens its scene'), el('div', { class: 'w14-row', style: 'flex-wrap:wrap;gap:8px 8px' }, flow)]), 'decision-record'),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, 'Rules carried in'), list(RULES.map(([id, txt]) => `${id}: ${txt}`)),
        el('h3', {}, 'The closure thread'), list(NND.thread.map((t) => `Week ${t.week}: ${t.text}`)),
        el('h3', {}, 'The decision record this lecture fills'), list(RECORD.map(([name, id]) => `${name}: scene ${SCENE_NO[id]}, ${FILE}#/${id}`)));
    },
  };

  // ================================================================== Page 3: Outcomes
  const OUTCOMES = [
    ['Trace a new user need through a requirement, model, design decision, verification, and operational observation.', 'scenes 1–5, 8'],
    ['Identify which established invariants remain unchanged during a new feature decision.', 'scenes 1–3'],
    ['Compare two change strategies under the same constraints and evidence.', 'scene 6'],
    ['Explain a release or recovery decision with its assumptions and consequences.', 'scene 5'],
    ['State a general engineering principle using a concrete counterexample from the course.', 'scene 7'],
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'What you will be able to explain',
    lead: 'Five outcomes, the scenes that carry each one, and the question for this lecture.',
    printRole: 'Outcomes',
    build(body, api) {
      const rows = OUTCOMES.map(([t, sc], i) => cue(api, el('li', { style: 'grid-template-columns:40px minmax(0,1fr) 170px' }, [
        el('span', { class: 'n' }, String(i + 1)), el('span', {}, t), el('span', { class: 'w14-tag w14-tag--accent', style: 'justify-self:end' }, sc),
      ]), `outcome-${i + 1}`));
      body.append(el('div', { class: 'w14-page' }, [
        el('ol', { class: 'outcome-list', style: 'gap:10px' }, rows),
        cue(api, card([title('The question for this lecture'), el('p', { class: 'w14-big' }, WEEK_Q)]), 'central-question'),
        cue(api, el('div', { class: 'w14-note' }, 'Campus Rooms, its people and its records are fictional. R-06 is a Week 14 addition.'), 'fictional'),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, 'What you will be able to explain'), list(OUTCOMES.map(([t, sc]) => `${t} (${sc})`)),
        el('h3', {}, 'The question for this lecture'), el('p', {}, WEEK_Q));
    },
  };

  // ================================================================== Scene 1: new-need-old-promises (Anchor)
  const P1a = predict(`Does “disable ${CLOSURE.room}” say what happens to ${B002.id}?`, [
    'Yes: disabling cancels it',
    `No: it is silent on ${B002.id}`,
    `Yes: ${B002.id} stays as it is`,
  ], 1);
  const T1 = NND.treatments;
  const LOSS = new Set([`${B002.id} is gone`, 'Confirmed, no warning', 'Lost', 'None', 'None started', 'Nothing']);
  const P1b = predict(`The closure is recorded. What should happen to ${B002.id}?`, T1.columns, 2);
  // the on-screen short forms of NND.clarified (the reading copy prints the full values)
  const CLARIFIED = [
    ['When', `${CLOSURE.room} ${CLOSURE.interval}`],
    ['Who', `${STAFF}, closure role only`],
    ['New requests', 'rejected, with reason'],
    ['Holders', `${BO} learns ${B002.id} needs action`],
  ];
  const SETTLES = [
    'R-06 accepted by the policy owner: a Week 14 addition, not retroactive.',
    `Week 1’s open need: ${STAFF} records; ${BO} keeps ${B002.id}, marked affected.`,
    'Week 13 asked: may staff cancel any booking? No; R-03 governs.',
  ];

  const scene1 = {
    id: 'new-need-old-promises',
    role: 'anchor',
    heading: 'Close the room: what about people already relying on it?',
    lead: `A staff request arrives. ${BO} already holds ${B002.id} that afternoon.`,
    principle: 'A new requirement must address the consequences for existing users, not merely the next successful action.',
    principleShort: 'Keep the people already holding bookings in view.',
    conditions: [
      {
        id: 'as-written',
        baseline: true,
        label: 'The request exactly as written',
        short: 'As written',
        states: [
          ask(P1a, `A fictional request from ${STAFF}, beside ${CLOSURE.room}’s afternoon.`),
          reveal(P1a, `**Silent:** cancelled, kept, or told? The request does not say.`),
          { caption: `**When:** ${CLOSURE.room} ${CLOSURE.interval}, next Thursday.` },
          { caption: `**Who records it:** ${STAFF}, with the closure role only.` },
          { caption: `**New requests:** ${ARI}’s ${REQ.interval} is rejected, with the reason.` },
          { caption: `**Existing holders:** ${BO} must learn that ${B002.id} needs action.` },
          { caption: '**Two jobs:** stop new promises; resolve the one already made.' },
        ],
      },
      {
        id: 'treat-b002',
        label: `Three ways to treat ${B002.id}`,
        short: `Treat ${B002.id}`,
        states: [
          ask(P1b, `${BO} confirmed ${B002.id} days ago. The closure now covers it.`),
          reveal(P1b, `**What ${BO} sees:** only the third keeps ${B002.id} honest.`),
          { caption: '**History:** a quiet delete loses the record of the promise.' },
          { caption: '**Resolution:** only a marked booking starts an authorized process.' },
          { caption: `**Telling ${BO}:** tracked as its own fact under R-04.` },
          { caption: '**R-06 is accepted** only now, after the choices were compared.' },
          { caption: `**Week 1’s thread closes:** ${STAFF} records; ${B002.id} stays, marked.` },
          { caption: '**Week 13’s question:** may staff cancel any booking? No.' },
          PRINCIPLE('**Principle:** a new rule answers for the people it already affects.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // as-written: request, calendar, clarifications
      h.request = cue(api, card([title(`Staff request · fictional · from ${STAFF}`), el('p', { class: 'w14-read' }, nb(`“${NND.report}”`))]), 'request');
      const t = timeline(1184, 252, 9, 18, `${CLOSURE.room} next Thursday with ${B001.id}, ${B002.id} and ${ARI}'s requested ${REQ.interval}`);
      h.vague = band(t, '12:00', '18:00', 34, 222, '“afternoon”', 'is-vague');
      h.closed = band(t, ivl(CLOSURE.interval)[0], ivl(CLOSURE.interval)[1], 34, 222, `closure ${CLOSURE.interval}`);
      h.b1 = bar(t, B001.start, B001.end, 40, 84, [B001.id, ARI]);
      h.b2 = bar(t, ivl(B002.interval)[0], ivl(B002.interval)[1], 40, 84, [B002.id, BO]);
      h.rq = bar(t, ivl(REQ.interval)[0], ivl(REQ.interval)[1], 136, 84, [ARI, 'asks'], 'is-dashed');
      t.svg.append(ticks(t, 248), h.vague, h.closed, h.b1, h.b2, h.rq);
      h.cal = cue(api, el('div', {}, t.svg), 'calendar');
      h.clarRows = CLARIFIED.map(([k, txt], i) => {
        const m = mark('ok');
        const li = cue(api, el('li', {}, [m, el('span', {}, [el('b', {}, `${k}: `), ...nb(txt)])]), `clarified-${i + 1}`);
        li.m = m;
        return li;
      });
      h.clar = cue(api, rv(card([title('Clarified with the policy owner'), el('ul', { class: 'w14-list' }, h.clarRows)])), 'clarifications');
      h.aw = [region('w14-top', [h.request, h.cal]), region('w14-bl', [h.clar])];
      // treat-b002: comparison table and what R-06 settles
      const cmp = table(['', ...T1.columns], [222, 296, 296, 354], T1.rows.map((r) => [r.row, '', '', '']), `Three ways to treat ${B002.id}`, 'w14-table--tight');
      h.cmpRows = cmp.trs;
      h.cmpHead = cmp.t.querySelector('thead tr');
      h.cmp = cue(api, el('div', { class: 'w14-plain' }, [title(`${B002.id} · ${BO} · ${CLOSURE.room} ${B002.interval} · inside the closure`), cmp.t]), 'treatment-table');
      h.settles = SETTLES.map((txt, i) => cue(api, rv(el('li', {}, [mark(i ? 'ok' : 'warn'), el('span', {}, nb(txt))])), `settles-${i + 1}`));
      h.settleCard = cue(api, rv(card([title('What this settles'), el('ul', { class: 'w14-list' }, h.settles)])), 'settles');
      h.tb = [region('w14-top', [h.cmp]), region('w14-bl', [h.settleCard])];
      stage.append(el('div', { class: 'w14-stage' }, [...h.aw, ...h.tb]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const aw = v.conditionId === 'as-written';
      h.aw.forEach((n) => { n.hidden = !aw; });
      h.tb.forEach((n) => { n.hidden = aw; });
      keys(api, [h.cmp, h.settleCard], false);
      if (aw) {
        svgShow(h.vague, st < 2);
        svgShow(h.closed, st >= 2);
        h.b2.setAttribute('class', `w14-bar${st === 1 || st >= 5 ? ' is-warn' : ''}`);
        h.b2.texts[1].textContent = st >= 5 ? 'act!' : BO;
        h.rq.setAttribute('class', `w14-bar ${st >= 4 ? 'is-bad' : 'is-dashed'}`);
        h.rq.texts[1].textContent = st >= 4 ? 'rejected' : 'asks';
        show(h.clar, st >= 2);
        h.clarRows.forEach((li, i) => {
          li.style.visibility = st >= i + 2 ? '' : 'hidden';
          const job = st >= 6 && i >= 2;
          li.m.className = `w14-mark is-${job ? 'violet' : 'ok'}`;
          li.m.textContent = job ? String(i - 1) : '✓';
          li.classList.toggle('w14-job', job);
        });
        if (st >= 2 && st <= 5) pulse(api, h.clarRows[st - 2]);
        if (st === 6) { pop(api, h.clarRows[2].m); pop(api, h.clarRows[3].m, 90); }
        if (st === 1) pop(api, h.b2);
        if (st === 4) pop(api, h.rq);
        h.request.classList.toggle('is-focus', st === 1);
      } else {
        T1.rows.forEach((r, i) => {
          const on = st >= i + 1;
          r.cells.forEach((c, j) => cell(h.cmpRows[i].children[j + 1], on ? c : '', on ? (LOSS.has(c) ? 'bad' : 'ok') : ''));
          if (st === i + 1) pulse(api, h.cmpRows[i]);
        });
        Array.from(h.cmpHead.children).forEach((th, j) => th.classList.toggle('col-hl', j === 3 && st >= 1));
        show(h.settleCard, st >= 5);
        h.settles.forEach((li, i) => { show(li, st >= i + 5); if (st === i + 5) pulse(api, li); });
        if (st === 8) keys(api, [h.cmp, h.settleCard], true);
      }
    },
    print: [
      { title: 'The request as written, then clarified', condition: 'as-written', state: 6, showPrompt: true,
        note: `${qa(P1a)} Clarified: ${NND.clarified.map((c) => `${lc(c.item)}: ${c.value}`).join('; ')}. Two jobs: ${NND.two_jobs.join('; ')}.` },
      { title: `Three ways to treat ${B002.id}, and R-06 accepted`, condition: 'treat-b002', state: 8, principle: true,
        note: `${qa(P1b)} R-06 (${NND.r06}) ${NND.unchanged.join(' ')} ${NND.week13_answer}` },
    ],
  };

  // ================================================================== Scene 2: trace-the-change (Bridge)
  const MODELS = TRC.models;
  const VAR = TRC.variant;
  const P2a = predict('Which model shows who may record a closure?', [
    'A decision table', 'The state note', 'The dependency graph',
  ], 0);
  const P2b = predict('Which model shows the order of closure and request?', [
    'A decision table', 'The requirement card', 'A sequence diagram',
  ], 2);
  const P2c = predict(`Closure ${VAR.closure}; ${ARI} asks ${VAR.request}. The outcome?`, [
    'Rejected: both hold 15:00', 'Allowed: they only touch', 'Waits for staff approval',
  ], 1);

  const scene2 = {
    id: 'trace-the-change',
    role: 'bridge',
    heading: 'Each representation answers the next question',
    lead: 'R-06 enters six familiar models. Which one answers which question?',
    principle: 'Traceability is useful when it carries meaning across representations, not when it merely adds connecting lines.',
    principleShort: 'Carry one meaning across every model.',
    conditions: [
      {
        id: 'who-acts',
        baseline: true,
        label: 'Who may record a closure?',
        short: 'Who acts',
        states: [
          ask(P2a, 'R-06 meets six familiar models. Which one answers this?'),
          reveal(P2a, `**Decision table:** ${STAFF} may record; only ${BO} may cancel ${B002.id}.`),
          { caption: `**State note:** ${B002.id} stays Confirmed; affected is a note on it.` },
          { caption: '**Dependency graph:** Policy, Booking and UI change; Notification is told.' },
          { caption: '**Check matrix:** each R-06 promise needs its own check.' },
          { caption: '**R-06 joins R-01 to R-05;** none of them changes.' },
        ],
      },
      {
        id: 'order',
        label: 'Closure and request, close together',
        short: 'Order',
        states: [
          ask(P2b, `${STAFF} records the closure as ${ARI} sends a request.`),
          reveal(P2b, '**Sequence diagram:** messages in the order Booking receives them.'),
          { caption: '**Two models, two questions:** neither answers the other’s.' },
        ],
      },
      {
        id: 'boundary',
        label: `Closure variant: ${VAR.closure}`,
        short: 'Boundary',
        states: [
          ask(P2c, `Only the closure changes; ${ARI}’s request stays ${VAR.request}.`),
          reveal(P2c, `**Allowed:** ${VAR.closure} ends where ${VAR.request} begins.`),
          { caption: '**R-01’s convention:** [start,end) includes start, excludes end.' },
          { caption: `**${B002.id} ${B002.interval}** still overlaps, so it stays affected.` },
          { caption: `**Same rule:** with ${CLOSURE.interval}, ${ADJ.interval} is allowed.` },
          PRINCIPLE('**Principle:** one convention, carried through every model.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.tiles = MODELS.map((m, i) => cue(api, el('div', { class: 'w14-tile' }, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, m.name)]), `model-${i + 1}`));
      const strip = el('div', { class: 'w14-tiles' }, h.tiles);
      // detail views, one per model or comparison
      h.dReq = el('div', { class: 'w14-rule' }, [el('span', { class: 'w14-rule-id' }, 'R-06'), el('span', {}, nb(NND.r06))]);
      const dt = table(['Action', `${STAFF}, staff`, `${BO}, owner`], [420, 370, 370], TRC.decision_table.map((r) => [r.action, '', '']), 'Decision table for R-06 and R-03');
      TRC.decision_table.forEach((r, i) => { cell(dt.trs[i].children[1], r.staff, r.staff.startsWith('Yes') ? 'ok' : 'bad'); cell(dt.trs[i].children[2], r.owner, r.owner.startsWith('Yes') ? 'ok' : 'bad'); });
      h.dTable = card([title('Decision table · who may act'), dt.t]);
      h.dState = card([title(`State note · ${B002.id}`), el('div', { class: 'w14-row', style: 'gap:16px;margin-top:6px' }, [
        el('span', { class: 'w14-chip w14-chip--ok', style: 'font-size:30px' }, 'Confirmed'),
        el('span', { class: 'w14-warn', style: 'font-size:30px;font-weight:700' }, '+ affected note (R-06)'),
        el('span', { class: 'w14-soft', style: 'font-size:30px' }, '→'),
        el('span', { class: 'w14-chip', style: 'font-size:30px' }, 'Cancelled'),
        el('span', { class: 'w14-body' }, nb(`by ${BO} only (R-03)`)),
      ])]);
      const comp = [...TRC.changes.edit.map((c) => [c, 'changes', 'warn']), [TRC.changes.notify, 'is told', 'accent'], ['Room Catalog', 'same', ''], ['Storage', 'same', '']];
      h.dDeps = card([title('Dependency graph · which parts change'), el('div', { class: 'w14-row', style: 'gap:12px;flex-wrap:nowrap;margin-top:4px' }, comp.map(([name, tag, k]) => el('div', { class: `w14-tile${k === 'warn' ? ' is-focus' : ''}`, style: 'flex-direction:column;align-items:flex-start;gap:2px;padding:6px 12px' }, [
        el('span', {}, name), el('span', { class: `w14-tag${k ? ` w14-tag--${k}` : ''}` }, tag),
      ])))]);
      h.dMatrix = card([title('Check matrix · which checks show it (scene 4)'), el('div', { class: 'w14-row', style: 'gap:10px;flex-wrap:wrap;margin-top:4px' },
        ['Boundary', 'Staff action', 'In flight', 'Owner message', 'Keyboard journey'].map((c) => el('span', { class: 'w14-chip w14-chip--violet', style: 'font-size:30px' }, c)))]);
      // sequence diagram
      const sq = s('svg', { class: 'w14-svg', width: 1184, height: 226, viewBox: '0 0 1184 226', role: 'img', 'aria-label': `Sequence: ${TRC.sequence.join(', then ')}`, focusable: 'false' });
      const lx = [150, 592, 1034];
      [STAFF, 'Booking', ARI].forEach((n, i) => { sq.append(s('text', { x: lx[i], y: 30, 'text-anchor': 'middle', class: 'lbl' }, n)); sq.append(s('line', { x1: lx[i], x2: lx[i], y1: 44, y2: 222, class: 'grid' })); });
      const msg = (a, b, y, txt, kind) => {
        const g = s('g', {});
        g.append(s('line', { x1: lx[a], x2: lx[b] + (b > a ? -8 : 8), y1: y, y2: y, stroke: kind === 'bad' ? 'var(--bad)' : 'var(--accent)', 'stroke-width': 3 }));
        g.append(s('path', { d: b > a ? `M${lx[b]} ${y} l-14 -8 v16 z` : `M${lx[b]} ${y} l14 -8 v16 z`, fill: kind === 'bad' ? 'var(--bad)' : 'var(--accent)' }));
        g.append(s('text', { x: (lx[a] + lx[b]) / 2, y: y - 10, 'text-anchor': 'middle' }, txt));
        return g;
      };
      sq.append(msg(0, 1, 96, `1 record ${CLOSURE.interval}`), msg(2, 1, 150, `2 request ${REQ.interval}`), msg(1, 2, 204, '3 rejected: closure', 'bad'));
      h.dSeq = el('div', {}, sq);
      h.dBoth = el('div', { class: 'w14-grid', style: 'grid-template-columns:1fr 1fr;gap:14px' }, [
        card([title('Decision table'), el('p', { class: 'w14-big' }, 'Who may act, under which rule')], 'is-ok'),
        card([title('Sequence diagram'), el('p', { class: 'w14-big' }, 'What happened first, and the result')], 'is-ok'),
      ]);
      // boundary time line (variant)
      const t = timeline(1184, 186, 12, 18, `Variant closure ${VAR.closure}, ${B002.id} ${B002.interval}, ${ARI}'s request ${VAR.request}`);
      h.vBand = band(t, ivl(VAR.closure)[0], ivl(VAR.closure)[1], 34, 132, `closure ${VAR.closure}`);
      h.vB2 = bar(t, ivl(B002.interval)[0], ivl(B002.interval)[1], 40, 86, [B002.id, BO]);
      h.vRq = bar(t, ivl(VAR.request)[0], ivl(VAR.request)[1], 40, 86, [ARI, 'asks'], 'is-dashed');
      h.ends = s('g', {});
      [[ivl(VAR.closure)[1], false, 138], [ivl(VAR.request)[0], true, 138]].forEach(([tm, filled, y]) => h.ends.append(s('circle', { cx: t.x(tm) + (filled ? 10 : -10), cy: y, r: 9, class: `ends${filled ? ' is-filled' : ''}` })));
      t.svg.append(ticks(t, 182), h.vBand, h.vB2, h.vRq, h.ends);
      h.dBound = el('div', {}, t.svg);
      h.details = [h.dReq, h.dTable, h.dState, h.dDeps, h.dMatrix, h.dSeq, h.dBoth, h.dBound];
      h.detail = cue(api, el('div', { class: 'w14-r', style: 'position:static;gap:10px' }, h.details), 'model-detail');
      // bottom left
      h.links = cue(api, rv(card([title('R-06 beside the rules it joins'), el('ul', { class: 'w14-list', style: 'gap:4px' }, TRC.links.map((l) => el('li', {}, [
        el('span', { class: 'w14-rule-id', style: 'width:92px;flex:0 0 92px' }, l.rule), el('span', {}, l.text)])))])), 'rule-links');
      h.adj = cue(api, rv(card([title('Fixture case, original closure'), el('p', { class: 'w14-body' }, nb(`Closure ${CLOSURE.interval}; request ${ADJ.interval}: ${ADJ.outcome.split(':')[0]}.`))])), 'adjacent-case');
      stage.append(el('div', { class: 'w14-stage' }, [
        region('w14-top', [strip, h.detail]),
        region('w14-bl', [h.links, h.adj]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const c = v.conditionId;
      let d = h.dReq;
      let on = [];
      keys(api, [h.dBound, h.adj], false);
      h.tiles.forEach((t) => t.classList.remove('is-on', 'is-focus'));
      if (c === 'who-acts') {
        d = [h.dReq, h.dTable, h.dState, h.dDeps, h.dMatrix, h.dMatrix][st];
        on = [[0], [2], [1], [4], [5], [0]][st];
      } else if (c === 'order') {
        d = [h.dReq, h.dSeq, h.dBoth][st];
        on = [[0], [3], [2, 3]][st];
      } else {
        d = h.dBound;
        on = st >= 5 ? [0, 1, 2, 3, 4, 5] : [];
        h.vRq.setAttribute('class', `w14-bar ${st >= 1 ? 'is-ok' : 'is-dashed'}`);
        h.vRq.texts[1].textContent = st >= 1 ? 'allowed' : 'asks';
        h.vB2.setAttribute('class', `w14-bar${st >= 3 ? ' is-warn' : ''}`);
        h.vB2.texts[1].textContent = st >= 3 ? 'affected' : BO;
        svgShow(h.ends, st >= 2);
        if (st === 1) pop(api, h.vRq);
        if (st === 3) pop(api, h.vB2);
        if (st === 5) keys(api, [h.dBound, h.adj], true);
      }
      h.details.forEach((n) => { n.hidden = n !== d; });
      on.forEach((i) => h.tiles[i].classList.add(c === 'boundary' || (c === 'order' && st === 2) ? 'is-on' : (i === on[on.length - 1] && st > 0 ? 'is-on' : 'is-focus')));
      if (st > 0) pulse(api, d);
      show(h.links, c === 'who-acts' && st >= 5);
      h.links.hidden = c !== 'who-acts';
      show(h.adj, c === 'boundary' && st >= 4);
      h.adj.hidden = c !== 'boundary';
      if (c === 'who-acts' && st === 5) pulse(api, h.links);
      if (c === 'boundary' && st === 4) pulse(api, h.adj);
    },
    print: [
      { title: 'Who may act: the decision table', condition: 'who-acts', state: 1, showPrompt: true,
        note: `${qa(P2a)} ${TRC.decision_table.map((r) => `${r.action}: staff ${lc(r.staff)}, owner ${lc(r.owner)}`).join('; ')}. The other models answer other questions: ${MODELS.map((m) => `${lc(m.name)} (${lc(m.answers)})`).join(', ')}. R-06 joins ${TRC.links.map((l) => `${l.rule}: ${l.text}`).join('; ')}.` },
      { title: 'What came first: the sequence diagram', condition: 'order', state: 1, showPrompt: true,
        note: `${qa(P2b)} ${TRC.sequence.join('; ')}. No single diagram answers both questions.` },
      { title: 'The adjacency case with its rule labels', condition: 'boundary', state: 5, principle: true,
        note: `${qa(P2c)} R-01's half-open convention [start,end) applies to R-06: the variant closure ${VAR.closure} (${VAR.label}) ends where ${VAR.request} begins, so the request is allowed, while ${B002.id} ${B002.interval} still overlaps and stays affected. With the original closure ${CLOSURE.interval}, ${ADJ.interval} is ${ADJ.outcome}.` },
    ],
  };

  // ================================================================== Scene 3: locate-authority (Bridge)
  const P3a = predict(`${CLOSURE.room}’s card is hidden. Can a confirmation still happen?`, [
    'Yes, through another path', 'No: no card, no booking', 'Only if staff allow it',
  ], 0);
  const P3b = predict(`The closure lands while ${ARI}’s request is in flight. What orders them?`, [
    'The screen that loads first', 'The booking decision point', 'A lock icon on the room card',
  ], 1);

  // on-screen short forms of LA.paths and LA.orders (the reading copy prints the full values)
  const PATHS3 = [['Old tab', LA.paths[0].browser_only], ['Saved link', LA.paths[1].browser_only]];
  const ORDERS3 = [['UI only', LA.orders[0].result], ['Closure first', LA.orders[1].result], ['Request first', 'B-003 Confirmed, then affected']];

  const scene3 = {
    id: 'locate-authority',
    role: 'bridge',
    heading: 'Where must the closure be enforced?',
    lead: `The closure is recorded. ${ARI} still wants ${CLOSURE.room} at 15:00.`,
    principle: 'Shared promises need an enforcement point that survives alternate paths and concurrent change.',
    principleShort: 'Enforce where every path and every race must pass.',
    conditions: [
      {
        id: 'hidden-card',
        baseline: true,
        label: 'Only the browser checks closures',
        short: 'Browser only',
        states: [
          ask(P3a, `This design hides ${CLOSURE.room}’s card; only the browser knows.`),
          reveal(P3a, '**Yes:** a tab opened before the closure still offers C101.'),
          { caption: '**Another valid path:** a saved link sends the same request.' },
          { caption: '**Week 9:** a hidden control guides people; it enforces nothing.' },
          { caption: '**Authoritative decision:** Booking checks R-06 on every path.' },
          { caption: '**The interface still explains** the closure and its reason.' },
        ],
      },
      {
        id: 'in-flight',
        label: 'Closure recorded mid-request',
        short: 'In flight',
        states: [
          ask(P3b, 'Logical times t1, t2, t3; no clock values are needed.'),
          reveal(P3b, '**The decision point** gives closure and request one order.'),
          { caption: '**Interface only:** at t3 the stale page confirms into a closure.' },
          { caption: `**Closure first:** ${ARI} is rejected, with the closure as reason.` },
          { caption: '**Request first:** B-003 is confirmed, then marked affected.' },
          { caption: '**Week 6:** one guard that concurrent requests cannot slip past.' },
          { caption: '**Not settled here:** the storage mechanism. No lock icon decides it.' },
          PRINCIPLE('**Principle:** one enforcement point for every path and race.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // browser-only design
      h.c101 = el('div', { class: 'w14-tile', style: 'justify-content:space-between' }, [el('span', {}, CLOSURE.room), el('span', { class: 'w14-tag' }, 'hidden')]);
      h.notice = rv(el('div', { class: 'w14-note w14-note--warn' }, nb(LA.explains)));
      h.browser = cue(api, card([title(`Browser · rooms free next Thursday at 15:00`),
        el('div', { class: 'w14-tiles', style: 'grid-template-columns:1fr 1fr' }, [el('div', { class: 'w14-tile is-on' }, [el('span', {}, 'C202'), el('span', { class: 'w14-tag w14-tag--ok' }, 'free')]), h.c101]),
        h.notice]), 'browser');
      h.booking = cue(api, card([title('Booking service'), el('p', { class: 'w14-body' }, nb('Checks R-01 only in this design'))]), 'booking');
      h.paths = PATHS3.map(([k, res], i) => cue(api, rv(el('li', {}, [mark('bad'), el('span', {}, [el('b', {}, `${k}: `), ...nb(res)])])), `path-${i + 1}`));
      h.pathCard = cue(api, rv(card([title('Other paths to Booking'), el('ul', { class: 'w14-list' }, h.paths)], 'is-bad')), 'paths');
      h.week9 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, 'Week 9: the page guides people; the service enforces the rule.')), 'week-9');
      h.auth = cue(api, rv(card([title('Authoritative decision'), el('p', { class: 'w14-body' }, nb('Booking checks R-06 for every path')),
        el('div', { class: 'w14-status w14-status--ok', style: 'margin-top:6px' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, LA.orders[1].result)])], 'is-ok')), 'authoritative');
      h.hc = [region('w14-tl', [h.browser, h.booking]), region('w14-tr', [h.pathCard, h.week9]), region('w14-bl', [h.auth])];
      // in-flight
      const il = table(null, [84, 528], LA.interleaving.map((r) => [r.t, r.event]), 'Interleaving at logical times t1 to t3', 'w14-table--tight');
      h.ilRows = il.trs;
      h.decision = cue(api, rv(card([title('Booking · one decision point'), el('p', { class: 'w14-body' }, 'Orders closure and request, for every path')], 'is-ok')), 'decision-point');
      h.week6 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, 'Week 6: one guard that races cannot slip past.')), 'week-6');
      h.storage = cue(api, rv(el('div', { class: 'w14-note w14-note--warn' }, nb(LA.storage_note))), 'storage-note');
      const ord = table(['Order', 'Result'], [214, 430], ORDERS3.map(([o]) => [o, '']), 'Results by order', 'w14-table--tight');
      h.ordRows = ord.trs;
      h.ifl = [
        region('w14-tl', [cue(api, card([title('Interleaving, logical times'), il.t]), 'interleaving'), h.decision]),
        region('w14-tr', [h.week6, h.storage]),
        region('w14-bl', [cue(api, el('div', {}, [title('Who wins, by order'), ord.t]), 'orders')]),
      ];
      stage.append(el('div', { class: 'w14-stage' }, [...h.hc, ...h.ifl]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const hc = v.conditionId === 'hidden-card';
      h.hc.forEach((n) => { n.hidden = !hc; });
      h.ifl.forEach((n) => { n.hidden = hc; });
      keys(api, [h.decision, h.ordRows[1], h.ordRows[2]], false);
      if (hc) {
        show(h.pathCard, st >= 1);
        h.paths.forEach((p, i) => { show(p, st >= i + 1); if (st === i + 1) pulse(api, p); });
        show(h.week9, st >= 3);
        show(h.auth, st >= 4);
        show(h.notice, st >= 5);
        h.c101.classList.toggle('is-focus', st >= 1);
        h.booking.classList.toggle('is-bad', st >= 1 && st < 4);
        h.booking.classList.toggle('is-dim', st >= 4);
        if (st === 3) pulse(api, h.week9);
        if (st === 4) pulse(api, h.auth);
        if (st === 5) pulse(api, h.notice);
      } else {
        show(h.decision, st >= 1);
        show(h.week6, st >= 5);
        show(h.storage, st >= 6);
        ORDERS3.forEach(([, res], i) => {
          const on = st >= i + 2;
          cell(h.ordRows[i].children[1], on ? res : '', on ? (i === 0 ? 'bad' : 'ok') : '');
          if (st === i + 2) pulse(api, h.ordRows[i]);
        });
        h.ilRows.forEach((tr) => tr.classList.toggle('is-focus', st === 2));
        if (st === 1) pulse(api, h.decision);
        if (st === 5) pulse(api, h.week6);
        if (st === 6) pulse(api, h.storage);
        if (st === 7) keys(api, [h.decision, h.ordRows[1], h.ordRows[2]], true);
      }
    },
    print: [
      { title: 'Browser-only check against the authoritative decision', condition: 'hidden-card', state: 5, showPrompt: true,
        note: `${qa(P3a)} ${LA.paths.map((p) => `${p.path}: ${p.browser_only}`).join('; ')}. ${LA.authoritative}; the interface still explains: ${LA.explains}. Week 9: user-interface constraints help users, while trusted enforcement protects the rule.` },
      { title: 'The interleaving and the decision-ordering requirement', condition: 'in-flight', state: 7, principle: true,
        note: `${qa(P3b)} ${LA.interleaving.map((r) => `${r.t}: ${r.event}`).join('; ')}. ${LA.orders.map((o) => `${o.order}: ${o.result}`).join('; ')}. ${LA.storage_note}` },
    ],
  };

  // ================================================================== Scene 4: verification-weave (Bridge)
  const MX = VW.matrix;
  const P4a = predict('Which checks tell this candidate from R-06 as intended?', [
    'More of the friendly case', 'A review of the code style', 'Cases at each risky edge',
  ], 2);
  const P4b = predict('Every function check passes. What evidence shows the gap?', [
    'A keyboard user journey', 'Rerun the function checks', 'A code coverage report',
  ], 0);
  const resultKind = (r) => (r.candidate === r.expected ? 'ok' : 'bad');

  const scene4 = {
    id: 'verification-weave',
    role: 'bridge',
    heading: 'Which checks would catch an incomplete R-06?',
    lead: `A candidate rejects ${ARI}’s request. Which checks show what it still misses?`,
    principle: 'Build evidence around the risks and user promises that cross layers, not just the easiest function to test.',
    principleShort: 'Test the promises that cross layers.',
    conditions: [
      {
        id: 'matrix',
        baseline: true,
        label: 'A plausible, incomplete candidate',
        short: 'Candidate',
        states: [
          ask(P4a, `A fictional candidate rejects ${ARI}’s ${REQ.interval} request.`),
          reveal(P4a, '**Non-overlap:** C101 [11:00,12:00) stays allowed. It passes.'),
          { caption: '**Boundary:** [17:00,18:00) is rejected; R-06 allows it.' },
          { caption: `**Staff action:** ${STAFF} cannot cancel ${B002.id}. R-03 still holds.` },
          { caption: '**In flight:** a booking confirmed before t2 stays unmarked.' },
          { caption: `**Owner message:** nothing is queued for ${BO} about ${B002.id}.` },
          { caption: '**Three gaps,** none of them visible in the friendly case.' },
        ],
      },
      {
        id: 'no-cue',
        label: 'Function checks pass; no cue shown',
        short: 'No cue',
        states: [
          ask(P4b, 'The candidate is fixed; every function check now passes.'),
          reveal(P4b, `**A keyboard journey:** ${BO} tabs through My bookings.`),
          { caption: `**Tab to ${B002.id}:** focus lands on the booking row.` },
          { caption: `**Heard: Confirmed.** Nothing tells ${BO} that ${B002.id} needs action.` },
          { caption: '**A new matrix row:** affected cue visible and keyboard reachable.' },
          { caption: `**The fix:** an affected notice on ${B002.id}, with a way to act.` },
          { caption: '**Announced as a status, reachable by keyboard** [S25].' },
          PRINCIPLE('**Principle:** check each promise the way users meet it.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const mt = table(['Check', 'Case', 'Expected', 'Candidate'], [244, 384, 276, 280], MX.map((r) => [r.check, r.case, r.expected, '']), 'Check matrix: expected values beside the candidate', 'w14-table--tight');
      h.mxRows = mt.trs;
      h.mx = cue(api, mt.t, 'check-matrix');
      h.note = cue(api, el('div', { class: 'w14-note' }, 'Expected values come from R-06, R-01 and R-03, not from the candidate.'), 'expected-basis');
      h.st = cue(api, status('One friendly case'), 'status');
      h.mxView = [region('w14-top', [title('Check matrix · fictional candidate'), h.mx]), region('w14-bl', [h.note, el('div', { class: 'w14-foot' }, h.st)])];
      // keyboard journey
      h.row = el('div', { class: 'w14-tile', style: 'justify-content:space-between;flex-wrap:wrap' }, [el('span', {}, nb(`${B002.id} · ${CLOSURE.room} · ${dash(B002.interval)}`)), el('span', { class: 'w14-tag w14-tag--ok' }, 'Confirmed')]);
      h.cue = rv(el('div', { class: 'w14-note w14-note--warn', role: 'note' }, nb(VW.cue)));
      h.page = cue(api, rv(card([title(`My bookings · ${BO} · simulated page`), h.row, h.cue])), 'my-bookings');
      h.steps = VW.journey.map((j, i) => cue(api, rv(el('li', {}, [el('span', { class: 'w14-tag', style: 'margin-right:10px;margin-top:3px' }, i < 2 ? `Step ${i + 1}` : 'Heard'), el('span', {}, nb(j.replace(/^Heard: /, '')))])), `journey-${i + 1}`));
      h.heard = h.steps[2].lastChild;
      h.journey = cue(api, rv(card([title('Keyboard journey'), el('ul', { class: 'w14-list' }, h.steps)])), 'journey');
      const cr = table(null, [420, 192], [['Function checks, all six', ''], [VW.cue_row, '']], 'Evidence rows');
      h.crRows = cr.trs;
      h.cueView = [region('w14-tl', [h.page]), region('w14-tr', [h.journey]), region('w14-bl', [cue(api, card([title('Evidence for R-06'), cr.t]), 'evidence-rows')])];
      stage.append(el('div', { class: 'w14-stage' }, [...h.mxView, ...h.cueView]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const m = v.conditionId === 'matrix';
      h.mxView.forEach((n) => { n.hidden = !m; });
      h.cueView.forEach((n) => { n.hidden = m; });
      keys(api, [h.page, h.journey, h.crRows[1]], false);
      if (m) {
        MX.forEach((r, i) => {
          const on = st >= i;
          h.mxRows[i].style.visibility = on ? '' : 'hidden';
          cell(h.mxRows[i].children[3], on ? r.candidate : '', on ? resultKind(r) : '');
          h.mxRows[i].className = st === 6 && resultKind(r) === 'bad' ? 'is-bad' : '';
          if (st === i && i > 0) pulse(api, h.mxRows[i]);
        });
        const S = [
          ['One friendly case', 'warn'],
          ['Non-overlap: passes', 'ok'],
          ['Boundary: fails', 'bad'],
          ['Staff action: passes', 'ok'],
          ['In flight: fails', 'bad'],
          ['Owner message: fails', 'bad'],
          ['Three of six checks fail', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        show(h.page, st >= 1);
        show(h.journey, st >= 1);
        h.steps.forEach((li, i) => { show(li, st >= i + 1); if (st === i + 1) pulse(api, li); });
        h.heard.replaceChildren(...nb(st >= 6 ? 'Affected, C101 closed 13:00 to 17:00' : VW.journey[2].replace(/^Heard: /, '')));
        h.steps[2].classList.toggle('w14-ok', st >= 6);
        h.steps[2].classList.toggle('w14-bad', st >= 3 && st < 6);
        h.row.classList.toggle('is-focus', st >= 2);
        show(h.cue, st >= 5);
        cell(h.crRows[0].children[1], 'Pass', 'ok');
        cell(h.crRows[1].children[1], st >= 6 ? 'Pass' : st >= 4 ? 'Missing' : '', st >= 6 ? 'ok' : st >= 4 ? 'bad' : '');
        h.crRows[1].style.visibility = st >= 4 ? '' : 'hidden';
        if (st === 4) pulse(api, h.crRows[1]);
        if (st === 5) pulse(api, h.cue);
        if (st === 6) pop(api, h.steps[2]);
        if (st === 7) keys(api, [h.page, h.journey, h.crRows[1]], true);
      }
    },
    print: [
      { title: 'The check matrix with the incomplete candidate', condition: 'matrix', state: 6, showPrompt: true,
        note: `${qa(P4a)} ${MX.map((r) => `${r.check} (${r.case}): expected ${lc(r.expected)}, candidate ${lc(r.candidate)}`).join('; ')}. ${VW.matrix_note.split(";")[0]}.` },
      { title: 'All function checks pass; the keyboard journey finds the gap', condition: 'no-cue', state: 7, principle: true,
        note: `${qa(P4b)} Journey: ${VW.journey.join('; ')}. New row: ${VW.cue_row}. The fix shows “${VW.cue}”, announced as a status message and reachable by keyboard [S25].` },
    ],
  };

  // ================================================================== Scene 5: release-with-a-fault (Anchor)
  const CHECKS5 = Object.entries(REC.checks);   // [name, result]
  const CHECK_LABEL = { 'interval boundary': 'Interval boundary', permission: 'Permission', 'concurrency ordering': 'Concurrency ordering', 'affected-booking cue visible and keyboard reachable': 'Affected cue, keyboard' };
  const PJ = RF.professional_judgment;
  const P5a = predict(`Checks pass, but ${BO} cannot see “affected”. Expose ${REC.artifact} to all?`, [
    'Yes: the checks all pass', 'Yes; fix the cue next week', 'Not yet: keep it paused',
  ], 2);
  const P5b = predict(`The sponsor approves ${REC.artifact} as it is. Is the issue settled?`, [
    'Yes: the sponsor decides', `No: ${BO} still cannot see it`, 'Yes, once it is logged',
  ], 1);

  const scene5 = {
    id: 'release-with-a-fault',
    role: 'anchor',
    heading: `Is ${REC.artifact} ready to expose?`,
    lead: `Artifact ${REC.artifact} carries R-06. Its release record decides the exposure.`,
    principle: 'Release decisions must consider the whole user promise and the behavior of incomplete or failed work.',
    principleShort: 'Release the whole promise, failures included.',
    conditions: [
      {
        id: 'release',
        baseline: true,
        label: `Release record for ${REC.artifact}`,
        short: REC.artifact,
        states: [
          ask(P5a, `${REC.artifact} passes its interval, permission and ordering checks.`),
          reveal(P5a, '**Not yet:** the record has no evidence for the affected cue.'),
          { caption: '**Compatible:** closures are added; no booking is rewritten.' },
          { caption: '**Recovery:** withdraw the closure; bookings are never deleted.' },
          { caption: `**${RFD.fixed_artifact}** adds the cue; its keyboard journey passes.` },
          { caption: '**Exposure:** a small cohort first, then watch its owners.' },
        ],
      },
      {
        id: 'sponsor',
        label: 'Before the fix, a sponsor pushes',
        short: 'Sponsor',
        states: [
          ask(P5b, 'Fictional: before the fix, a sponsor asks to proceed.'),
          reveal(P5b, `**No:** approval leaves the cue missing for ${BO}.`),
          { caption: `**Who bears it:** ${BO} and every owner of an affected booking.` },
          { caption: '**Explain the concern:** affected owners would not know to act.' },
          { caption: `**Safer path:** defer, or expose ${RFD.fixed_artifact} to a small cohort first.` },
          { caption: `**Escalate** the open decision to ${RFD.responsible_owner}.` },
          { caption: '**Avoid harm** [S58]: and no new booking permission appears.' },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const ct = table(['Check', 'Result'], [400, 212], CHECKS5.map(([n]) => [CHECK_LABEL[n] || upper1(n), '']), `Checks on ${REC.artifact}`);
      h.ckRows = ct.trs;
      h.ckTitle = title(`Checks on ${REC.artifact}`);
      h.checks = cue(api, card([h.ckTitle, ct.t]), 'checks');
      const path = [['Artifact', ''], ['Compatibility', ''], ['Exposure', ''], ['Observation', '']];
      h.path = path.map(([k], i) => {
        const val = el('p', { class: 'w14-body' }, '');
        const n = cue(api, el('div', { class: 'w14-card', style: 'padding:4px 14px 6px' }, [el('div', { class: 'w14-title' }, k), val]), `path-${i + 1}`);
        n.val = val;
        return n;
      });
      h.recovery = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`Recovery: ${REC.recovery}.`))), 'recovery');
      h.relView = [region('w14-tl', [h.checks]), region('w14-tr', h.path), region('w14-bl', [h.recovery])];
      // sponsor
      h.msg = cue(api, card([title('Sponsor · fictional message'), el('p', { class: 'w14-read' }, nb(`“${RFD.sponsor_message}”`))], 'is-focus'), 'sponsor-message');
      h.missing = cue(api, el('div', { class: 'w14-status w14-status--bad' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '×'), el('span', {}, 'Affected cue, keyboard: missing')]), 'known-gap');
      h.inv = cue(api, rv(el('div', { class: 'w14-note w14-note--bad' }, 'Approval does not repair the missing cue.')), 'invariant');
      h.bears = cue(api, rv(card([title('Who bears the consequence'), el('ul', { class: 'w14-list' }, RFD.bears.map((b) => el('li', {}, [mark('warn'), el('span', {}, nb(b))])))])), 'who-bears');
      const RESP = [
        ['Explain', 'Affected owners would not know to act'],
        ['Safer path', `Defer, or ${RFD.fixed_artifact} to a small cohort`],
        ['Escalate', `To ${RFD.responsible_owner}`],
      ];
      h.resp = RESP.map(([k, txt], i) => cue(api, rv(el('li', {}, [el('span', { class: 'w14-tag w14-tag--violet', style: 'margin-right:10px;margin-top:3px' }, k), el('span', {}, nb(txt))])), `response-${i + 1}`));
      h.s58 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb('S58: avoid harm. Not a new booking permission.'))), 's58');
      h.respCard = cue(api, rv(card([title('Response'), el('ul', { class: 'w14-list' }, h.resp)])), 'response');
      h.spView = [region('w14-tl', [h.msg, h.missing, h.inv]), region('w14-tr', [h.bears, h.s58]), region('w14-bl', [h.respCard])];
      stage.append(el('div', { class: 'w14-stage' }, [...h.relView, ...h.spView]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const rel = v.conditionId === 'release';
      h.relView.forEach((n) => { n.hidden = !rel; });
      h.spView.forEach((n) => { n.hidden = rel; });
      if (rel) {
        CHECKS5.forEach(([, res], i) => {
          const missing = res !== 'pass';
          const on = !missing || st >= 1;
          h.ckRows[i].style.visibility = on ? '' : 'hidden';
          const fixed = missing && st >= 4;
          cell(h.ckRows[i].children[1], on ? (fixed ? 'Pass' : upper1(res)) : '', on ? (missing && !fixed ? 'bad' : 'ok') : '');
          if (missing && (st === 1 || st === 4)) pulse(api, h.ckRows[i]);
        });
        h.ckTitle.replaceChildren(...nb(`Checks on ${st >= 4 ? RFD.fixed_artifact : REC.artifact}`));
        const vals = [
          st >= 4 ? `${RFD.fixed_artifact}: ${REC.artifact} plus the cue` : `${REC.artifact}, verified`,
          st >= 2 ? RFD.compatibility.split(':')[0] + ': no booking rewritten' : '—',
          st >= 5 ? upper1(RF.after_fix.exposure) : st >= 1 ? upper1(REC.exposure) : 'To decide',
          st >= 5 ? 'Watch: do owners act?' : '—',
        ];
        h.path.forEach((p, i) => { p.val.replaceChildren(...nb(vals[i])); });
        h.path[2].className = `w14-card${st >= 5 ? ' is-ok' : st >= 1 ? ' is-bad' : ''}`;
        h.path[1].className = `w14-card${st >= 2 ? ' is-ok' : ''}`;
        h.path[0].className = `w14-card${st >= 4 ? ' is-ok' : ''}`;
        h.path[3].className = `w14-card${st >= 5 ? ' is-violet' : ''}`;
        show(h.recovery, st >= 3);
        if (st === 2) pulse(api, h.path[1]);
        if (st === 3) pulse(api, h.recovery);
        if (st === 5) pulse(api, h.path[2]);
      } else {
        show(h.inv, st >= 1);
        show(h.bears, st >= 2);
        show(h.respCard, st >= 3);
        h.resp.forEach((li, i) => { show(li, st >= i + 3); if (st === i + 3) pulse(api, li); });
        show(h.s58, st >= 6);
        if (st === 1) pulse(api, h.inv);
        if (st === 2) pulse(api, h.bears);
        if (st === 6) pulse(api, h.s58);
      }
    },
    print: [
      { title: 'The blocked decision and the corrected evidence', condition: 'release', state: 5, showPrompt: true,
        note: `${qa(P5a)} Checks on ${REC.artifact}: ${CHECKS5.map(([n, r]) => `${n} ${r}`).join(', ')}; exposure ${REC.exposure}. Compatibility: ${RFD.compatibility}. Recovery: ${REC.recovery}. ${RFD.fix}; keyboard journey ${RF.after_fix['keyboard journey']}; exposure: ${RF.after_fix.exposure}.` },
      { title: 'Release pressure before the fix', condition: 'sponsor', state: 6, showPrompt: true,
        note: `${qa(P5b)} ${PJ.condition}. ${PJ.consequence}. Response: ${PJ.response.join('; ')} (to ${RFD.responsible_owner}). ${PJ.invariant}. [S58]` },
    ],
  };

  // ================================================================== Scene 5, continued: release-with-a-fault-2
  const NF = RFD.notice_failure;
  const RECORD5 = RFD.record;
  const P5c = predict(`The closure is saved; ${BO}’s notice fails. What must remain?`, [
    `${B002.id} affected, notice pending`, 'Nothing; retry it later', 'Undo the closure',
  ], 0);
  const P5d = predict('No observation after exposure yet. What may the record claim?', [
    'Ready for everyone', 'Not releasable at all', 'Ready for the small cohort',
  ], 2);
  const ROWS5 = ['Closure', `${B002.id} shown as`, `Notice to ${BO}`, `${BO}’s task`];

  const scene5b = {
    id: 'release-with-a-fault-2',
    role: 'anchor',
    heading: 'When part of the change fails after release',
    lead: 'A notice fails after release; then A-111’s decision record is read.',
    principle: scene5.principle,
    principleShort: scene5.principleShort,
    conditions: [
      {
        id: 'notice-fails',
        baseline: true,
        label: 'Notification fails after the closure',
        short: 'Notice fails',
        states: [
          ask(P5c, 'Fictional: the mail provider is down as the closure is saved.'),
          reveal(P5c, `**Keep ${B002.id} affected;** record the notice as pending (R-04).`),
          { caption: `**Design 1** loses ${BO}’s task along with the failed send.` },
          { caption: `**Both keep** the closure and ${B002.id}’s history; nothing is undone.` },
          { caption: '**Recovery:** the pending notice is retried and stays visible.' },
        ],
      },
      {
        id: 'record',
        label: 'A-111’s decision record',
        short: 'Record',
        states: [
          ask(P5d, `${RFD.fixed_artifact}’s decision record, before any observation after exposure.`),
          reveal(P5d, '**Small cohort only:** the permitted action, and no wider.'),
          { caption: '**The missing item:** an observation after exposure.' },
          { caption: '**Observed in the cohort:** owners saw the cue and acted.' },
          { caption: '**Now the claim can widen;** the recovery condition still holds.' },
          { caption: '**The exposure flag** has an owner and a removal condition.' },
          PRINCIPLE('**Principle:** release the whole promise, failures included.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.cause = cue(api, status(NF.cause, 'bad'), 'cause');
      const dt = table(['', 'Design 1', 'Design 2'], [300, 430, 430], ROWS5.map((r) => [r, '', '']), 'Two designs when the notification fails');
      h.dRows = dt.trs;
      h.dHead = dt.t.querySelector('thead tr');
      h.designs = cue(api, dt.t, 'designs');
      h.rec = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`Recovery: ${NF.recovery}`))), 'recovery');
      h.r04 = cue(api, rv(el('div', { class: 'w14-note' }, nb('R-04: a failed notice never undoes a booking; pending work stays visible.'))), 'r04');
      h.nfView = [region('w14-top', [h.cause, card([title('Two designs, one failure'), h.designs])]), region('w14-bl', [h.r04, h.rec])];
      // record
      const rt = table(null, [380, 780], RECORD5.map((r) => [upper1(r.item), '']), 'Decision record for the cohort release');
      h.rRows = rt.trs;
      h.recCard = cue(api, card([title(`Decision record · ${RFD.fixed_artifact} · fictional`), rt.t]), 'decision-record');
      h.claim = cue(api, rv(el('div', { class: 'w14-status w14-status--warn' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '!'), el('span', {}, '')])), 'claim');
      h.flag = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb(`Flag ${RFD.flag.name}: owned by ${RFD.flag.owner}; ${RFD.flag.removal}.`))), 'flag');
      h.rcView = [region('w14-top', [h.recCard]), region('w14-bl', [h.claim, h.flag])];
      stage.append(el('div', { class: 'w14-stage' }, [...h.nfView, ...h.rcView]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const nf = v.conditionId === 'notice-fails';
      h.nfView.forEach((n) => { n.hidden = !nf; });
      h.rcView.forEach((n) => { n.hidden = nf; });
      keys(api, [h.recCard, h.claim], false);
      if (nf) {
        ROWS5.forEach((_, i) => {
          const lost = NF.lost[i].split(': ')[1].replace(/^shown as /, '');
          const kept = NF.kept[i].split(': ')[1].replace(/^shown as /, '');
          const both = i === 0 ? st >= 3 : null;
          cell(h.dRows[i].children[2], (i === 0 ? both : st >= 1) ? upper1(kept) : '', (i === 0 ? both : st >= 1) ? 'ok' : '');
          cell(h.dRows[i].children[1], (i === 0 ? both : st >= 2) ? upper1(lost) : '', (i === 0 ? both : st >= 2) ? (i === 0 ? 'ok' : 'bad') : '');
        });
        Array.from(h.dHead.children).forEach((th, j) => th.classList.toggle('col-hl', j === 2 && st >= 1));
        show(h.r04, st >= 1);
        if (st === 1) { pulse(api, h.designs); pulse(api, h.r04); }
        if (st === 3) pulse(api, h.dRows[0]);
        show(h.rec, st >= 4);
        if (st === 4) pulse(api, h.rec);
      } else {
        RECORD5.forEach((r, i) => {
          const obs = i === 3;
          const txt = obs ? (st >= 3 ? r.value : st >= 2 ? 'needed: owners see the cue and act' : 'not yet observed') : r.value;
          cell(h.rRows[i].children[1], txt, obs ? (st >= 3 ? 'ok' : st >= 2 ? 'warn' : '') : 'ok');
          h.rRows[i].children[1].style.visibility = i === 1 && st < 1 ? 'hidden' : '';
          if (obs && !txt.startsWith('cohort') && st < 2) h.rRows[i].children[1].className = 'blank';
          h.rRows[i].classList.toggle('is-focus', obs && st === 2);
        });
        show(h.claim, st >= 1);
        h.claim.className = `w14-status w14-status--${st >= 4 ? 'ok' : 'warn'} rv rv--rise${st >= 1 ? ' is-shown' : ''}`;
        h.claim.children[0].textContent = st >= 4 ? '✓' : '!';
        h.claim.children[1].replaceChildren(...nb(`Claim: ${st >= 4 ? RFD.claims.widened : RFD.claims.narrowed}`));
        show(h.flag, st >= 5);
        if (st === 1 || st === 4) pulse(api, h.claim);
        if (st === 1) pulse(api, h.rRows[1]);
        if (st === 3) pulse(api, h.rRows[3]);
        if (st === 5) pulse(api, h.flag);
        if (st === 6) keys(api, [h.recCard, h.claim], true);
      }
    },
    print: [
      { title: 'The notification-failure outcome', condition: 'notice-fails', state: 4, showPrompt: true,
        note: `${qa(P5c)} ${NF.cause}. Design 1: ${NF.lost.join('; ')}. Design 2: ${NF.kept.join('; ')}. Design 2 keeps: ${RF.changed_condition.good_design}. ${NF.recovery}` },
      { title: 'One missing record item narrows the claim', condition: 'record', state: 6, principle: true,
        note: `${qa(P5d)} Record: ${RECORD5.map((r) => `${r.item}: ${r.value}`).join('; ')}. Without the observation the claim is “${RFD.claims.narrowed}”; with it, “${RFD.claims.widened}”. Flag ${RFD.flag.name}: owned by ${RFD.flag.owner}; ${RFD.flag.removal}.` },
    ],
  };

  // ================================================================== Scene 6: compare-defensible-options (Anchor)
  const P6a = predict('Which new requirement needs a separately deployed service?', [
    'R-06 itself, in any case', 'None, on one campus today', 'Any rule that touches Booking',
  ], 1);
  const P6b = predict('Beyond building it, what does option B keep costing?', [
    'Running, support and exit', 'Nothing once it is built', 'Only its hosting fees',
  ], 0);
  const P6c = predict('Campus operators need separate release schedules. Is B now best?', [
    'Yes: B now clearly wins', 'Revisit: new questions first', 'No: nothing has changed',
  ], 1);
  const DR2 = A['w06/architecture-decision'].record;
  const DR1 = A['w05/design-rationale'].record;

  const scene6 = {
    id: 'compare-defensible-options',
    role: 'anchor',
    heading: 'Two designs for the same closure',
    lead: 'Same requirements, same workload, same criteria. One campus, small team.',
    principle: 'A defensible choice explains its assumptions, trade-offs, evidence, and conditions for reconsideration.',
    principleShort: 'Say what you assumed and what would reopen it.',
    conditions: [
      {
        id: 'one-campus',
        baseline: true,
        label: 'One campus, one small team',
        short: 'One campus',
        states: [
          ask(P6a, 'Option A changes the app; option B deploys a closure service.'),
          reveal(P6a, '**None:** no R-06 promise needs its own deployment here.'),
          { caption: '**Change surface:** A edits three parts; B adds a service and contract.' },
          { caption: '**Boundary:** A stays one deployable; B adds a network hop.' },
          { caption: '**Authority:** A keeps one decision; B must order across services.' },
          { caption: '**Maintenance:** the same small team would own both services.' },
          { caption: '**Failures:** B adds an unreachable service; A keeps today’s, as in DR-002.' },
          { caption: '**No winner score:** A fits today’s assumptions; B is deferred.' },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const ct = table(['Criterion', COD.A.short, COD.B.short], [300, 430, 430], COD.rows.map((r) => [r.criterion, '', '']), 'Two options under the same criteria');
      h.rows = ct.trs;
      h.cmp = cue(api, card([title(`${COD.same_conditions} · fictional`), ct.t]), 'comparison');
      h.bTag = rv(el('div', { class: 'w14-tag w14-tag--ok', style: 'margin-top:6px' }, 'Not required by R-06'));
      h.sum = cue(api, el('div', { class: 'w14-grid', style: 'grid-template-columns:1fr 1fr;gap:12px;align-items:start' }, [
        el('div', { class: 'w14-note' }, nb(`A: ${COD.A.summary}`)), el('div', { class: 'w14-note w14-note--violet' }, [...nb(`B: ${COD.B.summary}`), h.bTag]),
      ]), 'options');
      h.st = cue(api, status('Decide what the closure needs'), 'status');
      h.choice = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, 'Choose A for now; record B as deferred, with its revisit trigger.')), 'choice');
      stage.append(el('div', { class: 'w14-stage' }, [
        region('w14-top', [h.cmp]),
        region('w14-bl', [h.sum, h.choice, el('div', { class: 'w14-foot' }, h.st)]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      COD.rows.forEach((r, i) => {
        const on = st >= i + 2;
        cell(h.rows[i].children[1], on ? r.A : '', on ? 'accent' : '');
        cell(h.rows[i].children[2], on ? r.B : '', on ? 'violet' : '');
        if (st === i + 2) pulse(api, h.rows[i]);
      });
      show(h.choice, st >= 7);
      show(h.bTag, st >= 1);
      if (st === 1) pop(api, h.bTag);
      h.sum.hidden = st >= 7;
      if (st === 7) pulse(api, h.choice);
      const S = [
        ['Decide what the closure needs', 'warn'],
        ['No R-06 promise needs its own service', 'ok'],
        ['Change surface compared', 'violet'],
        ['Operational boundary compared', 'violet'],
        ['Authority compared', 'violet'],
        ['Maintenance compared', 'violet'],
        ['Failure modes compared', 'violet'],
        ['A for now; B deferred', 'ok'],
      ][st];
      h.st.set(S[0], S[1]);
    },
    print: [
      { title: 'Both decision records under the same criteria', condition: 'one-campus', state: 7, showPrompt: true,
        note: `${qa(P6a)} ${COD.rows.map((r) => `${r.criterion}: A ${r.A}; B ${r.B}`).join('. ')}. ${COD.same_conditions}; no winner score. Option A fits the single-campus, small-team baseline (${CO.option_A.fit}); B stays a recorded, deferred option.` },
    ],
  };

  const scene6b = {
    id: 'compare-defensible-options-2',
    role: 'anchor',
    heading: 'Option B after the build, and under a new condition',
    lead: 'Option B’s costs after its first release, then one changed condition.',
    principle: scene6.principle,
    principleShort: scene6.principleShort,
    conditions: [
      {
        id: 'running',
        baseline: true,
        label: 'Costs after the first release',
        short: 'Running costs',
        states: [
          ask(P6b, 'Option B is built and released. What follows it?'),
          reveal(P6b, '**Running, support and exit** costs outlast the build.'),
          { caption: '**Support effort:** on call for two services, not one.' },
          { caption: '**Exit or migration:** retiring B means retiring a contract.' },
          { caption: '**Displaced work:** while B is built, the cue fix waits.' },
          { caption: '**Week 4** named these: support, exit cost and displaced work.' },
          { caption: '**Defer B** as a recorded decision, with a revisit trigger.' },
        ],
      },
      {
        id: 'campuses',
        label: 'Several campuses, separate releases',
        short: 'Campuses',
        states: [
          ask(P6c, 'One condition changes. Requirements and criteria stay the same.'),
          reveal(P6c, '**Revisit DR-002:** this is its recorded revisit trigger.'),
          { caption: '**New question:** which contract does each campus get?' },
          { caption: '**New question:** who owns each campus’s data?' },
          { caption: '**New question:** how are closure and booking ordered? (Week 6)' },
          { caption: `**Still open:** B is a candidate, not a verdict.` },
          PRINCIPLE('**Principle:** state the assumptions and what would reopen them.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const rt = table(['Cost', 'A', 'B'], [360, 400, 400], COD.running.map((r) => [r.cost, '', '']), 'Costs after the first release');
      h.rows = rt.trs;
      h.costs = cue(api, card([title('After the first release · fictional'), rt.t]), 'costs');
      h.w4 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb('Week 4: support, exit cost and displaced valuable work change the comparison.'))), 'week-4');
      h.defer = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`${COD.deferred.decision}: recorded in ${COD.deferred.record} with its revisit trigger.`))), 'deferral');
      h.runView = [region('w14-top', [h.costs]), region('w14-bl', [h.w4, h.defer])];
      // campuses
      h.cond = cue(api, card([title('Changed condition · fictional'), el('p', { class: 'w14-big' }, 'Each campus operator releases on its own schedule.')], 'is-focus'), 'changed-condition');
      h.dr = cue(api, rv(card([title('Recorded revisit triggers'), el('ul', { class: 'w14-list' }, [
        el('li', {}, [el('span', { class: 'w14-rule-id', style: 'width:120px;flex:0 0 120px' }, DR2.id), el('span', {}, nb(DR2.revisit_when[1]))]),
        el('li', {}, [el('span', { class: 'w14-rule-id', style: 'width:120px;flex:0 0 120px' }, DR1.id), el('span', {}, nb(DR1.revisit_when[0]))]),
      ])], 'is-ok')), 'revisit-triggers');
      h.qs = COD.new_questions.map((q, i) => cue(api, rv(el('li', {}, [mark('open'), el('span', {}, nb(q))])), `question-${i + 1}`));
      h.open = cue(api, rv(el('div', { class: 'w14-status w14-status--violet' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, 'i'), el('span', {}, nb(`Open. Owner: ${COD.open_owner}`))])), 'open-decision');
      h.qCard = cue(api, rv(card([title('New questions'), el('ul', { class: 'w14-list' }, h.qs)])), 'new-questions');
      h.cpView = [region('w14-tl', [h.cond, h.dr]), region('w14-tr', [h.qCard]), region('w14-bl', [h.open])];
      stage.append(el('div', { class: 'w14-stage' }, [...h.runView, ...h.cpView]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const run = v.conditionId === 'running';
      h.runView.forEach((n) => { n.hidden = !run; });
      h.cpView.forEach((n) => { n.hidden = run; });
      keys(api, [h.dr, h.open], false);
      if (run) {
        COD.running.forEach((r, i) => {
          const on = st >= i + 1;
          h.rows[i].style.visibility = on ? '' : 'hidden';
          cell(h.rows[i].children[1], on ? r.A : '', on ? 'accent' : '');
          cell(h.rows[i].children[2], on ? r.B : '', on ? 'violet' : '');
          if (st === i + 1) pulse(api, h.rows[i]);
        });
        show(h.w4, st >= 5);
        show(h.defer, st >= 6);
        if (st === 5) pulse(api, h.w4);
        if (st === 6) pulse(api, h.defer);
      } else {
        show(h.dr, st >= 1);
        show(h.qCard, st >= 2);
        h.qs.forEach((q, i) => { show(q, st >= i + 2); if (st === i + 2) pulse(api, q); });
        show(h.open, st >= 5);
        if (st === 1) pulse(api, h.dr);
        if (st === 5) pulse(api, h.open);
        if (st === 6) keys(api, [h.dr, h.open], true);
      }
    },
    print: [
      { title: 'Running costs, displaced work and the deferral', condition: 'running', state: 6, showPrompt: true,
        note: `${qa(P6b)} ${COD.running.map((r) => `${r.cost}: A ${r.A}; B ${r.B}`).join('. ')}. Week 4: ${COD.week4_answer} ${COD.deferred.decision}; revisit when ${lc(COD.deferred.trigger)} (${COD.deferred.record}).` },
      { title: 'The one changed condition, with its open questions', condition: 'campuses', state: 6, principle: true,
        note: `${qa(P6c)} Changed condition: ${CO.changed_condition.label}. ${DR2.id} records the trigger “${DR2.revisit_when[1]}”; ${DR1.id} records “${DR1.revisit_when[0]}”. New questions: ${COD.new_questions.join(' ')} Effect: ${CO.changed_condition.effect}. The decision stays open; owner: ${COD.open_owner}.` },
    ],
  };

  // ================================================================== Scene 7: course-principles (Bridge)
  const CARDS = CP.cards;
  const opt = (i) => CARDS[i].option;
  const P7 = [
    predict(`${ARI} and ${BO} both see Confirmed. Which principle did this teach?`, [opt(2), opt(5), opt(0)], 2),
    predict('Three readings of “fair”. Which principle did this teach?', [opt(1), opt(4), opt(3)], 0),
    predict('Text merged cleanly; behavior did not. Which principle?', [opt(5), opt(2), opt(4)], 1),
    predict('Five passing tests share the code’s reading. Which principle?', [opt(3), opt(5), opt(4)], 0),
    predict('Rollback left records and sent emails behind. Which principle?', [opt(0), opt(5), opt(4)], 2),
    predict('Broad access let a defect reach production. Which principle?', [opt(1), opt(5), opt(2)], 1),
  ];
  const P7g = predict('Relabel it a generic reservation service. What carries over?', [
    'Every rule, unchanged', 'Nothing; start afresh', 'The reasoning; rules re-asked',
  ], 2);
  const GEN = CP.generic;
  const cardRef = (c) => `Week ${c.week} · ${c.scene}`;

  function situationSetup(stage, api, idx, extraBuild) {
    const h = {};
    h.rows = idx.map((ci, k) => {
      const c = CARDS[ci];
      const princ = rv(el('p', { class: 'w14-body w14-ok', style: 'font-weight:650' }, nb(c.option)));
      const tag = rv(el('span', { class: 'w14-tag w14-tag--violet' }, `Week ${c.week}`));
      const name = el('span', { class: 'w14-title', style: 'margin:0' }, `Week ${c.week}`);
      const row = cue(api, rv(card([
        el('div', { class: 'w14-row', style: 'justify-content:space-between' }, [name, tag]),
        el('p', { class: 'w14-body' }, nb(c.situation)),
        princ,
      ])), `situation-${k + 1}`);
      row.princ = princ; row.tag = tag; row.name = name; row.c = c;
      return row;
    });
    h.full = cue(api, rv(card([el('div', { class: 'w14-title' }, ''), el('p', { class: 'w14-read' }, '')], 'is-violet')), 'source-principle');
    const extra = extraBuild ? extraBuild(h) : [];
    stage.append(el('div', { class: 'w14-stage' }, [region('w14-left', h.rows), region('w14-tr', [h.full]), ...extra]));
    return h;
  }
  function situationRender(h, idx, st, api) {
    idx.forEach((ci, k) => {
      const row = h.rows[k];
      const seen = st >= 2 * k;
      const named = st >= 2 * k + 1;
      show(row, seen);
      show(row.princ, named);
      show(row.tag, named);
      row.name.textContent = named ? row.c.name : `Week ${row.c.week}`;
      row.classList.toggle('is-focus', st === 2 * k);
      row.classList.toggle('is-ok', named);
      if (st === 2 * k && st > 0) pulse(api, row);
      if (st === 2 * k + 1) pop(api, row.princ);
    });
    const k = Math.min(idx.length - 1, Math.floor(Math.max(0, st - 1) / 2));
    const named = st >= 1;
    show(h.full, named);
    if (named) {
      const c = CARDS[idx[k]];
      h.full.firstChild.replaceChildren(...nb(`In ${cardRef(c)}${c.origin ? `, from ${c.origin}` : ''}`));
      h.full.lastChild.replaceChildren(...nb(c.principle));
    }
  }
  const sitStates = (idx, captions) => idx.flatMap((ci, k) => [ask(P7[ci], captions[2 * k]), reveal(P7[ci], captions[2 * k + 1])]);

  const scene7 = {
    id: 'course-principles',
    role: 'bridge',
    heading: 'Name the principle after recalling the situation',
    lead: 'Six situations from earlier weeks. Recall each, then name what it taught.',
    principle: 'Conceptual understanding transfers relationships and reasoning—not an unexamined copy of another system’s rules.',
    principleShort: 'Carry the reasoning; ask for the rules again.',
    conditions: [
      {
        id: 'weeks-1-2-7',
        baseline: true,
        label: 'Situations from Weeks 1, 2 and 7',
        short: 'Weeks 1, 2, 7',
        states: sitStates([0, 1, 2], [
          '**Week 1:** two green confirmations for one room and hour.',
          '**Week 1:** judge behavior against the intended outcome.',
          '**Week 2:** one sentence, read three ways by three stakeholders.',
          '**Week 2:** examples and stakeholder decisions settle ambiguity.',
          '**Week 7:** a clean merge that announces the wrong limit.',
          '**Week 7:** textual and semantic integration are different evidence.',
        ]),
      },
    ],
    setup(stage, api) { return situationSetup(stage, api, [0, 1, 2]); },
    render(h, v, api) { situationRender(h, [0, 1, 2], v.state, api); },
    print: [
      { title: 'Three principles beside their counterexamples', condition: 'weeks-1-2-7', state: 5, showPrompt: false, showCaption: false,
        note: [0, 1, 2].map((i) => `${qa(P7[i])} ${CARDS[i].name} (${cardRef(CARDS[i])}): ${CARDS[i].situation} Principle: ${CARDS[i].principle}`).join(' ') },
    ],
  };

  const scene7b = {
    id: 'course-principles-2',
    role: 'bridge',
    heading: 'Three more situations, then a new domain',
    lead: 'Recall three more situations; then relabel the service and compare.',
    principle: scene7.principle,
    principleShort: scene7.principleShort,
    conditions: [
      {
        id: 'weeks-10-13',
        baseline: true,
        label: 'Situations from Weeks 13 and 10',
        short: 'Weeks 10, 13',
        states: sitStates([3, 4, 5], [
          '**Week 13:** five generated tests pass on generated code.',
          '**Week 13, first seen in Week 8:** expected values need a basis.',
          '**Week 10:** going back to v1 after v2 wrote new records.',
          '**Week 10:** recovery covers state, compatibility and effects.',
          '**Week 13:** an assistant with broad, unattended access.',
          '**Week 13:** limit access to the task; enforce it from outside.',
        ]),
      },
      {
        id: 'generic',
        label: 'Generic reservation service',
        short: 'Generic',
        states: [
          ask(P7g, 'Same relationships; only the domain label changes.'),
          reveal(P7g, '**The reasoning carries over;** each policy is asked again.'),
          { caption: '**Ask again:** duration limits; 30 to 120 was a campus choice.' },
          { caption: '**Ask again:** who may cancel, and on whose behalf.' },
          { caption: '**Ask again:** what a closure does to existing reservations.' },
          { caption: '**Ask again:** even the interval convention is agreed, not copied.' },
          PRINCIPLE('**Principle:** carry the reasoning; ask for the rules again.'),
        ],
      },
    ],
    setup(stage, api) {
      return situationSetup(stage, api, [3, 4, 5], (h) => {
        h.relabel = cue(api, card([title('Relabeled · fictional'), el('p', { class: 'w14-big' }, nb(`${GEN.relabel}: rooms become resources.`))], 'is-focus'), 'relabel');
        h.tr = cue(api, rv(card([title('Carries over'), el('ul', { class: 'w14-list', style: 'gap:4px' }, GEN.transfers.map((t) => el('li', {}, [mark('ok'), el('span', {}, nb(t))])))], 'is-ok')), 'transfers');
        h.again = GEN.ask_again.map((t, i) => cue(api, rv(el('li', {}, [mark('warn'), el('span', {}, nb(t))])), `ask-again-${i + 1}`));
        h.againCard = cue(api, rv(card([title('Asked again'), el('ul', { class: 'w14-list', style: 'gap:6px' }, h.again)])), 'ask-again');
        h.gen = [region('w14-tl', [h.relabel, h.tr]), region('w14-tr', [h.againCard])];
        return h.gen;
      });
    },
    render(h, v, api) {
      const st = v.state;
      const gen = v.conditionId === 'generic';
      h.rows.forEach((r) => { r.parentNode.hidden = gen; });
      h.full.parentNode.hidden = gen;
      h.gen.forEach((n) => { n.hidden = !gen; });
      keys(api, [h.tr, h.againCard], false);
      if (!gen) { situationRender(h, [3, 4, 5], st, api); return; }
      show(h.tr, st >= 1);
      show(h.againCard, st >= 2);
      h.again.forEach((li, i) => { show(li, st >= i + 2); if (st === i + 2) pulse(api, li); });
      if (st === 1) pulse(api, h.tr);
      if (st === 6) keys(api, [h.tr, h.againCard], true);
    },
    print: [
      { title: 'Three more principles beside their counterexamples', condition: 'weeks-10-13', state: 5, showPrompt: false, showCaption: false,
        note: [3, 4, 5].map((i) => `${qa(P7[i])} ${CARDS[i].name} (${cardRef(CARDS[i])}${CARDS[i].origin ? `; origin ${CARDS[i].origin}` : ''}): ${CARDS[i].situation} Principle: ${CARDS[i].principle}`).join(' ') },
      { title: 'A generic reservation service: what transfers', condition: 'generic', state: 6, principle: true,
        note: `${qa(P7g)} Carries over: ${GEN.transfers.join('; ')}. Asked again: ${GEN.ask_again.join('; ')}.` },
    ],
  };

  // ================================================================== Scene 8: engineering-explanation (Bridge)
  const NAR = EE.narrative;
  const LAB = EE.lab;
  const P8a = predict(`${BO} asks why ${B002.id} is marked affected. What justifies it?`, [
    'Each decision cites evidence', 'The final diagram is complete', 'Every check passed once',
  ], 0);
  const P8b = predict('Drop the in-flight check. What happens to the claim?', [
    'It stays as it was', 'The design becomes wrong', 'It narrows: order unshown',
  ], 2);
  const P8c = predict('A lab reserves shared equipment. What must be asked again?', [
    'Nothing: the rules carry over', 'Each policy assumption', 'Only the screen wording',
  ], 1);

  const scene8 = {
    id: 'engineering-explanation',
    role: 'bridge',
    heading: `How would you justify the closure to ${BO}?`,
    lead: `One account of the closure, from ${BO}’s booking to what is still open.`,
    principle: 'Good engineering explanations connect decisions to evidence and remain honest about what has not been established.',
    principleShort: 'Claim what the evidence shows; name what is open.',
    conditions: [
      {
        id: 'account',
        baseline: true,
        label: 'The closure decision, explained',
        short: 'Account',
        states: [
          ask(P8a, `Explain to ${BO} why ${B002.id} is marked affected.`),
          reveal(P8a, `**Each decision cites evidence:** start from ${BO}’s need.`),
          { caption: '**Rule:** R-06 is a Week 14 addition; R-01 to R-05 still hold.' },
          { caption: '**Design:** Booking enforces closure and order; the UI explains.' },
          { caption: `**Checks:** six matrix checks and ${BO}’s keyboard journey.` },
          { caption: '**Release:** paused for the cue, then a small cohort first.' },
          { caption: '**Observation:** cohort owners saw the cue and acted.' },
          { caption: '**Open question:** several campuses, with a named owner.' },
          { caption: '**Claim:** R-06 holds in these checks, for one campus.' },
        ],
      },
      {
        id: 'check-removed',
        label: 'Remove the in-flight ordering check',
        short: 'Check removed',
        states: [
          ask(P8b, 'One check is removed; everything else stays the same.'),
          reveal(P8b, '**It narrows:** requests in flight are no longer shown.'),
          { caption: '**The design may still be right;** the evidence no longer shows it.' },
          { caption: '**A final diagram** records a decision under today’s assumptions.' },
          { caption: '**Restore the check** to earn the wider claim back.' },
        ],
      },
      {
        id: 'new-domain',
        label: 'Shared lab equipment, not rooms',
        short: 'New domain',
        states: [
          ask(P8c, 'Fictional: the same reasoning, applied to a lab’s equipment.'),
          reveal(P8c, '**Each policy assumption:** first, is 30 to 120 minutes right?'),
          { caption: '**Fairness** stays a stakeholder decision, as in Week 2.' },
          { caption: '**Identity:** who may reserve, and who acts for a lab?' },
          { caption: '**Harm:** what breaks if a device is double-booked?' },
          { caption: '**What transfers:** one authoritative decision, rule-based checks.' },
          { caption: `**Back to ${BO}:** ${B002.id} kept, marked affected, resolved with ${BO}.` },
          PRINCIPLE('**Principle:** claim what the evidence shows; name what is open.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const nt = table(null, [196, 416], NAR.map((n) => [n.part, '']), 'Decision narrative for the closure');
      h.nRows = nt.trs;
      h.nar = cue(api, card([title('Decision narrative · fictional'), nt.t]), 'narrative');
      h.boQ = cue(api, card([title(`${BO} asks`), el('p', { class: 'w14-read' }, nb(`“${EE.bo_question}”`))], 'is-focus'), 'bo-question');
      h.avail = cue(api, card([title('On hand'), el('ul', { class: 'w14-list', style: 'gap:2px' }, EE.artifacts.map((a) => el('li', {}, upper1(a))))]), 'artifacts');
      h.owner = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb(EE.open_owner))), 'owner');
      h.claim = cue(api, rv(el('div', { class: 'w14-status w14-status--ok' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, '')])), 'claim');
      h.diagram = cue(api, rv(el('div', { class: 'w14-note' }, 'A final diagram records today’s assumptions; reopen it when they change.')), 'diagram-note');
      h.acc = [region('w14-left', [h.nar]), region('w14-tr', [h.boQ, h.avail, h.owner, h.claim, h.diagram])];
      // new domain
      h.lab = cue(api, card([title('New domain · fictional'), el('p', { class: 'w14-big' }, nb(LAB.setting))], 'is-focus'), 'lab');
      h.trf = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`Transfers: ${LAB.transfers}`))), 'lab-transfers');
      h.ask = LAB.ask_again.map((a, i) => cue(api, rv(el('li', {}, [el('span', { class: 'w14-tag w14-tag--warn', style: 'margin-right:10px;margin-top:3px;min-width:118px' }, a.what), el('span', {}, nb(a.text))])), `lab-${i + 1}`));
      h.bo = cue(api, rv(card([title(`Back to ${BO}`), el('p', { class: 'w14-read' }, nb(EE.closing.replace(new RegExp(`^${BO}: `), '')))], 'is-ok')), 'back-to-bo');
      h.askCard = cue(api, rv(card([title('Asked again'), el('ul', { class: 'w14-list', style: 'gap:6px' }, h.ask)])), 'asked-again');
      h.nd = [region('w14-tl', [h.lab, h.trf]), region('w14-tr', [h.askCard]), region('w14-bl', [h.bo])];
      stage.append(el('div', { class: 'w14-stage' }, [...h.acc, ...h.nd]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const c = v.conditionId;
      const nd = c === 'new-domain';
      h.acc.forEach((n) => { n.hidden = nd; });
      h.nd.forEach((n) => { n.hidden = !nd; });
      keys(api, [h.lab, h.bo], false);
      if (c === 'account') {
        NAR.forEach((n, i) => {
          const on = st >= i + 1;
          h.nRows[i].style.visibility = on ? '' : 'hidden';
          cell(h.nRows[i].children[1], on ? n.text : '', on ? (i === 6 ? 'violet' : '') : '');
          if (st === i + 1) pulse(api, h.nRows[i]);
        });
        h.nar.hidden = st === 0;
        h.boQ.hidden = false; h.avail.hidden = st >= 1;
        show(h.owner, st >= 7);
        show(h.claim, st >= 8);
        h.claim.className = 'w14-status w14-status--ok rv rv--rise' + (st >= 8 ? ' is-shown' : '');
        h.claim.children[1].replaceChildren(...nb(EE.claim));
        h.diagram.hidden = true;
        if (st === 7) pulse(api, h.owner);
        if (st === 8) pulse(api, h.claim);
      } else if (c === 'check-removed') {
        NAR.forEach((n, i) => {
          h.nRows[i].style.visibility = '';
          const cut = i === 3 && st < 4;
          const txt = cut ? `${n.text}; minus ${lc(EE.removed_check)}` : n.text;
          cell(h.nRows[i].children[1], txt, cut ? 'bad' : i === 3 ? 'ok' : i === 6 ? 'violet' : '');
        });
        h.nar.hidden = false;
        h.boQ.hidden = true; h.avail.hidden = true;
        show(h.owner, false);
        show(h.claim, true);
        const warn = st >= 1 && st < 4;
        h.claim.className = `w14-status w14-status--${warn ? 'warn' : 'ok'} rv rv--rise is-shown`;
        h.claim.children[0].textContent = warn ? '!' : '✓';
        h.claim.children[1].replaceChildren(...nb(st >= 4 ? 'Restored check: the wider claim can return' : st >= 1 ? EE.narrowed_claim : `Claim before: ${EE.claim}`));
        h.diagram.hidden = false;
        show(h.diagram, st >= 3);
        h.nRows[3].classList.toggle('is-focus', st === 2);
        if (st === 1 || st === 4) pulse(api, h.claim);
        if (st === 3) pulse(api, h.diagram);
      } else {
        show(h.askCard, st >= 1);
        h.ask.forEach((li, i) => { show(li, st >= i + 1); if (st === i + 1) pulse(api, li); });
        show(h.trf, st >= 5);
        show(h.bo, st >= 6);
        if (st === 5) pulse(api, h.trf);
        if (st === 6) pulse(api, h.bo);
        if (st === 7) keys(api, [h.lab, h.bo], true);
      }
    },
    print: [
      { title: 'The complete decision narrative and its bounded claim', condition: 'account', state: 8, showPrompt: true,
        note: `${qa(P8a)} ${NAR.map((n) => `${n.part} (scene ${n.scene}): ${n.text}`).join('. ')}. ${EE.open_owner}. Claim: ${EE.claim}` },
      { title: 'One check removed: the claim narrows', condition: 'check-removed', state: 4, showPrompt: true,
        note: `${qa(P8b)} Without the ${lc(EE.removed_check)} check: “${EE.narrowed_claim}” A final diagram records a decision under current assumptions; restoring the check restores the wider claim.` },
      { title: 'Another reservation domain, and the affected owner again', condition: 'new-domain', state: 7, principle: true,
        note: `${qa(P8c)} ${LAB.setting}. Asked again: ${LAB.ask_again.map((a) => `${a.what}: ${a.text}${/[?.]$/.test(a.text) ? '' : '.'}`).join(' ')} Transfers: ${LAB.transfers}. ${EE.closing}.` },
    ],
  };

  const SCENES = [scene1, scene2, scene3, scene4, scene5, scene5b, scene6, scene6b, scene7, scene7b, scene8];
  const MAIN = [scene1, scene2, scene3, scene4, scene5, scene6, scene7, scene8];
  SCENES.forEach((sc) => sc.conditions.forEach((c) => c.states.forEach((st) => {
    if (st.caption) st.caption = protectIds(st.caption);
  })));
  SCENES.forEach(instantConditionChange);

  // ================================================================== Principles (two pages)
  const principlePage = (id, from, heading) => ({
    kind: 'page',
    id,
    heading,
    lead: 'Each principle sums up its scene. Open a card to revisit the demonstration.',
    printRole: 'Principles',
    build(body, api) {
      body.append(el('div', { class: 'w14-pgrid' }, MAIN.slice(from, from + 4).map((sc, k) => cue(api, el('a', Object.assign({ class: 'w14-pcard' }, goTo(api, sc.id), api.record ? { style: 'cursor:pointer' } : {}), [
        el('span', { class: 'pc-num' }, `Scene ${from + k + 1} · ${sc.role}`),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `principle-${from + k + 1}`))));
    },
    print(body) {
      body.append(el('div', { class: 'principle-grid', style: 'grid-template-columns:repeat(2,1fr)' }, MAIN.slice(from, from + 4).map((sc, k) => el('div', { class: 'principle-card' }, [
        el('span', { class: 'pc-num' }, String(from + k + 1)),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, `In short: ${sc.principleShort}`),
        el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`),
      ]))));
    },
  });
  const principles = principlePage('principles', 0, 'Eight principles from one change: scenes 1 to 4');
  const principles2 = principlePage('principles-2', 4, 'Eight principles from one change: scenes 5 to 8');

  // ================================================================== Misconception clinic
  const CLINIC = [
    { m: 'A final diagram means the design is finished forever.', d: 'It records a decision under current assumptions.', scenes: ['compare-defensible-options', 'engineering-explanation'] },
    { m: 'New requirements replace old guarantees automatically.', d: 'Identify which promises remain and explicitly resolve conflicts.', scenes: ['new-need-old-promises'] },
    { m: 'There is always one best architecture.', d: 'A justified choice depends on context, evidence, and trade-offs.', scenes: ['compare-defensible-options'] },
  ];
  const clinic = {
    kind: 'page',
    id: 'clinic',
    heading: 'Three misconceptions, diagnosed',
    lead: 'Decide what is wrong with each statement before opening its diagnosis.',
    printRole: 'Misconception clinic',
    build(body, api) {
      const items = CLINIC.map((c, i) => {
        const dx = el('div', { class: 'qa-a', id: `w14-clinic-${i + 1}`, hidden: '' }, [
          el('span', {}, c.d), ' ',
          ...c.scenes.flatMap((id) => [' ', el('span', { class: 'w14-tag w14-tag--accent', style: 'margin-left:4px' }, `scene ${SCENE_NO[id]}`)]),
        ]);
        const btn = cue(api, el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': dx.id }, [
          el('span', {}, `${i + 1}. “${c.m}”`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+'),
        ]), `misconception-${i + 1}`);
        btn.addEventListener('click', () => {
          const open = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', open ? 'false' : 'true');
          dx.hidden = open;
          if (!open) pulse(api, dx);
        });
        return { btn, dx, li: el('li', { class: 'qa-item' }, [btn, dx]) };
      });
      body.append(el('div', { class: 'w14-page' }, el('ol', { class: 'w14-qalist' }, items.map((it) => it.li))));
      body.reset = () => items.forEach((o) => { o.btn.setAttribute('aria-expanded', 'false'); o.dx.hidden = true; });
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('ol', { class: 'print-qa', style: 'grid-template-columns:1fr' }, CLINIC.map((c, i) => el('li', {}, [
        el('span', { class: 'q' }, `${i + 1}. “${c.m}”`),
        el('span', { class: 'a' }, `${c.d} (scene${c.scenes.length > 1 ? 's' : ''} ${c.scenes.map((id) => SCENE_NO[id]).join(' and ')})`),
      ]))));
    },
  };

  // ================================================================== Checks (Section 8 with answers), two pages
  const CHECKS = [
    { q: 'Why retain the existing affected booking rather than silently deleting it?', a: 'Its owner already relied on the promise; explicit affected status, history, and an authorized resolution preserve information needed to address the consequence.' },
    { q: 'Where must closure and booking ordering be enforced?', a: 'At the authoritative decision boundary with a mechanism that preserves the stated concurrent behavior.' },
    { q: 'What is missing when function checks pass but users cannot perceive an affected booking?', a: 'Evidence that the complete user-facing requirement, including accessible status information, has been satisfied.' },
    { q: 'What should happen to the final engineering claim when an assumption changes?', a: 'Reconsider the affected decision and narrow or revise the claim until appropriate evidence is available.' },
    { q: 'Does a sponsor’s approval resolve the known absence of accessible affected-booking information?', a: 'No. The user consequence remains. Explain who is affected, offer a safer alternative and escalate the unresolved decision rather than treating approval as a repair.' },
    { q: TRANSFER.question, a: TRANSFER.answer },
  ];
  const checksPage = (id, from, heading, lead) => ({
    kind: 'page',
    id,
    heading,
    lead,
    printRole: 'Checks with answers',
    build(body, api) {
      const items = CHECKS.slice(from, from + 3).map((item, k) => {
        const i = from + k;
        const answerNode = el('p', { class: 'qa-a', id: `w14-answer-${i + 1}`, hidden: '' }, nb(item.a));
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
      body.append(el('div', { class: 'w14-page' }, el('ol', { class: 'w14-qalist' }, items.map((it) => it.li))));
      body.reset = () => items.forEach((o) => { o.button.setAttribute('aria-expanded', 'false'); o.answerNode.hidden = true; });
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('ol', { class: 'print-qa', style: 'grid-template-columns:1fr' }, CHECKS.slice(from, from + 3).map((item, k) => el('li', {}, [
        el('span', { class: 'q' }, `${from + k + 1}. ${item.q}`),
        el('span', { class: 'a' }, item.a),
      ]))));
    },
  });
  const checks = checksPage('checks', 0, 'Six checks: decide before opening each answer', 'Questions 1 to 3 follow the closure from the request to its checks.');
  const checks2 = checksPage('checks-2', 3, 'Six checks, continued', 'Questions 4 and 5 test the claim and the release; question 6 transfers the reasoning.');

  // ================================================================== Handoff and In practice
  const PATTERN = [
    ['Identify the promise', `${B002.id}, confirmed for ${BO}`, 'new-need-old-promises'],
    ['Make assumptions visible', 'One campus, one small team', 'compare-defensible-options'],
    ['Choose a representation', 'One model per question', 'trace-the-change'],
    ['Inspect a mechanism', 'One point decides every path', 'locate-authority'],
    ['Challenge it with a changed condition', 'A notice that fails', 'release-with-a-fault'],
    ['Justify the conclusion with evidence', 'A claim inside its checks', 'engineering-explanation'],
  ];
  const PRACTICE = 'In practice (dated examples, 2026): an issue in GitHub Issues or Jira, a reviewed pull request, CI gates in GitHub Actions, a feature flag for exposure, and OpenTelemetry signals after release. Examples, not a ranking.';
  const CLOSING_ANSWER = `Yes: when each decision cites its evidence, the claim stays inside it, and ${BO}’s promise is kept in view.`;
  const handoff = {
    kind: 'page',
    id: 'handoff',
    heading: 'The course closes with one reusable reasoning pattern',
    lead: 'Six moves carried the closure; the same six carry the next change.',
    printRole: 'Handoff and tools',
    build(body, api) {
      const steps = PATTERN.map(([k, ex, id], i) => {
        const more = rv(el('span', { class: 'w14-body w14-accent' }, nb(`${ex} (scene ${SCENE_NO[id]})`)));
        const btn = cue(api, el('button', { type: 'button', class: 'w14-card w14-btn', 'aria-expanded': 'false' }, [
          el('span', { class: 'w14-big' }, `${i + 1}. ${k}`), more,
        ]), `move-${i + 1}`);
        btn.addEventListener('click', () => {
          const open = btn.getAttribute('aria-expanded') === 'true';
          btn.setAttribute('aria-expanded', open ? 'false' : 'true');
          show(more, !open); btn.classList.toggle('is-focus', !open);
          if (!open) pulse(api, more);
        });
        btn.reset = () => { btn.setAttribute('aria-expanded', 'false'); show(more, false); btn.classList.remove('is-focus'); };
        return btn;
      });
      body.append(el('div', { class: 'w14-page' }, [
        el('div', { class: 'w14-grid', style: 'grid-template-columns:1fr 1fr;gap:12px 14px;align-items:start' }, steps),
        cue(api, card([title('In practice'), el('p', { class: 'w14-body' }, nb(PRACTICE.replace(/^In practice \(dated examples, 2026\): /, 'Dated examples, 2026: ')))]), 'in-practice'),
        cue(api, card([title('The question for this lecture, answered'), el('p', { class: 'w14-body' }, nb(CLOSING_ANSWER))], 'is-ok'), 'closing-answer'),
      ]));
      protectTree(body);
      body.reset = () => steps.forEach((b) => b.reset());
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('h3', {}, 'The reasoning pattern'), el('ol', {}, PATTERN.map(([k, ex, id]) => el('li', {}, `${k}. In this lecture: ${ex} (scene ${SCENE_NO[id]}, ${FILE}#/${id}).`))),
        el('h3', {}, 'In practice'), el('p', {}, PRACTICE),
        el('h3', {}, 'The question for this lecture'), el('p', { class: 'handoff', style: 'font-size:18px' }, WEEK_Q), el('p', {}, CLOSING_ANSWER));
    },
  };

  // ================================================================== Sources and terms
  const TERMS = [
    ['Affected booking', 'A confirmed booking that a closure now covers; kept, marked and resolved, never silently cancelled.'],
    ['Closure (R-06)', 'A Week 14 addition: an effective closure rejects new overlapping confirmations for its room and interval.'],
    ['Half-open interval', '[start,end): the start is included and the end is not, so adjacent intervals do not overlap.'],
    ['Authoritative decision point', 'The one place that decides a shared promise for every request path.'],
    ['Interleaving', 'The order in which concurrent events reach the decision point, written with logical times.'],
    ['Keyboard user journey', 'A check that completes a task by keyboard and listens for its status messages.'],
    ['Release record', 'The artifact, its checks, compatibility, exposure, recovery and observations for one release.'],
    ['Revisit trigger', 'A condition recorded with a decision that reopens it when it becomes true.'],
    ['Displaced work', 'Valuable work that waits because a chosen option takes the time.'],
    ['Bounded claim', 'A conclusion no wider than the evidence that supports it.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK Guide V4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering', 'The lifecycle frame for the whole lecture'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/', 'The course outcomes this lecture connects'],
    ['S25', 'W3C · Web Content Accessibility Guidelines (WCAG) 2.2', 'https://www.w3.org/TR/WCAG22/', 'Scene 4: keyboard use and status messages'],
    ['S58', 'ACM · Code of Ethics and Professional Conduct', 'https://www.acm.org/binaries/content/assets/about/acm-code-of-ethics-booklet.pdf', 'Scene 5: avoid harm under release pressure'],
  ];
  const CURRENCY = 'Checked 21 December 2026. The closure scenario, its records and its people are original course examples; no live service behavior is implied.';
  const sources = {
    kind: 'page',
    id: 'sources',
    heading: 'Primary sources for Week 14',
    lead: 'Four references behind the scenes. Full addresses are in the reading copy.',
    printRole: 'Terms and sources',
    build(body, api) {
      body.append(el('div', { class: 'w14-page' }, [
        cue(api, card([el('ul', { class: 'w14-sources' }, SOURCES.map(([key, name, , use]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [el('span', {}, name), el('br'), el('span', { class: 'w14-soft' }, use)])])))]), 'sources'),
        cue(api, el('div', { class: 'w14-note' }, CURRENCY), 'currency'),
      ]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Primary sources'),
          el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url, use]) => el('li', {}, [
            el('span', { class: 'key' }, key),
            el('span', {}, [name, '. ', use, '. ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)]),
          ]))),
          el('p', { style: 'font-size:12px;margin-top:8px' }, CURRENCY),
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
    week: 14,
    file: FILE,
    title: 'Connecting the lifecycle through one engineering decision',
    question: WEEK_Q,
    coverLead: `Reading notes for Lecture 14: one closure of ${CLOSURE.room}, followed from the staff request to its release, then back to the person who already held a booking.`,
    coverNote: 'Campus Rooms and every request, record and person in it are fictional. R-06 is a Week 14 addition, not retroactive; tool names are dated examples.',
    pages: [
      opening,
      recall,
      outcomes,
      { kind: 'scene', scene: scene1 },
      { kind: 'scene', scene: scene2 },
      { kind: 'scene', scene: scene3 },
      { kind: 'scene', scene: scene4 },
      { kind: 'scene', scene: scene5 },
      { kind: 'scene', scene: scene5b },
      { kind: 'scene', scene: scene6 },
      { kind: 'scene', scene: scene6b },
      { kind: 'scene', scene: scene7 },
      { kind: 'scene', scene: scene7b },
      { kind: 'scene', scene: scene8 },
      principles,
      principles2,
      clinic,
      checks,
      checks2,
      handoff,
      sources,
    ],
  });

  document.querySelectorAll('.page-title, .page-lead').forEach(protectTree);

  // continuation pages keep the scene id of the scene they continue (docs/scene-contract.md)
  document.querySelectorAll('section[data-page][data-scene-id]').forEach((sec) => {
    const id = sec.getAttribute('data-page-id');
    if (/-2$/.test(id)) sec.setAttribute('data-scene-id', id.replace(/-2$/, ''));
  });
})();
