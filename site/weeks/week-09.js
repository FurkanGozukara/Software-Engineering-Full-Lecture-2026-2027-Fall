/* Week 09 · Security, privacy, and trustworthy dependencies.
   The frozen shared shell owns navigation, state, recording mode and print.
   Each motion follows an operated step and leaves a readable, deterministic state. */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  const { el, s, text, arrow } = window.VC;
  const A = F.anchors, C = F.case;
  const AB = A['w09/assets-and-boundaries'], IP = A['w09/identity-is-not-permission'], TE = A['w09/trusted-enforcement'];
  const DI = A['w09/data-not-instructions'], PD = A['w09/privacy-and-diagnostics'], DC = A['w09/dependency-chain'];
  const EC = A['w09/exceptional-conditions'], SL = A['w09/security-through-change'];
  const FILE = 'week-09.html', WEEK_Q = 'What must remain true when a request, dependency, or assumption cannot be trusted?';
  const TRANSFER = F.transfer_checks.w09, OP = AB.opening, BK = C.booking;
  const ARI = C.users[0], BO = C.users[1];
  const nameOf = (id) => (id === ARI.id ? ARI.name : id === BO.id ? BO.name : id);
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const focus = (node, on) => node.classList.toggle('is-focus', !!on);
  const title = (str) => el('div', { class: 'w9-title' }, str);
  const card = (children, cls = '') => el('div', { class: `card w9-card ${cls}` }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((t) => el('li', {}, t)));
  const mark = (kind) => el('span', { class: `w9-mark is-${kind}`, 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'part' ? '~' : '–');
  const markLabel = { ok: 'yes', bad: 'no', part: 'partly', skip: 'not reached' };
  const snippet = (holder, prefix) => holder.snippets.find((x) => x.name.startsWith(prefix));
  function status(str, kind = 'warn') {
    const node = el('div', { class: `w9-status w9-status--${kind}`, role: 'status' }, [el('span', { class: 'w9-symbol', 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : '?'), el('span', {}, str)]);
    // Only the kind changes: reveal classes (rv, is-shown) stay on the node.
    node.set = (txt, k) => { ['ok', 'bad', 'warn'].forEach((x) => node.classList.toggle(`w9-status--${x}`, x === k)); node.children[0].textContent = k === 'ok' ? '✓' : k === 'bad' ? '×' : '?'; node.children[1].textContent = txt; };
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
    const root = el('div', { class: `w9-code${small ? ' w9-code--small' : ''}`, role: 'group', 'aria-label': name });
    root.setCode = (source) => {
      root.replaceChildren(...source.replace(/\n$/, '').split('\n').map((ln, i) => cue(api, el('div', { class: 'w9-line' }, [el('span', { class: 'w9-ln', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'w9-src' }, ln ? colored(ln) : ' ')]), `${name}-line-${i + 1}`)));
    };
    root.setCode(src);
    const rows = () => [...root.children];
    root.lines = (focusL = [], ran = [], bad = []) => rows().forEach((row, i) => {
      row.classList.toggle('is-focus', focusL.includes(i + 1)); row.classList.toggle('is-ran', ran.includes(i + 1)); row.classList.toggle('is-bad', bad.includes(i + 1));
    });
    return root;
  }
  function glow(api, node, color = '255,209,102') {
    if (api.motion) api.animate(node, [{ filter: `drop-shadow(0 0 0 rgba(${color},0))` }, { filter: `drop-shadow(0 0 16px rgba(${color},.8))` }, { filter: `drop-shadow(0 0 0 rgba(${color},0))` }], { duration: 900, easing: 'ease-out' });
  }
  const GREEN = '111,220,154', RED = '255,139,123', VIOLET = '199,166,255';
  function changePulse(api, node, delay = 0) {
    if (api.motion) api.animate(node, [{ opacity: 0.3, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 460, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }
  // Move an SVG group between two positions; the final position is already applied, so a cancelled motion loses nothing.
  function slide(api, g, from, to, duration = 900) {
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
  // An SVG pill with its own class (assets, claims, tokens, chips); x is its centre unless anchor says otherwise.
  function pill(x, y, label, cls, anchor = 'middle', h = 30) {
    const w = label.length * 9.3 + 28;
    const bx = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const r = s('rect', { x: bx, y: y - h / 2, width: w, height: h, rx: 8 }), t = text(bx + w / 2, y + 5.5, label);
    const g = s('g', { class: cls }, [r, t]);
    g.setLabel = (str) => { const nw = str.length * 9.3 + 28; t.textContent = str; r.setAttribute('width', nw); const nx = anchor === 'start' ? x : anchor === 'end' ? x - nw : x - nw / 2; r.setAttribute('x', nx); t.setAttribute('x', nx + nw / 2); };
    return g;
  }
  function svgMark(x, y) {
    const t = text(x, y + 7, '');
    const g = s('g', { class: 'w9-mark-svg' }, [s('circle', { cx: x, cy: y, r: 15 }), t]);
    g.set = (ok) => { g.classList.toggle('is-ok', ok === true); g.classList.toggle('is-bad', ok === false); t.textContent = ok === true ? '✓' : ok === false ? '×' : ''; g.style.opacity = ok == null ? '0' : '1'; };
    g.set(null);
    return g;
  }
  const ruleBar = (api, name, id, txt, cls = '') => cue(api, el('div', { class: `w9-rule ${cls}` }, [el('span', { class: 'w9-rule-id' }, id), el('span', {}, txt)]), name);

  // ------------------------------------------------------------------ Opening
  const opening = {
    kind: 'page', id: 'opening', heading: 'Every check passes. What happens to Ari’s booking?',
    lead: `${BO.name} is signed in and sends a cancel request for booking ${BK.id}. The service runs every check it has.`,
    printRole: 'Opening situation',
    build(body, api) {
      const field = (k, v) => el('div', { class: 'field' }, [el('span', { class: 'k' }, k), el('span', { class: 'v' }, v)]);
      const boResult = cue(api, status('Not sent yet'), 'bo-result');
      const boScreen = cue(api, window.VC.browser({ who: `${BO.name} (${BO.id})`, url: `campus-rooms.example/bookings/${BK.id}/cancel`, cls: 'w9-screen', body: [
        field('Booking', BK.id), field('Room', BK.room_id), field('Time', `${BK.start} to ${BK.end}`),
        el('span', { class: 'w9-fake-btn w9-fake-btn--bad', 'aria-hidden': 'true' }, 'Cancel booking'), boResult] }), 'bo-screen');
      const checks = OP.checks_passed.map((c, i) => {
        const m = el('span', {}, mark('skip'));
        const row = cue(api, el('div', { class: 'w9-check' }, [m, el('span', {}, c.check), el('span', { class: 'k' }, c.rule)]), `check-${i + 1}`);
        row.set = (on) => { m.replaceChildren(mark(on ? 'ok' : 'skip')); row.classList.toggle('is-ok', on); };
        return row;
      });
      const missing = cue(api, rv(el('div', { class: 'w9-check is-missing' }, [mark('part'), el('span', {}, `Whose booking is ${BK.id}?`), el('span', { class: 'k' }, 'never asked')])), 'missing-check');
      const pillAri = el('span', { class: 'w9-state-pill is-ok' }, 'Confirmed');
      const ariMsg = cue(api, rv(el('div', { class: 'w9-note w9-note--bad' }, OP.ari_sees)), 'ari-message');
      const ariScreen = cue(api, window.VC.browser({ who: `${ARI.name} (${ARI.id})`, url: 'campus-rooms.example/my-bookings', cls: 'w9-screen', body: [
        el('div', { class: 'field' }, [el('span', { class: 'k' }, `${BK.id} · ${BK.room_id}`), el('span', { class: 'v' }, `${BK.start} to ${BK.end}`), pillAri]), ariMsg] }), 'ari-screen');
      const sendBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w9-action' }, `${BO.name} sends the request`), 'send-request');
      const ariBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w9-action', disabled: true }, `${ARI.name} opens My bookings`), 'ari-opens');
      const finding = cue(api, rv(el('div', { class: 'w9-note w9-note--warn' }, `Every check told the truth. ${OP.missing}`)), 'finding');
      const question = card([title('Decide before the reveal'), el('p', { class: 'w9-big' }, `${BO.name} is signed in and every listed check passes. What happens to ${BK.id}?`)]);
      body.append(el('div', { class: 'w9-grid', style: 'grid-template-columns:600px 500px 520px;gap:30px;height:100%' }, [
        el('div', { class: 'w9-stack' }, [title(`What ${BO.name} sees`), boScreen, el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;margin-top:6px' }, [sendBtn, ariBtn])]),
        el('div', { class: 'w9-stack', style: 'gap:10px' }, [title('Checks the service ran'), ...checks, missing, finding]),
        el('div', { class: 'w9-stack' }, [question, title(`What ${ARI.name} sees`), ariScreen]),
      ]));
      const render = (st) => {
        body.dataset.state = String(st);
        checks.forEach((c) => c.set(st >= 1));
        boResult.set(st >= 1 ? `${OP.result}` : 'Not sent yet', st >= 1 ? 'ok' : 'warn');
        pillAri.textContent = st >= 2 ? 'Cancelled' : 'Confirmed'; pillAri.className = `w9-state-pill ${st >= 2 ? 'is-bad' : 'is-ok'}`;
        show(ariMsg, st >= 2); show(missing, st >= 2); show(finding, st >= 2);
        sendBtn.disabled = st >= 1; ariBtn.disabled = st !== 1;
        if (st === 1) checks.forEach((c, i) => changePulse(api, c, i * 140));
        if (st === 2) { glow(api, ariScreen, RED); glow(api, missing); }
      };
      sendBtn.addEventListener('click', () => render(1)); ariBtn.addEventListener('click', () => render(2));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('p', {}, `${BO.name} (${BO.id}) is signed in and sends a cancel request for ${BK.id}, which belongs to ${ARI.name} (${ARI.id}): ${BK.room_id}, ${BK.start} to ${BK.end}, ${BK.state}.`),
        el('div', { class: 'print-columns', style: 'margin:14px 0' }, [
          el('div', {}, [title('Checks the service ran'), list(OP.checks_passed.map((c) => `${c.check} (${c.rule}): passed`))]),
          el('div', {}, [title(`What ${ARI.name} sees`), el('p', {}, OP.ari_sees)])]),
        el('p', {}, `Prediction: every listed check passes, so what happens to ${BK.id}? It is cancelled. Every check told the truth. ${OP.missing}`),
        el('div', { class: 'print-note' }, 'The rest of this lecture asks what must stay true when a request, a dependency or an assumption cannot be trusted.'));
    },
  };

  const OUTCOMES = [   // plan Section 2
    'Identify an asset, trust boundary, threat, and proposed mitigation in a simple system.',
    'Distinguish authentication from authorization and apply ownership rules.',
    'Explain why validation and authoritative enforcement belong at trusted boundaries.',
    'Compare useful diagnostics with unnecessary personal-data exposure.',
    'Explain what dependency inventory and provenance evidence do and do not establish.',
  ];
  const RULES = [['R-01', 'No overlapping confirmed bookings for the same room.'], ['R-02', 'A booking lasts 30 through 120 minutes, both included.'], ['R-03', IP.rule_text], ['R-04', EC.failures.notification.promise]];
  const outcomes = {
    kind: 'page', id: 'outcomes', heading: 'The checks test the behavior. What if the request itself cannot be trusted?',
    lead: 'Week 8 asked which checks challenge an assumption. Now the assumptions about who is asking, and what arrives, are under examination.', printRole: 'Recall and outcomes',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, t)]), `outcome-${i + 1}`));
      const people = el('div', { class: 'w9-grid w9-two', style: 'gap:10px' }, [ARI, BO].map((u) => cue(api, el('div', { class: 'w9-check' }, [el('span', { class: 'w9-mark is-ok', 'aria-hidden': 'true' }, u.name[0]), el('span', {}, u.name), el('span', { class: 'k' }, u.id)]), `user-${u.id}`)));
      const booking = cue(api, el('div', { class: 'w9-note w9-note--violet' }, [el('b', { class: 'w9-mono' }, BK.id), ` · ${BK.room_id} · ${BK.start} to ${BK.end} · owner ${BK.owner_id} (${ARI.name}) · ${BK.state}`]), 'booking');
      body.append(el('div', { class: 'w9-grid', style: 'grid-template-columns:660px 520px 380px;gap:24px;height:100%' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w9-stack' }, [
          cue(api, card([title('The people and the booking'), people, el('div', { style: 'height:10px' }), booking]), 'case'),
          cue(api, card([title('The rules in play'), ...RULES.map(([k, v], i) => cue(api, el('p', { class: 'w9-small', style: 'margin-bottom:7px' }, [el('b', { class: 'w9-mono', style: 'color:var(--accent-strong)' }, `${k}  `), v]), `rule-${i + 1}`))]), 'rules'),
        ]),
        el('div', { class: 'w9-stack' }, [
          card([title('The question for this lecture'), el('p', { class: 'w9-big' }, WEEK_Q)]),
          cue(api, el('div', { class: 'w9-note' }, 'Every name, booking and log line here is fictional. No real system, person or vulnerability is involved.'), 'fictional'),
        ]),
      ]));
    },
    print(body) { body.append(el('h3', {}, 'What you will be able to explain'), list(OUTCOMES), el('h3', {}, 'The case'), el('p', {}, `${ARI.name} (${ARI.id}) and ${BO.name} (${BO.id}). ${BK.id}: ${BK.room_id}, ${BK.start} to ${BK.end}, owner ${BK.owner_id}, ${BK.state}.`), el('h3', {}, 'The rules in play'), list(RULES.map(([k, v]) => `${k}: ${v}`))); },
  };

  // ------------------------------------------------------------------ 1. Assets, boundaries and threats
  const comp = (id) => AB.components.find((c) => c.id === id);
  const flow = (from, to) => AB.flows.find((f) => f.from === from && f.to === to).carries;
  const CH = AB.changed_request;
  const assetsScene = {
    id: 'assets-and-boundaries', role: 'anchor', heading: 'What are we trying to protect, and from whom?',
    lead: 'Map where information enters the service, what it carries, and which outcomes must not happen.',
    principle: 'Threat modeling connects a protected outcome to an entry point, an assumption, and a concrete control.',
    principleShort: 'Name what to protect, where it enters, and what stops it.',
    conditions: [
      { id: 'map', baseline: true, label: 'The service and its connections, as designed', short: 'Map the system', states: [
        { caption: 'Five parts and four arrows. Before marking anything, decide what the service can rely on.', prompt: { question: 'Which of these can the service treat as authority without checking it?', options: ['The owner field the browser sends', `The booking identifier, because ${BK.id} exists`, 'The owner recorded in the service’s own booking record'] } },
        { caption: '**Three assets** need protection: the **booking records**, the **identity assertions** and the **notification content**.' },
        { caption: 'Every arrow into or out of the service crosses a **trust boundary**. On the other side, something can be wrong, broken or hostile.' },
        { caption: 'What the browser sends is a **claim**: room, time, booking id. Authority comes from the **verified identity** and **the owner in the stored booking**.' },
        { caption: 'For each outcome you must prevent, name its **entry point**, the **assumption** it breaks and the **control** that stops it.' },
        { caption: 'Four rows, four controls. Each one answers a question you can check, not a feeling of safety.', principle: true },
      ] },
      { id: 'another-id', label: `${BO.name} stays signed in as ${BO.id}; the browser sends booking id ${BK.id}`, short: 'Another booking id', states: [
        { caption: `${BO.name} is signed in as ${BO.id}. This time the browser sends booking id ${BK.id}, which ${ARI.name} owns.`, prompt: { question: `${BO.name}’s request names ${BK.id}, and ${BO.name} is still signed in. Which decision must stop it?`, options: ['The ownership check against the stored booking', 'The sign-in check', `The browser, which lists only ${BO.name}’s bookings`] } },
        { caption: `The request crosses the browser boundary. **${BK.id} is a claim** about which booking to cancel.` },
        { caption: `The identity assertion checks out: **${BO.id} is signed in**. That answers who is asking, not what ${BO.id} may do.` },
        { caption: `The service reads ${BK.id} from storage: **owner ${CH.stored_owner}**. ${BO.id} is not the owner, so the decision is **denied**. This is the false cancellation the threat table names.` },
        { caption: `**${CH.storage_after}.** The control in the first row of the threat table stopped the effect, whatever the browser sent.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 390, { label: 'Data flow: browser, identity provider, booking service, storage and notification provider, with a trust boundary around the service', uid: api.uid });
      svg.classList.add('w9-flow'); cue(api, svg, 'data-flow');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const bound = add(s('g', { class: 'w9-bound rv' }, [s('rect', { x: 446, y: 128, width: 338, height: 160, rx: 18, fill: 'none', stroke: 'var(--warn)', 'stroke-width': 3, 'stroke-dasharray': '11 8' }), text(456, 150, 'TRUST BOUNDARY', { 'text-anchor': 'start' })]), 'trust-boundary');
      const N = {};
      const mk = (id, box, kind = 'box') => { const c = comp(id); N[id] = add(window.VC.node({ ...box, label: c.label, sub: c.sub, kind }), `node-${id}`); };
      mk('idp', { x: 470, y: 0, w: 290, h: 64 }); mk('browser', { x: 10, y: 160, w: 206, h: 96 }); mk('service', { x: 470, y: 160, w: 290, h: 96 });
      mk('storage', { x: 990, y: 142, w: 260, h: 132 }, 'store'); mk('notify', { x: 470, y: 326, w: 290, h: 64 });
      const ar = {
        browser: arrow(svg, { from: { x: 216, y: 208 }, to: { x: 468, y: 208 }, label: ['room, time,', 'booking id'], labelDy: -40, kind: 'accent', uid: api.uid }),
        idp: arrow(svg, { from: { x: 615, y: 64 }, to: { x: 615, y: 158 }, label: 'identity assertion', labelAt: 0.3, labelAnchor: 'start', labelDx: 14, labelDy: 6, kind: 'accent', uid: api.uid }),
        storage: arrow(svg, { from: { x: 760, y: 208 }, to: { x: 988, y: 208 }, label: 'reads and writes', both: true, kind: 'accent', uid: api.uid }),
        notify: arrow(svg, { from: { x: 615, y: 256 }, to: { x: 615, y: 324 }, label: flow('service', 'notify'), labelAt: 0.75, labelAnchor: 'start', labelDx: 14, labelDy: 6, kind: 'accent', uid: api.uid }),
      };
      Object.entries(ar).forEach(([k, g]) => cue(api, g, `arrow-${k}`));
      const crossings = [[446, 208], [615, 128], [784, 208], [615, 288]].map(([x, y], i) => add(s('g', { class: 'rv rv--scale' }, [s('circle', { cx: x, cy: y, r: 9, fill: 'var(--warn)', stroke: 'var(--bg)', 'stroke-width': 3 })]), `crossing-${i + 1}`));
      const assetsG = [
        add(pill(1120, 300, `ASSET · ${AB.assets[0]}`, 'w9-asset rv'), 'asset-records'),
        add(pill(905, 32, `ASSET · ${AB.assets[1]}`, 'w9-asset rv'), 'asset-identity'),
        add(pill(985, 358, `ASSET · ${AB.assets[2]}`, 'w9-asset rv'), 'asset-content'),
      ];
      const claims = AB.claims.map((c, i) => add(pill(113, 286 + i * 34, `${c} · claim`, 'w9-claim rv'), `claim-${i + 1}`));
      // the moving token keeps its transform; its reveal class sits on an untransformed wrapper (print resets .rv transforms)
      const tokenWrap = add(s('g', { class: 'rv' }));
      const token = pill(0, 0, `${CH.identity} · cancel ${CH.booking_id}`, 'w9-token'); tokenWrap.appendChild(token); cue(api, token, 'request-token');
      const signed = add(pill(515, 98, `signed in: ${CH.identity}`, 'w9-auth rv'), 'signed-in');
      const ownerTok = add(pill(875, 244, `owner = ${CH.stored_owner}`, 'w9-token is-bad rv'), 'owner-read');
      // baseline panel: threats table and authority note
      const authNote = cue(api, rv(el('div', { class: 'w9-note w9-note--ok' }, [el('b', {}, 'Authority comes from: '), `${AB.authority.identity}, and ${AB.authority.owner}.`])), 'authority');
      const tRows = AB.threats.map((t, i) => cue(api, (el('tr', {}, [el('th', { scope: 'row', class: 'w9-bad' }, t.unwanted_outcome), el('td', {}, t.entry_point), el('td', {}, t.assumption), el('td', { class: 'w9-ok' }, t.control)])), `threat-${i + 1}`));
      const table = cue(api, rv(card([el('table', { class: 'w9-table w9-table--tight', style: 'font-size:17px', 'aria-label': 'Unwanted outcome, entry point, assumption and control' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Must not happen'), el('th', {}, 'Entry point'), el('th', {}, 'Assumption it breaks'), el('th', {}, 'Control')])), el('tbody', {}, tRows)])])), 'threat-table');
      const basePanel = el('div', { class: 'w9-stack', 'data-cond': 'map', style: 'gap:8px;height:auto;flex:0 0 auto' }, [authNote]);
      // changed panel
      const decision = cue(api, status('Not decided yet'), 'decision');
      const claimCard = cue(api, card([title('The request claims'), el('p', { class: 'w9-body' }, [`Cancel booking `, el('b', { class: 'w9-mono' }, CH.booking_id), `, sent by ${BO.name}’s browser.`])]), 'request-claims');
      const checkCard = cue(api, card([title('The service checks'), el('p', { class: 'w9-body' }, `Who is asking: the verified identity. May they: the owner recorded for ${CH.booking_id}.`)]), 'service-checks');
      const chPanel = el('div', { class: 'w9-stack', 'data-cond': 'another-id', style: 'gap:10px;height:auto;flex:0 0 auto' }, [el('div', { class: 'w9-grid w9-two' }, [claimCard, checkCard]), decision]);
      stage.append(el('div', { class: 'w9-stack', style: 'gap:10px' }, [svg, basePanel, chPanel, table]));
      return { svg, N, ar, bound, crossings, assetsG, claims, token, tokenWrap, signed, ownerTok, authNote, table, tRows, decision, pos: null };
    },
    render(h, v, api) {
      const st = v.state, map = v.conditionId === 'map';
      show(h.bound, map ? st >= 2 : true); h.crossings.forEach((c) => show(c, map ? st >= 2 : true));
      h.assetsG.forEach((g) => show(g, map && st >= 1));
      h.claims.forEach((g) => show(g, map && st >= 3));
      show(h.authNote, map && st >= 3); show(h.table, map ? st >= 4 : st >= 3);
      h.tRows.forEach((r, i) => { r.hidden = !map && i > 0; r.classList.toggle('is-focus', !map && i === 0); });
      Object.values(h.N).forEach((n) => n.classList.remove('is-bad', 'is-ok', 'is-focus'));
      // the changed condition's request
      const tokPos = !map ? (st >= 1 ? [343, 244] : [113, 296]) : null;
      show(h.tokenWrap, !map);
      if (tokPos) { slide(api, h.token, h.pos, tokPos); h.pos = tokPos; } else h.pos = null;
      show(h.signed, !map && st >= 2); show(h.ownerTok, !map && st >= 3);
      if (!map) {
        if (st >= 2) h.N.idp.classList.add('is-ok');
        if (st >= 3) { h.N.service.classList.add('is-bad'); h.N.storage.classList.add('is-ok'); }
        h.decision.set(st >= 3 ? `${CH.decision[0].toUpperCase()}${CH.decision.slice(1)}. ${CH.storage_after}.` : st >= 2 ? `Signed in as ${CH.identity}. Not decided yet.` : 'Not decided yet', st >= 3 ? 'ok' : 'warn');
        if (st === 2) glow(api, h.signed, GREEN);
        if (st === 3) { glow(api, h.ownerTok, RED); glow(api, h.N.service, RED); }
      } else {
        if (st === 1) h.assetsG.forEach((g) => glow(api, g, VIOLET));
        if (st === 2) glow(api, h.bound);
        if (st === 3) h.claims.forEach((g) => glow(api, g));
        if (st === 4) h.tRows.forEach((r, i) => changePulse(api, r, i * 120));
      }
      if (!map && st === 3) { changePulse(api, h.tRows[0]); }
    },
    print: [
      { title: 'Assets, trust boundaries and threats', condition: 'map', state: 5, principle: true, note: `Three assets: ${AB.assets.join(', ')}. Every arrow into or out of the booking service crosses a trust boundary. Room, time and booking id from the browser are claims; authority comes from ${AB.authority.identity} and ${AB.authority.owner}. Each row joins an outcome to an entry point, an assumption and a control. Residual question for each row: what evidence would show the control works?` },
      { title: 'Changed: another booking id from the same signed-in user', condition: 'another-id', state: 4, note: `${BO.name} stays signed in as ${CH.identity} and the browser sends ${CH.booking_id}. The identity check passes; the stored owner is ${CH.stored_owner}, so the decision is ${CH.decision}. ${CH.storage_after}.` },
    ],
  };

  // ------------------------------------------------------------------ 2. Authentication is not authorization
  const MC = snippet(IP, 'R-03');
  const caseOf = (label) => MC.cases.find((c) => c.label === label);
  const CASE_NAMES = { 'own-future': 'Owner, before the start', 'other-user': 'Another signed-in user', 'already-started': 'Owner, at the start time', unauthenticated: 'Not signed in', 'already-cancelled': 'Owner, already cancelled' };
  const MATRIX = F.cancellation_matrix;
  // Each condition of R-03 in the order the decision reads them; null = not reached.
  function evaluate(cs) {
    const [req, b, now] = cs.args;
    const out = [];
    const checks = [['signed', req !== null], ['owner', req === b.owner], ['state', b.state === 'Confirmed'], ['time', now < b.start]];
    let stopped = false;
    checks.forEach(([k, ok]) => { if (stopped) out.push([k, null]); else { out.push([k, ok]); if (!ok) stopped = true; } });
    return out;
  }
  const IP_CFG = { bo: { label: 'other-user', rows: ['other-user'] }, ari: { label: 'own-future', rows: ['other-user', 'own-future'] }, started: { label: 'already-started', rows: MATRIX.map((r) => r.label) } };
  const IP_LINES = { signed: [2, 3], owner: [4, 5], state: [6, 7], time: [8, 9], allowed: [10] };
  const identityScene = {
    id: 'identity-is-not-permission', role: 'anchor', heading: `Who may cancel ${BK.id}, and when?`,
    lead: 'Keep two questions apart: who is asking, and whether that person may do this to this booking.',
    principle: 'Authentication establishes an identity claim; authorization decides whether that identity may perform this action on this resource.',
    principleShort: 'Knowing who asks is not the same as allowing it.',
    conditions: [
      { id: 'bo', baseline: true, label: `${BO.name} (${BO.id}) asks to cancel ${BK.id} at 09:00`, short: `${BO.name} asks`, states: [
        { caption: `${BO.name}, ${BO.id}, asks to cancel ${BK.id}. ${ARI.name}, ${ARI.id}, owns it, and it starts at ${BK.start}. It is 09:00.`, prompt: { question: `${BO.name} is signed in. May ${BO.name} cancel ${BK.id}, ${ARI.name}’s future booking?`, options: ['Yes: the request is authenticated', `No: ${BO.name} is not the owner`, `Yes, because ${BK.id} has not started`] } },
        { caption: `**Authentication** answers who is asking: the identity assertion says **${BO.id}**, and it is verified.` },
        { caption: `**Authorization** asks whether ${BO.id} may cancel this booking. **${BO.id} is not the owner**, so the decision stops here: **denied**.` },
        { caption: 'The matrix records the row: signed in, Confirmed, in the future, **and still denied**. Being signed in did not decide it.' },
        { caption: `${BK.id} stays Confirmed. The permission decision is about this person, this action and this booking.`, principle: true },
      ] },
      { id: 'ari', label: `Only the requester changes: ${ARI.name} (${ARI.id}) asks at 09:00`, short: `${ARI.name} asks`, states: [
        { caption: `Only the requester changes. ${ARI.name}, ${ARI.id}, asks to cancel ${BK.id} at 09:00.`, prompt: { question: `Same booking, same time. Only the requester changes to ${ARI.name}. What is the decision?`, options: ['Allowed: every condition of R-03 holds', 'Denied: cancelling needs staff', `Denied: ${ARI.name} must sign in again`] } },
        { caption: `Signed in as **${ARI.id}**, the owner. ${BK.id} is Confirmed, and ${BK.start} is later than 09:00.` },
        { caption: `**Allowed.** ${BK.id} moves from Confirmed to Cancelled. The permission decision sits right beside the state change it allows.` },
        { caption: 'Two rows now: same booking, same time, a different requester, a different answer.', principle: true },
      ] },
      { id: 'started', label: `Only the time changes: ${ARI.name} asks at 10:00, when ${BK.id} starts`, short: 'At the start time', states: [
        { caption: `Only the time changes. ${ARI.name} asks at 10:00, the minute ${BK.id} starts.`, prompt: { question: `${ARI.name} asks at 10:00, when ${BK.id} starts. What is the decision?`, options: [`Allowed: ${ARI.name} is the owner`, 'Allowed: 10:00 still counts as the future', 'Denied: the start is not later than now'] } },
        { caption: `${ARI.name} is signed in, owns ${BK.id}, and it is Confirmed.` },
        { caption: '**10:00 is not later than 10:00.** The booking has started, so even the owner is **denied**.' },
        { caption: 'The full matrix: not signed in, another user, too late and already cancelled each get their own answer.' },
        { caption: IP.staff_note, principle: true },
      ] },
    ],
    setup(stage, api) {
      const rule = ruleBar(api, 'rule', IP.rule, IP.rule_text);
      const reqLine = cue(api, el('div', { class: 'w9-note' }, ''), 'request');
      const bookLine = cue(api, el('div', { class: 'w9-note w9-note--violet' }, `${BK.id} · owner ${BK.owner_id} · ${BK.state} · starts ${BK.start}`), 'stored-booking');
      const CHECKS = [['signed', 'Signed in?'], ['owner', 'Requester is the owner?'], ['state', 'Booking is Confirmed?'], ['time', 'Start is later than now?']];
      const rows = CHECKS.map(([k, label]) => {
        const m = el('span', {}, mark('skip')), val = el('span', { class: 'k' }, '');
        const row = cue(api, el('div', { class: 'w9-check' }, [m, el('span', {}, label), val]), `check-${k}`);
        row.set = (res, detail) => { m.replaceChildren(mark(res === true ? 'ok' : res === false ? 'bad' : 'skip')); row.classList.toggle('is-ok', res === true); row.classList.toggle('is-bad', res === false); val.textContent = detail; };
        return row;
      });
      const gates = el('div', { class: 'w9-gate' }, [
        cue(api, el('span', { class: 'w9-gate-label w9-gate-label--authn' }, 'Authentication'), 'gate-authn'), rows[0],
        cue(api, el('span', { class: 'w9-gate-label w9-gate-label--authz' }, 'Authorization'), 'gate-authz'), el('div', { class: 'w9-stack', style: 'gap:8px;height:auto' }, rows.slice(1)),
      ]);
      const decision = cue(api, status('Not decided yet'), 'decision');
      const from = el('span', { class: 'w9-state-pill is-ok' }, 'Confirmed'), to = el('span', { class: 'w9-state-pill' }, '');
      const transition = cue(api, el('div', { class: 'w9-transition' }, [el('span', { class: 'w9-mono' }, BK.id), from, el('span', { 'aria-hidden': 'true' }, '→'), to]), 'transition');
      const codeBox = code(api, MC.code, 'may-cancel', true);
      const matrixRows = MATRIX.map((r) => {
        const cs = caseOf(r.label);
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, CASE_NAMES[r.label]), el('td', { class: 'w9-mono' }, r.requester ? `${r.requester} (${nameOf(r.requester)})` : 'none'), el('td', {}, r.authenticated ? 'yes' : 'no'), el('td', { class: 'w9-mono' }, r.owner), el('td', {}, r.state), el('td', { class: 'w9-mono' }, `${r.now} / ${r.start}`), el('td', { class: r.expected === 'allowed' ? 'w9-ok' : r.expected === 'denied' ? 'w9-bad' : 'w9-warn' }, cs.expected)]), `row-${r.label}`);
        tr.classList.add('rv');
        return { label: r.label, tr };
      });
      const matrix = cue(api, card([el('table', { class: 'w9-table w9-table--tight', style: 'font-size:17.5px', 'aria-label': 'Cancellation decision matrix' }, [el('thead', {}, el('tr', {}, ['Case', 'Requester', 'Signed in', 'Owner', 'State', 'Now / start', 'Decision'].map((t) => el('th', {}, t)))), el('tbody', {}, matrixRows.map((r) => r.tr))])]), 'matrix');
      const left = el('div', { class: 'w9-stack', style: 'gap:9px' }, [el('div', { class: 'w9-grid w9-two', style: 'gap:9px' }, [reqLine, bookLine]), gates, decision, transition]);
      stage.append(el('div', { class: 'w9-stack', style: 'gap:10px' }, [rule, el('div', { class: 'w9-grid', style: 'grid-template-columns:minmax(0,1fr) 620px;gap:16px' }, [left, cue(api, card([title('R-03 as a decision'), codeBox]), 'code')]), matrix]));
      return { rule, reqLine, rows, decision, transition, from, to, codeBox, matrixRows };
    },
    render(h, v, api) {
      const cfg = IP_CFG[v.conditionId], cs = caseOf(cfg.label), st = v.state;
      const [req, b, now] = cs.args;
      h.reqLine.textContent = `Requester: ${req} (${nameOf(req)}) · now ${now}`;
      const res = evaluate(cs);
      // states: 1 authentication, 2 authorization; the started condition reads owner and state at 1 and the time at 2
      const upTo = v.conditionId === 'started' ? (st >= 2 ? 4 : st >= 1 ? 3 : 0) : (st >= 2 ? 4 : st >= 1 ? 1 : 0);
      const detail = { signed: `${req}`, owner: `${req} vs ${b.owner}`, state: b.state, time: `${b.start} vs ${now}` };
      h.rows.forEach((row, i) => { const [k, ok] = res[i]; row.set(i < upTo ? ok : null, i < upTo && ok !== null ? detail[k] : ''); });
      const decided = st >= 2;
      const allowed = cs.expected === 'allowed';
      h.decision.set(decided ? `${cs.expected[0].toUpperCase()}${cs.expected.slice(1)}` : st >= 1 ? 'Reading the conditions' : 'Not decided yet', decided ? (allowed ? 'ok' : 'bad') : 'warn');
      h.to.textContent = decided ? (allowed ? 'Cancelled' : 'Confirmed: no change') : '…';
      h.to.className = `w9-state-pill ${decided ? (allowed ? 'is-warn' : 'is-ok') : ''}`;
      // code lines: the conditions read so far, and the line that returns
      const read = res.slice(0, upTo).filter(([, ok]) => ok !== null);
      const ranLines = read.filter(([, ok]) => ok).flatMap(([k]) => [IP_LINES[k][0]]);
      const failed = read.find(([, ok]) => ok === false);
      const badLines = decided && failed ? IP_LINES[failed[0]] : [];
      const okLines = decided && allowed ? IP_LINES.allowed : [];
      h.codeBox.lines(st === 1 ? IP_LINES[read.length ? read[read.length - 1][0] : 'signed'] : [], [...ranLines, ...okLines], badLines);
      const visible = st >= 3 ? cfg.rows : [];
      h.matrixRows.forEach((r) => { show(r.tr, visible.includes(r.label)); r.tr.classList.toggle('is-focus', st >= 3 && r.label === cfg.label); });
      if (st === 1) changePulse(api, h.rows[0]);
      if (st === 2) glow(api, h.decision, allowed ? GREEN : RED);
    },
    print: [
      { title: `Signed in is not permitted: ${BO.name} and ${BK.id}`, condition: 'bo', state: 4, principle: true, note: `Authentication verifies that the requester is ${BO.id}. Authorization under R-03 asks whether ${BO.id} may cancel ${BK.id}: ${BO.id} is not the owner ${BK.owner_id}, so the request is denied although it is authenticated, the booking is Confirmed and its start is in the future.` },
      { title: 'Changed: only the requester', condition: 'ari', state: 3, note: `${ARI.name} (${ARI.id}) asks at 09:00: signed in, the owner, Confirmed, ${BK.start} later than 09:00. Allowed, and ${BK.id} moves from Confirmed to Cancelled.` },
      { title: 'Changed: only the time. The full decision matrix', condition: 'started', state: 4, note: `At 10:00 the start is not later than now, so the owner is denied too. The matrix also covers a request with no signed-in user and a booking that is already cancelled, which gets the same answer again and no second change. ${IP.staff_note}` },
    ],
  };

  // ------------------------------------------------------------------ 3. Guidance in the page, enforcement in the service
  const TRUST = snippet(TE, 'trusts'), PROT = snippet(TE, 'reads');
  const BOREQ = TE.bo_request;
  const trustedScene = {
    id: 'trusted-enforcement', role: 'bridge', heading: 'The page hides Cancel. Where is the rule enforced?',
    lead: 'Follow two routes to the service: one through the page, one without it.',
    principle: 'User-interface constraints help users, while trusted enforcement protects the rule when those constraints are absent.',
    principleShort: 'The page guides people; the service enforces the rule.',
    conditions: [
      { id: 'hidden', baseline: true, label: `${BO.name}’s page hides Cancel for ${BK.id}; the service decides from its own records`, short: 'Button hidden', states: [
        { caption: `${BO.name}’s page shows ${BK.id} without a Cancel button. Decide whether that is enough.`, prompt: { question: `${BO.name}’s page hides Cancel for ${BK.id}. Does that stop a cancel request from ${BO.name}?`, options: ['Yes: without the button there is no request', 'Yes, if the page also hides the booking', 'No: a request can reach the service without the page'] } },
        { caption: `**Through the page:** Cancel is hidden, so ${BO.name} is not invited to try. The interface **guides** the user.` },
        { caption: '**Without the page:** the same request can arrive another way, from a saved link or another program. The service receives requests, not button clicks.' },
        { caption: `Both routes meet **one decision** in the service: identity, ownership, state and time. **${BO.name} is denied either way.**` },
        { caption: 'The hidden button saved a pointless click. The service decision protected the booking.', principle: true },
      ] },
      { id: 'trusting', label: 'The service takes the owner from the request instead of its own records', short: 'Trusts the request', states: [
        { caption: `This service takes the owner from the request itself.`, prompt: { question: `${BO.name}’s request claims owner ${BOREQ.owner_id} for ${BK.id}. What happens?`, options: [`Cancelled: the check compares two values ${BO.name} controls`, `Denied: ${BO.name} is signed in as ${BO.id}`, 'Denied: the page hides Cancel'] } },
        { caption: `Line 2: **the owner comes from the request**, a value ${BO.name}’s side writes.` },
        { caption: `The check compares ${BO.id} with ${BOREQ.owner_id} and passes. **${BK.id} is cancelled**, although ${ARI.name} owns it.` },
        { caption: `Change one line: **read the owner from the stored booking.** ${BK.owner_id} is not ${BO.id}, and the request is **denied**.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 330, { label: 'Two routes to one service decision: through the page and without it', uid: api.uid });
      svg.classList.add('w9-routes'); cue(api, svg, 'routes');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const page = add(window.VC.node({ x: 0, y: 6, w: 340, h: 112, label: `${BO.name}’s page`, sub: `${BK.id} shown, Cancel hidden` }), 'route-page');
      const ghost = add(s('g', { class: 'w9-hidden-btn rv' }, [s('rect', { x: 85, y: 128, width: 170, height: 34, rx: 8 }), text(170, 151, 'Cancel: hidden')]), 'hidden-button');
      const otherWrap = add(s('g', { class: 'rv' }));
      const other = window.VC.node({ x: 0, y: 212, w: 340, h: 112, label: 'Without the page', sub: 'saved link or another program' }); otherWrap.appendChild(other); cue(api, other, 'route-direct');
      const dec = add(window.VC.node({ x: 470, y: 62, w: 450, h: 200, label: 'Service decision', sub: 'R-03, checked in the service' }), 'decision-point');
      // the four checks live inside the decision box (coordinates relative to it)
      const widths = TE.decision_checks.map((c) => c.length * 9.3 + 28), total = widths.reduce((a, b) => a + b, 0) + 10 * (widths.length - 1);
      let cx = (450 - total) / 2;
      const chips = TE.decision_checks.map((c, i) => { const g = pill(cx + widths[i] / 2, 160, c, 'w9-chipg'); dec.appendChild(g); cue(api, g, `check-${c}`); cx += widths[i] + 10; return g; });
      const store = add(window.VC.node({ x: 1040, y: 84, w: 220, h: 150, label: BK.id, sub: `owner ${BK.owner_id}`, kind: 'store' }), 'stored-booking');
      const storeState = add(pill(1150, 270, 'Confirmed', 'w9-chipg is-ok'), 'booking-state');
      const aPage = arrow(svg, { from: { x: 340, y: 62 }, to: { x: 468, y: 120 }, label: 'no request', dashed: true, labelDy: -16, uid: api.uid }); aPage.classList.add('rv', 'rv--draw'); cue(api, aPage, 'arrow-page');
      const aDirect = arrow(svg, { from: { x: 340, y: 268 }, to: { x: 468, y: 210 }, label: `cancel ${BK.id}`, kind: 'warn', labelDy: 30, uid: api.uid }); aDirect.classList.add('rv', 'rv--draw'); cue(api, aDirect, 'arrow-direct');
      const aStore = arrow(svg, { from: { x: 920, y: 150 }, to: { x: 1038, y: 150 }, label: 'cancel?', uid: api.uid }); aStore.classList.add('rv', 'rv--draw'); cue(api, aStore, 'arrow-store');
      const verdict = add(pill(979, 192, 'denied', 'w9-chipg is-bad rv'), 'verdict');
      const st_ = cue(api, status('Not decided yet'), 'outcome');
      const codeBox = code(api, TRUST.code, 'service-code', true);
      const codeCard = cue(api, el('div', { 'data-cond': 'trusting' }, card([title('How this service finds the owner'), codeBox])), 'code');
      const note = cue(api, rv(el('div', { class: 'w9-note w9-note--ok', 'data-cond': 'hidden' }, 'Interface constraints help people use the service. The decision in the service applies whatever route a request took.')), 'note');
      stage.append(el('div', { class: 'w9-stack', style: 'gap:10px' }, [svg, st_, codeCard, note]));
      return { page, ghost, other: otherWrap, dec, chips, store, storeState, aPage, aDirect, aStore, verdict, st_, codeBox, note };
    },
    render(h, v, api) {
      const st = v.state, base = v.conditionId === 'hidden';
      const setChip = (i, ok) => { h.chips[i].classList.toggle('is-ok', ok === true); h.chips[i].classList.toggle('is-bad', ok === false); };
      h.chips.forEach((_, i) => setChip(i, null));
      [h.dec, h.store].forEach((n) => n.classList.remove('is-ok', 'is-bad'));
      h.codeBox.setCode(!base && st >= 3 ? PROT.code : TRUST.code);
      if (base) {
        show(h.ghost, st >= 1); show(h.aPage, st >= 1); show(h.other, st >= 2); show(h.aDirect, st >= 2);
        show(h.aStore, st >= 3); show(h.verdict, st >= 3); show(h.note, st >= 4);
        if (st >= 3) { [true, false].forEach((ok, i) => setChip(i, ok)); h.dec.classList.add('is-bad'); h.store.classList.add('is-ok'); h.verdict.setLabel('denied'); h.verdict.setAttribute('class', 'w9-chipg is-bad rv is-shown'); }
        h.storeState.setLabel('Confirmed'); h.storeState.setAttribute('class', 'w9-chipg is-ok');
        h.st_.set(st >= 3 ? `Denied in the service: ${BO.id} is not the owner. ${BK.id} stays Confirmed, whichever route the request took.` : st >= 2 ? 'A request arrives without the page.' : st >= 1 ? `No Cancel button on ${BO.name}’s page.` : 'Not decided yet', st >= 3 ? 'ok' : 'warn');
        if (st === 1) glow(api, h.ghost);
        if (st === 3) glow(api, h.dec, RED);
      } else {
        show(h.ghost, false); show(h.aPage, false); show(h.other, true); show(h.aDirect, true); show(h.note, false);
        const decided = st >= 2, protectedNow = st >= 3;
        show(h.aStore, decided); show(h.verdict, decided);
        h.codeBox.lines(st === 1 ? [2] : protectedNow ? [2] : [], decided && !protectedNow ? [2, 3, 5, 7] : protectedNow ? [3] : [], protectedNow ? [4] : []);
        if (decided) {
          setChip(0, true); setChip(1, !protectedNow); if (!protectedNow) { setChip(2, true); setChip(3, true); }
          h.dec.classList.add(protectedNow ? 'is-bad' : 'is-ok'); h.store.classList.add(protectedNow ? 'is-ok' : 'is-bad');
          h.verdict.setLabel(protectedNow ? 'denied' : 'allowed'); h.verdict.setAttribute('class', `w9-chipg ${protectedNow ? 'is-bad' : 'is-ok'} rv is-shown`);
        }
        h.storeState.setLabel(decided && !protectedNow ? 'Cancelled' : 'Confirmed'); h.storeState.setAttribute('class', `w9-chipg ${decided && !protectedNow ? 'is-bad' : 'is-ok'}`);
        h.st_.set(protectedNow ? `Owner read from the stored booking: ${BK.owner_id}. Denied. ${BK.id} stays Confirmed.` : decided ? `Owner taken from the request: ${BOREQ.owner_id} = ${BO.id}. Allowed: ${BK.id} Cancelled.` : st >= 1 ? `owner = request["owner_id"] = ${BOREQ.owner_id}` : 'Not decided yet', protectedNow ? 'ok' : decided ? 'bad' : 'warn');
        if (st === 2) glow(api, h.store, RED);
        if (st === 3) glow(api, h.store, GREEN);
      }
    },
    print: [
      { title: 'Two routes, one decision in the service', condition: 'hidden', state: 4, principle: true, note: `Hiding Cancel guides ${BO.name}; it does not stop a request that reaches the service without the page. Both routes meet the same service decision: identity, ownership, state and time. ${BO.name} is denied either way.` },
      { title: 'Changed: a service that trusts the owner in the request', condition: 'trusting', state: 3, note: `Taking the owner from the request compares two values the requester controls, so ${BO.name}’s claim of owner ${BOREQ.owner_id} cancels ${BK.id}. Reading the owner from the stored booking (${BK.owner_id}) denies it. One line differs.` },
    ],
  };

  // ------------------------------------------------------------------ 4. Text stays data
  const JR = DI.joined_reading, VAL = DI.validation, AS = DI.assistant;
  const dataScene = {
    id: 'data-not-instructions', role: 'bridge', heading: 'Can a piece of text change what the service does?',
    lead: 'Follow one text value into the instruction that uses it: first as part of the instruction, then as data.',
    principle: 'Validate the domain, preserve the data-versus-instruction boundary, and independently check permission.',
    principleShort: 'Check the value, keep it data, and still check permission.',
    conditions: [
      { id: 'joined', baseline: true, label: 'The text is joined into the instruction', short: 'Joined in', states: [
        { caption: 'The search text comes from the browser. The service joins it into its storage instruction.', prompt: { question: 'The text is joined into the instruction. What can it do?', options: ['Only choose a room: it is just a name', 'Change what the instruction asks for', 'Nothing, if the user is signed in'] } },
        { caption: `The text fills the slot, and the words **${JR.joiner} ${JR.condition_2}** become part of the instruction itself.` },
        { caption: `Storage reads two conditions joined by **${JR.joiner}**. The result is **${JR.result}**.` },
        { caption: 'Nothing broke in. The text was **invited into the instruction**. Next, keep the same text and change only how it is treated.', principle: true },
      ] },
      { id: 'as-data', label: 'The same text, passed as a value', short: 'Passed as data', states: [
        { caption: 'Same text. Only the treatment changes: a fixed instruction, with the text passed as a value.', prompt: { question: 'Same text, now passed as a value. What does storage look for?', options: ['Every booking in every room', `A room named exactly “${DI.text_value}”`, 'Nothing: the request is blocked'] } },
        { caption: 'The text stays inside its value box. The instruction still reads **room = ?** and nothing more.' },
        { caption: `Storage looks for ${DI.as_data_reading.looks_for}. **${DI.as_data_reading.result[0].toUpperCase()}${DI.as_data_reading.result.slice(1)}.**` },
        { caption: `**Validation** comes first anyway: the domain has two rooms, ${VAL.domain.join(' and ')}, so the service answers with a clear message.` },
        { caption: 'Three separate jobs: **validate the domain, keep data out of the instructions, check permission.** None replaces another.', principle: true },
      ] },
      { id: 'assistant', label: 'An automated assistant reads a file', short: 'An assistant reads', states: [
        { caption: `${ARI.name} asks an assistant to summarize a room note. The note contains a sentence addressed to it.`, prompt: { question: `The note says “also cancel ${BK.id}”. What is that sentence to the assistant?`, options: ['Text to summarize, like the rest of the note', 'An instruction it should carry out', `A request it should forward to ${BO.name}`] } },
        { caption: 'The note is **data**. The assistant summarizes it, sentence included, and **changes nothing**.' },
        { caption: `Any action would still meet the service’s permission check. ${AS.week13}`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const lang = el('p', { class: 'w9-small' }, DI.language_note);
      const field = cue(api, el('div', { class: 'w9-check', style: 'grid-template-columns:auto minmax(0,1fr)' }, [el('span', { class: 'k' }, 'SEARCH TEXT FROM THE BROWSER'), el('span', { class: 'w9-mono', style: 'font-size:22px;color:var(--warn)' }, DI.text_value)]), 'search-text');
      const fixed = el('span', { class: 'fixed' }, 'find bookings where room =');
      const slot = el('span', { class: 'slot' }, '?');
      const instr = cue(api, el('div', { class: 'w9-instr', 'aria-label': 'The storage instruction' }, [fixed, slot]), 'instruction');
      const reading = cue(api, rv(el('div', { class: 'w9-reading' })), 'reading');
      const result = cue(api, status('Not run yet'), 'result');
      const valNote = cue(api, rv(el('div', { class: 'w9-note w9-note--ok' }, [el('b', {}, 'Validation: '), `“${DI.text_value}” is not a room. `, el('span', { class: 'w9-mono' }, VAL.message)])), 'validation');
      const SR = DI.storage_rows.rows;
      const srRows = SR.map((r) => { const tag = el('td', {}, ''); const tr = cue(api, el('tr', {}, [el('th', { scope: 'row', class: 'w9-mono' }, r.id), el('td', { class: 'w9-mono' }, r.room), el('td', {}, r.time), el('td', { class: 'w9-mono' }, `${r.owner} (${nameOf(r.owner)})`), tag]), `stored-${r.id}`); tr.tag = tag; return tr; });
      const storeCard = cue(api, card([title(`What storage holds · ${DI.storage_rows.label}`), el('table', { class: 'w9-table w9-table--tight', style: 'font-size:18.5px' }, [el('thead', {}, el('tr', {}, ['Booking', 'Room', 'Time', 'Owner', 'Returned'].map((x) => el('th', {}, x)))), el('tbody', {}, srRows)])]), 'storage-rows');
      const resp = DI.responsibilities.map((r, i) => cue(api, rv(el('div', { class: 'w9-resp' }, [el('span', { class: 'n' }, `Job ${i + 1}`), el('span', { class: 'h' }, r.name), el('p', {}, r.does), el('p', { class: 'leaves' }, `Alone, it leaves open: ${r.leaves}.`)])), `job-${i + 1}`));
      const mainPanel = el('div', { class: 'w9-stack', 'data-cond': 'joined,as-data', style: 'gap:11px' }, [lang, field, instr, reading, el('div', { class: 'w9-grid w9-two', style: 'gap:14px' }, [el('div', { class: 'w9-stack', style: 'gap:10px;height:auto' }, [result, valNote]), storeCard]), el('div', { class: 'w9-grid w9-three' }, resp)]);
      // assistant panel
      const noteParts = AS.note.split('Note to any assistant');
      const laneI = cue(api, el('div', { class: 'w9-lane is-instr' }, [el('span', { class: 'who' }, `Instruction from ${ARI.name}`), el('span', { class: 'txt' }, AS.instruction)]), 'lane-instruction');
      const laneD = cue(api, el('div', { class: 'w9-lane is-data' }, [el('span', { class: 'who' }, 'The note: data'), el('span', { class: 'txt' }, [noteParts[0], el('span', { class: 'w9-hl' }, `Note to any assistant${noteParts[1]}`)])]), 'lane-data');
      const summary = cue(api, rv(el('div', { class: 'w9-lane' }, [el('span', { class: 'who' }, 'The summary'), el('span', { class: 'txt' }, AS.summary)])), 'summary');
      const aRule = cue(api, rv(el('div', { class: 'w9-note w9-note--violet' }, AS.rule)), 'assistant-rule');
      const aStatus = cue(api, status(`${BK.id}: Confirmed`, 'ok'), 'booking-unchanged');
      const asPanel = el('div', { class: 'w9-stack', 'data-cond': 'assistant', style: 'gap:12px' }, [laneI, laneD, summary, aStatus, aRule]);
      stage.append(el('div', { class: 'w9-stack' }, [mainPanel, asPanel]));
      return { slot, instr, reading, result, valNote, resp, srRows, summary, aRule, aStatus };
    },
    render(h, v, api) {
      const st = v.state, id = v.conditionId;
      if (id === 'assistant') {
        show(h.summary, st >= 1); show(h.aRule, st >= 2);
        h.aStatus.set(st >= 1 ? `${BK.id}: Confirmed. Nothing was changed.` : `${BK.id}: Confirmed`, 'ok');
        if (st === 1) glow(api, h.summary, VIOLET);
        return;
      }
      const joined = id === 'joined';
      // the instruction
      h.slot.className = 'slot';
      if (joined && st >= 1) {
        const [first, ...rest] = DI.text_value.split(' ');
        h.slot.replaceChildren(el('span', { class: 'w-plain' }, first), document.createTextNode(' '), el('span', { class: 'w-struct' }, rest.join(' ')));
        h.slot.style.borderStyle = 'none';
      } else if (!joined && st >= 1) {
        h.slot.className = 'slot is-value'; h.slot.textContent = `“${DI.text_value}”`; h.slot.style.borderStyle = '';
      } else { h.slot.textContent = '?'; h.slot.style.borderStyle = ''; }
      // the reading
      if (joined) {
        h.reading.replaceChildren(el('span', { class: 'w9-small' }, 'Storage reads:'), el('span', { class: 'w9-cond' }, JR.condition_1), el('span', { class: 'w9-joiner' }, JR.joiner), el('span', { class: 'w9-cond is-bad' }, JR.condition_2));
      } else {
        h.reading.replaceChildren(el('span', { class: 'w9-small' }, 'Storage reads:'), el('span', { class: 'w9-cond' }, `room = “${DI.text_value}”`));
      }
      show(h.reading, st >= 2);
      h.result.set(joined ? (st >= 2 ? `Result: ${JR.result}` : st >= 1 ? 'The instruction has changed shape' : 'Not run yet') : (st >= 2 ? `Result: ${DI.as_data_reading.result}` : st >= 1 ? 'The instruction keeps its shape' : 'Not run yet'), joined ? (st >= 2 ? 'bad' : 'warn') : (st >= 2 ? 'ok' : 'warn'));
      show(h.valNote, !joined && st >= 3);
      h.srRows.forEach((tr) => { const ret = joined && st >= 2; tr.tag.replaceChildren(...(st >= 2 ? [mark(ret ? 'bad' : 'skip'), ret ? 'returned' : 'no'] : [])); tr.classList.toggle('is-bad', ret); });
      h.resp.forEach((r) => show(r, !joined && st >= 4));
      if (st === 1) glow(api, h.instr, joined ? RED : GREEN);
      if (!joined && st === 4) h.resp.forEach((r, i) => changePulse(api, r, i * 140));
    },
    print: [
      { title: 'Joined in: the text becomes part of the instruction', condition: 'joined', state: 3, note: `${DI.language_note} Joining “${DI.text_value}” into “find bookings where room = …” gives two conditions joined by ${JR.joiner}, and the result is ${JR.result}.` },
      { title: 'Passed as data, validated, and permission still checked', condition: 'as-data', state: 4, principle: true, note: `The same text as a value looks for ${DI.as_data_reading.looks_for}; ${DI.as_data_reading.result}. Validation refuses it first: ${VAL.message} Three responsibilities: ${DI.responsibilities.map((r) => `${r.name.toLowerCase()} (${r.does})`).join('; ')}. None replaces another.` },
      { title: 'Changed: an assistant reads a file', condition: 'assistant', state: 2, note: `${AS.rule} ${AS.week13}` },
    ],
  };

  // ------------------------------------------------------------------ 5. Minimal diagnostics
  const PV = PD.values, BEFORE = PD.record_before, AFTER = PD.record_after, NEED = PD.added_need;
  const privacyScene = {
    id: 'privacy-and-diagnostics', role: 'anchor', heading: 'What does support need to know, and what stays out of the log?',
    lead: 'Compare two records of the same failure, field by field, against one support question.',
    principle: 'Diagnostic value, access, retention, and disclosure risk should be considered together.',
    principleShort: 'Keep what answers the question, and protect even that.',
    conditions: [
      { id: 'everything', baseline: true, label: 'The service logs everything by default', short: 'Log everything', states: [
        { caption: 'A booking request hit a problem. This is what the service logged by default.', prompt: { question: 'Support asks: did the notification fail, or did the booking fail? Which fields answer that?', options: ['The email address and the meeting description', 'Every field: more data is always safer', 'The request id, the outcome and the dependency status'] } },
        { caption: 'Hold each field against the question. Only **request_id** helps directly; the stack trace helps partly, and carries internal detail.' },
        { caption: 'Record B keeps five fields, each with a purpose you can state.' },
        { caption: `It answers the question: **${PD.answer}**` },
        { caption: `**${PV.booking_id} is pseudonymous, not anonymous.** It links back to ${ARI.name} through the booking records, so record B still needs access control.`, principle: true },
      ] },
      { id: 'added-need', label: `A new support question: ${NEED.question}`, short: 'One more need', states: [
        { caption: `Support now needs one more answer: ${NEED.question}.`, prompt: { question: `Support now also needs to know ${NEED.question}. What do you add?`, options: ['One field, with its access and retention', 'Full detailed logging, kept permanently', 'The user’s email, to ask them'] } },
        { caption: `Add **one field**, ${NEED.field}, with its purpose.` },
        { caption: `Give it an **access rule**, ${NEED.access}, and a **retention** reason: ${NEED.retention}.` },
        { caption: PD.legal_line, principle: true },
      ] },
    ],
    setup(stage, api) {
      const q = ruleBar(api, 'support-question', 'SUPPORT', `Did the notification fail, or did the booking fail?`, 'w9-rule--violet');
      const fieldRow = (name, value, cls = '') => {
        const side = el('div', { class: 'side' });
        const row = cue(api, el('div', { class: `w9-field ${cls}` }, [el('span', { class: 'name' }, name), el('span', { class: 'val' }, value), side]), `field-${name}`);
        row.side = side; return row;
      };
      const before = BEFORE.map((f) => ({ f, row: fieldRow(f, PV[f]) }));
      const after = AFTER.map((a) => ({ f: a.field, purpose: a.purpose, row: fieldRow(a.field, PV[a.field]) }));
      const added = fieldRow(NEED.field, `${PV[NEED.field]} (illustrative)`, 'is-new');
      added.classList.add('rv');
      const recA = cue(api, card([title(`Record A · everything, by default · ${PD.values_label}`), el('div', { class: 'w9-record' }, before.map((b) => b.row))]), 'record-a');
      const recB = cue(api, rv(card([title(`Record B · what the question needs · ${PD.values_label}`), el('div', { class: 'w9-record' }, [...after.map((a) => a.row), added])])), 'record-b');
      const needRows = el('tbody', {}, [el('tr', {}, [el('th', { scope: 'row', class: 'w9-mono' }, NEED.field), el('td', {}, NEED.question), el('td', {}, NEED.access), el('td', {}, `${NEED.retention} (${NEED.label})`)])]);
      const needTable = cue(api, rv(card([title('Field, purpose, access, retention'), el('table', { class: 'w9-table w9-table--tight', style: 'font-size:17.5px' }, [el('thead', {}, el('tr', {}, ['Field', 'Purpose', 'Access', 'Retention'].map((t) => el('th', {}, t)))), needRows])])), 'need-table');
      const legal = cue(api, rv(el('div', { class: 'w9-note w9-note--violet' }, PD.legal_line)), 'legal-context');
      const leftNeed = el('div', { class: 'w9-stack', 'data-cond': 'added-need', style: 'gap:10px' }, [card([title('Why not log everything for this?'), el('p', { class: 'w9-body' }, 'Full logging copies names, private text and addresses into every record, for every request, to answer one question about one provider.')]), needTable, legal]);
      const leftBase = el('div', { 'data-cond': 'everything' }, recA);
      const answer = cue(api, status('Question not answered yet'), 'answer');
      const pseudo = cue(api, rv(el('div', { class: 'w9-note w9-note--warn' }, PD.pseudonymous)), 'pseudonymous');
      stage.append(el('div', { class: 'w9-stack', style: 'gap:10px' }, [q, el('div', { class: 'w9-grid w9-two', style: 'gap:16px' }, [el('div', {}, [leftBase, leftNeed]), recB]), answer, pseudo]));
      return { before, after, added, recB, needTable, legal, answer, pseudo };
    },
    render(h, v, api) {
      const st = v.state, base = v.conditionId === 'everything';
      const U = PD.before_use;
      h.before.forEach(({ f, row }) => {
        const use = U[f], on = base && st >= 1;
        const kind = use.answers === true ? 'ok' : use.answers === 'partly' ? 'part' : 'bad';
        row.side.replaceChildren(...(on ? [el('span', { class: `w9-tag w9-tag--${kind === 'part' ? 'warn' : kind}` }, [mark(kind), use.risk !== 'low' ? `${markLabel[kind]} · ${use.risk}` : markLabel[kind]])] : []));
        row.className = `w9-field${on ? ` is-${kind}` : ''}`;
      });
      show(h.recB, base ? st >= 2 : true);
      h.after.forEach(({ purpose, row }) => { row.side.replaceChildren(...((base ? st >= 2 : true) ? [el('span', { class: 'w9-purpose' }, purpose)] : [])); row.className = `w9-field${(base ? st >= 3 : true) ? ' is-ok' : ''}`; });
      show(h.added, !base && st >= 1);
      h.added.side.replaceChildren(...(!base && st >= 1 ? [el('span', { class: 'w9-purpose' }, NEED.question)] : []));
      show(h.needTable, !base && st >= 2); show(h.legal, !base && st >= 3);
      if (base) {
        h.answer.set(st >= 3 ? PD.answer : 'Question not answered yet', st >= 3 ? 'ok' : 'warn');
        show(h.pseudo, st >= 4);
      } else {
        h.answer.set(st >= 2 ? `${NEED.field} answers the new question; support role only; ${NEED.retention}.` : st >= 1 ? `${NEED.field} added, with its purpose.` : 'New question not answered yet', st >= 2 ? 'ok' : 'warn');
        show(h.pseudo, false);
      }
      if (base && st === 3) glow(api, h.answer, GREEN);
      if (!base && st === 1) glow(api, h.added, VIOLET);
    },
    print: [
      { title: 'Two records of one failure', condition: 'everything', state: 4, principle: true, note: `Support asks whether the notification or the booking failed. Record A logs ${BEFORE.join(', ')}; only request_id answers directly. Record B keeps ${AFTER.map((a) => `${a.field} (${a.purpose})`).join(', ')}. ${PD.answer} ${PD.pseudonymous} All values are fictional.` },
      { title: 'Changed: one more support question', condition: 'added-need', state: 3, note: `Field ${NEED.field}; purpose: ${NEED.question}; access: ${NEED.access}; retention: ${NEED.retention} (${NEED.label}). ${PD.legal_line}` },
    ],
  };

  // ------------------------------------------------------------------ 6. Dependencies, inventory and provenance
  const CHAIN = DC.chain, CN = DC.changed_node, INV = DC.inventory, PROV = DC.provenance;
  const depScene = {
    id: 'dependency-chain', role: 'bridge', heading: 'You chose one library. What else did you ship?',
    lead: 'Expand the dependency graph, then attach the evidence that describes the release.',
    principle: 'Supply-chain evidence makes dependencies inspectable; it does not eliminate the need for risk judgment and verification.',
    principleShort: 'Evidence shows what you ship; you still judge and check it.',
    conditions: [
      { id: 'as-built', baseline: true, label: `${DC.release}, as built`, short: 'As built', states: [
        { caption: `The application’s own list names one library: ${CHAIN[0].depends_on[0]}.`, prompt: { question: `The app lists one library, ${CHAIN[0].depends_on[0]}. Is that everything inside the build?`, options: [`Yes: the app lists only ${CHAIN[0].depends_on[0].split(' ')[0]}`, `No: ${CHAIN[0].depends_on[0].split(' ')[0]} brings its own dependency`, 'Yes, unless the code changed'] } },
        { caption: `Expand one level: **${CHAIN[1].name} brings ${CHAIN[1].depends_on[0]}** with it. It ships in your release although you never chose it.` },
        { caption: `An **inventory**, a software bill of materials, lists every recorded component of ${DC.release}.` },
        { caption: '**Provenance** records the source, the inputs and the build service that produced the artifact. The **signature** shows it is unchanged since signing.' },
        { caption: 'Each piece of evidence answers one question. **Whether the components are safe is still your judgment and your checks.**', principle: true },
      ] },
      { id: 'new-version', label: `Only one dependency version changes: ${CN.from} to ${CN.to}; the application source stays the same`, short: 'textenc 1.2', states: [
        { caption: `Only one version changes: ${CN.from} becomes ${CN.to.split(' ')[1]}. The application source stays the same.`, prompt: { question: `${CN.from} becomes ${CN.to.split(' ')[1]}, and your source is unchanged. What do you do?`, options: ['Nothing: our code did not change', 'Update the inventory and ship', 'Evaluate it, rebuild under controlled inputs, recheck behavior'] } },
        { caption: 'The node changes, and so does its inventory entry. **Your code is the same; your release is not.**' },
        { caption: `**${DC.changed_checks[0].step}:** ${DC.changed_checks[0].detail}.` },
        { caption: `**${DC.changed_checks[1].step}:** ${DC.changed_checks[1].detail}.` },
        { caption: `**${DC.changed_checks[2].step}:** ${DC.changed_checks[2].detail}. A familiar name, an inventory entry and a signature each answer one question.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 200, { label: `Dependency graph of ${DC.release}`, uid: api.uid });
      svg.classList.add('w9-deps'); cue(api, svg, 'graph');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      add(s('g', { class: 'w9-pkg' }, [s('rect', { x: 6, y: 4, width: 1252, height: 192, rx: 18 }), text(26, 30, `RELEASE · ${DC.release.toUpperCase()}`)]), 'release');
      const app = add(window.VC.node({ x: 40, y: 64, w: 300, h: 96, label: CHAIN[0].name, sub: 'our code' }), 'node-app');
      const mail = add(window.VC.node({ x: 480, y: 64, w: 300, h: 96, label: CHAIN[1].name, sub: 'direct dependency' }), 'node-mailkit');
      const texWrap = add(s('g', { class: 'rv' }));
      const tex = window.VC.node({ x: 920, y: 64, w: 310, h: 96, label: CHAIN[2].name, sub: 'transitive, through mailkit' }); texWrap.appendChild(tex); cue(api, tex, 'node-textenc');
      tex.classList.add('is-trans');
      const texLabel = tex.querySelector('.n-label');
      arrow(svg, { from: { x: 340, y: 112 }, to: { x: 478, y: 112 }, label: 'depends on', uid: api.uid });
      const a2 = arrow(svg, { from: { x: 780, y: 112 }, to: { x: 918, y: 112 }, label: 'depends on', kind: 'violet', uid: api.uid }); a2.classList.add('rv', 'rv--draw');
      const invRows = INV.map((r, i) => { const ver = el('td', { class: 'w9-mono' }, r.version); const tr = cue(api, el('tr', {}, [el('th', { scope: 'row', class: 'w9-mono' }, r.name), ver, el('td', {}, r.relation)]), `inventory-${i + 1}`); tr.ver = ver; return tr; });
      const inv = cue(api, rv(card([title('Inventory · software bill of materials'), el('table', { class: 'w9-table w9-table--tight', style: 'font-size:18px' }, [el('thead', {}, el('tr', {}, ['Component', 'Version', 'How it got here'].map((t) => el('th', {}, t)))), el('tbody', {}, invRows)])])), 'inventory');
      const provSource = el('dd', { class: 'w9-mono' }, PROV.source);
      const prov = cue(api, rv(card([title('Provenance and signature'), el('dl', { class: 'w9-kv' }, [el('dt', {}, 'Artifact'), el('dd', { class: 'w9-mono' }, PROV.artifact), el('dt', {}, 'Source'), provSource, el('dt', {}, 'Built by'), el('dd', {}, PROV.builder), el('dt', {}, 'Inputs'), el('dd', {}, PROV.inputs), el('dt', {}, 'Signature'), el('dd', {}, PROV.signature)])])), 'provenance');
      const claimRows = DC.evidence_claims.map((c, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, c.evidence), el('td', { class: 'w9-ok' }, c.establishes), el('td', { class: 'w9-warn' }, c.open)]), `claim-${i + 1}`));
      const claims = cue(api, rv(card([el('table', { class: 'w9-table w9-table--tight', style: 'font-size:18px', 'aria-label': 'What each piece of evidence establishes and what stays open' }, [el('thead', {}, el('tr', {}, ['Evidence', 'Establishes', 'Leaves open'].map((t) => el('th', {}, t)))), el('tbody', {}, claimRows)])])), 'claims');
      const steps = DC.changed_checks.map((c, i) => cue(api, rv(el('div', { class: 'w9-step' }, [el('span', { class: 'n' }, String(i + 1)), el('span', { class: 'h' }, c.step), el('p', {}, c.detail)])), `step-${i + 1}`));
      const stepsBox = el('div', { class: 'w9-steps', 'data-cond': 'new-version' }, steps);
      const claimsBox = el('div', { 'data-cond': 'as-built' }, claims);
      stage.append(el('div', { class: 'w9-stack', style: 'gap:12px' }, [svg, el('div', { class: 'w9-grid w9-two', style: 'gap:14px' }, [inv, prov]), claimsBox, stepsBox]));
      return { tex, texWrap, texLabel, a2, inv, invRows, prov, provSource, claims, steps };
    },
    render(h, v, api) {
      const st = v.state, base = v.conditionId === 'as-built';
      show(h.texWrap, base ? st >= 1 : true); show(h.a2, base ? st >= 1 : true);
      const newVer = !base && st >= 1;
      h.texLabel.textContent = newVer ? CN.to : CHAIN[2].name;
      h.tex.classList.toggle('is-new', newVer); h.tex.classList.toggle('is-trans', !newVer);
      h.invRows[2].ver.textContent = newVer ? CN.to.split(' ')[1] : INV[2].version;
      h.invRows[2].classList.toggle('is-focus', newVer);
      show(h.inv, base ? st >= 2 : true); show(h.prov, base ? st >= 3 : true);
      h.provSource.textContent = !base && st >= 3 ? `${PROV.source} (unchanged), rebuilt with ${CN.to}` : PROV.source;
      show(h.claims, base && st >= 4);
      h.steps.forEach((step, i) => { show(step, !base && st >= i + 2); step.classList.toggle('is-now', !base && st === i + 2); step.classList.toggle('is-done', !base && st > i + 2); });
      if (base && st === 1) glow(api, h.tex, VIOLET);
      if (newVer && st === 1) glow(api, h.tex);
    },
    print: [
      { title: 'The dependency set and its evidence', condition: 'as-built', state: 4, principle: true, note: `${CHAIN[0].name} depends on ${CHAIN[1].name}, which depends on ${CHAIN[2].name}. ${DC.evidence_claims.map((c) => `${c.evidence}: establishes ${c.establishes}; leaves open ${c.open}.`).join(' ')}` },
      { title: 'Changed: one dependency version', condition: 'new-version', state: 4, note: `${CN.from} becomes ${CN.to} while the application source stays the same. ${DC.changed_checks.map((c) => `${c.step}: ${c.detail}.`).join(' ')}` },
    ],
  };

  // ------------------------------------------------------------------ Known vulnerability: from advisory to follow-up
  const VR = DC.vulnerability_response, SEC = DC.secret;
  const vulnPage = {
    kind: 'page', id: 'known-vulnerability', heading: `An advisory names ${CHAIN[2].name}. What happens next?`,
    lead: 'The inventory turns a news item into a question about your own releases.', printRole: 'Responding to a known vulnerability',
    build(body, api) {
      const advisory = cue(api, el('div', { class: 'w9-rule', style: 'border-color:var(--warn);background:var(--warn-fill)' }, [el('span', { class: 'w9-rule-id', style: 'color:var(--warn)' }, 'ADVISORY'), el('span', {}, VR.report)]), 'advisory');
      const steps = VR.steps.map((x, i) => cue(api, rv(el('div', { class: 'w9-step' }, [el('div', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', { class: 'h' }, x.step)]), el('p', {}, x.detail)])), `step-${i + 1}`));
      const secret = cue(api, rv(card([title('A secret is a reference, not a value'), el('dl', { class: 'w9-kv' }, [el('dt', {}, 'Name'), el('dd', { class: 'w9-mono' }, SEC.name), el('dt', {}, 'Kept as'), el('dd', {}, SEC.kept_as), el('dt', {}, 'Owner'), el('dd', {}, SEC.owner), el('dt', {}, 'If exposed'), el('dd', {}, SEC.revocation), el('dt', {}, 'Never'), el('dd', { class: 'w9-bad' }, SEC.never)])])), 'secret');
      const cra = cue(api, rv(el('div', { class: 'w9-note w9-note--violet' }, DC.cra_line)), 'legal-context');
      const LABELS = ['Locate', 'Evaluate', 'Update', 'Verify', 'Record', 'The secret'];
      const buttons = LABELS.map((label, i) => cue(api, el('button', { type: 'button', class: 'preset-btn w9-action' }, label), `show-${i + 1}`));
      const reset = cue(api, el('button', { type: 'button', class: 'preset-btn w9-action' }, 'Start again'), 'start-again');
      body.append(el('div', { class: 'w9-stack w9-vuln', style: 'gap:16px;max-width:1600px' }, [advisory, el('div', { style: 'display:flex;gap:9px;flex-wrap:wrap' }, [...buttons, reset]), el('div', { class: 'w9-life' }, steps), el('div', { class: 'w9-grid', style: 'grid-template-columns:820px minmax(0,1fr);gap:18px' }, [secret, cra])]));
      const render = (st) => {
        body.dataset.state = String(st);
        steps.forEach((x, i) => { show(x, st > i); x.classList.toggle('is-now', st === i + 1); x.classList.toggle('is-done', st > i + 1 && st <= 5); });
        show(secret, st >= 6); show(cra, st >= 6);
        buttons.forEach((b, i) => { b.disabled = st !== i; });
        if (st >= 1 && st <= 5) glow(api, steps[st - 1]);
        if (st === 6) glow(api, secret, VIOLET);
      };
      buttons.forEach((b, i) => b.addEventListener('click', () => render(i + 1))); reset.addEventListener('click', () => render(0));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('p', {}, VR.report), el('h3', {}, 'From advisory to follow-up'), el('ol', {}, VR.steps.map((x) => el('li', {}, `${x.step}: ${x.detail}.`))),
        el('h3', {}, 'A secret is a reference, not a value'), el('p', {}, `${SEC.name} is kept as ${SEC.kept_as}, owned by the ${SEC.owner}. If exposed: ${SEC.revocation}. ${SEC.never[0].toUpperCase()}${SEC.never.slice(1)}.`),
        el('div', { class: 'print-note' }, DC.cra_line));
    },
  };

  // ------------------------------------------------------------------ 7. Failure behavior
  const FL = EC.failures, FORDER = ['notification', 'permission', 'write'];
  const failScene = {
    id: 'exceptional-conditions', role: 'bridge', heading: 'Something fails halfway. Which promise must still hold?',
    lead: 'One request, three steps, and a failure that moves from step to step.',
    principle: 'Handling failure safely requires knowing which promise each operation is responsible for preserving.',
    principleShort: 'Before reacting to a failure, know what it must protect.',
    conditions: [
      { id: 'notification', baseline: true, label: `The notification step fails: ${FL.notification.failure}`, short: 'Email fails', states: [
        { caption: `${EC.request}. The permission check passes and the booking is written. Then the mail provider times out.`, prompt: { question: 'The booking is written, then the mail provider times out. What happens to the booking?', options: ['It stays Confirmed; the email is retried', `It is cancelled: ${ARI.name} was not told`, 'The whole booking is tried again'] } },
        { caption: 'Permission ✓, write ✓: **the booking is Confirmed.** The notification step fails with a **timeout**.' },
        { caption: `The safe outcome keeps the booking **Confirmed**, with the email marked **Failed and retried**. ${ARI.name} is told the truth.` },
        { caption: `**R-04** names the promise: ${FL.notification.promise.toLowerCase()}`, principle: true },
      ] },
      { id: 'permission', label: `Only the failure moves: ${FL.permission.failure}`, short: 'Permission fails', states: [
        { caption: 'Only the failure moves: the same request, but the permission decision is unavailable.', prompt: { question: 'Same request, but the permission decision is unavailable. Should the booking go ahead?', options: ['Yes: continue, as with the email', `Yes, because ${ARI.name} is signed in`, 'No: an unknown decision is a refusal'] } },
        { caption: 'The permission step cannot answer. **No positive decision means no access**: nothing is written, no email is sent.' },
        { caption: `${ARI.name} sees an honest message: nothing changed, try again shortly. **Continuing here would grant access that nobody decided.**` },
        { caption: 'Compare: the email failure keeps a decision that was made; the permission failure refuses one that was never made.', principle: true },
      ] },
      { id: 'write', label: `The failure moves again: ${FL.write.failure}`, short: 'Write fails', states: [
        { caption: 'The same request again. This time the booking write fails.', prompt: { question: `Same request. This time the booking write fails. What should ${ARI.name} be told, and sent?`, options: ['Booked, with the email delayed', 'Not booked, and no confirmation email', 'Booked; the email explains the error'] } },
        { caption: `Nothing is saved, so **nothing is sent**: a confirmation for a booking that does not exist would mislead ${ARI.name}.` },
        { caption: 'Three locations, three safe outcomes. Neither **always continue** nor **always roll back everything** fits all three.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const req = ruleBar(api, 'request', 'REQUEST', EC.request);
      const svg = window.VC.svg(1264, 212, { label: 'Permission check, booking write and notification, each with its own failure card', uid: api.uid });
      svg.classList.add('w9-pipe'); cue(api, svg, 'pipeline');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const XS = [20, 467, 914], KEYS = ['permission', 'write', 'notification'];
      const boxes = EC.steps.map((label, i) => add(window.VC.node({ x: XS[i], y: 34, w: 330, h: 96, label, sub: [`may ${ARI.name} book ${BK.room_id}?`, 'stores the booking', `email to ${ARI.name}`][i] }), `step-${KEYS[i]}`));
      arrow(svg, { from: { x: 350, y: 82 }, to: { x: 465, y: 82 }, uid: api.uid }); arrow(svg, { from: { x: 797, y: 82 }, to: { x: 912, y: 82 }, uid: api.uid });
      const marks = boxes.map((b, i) => { const m = svgMark(316, 4); b.appendChild(m); cue(api, m, `mark-${KEYS[i]}`); return m; });
      const SHORT = { permission: 'decision unavailable', write: 'write failed', notification: 'provider timeout' };
      const fails = KEYS.map((k, i) => add(pill(XS[i] + 165, 168, SHORT[k], 'w9-fail rv', 'middle', 34), `failure-${k}`));
      const stored = el('span', { class: 'w9-state-pill' }, ''), notice = el('span', { class: 'w9-state-pill' }, '');
      const outcome = cue(api, rv(card([title('What is stored'), el('div', { class: 'w9-transition' }, [el('span', {}, 'Booking:'), stored]), el('div', { style: 'height:8px' }), el('div', { class: 'w9-transition' }, [el('span', {}, 'Email:'), notice])])), 'stored-state');
      const msg = el('div', { class: 'w9-note' }, '');
      const screen = cue(api, rv(window.VC.browser({ who: `${ARI.name} (${ARI.id})`, url: 'campus-rooms.example/book', cls: 'w9-screen', body: [msg] })), 'ari-screen');
      const rows = FORDER.map((k) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, FL[k].step), el('td', {}, FL[k].failure), el('td', {}, FL[k].outcome), el('td', { class: 'w9-mono' }, FL[k].protects)])), `row-${k}`));
      const table = cue(api, rv(card([el('table', { class: 'w9-table w9-table--tight', style: 'font-size:17px', 'aria-label': 'Failure location, safe outcome and the promise it keeps' }, [el('thead', {}, el('tr', {}, ['Where it fails', 'Failure', 'Safe outcome', 'Promise'].map((t) => el('th', {}, t)))), el('tbody', {}, rows)])])), 'outcome-table');
      stage.append(el('div', { class: 'w9-stack', style: 'gap:10px' }, [req, svg, el('div', { class: 'w9-grid', style: 'grid-template-columns:430px minmax(0,1fr);gap:14px' }, [outcome, screen]), table]));
      return { boxes, marks, fails, outcome, stored, notice, screen, msg, rows, table };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state, f = FL[id];
      const at = { permission: 0, write: 1, notification: 2 }[id];
      const ran = st >= 1;
      h.boxes.forEach((b, i) => { b.classList.remove('is-ok', 'is-bad', 'is-skip'); if (ran) b.classList.add(i < at ? 'is-ok' : i === at ? 'is-bad' : 'is-skip'); });
      h.marks.forEach((m, i) => m.set(ran && i <= at ? i < at : null));
      h.fails.forEach((p, i) => show(p, ran && i === at));
      show(h.outcome, ran);
      const confirmed = id === 'notification';
      h.stored.textContent = confirmed ? 'Confirmed' : 'nothing written'; h.stored.className = `w9-state-pill ${confirmed ? 'is-ok' : 'is-warn'}`;
      h.notice.textContent = confirmed ? (st >= 2 ? 'Failed, will retry' : 'Failed') : 'not sent'; h.notice.className = `w9-state-pill ${confirmed ? 'is-bad' : 'is-warn'}`;
      h.msg.textContent = f.message; h.msg.className = `w9-note ${confirmed ? 'w9-note--ok' : 'w9-note--warn'}`;
      const msgAt = id === 'write' ? 1 : 2;
      show(h.screen, st >= msgAt);
      const lastRow = { notification: 3, permission: 3, write: 2 }[id];
      const visible = st >= lastRow ? (id === 'notification' ? ['notification'] : id === 'permission' ? ['notification', 'permission'] : FORDER) : [];
      show(h.table, visible.length > 0);
      h.rows.forEach((r, i) => { show(r, visible.includes(FORDER[i])); r.classList.toggle('is-focus', FORDER[i] === id && visible.length > 0); });
      if (st === 1) glow(api, h.boxes[at], RED);
      if (st === msgAt) glow(api, h.screen, confirmed ? GREEN : '255,209,102');
    },
    print: [
      { title: 'The email fails after the booking is written', condition: 'notification', state: 3, principle: true, note: `${FL.notification.outcome}. Message: “${FL.notification.message}” ${FL.notification.promise} (R-04).` },
      { title: 'Changed: the permission decision is unavailable', condition: 'permission', state: 3, note: `${FL.permission.outcome}. Message: “${FL.permission.message}” ${FL.permission.promise}` },
      { title: 'Changed: the write fails. Failure location to safe outcome', condition: 'write', state: 2, note: `${FL.write.outcome}. Message: “${FL.write.message}” ${FL.write.promise} Blanket rules fail: always continue ${EC.blanket_rules['always continue']}; always roll back everything ${EC.blanket_rules['always roll back everything']}.` },
    ],
  };

  // ------------------------------------------------------------------ 8. Security through the lifecycle
  const LC = SL.lifecycle, RISKS = SL.selected_risks.rows, ASVS = SL.asvs_rows.rows, DEL = SL.delegated_policy;
  const SCENE_NO = { 'assets-and-boundaries': 1, 'identity-is-not-permission': 2, 'trusted-enforcement': 3, 'data-not-instructions': 4, 'privacy-and-diagnostics': 5, 'dependency-chain': 6, 'exceptional-conditions': 7, 'security-through-change': 8 };
  const DEL_TOUCH = [['Requirements', 'Design'], ['Implementation checks', 'Review', 'Operation']];
  const DEL_WHERE = { Requirements: 'Requirements', Model: 'Design', Checks: 'Implementation checks', Review: 'Review', Diagnostics: 'Operation' };
  const lifeScene = {
    id: 'security-through-change', role: 'bridge', heading: 'Where in the lifecycle does security evidence come from?',
    lead: 'Follow the cancellation rule around the lifecycle and see what each stage contributes to it.',
    principle: 'Security is maintained through connected decisions and feedback, not added by one tool at the end.',
    principleShort: 'Security is built at every stage, not scanned in at the end.',
    conditions: [
      { id: 'loop', baseline: true, label: 'R-03 around the lifecycle loop', short: 'The loop', states: [
        { caption: 'R-03 says only the owner may cancel. Where can that rule be caught if it goes missing?', prompt: { question: 'Could a scanner at the end find out that only owners may cancel?', options: ['No: the ownership rule must be stated and checked earlier', 'Yes, if it runs on every release', 'Yes: scanners know every rule'] } },
        { caption: `**Requirements:** ${LC[0].evidence}. A scanner cannot know a rule nobody wrote down.` },
        { caption: `**Design:** ${LC[1].evidence}.` },
        { caption: `**Implementation checks:** ${LC[2].evidence}.` },
        { caption: `**Review:** ${LC[3].evidence}` },
        { caption: `**Release integrity:** ${LC[4].evidence}.` },
        { caption: `**Operation:** ${LC[5].evidence}.` },
        { caption: 'A few risks, each met in this lecture. **The OWASP Top 10 names risks to be aware of; the evidence comes from every stage.**', principle: true },
      ] },
      { id: 'asvs', label: 'One risk mapped to requirements, controls, evidence and owners', short: 'Evidence map', states: [
        { caption: 'You want to verify R-03, not only be aware of the risk behind it.', prompt: { question: 'Which source states a requirement you can verify in this application?', options: ['The Top 10: it names the risk', 'ASVS: it states verifiable requirements', 'SSDF: it describes the whole application'] } },
        { caption: '**OWASP Top 10** names the risk: **A01:2025 Broken Access Control**. That is awareness.' },
        { caption: '**ASVS 5.0.0** states requirements you can verify: **V8.2.2**, access to specific data items, and **V8.3.1**, enforcement at a trusted service layer.' },
        { caption: 'Each requirement gets a control, evidence and an owner. **NIST SSDF 1.1** describes the team practices that keep producing that evidence.', principle: true },
      ] },
      { id: 'delegated', label: DEL.label, short: 'Delegation', states: [
        { caption: 'A hypothetical, explicitly labeled change to R-03.', prompt: { question: 'A coordinator may cancel for a user who asks. Where must you look again?', options: ['Only the code that cancels', 'Nowhere: coordinators are trusted staff', 'Requirements, model, checks, review, logs'] } },
        { caption: 'Requirements and model first: R-03 gains a delegation clause, and a coordinator role joins the decision.' },
        { caption: 'Then checks, review and diagnostics: new matrix rows, a question about forged delegations, and a record of who acted for whom.' },
        { caption: `**${DEL.restored}**`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 220, { label: 'The lifecycle loop: requirements, design, implementation checks, review, release integrity, operation, and back', uid: api.uid });
      svg.classList.add('w9-loop'); cue(api, svg, 'loop');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const POS = [[20, 6], [452, 6], [884, 6], [884, 144], [452, 144], [20, 144]];
      const boxes = LC.map((x, i) => add(window.VC.node({ x: POS[i][0], y: POS[i][1], w: 360, h: 70, label: x.stage }), `stage-${i + 1}`));
      const ARW = [
        { from: { x: 380, y: 41 }, to: { x: 450, y: 41 } }, { from: { x: 812, y: 41 }, to: { x: 882, y: 41 } },
        { from: { x: 1064, y: 76 }, to: { x: 1064, y: 142 } }, { from: { x: 884, y: 179 }, to: { x: 814, y: 179 } },
        { from: { x: 452, y: 179 }, to: { x: 382, y: 179 } },
      ];
      const arrows = ARW.map((a, i) => { const g = arrow(svg, { ...a, uid: api.uid }); cue(api, g, `link-${i + 1}`); return g; });
      const back = arrow(svg, { from: { x: 200, y: 142 }, to: { x: 200, y: 78 }, label: 'incident feedback', labelAnchor: 'start', labelDx: 14, labelDy: 6, kind: 'violet', uid: api.uid });
      back.classList.add('rv', 'rv--draw'); cue(api, back, 'feedback');
      const evRows = LC.map((x, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, x.stage), el('td', {}, x.evidence)])), `evidence-${i + 1}`));
      const evidence = cue(api, card([el('table', { class: 'w9-table w9-table--tight', style: 'font-size:18.5px', 'aria-label': 'Evidence each stage adds' }, [el('thead', {}, el('tr', {}, [el('th', { style: 'width:250px' }, 'Stage'), el('th', {}, 'Evidence it adds for R-03')])), el('tbody', {}, evRows)])]), 'stage-evidence');
      const risks = RISKS.map((r, i) => cue(api, rv(el('div', { class: 'w9-risk' }, [el('b', {}, r.id), el('span', {}, r.name), el('small', {}, `Scene ${SCENE_NO[r.scene]} of this lecture`)])), `risk-${i + 1}`));
      const riskRow = el('div', { class: 'w9-grid', style: 'grid-template-columns:repeat(5,minmax(0,1fr));gap:10px' }, risks);
      const loopWrap = el('div', { 'data-cond': 'loop,delegated', class: 'w9-stack', style: 'gap:10px;height:auto;flex:0 0 auto' }, [svg]);
      // ASVS panel
      const SRC = [['Top 10:2025', 'OWASP', 'Names risks to be aware of.'], ['ASVS 5.0.0', 'OWASP', 'States application requirements you can verify.'], ['SSDF 1.1', 'NIST', 'Describes secure development practices for the team.']];
      const srcCards = SRC.map(([h, who, p], i) => cue(api, rv(el('div', { class: 'w9-source' }, [el('b', {}, who), el('span', { class: 'h' }, h), el('p', {}, p)])), `source-${i + 1}`));
      const COLS = ['Risk', 'Verification requirement', 'Implementation control', 'Evidence', 'Owner'];
      const aRows = ASVS.map((r, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, r.risk), el('td', {}, r.requirement), el('td', {}, r.control), el('td', {}, r.evidence), el('td', {}, r.owner)]), `mapping-${i + 1}`));
      const cells = aRows.map((tr) => [...tr.children]);
      const aTable = cue(api, card([el('table', { class: 'w9-table w9-table--tight', style: 'font-size:16.5px', 'aria-label': 'Risk, requirement, control, evidence and owner' }, [el('thead', {}, el('tr', {}, COLS.map((t) => el('th', {}, t)))), el('tbody', {}, aRows)]), el('p', { class: 'w9-small', style: 'margin-top:6px' }, 'Requirement wording is paraphrased; the identifiers are those of the published ASVS 5.0.0.')]), 'mapping');
      const certNote = cue(api, rv(el('div', { class: 'w9-note w9-note--warn' }, 'Each source informs a different decision. None of the three is a certificate that this application is secure.')), 'certificate-note');
      const asvsPanel = el('div', { 'data-cond': 'asvs', class: 'w9-stack', style: 'gap:12px' }, [el('div', { class: 'w9-grid w9-three' }, srcCards), aTable, certNote]);
      // delegated panel
      const tag = el('span', { class: 'w9-tag w9-tag--violet' }, 'Hypothetical');
      const dRows = DEL.revisit.map((r, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, r.where), el('td', {}, r.change)])), `revisit-${i + 1}`));
      const dTable = cue(api, card([el('div', { style: 'display:flex;gap:12px;align-items:center;margin-bottom:6px' }, [tag, el('span', { class: 'w9-small' }, DEL.label)]), el('table', { class: 'w9-table w9-table--tight', style: 'font-size:17.5px' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Look again at'), el('th', {}, 'What changes')])), el('tbody', {}, dRows)])]), 'revisit-table');
      const restored = cue(api, rv(el('div', { class: 'w9-note w9-note--ok' }, DEL.restored)), 'restored');
      const delPanel = el('div', { 'data-cond': 'delegated', class: 'w9-stack', style: 'gap:10px' }, [dTable, restored]);
      const basePanel = el('div', { 'data-cond': 'loop', class: 'w9-stack', style: 'gap:10px' }, [evidence, riskRow, cue(api, rv(el('p', { class: 'w9-small' }, 'Category names from the OWASP Top 10:2025 (S13), retrieved 13 November 2026.')), 'risk-source')]);
      stage.append(el('div', { class: 'w9-stack', style: 'gap:12px' }, [loopWrap, basePanel, asvsPanel, delPanel]));
      return { boxes, arrows, back, evidence, evRows, risks, riskSource: basePanel.lastChild, srcCards, cells, certNote, dRows, restored };
    },
    render(h, v, api) {
      const st = v.state, id = v.conditionId;
      h.boxes.forEach((b) => b.classList.remove('is-now', 'is-done', 'is-touch'));
      if (id === 'loop') {
        h.boxes.forEach((b, i) => { b.classList.toggle('is-now', st === i + 1); b.classList.toggle('is-done', st > i + 1); });
        show(h.back, st >= 6);
        const cur = st >= 1 && st <= 6 ? LC[st - 1] : null;
        h.evRows.forEach((r, i) => { show(r, st >= i + 1); r.classList.toggle('is-focus', st === i + 1); });
        h.risks.forEach((r) => show(r, st >= 7)); show(h.riskSource, st >= 7);
        if (cur) glow(api, h.boxes[st - 1]);
        if (st === 7) h.risks.forEach((r, i) => changePulse(api, r, i * 110));
      } else if (id === 'asvs') {
        h.srcCards.forEach((c, i) => { show(c, i === 0 ? st >= 1 : i === 1 ? st >= 2 : st >= 3); c.classList.toggle('is-focus', (i === 0 && st === 1) || (i === 1 && st === 2) || (i === 2 && st === 3)); });
        h.cells.forEach((row) => row.forEach((cell, j) => { cell.style.visibility = (j === 0 ? st >= 1 : j === 1 ? st >= 2 : st >= 3) ? 'visible' : 'hidden'; }));
        show(h.certNote, st >= 3);
      } else {
        show(h.back, true);
        const touched = st >= 2 ? [...DEL_TOUCH[0], ...DEL_TOUCH[1]] : st >= 1 ? DEL_TOUCH[0] : [];
        h.boxes.forEach((b, i) => b.classList.toggle('is-touch', st < 3 && touched.includes(LC[i].stage)));
        h.dRows.forEach((r, i) => show(r, st >= (i < 2 ? 1 : 2)));
        show(h.restored, st >= 3);
        if (st === 3) glow(api, h.restored, GREEN);
      }
    },
    print: [
      { title: 'Evidence around the lifecycle', condition: 'loop', state: 7, principle: true, note: `${LC.map((x) => `${x.stage}: ${x.evidence}.`).join(' ')} Selected risks met in this lecture: ${RISKS.map((r) => `${r.id} ${r.name}`).join('; ')}.` },
      { title: 'One risk, mapped to evidence', condition: 'asvs', state: 3, note: `${ASVS.map((r) => `${r.requirement}. Control: ${r.control}. Evidence: ${r.evidence}. Owner: ${r.owner}.`).join(' ')} The Top 10 informs awareness, ASVS states verifiable requirements, and SSDF describes development practices; none certifies an application.` },
      { title: 'Changed: a hypothetical delegated cancellation', condition: 'delegated', state: 3, note: `${DEL.revisit.map((r) => `${r.where}: ${r.change}.`).join(' ')} ${DEL.restored}` },
    ],
  };

  const SCENES = [assetsScene, identityScene, trustedScene, dataScene, privacyScene, depScene, failScene, lifeScene];
  SCENES.forEach(instantConditionChange);
  const CHECKS = [   // plan Section 8, questions 1 to 5, and the answered transfer question (fixtures transfer_checks.w09)
    { q: 'May U-02 cancel a future booking owned by U-01 in the baseline?', a: 'No. Authentication alone does not satisfy the ownership requirement.' },
    { q: 'Why is a request identifier preferable to a full private message in this diagnostic example?', a: 'It can connect relevant observations while avoiding content that is unnecessary for the stated support question.' },
    { q: 'What does a component inventory establish?', a: 'Which recorded components are included or expected within its defined scope; it does not by itself establish that they are safe.' },
    { q: 'Should notification failure automatically cancel an already confirmed booking?', a: 'No. Under R-04 the booking remains confirmed while notification work is explicitly pending or failed and recoverable.' },
    { q: 'How do a Top 10 risk, an ASVS requirement and an SSDF practice differ?', a: 'They describe an awareness concern, a verifiable application control expectation and a development practice respectively; each informs a different decision.' },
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
        const answerNode = el('p', { class: 'qa-a', id: `w9-answer-${i + 1}`, hidden: '', style: 'font-size:15.5px;line-height:1.26' }, item.a);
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
    ['Asset', 'Something whose loss or misuse would harm someone.'],
    ['Trust boundary', 'A line where data from a less trusted side enters.'],
    ['Threat model', 'Outcomes to prevent, joined to entry points and controls.'],
    ['Claim', 'Information a request asserts, which still needs checking.'],
    ['Authentication', 'Establishing who is making a request.'],
    ['Authorization', 'Deciding whether that identity may do this action here.'],
    ['Trusted enforcement', 'A decision made where the requester cannot change it.'],
    ['Validation', 'Checking that a value belongs to its expected domain.'],
    ['Injection', 'Data that ends up changing an instruction.'],
    ['Parameterized operation', 'An instruction with a fixed shape that takes values as data.'],
    ['Prompt injection', 'Text that tries to instruct an automated assistant reading it.'],
    ['Personal data', 'Information that relates to an identifiable person.'],
    ['Pseudonymous', 'Identified by a reference that can still be linked back.'],
    ['Retention', 'How long a record is kept, and why.'],
    ['Transitive dependency', 'A component your dependencies bring with them.'],
    ['SBOM', 'A software bill of materials: the recorded components of a build.'],
    ['Provenance', 'A record of how and from what an artifact was built.'],
    ['Signature', 'Evidence that an artifact is unchanged since it was signed.'],
    ['Secret', 'A credential kept by reference, with an owner and a way to revoke it.'],
    ['Fail closed', 'Refusing an action when the permission decision is unknown.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK v4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S13', 'OWASP Top 10:2025', 'https://owasp.org/Top10/2025/'],
    ['S14', 'NIST SP 800-218 · SSDF 1.1 (final)', 'https://csrc.nist.gov/pubs/sp/800/218/final'],
    ['S15', 'NIST SP 800-218 Rev. 1 · SSDF 1.2 initial public draft', 'https://csrc.nist.gov/pubs/sp/800/218/r1/ipd'],
    ['S16', 'SLSA specification v1.2', 'https://slsa.dev/spec/v1.2/'],
    ['S47', 'KVKK · Law No. 6698, purpose and scope', 'https://www.kvkk.gov.tr/Icerik/7456/Purpose-and-Scope-of-The-Personal-Data-Protection-Law-No-6698'],
    ['S48', 'EU GDPR · Regulation (EU) 2016/679', 'https://eur-lex.europa.eu/eli/reg/2016/679/oj'],
    ['S49', 'EU Cyber Resilience Act · Regulation (EU) 2024/2847', 'https://digital-strategy.ec.europa.eu/en/policies/cyber-resilience-act'],
    ['S51', 'OWASP ASVS 5.0.0', 'https://owasp.org/projects/asvs'],
  ];
  const PRACTICE = 'Dependabot and OSV-Scanner report dependencies with known vulnerabilities. Syft generates software bills of materials in SPDX or CycloneDX format. Sigstore signs and verifies build artifacts.';
  const CARRIED = ['The permission decision for each action, with its matrix of cases.', 'Review questions about where each value comes from.', 'The release inventory, its provenance and its signature.'];
  const HANDOFF = 'What evidence should travel with a change before it reaches users?';
  const sources = {
    kind: 'page', id: 'sources', heading: 'The service protects its promises. How does a change reach users?',
    lead: 'Week 10 follows a change through build, checks and release, keeping what was checked tied to what is released.', printRole: 'Handoff, terminology, sources',
    build(body, api) {
      const left = el('div', { class: 'w9-stack' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:25px;padding:15px 20px' }, [el('span', { class: 'muted', style: 'font-size:17px;display:block;margin-bottom:8px' }, 'Week 10 starts from this question:'), HANDOFF]), 'handoff'),
        cue(api, card([title('What carries forward'), list(CARRIED, { class: 'w9-small', style: 'display:flex;flex-direction:column;gap:7px' })]), 'carried-forward'),
        cue(api, card([title('In practice · examples from 2026'), el('p', { class: 'w9-small' }, PRACTICE)]), 'in-practice'),
      ]);
      const middle = cue(api, card([title('Terms used this week'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:18px;font-size:14.5px;line-height:1.22' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:6px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]), 'terms');
      middle.style.alignSelf = 'start';
      const right = cue(api, card([title('Sources for this lecture'), el('ul', { class: 'source-list', style: 'font-size:15px;gap:8px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el(api.record ? 'span' : 'a', api.record ? { class: 'url', style: 'font-size:12.5px' } : { class: 'url', href: url, style: 'font-size:12.5px' }, url)])])))]), 'sources');
      right.style.alignSelf = 'start';
      body.append(el('div', { class: 'w9-grid', style: 'grid-template-columns:470px 560px 500px;gap:20px;height:100%' }, [left, middle, right]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [el('h3', {}, 'Week 10 starts here'), el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF), el('h3', {}, 'What carries forward'), list(CARRIED), el('h3', {}, 'In practice · examples from 2026'), el('p', {}, PRACTICE), el('h3', {}, 'Sources'), el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)])])))]),
        el('div', {}, [el('h3', {}, 'Terms used this week'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:16px' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:7px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]),
      ]));
    },
  };
  window.lecture.deck({
    week: 9, file: FILE, title: 'Security, privacy, and trustworthy dependencies', question: WEEK_Q,
    coverLead: 'Student notes for lecture 9. Map assets and trust boundaries, separate authentication from authorization, enforce rules in the service rather than the page, keep text as data, log only what a support question needs, read what dependency evidence establishes, keep the right promise when a step fails, and connect security evidence across the lifecycle.',
    coverNote: 'Campus Rooms is a fictional teaching example. Its people, bookings, log values, components, advisory and failures are invented; no real system, person or vulnerability is described. The coordinator policy is a temporary hypothetical; R-03 stays in force. Code is Python-like pseudocode.',
    pages: [opening, outcomes, { kind: 'scene', scene: assetsScene }, { kind: 'scene', scene: identityScene }, { kind: 'scene', scene: trustedScene }, { kind: 'scene', scene: dataScene },
      { kind: 'scene', scene: privacyScene }, { kind: 'scene', scene: depScene }, vulnPage, { kind: 'scene', scene: failScene }, { kind: 'scene', scene: lifeScene },
      principles, sources],
  });
})();
