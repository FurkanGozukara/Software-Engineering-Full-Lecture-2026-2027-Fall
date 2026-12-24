/* =====================================================================
   Week 05 · Modularity, interfaces, and the cost of change
   Central question: When one requirement changes, which parts should need to change?

   Every component name, rule, code line, example value and judgment below is read
   from the fixtures (plan/assets/demo-fixtures.json → assets/fixtures/demo-fixtures.js,
   keys w05/*). The refactoring table is recomputed here from the fixture snippets'
   expected cases, and the deck refuses to load when they disagree. Scene identifiers
   come from plan/plan_manifest.json and never change.
   The shell (shared/lecture-controls.js) owns navigation, the control contract, modes
   and print; this file defines content and scenes.
   Layout: the stage is 1264 x 680 design pixels left of the rail; pages keep the
   bottom-right corner (x >= 1664, y >= 696) free where they can.

   Turkish edition (week-05.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads assets/fixtures/demo-fixtures.tr.js
   and assets/fixtures/tr/week-05.js (window.CAMPUS_ROOMS_FIXTURES_TR); comparisons,
   lookups, cue names and the self-checks keep using the English fixture values.
   Terms: notes/week-05.tr-terminology.md.
   ===================================================================== */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  const A = F.anchors;
  const { el, s, text, arrow, chip } = window.VC;
  const CASE = F.case;
  const ARI = CASE.users[0];   // U-01 Ari
  const BO = CASE.users[1];    // U-02 Bo
  const BK = CASE.booking;     // B-001, owned by U-01, C101 10:00-11:00, Confirmed
  const FILE = 'week-05.tr.html';
  const SB = A['w05/same-behavior-different-design'];
  const DE = A['w05/dependency-example'];
  const CR = A['w05/cohesion-and-responsibility'];
  const IC = A['w05/interface-contract'];
  const DD = A['w05/dependency-direction'];
  const RC = A['w05/refactoring-under-checks'];
  const AC = A['w05/abstraction-cost'];
  const DR = A['w05/design-rationale'];
  const TRANSFER = F.transfer_checks.w05;
  const FROM = DE.change.from_minutes, TO = DE.change.to_minutes;
  const DUR = CASE.duration_minutes;           // 30..120 inclusive
  const SEARCH = SB.opening_search;
  const NC = DE.notifier_change;
  const RP = IC.result_page;

  // ------------------------------------------------------------------ helpers shared by the pages
  const reveal = (attrs) => Object.assign({ class: 'rv rv--rise' }, attrs);
  // Turkish case mapping: i ↔ İ and ı ↔ I
  const upper1 = (str) => str.charAt(0).toLocaleUpperCase('tr') + str.slice(1);
  const lower1 = (str) => str.charAt(0).toLocaleLowerCase('tr') + str.slice(1);
  const lowerTr = (str) => String(str).toLocaleLowerCase('tr');
  const listAnd = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ve ${items[items.length - 1]}`);
  const andTr = (items) => listAnd(items.map(trx));      // a list of fixture strings, translated and joined with "ve"
  const commaTr = (items) => items.map(trx).join(', ');
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  const yesNo = (x) => (x ? 'evet' : 'hayır');
  const cardTitle = (str, extra) => el('div', { class: 'card-title', style: `margin-bottom:6px;${extra || ''}` }, str);
  const showIf = (n, on) => { if (n) n.classList.toggle('is-shown', !!on); };
  const focusIf = (n, on) => { if (n) n.classList.toggle('is-focus', !!on); };
  const dimIf = (n, on) => { if (n) n.classList.toggle('is-dim', !!on); };
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const mark = (ok) => el('span', { class: `w5-mark ${ok === true ? 'is-ok' : ok === false ? 'is-bad' : 'is-diff'}`, 'aria-hidden': 'true' }, ok === true ? '✓' : ok === false ? '✕' : '~');
  /** Greedy word wrap for SVG labels. */
  function wrap(str, max) {
    const out = [];
    let line = '';
    String(str).split(' ').forEach((w) => {
      if (!line) line = w;
      else if (`${line} ${w}`.length <= max) line = `${line} ${w}`;
      else { out.push(line); line = w; }
    });
    if (line) out.push(line);
    return out;
  }
  /** One line of Python-like pseudocode with light coloring: keywords, strings, numbers, comments, calls. */
  const KW = new Set(['def', 'return', 'if', 'not', 'and', 'or', 'for', 'in', 'class', 'else', 'elif', 'is', 'None', 'True', 'False']);
  function codeLine(src) {
    const frag = [];
    const comment = src.indexOf('  #');
    const body = comment >= 0 ? src.slice(0, comment) : src;
    body.split(/("[^"]*"|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b|\s+|[^\sA-Za-z0-9_"]+)/).forEach((part) => {
      if (!part) return;
      if (part.startsWith('"')) frag.push(el('span', { class: 'str' }, part));
      else if (/^\d+$/.test(part)) frag.push(el('span', { class: 'num' }, part));
      else if (KW.has(part)) frag.push(el('span', { class: 'kw' }, part));
      else frag.push(document.createTextNode(part));
    });
    if (comment >= 0) frag.push(el('span', { class: 'cm' }, src.slice(comment)));
    return frag;
  }
  /** A code card whose lines can be focused one by one: [{line node, n}] by 1-based line number. */
  function codeCard(api, src, opts = {}) {
    const lines = src.replace(/\n$/, '').split('\n');
    const rows = lines.map((ln, i) => el('div', { class: 'w5-line', 'data-line': String(i + 1) }, [
      el('span', { class: 'w5-ln', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'w5-src' }, ln ? codeLine(ln) : ' '),
    ]));
    const root = el('div', { class: `w5-code${opts.cls ? ` ${opts.cls}` : ''}`, role: 'group', 'aria-label': opts.label || 'Sözde kod' }, rows);
    if (opts.cue) api.cue(root, opts.cue);
    if (opts.lineCues) rows.forEach((r, i) => api.cue(r, `${opts.lineCues}-${i + 1}`));
    root.rows = rows;
    root.focusLines = (ns, cls = 'is-focus') => rows.forEach((r, i) => r.classList.toggle(cls, ns.includes(i + 1)));
    return root;
  }

  // ------------------------------------------------------------------ the dependency graph shared by scenes 1 and 2
  // A hub layout: Policy sits between the Browser UI and the Reminder (the three components that ask it), the Booking
  // Handler in the middle, and the three components it depends on to the right. No arrow crosses another or a box.
  const GRAPH = {
    big: { W: 820, H: 680, nw: 214, nh: 78, sh: 104, hh: 96, cls: '',   // hh: the Booking Handler box, whose Turkish name takes two lines
      P: { 'Browser UI': [24, 52], 'Policy': [24, 300], 'Reminder': [24, 560], 'Booking Handler': [300, 300],
           'Room Catalog': [586, 96], 'Notification': [586, 300], 'Storage': [586, 500] } },
    small: { W: 612, H: 412, nw: 160, nh: 60, sh: 80, hh: 76, cls: 'w5-graph--small',
      P: { 'Browser UI': [10, 18], 'Policy': [10, 176], 'Reminder': [10, 334], 'Booking Handler': [222, 176],
           'Room Catalog': [442, 52], 'Notification': [442, 176], 'Storage': [442, 300] } },
  };
  const SIDES = {
    'Browser UI>Booking Handler': ['right', 'top'], 'Browser UI>Policy': ['bottom', 'top'], 'Booking Handler>Policy': ['left', 'right'],
    'Reminder>Policy': ['top', 'bottom'], 'Reminder>Storage': ['right', 'left'], 'Booking Handler>Room Catalog': ['right', 'left'],
    'Booking Handler>Notification': ['right', 'left'], 'Booking Handler>Storage': ['right', 'top'],
  };
  /**
   * A Campus Rooms dependency graph: arrows point from a component to the one it depends on. Each box carries a second
   * line for what it knows about the rule (setStatus) and a corner pill for checks that run again (setPill).
   * opts.size big|small; opts.policy show the Policy box; opts.edges the [from, to] list; opts.prefix for cue names.
   */
  function depGraph(api, opts) {
    const G = GRAPH[opts.size || 'big'];
    const small = G === GRAPH.small;
    const svg = window.VC.svg(G.W, G.H, { label: opts.label || 'Campus Rooms bileşenlerinin bağımlılık grafiği', uid: (x) => api.uid(`${opts.prefix || 'g'}${x}`), class: G.cls });
    const pre = opts.prefix || '';
    const h = { svg, nodes: {}, edges: {}, status: {}, pill: {}, G };
    const two = (name) => name === 'Booking Handler';   // "Rezervasyon İşleyicisi" is drawn on two lines in a taller box with the same center
    const box = (name) => ({ x: G.P[name][0], y: G.P[name][1] - (two(name) ? (G.hh - G.nh) / 2 : 0), w: G.nw, h: name === 'Storage' ? G.sh : two(name) ? G.hh : G.nh });
    h.box = box;
    const names = Object.keys(G.P).filter((n) => n !== 'Policy' || opts.policy);
    const edgeLayer = s('g', {}); edgeLayer.uid = svg.uid; svg.appendChild(edgeLayer);
    (opts.edges || []).forEach(([from, to]) => {
      if (!names.includes(from) || !names.includes(to)) return;
      const [fs, ts] = SIDES[`${from}>${to}`] || ['auto', 'auto'];
      h.edges[`${from}>${to}`] = arrow(edgeLayer, { fromBox: { box: box(from) }, toBox: { box: box(to) }, fromSide: fs, toSide: ts, kind: 'default', cls: 'w5-edge dm' });
    });
    names.forEach((name) => {
      const b = box(name);
      const store = name === 'Storage';
      const g = s('g', { class: `${store ? 'n-store' : 'n-box'} fx dm w5-node`, transform: `translate(${b.x} ${b.y})` });
      if (store) {
        const e = b.h * 0.16;
        g.appendChild(s('path', { d: `M0,${e} A${b.w / 2},${e} 0 0 1 ${b.w},${e} V${b.h - e} A${b.w / 2},${e} 0 0 1 0,${b.h - e} Z` }));
        g.appendChild(s('path', { d: `M0,${e} A${b.w / 2},${e} 0 0 0 ${b.w},${e}`, fill: 'none' }));
      } else g.appendChild(s('rect', { width: b.w, height: b.h, rx: 12, ry: 12 }));
      const midY = store ? b.h / 2 + 4 : b.h / 2;
      const lh = small ? 19 : 24;
      const labelY = (withStatus) => (two(name)
        ? midY + (withStatus ? (small ? -14 : -17) : (small ? -4 : -5))
        : midY + (withStatus ? (small ? -2 : -4) : (small ? 6 : 8)));
      const label = text(b.w / 2, labelY(false), two(name) ? trx(name).split(' ') : trx(name), { class: 'n-label', 'text-anchor': 'middle', lineHeight: lh });
      const st = text(b.w / 2, midY + (small ? 24 : 30) + (two(name) ? 2 : 0), '', { class: 'w5-status', 'text-anchor': 'middle' });
      g.append(label, st);
      g.labelEl = label; g.statusEl = st; g.labelY = labelY;
      svg.appendChild(g);
      api.cue(g, `${pre}node-${slug(name)}`);
      h.nodes[name] = g;
      // the corner pill: checks that run again
      const pw = small ? 112 : 132, ph = small ? 24 : 28;
      const pill = s('g', { class: 'w5-pill', transform: `translate(${b.w - pw + 8} ${-ph / 2 - 2})` });   // inside the box's group: it belongs to that box
      pill.appendChild(s('rect', { width: pw, height: ph, rx: ph / 2, ry: ph / 2 }));
      pill.appendChild(text(pw / 2, ph / 2 + (small ? 5 : 6), 'yeniden kontrol', { 'text-anchor': 'middle' }));
      pill.style.display = 'none';
      g.appendChild(pill);
      h.pill[name] = pill;
    });
    /** Second line of a box: what it knows about the rule. kind: violet | warn | bad | muted | ok */
    h.setStatus = (name, str, kind) => {
      const g = h.nodes[name]; if (!g) return;
      g.statusEl.textContent = str || '';
      g.statusEl.setAttribute('class', `w5-status${kind ? ` w5-status--${kind}` : ''}`);
      g.labelEl.setAttribute('y', g.labelY(!!str));
    };
    h.setPill = (name, on) => { if (h.pill[name]) h.pill[name].style.display = on ? '' : 'none'; };
    h.clear = () => {
      Object.keys(h.nodes).forEach((n) => { h.setStatus(n, ''); h.setPill(n, false); });
      h.setMarks({}); h.edgeMode(() => null);
      h.token.style.display = 'none';
    };
    h.setMarks = (marks) => {   // {name: 'edit'|'recheck'|'unaffected'|'path'|'dim'}
      Object.entries(h.nodes).forEach(([name, n]) => {
        n.classList.remove('state-edit', 'state-recheck', 'state-unaffected', 'w5-on-path');
        const m = marks[name];
        if (m === 'edit') n.classList.add('state-edit');
        else if (m === 'recheck') n.classList.add('state-recheck');
        else if (m === 'unaffected') n.classList.add('state-unaffected');
        else if (m === 'path') n.classList.add('w5-on-path');
        n.classList.toggle('w5-faded', m === 'unaffected' || m === 'dim');
      });
    };
    h.edgeMode = (fn) => Object.entries(h.edges).forEach(([key, a]) => {
      const m = fn(key);
      a.classList.toggle('w5-edge--hot', m === 'hot'); a.classList.toggle('w5-faded', m === 'dim');
      a.path.setAttribute('marker-end', `url(#${svg.uid(`arrow-${m === 'hot' ? 'warn' : 'default'}`)})`);   // the head takes the line's color
    });
    // a token that travels along the drawn arrows (the runtime path of one request)
    h.token = s('circle', { r: small ? 8 : 10, class: 'w5-token', cx: 0, cy: 0 });
    h.token.style.display = 'none';
    svg.appendChild(h.token);
    return h;
  }
  /** Move a graph's token along the arrows of [from, to] hops (a hop against an arrow runs it backwards); registered work. */
  function travel(api, h, hops, onHop) {
    const tk = h.token;
    if (!hops.length) return;
    if (!api.motion) { tk.style.display = 'none'; hops.forEach((hp, i) => onHop && onHop(i, hp)); return; }
    const per = 480;
    let i = 0;
    const runHop = () => {
      if (i >= hops.length) { tk.style.display = 'none'; return; }
      const [a, b] = hops[i];
      const fwd = h.edges[`${a}>${b}`], rev = h.edges[`${b}>${a}`];
      const edge = fwd || rev;
      if (!edge) throw new Error(`no arrow between ${a} and ${b}`);
      const path = edge.path, L = path.getTotalLength();
      let t0 = null;
      tk.style.display = '';
      const frame = (t) => {
        if (t0 == null) t0 = t;
        const p = Math.min(1, (t - t0) / per);
        const e = p < 0.5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2;
        const pt = path.getPointAtLength(fwd ? L * e : L * (1 - e));
        tk.setAttribute('cx', pt.x); tk.setAttribute('cy', pt.y);
        if (p < 1) api.raf(frame);
        else { if (onHop) onHop(i, hops[i]); i += 1; api.timeout(runHop, 60); }
      };
      api.raf(frame);
    };
    runHop();
  }

  // =====================================================================
  // PAGE · opening situation: search the code for 120
  // =====================================================================
  const QUESTIONS = [
    { q: 'Birbirinin aynısı iki ekran, farklı değişiklik maliyetlerini gizleyebilir mi?', scenes: '1–2' },
    { q: 'Bir modülde neler bir arada durmalıdır?', scenes: '3' },
    { q: 'Yerine geçen bir parça, adından başka neyi korumalıdır?', scenes: '4–5' },
    { q: 'Yapı nasıl güvenle değiştirilir ve ne kadarı yeterlidir?', scenes: '6–8' },
  ];
  const BUILDS = `tek bir kural değişikliği (R-02, ${FROM} dakikadan ${TO} dakikaya), bu değişikliğin Campus Rooms kodundaki izi ve çevresindeki tasarım kararları.`;
  const opening = {
    kind: 'page', id: 'opening', role: 'page',
    heading: `Sınav haftalarında rezervasyonlar daha kısa olmalı. Kaç yer değişmek zorunda?`,
    lead: `Oda personeli Campus Rooms için geçici bir değişiklik istiyor: en uzun rezervasyon ${FROM} dakikadan ${TO} dakikaya iniyor. Herhangi bir şeyi düzenlemeden önce bu kuralın kodda nerede durduğunu bulun.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      body.setAttribute('data-state', '0');
      const change = api.cue(el('div', { class: 'card w5-change', style: 'padding:12px 18px;display:flex;align-items:center;gap:18px' }, [
        el('div', { style: 'display:flex;flex-direction:column;gap:2px;min-width:0' }, [
          cardTitle(`Değişiklik · ${trx(DE.change.rule)} · ${trx(DE.change.label)}`, 'margin-bottom:0'),
          el('p', { style: 'font-size:27px;font-weight:700;line-height:1.2' }, [`En uzun rezervasyon: `, el('span', { class: 'w5-old' }, `${FROM} dakika`), ' → ', el('span', { class: 'w5-new' }, `${TO} dakika`)]),
        ]),
        el('p', { class: 'muted', style: 'font-size:18px;line-height:1.3;margin-left:auto;max-width:440px' }, `En kısa rezervasyon ${DUR.min} dakika olarak kalıyor. Sınav haftalarından sonra sınır yeniden ${FROM} dakika olacak.`),
      ]), 'change');
      const rows = SEARCH.lines.map((ln) => {
        const tag = el('span', { class: 'w5-tag' });
        const row = api.cue(el('div', { class: 'w5-srow' }, [
          el('span', { class: 'w5-comp' }, trx(ln.component)),
          el('code', { class: 'w5-scode' }, codeLine(ln.code)),
          tag,
        ]), `line-${slug(ln.component)}`);
        row.tag = tag; row.def = ln;
        return row;
      });
      const codeCardEl = api.cue(el('div', { class: 'card', style: 'padding:12px 16px 14px;display:flex;flex-direction:column;gap:6px' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:baseline' }, [cardTitle('Bugünkü Campus Rooms · her bileşenden bir satır', 'margin-bottom:2px'), el('span', { class: 'muted', style: 'font-size:16px' }, 'sözde kod')]),
        ...rows,
      ]), 'code');
      const searchBtn = api.cue(el('button', { type: 'button', class: 'ctl-btn ctl-btn--step w5-big-btn' }, `Kodda ${SEARCH.query} ara`), 'search');
      const ruleBtn = api.cue(el('button', reveal({ type: 'button', class: 'ctl-btn ctl-btn--step w5-big-btn rv rv--rise' }), 'Kural hangi satırlarda?'), 'rule-check');
      const searchNote = el('p', reveal({ class: 'rv rv--rise', style: 'font-size:20px;line-height:1.3;align-self:center' }), [el('b', {}, `“${SEARCH.query}” ile eşleşen ${SEARCH.summary.hits} satır var.`), ' Kural bunlar mı?']);
      api.cue(searchNote, 'search-result');
      const S = SEARCH.summary;
      const summary = api.cue(el('div', reveal({ class: 'callout callout--bad rv rv--rise', style: 'font-size:20px;line-height:1.32;padding:10px 16px' }), [
        el('b', {}, `Tek bir kuralın ${S.rule_copies} kopyası. `),
        `Arama bunlardan ${S.copies_found_by_search} tanesini buldu, 2 * 60 yazılmış ${S.copies_missed_by_search} tanesini kaçırdı ve başka bir ${SEARCH.query} olan ${S.false_hits} satırı da işaretledi.`,
      ]), 'summary');
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [
        change, codeCardEl,
        el('div', { style: 'display:flex;gap:16px;align-items:center' }, [searchBtn, ruleBtn, searchNote]),
        summary,
      ]);
      const question = api.cue(el('div', reveal({ class: 'rail-card rail-prompt rv rv--rise', style: 'padding:14px 18px' }), [
        el('div', { class: 'rail-eyebrow' }, 'Bu haftanın sorusu'),
        el('p', { class: 'prompt-q', style: 'font-size:22px' }, 'Bir gereksinim değiştiğinde hangi parçalar değişmek zorunda kalmalı?'),
        el('ul', { class: 'prompt-options', style: 'margin-top:6px;gap:5px' }, ['Ondan söz eden her bileşen', 'Bir aramanın bulduğu her şey', 'Yalnızca kararın sahibi olan parça'].map((o, i) => api.cue(el('li', { style: 'font-size:18px;padding:4px 10px' }, [el('span', { class: 'opt-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)), el('span', {}, o)]), `option-${i + 1}`))),
        el('p', { class: 'rail-note', style: 'margin-top:6px;font-size:17px' }, 'Cevabınızı aklınızda tutun: 1. ve 2. sahneler onu sınıyor.'),
      ]), 'question');
      const qrows = QUESTIONS.map((row, i) => api.cue(el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:5px 0;border-top:1px solid var(--line)' }, [
        el('b', { style: 'font-size:17px;line-height:1.25' }, row.q), chip(`${row.scenes}. ${row.scenes.includes('–') ? 'sahneler' : 'sahne'}`, 'accent', { style: 'font-size:15px;padding:2px 10px' }),
      ]), `question-${i + 1}`));
      const four = api.cue(el('div', reveal({ class: 'card rv rv--rise', style: 'padding:10px 16px 8px;display:flex;flex-direction:column' }), [cardTitle('Bu dersin cevapladığı dört soru', 'margin-bottom:2px;font-size:17px'), ...qrows]), 'four');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [question, four]);   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:1150px minmax(0,1fr);gap:26px;align-items:start;height:100%' }, [left, right]));
      const apply = () => {
        const st = Number(body.getAttribute('data-state'));
        rows.forEach((row) => {
          const ln = row.def;
          row.classList.toggle('is-hit', st >= 1 && ln.match);
          row.classList.toggle('is-rule', st >= 2 && ln.rule_copy);
          row.classList.toggle('is-false', st >= 2 && ln.match && !ln.rule_copy);
          row.classList.toggle('is-missed', st >= 2 && !ln.match && ln.rule_copy);
          let label = '';
          if (st >= 2 && ln.rule_copy) label = ln.match ? 'kopya · bulundu' : `kopya · kaçtı: ${trx(ln.note).replace('aynı kural, ', '')}`;
          else if (st >= 2 && ln.match) label = `kural değil: ${trx(ln.note).replace('farklı bir 120: ', '')}`;
          else if (st >= 1 && ln.match) label = 'eşleşti';
          row.tag.textContent = label;
          row.tag.className = `w5-tag${label ? ' is-shown' : ''}${st >= 2 && ln.rule_copy && !ln.match ? ' is-bad' : st >= 2 && ln.rule_copy ? ' is-ok' : st >= 2 && ln.match ? ' is-muted' : ''}`;
        });
        showIf(ruleBtn, st >= 1); showIf(searchNote, st === 1); showIf(summary, st >= 2);
        showIf(question, st >= 2); showIf(four, st >= 2);
        searchBtn.setAttribute('aria-disabled', st >= 1 ? 'true' : 'false');
        ruleBtn.setAttribute('aria-disabled', st === 1 ? 'false' : 'true');
      };
      searchBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '0') { body.setAttribute('data-state', '1'); apply(); } });
      ruleBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '1') { body.setAttribute('data-state', '2'); apply(); } });
      body.reset = () => { body.setAttribute('data-state', '0'); apply(); };
      apply();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      const S = SEARCH.summary;
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, `Değişiklik: ${trx(DE.change.rule)}, ${trx(DE.change.label)}`),
          el('p', {}, `En uzun rezervasyon ${FROM} dakikadan ${TO} dakikaya iniyor; en kısası ${DUR.min} dakika olarak kalıyor.`),
          el('h3', {}, `Bugünkü Campus Rooms ve kodda “${SEARCH.query}” araması`),
          el('table', { class: 'data-table data-table--compact', style: 'font-size:12px' }, [
            el('thead', {}, el('tr', {}, ['Bileşen', 'Satır', 'Arama', 'Kural mı?'].map((t) => el('th', { scope: 'col' }, t)))),
            el('tbody', {}, SEARCH.lines.map((ln) => el('tr', {}, [el('td', {}, trx(ln.component)), el('td', {}, el('code', {}, ln.code)), el('td', {}, ln.match ? 'eşleşti' : '–'), el('td', {}, ln.rule_copy ? (ln.match ? 'kural kopyası' : `kural kopyası, kaçtı (${trx(ln.note)})`) : (ln.match ? `hayır: ${trx(ln.note)}` : '–'))]))),
          ]),
          el('p', { style: 'margin-top:6px' }, `Tek bir kuralın ${S.rule_copies} kopyası var: arama bunlardan ${S.copies_found_by_search} tanesini buldu, ${S.copies_missed_by_search} tanesini kaçırdı ve başka bir ${SEARCH.query} olan ${S.false_hits} satırı da işaretledi.`),
        ]),
        el('div', {}, [
          el('h3', {}, 'Bu haftanın sorusu'),
          el('p', {}, 'Bir gereksinim değiştiğinde hangi parçalar değişmek zorunda kalmalı? (A) Ondan söz eden her bileşen. (B) Bir aramanın bulduğu her şey. (C) Yalnızca kararın sahibi olan parça.'),
          el('h3', {}, 'Bu dersin cevapladığı dört soru'),
          el('ul', {}, QUESTIONS.map((row) => el('li', {}, `${row.q} (${row.scenes}. ${row.scenes.includes('–') ? 'sahneler' : 'sahne'})`))),
          el('h3', {}, 'Bu derste kuracaklarımız'), el('p', {}, upper1(BUILDS)),
        ]),
      ]));
    },
  };

  // =====================================================================
  // PAGE · recall and outcomes
  // =====================================================================
  const OUTCOMES = [
    'Bir gereksinim değişikliğinin etkisini birbirine bağımlı bileşenler boyunca izlemek.',
    'Uyumlu bir sorumluluğu, tek bir modülde toplanmış ilgisiz işlerden ayırt etmek.',
    'Bir arayüzün, değişebilecek gerçekleştirim ayrıntılarını nasıl gizleyebildiğini açıklamak.',
    'Daha az satırın ya da daha çok soyutlamanın neden kendiliğinden daha iyi tasarım demek olmadığını görmek.',
    'Yeniden düzenlemeyi, amaçlanan davranışı koruyan bir yapı değişikliği olarak açıklamak.',
  ];
  const W4_CARRIED = 'Önceliklendirilmiş bir değişiklik: bir rezervasyon politikasını, yaygın düzenlemelere yol açmadan değiştirmek.';   // the Week 4 Turkish carried item, word for word
  const ROLES = [
    ['Browser UI', 'insanların kullandığı rezervasyon ekranları'],
    ['Booking Handler', 'rezervasyon isteğini alır ve yanıtlar'],
    ['Reminder', 'rezervasyon başlamadan önce hatırlatır'],
    ['Policy', 'iki tasarımdan birinde rezervasyon kurallarının sahibi'],
    ['Room Catalog', `odaları bilir: ${listAnd(CASE.rooms)}`],
    ['Notification', 'onayları ve diğer mesajları gönderir'],
    ['Storage', 'rezervasyonları saklar'],
  ];
  const RULES = [
    ['R-01', 'Aynı oda için çakışan onaylanmış rezervasyon olamaz; 10:00–11:00 ile 11:00–12:00 yalnızca bitişiktir.'],
    ['R-02', `Bir rezervasyon ${DUR.min}–${DUR.max} dakika sürer; iki sınır da dâhildir.`],
    ['R-03', 'Kendi rezervasyonunuzu başlamadan önce iptal edebilirsiniz.'],
    ['R-04', 'Başarısız bir bildirim, onaylanmış bir rezervasyonu asla geri almaz.'],
  ];
  const outcomes = {
    kind: 'page', id: 'outcomes', role: 'page',
    heading: 'Zaten bildikleriniz ve bu dersin hedefi',
    lead: 'Bir gereksinim değiştiğinde hangi parçalar değişmek zorunda kalmalı?',
    printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const recall = api.cue(el('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:6px;padding:12px 18px' }, [
        cardTitle('4. haftadan taşınan', 'margin-bottom:0'),
        el('p', { style: 'font-size:20px;line-height:1.35' }, el('i', {}, W4_CARRIED)),
        el('p', { class: 'muted', style: 'font-size:17px;line-height:1.3' }, '4. hafta işin nerede beklediğini sormuştu. Bu hafta tek bir değişikliğin neye mal olduğunu ve kodda nereye denk geldiğini soruyor.'),
      ]), 'recall');
      const cast = api.cue(el('div', { class: 'card', style: 'padding:12px 18px;display:flex;flex-direction:column;gap:4px' }, [
        cardTitle('Campus Rooms bileşenleri', 'margin-bottom:2px'),
        ...ROLES.map(([n, r]) => api.cue(el('div', { style: 'display:grid;grid-template-columns:200px minmax(0,1fr);gap:12px;align-items:baseline;font-size:18px;line-height:1.3' }, [el('span', { class: 'w5-comp' }, trx(n)), el('span', {}, r)]), `component-${slug(n)}`)),
      ]), 'components');
      const rules = api.cue(el('div', { class: 'card', style: 'padding:12px 18px;display:flex;flex-direction:column;gap:4px' }, [
        cardTitle('Bu derste kullanılan kurallar', 'margin-bottom:2px'),
        ...RULES.map(([k, t]) => api.cue(el('div', { style: 'display:grid;grid-template-columns:62px minmax(0,1fr);gap:10px;align-items:baseline;font-size:18px;line-height:1.3' }, [el('b', { style: 'color:var(--violet)' }, k), el('span', {}, t)]), `rule-${k.toLowerCase()}`)),
      ]), 'rules');
      const list = el('ol', { class: 'outcome-list', 'aria-label': 'Bu dersin sonunda şunları yapabileceksiniz', style: 'gap:10px' }, OUTCOMES.map((o, i) => el('li', { style: 'font-size:22px;padding:9px 14px' }, [el('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)), el('span', {}, o)])));
      api.cue(list, 'outcomes');
      const right = el('div', {}, [cardTitle('Bu dersin sonunda şunları yapabileceksiniz'), list]);   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { class: 'page-columns', style: 'grid-template-columns:minmax(0,1fr) 860px' }, [el('div', { style: 'display:flex;flex-direction:column;gap:12px' }, [recall, cast, rules]), right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, '4. haftadan'), el('p', {}, `Taşınan: ${lower1(W4_CARRIED)}`),
          el('h3', {}, 'Campus Rooms bileşenleri'), el('ul', {}, ROLES.map(([n, r]) => el('li', {}, `${trx(n)}: ${r}.`))),
          el('h3', {}, 'Bu derste kullanılan kurallar'), el('ul', {}, RULES.map(([k, t]) => el('li', {}, `${k}: ${t}`))),
        ]),
        el('div', {}, [el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), el('ol', { class: 'outcome-list' }, OUTCOMES.map((o, i) => el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, o)])))]),
      ]));
    },
  };

  // =====================================================================
  // SCENE 1 · same-behavior-different-design (Bridge)
  // =====================================================================
  const SCR = SB.screen;
  const PATH_A = [['Browser UI', 'Booking Handler'], ['Booking Handler', 'Room Catalog'], ['Room Catalog', 'Booking Handler'],
    ['Booking Handler', 'Storage'], ['Storage', 'Booking Handler'], ['Booking Handler', 'Notification']];
  const PATH_B = [['Browser UI', 'Policy'], ['Policy', 'Browser UI'], ['Browser UI', 'Booking Handler'], ['Booking Handler', 'Policy'],
    ['Policy', 'Booking Handler'], ['Booking Handler', 'Room Catalog'], ['Room Catalog', 'Booking Handler'], ['Booking Handler', 'Storage'],
    ['Storage', 'Booking Handler'], ['Booking Handler', 'Notification']];
  const edgeKey = (a, b, edges) => (edges.some(([f, t]) => f === a && t === b) ? `${a}>${b}` : `${b}>${a}`);
  const holdersA = SB.rule_holders.design_A, holdersB = SB.rule_holders.design_B;
  const sameBehaviorDifferentDesign = {
    id: 'same-behavior-different-design', role: 'bridge',
    heading: 'Birbirinin aynısı iki ekran. Hangi tasarımı değiştirmek daha kolay?',
    lead: `Campus Rooms hizmetinin iki sürümü. ${SCR.user} ikisinde de ${SCR.room} odasını ${SCR.start}–${SCR.end} için ayırtıyor ve aynı yanıtı görüyor.`,
    principle: 'Tasarım kalitesi, bir yapının karşılamak zorunda olduğu değişiklikler ve hatalar üzerinden görünür olur.',
    principleShort: 'Yapı, bir şey değiştiğinde kendini gösterir.',
    conditions: [
      { id: 'same-screens', baseline: true, label: `Başlangıç: iki tasarımda da aynı rezervasyon (${SCR.room}, ${SCR.start}–${SCR.end})`, short: 'Aynı ekranlar',
        states: [
          { prompt: { question: 'İki ekran da aynı rezervasyonu onaylıyor. Hangi tasarımı değiştirmenin daha kolay olduğunu söyleyebilir misiniz?', options: ['Hayır: ekran yapıyı değil, davranışı gösterir', 'Evet: daha düzenli görünen ekran', 'Evet: hangisi önce yanıtladıysa'] }, caption: 'Ekranlar aynı. Arkalarındaki yapı gizli.' },
          { caption: `Ekranların arkasında: Tasarım A süreyi **${holdersA.length} bileşende** kontrol eder; Tasarım B kuralı **tek bir Politika bileşeninde** tutar.` },
          { caption: 'Tasarım A\'da bir istek: Tarayıcı Arayüzü süreyi kontrol eder, Rezervasyon İşleyicisi yeniden kontrol eder; ardından Oda Kataloğu, Depolama ve Bildirim gelir.' },
          { caption: 'Aynı istek Tasarım B\'de: hem Tarayıcı Arayüzü hem de Rezervasyon İşleyicisi **Politika** bileşenine sorar. Aynı adımlar, aynı yanıt.' },
          { caption: '**Aynı davranış, farklı yapı.** Ekrandaki hiçbir şey onları ayırt ettirmez.', principle: true },
        ] },
      { id: 'limit-90', label: `Değişiklik: en uzun rezervasyon ${FROM} dakikadan ${TO} dakikaya iniyor; ekranlar ve hedef aynı kalıyor`, short: `Sınır ${TO}`,
        states: [
          { prompt: { question: `Sınır ${TO} dakikaya iniyor. Her tasarımda hangi kutuları düzenlerdiniz?`, options: ['Her tasarımda bir kutu', 'İki tasarımda da bütün kutular', 'Tasarım A: üç, Tasarım B: bir'] }, caption: 'Aynı ekranlar, aynı hedef. Hiçbir şey işaretlenmeden önce karar verin.' },
          { caption: `Süreye karar veren kutular: Tasarım A'da **${holdersA.length}**, Tasarım B'de **${holdersB.length}**. 2. sahne, değişikliği bunların her birinde izliyor.` },
          { caption: 'Ekranlar hâlâ aynı görünüyor. Değişikliğin maliyeti ise aynı değil.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const screen = (design) => {
        h[`status${design}`] = window.VC.status('ok', `${trx(SCR.result)} · ${SCR.booking}`, `${SCR.minutes} dakika`);
        const b = window.VC.browser({ url: 'campus-rooms.example/book', who: `${SCR.user} (${SCR.user_id})`, cls: 'w5-screen', label: `Tasarım ${design}: rezervasyon ekranı`,
          body: [
            el('div', { style: 'display:flex;gap:10px' }, [window.VC.field('Oda', SCR.room, { style: 'flex:1' }), window.VC.field('Saat', `${SCR.start}–${SCR.end}`, { style: 'flex:1.6' })]),
            h[`status${design}`],
          ] });
        return api.cue(b, `screen-${design.toLowerCase()}`);
      };
      h.screenA = screen('A'); h.screenB = screen('B');
      h.ribbon = ['A', 'B'].map((d) => api.cue(el('div', reveal({ class: 'w5-ribbon rv rv--rise' }), [`Sınır ${FROM} → ${TO} dakika`]), `limit-${d.toLowerCase()}`));
      const col = (design, scr, ribbon) => el('div', { style: 'display:flex;flex-direction:column;gap:6px;min-width:0' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;min-height:30px' }, [el('span', { class: 'w5-design-label' }, `Tasarım ${design}`), ribbon]),
        scr,
      ]);
      const top = el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:24px' }, [col('A', h.screenA, h.ribbon[0]), col('B', h.screenB, h.ribbon[1])]);
      h.gA = depGraph(api, { size: 'small', policy: false, edges: DE.design_A.edges, prefix: 'a-', label: 'Tasarım A\'nın içi: bağımlılık grafiği' });
      h.gB = depGraph(api, { size: 'small', policy: true, edges: DE.design_B.edges, prefix: 'b-', label: 'Tasarım B\'nin içi: bağımlılık grafiği' });
      const panel = (design, g) => {
        const cover = el('div', { class: 'w5-cover' }, [el('span', { class: 'w5-cover-icon', 'aria-hidden': 'true' }, '?'), el('span', {}, 'Ekranın arkasındaki yapı')]);
        const p = api.cue(el('div', { class: 'card w5-map', style: 'position:relative;padding:8px 10px 4px' }, [
          el('div', { class: 'card-title', style: 'margin-bottom:0;font-size:16px;display:flex;justify-content:space-between' }, [el('span', {}, `Tasarım ${design} · içi`), el('span', { class: 'muted', style: 'text-transform:none;letter-spacing:0;font-weight:500' }, 'ok: bağımlılık yönü')]),
          g.svg, cover,
        ]), `map-${design.toLowerCase()}`);
        g.svg.style.height = '412px';
        p.cover = cover;
        return p;
      };
      h.mapA = panel('A', h.gA); h.mapB = panel('B', h.gB);
      const bottom = el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:24px;min-height:0' }, [h.mapA, h.mapB]);
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;gap:12px' }, [top, bottom]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, base = view.conditionId === 'same-screens';
      const hidden = base && st === 0;
      [[h.mapA, h.gA], [h.mapB, h.gB]].forEach(([m, g]) => { m.cover.classList.toggle('is-gone', !hidden); g.svg.classList.toggle('w5-hidden', hidden); g.clear(); });
      h.ribbon.forEach((r) => showIf(r, !base));
      const holderStatus = (label, kind) => {
        holdersA.forEach((n) => h.gA.setStatus(n, label, kind));
        holdersB.forEach((n) => h.gB.setStatus(n, label, kind));
        h.gB.setStatus('Browser UI', 'sınırları okur', 'muted');
      };
      const tracePath = (g, path, edges, animate, status) => {
        const nodes = new Set(path.flat());
        const hot = new Set(path.map(([a, b]) => edgeKey(a, b, edges)));
        if (!animate) {
          g.setMarks(Object.fromEntries([...nodes].map((n) => [n, 'path'])));
          g.edgeMode((k) => (hot.has(k) ? 'hot' : null));
          return;
        }
        const seen = new Set([path[0][0]]), seenE = new Set();
        g.setMarks(Object.fromEntries([...seen].map((n) => [n, 'path'])));
        travel(api, g, path, (i, [a, b]) => {
          seen.add(b); seenE.add(edgeKey(a, b, edges));
          g.setMarks(Object.fromEntries([...seen].map((n) => [n, 'path'])));
          g.edgeMode((k) => (seenE.has(k) ? 'hot' : null));
          if (i === path.length - 1 && api.motion) api.animate(status, [{ boxShadow: '0 0 0 0 rgba(111,220,154,0)' }, { boxShadow: '0 0 0 6px rgba(111,220,154,0.45)' }, { boxShadow: '0 0 0 0 rgba(111,220,154,0)' }], { duration: 900, easing: 'ease-out' });
        });
      };
      if (base) {
        if (st >= 1) holderStatus(`süre kuralı · ${FROM}`, 'violet');
        if (st === 2) tracePath(h.gA, PATH_A, DE.design_A.edges, true, h.statusA);
        if (st >= 3) tracePath(h.gA, PATH_A, DE.design_A.edges, false);
        if (st === 3) tracePath(h.gB, PATH_B, DE.design_B.edges, true, h.statusB);
        if (st >= 4) tracePath(h.gB, PATH_B, DE.design_B.edges, false);
      } else if (st >= 1) {
        holderStatus('kural burada', 'warn');
        h.gA.setMarks(Object.fromEntries(holdersA.map((n) => [n, 'path'])));
        h.gB.setMarks(Object.fromEntries(holdersB.map((n) => [n, 'path'])));
      }
    },
    print: [
      { title: 'Aynı ekranın arkasında iki tasarım: her birinde bir istek', condition: 'same-screens', state: 4, principle: true, note: `İki ekran da aynı davranışı gösterir: ${SCR.user} (${SCR.user_id}), ${SCR.room} odasını ${SCR.start}–${SCR.end} için rezerve eder ve şu yanıtı alır: ${trx(SCR.result)}, ${SCR.booking}. Tasarım A: ${SB.request_path.design_A.map((p) => `${trx(p.component)} ${trx(p.does)}`).join('; ')}; daha sonra ${trx(SB.later_step.design_A)}. Tasarım B: ${SB.request_path.design_B.map((p) => `${trx(p.component)} ${trx(p.does)}`).join('; ')}; daha sonra ${trx(SB.later_step.design_B)}. Oklar, bir bileşenden onun bağımlı olduğu bileşene gider.` },
      { title: `Sınır ${TO} dakikaya iniyor: kural nerede duruyor`, condition: 'limit-90', state: 2, note: `Ekran ve kullanıcının hedefi aynı kalır. Süre kuralı Tasarım A'da ${holdersA.length} bileşende durur: ${andTr(holdersA)}. Tasarım B'de ise yalnızca ${trx(holdersB[0])} bileşenindedir; Tasarım B'nin Tarayıcı Arayüzü, erken geri bildirim için sınırları Politika'dan okur. 2. sahne, değişikliği her bileşende izler.` },
    ],
  };

  // =====================================================================
  // SCENE 2 · dependency-example (Anchor)
  // =====================================================================
  const MISSED = DE.design_A.missed_copy;
  const dependencyExample = {
    id: 'dependency-example', role: 'anchor',
    heading: 'Tek bir politika değişikliğinin nasıl yayıldığını izleyin',
    lead: `En uzun rezervasyon ${FROM} dakikadan ${TO} dakikaya iniyor (${trx(DE.change.rule)}, ${trx(DE.change.label)}). Hangi bileşenler değişmek zorunda, hangileri yeniden kontrol edilmeli, hangilerine dokunulmuyor?`,
    principle: 'Yararlı sınırlar kararları tek yerde toplar; bu kararlara bağımlı olanları ve kanıtları da görünür tutar.',
    principleShort: 'Her kararı tek yerde, onu kullananları görünür tutun.',
    conditions: [
      { id: 'design-a', baseline: true, label: `Başlangıç: Tasarım A, süre kuralı ${DE.design_A.rule_holders.length} bileşene kopyalanmış`, short: 'Tasarım A',
        states: [
          { prompt: { question: `Sınır ${FROM} dakikadan ${TO} dakikaya iniyor. Hangi bileşenler bu kuralı tutuyor, hangileri yalnızca sonucunu kullanıyor?`, options: ['Yalnızca Rezervasyon İşleyicisi', 'Süreyi kendisi kontrol eden her bileşen', 'Depolama, çünkü rezervasyonları o saklar'] }, caption: 'Campus Rooms bileşenleri. Ok, bağımlı olunan bileşeni gösterir.' },
          { caption: `Tasarım A'da kural üç kez yazılmış: **${DE.design_A.rule_holders.map(trx).join('**, **')}**; her biri süreyi kendisi kontrol ediyor.` },
          { caption: `Değişikliği uygulayın: her kopya düzenlenir. Tek bir kural için **${DE.design_A.must_edit.length} düzenleme yeri**.` },
          { caption: `Düzenlenen her bileşenin kendi kontrolleri var ve her takım yeniden çalışır: ${commaTr(DE.design_A.must_recheck)}.` },
          { caption: `Dokunulmayan: **${DE.design_A.unaffected.map(trx).join('**, **')}**. Kural hiçbir zaman onlarda değildi.` },
          { caption: `Bir kopya gözden kaçtı. **${trx(MISSED.component)}** hâlâ ${FROM} diyor; bu yüzden Rezervasyon İşleyicisi'nin artık reddettiği ${MISSED.accepts_minutes} dakikalık bir rezervasyonu kabul ediyor.` },
          { caption: 'Kopyalanan tek bir karar üç bileşeni birbirine bağlıyor: buna **bağlaşım (coupling)** denir. Şimdi Tasarım B\'ye geçin.' },
        ] },
      { id: 'design-b', label: 'Değişiklik: Tasarım B, kuralın sahibi tek bir Politika bileşeni', short: 'Tasarım B',
        states: [
          { prompt: { question: 'Aynı değişiklik Tasarım B\'de. Şimdi hangi bileşenler değişmek zorunda?', options: ['Yalnızca Politika', 'Politika ve onu kullanan her bileşen', 'Bütün bileşenler'] }, caption: 'Aynı bileşenler, aynı değişiklik ve bir ek: **Politika**.' },
          { caption: `Kural tek bir yerde, **Politika** bileşeninde. Rezervasyon İşleyicisi ve Hatırlatıcı ona sorar; Tarayıcı Arayüzü ise yalnızca ${trx(DE.design_B.non_authoritative_mirror).replace('Tarayıcı Arayüzü ', '')}.` },
          { caption: `Değişikliği uygulayın: **tek bir düzenleme yeri**, ${commaTr(DE.design_B.must_edit)}.` },
          { caption: `Kontroller ortadan kalkmaz: ${commaTr(DE.design_B.must_recheck)}. Tek modül, tek bir kontrolün yeteceği anlamına gelmez.` },
          { caption: `Dokunulmayan: **${DE.design_B.unaffected.map(trx).join('**, **')}**. Hatırlatıcı Politika'ya sorduğu için kendi kodu değişmez.` },
          { caption: `Karşılaştırın: A'da ${DE.design_A.must_edit.length} düzenleme, B'de ${DE.design_B.must_edit.length}; ikisinde de ${DE.design_A.must_recheck.length} yeniden kontrol, ama farklı türden; A'da gözden kaçan bir kopya var, B'de yok.` },
          { caption: 'Politika kararı tek yerde tutar; ona gelen oklar neyi yeniden kontrol edeceğinizi gösterir.', principle: true },
        ] },
      { id: 'notifier-swap', label: `Değişiklik: aynı tasarımlarda başka bir değişiklik, ${trx(NC.change)}`, short: 'E-posta hizmeti',
        states: [
          { prompt: { question: 'Bu kez e-posta hizmetini değiştirin. Bu değişikliği hangi tasarım daha küçük tutar?', options: ['Tasarım B: Politika\'sı var', 'Tasarım A: daha az bileşeni var', 'Hiçbiri: ikisinde de yalnızca Bildirim değişir'] }, caption: 'Ekranda Tasarım B var; Tasarım A\'da da aynı Bildirim ve onu çağıran aynı bileşen bulunur.' },
          { caption: `Düzenlenmeli: yalnızca **${commaTr(NC.must_edit)}**, başka hiçbir şey değil.` },
          { caption: `Yeniden kontrol: ${andTr(NC.must_recheck)}.` },
          { caption: `Dokunulmayan: **${NC.unaffected.design_B.map(trx).join('**, **')}**. Politika'nın bu değişikliğe hiçbir katkısı yok.` },
          { caption: 'Her sınır, çevresine çizildiği kararları tek yerde toplar.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrapEl = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:770px minmax(0,1fr);gap:20px' });
      h.gA = depGraph(api, { size: 'big', policy: false, edges: DE.design_A.edges, prefix: 'a-', label: 'Tasarım A: Campus Rooms bileşenlerinin bağımlılık grafiği' });
      h.gB = depGraph(api, { size: 'big', policy: true, edges: DE.design_B.edges, prefix: 'b-', label: 'Tasarım B: Campus Rooms bileşenlerinin bağımlılık grafiği' });
      h.gA.svg.setAttribute('data-cond', 'design-a');
      h.gB.svg.setAttribute('data-cond', 'design-b,notifier-swap');
      api.cue(h.gA.svg, 'graph-a'); api.cue(h.gB.svg, 'graph-b');
      // the missed copy in action: the handler and the reminder judge the same 100-minute booking
      h.missed = s('g', { class: 'rv rv--rise', 'data-cond': 'design-a' });
      const hb = h.gA.box('Booking Handler'), rb = h.gA.box('Reminder');
      h.missed.appendChild(window.VC.badge({ x: hb.x + hb.w / 2, y: hb.y + hb.h + 34, label: `artık ${TO}: ${MISSED.accepts_minutes} dk ret`, kind: 'ok' }));
      h.missed.appendChild(window.VC.badge({ x: rb.x + rb.w + 18, y: rb.y - 34, label: `hâlâ ${FROM}: ${MISSED.accepts_minutes} dk kabul`, kind: 'bad', anchor: 'start' }));
      h.gA.svg.appendChild(h.missed);
      api.cue(h.missed, 'missed-copy');
      const left = el('div', { style: 'position:relative;min-width:0' }, [h.gA.svg, h.gB.svg]);
      // right column: the change, the impact table, the missed copy / comparison, the legend
      h.changeTitle = cardTitle('', 'margin-bottom:4px;font-size:17px');
      h.changeText = el('p', { style: 'font-size:22px;font-weight:600;line-height:1.25' });
      const changeCard = api.cue(el('div', { class: 'card', style: 'padding:12px 16px' }, [h.changeTitle, h.changeText]), 'change');
      const row = (key, chipEl) => {
        const v = el('span');
        const tr = el('tr', { class: 'rv', 'data-row': key }, [el('th', { scope: 'row' }, chipEl), el('td', {}, v)]);
        tr.v = v; return tr;
      };
      h.rows = { edit: row('edit', chip('düzenlenmeli', 'warn')), recheck: row('recheck', chip('yeniden kontrol', 'accent')), unaffected: row('unaffected', chip('dokunulmayan', 'muted')) };
      const impact = el('table', { class: 'data-table data-table--compact w5-impact' }, [el('caption', {}, 'Değişikliğin etkisi'), el('tbody', {}, Object.values(h.rows))]);
      const impactCard = api.cue(el('div', { class: 'card', style: 'padding:10px 14px' }, impact), 'impact');
      h.impactCard = impactCard;
      Object.entries(h.rows).forEach(([k, tr]) => api.cue(tr, `impact-${k}`));
      h.missedCallout = api.cue(el('div', { class: 'callout callout--bad rv rv--rise', 'data-cond': 'design-a', style: 'font-size:19px;line-height:1.3' }, [el('b', {}, 'Tutarsız kararlar: '), `${trx(MISSED.component)} ${MISSED.accepts_minutes} dakikayı kabul ederken Rezervasyon İşleyicisi ${trx(MISSED.while_handler)}. Tek hizmet, iki farklı yanıt.`]), 'missed-callout');
      const cmp = window.VC.table({ caption: 'Tasarım A ile Tasarım B', cls: 'data-table--compact', columns: [{ key: 'k', label: '' }, { key: 'a', label: 'Tasarım A' }, { key: 'b', label: 'Tasarım B' }], rows: [
        { attrs: { 'data-cue': 'edits' }, cells: { k: 'Düzenleme yeri', a: String(DE.design_A.must_edit.length), b: String(DE.design_B.must_edit.length) } },
        { attrs: { 'data-cue': 'rechecks' }, cells: { k: 'Yeniden kontrol', a: `${DE.design_A.must_recheck.length}: her kopya için bir`, b: `${DE.design_B.must_recheck.length}: kural, kullanım, gösterim` } },
        { attrs: { 'data-cue': 'risk' }, cells: { k: 'Tutarsızlık', a: el('span', { class: 'bad' }, 'gözden kaçan bir kopya'), b: el('span', { class: 'ok' }, 'yok') } },
      ] });
      cmp.querySelectorAll('tbody tr').forEach((tr) => api.cue(tr, `compare-${tr.getAttribute('data-cue')}`));
      h.cmpCard = api.cue(el('div', { class: 'card rv rv--rise', 'data-cond': 'design-b', style: 'padding:10px 14px' }, cmp), 'compare');
      h.sameNote = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', 'data-cond': 'notifier-swap', style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'İki tasarımda da aynı. '), `${upper1(trx(NC.note))}.`]), 'same-note');
      const lg = window.VC.legend([{ kind: 'edit', label: 'düzenlenmeli' }, { kind: 'recheck', label: 'yeniden kontrol' }, { kind: 'unaffected', label: 'dokunulmayan' }]);
      api.cue(lg, 'legend');
      wrapEl.append(left, el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [changeCard, lg, impactCard, h.missedCallout, h.cmpCard, h.sameNote]));
      stage.appendChild(wrapEl);
      return h;
    },
    render(h, view, api) {
      const st = view.state, c = view.conditionId;
      const swap = c === 'notifier-swap';
      const g = c === 'design-a' ? h.gA : h.gB;
      g.clear();
      h.changeTitle.textContent = swap ? 'Değişiklik · ikinci, bağımsız bir değişiklik' : `Değişiklik · ${trx(DE.change.rule)} (${trx(DE.change.label)})`;
      h.changeText.textContent = swap ? upper1(trx(NC.change)) : `En uzun rezervasyon: ${FROM} → ${TO} dakika`;
      let edit = [], recheckNodes = [], recheckText = [], unaffected = [], holders = [];
      if (swap) {
        edit = NC.must_edit; recheckNodes = ['Notification', 'Booking Handler']; recheckText = NC.must_recheck; unaffected = NC.unaffected.design_B;
      } else {
        const d = c === 'design-a' ? DE.design_A : DE.design_B;
        edit = d.must_edit; holders = d.rule_holders; recheckText = d.must_recheck;
        recheckNodes = d.must_recheck.map((r) => r.replace(/ checks$| integration check$| limit display$/, ''));
        unaffected = d.unaffected.map((u) => u.replace(/ logic$/, ''));
      }
      const showRule = !swap && st >= 1, showEdit = st >= (swap ? 1 : 2), showRecheck = st >= (swap ? 2 : 3), showUnaffected = st >= (swap ? 3 : 4);
      const marks = {};
      Object.keys(g.nodes).forEach((name) => {
        if (showEdit && edit.includes(name)) marks[name] = 'edit';
        else if (showRecheck && recheckNodes.includes(name)) marks[name] = 'recheck';
        else if (showUnaffected && unaffected.includes(name)) marks[name] = 'unaffected';
      });
      g.setMarks(marks);
      const missedNow = c === 'design-a' && st >= 5;
      if (showRule) {
        holders.forEach((name) => {
          const missed = missedNow && name === MISSED.component;
          g.setStatus(name, missed ? `hâlâ en çok ${FROM} dk` : showEdit ? `kural: en çok ${TO} dk` : `kural: en çok ${FROM} dk`, missed ? 'bad' : showEdit ? 'warn' : 'violet');
        });
        if (c === 'design-b') {
          g.setStatus('Browser UI', 'sınırları okur', 'muted');
          g.setStatus('Booking Handler', 'Politika\'ya sorar', 'muted');
          g.setStatus('Reminder', 'Politika\'ya sorar', 'muted');
          g.edgeMode((k) => (k.endsWith('>Policy') ? 'hot' : null));
        }
      }
      if (swap && showEdit) g.setStatus('Notification', 'yeni e-posta hizmeti', 'warn');
      Object.keys(g.nodes).forEach((name) => g.setPill(name, showRecheck && recheckNodes.includes(name)));
      showIf(h.missed, missedNow);
      h.rows.edit.v.textContent = commaTr(edit);
      h.rows.recheck.v.textContent = commaTr(recheckText);
      h.rows.unaffected.v.textContent = commaTr(swap ? NC.unaffected.design_B : (c === 'design-a' ? DE.design_A : DE.design_B).unaffected);
      showIf(h.rows.edit, showEdit); showIf(h.rows.recheck, showRecheck); showIf(h.rows.unaffected, showUnaffected);
      focusIf(h.rows.edit, st === (swap ? 1 : 2)); focusIf(h.rows.recheck, st === (swap ? 2 : 3)); focusIf(h.rows.unaffected, st === (swap ? 3 : 4));
      showIf(h.missedCallout, missedNow);
      showIf(h.cmpCard, c === 'design-b' && st >= 5);
      h.cmpCard.style.display = c === 'design-b' && st >= 5 ? '' : 'none';   // takes no room before it is shown: the Turkish rows are taller
      h.impactCard.style.display = c === 'design-b' && st >= 5 ? 'none' : '';   // the comparison takes its place
      showIf(h.sameNote, swap && st >= 3);
      const glow = (name, rgb, times) => api.animate(g.nodes[name], [{ filter: `drop-shadow(0 0 0 rgba(${rgb},0))` }, { filter: `drop-shadow(0 0 22px rgba(${rgb},0.95))` }, { filter: `drop-shadow(0 0 0 rgba(${rgb},0))` }], { duration: 1100, iterations: times || 1, easing: 'ease-out' });
      if (api.motion && showEdit && st === (swap ? 1 : 2)) edit.forEach((name) => glow(name, '255,209,102'));
      if (api.motion && showRecheck && st === (swap ? 2 : 3)) recheckNodes.forEach((name) => api.animate(g.pill[name], [{ opacity: 0 }, { opacity: 1 }], { duration: 450, easing: 'ease-out' }));
      if (api.motion && missedNow && st === 5) glow(MISSED.component, '255,139,123', 2);
    },
    print: [
      { title: `Değişiklikten sonra Tasarım A: ${DE.design_A.must_edit.length} düzenleme, ${DE.design_A.must_recheck.length} yeniden kontrol, gözden kaçan bir kopya`, condition: 'design-a', state: 5, note: `Gösterge: kalın sarı kenarlık = düzenlenmeli; etiketli kesikli mavi kenarlık = yeniden kontrol; soluk = dokunulmayan. ${trx(MISSED.component)} hâlâ eski sınırı taşıyor ve ${MISSED.accepts_minutes} dakikalık bir rezervasyonu kabul ediyor; Rezervasyon İşleyicisi ise ${trx(MISSED.while_handler)}: ${trx(MISSED.result)}.` },
      { title: `Aynı değişiklikten sonra Tasarım B: ${DE.design_B.must_edit.length} düzenleme, görünür yeniden kontroller`, condition: 'design-b', state: 6, principle: true, note: `Düzenlenmeli: ${commaTr(DE.design_B.must_edit)}. Yeniden kontrol: ${commaTr(DE.design_B.must_recheck)}. Dokunulmayan: ${commaTr(DE.design_B.unaffected)}. Tek modül, her zaman yalnızca tek bir dosyanın değişeceği anlamına gelmez.` },
      { title: 'İkinci, bağımsız bir değişiklik: e-posta hizmeti', condition: 'notifier-swap', state: 4, note: `${upper1(trx(NC.change))}. Düzenlenmeli: ${commaTr(NC.must_edit)}. Yeniden kontrol: ${commaTr(NC.must_recheck)}. Tasarım B'de dokunulmayan: ${commaTr(NC.unaffected.design_B)}; Tasarım A'da da tablo aynıdır. ${upper1(trx(NC.note))}.` },
    ],
  };

  // =====================================================================
  // SCENE 3 · cohesion-and-responsibility (Bridge)
  // =====================================================================
  const TASKS = CR.tasks;
  const GROUPS = CR.groups;
  const PIPE = CR.pipeline;
  const NF = CR.new_format;
  const CW = 220, CH = 168;                          // a task card
  const UNGROUPED = TASKS.map((t, i) => [36 + i * (CW + 24), 58]);
  const GROUP_X = { 'Policy': 0, 'Messages': 492, 'Display': 744, 'Storage access': 996 };
  const GROUP_W = { 'Policy': 480, 'Messages': 244, 'Display': 244, 'Storage access': 244 };
  const GROUPED = (() => {
    const seen = {};
    return TASKS.map((t) => { const k = seen[t.group] = (seen[t.group] || 0) + 1; return [GROUP_X[t.group] + 12 + (k - 1) * (CW + 16), 58]; });
  })();
  const cohesionAndResponsibility = {
    id: 'cohesion-and-responsibility', role: 'bridge',
    heading: 'Utilities adlı bir modül. İçindekiler birbirine ait mi?',
    lead: `Beş görev tek bir dosyada, ${CR.module} dosyasında duruyor ve ${CR.importers.length} bileşen bu dosyayı içe aktarıyor. Görevleri, her birini değiştirecek nedene göre gruplayın.`,
    principle: 'Uyum, modülleri yalnızca küçültmekle değil, anlamlı biçimde ilişkili sorumlulukları bir arada tutmakla ilgilidir.',
    principleShort: 'Birlikte değişenleri gruplayın; küçük olmak tek başına amaç değildir.',
    conditions: [
      { id: 'utilities', baseline: true, label: `Başlangıç: tek bir modül, ${CR.module}, ilgisiz beş görevi tutuyor`, short: 'Utilities',
        states: [
          { prompt: { question: 'Bu beş görevden hangileri aynı nedenle değişir?', options: ['Beşi de: aynı modülü paylaşıyorlar', 'Hiçbiri: küçük modüller her zaman daha iyidir', 'İki rezervasyon kontrolü; diğerlerinin her birinin kendi nedeni var'] }, caption: `Tek dosya, beş görev; onu ${CR.importers.length} bileşen içe aktarıyor.` },
          { caption: 'Her görev kendi **değişme nedenini** alır: dış dünyada ne olursa onu düzenlemeniz gerekir?' },
          { caption: `Nedene göre yeniden gruplandı: **${GROUPS.map((g) => trx(g.id)).join('**, **')}**. İki rezervasyon kuralı bir arada kalır.` },
          { caption: `Tek bir isteğin içinde: önce **${trx(PIPE.stages[0].stage)}**. ${upper1(trx(PIPE.stages[0].meaning))}.` },
          { caption: `Sonra **${trx(PIPE.stages[1].stage)}**: ${trx(PIPE.stages[1].meaning)}.` },
          { caption: `Son olarak **${trx(PIPE.stages[2].stage)}**. Depolama, saat ve e-posta kenarlarda kalır.` },
          { caption: 'Karar küçük, saf ve kolay bulunur: gruplamanın amacı budur.', principle: true },
        ] },
      { id: 'new-format', label: `Değişiklik: ${trx(NF.change)}; rezervasyon kuralları aynı kalıyor`, short: 'Yeni biçim',
        states: [
          { prompt: { question: 'Onaylar için kısa mesaj (SMS) biçimi ekleniyor. Düzenleme nereye düşer ve neler etkilenebilir?', options: ['Mesajlar ve onu kullanan Bildirim', 'Her grup: hepsi tek modüldü', 'Politika da: konu rezervasyonlar'] }, caption: 'Aynı beş görev. Onay göndermenin yeni bir yolu.' },
          { caption: `Yeniden gruplamadan önce düzenleme **${NF.before.edit}** dosyasına düşer ve onu içe aktaran her bileşen etkilenebilir.` },
          { caption: `Sonrasında düzenleme **${trx(NF.after.edit)}** grubuna düşer. Onu yalnızca **${commaTr(NF.after.in_question)}** kullanır; dokunulmayan: ${andTr(NF.after.untouched)}.` },
          { caption: `Fazla bölmenin de bir maliyeti var: ${trx(CR.over_split.example)}.` },
          { caption: 'Sınırları birlikte değişenlerin çevresine çizin.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const area = el('div', { class: 'w5-coh-area' });
      h.module = api.cue(el('div', { class: 'w5-module' }, [
        el('div', { class: 'w5-module-head' }, [el('span', { class: 'w5-file' }, CR.module), el('span', { class: 'muted' }, `içe aktaranlar: ${andTr(CR.importers)}`)]),
      ]), 'module');
      area.appendChild(h.module);
      h.groups = {};
      GROUPS.forEach((g) => {
        const box = api.cue(el('div', { class: 'w5-group rv', style: `left:${GROUP_X[g.id]}px;width:${GROUP_W[g.id]}px` }, [
          el('div', { class: 'w5-group-head' }, trx(g.id)),
        ]), `group-${slug(g.id)}`);
        area.appendChild(box); h.groups[g.id] = box;
      });
      // splitting too far: the Policy group drawn as two modules with two owners
      const P0 = GROUP_X.Policy, PW = GROUP_W.Policy;
      h.splitBoxes = ['duration_rules.py', 'overlap_rules.py'].map((f, i) => {
        const b = api.cue(el('div', { class: 'w5-splitbox rv', style: `left:${P0 + i * (PW / 2 + 4)}px;width:${PW / 2 - 4}px` }, [el('span', { class: 'w5-file w5-file--bad' }, f), el('span', { class: 'w5-owner' }, `${i + 1}. sahip`)]), `split-${i + 1}`);
        area.appendChild(b); return b;
      });
      h.splitLink = api.cue(el('div', { class: 'w5-splitlink rv', style: `left:${P0 + PW / 2 - 21}px` }, '⇄'), 'split-link');
      area.appendChild(h.splitLink);
      h.cards = TASKS.map((t, i) => {
        const reason = el('div', { class: 'w5-reason rv' }, [el('span', { class: 'muted' }, 'değişme nedeni: '), trx(t.reason)]);
        const card = api.cue(el('div', { class: 'w5-task', style: `left:${UNGROUPED[i][0]}px;top:${UNGROUPED[i][1]}px;width:${CW}px;height:${CH}px` }, [
          el('div', { class: 'w5-task-text' }, upper1(trx(t.task))), reason,
        ]), `task-${t.id}`);
        card.reason = reason; area.appendChild(card);
        return card;
      });
      // construction: the request pipeline with its stages and its effects
      h.code = codeCard(api, PIPE.code, { cue: 'pipeline', lineCues: 'pipeline-line', label: 'Sözde kod olarak rezervasyon isteği' });
      h.code.style.fontSize = '18px';
      const stageChip = (i, st) => api.cue(el('div', { class: 'w5-stage' }, [el('span', { class: 'w5-stage-n' }, String(i + 1)), el('div', {}, [el('b', {}, upper1(trx(st.stage))), el('span', { class: 'muted' }, ` · satır ${st.lines.join(', ')}`)])]), `stage-${i + 1}`);
      h.stages = PIPE.stages.map((st, i) => stageChip(i, st));
      h.effects = api.cue(el('div', { class: 'w5-effects rv rv--rise' }, [
        el('div', { class: 'w5-effects-head' }, 'Kenarlarda'),
        ...PIPE.effects.map((e) => el('div', { class: 'w5-effect' }, [el('b', {}, upper1(trx(e.effect))), el('span', {}, ` · satır ${e.lines.join(', ')}: ${trx(e.meaning)}`)])),
      ]), 'effects');
      h.example = api.cue(el('div', { class: 'w5-example' }, [el('span', { class: 'muted' }, 'Örnek istek '), el('b', {}, trx(PIPE.example.request)), el('span', { class: 'w5-arrow-r', 'aria-hidden': 'true' }, '→'), chip(trx(PIPE.example.outcome), 'ok', { style: 'font-size:17px' })]), 'example');
      h.build = el('div', { class: 'w5-build rv rv--rise', 'data-cond': 'utilities' }, [
        h.code,
        el('div', { style: 'display:flex;flex-direction:column;gap:8px;min-width:0' }, [h.example, ...h.stages, h.effects]),
      ]);
      // the changed condition: before and after the regrouping
      const impactCard = (key, title, edit, list, extra) => api.cue(el('div', { class: 'card w5-impact-card rv rv--rise' }, [
        cardTitle(title, 'margin-bottom:4px;font-size:16px'),
        el('p', { style: 'font-size:19px;line-height:1.3' }, [el('b', {}, 'Düzenleme: '), edit]),
        el('p', { style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'Etkilenebilir: '), andTr(list)]),
        extra || null,
      ]), key);
      h.before = impactCard('before', 'Önce: tek bir ortak modül', NF.before.edit, NF.before.in_question, el('p', { class: 'muted', style: 'font-size:16px;line-height:1.3' }, `${trx(NF.before.why)}.`));
      h.after = impactCard('after', 'Sonra: değişme nedenine göre gruplanmış', trx(NF.after.edit), NF.after.in_question, el('p', { style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'Dokunulmayan: '), andTr(NF.after.untouched)]));
      h.cost = api.cue(el('div', { class: 'callout rv rv--rise', style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'Fazla ayrılmış: '), `${upper1(trx(CR.over_split.cost))}.`]), 'split-cost');
      h.compare = el('div', { class: 'w5-coh-compare', 'data-cond': 'new-format' }, [h.before, h.after, h.cost]);
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;gap:14px' }, [area, h.build, h.compare]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, base = view.conditionId === 'utilities';
      const grouped = base ? st >= 2 : (st === 0 || st >= 2);
      h.module.classList.toggle('is-gone', grouped);
      Object.values(h.groups).forEach((g) => showIf(g, grouped));
      h.cards.forEach((c, i) => {
        const [x, y] = grouped ? GROUPED[i] : UNGROUPED[i];
        c.style.left = `${x}px`; c.style.top = `${y}px`;
        showIf(c.reason, base ? st >= 1 : true);
      });
      // the changed condition marks
      const nf = !base;
      h.module.classList.toggle('is-edit', nf && st === 1);
      const split = nf && st >= 3;
      Object.entries(h.groups).forEach(([id, g]) => {
        g.classList.toggle('is-edit', nf && st === 2 && id === NF.after.edit);
        g.classList.toggle('is-dim', nf && st === 2 && NF.after.untouched.includes(id));
        if (id === 'Policy') showIf(g, grouped && !split);
      });
      h.cards.forEach((c, i) => {
        const t = TASKS[i];
        c.classList.toggle('is-edit', nf && ((st === 1) || (st === 2 && t.group === NF.after.edit)));
        c.classList.toggle('is-dim', nf && ((st === 2 && t.group !== NF.after.edit) || (split && t.group !== 'Policy')));
        c.classList.toggle('is-split', split && t.group === 'Policy');
      });
      Object.entries(h.groups).forEach(([id, g]) => { if (id !== 'Policy') g.classList.toggle('is-dim', (nf && st === 2 && NF.after.untouched.includes(id)) || split); });
      h.splitBoxes.forEach((b) => showIf(b, split));
      showIf(h.splitLink, split);
      // construction (baseline)
      showIf(h.build, base && st >= 3);
      h.code.focusLines(base && st === 3 ? PIPE.stages[0].lines : base && st === 4 ? PIPE.stages[1].lines : base && st >= 5 ? PIPE.stages[2].lines : []);
      const eff = base && st >= 5 ? [...new Set(PIPE.effects.flatMap((e) => e.lines))] : [];
      h.code.focusLines(eff, 'is-effect');
      h.stages.forEach((c, i) => { focusIf(c, base && st === 3 + i); c.classList.toggle('is-done', base && st > 3 + i); });
      showIf(h.effects, base && st >= 5);
      showIf(h.before, nf && st >= 1); showIf(h.after, nf && st >= 2); showIf(h.cost, nf && st >= 3);
      focusIf(h.before, nf && st === 1); focusIf(h.after, nf && st === 2);
    },
    print: [
      { title: 'Değişme nedenine göre yeniden gruplanan beş görev ve onlardan kurulan bir istek', condition: 'utilities', state: 6, principle: true, maxHeight: 520, note: `Görevler ve değişme nedenleri: ${TASKS.map((t) => `“${upper1(trx(t.task))}”, ${trx(t.reason)} (${trx(t.group)})`).join('; ')}. İsteğin içinde: ${PIPE.stages.map((st) => `${trx(st.stage)} (satır ${st.lines.join(', ')}): ${trx(st.meaning)}`).join('; ')}. Kenarlarda: ${PIPE.effects.map((e) => `${trx(e.effect)}, ${trx(e.meaning)}`).join('; ')}.` },
      { title: 'Yeni bir mesaj biçimi, yeniden gruplamadan önce ve sonra', condition: 'new-format', state: 4, note: `${upper1(trx(NF.change))}. Önce: düzenleme ${NF.before.edit} dosyasında; etkilenebilir: ${andTr(NF.before.in_question)}. Nedeni: ${trx(NF.before.why)}. Sonra: düzenleme ${trx(NF.after.edit)} grubunda; etkilenebilir: ${andTr(NF.after.in_question)}; dokunulmayan: ${andTr(NF.after.untouched)}. Fazla bölmek: ${trx(CR.over_split.example)}; ${trx(CR.over_split.cost)}.` },
    ],
  };

  // =====================================================================
  // SCENE 4 · interface-contract (Anchor)
  // =====================================================================
  const IMPL = IC.implementations;
  const IMPL_KEYS = { 'mail-a': 'Mail A (current)', 'mail-b': 'Mail B (replacement)', 'mail-b-reported': 'Mail B, failures reported' };   // fixture keys; shown through trx()
  const ROWS4 = IC.contract_rows;
  const FD = IC.failed_delivery;
  const ROW_FORMAL = { shape: 'ön koşul', returns: 'sonuç', failure: 'hata beklentisi', confirmation: 'yan etki', delivery: 'yan etki' };
  const VERDICT_TR = { fits: 'uyuyor', breaks: 'uymuyor', differs: 'farklı' };
  const verdictText = (impl, id) => { const [v, txt] = IC.row_verdicts[impl][id]; return `${VERDICT_TR[v]}, ${trx(txt)}`; };
  const interfaceContract = {
    id: 'interface-contract', role: 'anchor',
    heading: 'Aynı ad, aynı parametreler. Yerine geçen parça uyuyor mu?',
    lead: `Campus Rooms yeni bir e-posta hizmetine geçmek istiyor. Yerine geçen parça ${IC.interface.split(' ->')[0]} çağrısını koruyor. Kural ${IC.rule}: başarısız bir bildirim, onaylanmış bir rezervasyonu asla geri almaz.`,
    principle: 'Bir arayüz sözleşmesi yalnızca eşleşen adları ya da parametre listelerini değil, davranışı ve hata durumunda ne olacağını da kapsar.',
    principleShort: 'Adın eşleşmesi, davranışın da eşleştiği anlamına gelmez.',
    conditions: [
      { id: 'mail-a', baseline: true, label: `Başlangıç: kullanılan gerçekleştirim, ${trx(IMPL_KEYS['mail-a'])}`, short: 'Mail A',
        states: [
          { prompt: { question: 'Mail B\'nin fonksiyon adı ve parametreleri Mail A ile aynı. Mail A\'nın yerine güvenle geçebilir mi?', options: ['Evet: ad ve parametreler eşleşiyor', 'Ancak vaat edildiği gibi de davranıyorsa', 'Ancak e-postaları daha hızlı gönderiyorsa'] }, caption: 'Tek bir arayüz; mevcut gerçekleştirim takılı, yerine geçecek olan bekliyor.' },
          { caption: 'Sözleşmede bir değil beş vaat var: girdiler, sonuç, hata durumu, onay ve gönderim.' },
          { caption: `${trx(IMPL_KEYS['mail-a'])} beşini de tutar: **${trx(IMPL['Mail A (current)'].returns)}** döndürür ve asla istisna fırlatmaz.` },
          { caption: `Mail A ile başarısız bir gönderim: Mail A **${trx(FD['Mail A (current)'].notifier)}**, işleyici ${trx(FD['Mail A (current)'].handler)}. Rezervasyon ${ARI.name} için geçerli kalır.` },
          { caption: `Gönderim: **${trx(IMPL['Mail A (current)'].delivery)}**. Sözleşme bunu söylediği için çağıranlar, yeniden denemeden sonra ikinci bir e-posta gidebileceğini bilir.` },
        ] },
      { id: 'mail-b', label: `Değişiklik: ${trx(IMPL_KEYS['mail-b'])} takılıyor`, short: 'Mail B',
        states: [
          { prompt: { question: 'Mail B aynı yuvaya takılıyor. Gönderimi başarısız olursa ne olur?', options: ['Hata, rezervasyon akışına sızar', 'Rezervasyon onaylı kalır, e-posta bekler', 'Görünür bir şey olmaz: e-posta hataları sessizdir'] }, caption: 'Aynı arayüz, aynı çağrı. Bir gönderimin başarısız oluşunu izleyin.' },
          { caption: '**Çağrı biçimi: uyuyor.** Aynı ad ve aynı parametreler.' },
          { caption: `Üç vaat bozuluyor: **${trx(IMPL['Mail B (replacement)'].returns)}** döndürüyor, **rezervasyon akışına istisna fırlatıyor** ve bu istisna onayı durduruyor.` },
          { caption: `Aynı başarısız gönderim: rezervasyon **${trx(FD['Mail B (replacement)'].stored)}** olarak saklandı, Mail B ${trx(FD['Mail B (replacement)'].notifier)} ve ${ARI.name} ekranda bir hata okur.` },
          { caption: `${trx(FD['Mail B (replacement)'].consequence)}. Kullanıcıya verilen söz tutulmadı.` },
        ] },
      { id: 'mail-b-reported', label: `Değişiklik: yalnızca Mail B'nin hata davranışı; istisna fırlatmak yerine Failed bildiriyor`, short: 'Hata bildiriliyor',
        states: [
          { caption: 'Tek bir koşul değişiyor: Mail B artık hata durumunda istisna fırlatmak yerine **Failed** bildiriyor.' },
          { caption: `Artık hata bildiriliyor ve onay hiç beklemiyor. İki vaat hâlâ farklı: dönen değer **${trx(IMPL['Mail B, failures reported'].returns)}**, gönderim ise ${trx(IMPL['Mail B, failures reported'].delivery)}.` },
          { caption: `Aynı başarısız gönderim: Mail B ${trx(FD['Mail B, failures reported'].notifier)}, işleyici ${trx(FD['Mail B, failures reported'].handler)}. Rezervasyon ${ARI.name} için geçerli kalır.` },
          { caption: 'Davranış ve hata durumunda ne olacağı da arayüzün parçasıdır.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      // the interface and the implementation plugged into it
      h.plug = el('div', { class: 'w5-plug' });
      h.waiting = el('div', { class: 'w5-plug w5-plug--waiting' }, trx(IMPL_KEYS['mail-b']));
      const socket = api.cue(el('div', { class: 'card w5-socket' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:4px;font-size:16px' }, 'Arayüz'),
        el('code', { class: 'w5-sig' }, codeLine(IC.interface)),
        el('div', { class: 'w5-slot' }, [el('span', { class: 'w5-slot-label' }, 'takılı'), h.plug, h.waiting]),
      ]), 'interface');
      api.cue(h.plug, 'implementation'); api.cue(h.waiting, 'replacement');
      // the contract table: promise | this implementation
      h.rows = {};
      const tbody = el('tbody', {}, ROWS4.map((r) => {
        const verdict = el('td', { class: 'w5-verdict' });
        const tr = api.cue(el('tr', { class: 'rv' }, [
          el('th', { scope: 'row' }, [el('span', {}, trx(r.label)), el('span', { class: 'w5-formal' }, ROW_FORMAL[r.id])]),
          el('td', {}, trx(r.promise)), verdict,
        ]), `row-${r.id}`);
        tr.verdict = verdict; h.rows[r.id] = tr;
        return tr;
      }));
      h.verdictHead = el('th', { scope: 'col' }, 'Mail A');
      const contract = el('table', { class: 'data-table data-table--compact w5-contract' }, [
        el('caption', { class: 'visually-hidden' }, 'Notifier sözleşmesi ve takılı gerçekleştirimin ona ne kadar uyduğu'),
        el('thead', {}, el('tr', {}, [el('th', { scope: 'col' }, 'Vaat'), el('th', { scope: 'col' }, 'Sözleşme ne diyor'), h.verdictHead])), tbody,
      ]);
      const contractCard = api.cue(el('div', { class: 'card', style: 'padding:8px 12px' }, contract), 'contract');
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [socket, contractCard]);
      // a failed delivery, step by step
      const step = (key, icon) => {
        const t = el('span', {});
        const n = api.cue(el('div', { class: 'w5-fstep rv rv--rise' }, [el('span', { class: 'w5-fstep-ico', 'aria-hidden': 'true' }, icon), t]), `step-${key}`);
        n.t = t; return n;
      };
      h.fsteps = { stored: step('stored', '1'), notifier: step('notifier', '2'), handler: step('handler', '3') };
      h.screenStatus = el('div', { class: 'status status--wait' });
      h.screen = api.cue(window.VC.browser({ url: 'campus-rooms.example/book', who: `${ARI.name} (${ARI.id})`, cls: 'w5-screen rv rv--rise', label: 'Ari ne görüyor?', body: [h.screenStatus] }), 'screen');
      h.consequence = api.cue(el('div', { class: 'callout callout--bad rv rv--rise', 'data-cond': 'mail-b', style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'Sonra ne olur: '), `${trx(FD['Mail B (replacement)'].consequence)}.`]), 'consequence');
      h.dup = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', 'data-cond': 'mail-a', style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'En az bir kez: '), 'yanıt kaybolduktan sonraki bir yeniden deneme aynı e-postayı iki kez gönderebilir. Sözleşme bunu söyler ve çağıranlar buna göre hazırlanır.']), 'duplicates');
      h.r04 = api.cue(el('div', { class: 'w5-r04 rv rv--rise' }, [el('span', { class: 'w5-r04-k' }, IC.rule), h.r04t = el('span', {})]), 'rule-r04');
      const right = api.cue(el('div', { class: 'card w5-fail', style: 'padding:10px 14px;display:flex;flex-direction:column;gap:8px;min-width:0' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:baseline' }, [cardTitle('Başarısız bir gönderim', 'margin-bottom:0;font-size:16px'), chip(`${FD.booking} · ${FD.room} ${FD.start}–${FD.end}`, 'muted', { style: 'font-size:15px;padding:2px 10px' })]),
        h.fsteps.stored, h.fsteps.notifier, h.fsteps.handler, h.screen, h.r04, h.consequence, h.dup,
      ]), 'failure');
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:700px minmax(0,1fr);gap:20px' }, [left, right]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, c = view.conditionId;
      const key = IMPL_KEYS[c];
      const verdicts = IC.row_verdicts[key];
      h.plug.textContent = trx(key);
      h.plug.className = `w5-plug${c === 'mail-a' ? '' : ' w5-plug--b'}`;
      h.waiting.style.display = c === 'mail-a' ? '' : 'none';
      h.verdictHead.style.textTransform = 'none';   // the product name Mail must not get a Turkish capital İ
      h.verdictHead.textContent = trx(key).split(' (')[0];
      if (api.motion && st === 0 && c !== 'mail-a') api.animate(h.plug, [{ transform: 'translateX(120px)', opacity: 0 }, { transform: 'translateX(0)', opacity: 1 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.2,1)' });
      const rowsShown = c === 'mail-a' ? st >= 1 : true;
      const verdictFor = (id) => {
        if (c === 'mail-a') return st >= 2;
        if (c === 'mail-b') return id === 'shape' ? st >= 1 : st >= 2;
        return true;
      };
      ROWS4.forEach((r) => {
        const tr = h.rows[r.id];
        showIf(tr, rowsShown);
        const [v, txt] = verdicts[r.id];
        const on = verdictFor(r.id);
        tr.verdict.replaceChildren(...(on ? [mark(v === 'fits' ? true : v === 'breaks' ? false : null), el('span', {}, trx(txt))] : []));
        tr.classList.toggle('is-bad', on && v === 'breaks');
        tr.classList.toggle('is-diff', on && v === 'differs');
        focusIf(tr, (c === 'mail-b' && st === 1 && r.id === 'shape') || (c === 'mail-b-reported' && st === 0 && (r.id === 'failure' || r.id === 'confirmation')));
      });
      // the failed delivery story
      const story = c === 'mail-a' ? st >= 3 : c === 'mail-b' ? st >= 3 : st >= 2;
      const f = FD[key];
      h.fsteps.stored.t.replaceChildren(el('b', {}, `${trx('Storage')}: `), `${FD.booking} ${trx(f.stored)}`);
      h.fsteps.notifier.t.replaceChildren(el('b', {}, `${key.split(' (')[0].replace(', failures reported', '')}: `), trx(f.notifier));
      h.fsteps.handler.t.replaceChildren(el('b', {}, `${trx('Booking Handler')}: `), trx(f.handler));
      h.fsteps.notifier.classList.toggle('is-bad', !f.promise_kept); h.fsteps.handler.classList.toggle('is-bad', !f.promise_kept);
      const order = [h.fsteps.stored, h.fsteps.notifier, h.fsteps.handler, h.screen];
      order.forEach((n, i) => {
        showIf(n, story);
        if (story && api.motion && ((c === 'mail-a' && st === 3) || (c === 'mail-b' && st === 3) || (c === 'mail-b-reported' && st === 2))) {
          n.classList.remove('is-shown');
          api.timeout(() => n.classList.add('is-shown'), 120 + i * 650);
        }
      });
      h.screenStatus.className = `status status--${f.promise_kept ? 'ok' : 'bad'}`;
      h.screenStatus.replaceChildren(el('span', { class: 'ico', 'aria-hidden': 'true' }, f.promise_kept ? '✓' : '✕'), el('span', {}, trx(f.screen)));
      const verdictAt = c === 'mail-b' ? 4 : c === 'mail-a' ? 3 : 2;
      showIf(h.r04, st >= verdictAt);
      h.r04.classList.toggle('is-bad', !f.promise_kept);
      h.r04t.textContent = f.promise_kept ? 'korunuyor: rezervasyon geçerli, e-posta yeniden denenmek üzere bekliyor.' : 'bozuldu: rezervasyon saklandı, ama Ari\'ye başarısız olduğu söylendi.';
      const storyAt = c === 'mail-b-reported' ? 2 : 3;
      if (api.motion && st === verdictAt && verdictAt === storyAt) { h.r04.classList.remove('is-shown'); api.timeout(() => h.r04.classList.add('is-shown'), 120 + 4 * 650); }
      showIf(h.consequence, c === 'mail-b' && st >= 4);
      showIf(h.dup, c === 'mail-a' && st >= 4);
    },
    print: [
      { title: 'Sözleşme ve ona uyan mevcut gerçekleştirim', condition: 'mail-a', state: 4, note: `${IC.interface}. ${ROWS4.map((r) => `${trx(r.label)} (${ROW_FORMAL[r.id]}): ${trx(r.promise)}`).join('; ')}. ${trx(IMPL_KEYS['mail-a'])} ile başarısız bir gönderim: Mail A ${trx(FD['Mail A (current)'].notifier)}; işleyici ${trx(FD['Mail A (current)'].handler)}; ekranda şu yazar: “${trx(FD['Mail A (current)'].screen)}”` },
      { title: 'Yerine geçen parça rezervasyon akışına istisna fırlatıyor', condition: 'mail-b', state: 4, note: `${trx(IMPL_KEYS['mail-b'])}. ${ROWS4.map((r) => `${trx(r.label)}: ${verdictText('Mail B (replacement)', r.id)}`).join('; ')}. Başarısız bir gönderim: rezervasyon ${trx(FD['Mail B (replacement)'].stored)} olarak saklanır, Mail B ${trx(FD['Mail B (replacement)'].notifier)}, işleyici ${trx(FD['Mail B (replacement)'].handler)}; ekranda şu yazar: “${trx(FD['Mail B (replacement)'].screen)}” ${trx(FD['Mail B (replacement)'].consequence)}. Bu, ${IC.rule} kuralını bozar.` },
      { title: 'Yalnızca hata davranışı değişiyor: hata bildiriliyor', condition: 'mail-b-reported', state: 3, principle: true, note: `${trx(IMPL_KEYS['mail-b-reported'])}. ${ROWS4.map((r) => `${trx(r.label)}: ${verdictText('Mail B, failures reported', r.id)}`).join('; ')}. Rezervasyon onaylı kalır ve e-posta bekler.` },
    ],
  };

  // =====================================================================
  // PAGE · what a returned result promises (after scene 4)
  // =====================================================================
  const KIND_STYLE = { Confirmed: 'ok', Rejected: 'warn', Unavailable: 'bad' };
  const results = {
    kind: 'page', id: 'results', role: 'page',
    heading: 'Tek bir rezervasyon isteği, üç tür yanıt',
    lead: 'Rezervasyon arayüzü üç sonuçtan birini döndürür. Her biri çağırana farklı bir şey söyler; biçimi doğru bir değer ise dört ayrı sorudan yalnızca birini yanıtlar.',
    printRole: 'Sonuçlar ve ayrı iddialar',
    build(body, api) {
      body.setAttribute('data-state', '0');
      const sig = codeCard(api, RP.signature, { cue: 'signature', label: 'Rezervasyon arayüzü', cls: 'w5-code--nogutter' });
      sig.style.fontSize = '23px';
      const kinds = el('div', { style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px' }, RP.kinds.map((k) => api.cue(el('div', { class: `card w5-kind w5-kind--${KIND_STYLE[k.kind]}` }, [
        chip(`${k.kind} · ${trx(k.kind)}`, KIND_STYLE[k.kind], { style: 'font-size:19px;align-self:flex-start' }),
        el('p', { style: 'font-size:18px;line-height:1.3' }, upper1(trx(k.means))),
        el('p', { class: 'muted', style: 'font-size:16px;line-height:1.25' }, `taşıdığı bilgi: ${trx(k.carries)}`),
      ]), `kind-${k.kind.toLowerCase()}`)));
      const exRows = RP.examples.map((x) => {
        const res = el('div', { class: 'w5-exres rv rv--rise' }, [chip(trx(x.result), KIND_STYLE[x.result], { style: 'font-size:17px' }), el('span', {}, trx(x.why))]);
        const btn = api.cue(el('button', { type: 'button', class: 'ctl-btn w5-ask' }, 'Yanıtla'), `example-${x.id}`);
        const row = api.cue(el('div', { class: 'w5-exrow' }, [el('b', { class: 'w5-exreq' }, trx(x.request)), btn, res]), `request-${x.id}`);
        row.btn = btn; row.res = res;
        return row;
      });
      const exCard = api.cue(el('div', { class: 'card', style: 'padding:10px 16px;display:flex;flex-direction:column;gap:4px' }, [cardTitle('Dört istek', 'margin-bottom:2px;font-size:17px'), ...exRows]), 'requests');
      const claimCards = RP.claims.map((c, i) => {
        const more = el('div', { class: 'w5-claim-more rv rv--rise' }, [el('p', {}, [el('b', {}, 'Kanıt: '), trx(c.evidence)]), el('p', { class: 'muted' }, trx(c.example))]);
        const b = api.cue(el('button', { type: 'button', class: 'w5-claim', 'aria-pressed': 'false' }, [
          el('span', { class: 'w5-claim-n' }, String(i + 1)), el('span', { class: 'w5-claim-t' }, `${trx(c.claim)}?`), more,
        ]), `claim-${c.id}`);
        b.more = more;
        return b;
      });
      const claims = el('div', { style: 'display:flex;flex-direction:column;gap:8px;min-width:0' }, [cardTitle('Dört ayrı soru', 'margin-bottom:0;font-size:17px'), ...claimCards]);   // ends above the presenter corner (y < 696)
      const wrapUp = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', style: 'font-size:19px;line-height:1.32;padding:10px 16px' }, [el('b', {}, 'Biçim yalnızca bir iddiadır. '), 'Alan kuralları, yetki ve yarışan istekler, dönen değer doğru görünse bile ayrı ayrı kontrol edilmelidir.']), 'wrap-up');
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [sig, kinds, exCard, wrapUp]);
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:1130px minmax(0,1fr);gap:26px;align-items:start;height:100%' }, [left, claims]));
      const apply = () => {
        const st = Number(body.getAttribute('data-state'));
        exRows.forEach((r, i) => { showIf(r.res, st >= i + 1); r.btn.setAttribute('aria-disabled', st >= i + 1 ? 'true' : 'false'); focusIf(r, st === i + 1); });
        claimCards.forEach((b, j) => { const n = RP.examples.length + j + 1; showIf(b.more, st >= n); b.setAttribute('aria-pressed', st === n ? 'true' : 'false'); });
        showIf(wrapUp, st >= RP.examples.length + RP.claims.length);
      };
      exRows.forEach((r, i) => r.btn.addEventListener('click', () => { if (Number(body.getAttribute('data-state')) === i) { body.setAttribute('data-state', String(i + 1)); apply(); } }));
      claimCards.forEach((b, j) => b.addEventListener('click', () => { const n = RP.examples.length + j; if (Number(body.getAttribute('data-state')) === n) { body.setAttribute('data-state', String(n + 1)); apply(); } }));
      body.reset = () => { body.setAttribute('data-state', '0'); apply(); };
      apply();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Rezervasyon arayüzü'), el('pre', { class: 'code', style: 'font-size:12px' }, RP.signature),
          el('ul', {}, RP.kinds.map((k) => el('li', {}, `${k.kind} (${trx(k.kind)}): ${trx(k.means)}; taşıdığı bilgi: ${trx(k.carries)}.`))),
          el('h3', {}, 'Dört istek'),
          el('ul', {}, RP.examples.map((x) => el('li', {}, `${trx(x.request)} → ${trx(x.result)}: ${trx(x.why)}.`))),
        ]),
        el('div', {}, [
          el('h3', {}, 'Dört ayrı soru'),
          el('ol', {}, RP.claims.map((c) => el('li', {}, `${trx(c.claim)}? Kanıt: ${trx(c.evidence)}. Örnek: ${trx(c.example)}.`))),
          el('p', {}, 'Biçimi doğru bir değer yalnızca ilk soruyu yanıtlar. Alan kuralları, yetki ve eş zamanlılık ayrı ayrı kontrol edilmelidir.'),
        ]),
      ]));
    },
  };

  // =====================================================================
  // SCENE 5 · dependency-direction (Bridge)
  // =====================================================================
  const DIRECT = DD.direct, IFACE = DD.interface, SCH = DD.storage_change;
  const dependencyDirection = {
    id: 'dependency-direction', role: 'bridge',
    heading: 'Rezervasyon kuralı, veritabanının satırları nasıl sakladığını bilmeli mi?',
    lead: 'Çakışma kuralının bir odanın rezerve edilmiş aralıklarına ihtiyacı var. Aynı kodun iki görünümü: kaynak kodda kim kime bağımlı, çalışma zamanında kim kimi çağırıyor.',
    principle: 'Bir sorumluluğun ihtiyaç duyduğu davranışa bağımlı olun; başka nedenlerle değişen ayrıntıları yalıtın.',
    principleShort: 'Verinin nasıl saklandığına değil, neye ihtiyacınız olduğuna bağımlı olun.',
    conditions: [
      { id: 'direct', baseline: true, label: `Başlangıç: ${trx(DIRECT.label)}`, short: 'Doğrudan',
        states: [
          { prompt: { question: 'Rezervasyon kuralı, veritabanı istemcisinin satır biçimine bağımlı olmalı mı?', options: ['Evet: kuralın veriye ihtiyacı var', 'Çalıştığı sürece fark etmez', 'Hayır: satırlara değil, aralıklara ihtiyacı var'] }, caption: 'Politika, veritabanı istemcisini çağırır ve onun satırlarını okur.' },
          { caption: `Kuralın artık neleri bildiğine bakın: **${andTr(DIRECT.knows)}**.` },
          { caption: 'Ayrı çizilen çalışma zamanı görünümü: Politika istemciyi, istemci veritabanını çağırır. Burada iki görünüm de aynı yönü gösterir.' },
          { caption: `Şimdi istenen: ${trx(SCH.change)}. Hiçbir rezervasyon kuralı değişmediği hâlde **Politika değişmek zorunda**.` },
        ] },
      { id: 'interface', label: `Değişiklik: ${trx(IFACE.label)}, ${IFACE.name}`, short: 'Arayüz',
        states: [
          { caption: `Politika **${IFACE.name}** arayüzüne bağımlı: içinde aralıklar var, satırlarla ilgili hiçbir şey yok. **${trx(IFACE.adapter)}** da bu arayüze bağımlı.` },
          { caption: 'Çalışma zamanında çağrı yine aşağı akar: Politika, uyarlayıcı, istemci, veritabanı. Kaynak kodda ise uyarlayıcı **yukarıyı**, arayüzü gösterir.' },
          { caption: `Satır biçimi artık yalnızca ${trx(IFACE.adapter)} içinde: **kapsülleme**. Bir arayüzü başka bir arayüze dönüştüren parçaya **uyarlayıcı (Adapter)** denir.` },
          { caption: 'Her parça yalnızca kendi sorumluluğunun gerektirdiğini bilir.', principle: true },
        ] },
      { id: 'new-database', label: `Değişiklik: arayüz yerindeyken ${trx(SCH.change)}`, short: 'Yeni veritabanı',
        states: [
          { prompt: { question: 'Rezervasyonlar farklı bir veritabanı ürününe taşınıyor. Arayüz yerindeyken bunu hangi kod bilmek zorunda?', options: ['Politika ve uyarlayıcı', 'Yalnızca yeni bir uyarlayıcı', 'Rezervasyon yapan her bileşen'] }, caption: 'Aynı arayüz, aynı Politika. Yalnızca alttaki depolama değişiyor.' },
          { caption: `${trx(IFACE.adapter)} yerine bir **${lowerTr(commaTr(SCH.interface.edit))}** geçer. Değişmeyen: ${andTr(SCH.interface.unchanged)}.` },
          { caption: `Hâlâ doğrulanması gereken: ${SCH.still_verify.map((v) => trx(v).split(':')[0]).join('; ve ')}.` },
          { caption: 'Bir ayrıntıyı yalıtmak değişikliğin yerini değiştirir; kontrolleri ortadan kaldırmaz.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const node = (svg, b, label, kind, cue, cls) => {
        const n = window.VC.node({ x: b[0], y: b[1], w: b[2], h: b[3], label, kind: kind || 'box', kindLabel: kind === 'ext' ? 'arayüz' : null, cls: `dm w5-node ${cls || ''}` });
        svg.appendChild(n); api.cue(n, cue); return n;
      };
      const lbl = (svg, x, y, str, anchor, kind) => { const t = text(x, y, str, { class: `w5-elabel${kind ? ` w5-elabel--${kind}` : ''}`, 'text-anchor': anchor || 'middle' }); svg.appendChild(t); return t; };
      // source view: who depends on whom (solid arrows)
      const W = 620, H = 300;
      const src = window.VC.svg(W, H, { label: 'Kaynak kod görünümü: hangi kod hangisine bağımlı', uid: (x) => api.uid(`src-${x}`), class: 'w5-dir' });
      const SP = { policy: [14, 118, 170, 64], iface: [226, 14, 198, 76], adapter: [226, 212, 198, 72], client: [446, 118, 168, 64] };
      const E = s('g', {}); E.uid = src.uid; src.appendChild(E);
      h.srcEdge = {
        direct: arrow(E, { from: { x: 184, y: 150 }, to: { x: 446, y: 150 }, kind: 'warn' }),
        toIface: arrow(E, { from: { x: 150, y: 118 }, to: { x: 226, y: 62 }, kind: 'accent' }),
        implements: arrow(E, { from: { x: 325, y: 212 }, to: { x: 325, y: 90 }, kind: 'violet' }),
        adapterClient: arrow(E, { from: { x: 424, y: 248 }, to: { x: 520, y: 182 }, kind: 'default' }),
      };
      h.srcLabel = {
        direct: lbl(src, 315, 138, 'bağımlı', 'middle', 'warn'),
        toIface: lbl(src, 140, 84, 'bağımlı', 'end', 'accent'),
        implements: lbl(src, 336, 156, 'gerçekleştirir', 'start', 'violet'),
        adapterClient: lbl(src, 488, 246, 'bağımlı', 'start'),
      };
      h.src = {
        policy: node(src, SP.policy, trx('Policy'), 'box', 'src-policy'),
        iface: node(src, SP.iface, IFACE.name, 'ext', 'src-interface'),
        adapter: node(src, SP.adapter, trx(IFACE.adapter), 'box', 'src-adapter'),
        client: node(src, SP.client, ['Veritabanı', 'istemcisi'], 'box', 'src-client'),
      };
      h.src.newAdapter = node(src, SP.adapter, trx(SCH.new_adapter).split(' ').reduce((acc, w) => { const last = acc[acc.length - 1]; if (last && (`${last} ${w}`).length <= 15) acc[acc.length - 1] = `${last} ${w}`; else acc.push(w); return acc; }, []), 'box', 'src-new-adapter');
      const tag = (svg, x, y, label, kind) => { const b = window.VC.badge({ x, y, label, kind }); svg.appendChild(b); return b; };
      h.tags = { policyEdit: tag(src, 99, 212, 'düzenlenmeli', 'warn'), policyOk: tag(src, 99, 212, 'değişmedi', 'ok'), ifaceOk: tag(src, 538, 36, 'değişmedi', 'ok') };
      api.cue(src, 'source-view');
      // runtime view: who calls whom (dashed arrows)
      const RW = 620, RH = 190;
      const run = window.VC.svg(RW, RH, { label: 'Çalışma zamanı görünümü: hangi kod hangisini çağırıyor', uid: (x) => api.uid(`run-${x}`), class: 'w5-dir w5-dir--small' });
      const RP5 = { policy: [4, 74, 100, 58], adapter: [148, 70, 144, 66], client: [334, 70, 130, 66], db: [510, 56, 106, 94] };
      const RE = s('g', {}); RE.uid = run.uid; run.appendChild(RE);
      const mid = (b) => b[1] + b[3] / 2;
      h.runEdge = {
        policyClient: arrow(RE, { from: { x: 104, y: mid(RP5.policy) }, to: { x: 334, y: mid(RP5.client) }, kind: 'accent', dashed: true }),
        policyAdapter: arrow(RE, { from: { x: 104, y: mid(RP5.policy) }, to: { x: 148, y: mid(RP5.adapter) }, kind: 'accent', dashed: true }),
        adapterClient: arrow(RE, { from: { x: 292, y: mid(RP5.adapter) }, to: { x: 334, y: mid(RP5.client) }, kind: 'accent', dashed: true }),
        clientDb: arrow(RE, { from: { x: 464, y: mid(RP5.client) }, to: { x: 510, y: mid(RP5.db) }, kind: 'accent', dashed: true }),
      };
      h.runLabel = {
        policyClient: lbl(run, 219, 56, 'çağırır', 'middle', 'accent'),
        policyAdapter: lbl(run, 126, 56, 'çağırır', 'middle', 'accent'),
        adapterClient: lbl(run, 313, 56, 'çağırır', 'middle', 'accent'),
        clientDb: lbl(run, 487, 44, 'çağırır', 'middle', 'accent'),
      };
      h.run = {
        policy: node(run, RP5.policy, trx('Policy'), 'box', 'run-policy'),
        adapter: node(run, RP5.adapter, trx(IFACE.adapter).split(' '), 'box', 'run-adapter'),
        newAdapter: node(run, RP5.adapter, ['Yeni veritabanı', 'uyarlayıcısı'], 'box', 'run-new-adapter'),
        client: node(run, RP5.client, ['Veritabanı', 'istemcisi'], 'box', 'run-client'),
        db: node(run, RP5.db, 'Veritabanı', 'store', 'run-database'),
      };
      api.cue(run, 'runtime-view');
      const view = (title, sub, svg, cue) => api.cue(el('div', { class: 'card w5-view', style: 'padding:8px 12px 4px;display:flex;flex-direction:column;gap:2px' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:baseline' }, [el('span', { class: 'card-title', style: 'margin:0;font-size:16px' }, title), el('span', { class: 'muted', style: 'font-size:15px' }, sub)]), svg,
      ]), cue);
      src.style.height = `${H}px`; run.style.height = `${RH}px`;
      h.srcCard = view('Kaynak kod: kim kime bağımlı', 'düz oklar', src, 'source-card');
      h.runCard = view('Çalışma zamanı: kim kimi çağırıyor', 'kesikli oklar', run, 'runtime-card');
      h.runCard.classList.add('rv', 'rv--rise');
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [h.srcCard, h.runCard]);
      // right: the code Policy runs, what it knows, what to verify
      const titled = (title, card, cue, cond, extra) => api.cue(el('div', Object.assign({ class: `w5-codebox${extra ? ` ${extra}` : ''}` }, cond ? { 'data-cond': cond } : {}), [el('div', { class: 'w5-codebox-t' }, title), card]), cue);
      h.codeDirect = codeCard(api, DIRECT.code, { lineCues: 'direct-line', label: 'Satırları doğrudan okuyan Politika' });
      h.codeIface = codeCard(api, trx(IFACE.code), { lineCues: 'interface-line', label: 'Kendi arayüzüne bağımlı Politika' });
      h.codeAdapter = codeCard(api, IFACE.adapter_code, { lineCues: 'adapter-line', label: 'Uyarlayıcı' });
      [h.codeDirect, h.codeIface, h.codeAdapter].forEach((c) => { c.style.fontSize = '14.5px'; });
      h.boxDirect = titled('Politika · çakışma kuralı', h.codeDirect, 'code-direct', 'direct');
      h.boxIface = titled('Politika · çakışma kuralı', h.codeIface, 'code-interface', 'interface,new-database');
      h.boxAdapter = titled(`${trx(IFACE.adapter)} · depolama tarafı`, h.codeAdapter, 'code-adapter', 'interface', 'rv rv--rise');
      h.knows = api.cue(el('div', { class: 'card rv rv--rise', 'data-cond': 'direct', style: 'padding:8px 14px' }, [cardTitle('Kuralın artık bildikleri', 'margin-bottom:2px;font-size:15px'), el('ul', { style: 'font-size:18px;line-height:1.3' }, DIRECT.knows.map((k) => el('li', {}, trx(k))))]), 'knows');
      h.verify = api.cue(el('div', { class: 'card rv rv--rise', 'data-cond': 'new-database', style: 'padding:8px 14px;border-color:var(--accent)' }, [cardTitle('Hâlâ doğrulanması gereken', 'margin-bottom:2px;font-size:15px;color:var(--accent-strong)'), el('ul', { style: 'font-size:18px;line-height:1.3' }, SCH.still_verify.map((k) => el('li', {}, upper1(trx(k)))))]), 'verify');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, [h.boxDirect, h.boxIface, h.boxAdapter, h.knows, h.verify]);
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:620px minmax(0,1fr);gap:20px' }, [left, right]));
      return h;
    },
    render(h, view) {
      const st = view.state, c = view.conditionId;
      const direct = c === 'direct', iface = c === 'interface', nd = c === 'new-database';
      const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
      vis(h.srcEdge.direct, direct); vis(h.srcLabel.direct, direct);
      ['toIface', 'implements', 'adapterClient'].forEach((k) => { vis(h.srcEdge[k], !direct); vis(h.srcLabel[k], !direct); });
      vis(h.src.iface, !direct); vis(h.src.adapter, iface); vis(h.src.newAdapter, nd);
      vis(h.runEdge.policyClient, direct); vis(h.runLabel.policyClient, direct);
      ['policyAdapter', 'adapterClient'].forEach((k) => { vis(h.runEdge[k], !direct); vis(h.runLabel[k], !direct); });
      vis(h.run.adapter, iface); vis(h.run.newAdapter, nd);
      showIf(h.runCard, direct ? st >= 2 : iface ? st >= 1 : true);
      h.src.policy.classList.toggle('state-edit', direct && st >= 3);
      h.src.newAdapter.classList.toggle('state-edit', nd && st >= 1);
      h.run.newAdapter.classList.toggle('state-edit', nd && st >= 1);
      [h.src.policy, h.src.iface].forEach((n) => n.classList.toggle('state-unaffected', nd && st >= 1));
      vis(h.tags.policyEdit, direct && st >= 3); vis(h.tags.policyOk, nd && st >= 1); vis(h.tags.ifaceOk, nd && st >= 1);
      h.srcEdge.implements.classList.toggle('w5-edge--emph', iface && st >= 1);
      h.codeDirect.focusLines(direct && st === 1 ? [2, 3, 5] : direct && st >= 3 ? [2, 3] : []);
      h.codeIface.focusLines(iface && st === 0 ? [1, 2] : iface && st >= 2 ? [6, 7] : []);
      showIf(h.boxAdapter, iface && st >= 2);
      h.codeAdapter.focusLines(iface && st >= 2 ? [3, 4, 5, 6] : []);
      showIf(h.knows, direct && st >= 1);
      showIf(h.verify, nd && st >= 2);
    },
    print: [
      { title: 'Politika veritabanı satırlarını okuyor: iki görünüm de aynı yönü gösteriyor, depolama değişince kural da düzenleniyor', condition: 'direct', state: 3, note: `Kaynak kod görünümü: Politika, veritabanı istemcisine bağımlı. Çalışma zamanı görünümü: Politika istemciyi, istemci de veritabanını çağırır. Kuralın kodunun bildikleri: ${andTr(DIRECT.knows)}. Veritabanı ürünü değişince düzenlenmesi gereken: ${commaTr(SCH.direct.edit)}, çünkü ${trx(SCH.direct.why)}. Hiçbir rezervasyon kuralı değişmediği hâlde kural düzenlenir.` },
      { title: `Politika ${IFACE.name} arayüzüne bağımlı: kaynak kod ve çalışma zamanı okları farklı`, condition: 'interface', state: 3, principle: true, note: `Kaynak kod görünümü (düz oklar): Politika ${IFACE.name} arayüzüne bağımlı; ${trx(IFACE.adapter)} hem ${IFACE.name} arayüzüne hem de veritabanı istemcisine bağımlı. Çalışma zamanı görünümü (kesikli oklar): Politika uyarlayıcıyı, uyarlayıcı istemciyi, istemci de veritabanını çağırır. Satır biçimi yalnızca uyarlayıcıdadır.` },
      { title: 'Farklı bir veritabanı ürünü: yeni bir uyarlayıcı, aynı Politika', condition: 'new-database', state: 3, note: `${upper1(trx(SCH.change))}. Düzenleme: ${commaTr(SCH.interface.edit)}. Değişmeyen: ${andTr(SCH.interface.unchanged)}. Hâlâ doğrulanması gereken: ${SCH.still_verify.map(trx).join('; ')}.` },
    ],
  };

  // =====================================================================
  // SCENE 6 · refactoring-under-checks (Anchor)
  // =====================================================================
  const SN = RC.snippets;
  const byName = (prefix) => { const x = SN.find((sn) => sn.name.startsWith(prefix)); if (!x) throw new Error(`no refactoring snippet “${prefix}”`); return x; };
  const S_BEFORE = byName('before: duplicated'), S_COPY = byName("before: the reminder's"), S1 = byName('step 1'), S2 = byName('step 2'), S3 = byName('step 3');
  const MIN = RC.cases;
  const outOf = (sn) => sn.cases.map((c) => c.expected);
  // the promise is R-02 (case.duration_minutes); every snippet's recorded answers are checked against the fixture minutes here
  const PROMISE = MIN.map((m) => m >= DUR.min && m <= DUR.max);
  [S_BEFORE, S_COPY].forEach((sn) => { if (sn.cases.map((c) => c.args[1] - c.args[0]).join() !== MIN.join()) throw new Error(`${sn.name}: cases differ from the six minutes`); });
  [S1, S2, S3].forEach((sn) => { if (sn.cases.map((c) => c.args[0]).join() !== MIN.join()) throw new Error(`${sn.name}: cases differ from the six minutes`); });
  if (outOf(S_BEFORE).join() !== PROMISE.join() || outOf(S_COPY).join() !== PROMISE.join()) throw new Error('the code before refactoring disagrees with R-02');
  const V_BEFORE = `${S_BEFORE.code}\n${S_COPY.code}`;
  const callers = RC.callers_after_step_1.split('\n\n');
  const V_STEP1 = `${S1.code}\n${callers[0]}\n\n${S_COPY.code}`;
  const V_STEP1B = `${S1.code}\n${RC.callers_after_step_1}`;
  const V_STEP2 = `${S2.code}\n${RC.callers_after_step_1}`;
  const V_STEP3 = `${S3.code}\n${RC.callers_after_step_1}`;
  const REG = RC.regression_example;
  const refactoringUnderChecks = {
    id: 'refactoring-under-checks', role: 'anchor',
    heading: 'Vaadi sessizce değiştirmeden yapıyı değiştirin',
    lead: `Süre kontrolünün iki kopyası ve yanıtları R-02'nin vaadi olan altı örnek: ${DUR.min}–${DUR.max} dakika, iki sınır da dâhil. Her küçük adımdan sonra aynı altı örneği yeniden çalıştırın.`,
    principle: 'Yeniden düzenleme, amaçlanan gözlemlenebilir davranışı korumalıdır; küçük adımlar ve ilgili kontroller sapmaların yerini bulmayı kolaylaştırır.',
    principleShort: 'Yapıyı küçük adımlarla değiştirin; yanıtları koruyun.',
    conditions: [
      { id: 'small-steps', baseline: true, label: 'Başlangıç: küçük adımlarla tek bir politika fonksiyonu çıkarmak', short: 'Küçük adımlar',
        states: [
          { prompt: { question: 'Süre kontrolünü tek bir politika fonksiyonuna taşıyoruz. Altı yanıttan herhangi biri değişmeli mi?', options: ['Hayır: yanıtlar vaadin kendisidir', 'Evet: daha temiz kod daha iyi yanıt verir', 'Yalnızca iki sınır değerin yanıtı'] }, caption: 'Önce: Rezervasyon İşleyicisi ve Hatırlatıcı birer kopya taşıyor.' },
          { caption: 'Altı örneği kodun şimdiki hâlinde çalıştırın: her yanıt vaatle eşleşiyor.' },
          { caption: `1. adım: **duration_ok(minutes)** fonksiyonunu çıkarın ve can_book onu çağırsın. Yeniden çalıştırın: aynı altı yanıt.` },
          { caption: '1. adım tamam: Hatırlatıcı da onu çağırıyor ve `2 * 60` yazılmış kopya artık yok. Yeniden çalıştırın: aynı altı yanıt.' },
          { caption: 'Yapı değişti, gözlemlenebilir yanıtlar değişmedi. Buna **yeniden düzenleme (refactoring)** denir.', principle: true },
        ] },
      { id: 'slip', label: `Değişiklik: bir adımda sınır minutes < ${DUR.max} olarak yeniden yazılıyor`, short: 'Küçük bir hata',
        states: [
          { prompt: { question: `Bir adımda sınır minutes < ${DUR.max} olarak yeniden yazılıyor. Bunu hangi örnek yakalar?`, options: [String(MIN[0]), String(REG.minutes), 'Hiçbiri'] }, caption: '1. adımdan sonraki aynı kod. Küçük bir düzenleme geliyor.' },
          { caption: `2. adım: **<=** işareti **<** oldu. Masum bir toparlama gibi görünüyor.` },
          { caption: `Yeniden çalıştırın: **${REG.minutes} dakika** için yanıt artık ${yesNo(REG.after_step_2)}, oysa vaat ${yesNo(REG.before)} diyor. Hatayı sınır değer örneği yakalıyor.` },
          { caption: `3. adım **<=** işaretini geri getirir. Yeniden çalıştırın: altı yanıtın hepsi yine eşleşiyor.` },
          { caption: 'Hatayı sınır değer örneği yakaladı.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      h.codeWrap = el('div', { class: 'w5-refcode' });
      h.versionLabel = el('span', { class: 'chip chip--muted', style: 'font-size:16px' });
      const codePanel = api.cue(el('div', { class: 'card', style: 'padding:10px 14px;display:flex;flex-direction:column;gap:8px;min-width:0' }, [
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, [cardTitle('Kod', 'margin-bottom:0;font-size:16px'), h.versionLabel]), h.codeWrap,
      ]), 'code');
      h.ide = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', 'data-cond': 'small-steps', style: 'font-size:17px;line-height:1.3' }, [el('b', {}, 'Uygulamada: '), 'VS Code ve IntelliJ IDEA gibi editörler, fonksiyon çıkarma gibi küçük yeniden düzenlemeleri sizin için yapar; altı örnek yine her birinden sonra çalıştırılır.']), 'in-practice');
      h.log = el('div', { class: 'w5-steplog' });
      h.logCard = api.cue(el('div', { class: 'card rv rv--rise', style: 'padding:10px 14px;display:flex;flex-direction:column;gap:6px' }, [cardTitle('Adım günlüğü', 'margin-bottom:0;font-size:15px'), h.log]), 'step-log');
      // the check table: minutes, the promise, the answer of the code on screen
      h.tr = MIN.map((m, i) => {
        const got = el('td', { class: 'num w5-got' });
        const tr = api.cue(el('tr', {}, [el('th', { scope: 'row', class: 'num' }, String(m)), el('td', {}, yesNo(PROMISE[i])), got]), `case-${m}`);
        tr.got = got; return tr;
      });
      const tbl = el('table', { class: 'data-table w5-cases' }, [
        el('caption', { class: 'visually-hidden' }, 'Altı süre örneği: vaat ve ekrandaki kodun yanıtı'),
        el('thead', {}, el('tr', {}, [el('th', { scope: 'col' }, 'Dakika'), el('th', { scope: 'col' }, 'R-02 vaadi'), el('th', { scope: 'col' }, 'Kodun yanıtı')])),
        el('tbody', {}, h.tr),
      ]);
      h.verdict = api.cue(el('div', { class: 'status status--wait w5-replay' }), 'replay-result');
      const checks = api.cue(el('div', { class: 'card', style: 'padding:10px 14px;display:flex;flex-direction:column;gap:8px' }, [cardTitle('Altı örnek · her adımdan sonra yeniden', 'margin-bottom:0;font-size:16px'), tbl, h.verdict]), 'checks');
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:740px minmax(0,1fr);gap:20px' }, [
        el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [codePanel, h.logCard, h.ide]), checks,
      ]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, base = view.conditionId === 'small-steps';
      let code, prev, label, answers = null;
      if (base) {
        code = [V_BEFORE, V_BEFORE, V_STEP1, V_STEP1B, V_STEP1B][st]; prev = [null, null, V_BEFORE, V_STEP1, null][st];
        label = ['önceki hâli', 'önceki hâli', '1. adımdan sonra', '1. adımdan sonra', '1. adımdan sonra'][st];
        answers = st >= 1 ? (st >= 2 ? outOf(S1) : outOf(S_BEFORE)) : null;
      } else {
        code = [V_STEP1B, V_STEP2, V_STEP2, V_STEP3, V_STEP3][st]; prev = [null, V_STEP1B, V_STEP1B, V_STEP2, null][st];
        label = ['1. adımdan sonra', '2. adım', '2. adım', '3. adım', '3. adım'][st];
        answers = st === 2 ? outOf(S2) : st >= 3 ? outOf(S3) : null;
      }
      const card = codeCard(api, code, { label: 'Süre kontrolü, sözde kod', lineCues: 'code-line' });
      card.style.fontSize = '20px';
      if (prev) {
        const old = new Set(prev.replace(/\n$/, '').split('\n'));
        card.rows.forEach((r) => { const ln = r.textContent.replace(/^\d+/, ''); if (ln.trim() && !old.has(ln)) r.classList.add(!base && (st === 1 || st === 2) ? 'is-slip' : 'is-new'); });
      }
      // the step log: every small step with the result of its replay
      const six = (ans) => `${ans.filter((x, i) => x === PROMISE[i]).length} / ${MIN.length} eşleşiyor`;   // starts with the number of matches: the row below turns red when it is not all of them
      const logRows = base
        ? [['önce', 'kontrolün iki kopyası', st >= 1 ? six(outOf(S_BEFORE)) : null], ['1. adım', 'duration_ok çıkarılır', st >= 2 ? six(outOf(S1)) : null], ['1. adım', 'Hatırlatıcı da onu çağırır', st >= 3 ? six(outOf(S1)) : null]].slice(0, Math.max(1, Math.min(3, st)))
        : [['1. adım', 'iki çağıran da duration_ok kullanır', six(outOf(S1))], ['2. adım', '<= yerine < yazılır', st >= 2 ? six(outOf(S2)) : null], ['3. adım', '<= geri gelir', st >= 3 ? six(outOf(S3)) : null]].slice(0, st >= 3 ? 3 : st >= 1 ? 2 : 1);
      h.log.replaceChildren(...logRows.map(([k, what, res]) => el('div', { class: `w5-logrow${res && !res.startsWith(String(MIN.length)) ? ' is-bad' : ''}` }, [el('span', { class: 'w5-logk' }, k), el('span', {}, what), el('span', { class: 'w5-logres' }, res || 'henüz çalıştırılmadı')])));
      showIf(h.logCard, base ? st >= 1 : true);
      h.codeWrap.replaceChildren(card);
      h.versionLabel.textContent = label;
      const animateRows = (base && st >= 1 && st <= 3) || (!base && (st === 2 || st === 3));
      h.tr.forEach((tr, i) => {
        const a = answers ? answers[i] : null;
        const ok = a == null ? null : a === PROMISE[i];
        const fill = () => {
          tr.got.replaceChildren(...(a == null ? [] : [mark(ok), el('span', {}, yesNo(a))]));
          tr.classList.toggle('is-bad', ok === false);
          tr.classList.toggle('is-ok', ok === true);
        };
        tr.got.replaceChildren(); tr.classList.remove('is-bad', 'is-ok');
        if (a != null && api.motion && animateRows) api.timeout(fill, 150 + i * 190); else fill();
      });
      const allOk = answers && answers.every((x, i) => x === PROMISE[i]);
      const show = () => {
        h.verdict.className = `status w5-replay status--${answers ? (allOk ? 'ok' : 'bad') : 'wait'}`;
        h.verdict.replaceChildren(el('span', { class: 'ico', 'aria-hidden': 'true' }, answers ? (allOk ? '✓' : '✕') : '…'),
          el('span', {}, answers ? (allOk ? 'Altı yanıtın hepsi vaatle eşleşiyor.' : `${MIN.filter((m, i) => answers[i] !== PROMISE[i]).join(', ')} dakika: yanıt değişti.`) : 'Henüz çalıştırılmadı.'));
      };
      if (answers && api.motion && animateRows) { h.verdict.className = 'status status--wait w5-replay'; h.verdict.replaceChildren(el('span', { class: 'ico' }, '…'), el('span', {}, 'Yeniden çalıştırılıyor…')); api.timeout(show, 150 + MIN.length * 190 + 120); } else show();
      showIf(h.ide, base && st >= 4);
    },
    print: [
      { title: '1. adımdan önce ve sonra: aynı altı yanıt', condition: 'small-steps', state: 4, principle: true, note: `Önce: can_book ve worth_reminding kontrolün birer kopyasını taşır (ikincisinde sınır 2 * 60 yazılmıştır). 1. adım duration_ok(minutes) fonksiyonunu çıkarır ve ikisi de onu çağırır. Altı örneğin (${MIN.join(', ')}) yanıtları önce de sonra da sırasıyla şöyledir: ${PROMISE.map(yesNo).join(', ')}. Bu, R-02'nin vaadidir.` },
      { title: `Küçük hata: ${REG.minutes} dakikanın yanıtı değişiyor, 3. adım onu geri getiriyor`, condition: 'slip', state: 2, note: `2. adımda sınır minutes < ${DUR.max} olarak yeniden yazılır. Örnekler yeniden çalıştırılınca ${REG.minutes} dakika için yanıt ${yesNo(REG.after_step_2)} olur, oysa vaat ${yesNo(REG.before)} der; 3. adım <= işaretini geri getirir ve altısı da yine eşleşir (${REG.minutes} için ${yesNo(REG.after_step_3)}).` },
    ],
  };

  // =====================================================================
  // SCENE 7 · abstraction-cost (Bridge)
  // =====================================================================
  const STRUCT = AC.structures, CRIT = AC.criteria, TWO = AC.two_rules, MANY = AC.many_policies, BRB = AC.build_reuse_buy;
  const BRB_OPTS = AC.curriculum_refinement.options, BRB_ROWS = AC.curriculum_refinement.compare;
  if (BRB_OPTS.some((o) => !BRB.judgments[o])) throw new Error('w05/abstraction-cost: a build/reuse/buy option has no judgments');
  const abstractionCost = {
    id: 'abstraction-cost', role: 'bridge',
    heading: 'Esnek bir tasarım yine de ölçüsü yanlış bir tasarım olabilir',
    lead: 'Rezervasyon kurallarını tutmanın üç yolu; ölçütler kurulum, anlama, genişletme ve hata ayıklama. Ardından aynı soru, geliştirebileceğiniz, yeniden kullanabileceğiniz ya da satın alabileceğiniz bir yetenek için.',
    principle: 'Soyutlama, getirdiği karmaşıklığı gerçek sorumlulukları ya da olası değişiklikleri basitleştirerek hak etmelidir.',
    principleShort: 'Yapıyı yalnızca karşılığını verdiğinde ekleyin.',
    conditions: [
      { id: 'two-rules', baseline: true, label: `Başlangıç: ${trx(TWO.condition)}`, short: 'İki kural',
        states: [
          { prompt: { question: 'İki net rezervasyon kuralı ve küçük bir ekip. Hangi yapı en uygun?', options: STRUCT.map((x) => trx(x.name)) }, caption: 'Aynı iki kural için üç yapı. Uydurma sayılarla değil, sözcüklerle değerlendiriliyor.' },
          { caption: `**Kurulum**: ne kadar iş gerekir? ${STRUCT.map((x) => `${upper1(trx(x.name))}: ${trx(TWO.judgments[x.id].setup).split(':')[0]}`).join('; ')}.` },
          { caption: '**Anlama**: okuyan kişi kuralı nerede bulur?' },
          { caption: '**Genişletme**: bir kural değiştiğinde ne olur?' },
          { caption: '**Hata ayıklama**: bir yanıt yanlışsa ne kadar uzağa bakarsınız?' },
          { caption: `İki kural ve küçük bir ekip için: **${lowerTr(trx(STRUCT.find((x) => x.id === TWO.recommendation).name))}**.`, principle: true },
        ] },
      { id: 'many-policies', label: `Değişiklik: ${trx(MANY.condition)}`, short: 'Çok politika',
        states: [
          { prompt: { question: 'Artık birkaç politika birbirinden bağımsız değişiyor. Cevap değişir mi?', options: ['Değişebilir: önce kanıta bakın', 'Hayır: küçük fonksiyon yine kazanır', 'Evet: her zaman çatıyı kurun'] }, caption: `Bu karşılaştırma için varsayımsal politikalar: ${MANY.examples.map(trx).join('; ')}.` },
          { caption: 'Aynı üç yapı, bu kez birçok bağımsız politika için değerlendiriliyor.' },
          { caption: `Daha fazla yapıyı haklı çıkaran kanıt: ${MANY.evidence.map(trx).join('; ')}.` },
          { caption: `${upper1(trx(MANY.recommendation).split(':')[0])}.`, principle: true },
        ] },
      { id: 'build-reuse-buy', label: 'Değişiklik: e-posta yeteneği geliştirilebilir, yeniden kullanılabilir ya da satın alınabilir', short: 'Geliştir, kullan, al',
        states: [
          { prompt: { question: 'E-posta gönderimi için hangi seçim, Notifier sözleşmesini kontrol etme gereğini ortadan kaldırır?', options: ['Yönetilen bir hizmeti satın almak', 'Bakımı süren bir kütüphaneyi kullanmak', 'Hiçbiri'] }, caption: 'Aynı soru, bir düzey yukarıda: yeteneği kim geliştiriyor?' },
          { caption: '**Entegrasyon** ve **lisanslama**: nasıl takıldığı ve hangi koşullarla kullanıldığı.' },
          { caption: '**Destek** ve **veri taşınabilirliği**: sorunu kimin düzelttiği ve verilerinizin çıkarılıp çıkarılamadığı.' },
          { caption: '**Çıkış maliyeti**: vazgeçmek için neler gerektiği.' },
          { caption: 'Satın almak ya da yeniden kullanmak işi kimin yaptığını değiştirir, neyi kontrol etmeniz gerektiğini değil.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      /** A small picture of each structure or option for the column heads. */
      const MINI_TR = { copies: 'üç kopya', function: 'tek bir fonksiyon', framework: 'motor ve kuralları', build: 'kendi kodunuz', reuse: 'kütüphane', buy: 'hizmet' };   // accessible names of the pictures
      const mini = (kind) => {
        const g = window.VC.svg(230, 66, { label: MINI_TR[kind], uid: (x) => api.uid(`mini-${kind}-${x}`), class: 'w5-mini' });
        const R = (x, y, w, hh, cls) => g.appendChild(s('rect', { x, y, width: w, height: hh, rx: 7, ry: 7, class: cls || 'w5-mini-box' }));
        const T = (x, y, str, cls) => g.appendChild(text(x, y, str, { 'text-anchor': 'middle', class: cls || 'w5-mini-t' }));
        const L = (x1, y1, x2, y2) => g.appendChild(s('line', { x1, y1, x2, y2, class: 'w5-mini-l' }));
        if (kind === 'copies') { [8, 82, 156].forEach((x) => { R(x, 14, 66, 38, 'w5-mini-box w5-mini-box--violet'); T(x + 33, 39, '≤ 120'); }); }
        if (kind === 'function') { R(52, 4, 126, 28, 'w5-mini-box w5-mini-box--ok'); T(115, 23, 'duration_ok', 'w5-mini-t w5-mini-mono'); [10, 86, 162].forEach((x) => { R(x, 44, 58, 20); L(x + 29, 44, 115, 32); }); }
        if (kind === 'framework') { R(4, 8, 86, 50, 'w5-mini-box w5-mini-box--warn'); T(47, 38, 'motor'); [6, 26, 46].forEach((y, i) => { R(124, y, 100, 15); T(174, y + 12, `kural ${i + 1}`, 'w5-mini-t w5-mini-small'); }); L(90, 33, 124, 33); }
        if (kind === 'build') { R(76, 6, 78, 54, 'w5-mini-box w5-mini-box--ok'); T(115, 41, '</>', 'w5-mini-t w5-mini-mono'); }
        if (kind === 'reuse') { R(64, 10, 102, 50, 'w5-mini-box w5-mini-box--violet'); L(64, 26, 166, 26); T(115, 49, 'kütüphane'); }
        if (kind === 'buy') { g.appendChild(s('path', { d: 'M78,54 C58,54 58,30 78,30 C80,12 106,8 116,22 C128,8 158,16 152,34 C168,36 166,56 150,54 Z', class: 'w5-mini-box w5-mini-box--accent' })); T(115, 46, 'hizmet'); }
        return g;
      };
      const headCell = (name, kind, cue) => api.cue(el('th', { scope: 'col', class: 'w5-mhead' }, [mini(kind), el('span', {}, name)]), cue);
      // matrix A: the three structures
      h.headA = STRUCT.map((x) => headCell(trx(x.name), x.id, `structure-${x.id}`));
      h.rowsA = CRIT.map((k) => {
        const cells = STRUCT.map((x) => api.cue(el('td', { class: 'w5-mcell' }), `${k}-${x.id}`));
        const tr = api.cue(el('tr', { class: 'rv' }, [el('th', { scope: 'row', class: 'w5-mrow' }, upper1(trx(k))), ...cells]), `row-${k}`);
        tr.mcells = cells; return tr;
      });
      h.recCells = STRUCT.map((x) => api.cue(el('td', { class: 'w5-mcell w5-rec' }), `recommend-${x.id}`));
      h.recRow = el('tr', { class: 'rv' }, [el('th', { scope: 'row', class: 'w5-mrow' }, 'Uygun mu?'), ...h.recCells]);
      h.matrixA = api.cue(el('table', { class: 'data-table w5-matrix', 'data-cond': 'two-rules,many-policies' }, [
        el('caption', { class: 'visually-hidden' }, 'Dört ölçüte göre değerlendirilen üç yapı'),
        el('thead', {}, el('tr', {}, [el('th', { scope: 'col' }, ''), ...h.headA])), el('tbody', {}, [...h.rowsA, h.recRow]),
      ]), 'matrix');
      // matrix B: build, reuse, buy
      h.headB = BRB_OPTS.map((o, i) => headCell(upper1(trx(o)), ['build', 'reuse', 'buy'][i], `option-${slug(o)}`));
      h.rowsB = BRB_ROWS.map((k) => {
        const cells = BRB_OPTS.map((o) => api.cue(el('td', { class: 'w5-mcell' }, upper1(trx(BRB.judgments[o][k]))), `${slug(k)}-${slug(o)}`));
        const tr = api.cue(el('tr', { class: 'rv' }, [el('th', { scope: 'row', class: 'w5-mrow' }, upper1(trx(k))), ...cells]), `row-${slug(k)}`);
        return tr;
      });
      h.matrixB = api.cue(el('table', { class: 'data-table w5-matrix', 'data-cond': 'build-reuse-buy' }, [
        el('caption', { class: 'visually-hidden' }, 'Geliştirmek, yeniden kullanmak ya da satın almak: beş ölçüt'),
        el('thead', {}, el('tr', {}, [el('th', { scope: 'col' }, ''), ...h.headB])), el('tbody', {}, h.rowsB),
      ]), 'matrix-capability');
      h.examples = api.cue(el('div', { class: 'card rv rv--rise', 'data-cond': 'many-policies', style: 'padding:8px 14px' }, [cardTitle(upper1(trx(MANY.examples_kind).split(',')[0]), 'margin-bottom:2px;font-size:15px'), el('p', { style: 'font-size:18px;line-height:1.3' }, MANY.examples.map((x) => upper1(trx(x))).join(' · '))]), 'policies');
      h.evidence = api.cue(el('div', { class: 'callout rv rv--rise', 'data-cond': 'many-policies', style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'Daha fazla yapı için kanıt: '), MANY.evidence.map(trx).join('; '), '.']), 'evidence');
      h.still = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', 'data-cond': 'build-reuse-buy', style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'Yine de gerekli: '), `${upper1(trx(BRB.still_required))}.`]), 'still-required');
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;gap:12px' }, [h.examples, h.matrixA, h.matrixB, h.evidence, h.still]));
      return h;
    },
    render(h, view) {
      const st = view.state, c = view.conditionId;
      if (c !== 'build-reuse-buy') {
        const data = c === 'two-rules' ? TWO : MANY;
        h.rowsA.forEach((tr, i) => {
          const k = CRIT[i];
          tr.mcells.forEach((td, j) => {
            const id = STRUCT[j].id;
            td.textContent = upper1(trx(data.judgments[id][k]));
          });
          showIf(tr, c === 'two-rules' ? st >= i + 1 : st >= 1);
          focusIf(tr, c === 'two-rules' && st === i + 1);
        });
        const recId = c === 'two-rules' ? TWO.recommendation : null;
        h.recCells.forEach((td, j) => {
          const id = STRUCT[j].id;
          if (c === 'two-rules') td.replaceChildren(...(id === recId ? [mark(true), el('span', {}, 'bu iki kural için uygun')] : [el('span', { class: 'muted' }, id === 'copies' ? 'kopyalar çelişir' : 'gerekenden fazla')]));
          else td.replaceChildren(...(id === 'copies' ? [el('span', { class: 'muted' }, 'uygun değil: kopyalar katlanarak çoğalır')] : id === 'function' ? [el('span', {}, 'buradan başlayın: tek bir fonksiyonun okuduğu bir politika tablosu')] : [el('span', {}, 'gerçekten tekrarlanan kural biçimleri için buna doğru büyüyün')]));
          td.classList.toggle('is-pick', (c === 'two-rules' && id === recId) || (c === 'many-policies' && id !== 'copies'));
        });
        showIf(h.recRow, c === 'two-rules' ? st >= 5 : st >= 3);
        h.headA.forEach((th, j) => th.classList.toggle('is-pick', c === 'two-rules' && st >= 5 && STRUCT[j].id === recId));
      } else {
        h.rowsB.forEach((tr, i) => { const need = i < 2 ? 1 : i < 4 ? 2 : 3; showIf(tr, st >= need); focusIf(tr, st === need); });
      }
      showIf(h.examples, c === 'many-policies');
      showIf(h.evidence, c === 'many-policies' && st >= 2);
      showIf(h.still, c === 'build-reuse-buy' && st >= 4);
    },
    print: [
      { title: 'İki kural, küçük bir ekip: tek bir küçük politika fonksiyonu uygun', condition: 'two-rules', state: 5, principle: true, note: `${CRIT.map((k) => `${upper1(trx(k))}. ${STRUCT.map((x) => `${upper1(trx(x.name))}: ${trx(TWO.judgments[x.id][k])}`).join('; ')}`).join('. ')}. Bunlar bu örnek için nitel yargılardır; hiçbir maliyet ölçülmemiştir.` },
      { title: 'Birbirinden bağımsız değişen birkaç politika: daha fazla yapıyı haklı çıkaran kanıt', condition: 'many-policies', state: 3, note: `Bu karşılaştırma için varsayımsal politikalar: ${MANY.examples.map(trx).join('; ')}. Daha fazla yapı için kanıt: ${MANY.evidence.map(trx).join('; ')}. ${upper1(trx(MANY.recommendation))}.` },
      { title: 'E-posta yeteneğini geliştirmek, yeniden kullanmak ya da satın almak', condition: 'build-reuse-buy', state: 4, note: `${BRB_OPTS.map((o) => `“${upper1(trx(o))}” seçeneği. ${BRB_ROWS.map((k) => `${upper1(trx(k))}: ${trx(BRB.judgments[o][k])}`).join('; ')}`).join('. ')}. ${upper1(trx(BRB.still_required))}.` },
    ],
  };

  // =====================================================================
  // SCENE 8 · design-rationale (Bridge)
  // =====================================================================
  const REC = DR.record, CS = DR.changed_scope;
  const SECTIONS = [
    { key: 'context', title: 'Bağlam', body: () => trx(REC.context) },
    { key: 'alternatives', title: 'Düşünülen alternatifler', body: () => el('ul', {}, REC.alternatives.map((a) => el('li', {}, [el('b', {}, `${trx(a.option)}: `), `seçilmedi, çünkü ${trx(a.why_not)}.`]))) },
    { key: 'choice', title: 'Karar', body: () => trx(REC.choice) },
    { key: 'consequences', title: 'Sonuçlar', body: () => el('ul', {}, [...REC.consequences.map((c) => el('li', {}, trx(c))), el('li', { class: 'muted' }, `Kapsam: ${trx(REC.scope)}. Kapsam dışı: ${trx(REC.not_generalized)}.`)]) },
    { key: 'revisit', title: 'Ne zaman yeniden ele alınır', body: () => el('ul', {}, REC.revisit_when.map((r) => el('li', { 'data-trigger': r }, trx(r)))) },
  ];
  const designRationale = {
    id: 'design-rationale', role: 'bridge',
    heading: 'Gelecekteki bakımcıya diyagram yetmez, gerekçe de gerekir',
    lead: 'Aylar sonra biri Politika bileşenini buluyor ve neden var olduğunu merak ediyor. Diyagramdaki bir etiketi kısa bir karar kaydıyla karşılaştırın.',
    principle: 'Gerekçesi ve sınırları kaydedilen bir tasarım kararını sürdürmek daha kolaydır.',
    principleShort: 'Nedenini ve ne zaman yeniden düşünüleceğini yazın.',
    conditions: [
      { id: 'one-campus', baseline: true, label: 'Başlangıç: tek kampüs, tek bir rezervasyon kuralı kümesi', short: 'Tek kampüs',
        states: [
          { prompt: { question: `Yeni bir bakımcı yalnızca şunu buluyor: “${trx(DR.diagram_only)}”. Eksik olan ne?`, options: ['Hiçbir şey: diyagram her şeyi anlatıyor', 'Bunu seçen kişinin adı', 'Neden seçildiği ve ne zaman yeniden düşünüleceği'] }, caption: 'Etiket neyin var olduğunu söyler. Arkasındaki kaydı açın.' },
          { caption: '**Bağlam**: 1. ve 2. sahnelerden bildiğiniz, karar vermeyi zorunlu kılan sorun.' },
          { caption: '**Alternatifler**: başka nelerin düşünüldüğü ve her birinin neden seçilmediği.' },
          { caption: '**Karar**: kuralların sahibi kim, kim soruyor, kim yalnızca okuyor.' },
          { caption: 'İyi ve maliyetli yanlarıyla **sonuçlar** ve kararın bilerek kapsam dışında bıraktıkları.' },
          { caption: `**Ne zaman yeniden ele alınır**: bu seçimi geçersiz kılacak koşullar. Bağlı gereksinimler: ${listAnd(REC.requirements)}.`, principle: true },
        ] },
      { id: 'several-campuses', label: `Değişiklik: ${trx(CS.change)}`, short: 'Birkaç kampüs',
        states: [
          { prompt: { question: 'Artık birkaç kampüsün rezervasyon sınırları farklı. Karar korunmalı mı, yeniden ele alınmalı mı?', options: ['Önce yeniden ele alma koşuluna bakın', 'Koruyun: karar kesindir', 'Sıfırdan başlayın'] }, caption: `Koşullar değişiyor: ${trx(CS.change)}.` },
          { caption: `Kayıt bu durumu önceden yazmıştı: **${lower1(trx(CS.trigger))}** yeniden ele alınır. Bu koşul artık gerçekleşti.` },
          { caption: 'Körü körüne korumak, istisnaları tek bir Politika\'ya yama gibi ekler; yeniden ele almak, aynı soruları yeni bağlamla yeniden açar.' },
          { caption: 'Kayıt, geçerliliğini ne zaman yitirdiğini size söyler.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const W = 360, H = 250;
      const svg = window.VC.svg(W, H, { label: 'Bakımcının gördüğü: etiketli tek bir kutu', uid: (x) => api.uid(`dr-${x}`) });
      const pol = window.VC.node({ x: 90, y: 60, w: 180, h: 70, label: trx('Policy'), cls: 'w5-node' });
      svg.appendChild(pol); api.cue(pol, 'diagram-policy');
      ['Booking Handler', 'Reminder', 'Browser UI'].forEach((n, i) => {
        const nb = window.VC.node({ x: 10 + i * 118, y: 184, w: 104, h: 60, label: trx(n).split(' '), cls: 'w5-node w5-node--tiny' });
        svg.appendChild(nb);
        arrow(svg, { from: { x: 62 + i * 118, y: 184 }, to: { x: 140 + i * 40, y: 132 }, kind: 'default' });
      });
      const diagram = api.cue(el('div', { class: 'card', style: 'padding:10px 12px;display:flex;flex-direction:column;gap:8px' }, [
        cardTitle('Bakımcının gördüğü', 'margin-bottom:0;font-size:16px'), svg,
        el('p', { class: 'w5-label-only' }, `“${trx(DR.diagram_only)}”`),
      ]), 'diagram');
      svg.style.height = `${H}px`;
      h.situation = api.cue(el('div', { class: 'callout callout--bad rv rv--rise', 'data-cond': 'several-campuses', style: 'font-size:19px;line-height:1.3' }, [el('b', {}, 'Yeni koşullar: '), `${upper1(trx(CS.change))}.`]), 'situation');
      h.blind = api.cue(el('div', { class: 'card rv rv--rise w5-choice w5-choice--bad', 'data-cond': 'several-campuses' }, [cardTitle('Körü körüne korumak', 'margin-bottom:2px;font-size:15px'), el('p', {}, `${upper1(trx(CS.blind))}.`)]), 'blind');
      h.revisit = api.cue(el('div', { class: 'card rv rv--rise w5-choice w5-choice--ok', 'data-cond': 'several-campuses' }, [cardTitle('Koşula bakıp yeniden ele almak', 'margin-bottom:2px;font-size:15px'), el('p', {}, `${upper1(trx(CS.revisit))}.`)]), 'revisit');
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [diagram, h.situation, h.blind, h.revisit]);
      // the record
      h.secs = SECTIONS.map((sc) => {
        const b = sc.body();
        const n = api.cue(el('div', { class: 'w5-rsec rv rv--rise' }, [el('div', { class: 'w5-rsec-t' }, sc.title), el('div', { class: 'w5-rsec-b' }, b)]), `record-${sc.key}`);
        return n;
      });
      h.reqs = el('div', { class: 'w5-rreqs rv rv--rise' }, [el('span', { class: 'w5-rreqs-k' }, 'Gereksinimler'), ...REC.requirements.map((r) => chip(r, 'violet', { style: 'font-size:16px;padding:2px 10px' }))]);
      h.status = chip(trx(REC.status), 'ok', { style: 'font-size:15px;padding:2px 10px;margin-left:auto' });
      api.cue(h.status, 'record-status');
      const record = api.cue(el('div', { class: 'card w5-record' }, [
        el('div', { class: 'w5-rhead' }, [el('span', { class: 'w5-rid' }, REC.id), el('span', { class: 'w5-rtitle' }, trx(REC.title)), h.status]),
        ...h.secs, h.reqs,
      ]), 'record');
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:384px minmax(0,1fr);gap:20px' }, [left, record]));
      h.trigger = record.querySelector(`[data-trigger="${CS.trigger}"]`);
      return h;
    },
    render(h, view) {
      const st = view.state, base = view.conditionId === 'one-campus';
      h.secs.forEach((n, i) => { showIf(n, base ? st >= i + 1 : true); focusIf(n, base && st === i + 1); });
      showIf(h.reqs, base ? st >= 5 : true);
      if (h.trigger) h.trigger.classList.toggle('w5-fired', !base && st >= 1);
      const due = !base && st >= 1;
      h.status.textContent = due ? 'Yeniden ele alınmalı' : trx(REC.status);
      h.status.className = `chip chip--${due ? 'warn' : 'ok'}`;
      focusIf(h.secs[4], !base && st === 1);
      showIf(h.situation, !base);
      showIf(h.blind, !base && st >= 2); showIf(h.revisit, !base && st >= 2);
    },
    print: [
      { title: `“${trx(DR.diagram_only)}” etiketinin arkasındaki karar kaydı`, condition: 'one-campus', state: 5, principle: true, note: `${REC.id}, “${trx(REC.title)}” (${lowerTr(trx(REC.status))}; ${listAnd(REC.requirements)}). Uygulamada birçok ekip böyle kayıtları kodun yanında kısa Markdown dosyaları olarak tutar.` },
      { title: 'Birkaç kampüs: yeniden ele alma koşulu gerçekleşiyor', condition: 'several-campuses', state: 3, note: `${upper1(trx(CS.change))}. Yeniden ele alma koşulu: ${lower1(trx(CS.trigger))}. Körü körüne korumak: ${trx(CS.blind)}. Yeniden ele almak: ${trx(CS.revisit)}.` },
    ],
  };

  // =====================================================================
  // PAGE · principles and checks
  // =====================================================================
  const CHECKS = [   // plan Section 8, questions 1 to 5, and the answered transfer question (fixtures transfer_checks.w05)
    { q: 'Çoğaltılmış bir süre kuralı neden risklidir?', a: 'Kopyalar tutarsız biçimde değişebilir ve çelişen kararlara yol açabilir.' },
    { q: 'Bir kuralın tek yerde toplanması, tek bir kontrolün yeteceği anlamına gelir mi?', a: 'Hayır. Farklı kontroller, kuralın önemli davranışını ve entegrasyonunu yine de ayrı ayrı incelemelidir.' },
    { q: 'Yerine geçen bildirim parçası, parametreleri eşleştiği hâlde tasarımı neden bozdu?', a: 'Beklenen hata davranışına uymadı ve rezervasyon onayını etkiledi.' },
    { q: 'Bir mimari ya da tasarım kararı kaydı neyi korumalıdır?', a: 'Bağlamı, alternatifleri, seçimi, sonuçları ve kararı yeniden ele almayı gerektiren varsayımları ya da koşulları.' },
    { q: 'Türü doğru bir sonuç, iptalin yetkili olduğunu kanıtlar mı?', a: 'Hayır. Biçim, alan kurallarına uygunluk ve yetki, ayrı kanıtlar gerektiren ayrı iddialardır.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const SCENES = [sameBehaviorDifferentDesign, dependencyExample, cohesionAndResponsibility, interfaceContract, dependencyDirection, refactoringUnderChecks, abstractionCost, designRationale];
  const principles = {
    kind: 'page', id: 'principles', role: 'page',
    heading: 'Sekiz ilke, altı kontrol',
    lead: 'Her sahne için bir ilke, ardından altı kontrol: her birini açmadan önce cevabınıza karar verin.',
    printRole: 'İlkeler ve kontroller',
    build(body, api) {
      // In record mode a card carries no href (Chrome's link status bubble would print the local deck address on camera); a click
      // or Enter still opens the scene.
      const open = (sc) => () => { location.hash = `#/${sc.id}`; };
      const cardAttrs = (sc) => (api.record
        ? { class: 'principle-card', role: 'link', tabindex: '0', onclick: open(sc), onkeydown: (e) => { if (e.key === 'Enter') open(sc)(); }, style: 'text-decoration:none;color:inherit;padding:10px 16px;cursor:pointer' }
        : { class: 'principle-card', href: `#/${sc.id}`, style: 'text-decoration:none;color:inherit;padding:10px 16px' });
      const cards = el('div', { class: 'principle-grid', style: 'gap:10px' }, SCENES.map((sc, i) => api.cue(el('a', cardAttrs(sc), [
        el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`), el('span', { class: 'pc-text' }, sc.principle), el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `card-${i + 1}`)));
      cards.querySelectorAll('.pc-text').forEach((n) => { n.style.fontSize = '18px'; });
      cards.querySelectorAll('.pc-short').forEach((n) => { n.style.fontSize = '16px'; });
      const qa = el('ol', { class: 'qa-list', style: 'margin-top:6px;grid-template-columns:1fr 1fr 1fr;max-width:1600px' }, CHECKS.map((c, i) => {   // the six checks stay left of the presenter corner (x < 1664)
        const ans = el('p', { class: 'qa-a', id: `qa-a-${i + 1}`, hidden: '', style: 'font-size:16px;line-height:1.28' }, c.a);
        const btn = api.cue(el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': `qa-a-${i + 1}`, style: 'font-size:18px' }, [el('span', {}, `${i + 1}. ${c.q}`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+')]), `question-${i + 1}`);
        btn.addEventListener('click', () => { const isOpen = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', isOpen ? 'false' : 'true'); if (isOpen) ans.setAttribute('hidden', ''); else ans.removeAttribute('hidden'); });
        return el('li', { class: 'qa-item', style: 'padding:5px 12px' }, [btn, ans]);
      }));
      body.append(cards, qa);
      body.reset = () => body.querySelectorAll('.qa-q').forEach((b) => { b.setAttribute('aria-expanded', 'false'); document.getElementById(b.getAttribute('aria-controls')).setAttribute('hidden', ''); });
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.appendChild(el('h3', {}, 'İlkeler'));
      body.appendChild(el('div', { class: 'principle-grid' }, SCENES.map((sc, i) => el('div', { class: 'principle-card' }, [el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`), el('span', { class: 'pc-text' }, sc.principle), el('span', { class: 'pc-short' }, `Kısaca: ${sc.principleShort}`), el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`)]))));
      body.appendChild(el('h3', {}, 'Kontroller: her sorunun altındaki cevabı okumadan önce kendi cevabınıza karar verin'));
      body.appendChild(el('ol', { class: 'print-qa' }, CHECKS.map((c, i) => el('li', {}, [el('span', { class: 'q' }, `${i + 1}. ${c.q}`), el('span', { class: 'a' }, c.a)]))));
    },
  };

  // =====================================================================
  // PAGE · handoff, terminology and sources
  // =====================================================================
  const TERMS = [
    // widely searched English names appear once in parentheses, as in Weeks 3 and 4
    ['Tasarım', 'İç yapı: hangi kararın hangi parçada durduğu ve hangi parçanın hangisine bağımlı olduğu.'],
    ['Bağımlılık (dependency)', 'Kodun işini yapmak için başka bir parçaya ihtiyaç duyması; o parça değişince kodun da değişmesi gerekebilir.'],
    ['Bağlaşım (coupling)', 'Parçaların birbirine ne kadar güçlü bağlı olduğu; örneğin kopyalanmış bir karar üzerinden.'],
    ['Uyum (cohesion)', 'Bir modülün içindekilerin birbirine ne kadar ait olduğu; ölçütü, değişme nedenleridir.'],
    ['Sorumluluk', 'Bir modülün üstlendiği tek bir değişme nedeni.'],
    ['Arayüz (interface)', 'Bir parçanın çağıranlarına sunduğu şey: işlemleri ve onların vaatleri.'],
    ['Sözleşme (contract)', 'Bir arayüzün vaatleri: girdiler, sonuçlar, hata davranışı ve yan etkiler.'],
    ['Ön koşul', 'Çağrıdan önce doğru olması gereken; örneğin saklanmış bir rezervasyon tanımlayıcısı.'],
    ['Kapsülleme (encapsulation)', 'Satır biçimi gibi değişebilecek bir ayrıntıyı tek bir parçanın içinde tutmak.'],
    ['Bağımlılık yönü', 'Kaynak kodda kimin kime bağımlı olduğu; çalışma zamanındaki çağrıların yönünden farklı olabilir.'],
    ['Uyarlayıcı (adapter)', 'Bir arayüzü başka bir arayüze dönüştüren küçük parça; örneğin depolama satırlarını aralıklara.'],
    ['Yeniden düzenleme (refactoring)', 'Amaçlanan gözlemlenebilir davranışı koruyan bir yapı değişikliği.'],
    ['Gerileme (regresyon)', 'Eskiden doğru olan bir davranışın yanlışlıkla değişmesi.'],
    ['Soyutlama', 'Ayrıntıların önündeki daha basit yüz; bedeli kurulum ve dolaylılıktır.'],
    ['Karar kaydı', 'Bağlamı, alternatifleri, kararı, sonuçları ve ne zaman yeniden ele alınacağını yazan kısa bir not.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society, Guide to the Software Engineering Body of Knowledge (SWEBOK V4.0a)', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI, Computer Science Curricula 2023, final report', 'https://csed.acm.org/final-report/'],
    ['S07', 'Google Engineering Practices, What to look for in a code review', 'https://google.github.io/eng-practices/review/reviewer/looking-for.html'],
    ['S24', 'Titus Winters, Software Engineering at Google, chapter 1: What is software engineering?', 'https://abseil.io/resources/swe-book/html/ch01.html'],
  ];
  const IN_PRACTICE = 'VS Code ve IntelliJ IDEA gibi editörler, fonksiyon çıkarma gibi küçük yeniden düzenlemeleri otomatik yapar; birçok ekip de karar kayıtlarını kodun yanında kısa Markdown dosyaları olarak tutar.';
  const PRACTICE_YEAR = (String(DR.reviewed).match(/\b(\d{4})\b/) || [])[1];
  if (!PRACTICE_YEAR) throw new Error('fixture w05/design-rationale carries no year for the dated In practice examples');
  const IN_PRACTICE_TITLE = `Uygulamada · ${PRACTICE_YEAR} yılından örnekler`;
  const HANDOFF_QUESTION = 'Bir bağımlılık yavaşladığında, kullanılamadığında ya da sonucu belirsiz kaldığında ne değişir?';
  const CARRIED = [
    'Modül sorumlulukları: Rezervasyon İşleyicisi, Politika, Oda Kataloğu, Bildirim ve Depolama.',
    'Sözleşmeler: hata davranışıyla birlikte Notifier.send ve üç tür rezervasyon sonucu.',
    `Bir karar kaydı: ${REC.id}, “${trx(REC.title)}”, yeniden ele alma koşullarıyla birlikte.`,
  ];
  const sources = {
    kind: 'page', id: 'sources', role: 'page',
    heading: 'Sonraki haftaya taşınanlar ve okuma kaynakları',
    lead: 'Gelecek hafta bu sorumluluklar süreç, ağ ve veri tutarlılığı sınırlarını aşıyor.',
    printRole: 'Devir, terimler, kaynaklar',
    build(body, api) {
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:14px;min-height:0' }, [
        api.cue(el('div', { class: 'handoff', style: 'font-size:27px;padding:18px 24px' }, [el('span', { class: 'muted', style: 'font-size:19px;display:block;margin-bottom:8px;font-family:var(--font-text);font-weight:500' }, '6. hafta bu soruyla başlıyor:'), el('span', { class: 'quote' }, HANDOFF_QUESTION)]), 'handoff'),
        api.cue(el('div', { class: 'card', style: 'padding:14px 18px' }, [cardTitle('6. haftaya taşınanlar'), el('ul', { style: 'font-size:18px;line-height:1.38;display:flex;flex-direction:column;gap:6px' }, CARRIED.map((t) => el('li', {}, t)))]), 'carried'),
        api.cue(el('div', { class: 'card', style: 'padding:14px 18px' }, [cardTitle(IN_PRACTICE_TITLE), el('p', { style: 'font-size:18px;line-height:1.38' }, IN_PRACTICE)]), 'in-practice'),
      ]);
      const middle = api.cue(el('div', { class: 'card', style: 'min-height:0;padding:14px 18px;align-self:start' }, [cardTitle('Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:22px;font-size:15px;line-height:1.24' }, TERMS.map(([t, d]) => el('div', { style: 'break-inside:avoid;margin-bottom:5px' }, [el('dt', {}, t), el('dd', {}, d)])))]), 'terms');
      const right = api.cue(el('div', { class: 'card', style: 'min-height:0;padding:14px 18px;align-self:start' }, [cardTitle('Bu dersin kaynakları'), el('ul', { class: 'source-list', style: 'font-size:17px;gap:8px' }, SOURCES.map(([k, t, u]) => el('li', {}, [el('span', { class: 'key' }, k), el('span', {}, [t, ' ', el(api.record ? 'span' : 'a', api.record ? { class: 'url', style: 'font-size:15px' } : { class: 'url', href: u, style: 'font-size:15px' }, u)])])))]), 'sources');   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:560px minmax(0,1fr) 450px;gap:24px;height:100%;min-height:0' }, [left, middle, right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('div', { class: 'handoff' }, [el('span', { class: 'muted', style: 'display:block;font-size:14px' }, '6. hafta bu soruyla başlıyor:'), el('span', { class: 'quote' }, HANDOFF_QUESTION)]),
          el('h3', {}, '6. haftaya taşınanlar'), el('ul', {}, CARRIED.map((t) => el('li', {}, t))),
          el('h3', {}, IN_PRACTICE_TITLE), el('p', {}, IN_PRACTICE),
          el('h3', {}, 'Bu dersin kaynakları'),
          el('ul', { class: 'source-list' }, SOURCES.map(([k, t, u]) => el('li', {}, [el('span', { class: 'key' }, k), el('span', {}, [t, ' ', el('span', { class: 'url' }, u)])]))),
        ]),
        el('div', {}, [el('h3', {}, 'Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:18px' }, TERMS.map(([t, d]) => el('div', { style: 'break-inside:avoid' }, [el('dt', {}, t), el('dd', {}, d)])))]),
      ]));
    },
  };

  // =====================================================================
  // DECK
  // =====================================================================
  window.lecture.deck({
    week: 5, file: FILE,
    shortTitle: 'Hafta 05',
    wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'Modülerlik, arayüzler ve değişikliğin maliyeti',
    question: 'Bir gereksinim değiştiğinde hangi parçalar değişmek zorunda kalmalı?',
    coverLead: `5. ders için öğrenci notları. Tek bir kural değişikliği, en uzun rezervasyonun ${FROM} dakikadan ${TO} dakikaya inmesi, Campus Rooms hizmetinin iki tasarımı boyunca izleniyor. Her sahne bir senaryo gösterir, tahmin etmenizi ister, mekanizmayı ortaya koyar, bir koşulu değiştirir, sonuçları karşılaştırır ve ilkeyi adlandırır: farklı tasarımların üzerindeki aynı ekranlar, kopyalar arasında yayılan bir değişiklik, uyum, hata davranışıyla birlikte bir arayüz sözleşmesi, bağımlılık yönü, kontroller altında yeniden düzenleme, soyutlamanın maliyeti ve bir karar kaydı.`,
    coverNote: 'Campus Rooms kurgusal bir oda rezervasyon hizmetidir; her değer bir öğretim örneğidir. Kod, Python benzeri sözde koddur.',
    pages: [opening, outcomes, { kind: 'scene', scene: sameBehaviorDifferentDesign }, { kind: 'scene', scene: dependencyExample }, { kind: 'scene', scene: cohesionAndResponsibility },
      { kind: 'scene', scene: interfaceContract }, results, { kind: 'scene', scene: dependencyDirection }, { kind: 'scene', scene: refactoringUnderChecks },
      { kind: 'scene', scene: abstractionCost }, { kind: 'scene', scene: designRationale }, principles, sources],
  });
})();
