/* Week 10 · Automated delivery and evidence-based release.
   The frozen shared shell owns navigation, state, recording mode and print.
   Each motion follows an operated step and leaves a readable, deterministic state. */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  const { el, s, text, arrow } = window.VC;
  const A = F.anchors, C = F.case;
  const G = A['w10/change-through-gates'], LN = A['w10/continuous-does-not-mean-uncontrolled'], AC = A['w10/artifact-and-configuration'];
  const EX = A['w10/deployment-and-exposure'], RC = A['w10/recover-after-release'], DM = A['w10/delivery-measures'];
  const FB = A['w10/feedback-after-release'], RR = A['w10/release-rationale'], DL = F.delivery;
  const IP9 = A['w09/identity-is-not-permission'];
  const FILE = 'week-10.html', WEEK_Q = 'What evidence should travel with a change before it reaches users?';
  const TRANSFER = F.transfer_checks.w10, BK = C.booking;
  const ARI = C.users[0], BO = C.users[1];
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const title = (str) => el('div', { class: 'w10-title' }, str);
  const card = (children, cls = '') => el('div', { class: `card w10-card ${cls}` }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((t) => el('li', {}, t)));
  const thead = (cols) => el('thead', {}, el('tr', {}, cols.map((t) => el('th', {}, t))));
  const mark = (kind) => el('span', { class: `w10-mark is-${kind}`, 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'part' ? '~' : '–');
  const fmtInt = (n) => Number(n).toLocaleString('en-US');
  const fmtPct = (x) => { const p = x * 100; return `${Math.abs(p - Math.round(p)) < 1e-9 ? Math.round(p) : p.toFixed(1)}%`; };
  // Case helpers never touch identifiers (A-101, CH-02, AUTHZ_MODE, B-001, U-02, D03, r7, L1, quick_rebook, v2.1).
  const isId = (word) => /[0-9_]/.test(word) || /^[A-Z]{2,}/.test(word) || /^[A-Z]-/.test(word);
  const cap = (str) => { const w = String(str).split(/\s/)[0]; return isId(w) ? String(str) : String(str).charAt(0).toUpperCase() + String(str).slice(1); };
  function wrapLines(str, max) {
    const out = [];
    String(str).split(' ').forEach((w) => { if (out.length && (out[out.length - 1] + ' ' + w).length <= max) out[out.length - 1] += ` ${w}`; else out.push(w); });
    return out;
  }
  // Identifiers (A-101, CH-02, U-02, B-001, R-02, AUTHZ_MODE) never break at their hyphen: stage text wraps them in a
  // no-wrap span; captions mark them as inline code, which the caption renderer keeps on one line.
  const ID_SRC = '[A-Z]{1,2}-\\d{2,3}[a-z]?|[A-Z]+_[A-Z_]+';
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) => (i % 2 ? el('span', { class: 'w10-nw' }, part) : document.createTextNode(part)));
  function protectIds(caption) {
    return caption.split(/(\*\*[^*]+\*\*)/).map((part) => {
      if (!part.startsWith('**')) return part.replace(new RegExp(`(${ID_SRC})`, 'g'), '`$1`');
      const pieces = part.slice(2, -2).split(new RegExp(`(${ID_SRC})`));
      return pieces.length === 1 ? part : pieces.map((seg, i) => (i % 2 ? `\`${seg}\`` : seg ? `**${seg}**` : '')).join('');
    }).join('');
  }
  function status(str, kind = 'warn') {
    const node = el('div', { class: `w10-status w10-status--${kind}`, role: 'status' }, [el('span', { class: 'w10-symbol', 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'violet' ? 'i' : '?'), el('span', {}, nb(str))]);
    // Only the kind changes: reveal classes (rv, is-shown) stay on the node.
    node.set = (txt, k) => { ['ok', 'bad', 'warn', 'violet'].forEach((x) => node.classList.toggle(`w10-status--${x}`, x === k)); node.children[0].textContent = k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'violet' ? 'i' : '?'; node.children[1].replaceChildren(...nb(txt)); };
    return node;
  }
  const KW = new Set(['def', 'return', 'if', 'and', 'or', 'not', 'is', 'True', 'False', 'None', 'in', 'for', 'else']);
  function colored(src) {
    const hash = src.indexOf('#');
    const [head, tail] = hash >= 0 ? [src.slice(0, hash), src.slice(hash)] : [src, ''];
    const nodes = head.split(/("[^"]*"|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b|\s+|[^\sA-Za-z0-9_"]+)/).filter(Boolean).map((t) =>
      (t.startsWith('"') ? el('span', { class: 'str' }, t) : /^\d+$/.test(t) ? el('span', { class: 'num' }, t) : KW.has(t) ? el('span', { class: 'kw' }, t) : document.createTextNode(t)));
    if (tail) nodes.push(el('span', { class: 'cm' }, tail));
    return nodes;
  }
  function code(api, src, name, small = false) {
    const root = el('div', { class: `w10-code${small ? ' w10-code--small' : ''}`, role: 'group', 'aria-label': name });
    root.setCode = (source) => {
      if (root.source === source) return;
      root.source = source;
      root.replaceChildren(...source.replace(/\n$/, '').split('\n').map((ln, i) => cue(api, el('div', { class: 'w10-line' }, [el('span', { class: 'w10-ln', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'w10-src' }, ln ? colored(ln) : ' ')]), `${name}-line-${i + 1}`)));
    };
    root.setCode(src);
    root.lines = (focusL = [], ran = [], bad = []) => [...root.children].forEach((row, i) => {
      row.classList.toggle('is-focus', focusL.includes(i + 1)); row.classList.toggle('is-ran', ran.includes(i + 1)); row.classList.toggle('is-bad', bad.includes(i + 1));
    });
    return root;
  }
  const GREEN = '111,220,154', RED = '255,139,123', VIOLET = '199,166,255', AMBER = '255,209,102';
  function glow(api, node, color = AMBER) {
    if (api.motion) api.animate(node, [{ filter: `drop-shadow(0 0 0 rgba(${color},0))` }, { filter: `drop-shadow(0 0 16px rgba(${color},.8))` }, { filter: `drop-shadow(0 0 0 rgba(${color},0))` }], { duration: 900, easing: 'ease-out' });
  }
  function changePulse(api, node, delay = 0) {
    if (api.motion) api.animate(node, [{ opacity: 0.3, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 460, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }
  // Move an SVG group between two positions; the final position is already applied, so a cancelled motion loses nothing.
  function slide(api, g, from, to, duration = 820) {
    g.setAttribute('transform', `translate(${to[0]} ${to[1]})`);
    if (api.motion && from && (from[0] !== to[0] || from[1] !== to[1])) {
      api.animate(g, [{ transform: `translate(${from[0]}px,${from[1]}px)` }, { transform: `translate(${to[0]}px,${to[1]}px)` }], { duration, easing: 'cubic-bezier(.2,.7,.2,1)' });
    }
  }
  // A condition change opens the new condition directly at its first state: every motion the switch starts is
  // settled before the next frame, so the new condition's results (a prediction's answer) never show in passing.
  function instantConditionChange(scene) {
    const { setup, render } = scene, last = new WeakMap();
    scene.setup = (stage, api) => { const h = setup(stage, api) || {}; last.set(h, { stage, condition: null }); return h; };
    scene.render = (h, v, api) => {
      const seen = last.get(h), changed = seen.condition !== null && seen.condition !== v.conditionId;
      seen.condition = v.conditionId;
      render(h, v, api);
      if (changed) seen.stage.getAnimations({ subtree: true }).forEach((anim) => anim.cancel());
    };
  }
  const pillW = (label) => label.length * 9.3 + 28;
  // An SVG pill with its own class (tokens, chips); x is its centre unless anchor says otherwise.
  function pill(x, y, label, cls, anchor = 'middle', h = 30) {
    const w = pillW(label);
    const bx = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const r = s('rect', { x: bx, y: y - h / 2, width: w, height: h, rx: 8 }), t = text(bx + w / 2, y + 5.5, label);
    const g = s('g', { class: cls }, [r, t]);
    g.setLabel = (str) => { const nw = pillW(str); t.textContent = str; r.setAttribute('width', nw); const nx = anchor === 'start' ? x : anchor === 'end' ? x - nw : x - nw / 2; r.setAttribute('x', nx); t.setAttribute('x', nx + nw / 2); };
    return g;
  }
  function svgMark(x, y) {
    const t = text(x, y + 6.5, '');
    const g = s('g', { class: 'w10-mark-svg' }, [s('circle', { cx: x, cy: y, r: 14 }), t]);
    g.set = (k) => { ['ok', 'bad', 'skip'].forEach((c) => g.classList.toggle(`is-${c}`, c === k)); t.textContent = k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'skip' ? '–' : ''; g.style.opacity = k ? '1' : '0'; };
    g.set(null);
    return g;
  }
  const ruleBar = (api, name, id, txt, cls = '') => cue(api, el('div', { class: `w10-rule ${cls}` }, [el('span', { class: 'w10-rule-id' }, id), el('span', {}, txt)]), name);
  const SCENE_NO = { 'change-through-gates': 1, 'continuous-does-not-mean-uncontrolled': 2, 'artifact-and-configuration': 3, 'deployment-and-exposure': 4, 'recover-after-release': 5, 'delivery-measures': 6, 'feedback-after-release': 7, 'release-rationale': 8 };

  // ------------------------------------------------------------------ shared values
  const GATES = G.gates, CH1 = G.changes[0], CH2 = G.changes[1], PV = G.placement_variant;
  const REV1 = G.revisions[CH1.id][0], REV2 = G.revisions[CH1.id][1];
  const gsnip = (name) => G.snippets.find((x) => x.name === name);
  const DUR1 = gsnip(REV1.code_snippet), DUR2 = gsnip(REV2.code_snippet), CANCEL2 = gsnip('R-03 check as changed by CH-02');
  const R03 = IP9.snippets[0];
  const exprOf = (snip) => snip.code.split('return ')[1].trim();
  const resKind = (r) => (/^(pass|recorded|ready)/.test(r) ? 'ok' : r === 'not reached' ? 'skip' : 'bad');
  const resShort = (r) => r.split(':')[0];
  const resDetail = (r) => (r.includes(': ') ? r.slice(r.indexOf(': ') + 2) : r);
  const gateLines = (g) => g.split(' ').map((w, i) => (i === 0 ? cap(w) : w));
  const CASE_NAMES = { 'own-future': 'Owner, before start', 'other-user': 'Another user', 'already-started': 'Owner, at start', unauthenticated: 'Not signed in', 'already-cancelled': 'Already cancelled' };
  const A1 = AC.chain[0].artifact, A3 = AC.chain[1].artifact, CFG = AC.configuration, DIG = AC.digests;

  // ------------------------------------------------------------------ Opening
  const OP = G.opening;
  const opening = {
    kind: 'page', id: 'opening', heading: `Every check passed. Is ${OP.change} ready for users?`,
    lead: `${OP.change} is an ${CH1.description} for R-02. The pipeline has finished, and the badge is green.`,
    printRole: 'Opening situation',
    build(body, api) {
      const badge = cue(api, el('div', { class: 'w10-badge' }, [el('span', { class: 'w10-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, OP.badge)]), 'badge');
      const request = cue(api, card([title(OP.request), el('p', { class: 'w10-body', style: 'margin-bottom:12px' }, [el('b', { class: 'w10-mono' }, CH1.id), ` · ${CH1.description}`]), badge]), 'release-request');
      const openBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w10-action' }, 'Open the badge'), 'open-badge');
      const askBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w10-action', disabled: true }, 'What reaches users?'), 'ask-users');
      const rows = GATES.map((g, i) => {
        const r = CH1.results[g];
        return cue(api, rv(el('div', { class: 'w10-check is-ok', style: 'font-size:20.5px;min-height:52px' }, [mark('ok'), el('span', {}, cap(g)), el('span', { class: 'k', style: 'font-size:16px' }, r === 'recorded' ? `recorded ${REV2.artifact}` : r)])), `gate-${i + 1}`);
      });
      const answers = cue(api, rv(el('div', { class: 'w10-note w10-note--ok' }, OP.badge_answers)), 'badge-answers');
      const opens = OP.open_questions.map((q, i) => cue(api, rv(el('div', { class: 'w10-open', style: 'font-size:21px;padding:12px 16px' }, [el('span', {}, q.question), el('span', { class: 'w10-tag w10-tag--warn' }, `scene ${SCENE_NO[q.scene]}`)])), `open-question-${i + 1}`));
      const question = card([title('Decide before the reveal'), el('p', { class: 'w10-big' }, `Every check passed. What do you still need to know before ${OP.change} reaches users?`)]);
      body.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:540px 480px 500px;gap:28px;height:100%' }, [
        el('div', { class: 'w10-stack' }, [request, el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;margin-top:6px' }, [openBtn, askBtn])]),
        el('div', { class: 'w10-stack', style: 'gap:9px' }, [title('Behind the badge'), ...rows, answers]),
        el('div', { class: 'w10-stack', style: 'gap:10px' }, [question, ...opens]),
      ]));
      const render = (st) => {
        body.dataset.state = String(st);
        rows.forEach((r) => show(r, st >= 1)); show(answers, st >= 2); opens.forEach((o) => show(o, st >= 2));
        openBtn.disabled = st >= 1; askBtn.disabled = st !== 1;
        if (st === 1) rows.forEach((r, i) => changePulse(api, r, i * 110));
        if (st === 2) opens.forEach((o, i) => changePulse(api, o, i * 160));
      };
      openBtn.addEventListener('click', () => render(1)); askBtn.addEventListener('click', () => render(2));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('p', {}, `Every gate shows its result: ${GATES.map((g) => `${g} ${CH1.results[g]}`).join(', ')}. The badge reads “${OP.badge}”.`),
        el('p', { style: 'margin:10px 0' }, `Prediction: every check passed, so what do you still need to know before ${CH1.id} reaches users? ${OP.badge_answers}`),
        el('h3', {}, 'Three questions stay open'), list(OP.open_questions.map((q) => `${q.question} (scene ${SCENE_NO[q.scene]})`)),
        el('div', { class: 'print-note' }, 'The rest of this lecture follows the evidence that travels with a change before it reaches users.'));
    },
  };

  const OUTCOMES = [   // plan Section 2
    'Explain continuous integration, continuous delivery, and continuous deployment without tying them to a vendor.',
    'Identify which evidence a release gate provides and its limitations.',
    'Explain why the tested artifact and production artifact must be related unambiguously.',
    'Compare deployment, user exposure, rollback, and forward recovery.',
    'Interpret a small balanced set of delivery measures with explicit denominators.',
  ];
  const RULES = [['R-02', `A booking lasts ${C.duration_minutes.min} through ${C.duration_minutes.max} minutes, both included.`], ['R-03', IP9.rule_text]];
  const RECALL = ['The permission decision for each action, with its matrix of cases.', 'Questions about where each value comes from.', 'The release inventory, its provenance and its signature.'];
  const outcomes = {
    kind: 'page', id: 'outcomes', heading: 'The rules are protected. How does a change reach users?',
    lead: 'Week 9 protected the rules against untrusted requests and dependencies. Now follow a change, and its evidence, all the way to users.', printRole: 'Recall and outcomes',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, t)]), `outcome-${i + 1}`));
      const people = el('div', { class: 'w10-grid w10-two', style: 'gap:10px' }, [ARI, BO].map((u) => cue(api, el('div', { class: 'w10-check' }, [el('span', { class: 'w10-mark is-ok', 'aria-hidden': 'true' }, u.name[0]), el('span', {}, u.name), el('span', { class: 'k' }, u.id)]), `user-${u.id}`)));
      const booking = cue(api, el('div', { class: 'w10-note w10-note--violet', style: 'font-size:18px' }, [el('b', { class: 'w10-mono' }, BK.id), ` · ${BK.room_id} · ${BK.start} to ${BK.end} · owner ${BK.owner_id} (${ARI.name}) · ${BK.state}`]), 'booking');
      body.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:660px 520px 380px;gap:24px;height:100%' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w10-stack' }, [
          cue(api, card([title('The people, the booking, the rules'), people, el('div', { style: 'height:10px' }), booking, el('div', { style: 'height:8px' }), ...RULES.map(([k, v], i) => cue(api, el('p', { class: 'w10-small', style: 'margin-bottom:6px' }, [el('b', { class: 'w10-mono', style: 'color:var(--accent-strong)' }, `${k}  `), v]), `rule-${i + 1}`))]), 'case'),
          cue(api, card([title('Carried from Week 9'), list(RECALL, { class: 'w10-small', style: 'display:flex;flex-direction:column;gap:6px' })]), 'recall'),
        ]),
        el('div', { class: 'w10-stack' }, [
          card([title('The question for this lecture'), el('p', { class: 'w10-big' }, WEEK_Q)]),
          cue(api, el('div', { class: 'w10-note' }, 'Every change, artifact, setting and delivery record here is simulated. No real delivery platform or team is involved.'), 'fictional'),
        ]),
      ]));
    },
    print(body) { body.append(el('h3', {}, 'What you will be able to explain'), list(OUTCOMES), el('h3', {}, 'The case'), el('p', {}, `${ARI.name} (${ARI.id}) and ${BO.name} (${BO.id}). ${BK.id}: ${BK.room_id}, ${BK.start} to ${BK.end}, owner ${BK.owner_id}, ${BK.state}.`), el('h3', {}, 'The rules in play'), list(RULES.map(([k, v]) => `${k}: ${v}`)), el('h3', {}, 'Carried from Week 9'), list(RECALL)); },
  };

  // ------------------------------------------------------------------ 1. A change through the gates
  const GC = {
    boundary: { order: GATES, cur: (st) => (st >= 4 ? CH1.results : REV1.results), colA: () => REV1.results, colB: CH1.results, bFrom: 4, shown: [0, 2, 3, 7, 7, 7], at: [0, 1, 2, 3, 6, 6], heads: [REV1.revision, REV2.revision] },
    regression: { order: GATES, cur: () => CH2.results, colA: () => CH2.results, colB: CH1.results, bFrom: 4, shown: [0, 3, 4, 7, 7], at: [0, 2, 3, 4, 4], heads: [CH2.id, `${CH1.id}, ${REV2.revision}`] },
    placement: { order: PV.order, cur: () => PV.results, colA: () => PV.results, colB: null, bFrom: 99, shown: [0, 6, 7, 7], at: [0, 5, 6, 6], heads: [`${CH2.id}, nightly variant`, ''] },
  };
  const SX = (i) => 8 + i * 183, GY = 50, GW = 150, GH = 80;
  const resText = (r, art) => (r === 'recorded' ? `recorded ${art}` : r === 'not released' ? `not released` : resShort(r));
  const gatesScene = {
    id: 'change-through-gates', role: 'anchor', heading: 'Which gate stops a wrong change?',
    lead: 'Follow one change through seven gates, and keep every result attached to the change it checked.',
    principle: 'Automation should preserve the connection between a claim, a check, its result, and the change being released.',
    principleShort: 'Keep each result tied to its check and to the released change.',
    conditions: [
      { id: 'boundary', baseline: true, label: `${CH1.id}: the R-02 boundary fix, first written as ${exprOf(DUR1)}`, short: CH1.id, states: [
        { caption: `${CH1.id} corrects the R-02 boundary. Its first revision enters the gates.`, prompt: { question: `${cap(REV1.revision)} says minutes < 120. Which gate stops it?`, options: ['Static checks: a linter flags it', 'Focused checks: case 120 fails', 'The release decision: a reviewer'] } },
        { caption: '**Integration** and **build** pass: the change merges into the shared main line and packages from locked inputs.' },
        { caption: `**Static checks** pass. Their scope is ${G.static_scope_short}: unused code, type mismatches, known insecure patterns. Nobody gave them R-02.` },
        { caption: `**Focused checks fail:** ${resDetail(REV1.results['focused checks'])}. The change stops here; no later gate runs.` },
        { caption: `**${cap(REV2.revision)}** writes ${exprOf(DUR2)}. The same gates run again: every check passes, and **${REV2.artifact}** is recorded for release.` },
        { caption: `Each result stays attached: the claim R-02, six duration cases, their pass, and ${REV2.artifact}. Next, ${CH2.id} brings ${CH2.artifact} through the same gates.`, principle: true },
      ] },
      { id: 'regression', label: `${CH2.id}, proposed by ${CH2.proposed_by}: ${CH2.description}`, short: CH2.id, states: [
        { caption: `${CH2.id} keeps the fix and also changes the cancel check. ${cap(CH2.proposed_by)} proposed it.`, prompt: { question: `${CH2.id} lets ${BO.id} cancel ${BK.id}. Which gate stops it?`, options: ['Focused checks, as before', 'Static checks scan the assistant’s code', 'Broader checks: the cancel matrix'] } },
        { caption: 'The same path for the assistant’s change: **integration, build and static checks pass**. The proposer does not change the gates.' },
        { caption: '**Focused checks pass**: the boundary is fixed. Their scope is R-02, so this pass says nothing about who may cancel.' },
        { caption: `**Broader checks fail:** ${resDetail(CH2.results['broader checks'])}. **${CH2.artifact}** is ${CH2.results['artifact recording']}, and the release decision is **${CH2.results['release decision']}**.` },
        { caption: `Compare the two trails: they part at the broader checks, and everything after follows from that stop. ${G.assistant_beat.authority}`, principle: true },
      ] },
      { id: 'placement', label: PV.label, short: 'Nightly checks', states: [
        { caption: `A labeled variant: ${CH2.id} again, with the broader checks moved to a nightly run.`, prompt: { question: `The broader checks run after release. What happens to ${CH2.id}?`, options: ['Blocked at broader checks, as before', 'Blocked at focused checks', `${CH2.artifact} reaches users first`] } },
        { caption: `Every gate before the release decision passes: **${CH2.artifact} is recorded and released.** The broader checks have not run yet.` },
        { caption: `The nightly run fails: ${resDetail(PV.results['broader checks'])}. **${PV.outcome}.**` },
        { caption: `${PV.placement_rule} The variant ends here; the broader checks return before the release decision.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 238, { label: 'Seven gates from integration to the release decision, each with what it observes, and a change token above them', uid: api.uid });
      svg.classList.add('w10-pipe'); cue(api, svg, 'pipeline');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      for (let i = 0; i < 6; i += 1) arrow(svg, { from: { x: SX(i) + GW, y: GY + GH / 2 }, to: { x: SX(i + 1) - 2, y: GY + GH / 2 }, uid: api.uid });
      const gates = {};
      GATES.forEach((g) => {
        const node = window.VC.node({ x: 0, y: GY, w: GW, h: GH, label: gateLines(g) });
        const m = svgMark(GW - 12, 4); node.appendChild(m);
        // what the gate observes stays under the gate and moves with it
        const scoped = g === 'static checks';
        node.appendChild(text(GW / 2, GH + 22, wrapLines(`${scoped ? 'scope: ' : ''}${G.gate_observes[g]}`, 19), { class: `w10-obs${scoped ? ' is-scope' : ''}`, lineHeight: 18 }));
        add(node, `gate-${g.replace(/ /g, '-')}`);
        gates[g] = { node, mark: m };
      });
      const after = add(s('g', { class: 'w10-after rv' }, [s('line', { x1: SX(6) - 17, y1: 40, x2: SX(6) - 17, y2: 214 }), text(SX(6) - 17, 232, 'NIGHTLY, AFTER RELEASE', { 'text-anchor': 'middle' })]), 'after-release');
      // the moving token keeps its transform; its reveal class sits on an untransformed wrapper (print resets .rv transforms)
      const tokenWrap = add(s('g', {}));
      const token = pill(0, 0, `${CH1.id} · ${REV1.revision}`, 'w10-token'); tokenWrap.appendChild(token); cue(api, token, 'change-token');
      // the change
      const chId = el('span', { class: 'w10-mono', style: 'font-size:23px;font-weight:800;color:var(--warn)' }, '');
      const chRev = el('span', { class: 'w10-tag' }, '');
      const chBy = el('span', { class: 'w10-tag w10-tag--violet' }, `proposed by ${CH2.proposed_by}`);
      const chDesc = el('p', { class: 'w10-small', style: 'margin:4px 0 8px' }, '');
      const codeBox = code(api, DUR1.code, 'change-code', true);
      const scopeNote = cue(api, rv(el('div', { class: 'w10-note', style: 'font-size:16.5px;margin-top:8px' }, [el('b', {}, 'Static checks, scope: '), G.static_checks_scope])), 'static-scope');
      const mxRows = R03.cases.map((c) => {
        const got = CANCEL2.cases.find((x) => x.label === c.label).expected, ok = got === c.expected;
        return cue(api, el('tr', { class: ok ? '' : 'is-bad' }, [el('th', { scope: 'row' }, CASE_NAMES[c.label]), el('td', { class: 'w10-mono' }, resShort(c.expected)), el('td', { class: `w10-mono${ok ? '' : ' is-bad'}` }, resShort(got)), el('td', {}, mark(ok ? 'ok' : 'bad'))]), `matrix-${c.label}`);
      });
      const matrix = cue(api, el('div', {}, [el('div', { class: 'w10-title', style: 'margin-top:4px' }, `The R-03 matrix, run on ${CH2.id}`), el('table', { class: 'w10-table w10-mx', 'aria-label': 'Cancellation matrix: expected decision and the decision CH-02 gives' }, [thead(['Case', 'Matrix expects', `${CH2.id} gives`, '']), el('tbody', {}, mxRows)])]), 'matrix-run');
      const changeCard = cue(api, card([title('The change'), el('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, [chId, chRev, chBy]), chDesc, codeBox, matrix, scopeNote]), 'change-card');
      // the evidence table
      const head3 = el('th', {}, ''), head4 = el('th', {}, '');
      const rows = {};
      GATES.forEach((g) => {
        const a = el('td', { class: 'res' }), b = el('td', { class: 'res' });
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row', class: 'w10-nw' }, cap(g)), a, b]), `evidence-${g.replace(/ /g, '-')}`);
        rows[g] = { tr, a, b };
      });
      const tbody = el('tbody', {}, GATES.map((g) => rows[g].tr));
      const evCard = cue(api, card([title('Evidence attached to the change'), el('table', { class: 'w10-table w10-table--tight w10-ev', 'aria-label': 'Each gate, what it observes and its result' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Gate'), head3, head4])), tbody])]), 'evidence-table');
      const st_ = cue(api, status('Waiting at integration'), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, el('div', { class: 'w10-grid', style: 'grid-template-columns:600px minmax(0,1fr);gap:14px' }, [changeCard, evCard]), st_]));
      return { gates, after, token, tokenWrap, chId, chRev, chBy, chDesc, codeBox, scopeNote, matrix, head3, head4, rows, tbody, st_, pos: {}, tpos: null };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state, cfg = GC[id];
      const cur = cfg.cur(st), shown = cfg.shown[st], at = cfg.at[st], colA = cfg.colA(st);
      const art = id === 'boundary' ? REV2.artifact : CH2.artifact;
      cfg.order.forEach((g, i) => {
        const to = [SX(i), GY]; slide(api, h.gates[g].node, h.pos[g] || to, to); h.pos[g] = to;
        const { node, mark: m } = h.gates[g];
        node.classList.remove('is-ok', 'is-bad', 'is-skip');
        if (i < shown) { const k = resKind(cur[g]); node.classList.add(`is-${k}`); m.set(k); } else m.set(null);
      });
      // the token
      const label = id === 'boundary' ? `${CH1.id} · ${(st >= 4 ? REV2 : REV1).revision}` : `${CH2.id} · from an assistant`;
      h.token.setLabel(label);
      const gAt = cfg.order[at], kAt = st === 0 ? null : resKind(cur[gAt]);
      h.token.setAttribute('class', `w10-token${kAt === 'bad' ? ' is-bad' : gAt === 'release decision' && kAt === 'ok' ? ' is-ok' : ''}`);
      const half = pillW(label) / 2, tx = Math.max(half + 4, Math.min(1260 - half, SX(at) + GW / 2));
      slide(api, h.token, h.tpos, [tx, 22]); h.tpos = [tx, 22];
      show(h.after, id === 'placement');
      // the change card
      const ch = id === 'boundary' ? CH1 : CH2;
      h.chId.textContent = ch.id;
      h.chRev.textContent = id === 'boundary' ? (st >= 4 ? REV2 : REV1).revision : id === 'placement' ? 'nightly variant' : 'one revision';
      h.chBy.hidden = id === 'boundary';
      h.chDesc.textContent = cap(ch.description);
      const showMatrix = (id === 'regression' && st >= 3) || (id === 'placement' && st >= 2);
      h.codeBox.hidden = showMatrix; h.matrix.hidden = !showMatrix;
      if (id === 'boundary') {
        h.codeBox.setCode(st >= 4 ? DUR2.code : DUR1.code);
        h.codeBox.lines(st === 0 ? [2] : [], st >= 4 ? [2] : [], st === 3 ? [2] : []);
      } else { h.codeBox.setCode(CANCEL2.code); h.codeBox.lines([], [], []); }
      h.scopeNote.hidden = id !== 'boundary'; show(h.scopeNote, id === 'boundary' && st >= 2);
      // the evidence table, in pipeline order
      h.tbody.replaceChildren(...cfg.order.map((g) => h.rows[g].tr));
      const showB = st >= cfg.bFrom;
      h.head3.textContent = cap(cfg.heads[0]); h.head4.textContent = showB ? cap(cfg.heads[1]) : '';
      const cell = (td, r, artId) => { const k = resKind(r); td.replaceChildren(mark(k), resText(r, artId)); td.className = `res${k === 'bad' ? ' is-bad' : ''}`; };
      cfg.order.forEach((g, i) => {
        const row = h.rows[g];
        if (i < shown) cell(row.a, colA[g], id === 'boundary' ? '' : CH2.artifact); else { row.a.replaceChildren(); row.a.className = 'res'; }
        if (showB) cell(row.b, cfg.colB[g], REV2.artifact); else { row.b.replaceChildren(); row.b.className = 'res'; }
        const failing = i < shown && resKind(cur[g]) === 'bad';
        const differs = showB && colA[g] !== cfg.colB[g];
        row.tr.className = failing && !showB ? 'is-bad' : differs ? 'is-focus' : '';
      });
      // status
      const S = {
        boundary: [['Waiting at integration', 'warn'], ['Integration and build passed', 'warn'], [`Static checks passed, within their scope: ${G.static_scope_short}`, 'warn'],
          [`Stopped at focused checks: ${resDetail(REV1.results['focused checks'])}`, 'bad'], [`${cap(REV2.revision)}: every gate passed. ${REV2.artifact} recorded; release decision ${CH1.results['release decision']}.`, 'ok'],
          [`${cap(REV2.revision)}: every gate passed. ${REV2.artifact} recorded; release decision ${CH1.results['release decision']}.`, 'ok']],
        regression: [['Waiting at integration', 'warn'], ['Integration, build and static checks passed', 'warn'], ['Focused checks passed: the boundary is fixed', 'warn'],
          [`Stopped at broader checks: ${resDetail(CH2.results['broader checks'])}. ${CH2.artifact} ${CH2.results['artifact recording']}.`, 'bad'],
          [`Stopped at broader checks: ${resDetail(CH2.results['broader checks'])}. ${CH2.artifact} ${CH2.results['artifact recording']}.`, 'bad']],
        placement: [['Waiting at integration', 'warn'], [`${CH2.artifact} recorded and released; the broader checks have not run yet`, 'warn'],
          [`${cap(resDetail(PV.results['broader checks']))}. ${PV.outcome}.`, 'bad'], [`${cap(resDetail(PV.results['broader checks']))}. ${PV.outcome}.`, 'bad']],
      }[id][st];
      h.st_.set(S[0], S[1]);
      if (kAt === 'bad' && (st === 3 || (id === 'placement' && st === 2))) glow(api, h.gates[gAt].node, RED);
      if (id === 'boundary' && st === 4) glow(api, h.gates['release decision'].node, GREEN);
      if (showMatrix && (st === 3 || (id === 'placement' && st === 2))) changePulse(api, h.matrix);
    },
    print: [
      { title: `${cap(REV1.revision)} stops at the focused checks`, condition: 'boundary', state: 3, note: `${cap(REV1.revision)} writes ${exprOf(DUR1)}. Integration, build and static checks pass. ${G.static_checks_scope} The focused check of case 120 fails: ${resDetail(REV1.results['focused checks'])}. Later gates are not reached.` },
      { title: `The successful path: ${REV2.revision} and ${REV2.artifact}`, condition: 'boundary', state: 5, principle: true, note: `${cap(REV2.revision)} writes ${exprOf(DUR2)}. Every gate passes, ${REV2.artifact} is recorded with its identity, and the release decision is ${CH1.results['release decision']}. Each result stays attached to its claim (R-02), its check (six duration cases) and the change.` },
      { title: `The blocked path: ${CH2.id}, proposed by ${CH2.proposed_by}`, condition: 'regression', state: 4, note: `${CH2.id} keeps the boundary fix and drops the owner check. Integration, build, static and focused checks pass; the broader checks run the R-03 matrix and fail: ${resDetail(CH2.results['broader checks'])}. ${CH2.artifact} is ${CH2.results['artifact recording']}; the release decision is ${CH2.results['release decision']}. ${G.assistant_beat.authority} ${G.assistant_beat.week13}` },
      { title: 'Labeled variant: the broader checks after release', condition: 'placement', state: 3, note: `${PV.label}. ${PV.outcome}. ${PV.placement_rule} The variant is undone afterwards.` },
    ],
  };

  // ------------------------------------------------------------------ 2. Integration, delivery, deployment
  const lanesScene = {
    id: 'continuous-does-not-mean-uncontrolled', role: 'bridge', heading: 'What does “continuous” actually automate?',
    lead: 'Three practices share one build and one set of checks. Find the production release decision in each.',
    principle: 'Describe which decision is automated rather than using “continuous” as a synonym for fast or safe.',
    principleShort: 'Say which decision runs automatically; “continuous” alone means neither fast nor safe.',
    conditions: [
      { id: 'lanes', baseline: true, label: 'Three practices with the same build and checks', short: 'Three lanes', states: [
        { caption: `A common short answer: “${LN.misconception}.” Decide whether that is the whole idea.`, prompt: { question: 'Is running tests automatically the whole meaning of continuous integration?', options: ['No: small changes also merge often', 'Yes: tests on every push are enough', 'Yes, as long as the tests are fast'] } },
        { caption: '**Continuous integration:** small changes merge into shared work often, and every merge is built and checked. Frequent merging is half of the idea.' },
        { caption: '**Continuous delivery** adds one promise: every passing change stays releasable. A person decides when production gets it.' },
        { caption: '**Continuous deployment** goes one step further: every change that passes the declared gates goes to production automatically.' },
        { caption: 'Read the last column: the same build and checks, and three different production release decisions.', principle: true },
      ] },
      { id: 'human-decision', label: 'Continuous deployment gains a human release decision; build and checks stay automated', short: 'Add a person', states: [
        { caption: 'Only one thing changes: a person now decides each production release.', prompt: { question: 'Build and checks stay automated, and a person now releases. What is it now?', options: ['Still continuous deployment', 'Continuous delivery', 'No longer continuous'] } },
        { caption: `The third lane now matches the second: **${LN.changed.becomes}**. Its production release decision belongs to a person.` },
        { caption: `${LN.sufficiency} Unchanged here: ${LN.changed.unchanged}.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const mythTag = el('span', { class: 'k' }, '?');
      const myth = cue(api, el('div', { class: 'w10-check is-open' }, [mark('part'), el('span', {}, `“${LN.misconception}”`), mythTag]), 'misconception');
      const lanes = LN.lanes.map((ln, i) => {
        const steps = [...LN.shared_steps.map((t) => el('span', { class: 'w10-step is-shared' }, t)), ...(ln.own_step ? [el('span', { class: 'w10-step is-own' }, ln.own_step)] : [])];
        const withArrows = steps.flatMap((n, k) => (k ? [el('span', { class: 'arrowtxt', 'aria-hidden': 'true' }, '→'), n] : [n]));
        const nameSmall = el('small', {}, '');
        const label = el('span', {}, ln.name);
        const decide = el('div', { class: 'w10-decide' }, ln.decision);
        const stepsBox = rv(el('div', { class: 'steps' }, withArrows)), decideBox = rv(el('div', {}, decide));
        const row = cue(api, el('div', { class: 'w10-lane' }, [el('div', { class: 'name' }, [label, nameSmall]), stepsBox, decideBox]), `lane-${i + 1}`);
        cue(api, decide, `decision-${i + 1}`);
        return { row, decide, label, nameSmall, steps, stepsBox, decideBox, own: ln.own_step ? steps[steps.length - 1] : null };
      });
      const suff = cue(api, rv(el('div', { class: 'w10-note w10-note--warn' }, `${LN.sufficiency} Scene 1 showed what each gate checks.`)), 'sufficiency');
      const practice = cue(api, el('p', { class: 'w10-small' }, 'In practice, 2026: GitHub Actions and GitLab CI are two tools that run gates like these. The practice is named by the decisions it automates, not by the tool.'), 'in-practice');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:12px' }, [myth, ...lanes.map((l) => l.row), suff, practice]));
      return { myth, mythTag, lanes, suff };
    },
    render(h, v, api) {
      const st = v.state, base = v.conditionId === 'lanes';
      h.lanes.forEach((l, i) => {
        show(l.stepsBox, base ? st >= i + 1 : true); show(l.decideBox, base ? st >= i + 1 : true);
        l.decide.classList.toggle('is-focus', base ? st >= 4 : (i === 2 || (i === 1 && st >= 1)));
        l.row.classList.remove('is-changed');
        l.steps.forEach((n) => n.classList.remove('is-ok'));
      });
      const third = h.lanes[2], changed = !base && st >= 1;
      third.label.textContent = changed ? LN.changed.becomes : LN.lanes[2].name;
      third.nameSmall.textContent = changed ? `until now: ${LN.lanes[2].name}` : '';
      third.own.textContent = changed ? LN.lanes[1].own_step : LN.lanes[2].own_step;
      third.decide.textContent = changed ? LN.changed.decision : LN.lanes[2].decision;
      third.decide.classList.toggle('is-person', changed);
      third.row.classList.toggle('is-changed', changed);
      if (!base && st >= 2) h.lanes.forEach((l) => l.steps.slice(0, 2).forEach((n) => n.classList.add('is-ok')));
      h.mythTag.textContent = !base || st >= 1 ? 'part of the idea' : '?';
      show(h.suff, !base && st >= 2);
      if (base && st >= 1 && st <= 3) changePulse(api, h.lanes[st - 1].row);
      if (changed && st === 1) glow(api, third.row, VIOLET);
    },
    print: [
      { title: 'Three lanes and their production release decisions', condition: 'lanes', state: 4, principle: true, note: `${LN.lanes.map((l) => `${l.name}: ${[...LN.shared_steps, ...(l.own_step ? [l.own_step] : [])].join(', ').toLowerCase()}; ${l.decision.charAt(0).toLowerCase()}${l.decision.slice(1)}.`).join(' ')}` },
      { title: 'Changed: a person decides each production release', condition: 'human-decision', state: 2, note: `With an explicit human release decision and unchanged build and verification automation, the third lane becomes ${LN.changed.becomes.toLowerCase()}. ${LN.sufficiency}` },
    ],
  };

  // ------------------------------------------------------------------ 3. The checked artifact and its settings
  const lockText = (k) => `lock ${k} · ${AC.locks[k].resolves.join(', ')}`;
  const ROWS3 = [['source', 'Source revision'], ['deps', 'Dependency inputs'], ['tests', 'Test outcomes'], ['identity', 'Artifact identity'], ['config', 'Configuration'], ['secrets', 'Secrets']];
  const TESTCOL = { source: AC.chain[0].source_revision, deps: lockText('L1'), tests: AC.test_outcomes[A1], identity: `${A1} · ${DIG[A1]}`, config: `${CFG.key} = ${CFG.test}`, secrets: AC.secret_reference.test };
  const PRODCOL = {
    unknown: { source: '?', deps: '?', tests: '?', identity: '?', config: '?', secrets: '?' },
    rebuild: { source: AC.chain[1].source_revision, deps: lockText('L2'), tests: AC.test_outcomes[A3], identity: `${A3} · ${DIG[A3]}`, config: `${CFG.key} = ${CFG.test}`, secrets: AC.secret_reference.production },
    promote: { source: AC.chain[0].source_revision, deps: lockText('L1'), tests: AC.test_outcomes[A1], identity: `${A1} · ${DIG[A1]}`, config: `${CFG.key} = ${CFG.test}`, secrets: AC.secret_reference.production },
  };
  PRODCOL.settings = { ...PRODCOL.promote, config: `${CFG.key} = ${CFG.production_misconfigured}` };
  const ID1 = AC.identities[0], ID2 = AC.identities[1], SIG = AC.signature_limits;
  const artifactScene = {
    id: 'artifact-and-configuration', role: 'anchor', heading: 'Is the artifact in production the one you checked?',
    lead: `Follow source revision ${AC.chain[0].source_revision} into an artifact, then into test and production. Each piece of evidence keeps its own row.`,
    principle: 'Artifact identity controls one source of uncertainty; configuration and environment behavior still need evidence.',
    principleShort: 'Ship what you checked, then check its settings too.',
    conditions: [
      { id: 'promote', baseline: true, label: `${A1} passed in test; production needs an artifact`, short: 'Which artifact', states: [
        { caption: `${AC.chain[0].source_revision} was built with lock L1 into ${A1}, and ${A1} passed its checks in test.`, prompt: { question: `Production gets a fresh build of ${AC.chain[0].source_revision}. Is it the artifact you checked?`, options: ['Yes: same source, same artifact', 'Yes, once that build passes', 'Only if every build input matches'] } },
        { caption: `The rebuild runs later. Lock L2 resolves ${AC.locks.L2.resolves[1]} instead of ${AC.locks.L1.resolves[1]}: ${AC.locks.L2.when.split('; ')[1]}.` },
        { caption: `Same source revision, different bytes: **${A3} is not the artifact the checks examined.** Its test row is empty.` },
        { caption: `**Promote the recorded artifact.** ${A1} moves from test to production, and the digest matches the one that was checked.` },
        { caption: `**Provenance** ties ${A1} to ${AC.provenance.source}, ${AC.provenance.dependencies} and ${AC.provenance.producer}. **Test outcomes** say how it behaves. Two different rows of evidence.`, principle: true },
      ] },
      { id: 'settings', label: `Same artifact ${A1}; production sets ${CFG.key} to ${CFG.production_misconfigured}`, short: 'Settings', states: [
        { caption: `${A1} goes to production unchanged. Production sets ${CFG.key} to ${CFG.production_misconfigured}.`, prompt: { question: `${BO.name} asks to cancel ${BK.id} in production. What happens?`, options: ['It is allowed, and only logged', `Denied: ${A1} passed the matrix`, 'Denied: the digest matches'] } },
        { caption: `**Identity matches:** ${A1} in both columns. **The configuration row differs:** ${CFG.test} in test, ${CFG.production_misconfigured} in production.` },
        { caption: `**${cap(CFG.effect)}.** The check ran, logged its refusal and let the request through.` },
        { caption: `Settings need their own check before exposure. Secrets stay ${AC.secrets}.`, principle: true },
      ] },
      { id: 'identity', label: `${CH2.id}’s checks run before anyone approves it; who may publish and read release secrets?`, short: 'Who may publish', states: [
        { caption: `${CH2.id} came from an automated assistant. Its checks run before anyone approves it.`, prompt: { question: 'May that check run publish an artifact or read release secrets?', options: ['Yes: it needs them to finish', 'No: it runs isolated, without them', 'Yes, once its checks pass'] } },
        { caption: `**Two identities.** The verification run may build and check. Only the trusted release path may ${ID2.may[0]}.` },
        { caption: '**Bind provenance to the digest and the expected producer.** The same name from a verification run is rejected.' },
        { caption: `A valid signature shows ${SIG.shows}. Behavior and dependency suitability need their own evidence.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 262, { label: `Source ${AC.chain[0].source_revision} built into ${A1}, checked in test and released to production; a later rebuild into ${A3} below`, uid: api.uid });
      svg.classList.add('w10-flow'); cue(api, svg, 'artifact-flow');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const Y1 = 6, Y2 = 164, H = 92, M1 = Y1 + H / 2, M2 = Y2 + H / 2;
      add(window.VC.node({ x: 0, y: Y1, w: 170, h: H, label: 'Source', sub: AC.chain[0].source_revision }), 'node-source');
      add(window.VC.node({ x: 236, y: Y1, w: 220, h: H, label: 'Build', sub: 'lock L1' }), 'node-build');
      const art = add(window.VC.node({ x: 522, y: Y1, w: 240, h: H, label: A1, sub: DIG[A1] }), 'node-artifact');
      const test = add(window.VC.node({ x: 830, y: Y1, w: 180, h: H, label: 'Test', sub: 'checks passed' }), 'node-test');
      const prod = add(window.VC.node({ x: 1076, y: Y1, w: 186, h: H, label: 'Production', sub: '?' }), 'node-production');
      const prodSub = prod.querySelector('.n-sub');
      arrow(svg, { from: { x: 170, y: M1 }, to: { x: 234, y: M1 }, kind: 'accent', uid: api.uid });
      arrow(svg, { from: { x: 456, y: M1 }, to: { x: 520, y: M1 }, kind: 'accent', uid: api.uid });
      arrow(svg, { from: { x: 762, y: M1 }, to: { x: 828, y: M1 }, kind: 'accent', uid: api.uid });
      const promote = arrow(svg, { from: { x: 1010, y: M1 }, to: { x: 1074, y: M1 }, kind: 'ok', uid: api.uid }); promote.classList.add('rv', 'rv--draw'); cue(api, promote, 'arrow-promote');
      const rebuild = add(s('g', { class: 'rv w10-fade' }), 'rebuild-path');
      const build2 = window.VC.node({ x: 236, y: Y2, w: 220, h: H, label: 'Build, later', sub: 'lock L2' });
      const art2 = window.VC.node({ x: 522, y: Y2, w: 240, h: H, label: A3, sub: DIG[A3] });
      rebuild.append(build2, art2);
      [arrow(svg, { from: { x: 85, y: Y1 + H }, via: [{ x: 85, y: M2 }], to: { x: 234, y: M2 }, kind: 'warn', dashed: true, uid: api.uid }),
        arrow(svg, { from: { x: 456, y: M2 }, to: { x: 520, y: M2 }, kind: 'warn', dashed: true, uid: api.uid }),
        arrow(svg, { from: { x: 762, y: M2 }, via: [{ x: 1169, y: M2 }], to: { x: 1169, y: Y1 + H + 3 }, kind: 'bad', dashed: true, label: 'rebuilt later, never checked', uid: api.uid })].forEach((a) => rebuild.appendChild(a));
      const cross = add(s('g', { class: 'rv' }, [window.VC.markX(1169, M2, 15)]), 'rebuild-crossed');
      const cfgTest = add(pill(920, 132, `${CFG.key} = ${CFG.test}`, 'w10-chipg is-ok is-mono rv'), 'config-test');
      const cfgProd = add(pill(1262, 132, `${CFG.key} = ${CFG.production_misconfigured}`, 'w10-chipg is-mono rv', 'end'), 'config-production');
      const reqWrap = add(s('g', { class: 'rv' }), 'settings-request');
      reqWrap.appendChild(pill(1262, 226, `${AC.settings_request.requester} cancels ${AC.settings_request.booking}: allowed, only logged`, 'w10-chipg is-bad', 'end', 34));
      reqWrap.appendChild(arrow(svg, { from: { x: 1150, y: 207 }, to: { x: 1150, y: 150 }, kind: 'bad', uid: api.uid }));
      // evidence panel
      const cells = {};
      const tRows = ROWS3.map(([k, lab]) => {
        const mono = k === 'identity' || k === 'config' || k === 'source';
        const pcell = el('td', { class: mono ? 'w10-mono' : '' }, '?'), mcell = el('td', { class: 'match' }, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, lab), el('td', { class: mono ? 'w10-mono' : '' }, TESTCOL[k]), pcell, mcell]), `evidence-${k}`);
        cells[k] = { tr, pcell, mcell, mono };
        return tr;
      });
      const evTable = cue(api, card([el('table', { class: 'w10-table w10-evidence', 'aria-label': 'Evidence rows: what was checked in test against what reaches production' }, [thead(['Evidence', 'Checked in test', 'Reaches production', 'Match']), el('tbody', {}, tRows)])]), 'evidence-panel');
      const st_ = cue(api, status('Production waits for an artifact'), 'outcome');
      const mainPanel = el('div', { class: 'w10-stack', 'data-cond': 'promote,settings', style: 'gap:10px' }, [svg, evTable, st_]);
      // identity panel
      const idSvg = window.VC.svg(1264, 272, { label: `Two build identities: the verification run for ${CH2.id} and the trusted release path for ${A1}`, uid: api.uid });
      idSvg.classList.add('w10-ids'); cue(api, idSvg, 'identities');
      const addI = (node, name) => { idSvg.appendChild(node); if (name) cue(api, node, name); return node; };
      addI(window.VC.node({ x: 0, y: 8, w: 250, h: 92, label: CH2.id, sub: 'from an assistant' }), 'id-change');
      addI(window.VC.node({ x: 320, y: 8, w: 360, h: 92, label: ID1.name, sub: ID1.may.join(', ') }), 'id-verification');
      arrow(idSvg, { from: { x: 250, y: 54 }, to: { x: 318, y: 54 }, kind: 'warn', uid: api.uid });
      const idPills = ID1.may_not.map((t, i) => { arrow(idSvg, { from: { x: 680, y: 54 }, to: { x: 776, y: 30 + i * 48 }, kind: 'bad', dashed: true, uid: api.uid }); return addI(pill(780, 30 + i * 48, `? ${t}`, 'w10-chipg is-warn', 'start', 34), `id-may-not-${i + 1}`); });
      const idRowB = addI(s('g', { class: 'rv' }), 'id-release-row');
      [window.VC.node({ x: 0, y: 140, w: 250, h: 92, label: A1, sub: 'approved artifact' }), window.VC.node({ x: 320, y: 140, w: 360, h: 92, label: ID2.name, sub: ID2.may[0] }), window.VC.node({ x: 780, y: 140, w: 400, h: 92, label: 'Production', sub: ID2.may[1] })].forEach((n) => idRowB.appendChild(n));
      [arrow(idSvg, { from: { x: 250, y: 186 }, to: { x: 318, y: 186 }, kind: 'ok', uid: api.uid }), arrow(idSvg, { from: { x: 680, y: 186 }, to: { x: 778, y: 186 }, kind: 'ok', uid: api.uid })].forEach((a) => idRowB.appendChild(a));
      const idNever = addI(pill(500, 254, `never: ${ID2.may_not[0]}`, 'w10-chipg is-bad rv'), 'id-never');
      const idProv = addI(pill(980, 254, `checked: ${AC.provenance_check.candidates[0].digest} and producer`, 'w10-chipg is-ok is-mono rv'), 'id-provenance');
      const pcRows = AC.provenance_check.candidates.map((c, i) => cue(api, el('tr', { class: c.accepted ? 'is-ok' : 'is-bad' }, [el('th', { scope: 'row', class: 'w10-mono' }, c.artifact), el('td', { class: 'w10-mono' }, c.digest), el('td', {}, c.producer), el('td', { class: c.accepted ? 'is-ok' : 'is-bad' }, [mark(c.accepted ? 'ok' : 'bad'), c.accepted ? 'accepted' : 'rejected'])]), `candidate-${i + 1}`));
      const pcCard = cue(api, rv(card([title(AC.provenance_check.rule), el('table', { class: 'w10-table', 'aria-label': 'Provenance check of two candidates' }, [thead(['Artifact', 'Digest', 'Producer', 'Decision']), el('tbody', {}, pcRows)])])), 'provenance-check');
      const sigNote = cue(api, rv(el('div', { class: 'w10-note w10-note--violet' }, `A valid signature shows ${SIG.shows}. Correct behavior is established by ${SIG.behavior_from}, and dependency suitability by ${SIG.dependencies_from}.`)), 'signature-limits');
      const idStatus = cue(api, status(''), 'identity-outcome');
      const idPanel = el('div', { class: 'w10-stack', 'data-cond': 'identity', style: 'gap:12px' }, [idSvg, pcCard, sigNote, idStatus]);
      stage.append(el('div', { class: 'w10-stack' }, [mainPanel, idPanel]));
      return { art, test, prod, prodSub, promote, rebuild, cross, cfgTest, cfgProd, reqWrap, cells, st_, idPills, idRowB, idNever, idProv, pcCard, sigNote, idStatus };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      if (id === 'identity') {
        h.idPills.forEach((pl, i) => { pl.setLabel(`${st >= 1 ? '× ' : '? '}${ID1.may_not[i]}`); pl.setAttribute('class', `w10-chipg${st >= 1 ? ' is-bad' : ' is-warn'}`); });
        show(h.idRowB, st >= 1); show(h.idNever, st >= 1); show(h.idProv, st >= 2); show(h.pcCard, st >= 2); show(h.sigNote, st >= 3);
        const S = [[`${CH2.id}’s verification run is about to start`, 'warn'], [`The verification run has no permission to ${ID1.may_not.join(' or ')}`, 'ok'], [`${AC.provenance_check.rule}: ${DIG[A1]} from ${AC.provenance_check.candidates[0].producer}`, 'ok'], [`Signature: ${SIG.shows}`, 'violet']][st];
        h.idStatus.set(S[0], S[1]);
        if (st === 1) glow(api, h.idRowB, GREEN);
        return;
      }
      const prodKey = id === 'settings' ? 'settings' : st === 0 ? 'unknown' : st <= 2 ? 'rebuild' : 'promote';
      const P = PRODCOL[prodKey];
      ROWS3.forEach(([k]) => {
        const c = h.cells[k];
        c.pcell.textContent = P[k];
        let m = null;
        if (prodKey !== 'unknown') m = k === 'secrets' ? 'skip' : P[k] === TESTCOL[k] ? 'ok' : 'bad';
        if (id === 'settings' && st === 0 && k === 'config') m = null;
        c.mcell.replaceChildren(...(m ? [mark(m)] : []));
        c.pcell.className = `${c.mono ? 'w10-mono' : ''}${m === 'bad' ? ' is-bad' : ''}`;
        let rowCls = '';
        if (id === 'promote' && st === 2 && m === 'bad') rowCls = 'is-bad';
        if (id === 'promote' && st === 4) rowCls = k === 'tests' ? 'is-ok' : ['source', 'deps', 'identity'].includes(k) ? 'is-violet' : '';
        if (id === 'settings' && st >= 1 && k === 'config') rowCls = 'is-bad';
        if (id === 'settings' && st >= 1 && st <= 2 && k === 'identity') rowCls = 'is-ok';
        if (id === 'settings' && st === 3 && k === 'secrets') rowCls = 'is-focus';
        c.tr.className = rowCls;
      });
      const promoted = id === 'settings' || st >= 3;
      show(h.rebuild, id === 'promote' && st >= 1);
      h.rebuild.classList.toggle('w10-dim', id === 'promote' && st >= 3);
      show(h.cross, id === 'promote' && st >= 3);
      show(h.promote, promoted);
      show(h.cfgTest, id === 'settings'); show(h.cfgProd, id === 'settings');
      h.cfgProd.classList.toggle('is-bad', id === 'settings' && st >= 1);
      show(h.reqWrap, id === 'settings' && st === 2);
      h.prodSub.textContent = prodKey === 'unknown' ? '?' : prodKey === 'rebuild' ? `${A3}, unchecked` : A1;
      h.prod.classList.remove('is-ok', 'is-bad');
      if (prodKey === 'rebuild') h.prod.classList.add('is-bad');
      else if (id === 'promote' && promoted) h.prod.classList.add('is-ok');
      else if (id === 'settings' && st >= 2 && st <= 2) h.prod.classList.add('is-bad');
      else if (id === 'settings' && st >= 3) h.prod.classList.add('is-ok');
      const S = id === 'promote'
        ? [['Production waits for an artifact', 'warn'], [`${A3} reaches production: built from ${AC.chain[1].source_revision} with lock L2`, 'bad'], [`${A3} differs from ${A1}, and no check ever examined it`, 'bad'], [`Promoted: ${A1}, digest ${DIG[A1]} in test and in production`, 'ok'], [AC.provenance_vs_behavior, 'violet']][st]
        : [[`${BO.name} (${BO.id}) is about to ask to cancel ${BK.id} in production`, 'warn'], [`Same digest. Different setting: ${CFG.test} in test, ${CFG.production_misconfigured} in production`, 'warn'], [`Allowed: ${BO.id} cancels ${BK.id}. The log says “${AC.log_only_line}”`, 'bad'], [AC.config_check, 'ok']][st];
      h.st_.set(S[0], S[1]);
      if (id === 'promote' && st === 1) glow(api, h.rebuild, RED);
      if (id === 'promote' && st === 3) glow(api, h.prod, GREEN);
      if (id === 'settings' && st === 1) glow(api, h.cfgProd, RED);
    },
    print: [
      { title: `Changed input: the rebuilt ${A3} against the checked ${A1}`, condition: 'promote', state: 2, note: `${AC.rebuild}. Same source revision ${AC.chain[0].source_revision}; lock L1 resolves ${AC.locks.L1.resolves.join(', ')}, lock L2 resolves ${AC.locks.L2.resolves.join(', ')} (${AC.locks.L2.when}). Digests are ${DIG.label}.` },
      { title: `Promote the recorded artifact ${A1}`, condition: 'promote', state: 4, principle: true, note: `${AC.promote}. ${AC.provenance_vs_behavior} Secrets are ${AC.secrets}.` },
      { title: `Changed: the same ${A1} with ${CFG.key} ${CFG.production_misconfigured}`, condition: 'settings', state: 3, note: `Test runs ${CFG.key} = ${CFG.test}; production runs ${CFG.key} = ${CFG.production_misconfigured}. ${cap(CFG.effect)}: the log reads “${AC.log_only_line}”. ${AC.config_check}.` },
      { title: 'Build identity, permissions and provenance', condition: 'identity', state: 3, note: `${ID1.name} (${ID1.for}): may ${ID1.may.join(' and ')}; may not ${ID1.may_not.join(' or ')}. ${ID2.name}: may ${ID2.may.join(' and ')}. ${AC.provenance_check.rule}: the same artifact name from a verification run is rejected. A valid signature shows ${SIG.shows}; correct behavior is established by ${SIG.behavior_from}, and dependency suitability by ${SIG.dependencies_from}.` },
    ],
  };

  // ------------------------------------------------------------------ 4. Deployment and exposure
  const CO = EX.cohorts, OB = EX.observations, FR = EX.flag_record, LIM = EX.limit_percent;
  const WIDE = [0, 2, 4, 5, 7, 9, 11, 13, 14, 16].slice(0, CO.wide.units);   // a fixed spread of ten of the twenty groups
  const BO_DOT = 0, ARI_DOT = 7;
  const flagState = { off: 'off', small: `on for ${CO.small.share}`, wide: `on for ${CO.wide.share}` };
  const MATRIX_ROWS = [
    ['Deployment', () => `${EX.artifact}, ${EX.servers.length} of ${EX.servers.length} servers`],
    ['Exposure', (c) => (c === 'off' ? CO.off.who : `${CO[c].share} of users`)],
    ['Who', (c) => (c === 'off' ? '–' : CO[c].who.split(',')[0])],
    [`Rebooks failing (limit ${LIM}%)`, (c) => (c === 'off' ? '–' : `${OB[c].failed} of ${fmtInt(OB[c].attempts)} (${OB[c].percent}%)`)],
    ['Never observed', (c) => (c === 'small' ? EX.unseen_by_small.join(', ') : '–')],
  ];
  const exposureScene = {
    id: 'deployment-and-exposure', role: 'bridge', heading: 'Does deploying code show it to everyone?',
    lead: `${EX.artifact} runs on every server. Find out who sees its new path.`,
    principle: 'Separating deployment from exposure can create additional decision points, provided the controls and observations are trustworthy.',
    principleShort: 'Installing and showing are two steps, each with its own decision.',
    conditions: [
      { id: 'dark', baseline: true, label: `${EX.artifact} deployed to every server, with a new path inside`, short: 'Deployed', states: [
        { caption: `${EX.artifact} runs on every server. Its new path: ${EX.behavior}.`, prompt: { question: `${EX.artifact} is on every server. Does every user now see the new path?`, options: ['Yes: deployed means visible', 'Yes, after the next restart', 'No: a switch decides who sees it'] } },
        { caption: `**Deployed:** ${EX.artifact} runs on ${EX.servers.join(', ')}. **Exposed:** nobody, because the flag ${EX.flag} is off.` },
        { caption: `**Hidden is still deployed.** ${EX.hidden_code}` },
        { caption: `The flag opens the path for a **labeled ${CO.small.share} cohort**: ${CO.small.who}. ${BO.name} opted in; ${ARI.name} did not.` },
        { caption: 'The flag carries a record: an **owner**, exposure and recovery conditions, the outcome to watch and a **retirement condition**.', principle: true },
      ] },
      { id: 'wider', label: `Same ${EX.artifact}; the cohort grows from ${CO.small.share} to ${CO.wide.share}`, short: `${CO.wide.share} cohort`, states: [
        { caption: `The ${CO.small.share} cohort stayed under the limit. Next: ${CO.wide.share} of users.`, prompt: { question: `The opt-in cohort looked fine. Is ${CO.wide.share} now safe?`, options: ['Watch again: others were never seen', `Yes: the ${CO.small.share} showed it works`, 'Yes: the artifact is the same'] } },
        { caption: `The opt-in users chose themselves. **Never observed:** ${EX.unseen_by_small.join(', ')}.` },
        { caption: `**At ${CO.wide.share}, ${OB.wide.percent}% of rebooks fail**, above the ${LIM}% limit: ${EX.wide_failure}.`, principle: true },
      ] },
      { id: 'limit', label: `The ${CO.wide.share} cohort crosses the ${LIM}% user-outcome limit`, short: 'Over the limit', states: [
        { caption: `${OB.wide.percent}% of rebook attempts fail. The flag record sets the limit at ${LIM}%.`, prompt: { question: 'The cohort is over the limit. What happens now?', options: ['Redeploy the previous artifact', 'Wait a week for more data', 'Follow the flag’s recovery condition'] } },
        { caption: `**The record already decides:** ${EX.response.action}. Exposure ends; deployment stays.` },
        { caption: `${cap(EX.response.next)}. A percentage alone would not have said what to do.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 228, { label: `${EX.artifact} on three servers, the ${EX.flag} flag, and twenty groups of users`, uid: api.uid });
      svg.classList.add('w10-map'); cue(api, svg, 'runtime-map');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const servers = EX.servers.map((name, i) => add(window.VC.node({ x: 0, y: 6 + i * 82, w: 240, h: 68, label: name, sub: `${EX.artifact} installed` }), `server-${name}`));
      const flagWrap = add(s('g', { class: 'rv' }));
      const flag = window.VC.node({ x: 380, y: 68, w: 320, h: 108, label: EX.flag, sub: 'off', cls: 'w10-flag' }); flagWrap.appendChild(flag); cue(api, flag, 'flag');
      const flagSub = flag.querySelector('.n-sub');
      EX.servers.forEach((_, i) => arrow(svg, { from: { x: 240, y: 40 + i * 82 }, to: { x: 376, y: 122 }, uid: api.uid }));
      const out = arrow(svg, { from: { x: 700, y: 122 }, to: { x: 834, y: 122 }, kind: 'violet', label: 'new path', uid: api.uid }); out.classList.add('rv', 'rv--draw'); cue(api, out, 'exposure-arrow');
      const dots = [];
      for (let i = 0; i < 20; i += 1) {
        const cx = 880 + (i % 5) * 80, cy = 28 + Math.floor(i / 5) * 54;
        const lab = i === BO_DOT ? BO.name : i === ARI_DOT ? ARI.name : '';
        const g = add(s('g', { class: 'w10-dot' }, [s('circle', { cx, cy, r: 21 }), text(cx, cy + 6, lab)]), lab ? `user-${lab}` : null);
        dots.push(g);
      }
      add(text(1040, 246, 'each circle is 5% of users', { class: 'legend-t' }), 'dot-legend');
      // the matrix and the flag record
      const COLS = ['off', 'small', 'wide'];
      const heads = ['', 'Flag off', `${CO.small.share} opt-in`, `${CO.wide.share} random`];
      const cellsBy = { off: [], small: [], wide: [] };
      const mRows = MATRIX_ROWS.map(([lab, fn], r) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, lab), ...COLS.map((c) => { const td = el('td', {}, fn(c)); cellsBy[c].push(td); return td; })]), `matrix-row-${r + 1}`));
      const headCells = heads.map((t) => el('th', {}, t));
      const matrix = cue(api, rv(card([title('Deployment, exposure and cohort'), el('table', { class: 'w10-table w10-table--tight', style: 'font-size:18px', 'aria-label': 'Deployment state, exposure state and cohort assumptions' }, [el('thead', {}, el('tr', {}, headCells)), el('tbody', {}, mRows)])])), 'matrix');
      const recDd = {};
      const record = cue(api, rv(card([title(`Flag record · ${EX.flag}`), el('dl', { class: 'w10-kv', style: 'grid-template-columns:150px minmax(0,1fr);font-size:17.5px' }, Object.entries(FR).flatMap(([k, val]) => { const dd = el('dd', {}, val); recDd[k] = dd; return [el('dt', { style: 'font-size:14.5px' }, k), dd]; }))])), 'flag-record');
      const st_ = cue(api, status(''), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, el('div', { class: 'w10-grid', style: 'grid-template-columns:minmax(0,1fr) 470px;gap:14px' }, [matrix, record]), st_]));
      return { servers, flagWrap, flag, flagSub, out, dots, cellsBy, headCells, matrix, record, recDd, st_, unseen: cellsBy.small[4], failSmall: cellsBy.small[3], failWide: cellsBy.wide[3] };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      // exposure level and visible columns
      let level = 'off', cols = [];
      if (id === 'dark') { level = st >= 3 ? 'small' : 'off'; cols = st >= 3 ? ['off', 'small'] : st >= 1 ? ['off'] : []; }
      if (id === 'wider') { level = st >= 2 ? 'wide' : 'small'; cols = st >= 2 ? ['off', 'small', 'wide'] : ['off', 'small']; }
      if (id === 'limit') { level = st >= 1 ? 'off' : 'wide'; cols = ['off', 'small', 'wide']; }
      show(h.flagWrap, id !== 'dark' || st >= 1);
      h.flagSub.textContent = flagState[level];
      h.flag.classList.toggle('is-violet', level !== 'off');
      show(h.out, level !== 'off');
      h.dots.forEach((d, i) => { const on = level === 'small' ? i === BO_DOT : level === 'wide' ? WIDE.includes(i) : false; d.classList.toggle('is-on', on); });
      h.servers.forEach((n) => n.classList.toggle('is-ok', id !== 'dark' || st >= 1));
      show(h.matrix, cols.length > 0);
      ['off', 'small', 'wide'].forEach((c, k) => {
        const on = cols.includes(c);
        h.headCells[k + 1].style.visibility = on ? 'visible' : 'hidden';
        h.cellsBy[c].forEach((td) => { td.style.visibility = on ? 'visible' : 'hidden'; td.classList.remove('is-bad', 'is-ok'); });
      });
      h.unseen.style.visibility = cols.includes('small') && (id !== 'dark') && (id !== 'wider' || st >= 1) ? 'visible' : 'hidden';
      h.unseen.classList.toggle('is-bad', id === 'wider' && st >= 1);
      h.failSmall.classList.add('is-ok');
      if (cols.includes('wide')) h.failWide.classList.add('is-bad');
      show(h.record, id !== 'dark' || st >= 4);
      Object.values(h.recDd).forEach((dd) => dd.classList.remove('is-focus', 'is-bad'));
      if (id === 'limit') h.recDd['recovery condition'].classList.add(st >= 1 ? 'is-focus' : 'is-bad');
      if (id === 'dark' && st === 4) h.recDd['retirement condition'].classList.add('is-focus');
      const n = EX.servers.length;
      const S = {
        dark: [[`${EX.artifact} is installed on ${n} of ${n} servers`, 'warn'], [`Deployed on ${n} of ${n} servers. Exposed to nobody: ${EX.flag} is off.`, 'ok'], [EX.hidden_code, 'warn'],
          [`${CO.small.share} cohort: ${OB.small.failed} of ${OB.small.attempts} rebook attempts failed (${OB.small.percent}%), under the ${LIM}% limit.`, 'ok'],
          [`Owner: ${FR.owner}. Retirement: ${FR['retirement condition']}.`, 'violet']],
        wider: [[`${CO.small.share} cohort: ${OB.small.percent}% of rebook attempts failed, under the ${LIM}% limit`, 'ok'], [`Never observed in the opt-in cohort: ${EX.unseen_by_small.join(', ')}`, 'warn'],
          [`${CO.wide.share} cohort: ${OB.wide.failed} of ${fmtInt(OB.wide.attempts)} rebook attempts failed (${OB.wide.percent}%), above the ${LIM}% limit`, 'bad']],
        limit: [[`${CO.wide.share} cohort: ${OB.wide.percent}% failing, above the ${LIM}% limit`, 'bad'], [`${cap(EX.response.action)}`, 'ok'], [`No redeploy is needed: ${EX.response.not_needed.split(': ')[1]}`, 'ok']],
      }[id][st];
      h.st_.set(S[0], S[1]);
      if (id === 'dark' && st === 3) glow(api, h.dots[BO_DOT], VIOLET);
      if (id === 'wider' && st === 2) WIDE.forEach((i, k) => changePulse(api, h.dots[i], k * 40));
      if (id === 'limit' && st === 1) glow(api, h.flag, GREEN);
    },
    print: [
      { title: 'Deployed to every server, exposed to a labeled cohort', condition: 'dark', state: 4, principle: true, note: `${EX.artifact} runs on ${EX.servers.join(', ')}. With ${EX.flag} off, nobody sees the new path, yet ${EX.hidden_code.charAt(0).toLowerCase()}${EX.hidden_code.slice(1)} The ${CO.small.share} cohort is ${CO.small.who}. Flag record: ${Object.entries(FR).map(([k, val]) => `${k}: ${val}`).join('; ')}.` },
      { title: `Changed: the cohort grows to ${CO.wide.share}`, condition: 'wider', state: 2, note: `The opt-in cohort never covered ${EX.unseen_by_small.join(', ')}. The ${CO.wide.share} cohort is ${CO.wide.who}. ${OB.wide.failed} of ${fmtInt(OB.wide.attempts)} rebook attempts fail (${OB.wide.percent}%), above the ${LIM}% limit: ${EX.wide_failure}. These are ${OB.label}.` },
      { title: 'Changed: the cohort crosses the limit', condition: 'limit', state: 2, note: `Recovery condition: ${FR['recovery condition']}. Response: ${EX.response.action}; ${EX.response.next}. No redeploy is needed: ${EX.response.not_needed.split(': ')[1]}.` },
    ],
  };

  // ------------------------------------------------------------------ 5. Recovery after release
  const TL = RC.timeline, RCH = RC.recovery_choices, FM = RC.formats, NN = RC.counts;
  const XS = [330, 590, 850, 1110];
  const recoverScene = {
    id: 'recover-after-release', role: 'anchor', heading: 'Does going back to v1 undo what v2 did?',
    lead: 'v2 ran for a while before an incident. Look at what it left behind before choosing how to recover.',
    principle: 'Recovery must account for state, compatibility, and external effects—not only the application version.',
    principleShort: 'Going back to old code leaves data and sent messages behind.',
    conditions: [
      { id: 'rollback', baseline: true, label: `v2 wrote ${NN.records} records in its own format and sent ${NN.notifications} emails; then an incident`, short: 'Roll back', states: [
        { caption: `v2 ran for a while, then an incident: ${RC.incident}.`, prompt: { question: 'Does going back to v1 restore the world before v2?', options: ['Yes: v1 is the previous artifact', 'No: records and sent emails stay', 'Yes, after a restart'] } },
        { caption: `**Stored state:** v1 reads ${FM.v1.fields}. The ${NN.records} new records hold ${FM.v2.fields}, so ${RC.rollback_plain.records.split(': ')[1]}.` },
        { caption: `**External effects:** ${RC.rollback_plain.notifications}. No version change reaches an inbox.` },
        { caption: `The recovery table names the prerequisite: **${RCH[0].prerequisite}**. Here it does not hold.`, principle: true },
      ] },
      { id: 'compatible', label: `A compatibility-preserving transition: v2 writes ${RC.compatible.v2_writes}`, short: 'Compatible', states: [
        { caption: 'The same release, prepared differently: v2 also writes the field v1 reads.', prompt: { question: 'v2 also writes duration_minutes. Can v1 take over safely?', options: ['Records yes, sent emails no', 'Completely: rollback restores all', 'No: rollback is never safe'] } },
        { caption: `v1 reads ${RC.compatible.v1_reads}: **${RC.compatible.records}**. The prerequisite now holds.` },
        { caption: `Rollback is now feasible for the code and the records. **${cap(RC.compatible.notifications)}.**`, principle: true },
      ] },
      { id: 'forward', label: `No transition was prepared: v1 cannot read the ${NN.records} new records`, short: 'No safe rollback', states: [
        { caption: `No transition was prepared, so v1 cannot read the ${NN.records} new records.`, prompt: { question: 'Rollback is unsafe here. What restores correct behavior?', options: [`Delete the ${NN.records} new records`, 'Roll back anyway, repair later', 'A checked fix, plus corrections'] } },
        { caption: `**Forward correction:** ${RC.forward.fix}, ${RC.forward.checked}. ${cap(RC.forward.records)}.` },
        { caption: `**Reconciliation:** ${RC.forward.reconcile}. Recovery covered the version, the records and the inbox.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 262, { label: 'Timeline of v2: running version, stored records and emails sent at four moments', uid: api.uid });
      svg.classList.add('w10-time'); cue(api, svg, 'timeline');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      add(s('line', { x1: 220, y1: 80, x2: 1250, y2: 80, class: 'axis' }));
      TL.forEach((ev, i) => {
        add(text(XS[i], 20, wrapLines(ev.event, 28), { class: 'ev-t', lineHeight: 21 }), `event-${i}`);
        add(s('circle', { cx: XS[i], cy: 80, r: 8, fill: i === 2 ? 'var(--bad)' : 'var(--accent)' }));
      });
      [['Running version', 130], ['Stored records', 186], ['Emails sent', 242]].forEach(([t, y]) => add(text(0, y + 6, t, { class: 'lane-t' })));
      const cellAt = (i, y, label, cls) => add(pill(XS[i], y, label, `w10-chipg ${cls}`, 'middle', 34), null);
      const V = [cellAt(0, 130, 'v2', 'is-warn'), cellAt(1, 130, 'v2', 'is-warn'), cellAt(2, 130, 'v2', 'is-bad'), cellAt(3, 130, '?', '')];
      const R = [cellAt(0, 186, '0 new', ''), cellAt(1, 186, `${NN.records} new format`, 'is-warn'), cellAt(2, 186, `${NN.records} new format`, 'is-warn'), cellAt(3, 186, '?', '')];
      const E = [cellAt(0, 242, '0', ''), cellAt(1, 242, `${NN.notifications} sent`, 'is-warn'), cellAt(2, 242, `${NN.notifications} sent`, 'is-warn'), cellAt(3, 242, '?', '')];
      cue(api, V[3], 'version-after'); cue(api, R[3], 'records-after'); cue(api, E[3], 'emails-after');
      // records and emails
      const fmtRow = (k, val, tagNode) => [el('span', { class: 'k' }, k), el('span', { class: 'w10-mono', style: 'font-size:18px' }, val), tagNode || el('span')];
      const v2Val = el('span', { class: 'w10-mono', style: 'font-size:18px' }, FM.v2.fields);
      const readTag = el('span', { class: 'w10-tag' }, '');
      const recCard = cue(api, card([title(`Stored records · ${NN.records} written by v2`), el('div', { class: 'w10-fmt' }, [...fmtRow('v1 reads', FM.v1.fields), el('span', { class: 'k' }, 'v2 writes'), v2Val, readTag])]), 'records-card');
      const actTag = el('span', { class: 'w10-tag' }, '');
      const mailCard = cue(api, card([title(`Emails already sent · ${NN.notifications}`), el('div', { class: 'w10-fmt' }, [...fmtRow('Sent', RC.email.sent), ...fmtRow('Intended', RC.email.intended, actTag)])]), 'emails-card');
      // the recovery table
      const metCells = RCH.map(() => el('td', {}, ''));
      const rRows = RCH.map((c, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, cap(c.choice)), el('td', {}, cap(c.prerequisite)), metCells[i], el('td', {}, cap(c.external_effects))]), `choice-${i + 1}`));
      const table = cue(api, rv(card([el('table', { class: 'w10-table w10-table--tight', style: 'font-size:19px', 'aria-label': 'Recovery choices with prerequisites and external effects' }, [thead(['Recovery choice', 'Prerequisite', 'Holds here?', 'External effects']), el('tbody', {}, rRows)])])), 'recovery-table');
      const st_ = cue(api, status(''), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, el('div', { class: 'w10-grid w10-two' }, [recCard, mailCard]), table, st_]));
      return { V, R, E, v2Val, readTag, actTag, metCells, rRows, table, st_, recCard, mailCard };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      const setCell = (g, label, kind) => { g.setLabel(label); g.setAttribute('class', `w10-chipg${kind ? ` is-${kind}` : ''}`); };
      const after = {
        rollback: [['?', ''], ['v1', 'bad'], ['v1', 'bad'], ['v1', 'bad']][st],
        compatible: [['?', ''], ['v1', 'ok'], ['v1', 'ok']][st],
        forward: [['?', ''], ['v2.1', 'ok'], ['v2.1', 'ok']][st],
      }[id];
      setCell(h.V[3], after[0], after[1]);
      const rec = id === 'rollback' ? (st >= 1 ? [`${NN.records} unreadable`, 'bad'] : ['?', '']) : id === 'compatible' ? (st >= 1 ? [`${NN.records} readable`, 'ok'] : ['?', '']) : (st >= 1 ? [`${NN.records} as written`, 'ok'] : ['?', '']);
      setCell(h.R[3], rec[0], rec[1]);
      const mail = id === 'rollback' ? (st >= 2 ? [`${NN.notifications} still sent`, 'bad'] : ['?', '']) : id === 'compatible' ? (st >= 2 ? [`${NN.notifications} need notices`, 'warn'] : ['?', '']) : (st >= 2 ? [`${NN.notifications} corrected`, 'ok'] : ['?', '']);
      setCell(h.E[3], mail[0], mail[1]);
      h.v2Val.textContent = id === 'compatible' ? FM.v2_compatible.fields : FM.v2.fields;
      const readable = id === 'compatible';
      h.readTag.textContent = st >= 1 ? (readable ? 'v1 can read them' : 'v1 cannot read them') : '';
      h.readTag.className = `w10-tag${st >= 1 ? (readable ? ' w10-tag--ok' : ' w10-tag--bad') : ''}`;
      h.readTag.hidden = st < 1 || id === 'forward' && st < 1;
      if (id === 'forward' && st >= 1) { h.readTag.textContent = 'v2.1 reads them'; h.readTag.className = 'w10-tag w10-tag--ok'; }
      h.actTag.hidden = st < 2;
      h.actTag.textContent = id === 'rollback' ? 'cannot be unsent' : id === 'compatible' ? 'correction needed' : `${NN.notifications} notices sent`;
      h.actTag.className = `w10-tag ${id === 'rollback' ? 'w10-tag--bad' : id === 'compatible' ? 'w10-tag--warn' : 'w10-tag--ok'}`;
      const tableAt = { rollback: 3, compatible: 2, forward: 2 }[id];
      show(h.table, st >= tableAt);
      const MET = { rollback: [false, null], compatible: [true, null], forward: [false, true] }[id];
      h.metCells.forEach((td, i) => { const m = MET[i]; td.replaceChildren(...(m === null ? [mark('skip'), 'not needed here'] : [mark(m ? 'ok' : 'bad'), m ? 'yes' : 'no'])); td.className = m === false ? 'is-bad' : m ? 'is-ok' : ''; });
      h.rRows.forEach((tr, i) => { tr.className = st >= tableAt && ((id === 'forward' && i === 1) || (id !== 'forward' && i === 0)) ? 'is-focus' : ''; });
      h.recCard.classList.toggle('is-bad', id === 'rollback' && st >= 1); h.recCard.classList.toggle('is-ok', id !== 'rollback' && st >= 1);
      h.mailCard.classList.toggle('is-bad', id === 'rollback' && st >= 2); h.mailCard.classList.toggle('is-ok', id === 'forward' && st >= 2);
      const S = {
        rollback: [[`Incident: ${RC.incident}`, 'bad'], [cap(RC.rollback_plain.records), 'bad'], [cap(RC.rollback_plain.notifications), 'bad'], [`Roll back to v1 needs: ${RCH[0].prerequisite}. Not met.`, 'bad']],
        compatible: [[`v2 writes ${RC.compatible.v2_writes}`, 'warn'], [cap(RC.compatible.records), 'ok'], [cap(RC.compatible.notifications), 'warn']],
        forward: [[`v1 cannot read the ${NN.records} new records`, 'bad'], [`${cap(RC.forward.fix)}, ${RC.forward.checked}`, 'ok'], [cap(RC.forward.reconcile), 'ok']],
      }[id][st];
      h.st_.set(S[0], S[1]);
      if (st === 1) glow(api, h.R[3], id === 'rollback' ? RED : GREEN);
      if (st === 2) glow(api, h.E[3], id === 'forward' ? GREEN : RED);
    },
    print: [
      { title: 'Before and after: rolling back to v1', condition: 'rollback', state: 3, principle: true, note: `${TL.map((e) => `t${e.t}: ${e.event}`).join('; ')}. The incident: ${RC.incident} (sent “${RC.email.sent}”, intended “${RC.email.intended}”). After rolling back, ${RC.rollback_plain.records}; ${RC.rollback_plain.notifications}.` },
      { title: 'Changed: a compatibility-preserving transition', condition: 'compatible', state: 2, note: `${cap(RC.changed_condition)}: v2 writes ${RC.compatible.v2_writes}; v1 reads ${RC.compatible.v1_reads}. ${cap(RC.compatible.records)}; ${RC.compatible.notifications}.` },
      { title: 'Where rollback is unsafe: forward correction and reconciliation', condition: 'forward', state: 2, note: `${cap(RC.forward.fix)}, ${RC.forward.checked}. ${cap(RC.forward.records)}. Reconciliation: ${RC.forward.reconcile}. Recovery choices: ${RCH.map((c) => `${c.choice} (prerequisite: ${c.prerequisite}; ${c.external_effects})`).join('; ')}.` },
    ],
  };

  // ------------------------------------------------------------------ 6. Delivery measures
  const EV = DL.events, EXP = DL.expected, SPL = DM.bookkeeping_split, MS = DM.snippets[0];
  const SPLIT_EXP = MS.cases.find((c) => c.args[0].length !== EV.length).expected;
  const DEF = Object.fromEntries(DM.definitions.rows.map((r) => [r.name, r.counts]));
  const FAILED = EV.filter((e) => e.failed_requires_intervention), REWORK = EV.filter((e) => e.unplanned_incident_rework);
  const RECOV = FAILED.map((e) => e.failed_deployment_recovery_minutes);
  const sortedLeads = (evs) => evs.map((e) => e.change_lead_time_hours).sort((a, b) => a - b);
  const SPLIT_EVENTS = EV.flatMap((e) => (e.id === SPL.split ? SPL.into.map((sid) => ({ ...e, id: sid, change_lead_time_hours: SPL.lead_time_hours })) : [e]));
  function measureValues(split) {
    const evs = split ? SPLIT_EVENTS : EV, n = evs.length, days = DL.window_days, ld = sortedLeads(evs), mid = [ld[n / 2 - 1], ld[n / 2]];
    const ex = split ? SPLIT_EXP : { deployments: EXP.deployment_frequency_per_7_days, per_day: EXP.deployment_frequency_per_day, median_lead_time_hours: EXP.median_change_lead_time_hours, change_fail_rate: EXP.change_fail_rate, deployment_rework_rate: EXP.deployment_rework_rate, median_recovery_minutes: EXP.median_failed_deployment_recovery_minutes };
    return [
      { name: 'Deployment frequency', val: `${ex.deployments} per ${days} days`, calc: `${ex.deployments} ÷ ${days} days ≈ ${ex.per_day.toFixed(2)} a day` },
      { name: 'Change lead time', val: `${ex.median_lead_time_hours} h`, calc: `median of ${n}: (${mid[0]} + ${mid[1]}) ÷ 2` },
      { name: 'Change fail rate', val: fmtPct(ex.change_fail_rate), calc: `${FAILED.map((e) => e.id).join(', ')}: ${FAILED.length} ÷ ${n}`, cls: 'is-fail' },
      { name: 'Deployment rework rate', val: fmtPct(ex.deployment_rework_rate), calc: `${REWORK.map((e) => e.id).join(', ')}: ${REWORK.length} ÷ ${n}`, cls: 'is-rework' },
      { name: 'Failed deployment recovery time', val: `${ex.median_recovery_minutes} min`, calc: `median of ${RECOV.join(' and ')}` },
    ];
  }
  const BASE_M = measureValues(false), SPLIT_M = measureValues(true);
  const measuresScene = {
    id: 'delivery-measures', role: 'bridge', heading: 'Do more deployments mean better delivery?',
    lead: `Compute five measures from ${EV.length} deployment records, with the window and every denominator in view.`,
    principle: 'Measures support improvement when their definitions and consequences remain visible.',
    principleShort: 'Count with clear definitions, and never chase one number alone.',
    conditions: [
      { id: 'measures', baseline: true, label: `${EV.length} deployments of ${DL.service_count} service in a ${DL.window_days}-day window`, short: 'Ten records', states: [
        { caption: `${EV.length} deployments of one service in one ${DL.window_days}-day window. Five measures, computed in the open.`, prompt: { question: 'Another team reports twice as many deployments. Is its delivery better?', options: ['Yes: more deployments, faster delivery', 'Compare all five, with definitions', 'Yes, if its fail rate is lower too'] } },
        { caption: 'Each row is one deployment record: its lead time, whether it failed and needed intervention, whether it was unplanned rework, and the recovery time.' },
        { caption: `**Deployment frequency:** ${BASE_M[0].val}. **Change lead time:** the median of ${EV.length} lead times, ${BASE_M[1].val}.` },
        { caption: `**Different numerators:** ${FAILED.map((e) => e.id).join(' and ')} failed and needed intervention; ${REWORK.map((e) => e.id).join(' and ')} were unplanned repairs after an incident. Each rate is ${FAILED.length} of ${EV.length}.` },
        { caption: `**Failed deployment recovery time** uses only the failed deployments: ${RECOV.join(' and ')} minutes, median ${BASE_M[4].val}. Five results, side by side.`, principle: true },
      ] },
      { id: 'split', label: `A labeled variant: ${SPL.split} is recorded as ${SPL.into.length} bookkeeping deployments of the same change`, short: 'Bookkeeping split', states: [
        { caption: `A labeled variant: ${SPL.split} is recorded as ${SPL.into.length} deployments of the same change.`, prompt: { question: `${SPL.split} becomes ${SPL.into.join(', ')}. What improves?`, options: ['Only the numbers: users get the same', 'Delivery: more often, fewer failures', 'Nothing in the numbers changes'] } },
        { caption: `${SPL.note} The count rises to ${SPLIT_EXP.deployments}.` },
        { caption: `Frequency rises and both rates fall to ${fmtPct(SPLIT_EXP.change_fail_rate)}, yet users received exactly the same change. **The numbers moved; the delivery did not.**`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const win = el('span', {}, '');
      const bar = ruleBar(api, 'window', 'WINDOW', '');
      bar.replaceChild(win, bar.lastChild);
      const rowOf = (e, extra) => {
        const tr = el('tr', { class: `${e.failed_requires_intervention ? 'is-fail' : ''}${e.unplanned_incident_rework ? ' is-rework' : ''}` }, [
          el('th', { scope: 'row', class: 'w10-mono' }, e.id), el('td', { class: 'num lead' }, String(e.change_lead_time_hours)),
          el('td', { class: 'f' }, e.failed_requires_intervention ? 'yes' : ''), el('td', { class: 'r' }, e.unplanned_incident_rework ? 'yes' : ''),
          el('td', { class: 'num' }, e.failed_deployment_recovery_minutes == null ? '' : String(e.failed_deployment_recovery_minutes))]);
        tr.dataset.kind = extra;
        return cue(api, tr, `record-${e.id}`);
      };
      const baseRows = EV.map((e) => rowOf(e, 'base'));
      const splitRows = SPLIT_EVENTS.filter((e) => SPL.into.includes(e.id)).map((e) => rowOf(e, 'split'));
      const at = EV.findIndex((e) => e.id === SPL.split);
      const allRows = [...baseRows.slice(0, at + 1), ...splitRows, ...baseRows.slice(at + 1)];
      const table = cue(api, card([el('table', { class: 'w10-table w10-events', 'aria-label': 'Deployment records in the window' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Deployment'), el('th', { class: 'num' }, 'Lead time (h)'), el('th', {}, 'Failed, needed intervention'), el('th', {}, 'Unplanned rework'), el('th', { class: 'num' }, 'Recovery (min)')])), el('tbody', {}, allRows)])]), 'records');
      const limits = cue(api, rv(el('div', { class: 'w10-note w10-note--violet', style: 'font-size:18px' }, DM.limits.join(' '))), 'limits');
      const splitNote = cue(api, rv(el('div', { class: 'w10-note w10-note--warn', style: 'font-size:18px' }, `${SPL.note} User value is unchanged.`)), 'split-note');
      const cards = BASE_M.map((m, i) => {
        const val = el('div', { class: 'val' }, '?'), was = el('span', { class: 'w10-was' }, ''), calc = el('div', { class: 'calc' }, '');
        const node = cue(api, el('div', { class: `w10-measure ${m.cls || ''}` }, [el('div', { class: 'nm' }, m.name), el('div', { class: 'res' }, [el('div', {}, [val, was]), calc]), el('div', { class: 'df' }, cap(DEF[m.name]))]), `measure-${i + 1}`);
        return { node, val, was, calc };
      });
      const src = el('p', { class: 'w10-small', style: 'font-size:15.5px' }, `Measure names and meanings: DORA (${DM.definitions.source}). The deployment records are simulated teaching values.`);
      stage.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:580px minmax(0,1fr);gap:16px;height:100%' }, [
        el('div', { class: 'w10-stack', style: 'gap:10px' }, [bar, table, limits, splitNote]),
        el('div', { class: 'w10-stack', style: 'gap:8px' }, [...cards.map((c) => c.node), src]),
      ]));
      return { win, baseRows, splitRows, table, limits, splitNote, cards };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state, split = id === 'split' && st >= 1;
      const n = split ? SPLIT_EVENTS.length : EV.length;
      h.win.textContent = `${DL.window_days} days · ${DL.service_count} service · ${n} deployments`;
      const rowsOn = id === 'split' || st >= 1;
      h.baseRows.forEach((tr) => { tr.hidden = !rowsOn || (split && tr.querySelector('th').textContent === SPL.split); });
      h.splitRows.forEach((tr) => { tr.hidden = !split; tr.classList.toggle('is-focus', split); });
      const focusLead = id === 'measures' && st === 2;
      [...h.baseRows, ...h.splitRows].forEach((tr) => {
        tr.querySelector('.lead').classList.toggle('hl', focusLead);
        const fail = tr.classList.contains('is-fail'), rew = tr.classList.contains('is-rework');
        tr.classList.toggle('is-bad', id === 'measures' && st === 3 && fail);
        tr.classList.toggle('is-violet', id === 'measures' && st === 3 && rew);
        if (id === 'measures' && st === 4) tr.classList.toggle('is-bad', fail);
      });
      const shownUpTo = id === 'split' ? 5 : [0, 0, 2, 4, 5][st];
      const M = id === 'split' && st >= 2 ? SPLIT_M : BASE_M;
      h.cards.forEach((c, i) => {
        const on = i < shownUpTo;
        c.val.textContent = on ? M[i].val : '?';
        c.calc.textContent = on ? M[i].calc : '';
        const changed = id === 'split' && st >= 2 && SPLIT_M[i].val !== BASE_M[i].val;
        c.was.textContent = changed ? BASE_M[i].val : '';
        c.node.classList.toggle('is-changed', changed);
        c.node.classList.toggle('is-focus', id === 'measures' && ((st === 2 && i < 2) || (st === 3 && (i === 2 || i === 3)) || (st === 4 && i === 4)));
      });
      show(h.limits, id === 'measures' && st >= 4); h.limits.hidden = id !== 'measures';
      show(h.splitNote, split); h.splitNote.hidden = id !== 'split';
      if (id === 'measures' && st >= 2 && st <= 4) { const from = [0, 0, 0, 2, 4][st], to = [0, 0, 2, 4, 5][st]; for (let i = from; i < to; i += 1) changePulse(api, h.cards[i].node, (i - from) * 140); }
      if (id === 'split' && st === 2) h.cards.forEach((c, i) => { if (SPLIT_M[i].val !== BASE_M[i].val) glow(api, c.node, VIOLET); });
    },
    print: [
      { title: `${EV.length} deployment records and five results`, condition: 'measures', state: 4, principle: true, note: `Window: ${DL.window_days} days, ${DL.service_count} service, ${EV.length} deployments. ${BASE_M.map((m) => `${m.name}: ${m.val} (${m.calc})`).join('; ')}. ${DM.limits.join(' ')}` },
      { title: `Labeled variant: ${SPL.split} split into ${SPL.into.length} bookkeeping deployments`, condition: 'split', state: 2, note: `${SPL.note} ${SPLIT_M.map((m, i) => `${m.name}: ${m.val}${m.val !== BASE_M[i].val ? ` (was ${BASE_M[i].val})` : ''}`).join('; ')}. User value is unchanged: the same change reached users once.` },
    ],
  };

  // ------------------------------------------------------------------ 7. Feedback after release
  const SINGLE = FB.requests.single, WEEKV = FB.requests.week, PM = FB.production_mix, TM = FB.test_mix, RS = FB.response_seconds;
  const feedbackScene = {
    id: 'feedback-after-release', role: 'bridge', heading: 'What happens when real traffic differs from the test workload?',
    lead: `${FB.release} passed its checks. Production sends it requests the checks never ran.`,
    principle: 'Production feedback can refine the evidence model without making earlier checks pointless.',
    principleShort: 'Real use teaches new checks; the old ones still count.',
    conditions: [
      { id: 'observe', baseline: true, label: `${FB.release} in production; real traffic includes week-view searches`, short: 'Real traffic', states: [
        { caption: `${FB.release} passed its checks and is in production. Real traffic arrives.`, prompt: { question: 'Production sends a search the tests never ran, and it is slow. What now?', options: ['Drop the earlier checks: they missed it', 'Treat the pipeline as broken', 'New check, revised assumption'] } },
        { caption: `**Test workload:** ${TM[SINGLE]}% single-day searches. **Production:** ${PM[SINGLE]}% single-day and ${PM[WEEKV]}% week-view searches.` },
        { caption: `**The slow path:** ${FB.slow_path}. Week views take about ${RS[WEEKV]} s, single days about ${RS[SINGLE]} s (simulated).` },
        { caption: `The observation flows back: **${FB.new_check}**, and the assumption “${FB.assumption.before}” becomes “${FB.assumption.after}”.`, principle: true },
      ] },
      { id: 'mix', label: `Same artifact ${FB.release}, same settings; only the workload mix changes`, short: 'Only the mix', states: [
        { caption: 'Same artifact, same settings. Only the mix of requests changes.', prompt: { question: 'Which evidence separates code, configuration and demand?', options: ['The artifact digest alone', 'Runs that change one factor', 'The same tests, run again'] } },
        { caption: `Vary **${FB.distinguish[0].vary}**, keep ${FB.distinguish[0].keep}: ${FB.distinguish[0].shows}.` },
        { caption: 'Each run changes one factor. Together they separate a code effect, a configuration effect and a demand effect.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 200, { label: 'The release loop: requirements and assumptions, checks, release, production observations, and back', uid: api.uid });
      svg.classList.add('w10-loop'); cue(api, svg, 'loop');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const boxes = FB.loop.map((t, i) => add(window.VC.node({ x: i * 330, y: 6, w: 274, h: 96, label: wrapLines(t, 21) }), `stage-${i + 1}`));
      for (let i = 0; i < 3; i += 1) arrow(svg, { from: { x: i * 330 + 274, y: 54 }, to: { x: i * 330 + 328, y: 54 }, uid: api.uid });
      const back1 = arrow(svg, { from: { x: 1127, y: 102 }, via: [{ x: 1127, y: 154 }, { x: 467, y: 154 }], to: { x: 467, y: 105 }, kind: 'violet', label: 'new representative check', uid: api.uid });
      const back2 = arrow(svg, { from: { x: 1060, y: 102 }, via: [{ x: 1060, y: 190 }, { x: 137, y: 190 }], to: { x: 137, y: 105 }, kind: 'violet', label: 'revised assumption', uid: api.uid });
      [back1, back2].forEach((a, i) => { a.classList.add('rv', 'rv--draw'); cue(api, a, `feedback-${i + 1}`); });
      // the mix and the response times
      const barRow = (lab, mix) => el('div', { class: 'w10-bar' }, [el('span', { class: 'lbl' }, lab), el('div', { class: 'track' }, [
        el('div', { class: 'seg single', style: `width:${mix[SINGLE]}%` }, `${mix[SINGLE]}% single-day`), ...(mix[WEEKV] ? [el('div', { class: 'seg week', style: `width:${mix[WEEKV]}%` }, `${mix[WEEKV]}% week-view`)] : [])])]);
      const prodBar = rv(barRow('Production', PM));
      const mixCard = cue(api, card([title('Request mix'), el('div', { class: 'w10-stack', style: 'gap:8px;height:auto' }, [barRow('Test workload', TM), prodBar])]), 'mix');
      const rtRow = (lab, sec, slow) => el('div', { class: 'w10-bar' }, [el('span', { class: 'lbl' }, lab), el('div', { style: 'display:flex;align-items:center;gap:10px' }, [el('div', { class: `w10-time-bar${slow ? ' is-slow' : ''}`, style: `width:${Math.round((sec / RS[WEEKV]) * 220)}px` }), el('b', { class: 'w10-nw' }, `${sec} s`)])]);
      const rtCard = cue(api, rv(card([title(`Typical response · ${RS.label}`), el('div', { class: 'w10-stack', style: 'gap:8px;height:auto' }, [rtRow('Single-day', RS[SINGLE], false), rtRow('Week-view', RS[WEEKV], true)])])), 'response-times');
      const assume = cue(api, rv(card([title('What flows back'), el('dl', { class: 'w10-kv', style: 'grid-template-columns:200px minmax(0,1fr);font-size:19px' }, [
        el('dt', {}, 'New check'), el('dd', {}, cap(FB.new_check)), el('dt', {}, 'Assumption before'), el('dd', { style: 'text-decoration:line-through;color:var(--text-soft)' }, FB.assumption.before),
        el('dt', {}, 'Assumption now'), el('dd', { class: 'is-focus' }, FB.assumption.after), el('dt', {}, 'Earlier checks'), el('dd', {}, FB.earlier_checks)])])), 'flows-back');
      const obsPanel = el('div', { class: 'w10-stack', 'data-cond': 'observe', style: 'gap:10px;height:auto' }, [el('div', { class: 'w10-grid', style: 'grid-template-columns:minmax(0,1fr) 520px;gap:14px' }, [mixCard, rtCard]), assume]);
      // the one-factor comparison
      const fRows = FB.factors.map((f, i) => cue(api, el('tr', { class: f.before === f.after ? '' : 'is-focus' }, [el('th', { scope: 'row' }, f.factor), el('td', {}, f.before), el('td', {}, f.after), el('td', {}, f.before === f.after ? [mark('ok'), 'same'] : [mark('part'), 'changed'])]), `factor-${i + 1}`));
      const fCard = cue(api, card([title('What changed between the test run and production'), el('table', { class: 'w10-table', style: 'font-size:19.5px' }, [thead(['Factor', 'Test run', 'Production', '']), el('tbody', {}, fRows)])]), 'factors');
      const dRows = FB.distinguish.map((d, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, cap(d.vary)), el('td', {}, d.keep), el('td', {}, d.shows)])), `run-${i + 1}`));
      const dCard = cue(api, card([title('Runs that change one factor'), el('table', { class: 'w10-table', style: 'font-size:19.5px' }, [thead(['Vary', 'Keep', 'What it shows']), el('tbody', {}, dRows)])]), 'one-factor-runs');
      const mixPanel = el('div', { class: 'w10-stack', 'data-cond': 'mix', style: 'gap:10px;height:auto' }, [fCard, dCard]);
      const st_ = cue(api, status(''), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, obsPanel, mixPanel, st_]));
      return { boxes, back1, back2, prodBar, rtCard, assume, dRows, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      h.boxes.forEach((b, i) => { b.classList.remove('is-ok', 'is-now', 'is-violet'); if (i < 3) b.classList.add('is-ok'); });
      if (id === 'observe') {
        if (st >= 1) h.boxes[3].classList.add('is-now');
        show(h.prodBar, st >= 1); show(h.rtCard, st >= 2); show(h.assume, st >= 3);
        show(h.back1, st >= 3); show(h.back2, st >= 3);
        if (st >= 3) { h.boxes[0].classList.add('is-violet'); h.boxes[1].classList.add('is-violet'); }
        const S = [[`${FB.release} in production`, 'warn'], [`Production sends ${PM[WEEKV]}% week-view searches; the test workload sent ${TM[WEEKV]}%`, 'warn'], [`Week-view searches take about ${RS[WEEKV]} s (simulated)`, 'bad'], [FB.earlier_checks, 'ok']][st];
        h.st_.set(S[0], S[1]);
        if (st === 2) glow(api, h.rtCard, AMBER);
        if (st === 3) glow(api, h.assume, VIOLET);
      } else {
        h.boxes[3].classList.add('is-now');
        show(h.back1, false); show(h.back2, false);
        h.dRows.forEach((r, i) => show(r, st >= (i === 0 ? 1 : 2)));
        const S = [['Same artifact, same settings, different mix', 'warn'], [cap(FB.distinguish[0].shows), 'ok'], ['Three runs, one changed factor each', 'ok']][st];
        h.st_.set(S[0], S[1]);
        if (st === 2) h.dRows.slice(1).forEach((r, i) => changePulse(api, r, i * 140));
      }
    },
    print: [
      { title: 'Release, observation, improved check', condition: 'observe', state: 3, principle: true, note: `The test workload: ${TM[SINGLE]}% ${SINGLE}. Production: ${PM[SINGLE]}% ${SINGLE}, ${PM[WEEKV]}% ${WEEKV}. The slow path: ${FB.slow_path}; ${RS.label}: about ${RS[WEEKV]} s against ${RS[SINGLE]} s. Back into the loop: ${FB.new_check}; the assumption “${FB.assumption.before}” becomes “${FB.assumption.after}”. ${FB.earlier_checks}` },
      { title: 'Changed: only the workload mix', condition: 'mix', state: 2, note: `${FB.distinguish.map((d) => `Vary ${d.vary}, keep ${d.keep}: ${d.shows}.`).join(' ')}` },
    ],
  };

  // ------------------------------------------------------------------ 8. Release rationale
  const REC = RR.record, VAR = RR.variant;
  const GROUPS = [[0, 1], [2, 3, 4], [5, 6, 7]];
  const rationaleScene = {
    id: 'release-rationale', role: 'bridge', heading: 'What does a release decision need beyond green checks?',
    lead: `One short record for ${A1}: what it changes, what was checked, who is affected and how to recover.`,
    principle: 'Release readiness is an evidence-based decision under stated risk, not a decorative status badge.',
    principleShort: 'Ready means you know the risks and how to recover.',
    conditions: [
      { id: 'record', baseline: true, label: `The release record for ${A1}`, short: 'The record', states: [
        { caption: `${A1} passed every check. The person deciding the release reads this record first.`, prompt: { question: `Every check on ${A1} passed. What else does the release decision need?`, options: ['Users affected, risks, how to recover', 'Nothing: green means ready', 'The same checks, run once more'] } },
        { caption: '**What changes and what was checked:** the intended behavior, and the exact artifact with its source and lock.' },
        { caption: '**Who is affected and what could break:** the affected users, compatibility with stored data, and the known limitations.' },
        { caption: `**How to watch and how to recover:** the exposure plan, the monitoring question and the recovery plan. Decision: **${RR.decision}**.`, principle: true },
      ] },
      { id: 'no-recovery', label: 'Same checks; the release also changes the stored format, so rollback is not safe', short: 'No safe rollback', states: [
        { caption: 'Same artifact, same checks. Only the recovery situation changes.', prompt: { question: 'Rollback is no longer safe. What changes in the decision?', options: ['Nothing: the tests are unchanged', 'More evidence, a smaller first cohort', 'Release to all, fix forward if needed'] } },
        { caption: `**${Object.keys(VAR.changes).length} rows change:** ${Object.keys(VAR.changes).map((k) => k.toLowerCase()).join(', ')}. The checked artifact and its tests stay as they were.` },
        { caption: `**More evidence before exposure:** ${VAR.added_evidence.length} added items. Decision: **${VAR.decision}**.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const vals = {};
      const cells = REC.flatMap((r, i) => {
        const f = el('div', { class: 'f' }, r.field), val = el('div', { class: 'v' }, cap(r.value));
        vals[r.field] = { val, f, i };
        cue(api, val, `field-${i + 1}`);
        return [f, val];
      });
      const recordCard = cue(api, card([title(`Release record · ${A1}`), el('div', { class: 'w10-record' }, cells)]), 'record');
      const badge = cue(api, el('div', { class: 'w10-badge', style: 'font-size:23px' }, [el('span', { class: 'w10-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, `${A1} · ${G.opening.badge}`)]), 'green-badge');
      const decision = cue(api, rv(status('', 'ok')), 'decision');
      const same = cue(api, rv(el('div', { class: 'w10-note w10-note--ok' }, `Unchanged: ${REC[1].value}.`)), 'checks-unchanged');
      const added = cue(api, rv(card([title('Evidence added before exposure'), el('ul', { class: 'w10-list' }, VAR.added_evidence.map((t) => el('li', {}, [mark('part'), cap(t)])))])), 'added-evidence');
      stage.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:minmax(0,1fr) 440px;gap:16px;height:100%' }, [
        el('div', { class: 'w10-stack' }, [recordCard]),
        el('div', { class: 'w10-stack', style: 'gap:12px' }, [badge, same, added, decision]),
      ]));
      return { vals, decision, same, added };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state, base = id === 'record';
      REC.forEach((r, i) => {
        const { val, f } = h.vals[r.field];
        const group = GROUPS.findIndex((g) => g.includes(i));
        const on = base ? st >= group + 1 : true;
        [val, f].forEach((n) => { n.style.visibility = on ? 'visible' : 'hidden'; });
        const changed = !base && st >= 1 && VAR.changes[r.field];
        val.textContent = cap(changed ? VAR.changes[r.field] : r.value);
        val.className = `v${changed ? (r.field === 'Exposure plan' ? ' is-warn' : ' is-bad') : ''}`;
      });
      show(h.same, !base && st >= 1);
      show(h.added, !base && st >= 2);
      const decided = base ? st >= 3 : st >= 2;
      show(h.decision, decided);
      if (decided) h.decision.set(base ? `Decision: ${RR.decision}` : `Decision: ${VAR.decision}`, base ? 'ok' : 'warn');
      if (base && st >= 1 && st <= 3) GROUPS[st - 1].forEach((i, k) => changePulse(api, h.vals[REC[i].field].val, k * 120));
      if (!base && st === 1) Object.keys(VAR.changes).forEach((k) => glow(api, h.vals[k].val, RED));
    },
    print: [
      { title: `The release record for ${A1}`, condition: 'record', state: 3, principle: true, note: `${REC.map((r) => `${r.field}: ${r.value}${/[?.]$/.test(r.value) ? '' : '.'}`).join(' ')} Decision: ${RR.decision}.` },
      { title: 'Changed: no safe rollback', condition: 'no-recovery', state: 2, note: `${Object.entries(VAR.changes).map(([k, val]) => `${k}: ${val}`).join('. ')}. Added evidence: ${VAR.added_evidence.map((x, i) => `(${i + 1}) ${x}`).join(' ')} Decision: ${VAR.decision}. The tests did not change; the risk did.` },
    ],
  };

  const SCENES = [gatesScene, lanesScene, artifactScene, exposureScene, recoverScene, measuresScene, feedbackScene, rationaleScene];
  SCENES.forEach((sc) => sc.conditions.forEach((c) => c.states.forEach((st) => { if (st.caption) st.caption = protectIds(st.caption); })));
  SCENES.forEach(instantConditionChange);
  const CHECKS = [   // plan Section 8, questions 1 to 5, and the answered transfer question (fixtures transfer_checks.w10)
    { q: 'What is the distinction between continuous delivery and continuous deployment here?', a: 'A releasable state with an explicit production decision versus automatic production deployment of changes that pass the declared gates.' },
    { q: 'Why keep configuration visible when promoting one artifact?', a: 'Configuration can change behavior independently of artifact identity.' },
    { q: 'What is the change fail rate in the ten-deployment fixture?', a: 'Two of ten deployments required immediate intervention, so the rate is 20%.' },
    { q: 'Does a notification already delivered disappear after code rollback?', a: 'No. External effects need their own reconciliation or compensating behavior.' },
    { q: 'Why can the same artifact require new release evidence under different settings?', a: 'Configuration, identity, permissions and dependencies can change behavior even when the artifact digest stays fixed.' },
    { q: TRANSFER.question, a: TRANSFER.answer },
  ];
  const principles = {
    kind: 'page', id: 'principles', heading: 'Eight principles, six checks',
    lead: 'Decide your answer, then open each check. The final question applies the same reasoning outside room booking.', printRole: 'Principles and checks',
    build(body, api) {
      const attrs = (sc) => (api.record ? { class: 'principle-card', role: 'link', tabindex: '0', onclick: () => { location.hash = `#/${sc.id}`; }, onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; }, style: 'text-decoration:none;color:inherit;padding:9px 15px;cursor:pointer' }
        : { class: 'principle-card', href: `#/${sc.id}`, style: 'text-decoration:none;color:inherit;padding:9px 15px' });
      const cards = el('div', { class: 'principle-grid', style: 'gap:9px' }, SCENES.map((sc, i) => cue(api, el('a', attrs(sc), [el('span', { class: 'pc-num' }, `${i + 1} · ${sc.role}`), el('span', { class: 'pc-text', style: 'font-size:17px' }, sc.principle), el('span', { class: 'pc-short', style: 'font-size:15.5px' }, sc.principleShort)]), `principle-${i + 1}`)));
      const qa = el('ol', { class: 'qa-list', style: 'margin-top:8px;grid-template-columns:1fr 1fr;max-width:1560px' }, CHECKS.map((item, i) => {
        const answerNode = el('p', { class: 'qa-a', id: `w10-answer-${i + 1}`, hidden: '', style: 'font-size:15.5px;line-height:1.26' }, item.a);
        const button = cue(api, el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': answerNode.id, style: 'font-size:17px' }, [el('span', {}, `${i + 1}. ${item.q}`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+')]), `question-${i + 1}`);
        button.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') === 'true'; button.setAttribute('aria-expanded', String(!open)); answerNode.hidden = open; });
        return el('li', { class: 'qa-item', style: 'padding:5px 12px' }, [button, answerNode]);
      }));
      body.append(cards, qa);
      body.reset = () => body.querySelectorAll('.qa-q').forEach((button) => { button.setAttribute('aria-expanded', 'false'); document.getElementById(button.getAttribute('aria-controls')).hidden = true; });
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('h3', {}, 'Principles'), el('div', { class: 'principle-grid' }, SCENES.map((sc, i) => el('div', { class: 'principle-card' }, [el('span', { class: 'pc-num' }, String(i + 1)), el('span', { class: 'pc-text' }, sc.principle), el('span', { class: 'pc-short' }, `In short: ${sc.principleShort}`), el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`)]))),
        el('h3', {}, 'Checks: decide before reading the answer'), el('ol', { class: 'print-qa' }, CHECKS.map((item, i) => el('li', {}, [el('span', { class: 'q' }, `${i + 1}. ${item.q}`), el('span', { class: 'a' }, item.a)]))));
    },
  };
  const TERMS = [
    ['Continuous integration', 'Merging small changes into shared work often, each merge built and checked.'],
    ['Continuous delivery', 'Keeping every passing change releasable; a person decides when it goes out.'],
    ['Continuous deployment', 'Sending every change that passes the declared gates to production automatically.'],
    ['Gate', 'A check a change must pass before it moves on.'],
    ['Scope of a check', 'What a check looks at, and so what its pass can tell you.'],
    ['Artifact', 'The built, packaged result that is checked and released.'],
    ['Digest', 'A fingerprint of an artifact’s exact bytes.'],
    ['Lock', 'The exact dependency versions a build resolved.'],
    ['Promotion', 'Moving the same checked artifact to the next environment.'],
    ['Configuration', 'Settings outside the artifact that change its behavior.'],
    ['Secret reference', 'A pointer to a credential, never the credential itself.'],
    ['Deployment', 'Installing an artifact where it runs.'],
    ['Exposure', 'Letting users reach a behavior, for example through a flag.'],
    ['Feature flag', 'A switch, with an owner, that controls who sees a code path.'],
    ['Cohort', 'The group of users a change is exposed to.'],
    ['Rollback', 'Returning to the previous artifact.'],
    ['Forward correction', 'Releasing a checked fix instead of going back.'],
    ['Reconciliation', 'Repairing effects that already left the system, such as sent emails.'],
    ['Change fail rate', 'Deployments needing immediate intervention, out of all deployments.'],
    ['Deployment rework rate', 'Unplanned deployments caused by an incident, out of all deployments.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK v4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S16', 'SLSA specification v1.2', 'https://slsa.dev/spec/v1.2/'],
    ['S17', 'DORA · software delivery performance metrics (guide updated 5 January 2026)', 'https://dora.dev/guides/dora-metrics/'],
  ];
  const PRACTICE = 'GitHub Actions and GitLab CI run the gates. Container images built with Docker are common release artifacts. Terraform or OpenTofu describe environments as code. OpenFeature or Unleash control feature flags.';
  const CARRIED = [`${A1} in production, with its release record.`, `The flag ${EX.flag} and its user-outcome limit.`, 'The week-view searches and the new representative check.'];
  const HANDOFF = 'Which observation would help distinguish the possible causes of a failure?';
  const sources = {
    kind: 'page', id: 'sources', heading: 'The change is in use. What explains a failure?',
    lead: 'Week 11 starts with the service in use, and separates a symptom users see from the evidence that explains it.', printRole: 'Handoff, terminology, sources',
    build(body, api) {
      const left = el('div', { class: 'w10-stack' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:25px;padding:15px 20px' }, [el('span', { class: 'muted', style: 'font-size:17px;display:block;margin-bottom:8px' }, 'Week 11 starts from this question:'), HANDOFF]), 'handoff'),
        cue(api, card([title('What carries forward'), list(CARRIED, { class: 'w10-small', style: 'display:flex;flex-direction:column;gap:7px' })]), 'carried-forward'),
        cue(api, card([title('In practice · examples from 2026'), el('p', { class: 'w10-small' }, PRACTICE)]), 'in-practice'),
      ]);
      const middle = cue(api, card([title('Terms used this week'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:18px;font-size:14.5px;line-height:1.22' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:6px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]), 'terms');
      middle.style.alignSelf = 'start';
      const right = cue(api, card([title('Sources for this lecture'), el('ul', { class: 'source-list', style: 'font-size:15px;gap:8px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el(api.record ? 'span' : 'a', api.record ? { class: 'url', style: 'font-size:12.5px' } : { class: 'url', href: url, style: 'font-size:12.5px' }, url)])])))]), 'sources');
      right.style.alignSelf = 'start';
      body.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:470px 560px 500px;gap:20px;height:100%' }, [left, middle, right]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [el('h3', {}, 'Week 11 starts here'), el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF), el('h3', {}, 'What carries forward'), list(CARRIED), el('h3', {}, 'In practice · examples from 2026'), el('p', {}, PRACTICE), el('h3', {}, 'Sources'), el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)])])))]),
        el('div', {}, [el('h3', {}, 'Terms used this week'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:16px' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:7px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]),
      ]));
    },
  };
  window.lecture.deck({
    week: 10, file: FILE, title: 'Automated delivery and evidence-based release', question: WEEK_Q,
    coverLead: 'Student notes for lecture 10. Follow one change through its gates, separate integration, delivery and deployment, release the artifact you checked with the settings you intended, separate deployment from exposure, recover with stored records and sent messages in view, compute five delivery measures with their denominators, learn from production feedback, and read a release record that states its risks.',
    coverNote: 'Campus Rooms is a fictional teaching example. Its changes, artifacts, digests, settings, cohorts, deployments and delivery records are simulated; no real delivery platform, team or measurement is described. The nightly-check placement and the bookkeeping split are labeled variants. Code is Python-like pseudocode.',
    pages: [opening, outcomes, { kind: 'scene', scene: gatesScene }, { kind: 'scene', scene: lanesScene }, { kind: 'scene', scene: artifactScene }, { kind: 'scene', scene: exposureScene },
      { kind: 'scene', scene: recoverScene }, { kind: 'scene', scene: measuresScene }, { kind: 'scene', scene: feedbackScene }, { kind: 'scene', scene: rationaleScene },
      principles, sources],
  });
})();
