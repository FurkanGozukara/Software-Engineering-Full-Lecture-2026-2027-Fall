/* =====================================================================
   Week 06 · Architecture, interactions, and distributed failure
   Central question: What changes when a dependency becomes slow, unavailable, or uncertain?

   Every component name, rule, request, stored value, operation key, contract field and judgment
   below is read from the fixtures (plan/assets/demo-fixtures.json → assets/fixtures/demo-fixtures.js,
   keys w06/*). The interleavings of scene 4 and the key handler of scene 5 are executable fixture
   snippets recomputed by plan/tools/check_plan.py; the deck shows their code and their recorded results.
   Scene identifiers come from plan/plan_manifest.json and never change.
   The shell (shared/lecture-controls.js) owns navigation, the control contract, modes and print;
   this file defines content and scenes.
   Layout: the stage is 1264 x 680 design pixels left of the rail; pages keep the bottom-right
   corner (x >= 1664, y >= 696) free where they can.

   Turkish edition (week-06.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads window.CAMPUS_ROOMS_FIXTURES_TR
   (assets/fixtures/demo-fixtures.tr.js and assets/fixtures/tr/week-06.js); comparisons,
   lookups, cue names and the self-checks keep using the English fixture values.
   Terms: notes/tr-terminology.md and notes/week-06.tr-terminology.md.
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
  const FILE = 'week-06.tr.html';
  const AZ = A['w06/architecture-zoom'];
  const RJ = A['w06/request-journey'];
  const MS = A['w06/monolith-and-services'];
  const CB = A['w06/concurrent-booking'];
  const RI = A['w06/retry-and-idempotency'];
  const AS = A['w06/async-and-consistency'];
  const CE = A['w06/contracts-and-evolution'];
  const AD = A['w06/architecture-decision'];
  const TRANSFER = F.transfer_checks.w06;
  const DUR = CASE.duration_minutes;
  const LEVELS = AZ.levels;
  const LV = Object.fromEntries(LEVELS.map((l) => [l.id, l]));
  const WORKER = AZ.separate_worker;
  const RQ = CB.requests;
  const OPEN = RI.opening;
  const ANS = RI.answers_page;
  const REC = AD.record;
  const N1 = RJ.pending_notification;   // N-001 for B-001
  const KEY = RI.operation_key;         // K1 and its scope
  const OPREC = RI.operation_record;

  // ------------------------------------------------------------------ helpers shared by the pages
  const reveal = (attrs) => Object.assign({ class: 'rv rv--rise' }, attrs);
  // Turkish case mapping: i ↔ İ and ı ↔ I
  const upper1 = (str) => str.charAt(0).toLocaleUpperCase('tr') + str.slice(1);
  const lowerTr = (str) => String(str).toLocaleLowerCase('tr');
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  const KEEP_CASE = new Set(['Ari', 'Bo', 'Rezervasyon', 'Politika', 'Depolama', 'Oda', 'Bo', 'Kimlik', 'Ari', 'Campus', 'OpenAPI', 'PostgreSQL', 'HTTP', 'RabbitMQ', 'Kafka', 'Docker', 'C4']);
  /** Lowercase the first letter for use inside a sentence, unless the first word is a name or an identifier. */
  const lower1 = (str) => {
    const first = String(str).split(/[\s,.:;·]/)[0];
    if ((KEEP_CASE.has(first) && !String(str).startsWith('Oda kapı')) || /\d/.test(first) || (first.length > 1 && first === first.toLocaleUpperCase('tr'))) return str;
    return str.charAt(0).toLocaleLowerCase('tr') + str.slice(1);
  };
  const listAnd = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ve ${items[items.length - 1]}`);
  const cardTitle = (str, extra) => el('div', { class: 'card-title', style: `margin-bottom:6px;${extra || ''}` }, str);
  const showIf = (n, on) => { if (n) n.classList.toggle('is-shown', !!on); };
  const focusIf = (n, on) => { if (n) n.classList.toggle('is-focus', !!on); };
  const dimIf = (n, on) => { if (n) n.classList.toggle('is-dim', !!on); };
  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const hhmm = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
  const toMin = (str) => { const [h, m] = str.split(':').map(Number); return h * 60 + m; };
  const span = (a, b) => `${a}–${b}`;
  const mark = (ok) => el('span', { class: `w6-mark ${ok === true ? 'is-ok' : ok === false ? 'is-bad' : 'is-diff'}`, 'aria-hidden': 'true' }, ok === true ? '✓' : ok === false ? '✕' : '~');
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
  /** One line of Python-like pseudocode with light coloring: keywords, strings, numbers, comments. */
  const KW = new Set(['def', 'return', 'if', 'not', 'and', 'or', 'for', 'in', 'class', 'else', 'elif', 'is', 'None', 'True', 'False', 'with']);
  function codeLine(src) {
    const frag = [];
    const comment = src.trimStart().startsWith('#') ? src.indexOf('#') : src.indexOf('  #');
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
  /** A code card whose lines can be focused one by one. */
  function codeCard(api, src, opts = {}) {
    const lines = src.replace(/\n$/, '').split('\n');
    const rows = lines.map((ln, i) => el('div', { class: 'w6-line', 'data-line': String(i + 1) }, [
      el('span', { class: 'w6-ln', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'w6-src' }, ln ? codeLine(ln) : ' '),
    ]));
    const root = el('div', { class: `w6-code${opts.cls ? ` ${opts.cls}` : ''}`, role: 'group', 'aria-label': opts.label || 'Sözde kod' }, rows);
    if (opts.cue) api.cue(root, opts.cue);
    if (opts.lineCues) rows.forEach((r, i) => api.cue(r, `${opts.lineCues}-${i + 1}`));
    root.rows = rows;
    root.focusLines = (ns, cls = 'is-focus') => rows.forEach((r, i) => r.classList.toggle(cls, ns.includes(i + 1)));
    return root;
  }
  /** The last function of a fixture snippet (the helper it calls, such as overlaps, is named in the caption). */
  function snippetMain(entry, fn) {
    const sn = entry.snippets.find((x) => x.function === fn);
    if (!sn) throw new Error(`fixture snippet ${fn} is missing`);
    const parts = sn.code.split(/\n(?=def )/);
    return { code: parts[parts.length - 1], snippet: sn };
  }
  /** A small database cylinder in SVG (x, y top-left). */
  function cylinder(g, x, y, w, h, cls) {
    const e = h * 0.18;
    g.appendChild(s('path', { class: cls || '', d: `M${x},${y + e} A${w / 2},${e} 0 0 1 ${x + w},${y + e} V${y + h - e} A${w / 2},${e} 0 0 1 ${x},${y + h - e} Z` }));
    g.appendChild(s('path', { class: cls || '', d: `M${x},${y + e} A${w / 2},${e} 0 0 0 ${x + w},${y + e}`, fill: 'none' }));
  }
  /** A labeled box group for the architecture drawings: kind store | box | ext | person-like chip. Returns <g> with .box. */
  function archBox(o) {
    const g = s('g', { class: `w6-ab w6-ab--${o.kind || 'box'} fx dm${o.cls ? ` ${o.cls}` : ''}`, transform: `translate(${o.x} ${o.y})` });
    if (o.kind === 'store') cylinder(g, 0, 0, o.w, o.h, 'w6-ab-shape');
    else g.appendChild(s('rect', { class: 'w6-ab-shape', width: o.w, height: o.h, rx: o.r == null ? 12 : o.r, ry: o.r == null ? 12 : o.r }));
    const lines = Array.isArray(o.label) ? o.label : [o.label];
    g.setAttribute('data-en', o.en || lines.join(' '));   // the English label names the pointer target (cueDrawing)
    const kindH = o.kindLabel ? 18 : 0, subH = o.sub ? 20 : 0;
    const lh = o.lh || 22;
    const total = kindH + lines.length * lh + subH;
    let y = o.h / 2 - total / 2 + (o.kind === 'store' ? (lines.length > 1 ? 14 : 6) : 0);
    if (o.kindLabel) { g.appendChild(text(o.w / 2, y + 13, o.kindLabel, { class: 'w6-ab-kind', 'text-anchor': 'middle' })); y += kindH; }
    lines.forEach((ln, i) => g.appendChild(text(o.w / 2, y + lh * (i + 1) - 5, ln, { class: 'w6-ab-label', 'text-anchor': 'middle' })));
    y += lines.length * lh;
    if (o.sub) { g.sub = text(o.w / 2, y + 15, o.sub, { class: 'w6-ab-sub', 'text-anchor': 'middle' }); g.appendChild(g.sub); }
    g.box = { x: o.x, y: o.y, w: o.w, h: o.h, cx: o.x + o.w / 2, cy: o.y + o.h / 2 };
    return g;
  }
  /** A pulse of light on an element (registered work; nothing in record mode moves on its own afterwards). */
  const glow = (api, node, rgb, times) => (api.motion ? api.animate(node, [{ filter: `drop-shadow(0 0 0 rgba(${rgb},0))` }, { filter: `drop-shadow(0 0 20px rgba(${rgb},0.95))` }, { filter: `drop-shadow(0 0 0 rgba(${rgb},0))` }], { duration: 1000, iterations: times || 1, easing: 'ease-out' }) : null);
  const GOLD = '255,209,102', GREEN = '111,220,154', RED = '255,139,123', BLUE = '124,196,255';
  /** Every box and person of a drawing gets its own pointer target, `<prefix>-<label>` (unique within the deck). */
  function cueDrawing(api, root, prefix) {
    const used = new Set();
    root.querySelectorAll('.w6-ab, .n-person').forEach((g) => {
      const lbl = g.getAttribute('data-en') || [...g.querySelectorAll('.w6-ab-label, .n-label')].map((n) => n.textContent).join(' ');
      let name = `${prefix}-${slug(lbl)}`;
      for (let k = 2; used.has(name); k += 1) name = `${prefix}-${slug(lbl)}-${k}`;
      used.add(name);
      api.cue(g, name);
    });
  }

  /** The booking screen of a person, with a status line that render() changes. */
  function bookingScreen(api, opts) {
    const st = el('div', { class: 'w6-status w6-status--idle', role: 'status' }, [el('span', { class: 'w6-status-ico', 'aria-hidden': 'true' }, '·'), el('span', { class: 'w6-status-t' }, opts.idle || 'Hazır'), el('span', { class: 'w6-status-sub' }, '')]);
    const fields = el('div', { style: 'display:flex;gap:10px' }, [window.VC.field('Oda', opts.room, { style: 'flex:1' }), window.VC.field('Saat', span(opts.start, opts.end), { style: 'flex:1.7' })]);
    const b = window.VC.browser({ url: opts.url || 'campus-rooms.example/book', who: opts.who, cls: `w6-screen${opts.cls ? ` ${opts.cls}` : ''}`, label: opts.label || `Rezervasyon ekranı: ${opts.who}`, body: [fields, opts.extra || null, st].filter(Boolean) });
    if (opts.cue) api.cue(b, opts.cue);
    b.statusEl = st;
    b.setStatus = (kind, t, sub) => {
      st.className = `w6-status w6-status--${kind}`;
      st.firstChild.textContent = kind === 'ok' ? '✓' : kind === 'bad' ? '✕' : kind === 'unknown' ? '?' : kind === 'wait' ? '…' : '·';
      st.children[1].textContent = t;
      st.children[2].textContent = sub || '';
    };
    return b;
  }

  // =====================================================================
  // PAGE · opening situation: a booking with no answer
  // =====================================================================
  const QUESTIONS = [
    { q: 'Mimari diyagramındaki bir kutu neyi temsil eder?', scenes: '1' },
    { q: 'Bir istek hangi bağımlılığı bekler ve hangi hatalar kullanıcıya ulaşır?', scenes: '2–3' },
    { q: 'Makul iki istek, ortak bir kuralı nasıl bozabilir?', scenes: '4' },
    { q: 'Zaman aşımından sonra ne biliyorsunuz ve nasıl güvenle yeniden denersiniz?', scenes: '5–6' },
    { q: 'Sözleşmeler ve kararlar bu vaatleri zaman içinde nasıl korur?', scenes: '7–8' },
  ];
  const WEEK_Q = 'Bir bağımlılık yavaşladığında, kullanılamadığında ya da sonucu belirsiz kaldığında ne değişir?';
  const OREQ = OPEN.request;
  const opening = {
    kind: 'page', id: 'opening', role: 'page',
    heading: `${ARI.name}, Rezerve et düğmesine basıyor. Yanıt gelmiyor. Oda rezerve edildi mi?`,
    lead: `${ARI.name} (${ARI.id}), Campus Rooms üzerinden ${OREQ.room} odasını ${OREQ.start}–${OREQ.end} için rezerve ediyor. Önce ekrana ne ulaştığını izleyin, sonra içeride ne olduğuna bakın.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      body.setAttribute('data-state', '0');
      const bookBtn = api.cue(el('button', { type: 'button', class: 'btn-reserve w6-book' }, `${OREQ.room} odasını rezerve et`), 'book');
      const screen = bookingScreen(api, { who: `${ARI.name} (${ARI.id})`, room: OREQ.room, start: OREQ.start, end: OREQ.end, extra: bookBtn, cue: 'screen', idle: 'Henüz gönderilmedi' });
      // the path of the request: browser → Campus Rooms → database, and the response back
      const W = 1150, H = 236;
      const svg = window.VC.svg(W, H, { label: 'İsteğin yolu: Ari\'nin tarayıcısı, Campus Rooms ve rezervasyon veritabanı', uid: (x) => `open-${x}` });
      const bBox = archBox({ x: 10, y: 60, w: 220, h: 92, label: 'Ari\'nin tarayıcısı', en: 'Ari\'s browser', sub: 'campus-rooms.example', kindLabel: 'Ari ne görüyor?' });
      const cBox = archBox({ x: 470, y: 60, w: 230, h: 92, label: 'Campus Rooms', sub: 'Rezervasyon bileşeni', kindLabel: 'Hizmet' });
      const dBox = archBox({ x: 900, y: 50, w: 230, h: 112, label: trx('Booking database').split(' '), en: 'Booking database', kind: 'store' });
      [bBox, cBox, dBox].forEach((g) => svg.appendChild(g));
      const reqA = arrow(svg, { from: { x: 230, y: 86 }, to: { x: 470, y: 86 }, label: 'istek', kind: 'accent', labelDy: -12, cls: 'rv rv--draw' });
      const writeA = arrow(svg, { from: { x: 700, y: 106 }, to: { x: 900, y: 106 }, label: `yaz: ${BK.id}`, kind: 'ok', labelDy: -12, cls: 'rv rv--draw' });
      const respA = arrow(svg, { from: { x: 470, y: 128 }, to: { x: 230, y: 128 }, label: 'yanıt', kind: 'bad', dashed: true, labelDy: 30, cls: 'rv rv--draw' });
      const lostX = s('g', { class: 'rv rv--scale' }, [window.VC.markX(276, 128, 14)]);
      svg.appendChild(lostX);
      // a cover over the inside until Ari's view is replaced by the inside view
      const cover = s('g', { class: 'w6-cover-g' });
      cover.appendChild(s('rect', { x: 444, y: 14, width: 704, height: 214, rx: 18, class: 'w6-cover-rect' }));
      cover.appendChild(text(796, 112, 'Campus Rooms\'un içi', { class: 'w6-cover-t', 'text-anchor': 'middle' }));
      cover.appendChild(text(796, 146, `${ARI.name} burayı göremez`, { class: 'w6-cover-s', 'text-anchor': 'middle' }));
      svg.appendChild(cover);
      const wait = s('g', { class: 'rv rv--rise' }, [text(350, 196, 'yanıt gelmedi', { class: 'w6-svg-note w6-svg-note--warn', 'text-anchor': 'middle' })]);
      svg.appendChild(wait);
      const marks = OPEN.inside.map((t, i) => {
        const g = s('g', { class: 'rv rv--rise' });
        const x = [585, 1015, 350][i], y = [196, 196, 226][i];
        g.appendChild(text(x, y, `${i < 2 ? '✓' : '✕'} ${trx(t)}`, { class: `w6-svg-note ${i < 2 ? 'w6-svg-note--ok' : 'w6-svg-note--bad'}`, 'text-anchor': 'middle' }));
        svg.appendChild(g);
        return g;
      });
      cueDrawing(api, svg, 'path');
      marks.forEach((m, i) => api.cue(m, `inside-${i + 1}`));
      api.cue(lostX, 'lost');
      const pathCard = api.cue(el('div', { class: 'card', style: 'padding:6px 10px 2px' }, [svg]), 'path');
      svg.style.height = `${H}px`;
      const lookBtn = api.cue(el('button', reveal({ type: 'button', class: 'ctl-btn ctl-btn--step w6-big-btn rv rv--rise' }), 'Campus Rooms\'un içine bak'), 'look-inside');
      const stored = api.cue(el('div', reveal({ class: 'card w6-stored rv rv--rise' }), [
        el('span', { class: 'w6-db-ico', 'aria-hidden': 'true' }), el('div', {}, [cardTitle('Rezervasyon veritabanı', 'margin-bottom:0;font-size:15px'),
          el('p', { class: 'w6-stored-row' }, [el('b', {}, BK.id), ` · ${ARI.name} (${BK.owner_id}) · ${BK.room_id} · ${span(BK.start, BK.end)} · `, el('b', { class: 'ok' }, trx(BK.state))])]),
      ]), 'stored');
      const summary = api.cue(el('div', reveal({ class: 'callout callout--bad rv rv--rise', style: 'font-size:20px;line-height:1.32;padding:10px 16px' }), [
        el('b', {}, 'Yazma gerçekleşti. Yanıt kayboldu. '), 'Zaman aşımı Ari\'ye tek bir şey söyledi: bekleme sona erdi.',
      ]), 'summary');
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [
        el('div', { style: 'display:grid;grid-template-columns:560px minmax(0,1fr);gap:16px;align-items:start' }, [screen, el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [lookBtn, stored])]),
        pathCard, summary,
      ]);
      const predict = api.cue(el('div', reveal({ class: 'rail-card rail-prompt rv rv--rise', style: 'padding:14px 18px' }), [
        el('div', { class: 'rail-eyebrow' }, 'İçeriye bakmadan önce karar verin'),
        el('p', { class: 'prompt-q', style: 'font-size:23px' }, `${ARI.name} yanıt görmüyor. ${OREQ.room}, ${ARI.name} için rezerve edildi mi?`),
        el('ul', { class: 'prompt-options', style: 'margin-top:8px;gap:6px' }, ['Hayır: hata, hiçbir şeyin kaydedilmediği anlamına gelir', 'Evet: Campus Rooms her zaman önce kaydeder', `${ARI.name} bunu bu ekrandan anlayamaz`].map((o, i) => api.cue(el('li', { style: 'font-size:19px;padding:6px 10px' }, [el('span', { class: 'opt-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)), el('span', {}, o)]), `option-${i + 1}`))),
      ]), 'predict');
      const question = api.cue(el('div', reveal({ class: 'rail-card rv rv--rise', style: 'padding:14px 18px;border-color:var(--accent)' }), [
        el('div', { class: 'rail-eyebrow' }, 'Bu haftanın sorusu'),
        el('p', { class: 'prompt-q', style: 'font-size:23px;font-weight:600;line-height:1.3' }, WEEK_Q),
      ]), 'question');
      const qrows = QUESTIONS.map((row, i) => api.cue(el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:4px 0;border-top:1px solid var(--line)' }, [
        el('b', { style: 'font-size:16.5px;line-height:1.25' }, row.q), chip(`${row.scenes}. ${row.scenes.includes('–') ? 'sahneler' : 'sahne'}`, 'accent', { style: 'font-size:14.5px;padding:2px 10px' }),
      ]), `question-${i + 1}`));
      const five = api.cue(el('div', reveal({ class: 'card rv rv--rise', style: 'padding:10px 16px 8px;display:flex;flex-direction:column' }), [cardTitle('Bu dersin cevapladığı beş soru', 'margin-bottom:2px;font-size:16px'), ...qrows]), 'five');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0;position:relative' }, [predict, question, five]);   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:1150px minmax(0,1fr);gap:26px;align-items:start;height:100%' }, [left, right]));
      const apply = () => {
        const st = Number(body.getAttribute('data-state'));
        if (st === 0) screen.setStatus('idle', 'Henüz gönderilmedi', '');
        else if (st === 1) screen.setStatus('unknown', 'Yanıt yok: istek zaman aşımına uğradı', `${ARI.name}, ${OREQ.room} odasının rezerve edilip edilmediğini bilmiyor`);
        else screen.setStatus('unknown', 'Yanıt yok: istek zaman aşımına uğradı', 'Ekran değişmedi. Yalnızca içerinin görünümü değişti.');
        showIf(reqA, st >= 1); showIf(wait, st === 1); showIf(respA, st >= 2); showIf(lostX, st >= 2); showIf(writeA, st >= 2);
        marks.forEach((m) => showIf(m, st >= 2));
        cover.style.display = st >= 2 ? 'none' : '';
        showIf(lookBtn, st >= 1); showIf(stored, st >= 2); showIf(summary, st >= 2);
        showIf(predict, st === 1);
        predict.style.display = st === 1 ? '' : 'none';
        showIf(question, st >= 2); showIf(five, st >= 2);
        question.style.display = st >= 2 ? '' : 'none';
        five.style.display = st >= 2 ? '' : 'none';
        bookBtn.setAttribute('aria-disabled', st >= 1 ? 'true' : 'false');
        lookBtn.setAttribute('aria-disabled', st === 1 ? 'false' : 'true');
        if (st === 2) glow(api, stored, GREEN, 1);
      };
      bookBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '0') { body.setAttribute('data-state', '1'); apply(); } });
      lookBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '1') { body.setAttribute('data-state', '2'); apply(); } });
      body.reset = () => { body.setAttribute('data-state', '0'); apply(); };
      apply();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Ari ne görüyor?'),
          el('p', {}, `${ARI.name} (${ARI.id}), ${OREQ.room} odasını ${OREQ.start}–${OREQ.end} için rezerve ediyor. ${upper1(trx(OPEN.screen))}.`),
          el('h3', {}, 'Önce karar verin'),
          el('p', {}, `${OREQ.room}, ${ARI.name} için rezerve edildi mi? (A) Hayır: hata, hiçbir şeyin kaydedilmediği anlamına gelir. (B) Evet: Campus Rooms her zaman önce kaydeder. (C) ${ARI.name} bunu bu ekrandan anlayamaz.`),
          el('h3', {}, 'İçeride ne oldu'),
          el('ul', {}, OPEN.inside.map((t) => el('li', {}, `${upper1(trx(t))}.`))),
          el('p', {}, `Rezervasyon veritabanında ${BK.id} var: ${ARI.name} (${BK.owner_id}), ${BK.room_id}, ${span(BK.start, BK.end)}, ${trx(BK.state)}. Yazma gerçekleşti; yanıt kayboldu. Zaman aşımı ${ARI.name}'ye yalnızca beklemenin sona erdiğini söyledi.`),
        ]),
        el('div', {}, [
          el('h3', {}, 'Bu haftanın sorusu'), el('p', {}, WEEK_Q),
          el('h3', {}, 'Bu dersin cevapladığı beş soru'),
          el('ul', {}, QUESTIONS.map((row) => el('li', {}, `${row.q} (${row.scenes}. ${row.scenes.includes('–') ? 'sahneler' : 'sahne'})`))),
        ]),
      ]));
    },
  };

  // =====================================================================
  // PAGE · recall and outcomes
  // =====================================================================
  const OUTCOMES = [
    'Modül sınırını süreç ya da dağıtım sınırından ayırt etmek.',
    'Bağlam, bileşen ve çalışma zamanı görünümlerini uygun düzeyde okumak.',
    'Eş zamanlı “kontrol et, sonra yaz” adımlarının ortak bir değişmez kuralı nasıl bozabildiğini açıklamak.',
    'Zaman aşımını, hatayı ve bilinmeyen sonucu birbirinden ayırt etmek.',
    'Senkron ve eşzamansız (asenkron) etkileşimleri maliyetleriyle birlikte karşılaştırmak.',
  ];
  const W5_CARRIED = 'Her birinin tek sorumluluğu olan modüller, hata davranışını da içeren sözleşmeler ve yeniden ele alma koşulları olan bir karar kaydı.';
  const COMPONENTS = LV.components.elements.map((c) => [c.name, c.role]);
  const OUTSIDE = LV.context.elements.filter((e) => e.kind === 'external').map((e) => [e.name, e.role]);
  const RULES = [
    ['R-01', 'Aynı oda için çakışan onaylanmış rezervasyon olamaz; 10:00–11:00 ile 11:00–12:00 yalnızca bitişiktir.'],
    ['R-02', `Bir rezervasyon ${DUR.min}–${DUR.max} dakika sürer; iki sınır da dâhildir.`],
    ['R-04', 'Başarısız bir bildirim, onaylanmış bir rezervasyonu asla geri almaz; bekleyen e-posta görünür ve kurtarılabilir kalır.'],
  ];
  const outcomes = {
    kind: 'page', id: 'outcomes', role: 'page',
    heading: 'Zaten bildikleriniz ve bu dersin hedefi',
    lead: WEEK_Q,
    printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const recall = api.cue(el('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:6px;padding:12px 18px' }, [
        cardTitle('5. haftadan taşınanlar', 'margin-bottom:0'),
        el('p', { style: 'font-size:20px;line-height:1.35' }, el('i', {}, W5_CARRIED)),
        el('p', { class: 'muted', style: 'font-size:17px;line-height:1.3' }, '5. hafta kodun içindeki sınırları çizdi. Bu hafta o parçalar çalışır, birbirini bekler ve ayrı ayrı arızalanır.'),
      ]), 'recall');
      const cast = api.cue(el('div', { class: 'card', style: 'padding:12px 18px;display:flex;flex-direction:column;gap:4px' }, [
        cardTitle('Campus Rooms: bileşenleri ve iki dış sistem', 'margin-bottom:2px'),
        ...COMPONENTS.map(([n, r]) => api.cue(el('div', { class: 'w6-castrow' }, [el('span', { class: 'w6-comp' }, trx(n)), el('span', {}, upper1(trx(r)))]), `component-${slug(n)}`)),
        ...OUTSIDE.map(([n, r]) => api.cue(el('div', { class: 'w6-castrow' }, [el('span', { class: 'w6-comp w6-comp--ext' }, trx(n)), el('span', {}, upper1(trx(r)))]), `outside-${slug(n)}`)),
      ]), 'components');
      const rules = api.cue(el('div', { class: 'card', style: 'padding:12px 18px;display:flex;flex-direction:column;gap:4px' }, [
        cardTitle('Bu derste kullanılan kurallar', 'margin-bottom:2px'),
        ...RULES.map(([k, t]) => api.cue(el('div', { style: 'display:grid;grid-template-columns:62px minmax(0,1fr);gap:10px;align-items:baseline;font-size:18px;line-height:1.3' }, [el('b', { style: 'color:var(--violet)' }, k), el('span', {}, t)]), `rule-${k.toLowerCase()}`)),
      ]), 'rules');
      const list = el('ol', { class: 'outcome-list', 'aria-label': 'Bu dersin sonunda şunları yapabileceksiniz', style: 'gap:10px' }, OUTCOMES.map((o, i) => el('li', { style: 'font-size:22px;padding:9px 14px' }, [el('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)), el('span', {}, o)])));
      api.cue(list, 'outcomes');
      const right = el('div', {}, [cardTitle('Bu dersin sonunda şunları yapabileceksiniz'), list]);   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { class: 'page-columns', style: 'grid-template-columns:minmax(0,1fr) 800px' }, [el('div', { style: 'display:flex;flex-direction:column;gap:12px' }, [recall, cast, rules]), right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, '5. haftadan'), el('p', {}, `Taşınanlar: ${W5_CARRIED}`),
          el('h3', {}, 'Campus Rooms: bileşenleri ve iki dış sistem'), el('ul', {}, [...COMPONENTS, ...OUTSIDE].map(([n, r]) => el('li', {}, `${trx(n)}: ${trx(r)}.`))),
          el('h3', {}, 'Bu derste kullanılan kurallar'), el('ul', {}, RULES.map(([k, t]) => el('li', {}, `${k}: ${t}`))),
        ]),
        el('div', {}, [el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), el('ol', { class: 'outcome-list' }, OUTCOMES.map((o, i) => el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, o)])))]),
      ]));
    },
  };

  // =====================================================================
  // SCENE 1 · architecture-zoom (Bridge)
  // =====================================================================
  const TRACE = AZ.request_trace;
  const NET = (h) => h.crossing === 'network';
  const shortRole = (r) => trx(r).split(' ve ')[0];
  /** Move a token along SVG paths one after another; onHop(i) runs when hop i arrives. Registered work. */
  function travelPaths(api, token, hops, onHop, per = 420) {
    if (!hops.length) return;
    if (!api.motion) { token.style.display = 'none'; hops.forEach((hp, i) => onHop && onHop(i)); return; }
    let i = 0;
    const run = () => {
      if (i >= hops.length) { token.style.display = 'none'; return; }
      const { path, reverse } = hops[i];
      const L = path.getTotalLength();
      let t0 = null;
      token.style.display = '';
      const frame = (t) => {
        if (t0 == null) t0 = t;
        const p = Math.min(1, (t - t0) / per);
        const e = p < 0.5 ? 2 * p * p : 1 - ((-2 * p + 2) ** 2) / 2;
        const pt = path.getPointAtLength(reverse ? L * (1 - e) : L * e);
        token.setAttribute('cx', pt.x); token.setAttribute('cy', pt.y);
        if (p < 1) api.raf(frame);
        else { if (onHop) onHop(i); i += 1; api.timeout(run, 90); }
      };
      api.raf(frame);
    };
    run();
  }
  const architectureZoom = {
    id: 'architecture-zoom', role: 'bridge',
    heading: '“Rezervasyon” yazan bir kutu neyi temsil eder?',
    lead: 'Campus Rooms\'un üç görünümü, her seferinde bir düzey: kim kullanıyor, neler çalışıyor ve çalışan her parçanın içinde ne var.',
    principle: 'Mimari görünümleri düzeylerini belirtmelidir; mantıksal ayrım, kendiliğinden ağ üzerinden ayrılma anlamına gelmez.',
    principleShort: 'Bir kutunun hangi düzeyde olduğunu söyleyin.',
    conditions: [
      { id: 'one-application', baseline: true, label: 'Başlangıç: tek uygulama, tek veritabanı', short: 'Tek uygulama',
        states: [
          { prompt: { question: `Bir diyagramda “${trx(AZ.question_box)}” yazan tek bir kutu var. Neyi temsil eder?`, options: ['Görünüme bağlı: her görünüm düzeyini söylemeli', 'Bir kod modülünü', 'Bir sunucuyu'] }, caption: 'Bir kutu, bir kelime. Yanıtlamadan önce, parmağınızla neyi göstereceğinizi gözünüzde canlandırın.' },
          { caption: `**1. düzey · ${lowerTr(trx(LV.context.name))}.** Rezervasyon burada ${trx(LV.context.booking_means)} demektir: kimler kullanıyor, nelere bağımlı.` },
          { caption: `**2. düzey · ${lowerTr(trx(LV.containers.name))}.** Campus Rooms'un içinde bir tarayıcı uygulaması, bir sunucu uygulaması ve bir veritabanı var. Rezervasyon burada ${trx(LV.containers.booking_means)} demektir.` },
          { caption: `**3. düzey · ${lowerTr(trx(LV.components.name))}.** Uygulamanın içinde Rezervasyon, ${trx(LV.components.booking_means)} demektir.` },
          { caption: `${ARI.name}'nin isteği: tek süreç içinde **${TRACE.hops.filter((x) => !NET(x)).length} fonksiyon çağrısı**, dışarıya **${new Set(TRACE.hops.filter(NET).map((x) => (x.from === 'Browser app' ? 'Browser app' : x.to))).size} ağ bağlantısı**.` },
          { caption: 'Beş bileşen, tek süreç. Beş mantıksal parça, beş sunucu demek değildir.', principle: true },
        ] },
      { id: 'separate-worker', label: 'Değişiklik: Bildirim kendi işleyicisinde çalışıyor', short: 'Ayrı işleyici',
        states: [
          { prompt: { question: 'Bildirim bileşeni kendi işleyici sürecine taşınıyor. Rezervasyon ve Politika için ne değişir?', options: ['Artık her birine ayrı bir sunucu gerekir', 'Mantıkları aynı kalır; yalnızca Bildirim\'in çalıştığı yer değişir', 'Artık her rezervasyon işleyiciyi bekler'] }, caption: 'Bugün beş bileşenin tümü tek bir uygulamanın içinde çalışıyor.' },
          { caption: `**Kapsayıcılar:** ikinci bir süreç ortaya çıkar: **${trx(WORKER.new_container.name)}**. ${upper1(trx(WORKER.handoff))}.` },
          { caption: '**Bileşenler:** aynı beş sorumluluk. Uygulamadan yalnızca Bildirim ayrıldı.' },
          { caption: 'Değişen, nasıl çalıştığıdır: bir süreç daha, bir devir, yeni bir arıza noktası.' },
          { caption: 'İşletim değişti. Mantık değişmedi.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const W = 1264, H = 420;
      const svg = window.VC.svg(W, H, { label: 'Üç ayrıntı düzeyinde Campus Rooms', uid: (x) => api.uid(x), class: 'w6-zoom' });
      api.cue(svg, 'views');
      svg.style.height = '444px';
      h.svg = svg;
      h.tabs = LEVELS.map((l) => api.cue(el('div', { class: 'w6-tab', role: 'listitem' }, [el('span', { class: 'w6-tab-n' }, String(l.level)), el('span', {}, trx(l.name))]), `level-${l.level}`));
      const tabs = el('div', { class: 'w6-tabs', role: 'list', 'aria-label': 'Görünümlerin düzeyleri' }, h.tabs);
      const view = (key) => { const g = s('g', { class: 'w6-view', 'data-view': key }); g.uid = svg.uid; svg.appendChild(g); return g; };
      const arw = (g, from, to, o = {}) => arrow(g, Object.assign({ from, to, kind: 'default' }, o));
      h.views = {};
      // ---- state 0: one lonely box
      const gq = view('q');
      const qb = archBox({ x: 482, y: 140, w: 300, h: 130, label: trx(AZ.question_box), en: AZ.question_box, sub: 'diyagramdaki bir kutu', cls: 'w6-ab--q' });
      gq.appendChild(qb);
      gq.appendChild(s('circle', { cx: 782, cy: 140, r: 24, class: 'w6-qmark' }));
      gq.appendChild(text(782, 149, '?', { class: 'w6-qmark-t', 'text-anchor': 'middle' }));
      h.views.q = gq;
      cueDrawing(api, gq, 'q');
      // ---- level 1: system context
      const gc = view('ctx');
      const people = LV.context.elements.filter((e) => e.kind === 'person');
      const sysEl = LV.context.elements.find((e) => e.kind === 'system');
      const extEls = LV.context.elements.filter((e) => e.kind === 'external');
      const pp = people.map((p, i) => { const g = window.VC.person({ x: 120, y: 118 + i * 172, name: `${p.name} (${p.id})`, role: trx(p.role) }); gc.appendChild(g); return g; });
      const sys = archBox({ x: 450, y: 140, w: 340, h: 140, kindLabel: 'Yazılım sistemi', label: sysEl.name, sub: trx(sysEl.role), cls: 'w6-ab--system' });
      gc.appendChild(sys);
      const exts = extEls.map((e, i) => { const g = archBox({ x: 970, y: 60 + i * 190, w: 270, h: 110, kind: 'ext', kindLabel: 'Dış sistem', label: trx(e.name), en: e.name, sub: shortRole(e.role) }); gc.appendChild(g); return g; });
      arw(gc, { x: 154, y: 104 }, { x: 450, y: 186 });
      arw(gc, { x: 154, y: 274 }, { x: 450, y: 236 });
      arw(gc, { x: 790, y: 180 }, { x: 970, y: 120 }, { label: 'kim istiyor?', labelDy: -14 });
      arw(gc, { x: 790, y: 242 }, { x: 970, y: 300 }, { label: 'e-posta gönder', labelDy: 30 });
      h.views.ctx = gc;
      cueDrawing(api, gc, 'ctx');
      h.sys = sys;
      // ---- level 2: containers (with and without the worker)
      const containersView = (key, worker) => {
        const g = view(key);
        const cEls = LV.containers.elements;
        g.appendChild(window.VC.boundary({ x: 300, y: 16, w: 660, h: 392, label: sysEl.name }));
        const pq = people.map((p, i) => { const pg = window.VC.person({ x: 112, y: 130 + i * 168, name: `${p.name} (${p.id})` }); g.appendChild(pg); return pg; });
        const br = archBox({ x: 330, y: 70, w: 230, h: 110, kindLabel: 'Kapsayıcı', label: trx(cEls[0].name).split(' '), en: cEls[0].name, lh: 25, sub: trx(cEls[0].tech) });
        const app = archBox({ x: 640, y: 70, w: 290, h: 110, kindLabel: 'Kapsayıcı', label: ['Campus Rooms', 'uygulaması'], en: 'Campus Rooms application', sub: trx(cEls[1].tech), lh: 25 });
        const db = archBox({ x: 430, y: 250, w: 220, h: 128, kind: 'store', label: trx(cEls[2].name).split(' '), en: cEls[2].name, lh: 25, sub: worker ? 'rezervasyonlar, e-postalar' : 'rezervasyonlar' });
        [br, app, db].forEach((b) => g.appendChild(b));
        const id = archBox({ x: 1000, y: 40, w: 240, h: 100, kind: 'ext', kindLabel: 'Dış sistem', label: trx(extEls[0].name), en: extEls[0].name, sub: shortRole(extEls[0].role) });
        const mail = archBox({ x: 1000, y: 280, w: 240, h: 100, kind: 'ext', kindLabel: 'Dış sistem', label: trx(extEls[1].name), en: extEls[1].name, sub: shortRole(extEls[1].role) });
        g.append(id, mail);
        arw(g, { x: 144, y: 116 }, { x: 330, y: 112 });
        arw(g, { x: 144, y: 284 }, { x: 330, y: 160 });
        arw(g, { x: 560, y: 125 }, { x: 640, y: 125 });
        arw(g, { x: 700, y: 180 }, { x: 590, y: 262 }, { label: worker ? 'ikisini de yazar' : 'okur ve yazar', labelDy: 6, labelDx: 92 });
        arw(g, { x: 930, y: 98 }, { x: 1000, y: 92 });
        let wk = null;
        if (worker) {
          wk = archBox({ x: 730, y: 256, w: 210, h: 116, kindLabel: 'Kapsayıcı', label: trx(WORKER.new_container.name).split(' '), en: WORKER.new_container.name, sub: trx(WORKER.new_container.tech), cls: 'w6-ab--new', lh: 25 });
          g.appendChild(wk);
          arw(g, { x: 730, y: 314 }, { x: 650, y: 314 }, { kind: 'accent' });
          arw(g, { x: 940, y: 322 }, { x: 1000, y: 328 });
        } else arrow(g, { from: { x: 905, y: 180 }, via: [{ x: 905, y: 330 }], to: { x: 1000, y: 330 } });
        g.app = app; g.worker = wk; g.db = db;
        h.views[key] = g;
        cueDrawing(api, g, key);
        return g;
      };
      containersView('con', false);
      containersView('conW', true);
      // ---- level 3: components (with and without the worker)
      const COMP = LV.components.elements.map((c) => c.name);   // Booking, Policy, Room Catalog, Notification, Storage
      const componentsView = (key, worker) => {
        const g = view(key);
        g.appendChild(window.VC.boundary({ x: 262, y: 12, w: 548, h: worker ? 300 : 400, label: 'Campus Rooms uygulaması' }));
        if (worker) {
          const wb = window.VC.boundary({ x: 262, y: 322, w: 548, h: 90, label: trx(WORKER.new_container.name) });
          wb.classList.add('w6-boundary--new');
          g.appendChild(wb);
        }
        const id = archBox({ x: 20, y: 26, w: 200, h: 92, kind: 'ext', kindLabel: 'Dış sistem', label: trx(extEls[0].name), en: extEls[0].name });
        const br = archBox({ x: 20, y: 150, w: 200, h: 92, kindLabel: 'Kapsayıcı', label: trx(LV.containers.elements[0].name).split(' '), en: LV.containers.elements[0].name });
        const bk = archBox({ x: 300, y: 150, w: 190, h: 92, label: trx(COMP[0]), en: COMP[0], cls: 'w6-ab--hub' });
        const col = {};
        const ys = { Policy: 48, 'Room Catalog': 122, Storage: 196, Notification: worker ? 340 : 270 };
        const cyOf = (n) => ys[n] + 30;
        ['Policy', 'Room Catalog', 'Storage', 'Notification'].forEach((n) => { col[n] = archBox({ x: 560, y: ys[n], w: 230, h: 60, label: trx(n), en: n }); });
        const db = archBox({ x: 900, y: 150, w: 220, h: 110, kind: 'store', label: trx(LV.containers.elements[2].name).split(' '), en: LV.containers.elements[2].name, sub: worker ? 'bekleyen e-posta dâhil' : '' });
        const mail = archBox({ x: 900, y: 318, w: 240, h: 88, kind: 'ext', kindLabel: 'Dış sistem', label: trx(extEls[1].name), en: extEls[1].name });
        [id, br, bk, ...Object.values(col), db, mail].forEach((b) => g.appendChild(b));
        const ny = cyOf('Notification');
        const hops = {
          1: arw(g, { x: 220, y: 196 }, { x: 300, y: 196 }),
          2: arrow(g, { from: { x: 395, y: 150 }, via: [{ x: 395, y: 72 }], to: { x: 220, y: 72 } }),
          3: arw(g, { x: 490, y: 168 }, { x: 560, y: cyOf('Policy') }),
          4: arw(g, { x: 490, y: 212 }, { x: 560, y: cyOf('Storage') }),
          5: arw(g, { x: 790, y: cyOf('Storage') }, { x: 900, y: 205 }),
        };
        arw(g, { x: 490, y: 186 }, { x: 560, y: cyOf('Room Catalog') }, { cls: 'w6-faint' });   // Room Catalog: not on this request's path
        if (worker) hops[6] = arw(g, { x: 1000, y: 262 }, { x: 790, y: ny - 14 }, { label: 'bekleyen e-postayı okur', labelAt: 0, labelDx: 104, labelDy: 32 });
        else hops[6] = arw(g, { x: 490, y: 230 }, { x: 560, y: ny });
        hops[7] = arw(g, { x: 790, y: ny + 8 }, { x: 900, y: 362 });
        // number badges on each hop of the trace, on the hop's line
        const mid = (a, t = 0.5) => [a.from.x + (a.to.x - a.from.x) * t, a.from.y + (a.to.y - a.from.y) * t];
        const at = { 1: mid(hops[1]), 2: [307, 72], 3: mid(hops[3]), 4: mid(hops[4]), 5: mid(hops[5]), 6: mid(hops[6], worker ? 0.72 : 0.5), 7: mid(hops[7]) };
        g.badges = {};
        TRACE.hops.forEach((hp) => {
          const net = worker && hp.n === 6 ? true : NET(hp);
          const b = s('g', { class: `w6-hopbadge ${net ? 'is-net' : 'is-call'} rv rv--scale` });
          b.appendChild(s('circle', { cx: at[hp.n][0], cy: at[hp.n][1], r: 15 }));
          b.appendChild(text(at[hp.n][0], at[hp.n][1] + 6, String(hp.n), { 'text-anchor': 'middle' }));
          g.appendChild(b);
          api.cue(b, `${key}-hop-${hp.n}`);
          g.badges[hp.n] = b;
          hops[hp.n].net = net;
        });
        g.hops = hops;
        g.col = col; g.bk = bk;
        h.views[key] = g;
        cueDrawing(api, g, key);
        return g;
      };
      componentsView('cmp', false);
      componentsView('cmpW', true);
      h.token = s('circle', { r: 10, class: 'w6-token', cx: 0, cy: 0 });
      h.token.style.display = 'none';
      svg.appendChild(h.token);
      // ---- bottom: what the word means here, the legend, and the comparison of the changed condition
      h.meansT = el('p', { class: 'w6-means' });
      h.boundT = el('p', { class: 'w6-bound' });
      h.c4 = el('p', { class: 'w6-c4 rv rv--rise' }, [el('b', {}, 'C4 kapsayıcısı: '), lower1(trx(LV.containers.note))]);
      h.means = api.cue(el('div', { class: 'card w6-means-card' }, [cardTitle(`Bu görünümde “${trx(AZ.question_box)}” ne demek`, 'margin-bottom:2px;font-size:16px'), h.meansT, h.boundT, h.c4]), 'means');
      h.legend = api.cue(el('div', { class: 'card w6-legend-card' }, [
        cardTitle('Görünümler nasıl okunur', 'margin-bottom:4px;font-size:16px'),
        el('div', { class: 'w6-lg' }, [el('span', { class: 'w6-lg-line w6-lg-line--call' }), 'tek süreç içinde bir fonksiyon çağrısı']),
        el('div', { class: 'w6-lg' }, [el('span', { class: 'w6-lg-line w6-lg-line--net' }), 'ağ üzerinden bir bağlantı']),
        el('div', { class: 'w6-lg' }, [el('span', { class: 'w6-lg-box' }), 'kesikli çerçeve: bu görünümün yakınlaştığı parça']),
      ]), 'legend');
      const lst = (title, items, kind) => el('div', { class: `w6-cmp-col w6-cmp-col--${kind}` }, [el('div', { class: 'w6-cmp-h' }, title), el('ul', {}, items.map((t) => el('li', {}, trx(t))))]);
      h.compare = api.cue(el('div', { class: 'card w6-compare rv rv--rise', 'data-cond': 'separate-worker' }, [
        lst('Değişen: nasıl çalıştığı', WORKER.changed_operationally, 'warn'), lst('Aynı kalan: ne yaptığı', WORKER.same_logically, 'ok'),
      ]), 'compare');
      h.bottom = el('div', { class: 'w6-zoom-bottom' }, [h.means, h.legend]);
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;gap:8px' }, [tabs, svg, el('div', { style: 'position:relative;flex:1;min-height:0' }, [h.bottom, h.compare])]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, base = view.conditionId === 'one-application';
      const v = base ? ['q', 'ctx', 'con', 'cmp', 'cmp', 'cmp'][st] : ['cmp', 'conW', 'cmpW', 'cmpW', 'cmpW'][st];
      Object.entries(h.views).forEach(([k, g]) => { g.style.display = k === v ? '' : 'none'; });
      const lvl = { q: 0, ctx: 1, con: 2, conW: 2, cmp: 3, cmpW: 3 }[v];
      h.tabs.forEach((t, i) => { t.classList.toggle('is-now', i + 1 === lvl); t.classList.toggle('is-done', i + 1 < lvl); });
      const lv = LEVELS[lvl - 1];
      h.meansT.textContent = lv ? upper1(trx(lv.booking_means)) : 'Bir kutu, bir kelime; yanında düzey yazmıyor.';
      h.boundT.textContent = lv ? `Bu görünümün sınırı: ${trx(lv.boundary)}.` : '';
      showIf(h.c4, lvl === 2);
      const showCompare = !base && st >= 3;
      showIf(h.compare, showCompare);
      h.bottom.style.visibility = showCompare ? 'hidden' : '';
      // the trace of one request, in the components view
      ['cmp', 'cmpW'].forEach((k) => {
        const g = h.views[k];
        Object.values(g.hops).forEach((a) => { a.classList.remove('w6-hop--net', 'w6-hop--call'); a.path.setAttribute('marker-end', `url(#${h.svg.uid('arrow-default')})`); });
        Object.values(g.badges).forEach((b) => showIf(b, false));
        Object.values(g.col).concat([g.bk]).forEach((b) => b.classList.remove('is-focus'));
      });
      const g = h.views[v];
      const tracing = (base && st >= 4) || (!base && st >= 2 && v === 'cmpW');
      if (tracing) {
        const order = TRACE.hops.map((hp) => hp.n);
        const light = (n) => {
          const a = g.hops[n];
          a.classList.add(a.net ? 'w6-hop--net' : 'w6-hop--call');
          a.path.setAttribute('marker-end', `url(#${h.svg.uid(a.net ? 'arrow-accent' : 'arrow-ok')})`);
          showIf(g.badges[n], true);
        };
        const animateNow = api.motion && ((base && st === 4) || (!base && st === 2));
        if (animateNow) travelPaths(api, h.token, order.map((n) => ({ path: g.hops[n].path, reverse: false })), (i) => light(order[i]), 380);
        else order.forEach(light);
      }
      if (!base && st === 1) glow(api, h.views.conW.worker, GOLD, 2);
      if (!base && st === 0) focusIf(h.views.cmp.col.Notification, true);
      // a controlled zoom: the next view grows out of the box it details
      const ZOOM = { ctx: { from: 'q', origin: [632, 212], start: 'translate(0px,0px) scale(0.55)' },
        con: { from: 'ctx', origin: [630, 212], start: 'translate(-10px,-2px) scale(0.5)' },
        cmp: { from: 'con', origin: [536, 212], start: 'translate(249px,-87px) scale(0.42)' } };
      const z = ZOOM[v];
      if (api.motion && z && h.prev === z.from && base) {
        g.style.transformOrigin = `${z.origin[0]}px ${z.origin[1]}px`;
        api.animate(g, [{ transform: z.start, opacity: 0.15 }, { transform: 'translate(0px,0px) scale(1)', opacity: 1 }], { duration: 760, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' });
      }
      h.prev = v;
    },
    print: [
      { title: '1. düzey · sistem bağlamı: dışarıdan görünen hâliyle sistemin tamamı', condition: 'one-application', state: 1, note: `Rezervasyon burada ${trx(LV.context.booking_means)} demektir. Kişiler: ${listAnd(people6(LV))}. Dış sistemler: ${LV.context.elements.filter((e) => e.kind === 'external').map((e) => `${trx(e.name)} (${trx(e.role)})`).join('; ')}.` },
      { title: '2. düzey · kapsayıcılar: neler çalışıyor, neler veri saklıyor', condition: 'one-application', state: 2, note: `Rezervasyon burada ${trx(LV.containers.booking_means)} demektir. ${LV.containers.elements.map((e) => `${trx(e.name)}: ${trx(e.role)} (${trx(e.tech)})`).join('; ')}. ${trx(LV.containers.note)}` },
      { title: '3. düzey · bileşenler: uygulamanın içinde izlenen tek bir istek', condition: 'one-application', state: 5, principle: true, note: `Rezervasyon burada ${trx(LV.components.booking_means)} demektir. ${ARI.name}'nin isteğinin numaralı adımları: ${TRACE.hops.map((x) => `${x.n}. ${trx(x.from)} → ${trx(x.to)} (${trx(x.crossing)})`).join('; ')}. Kısaca: ${trx(TRACE.summary)}. Düz oklar tek süreç içindeki fonksiyon çağrılarıdır; kesikli oklar ağdan geçer.` },
      { title: `Değişiklik: ikinci bir süreç olarak ${lowerTr(trx(WORKER.new_container.name))}`, condition: 'separate-worker', state: 3, note: `${upper1(trx(WORKER.change))}. ${upper1(trx(WORKER.handoff))}. Çalışma biçiminde değişenler: ${WORKER.changed_operationally.map((x) => lower1(trx(x))).join('; ')}. Yaptığı işte aynı kalanlar: ${WORKER.same_logically.map((x) => lower1(trx(x))).join('; ')}.` },
    ],
  };
  function people6(lv) { return lv.context.elements.filter((e) => e.kind === 'person').map((p) => `${p.name} (${p.id}, ${trx(p.role)})`); }

  // =====================================================================
  // SCENE 2 · request-journey (Anchor)
  // =====================================================================
  const STEPS = RJ.steps;
  const SEQ_PARTS = [];
  STEPS.forEach((st) => [st.from, st.to].forEach((p) => { if (!SEQ_PARTS.includes(p)) SEQ_PARTS.push(p); }));
  const MS_OF = (n) => STEPS.find((x) => x.n === n).illustrative_ms;
  const WAIT_STEPS = RJ.user_waits_for_steps;
  const WAIT_TOTAL = WAIT_STEPS.reduce((t, n) => t + (MS_OF(n) || 0), 0);
  const OUT = RJ.outage;
  const stepLabel = (n) => { const st = STEPS.find((x) => x.n === n); return `${n} · ${trx(st.label)}`; };
  /** A sequence diagram: one lifeline per part, messages added by the scene. */
  function seqDiagram(api, prefix, label, opts = {}) {
    const W = opts.W || 820, H = opts.H || 680, PARTS = opts.parts || SEQ_PARTS, M = opts.margin || 60, HW = opts.headW || 112;
    const svg = window.VC.svg(W, H, { label, uid: (x) => api.uid(`${prefix}${x}`), class: 'w6-seq' });
    const gap = (W - 2 * M) / (PARTS.length - 1);
    const X = {}; PARTS.forEach((p, i) => { X[p] = M + i * gap; });
    const head = {};
    PARTS.forEach((p) => svg.appendChild(s('line', { x1: X[p], y1: 62, x2: X[p], y2: H - 6, class: 'w6-life' })));
    const bars = s('g', {}); svg.appendChild(bars);
    const layer = s('g', {}); layer.uid = svg.uid; svg.appendChild(layer);
    PARTS.forEach((p) => {
      const g = s('g', { class: 'w6-seq-head fx' });
      g.appendChild(s('rect', { x: X[p] - HW / 2, y: 6, width: HW, height: 56, rx: 10 }));
      const lines = trx(p).split(' ');   // one word per line: the head stays narrow
      lines.forEach((ln, i) => g.appendChild(text(X[p], lines.length > 1 ? 30 + i * 19 : 40, ln, { class: 'w6-seq-hl', 'text-anchor': 'middle' })));
      svg.appendChild(g);
      head[p] = g;
      api.cue(g, `${prefix}part-${slug(p)}`);
    });
    const d = { svg, X, head, layer, bars, items: [], W, H };
    /** One message; shown from state `from` on. */
    d.msg = (from, to, y, lbl, o = {}) => {
      const x1 = X[from], x2 = X[to], right = x2 > x1;
      const a = arrow(layer, { from: { x: x1 + (right ? 7 : -7), y }, to: { x: x2 + (right ? -7 : 7), y }, label: lbl, kind: o.kind || 'default', dashed: o.dashed,
        labelAt: right ? 0 : 1, labelDx: 10, labelDy: -15, labelAnchor: 'start', cls: `rv rv--draw ${o.cls || ''}` });
      d.items.push({ node: a, from: o.at, until: o.until });
      if (o.cue) api.cue(a, `${prefix}${o.cue}`);
      return a;
    };
    d.bar = (part, y1, y2, cls, at, until) => {
      const r = s('rect', { x: X[part] - 7, y: y1, width: 14, height: y2 - y1, rx: 4, class: `w6-act ${cls || ''} rv` });
      bars.appendChild(r);
      d.items.push({ node: r, from: at, until });
      return r;
    };
    d.note = (x, y, str, cls, at, until, anchor, cue) => {
      const t = s('g', { class: 'rv rv--rise' }, [text(x, y, str, { class: `w6-svg-note ${cls || ''}`, 'text-anchor': anchor || 'middle' })]);
      layer.appendChild(t);
      if (cue) api.cue(t, `${prefix}${cue}`);
      d.items.push({ node: t, from: at, until });
      return t;
    };
    d.x = (x, y, at) => { const m = s('g', { class: 'rv rv--scale' }, [window.VC.markX(x, y, 11)]); layer.appendChild(m); d.items.push({ node: m, from: at }); return m; };
    d.apply = (st) => d.items.forEach((it) => showIf(it.node, st >= it.from && (it.until == null || st <= it.until)));
    return d;
  }
  const requestJourney = {
    id: 'request-journey', role: 'anchor',
    heading: 'Tek bir isteği gerçek sınırlardan geçerken izleyin',
    lead: `${ARI.name} (${ARI.id}), ${RJ.request.room} odasını ${RJ.request.start}–${RJ.request.end} için rezerve ediyor. ${RJ.request_id} isteği yedi parçadan geçiyor. Her adımda sorun: ${ARI.name} neyi bekliyor?`,
    principle: 'Etkileşimin yapısı, hangi hataların hangi kullanıcı vaatlerini etkilediğini belirler.',
    principleShort: 'Neyi beklediğiniz, hangi hataların size ulaşacağını belirler.',
    conditions: [
      { id: 'normal-day', baseline: true, label: 'Başlangıç: her parça yanıt veriyor', short: 'Normal gün',
        states: [
          { prompt: { question: `${ARI.name}, Rezerve et düğmesine basıyor. Onaylandı yanıtını görmeden önce hangi adımlar bitmeli?`, options: ['Yalnızca Depolama: rezervasyonu o tutar', 'E-posta dâhil her adım', 'Kimlik, Politika ve Depolama, sonra yanıt'] }, caption: `Tek bir istek: ${RJ.request_id}. Düz oklar yanıtı bekletir; kesikli oklar bekletmez.` },
          { caption: `**1 · Gönder.** ${ARI.name}'nin tarayıcısı ${RJ.request_id} isteğini Rezervasyon bileşenine yollar. ${ARI.name} artık bekliyor.` },
          { caption: `**2 · Kimlik servisi** kimin istediğini doğrular: bu örnekte ${MS_OF(2)} ms. ${ARI.name} hâlâ bekliyor.` },
          { caption: `**3 · Politika** süreyi ve aralığı denetler: ${MS_OF(3)} ms.` },
          { caption: `**4 · Depolama** yetkili kararı verir: çakışma yok, **${BK.id}** Onaylandı olarak saklanır. ${MS_OF(4)} ms.` },
          { caption: `**5 · Onaylandı** yanıtı ${ARI.name}'ye ulaşır: toplam ${WAIT_TOTAL} ms; değerlerin hepsi örnektir. ${ARI.name} 1–5 arası adımları bekledi.` },
          { caption: `**6 ·** Yanıttan sonra Rezervasyon bileşeni **${N1.id}** bildirimini bekleyen iş olarak kaydeder. ${ARI.name} bunu beklemez.` },
          { caption: `**7 ·** Bildirim bileşeni ${N1.id} bildirimini e-posta hizmetine verir: teslim sonra gerçekleşir.` },
          { caption: '1–5 arası adımlar yanıtı bekletir. 6. ve 7. adımlar yanıttan sonra sürer.' },
        ] },
      { id: 'wait-for-email', label: 'Değişiklik: e-posta hizmeti kapalı, önce e-posta', short: 'Kapalı · önce e-posta',
        states: [
          { prompt: { question: `E-posta hizmeti çalışmıyor. Bu tasarım, yanıt vermeden önce e-postayı gönderiyor. ${ARI.name} ne görür?`, options: ['Yanıt yok: bilinmeyen sonuç', 'Biraz gecikmeyle Onaylandı', 'Açık bir Reddedildi'] }, caption: 'Aynı istek. Tek değişiklik: e-posta artık yanıttan önce geliyor.' },
          { caption: `1–4 arası adımlar başarılı: **${trx(OUT.wait_for_email.storage)}** olarak saklandı.` },
          { caption: 'Rezervasyon bileşeni şimdi e-postayı bekliyor; e-posta hizmeti ise hiç yanıt vermiyor.' },
          { caption: `${ARI.name}'nin tarayıcısı beklemeyi bırakır: **${trx(OUT.wait_for_email.user_sees)}**. Depolama'da ise hâlâ Onaylandı yazıyor.` },
          { caption: `E-posta kesintisi, rezervasyon yanıtına kadar ulaştı: ${trx(OUT.wait_for_email.consequence)}.`, principle: true },
        ] },
      { id: 'record-separately', label: 'Değişiklik: e-posta hizmeti kapalı, e-posta bekleyen iş', short: 'Kapalı · bekleyen iş',
        states: [
          { prompt: { question: `Aynı kesinti. Rezervasyon bileşeni önce yanıt veriyor, e-postayı bekleyen iş olarak kaydediyor. ${ARI.name} ne görür?`, options: ['Yanıt yok: bilinmeyen sonuç', 'Onaylandı; e-posta hâlâ bekliyor', 'E-posta hizmeti dönene kadar Reddedildi'] }, caption: 'Aynı kesinti. 1–7 arası adımlar normal gündeki gibi.' },
          { caption: `1–5 arası adımlar her zamanki gibi: **${trx(OUT.record_separately.user_sees)}**.` },
          { caption: `**6 ·** ${N1.id}, yanıttan sonra bekleyen iş olarak kaydedilir.` },
          { caption: `**7 ·** Teslim başarısız: e-posta hizmeti çalışmıyor. ${N1.id}, başarısız denemesiyle birlikte beklemede kalır.` },
          { caption: `Ek sorumluluk: ${trx(OUT.record_separately.extra_responsibility)}.` },
          { caption: 'Aynı arıza, iki tasarım: biri rezervasyon vaadini bozar, öbürü yalnızca e-postayı geciktirir.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const Y = { s1: 104, s2: 150, r2: 176, s3: 214, r3: 238, s4: 282, r4: 306, s5: 352, div: 384, s6: 432, s7: 492, note: 540 };
      const unavailable = (d) => {
        const hd = d.head['Mail provider'];
        const b = window.VC.badge({ x: d.X['Mail provider'], y: 76, label: 'çalışmıyor', kind: 'bad' });
        b.classList.add('w6-badge-small');
        hd.appendChild(b);
      };
      const base = (d, at, opts = {}) => {   // steps 1 to 4 with their returns
        d.msg('Browser', 'Booking', Y.s1, stepLabel(1), { at: at[1], cue: 'step-1' });
        d.msg('Booking', 'Identity', Y.s2, stepLabel(2), { at: at[2], cue: 'step-2' });
        d.msg('Identity', 'Booking', Y.r2, '', { at: at[2], dashed: true, cls: 'w6-ret' });
        d.msg('Booking', 'Policy', Y.s3, stepLabel(3), { at: at[3], cue: 'step-3' });
        d.msg('Policy', 'Booking', Y.r3, '', { at: at[3], dashed: true, cls: 'w6-ret' });
        d.msg('Booking', 'Storage', Y.s4, stepLabel(4), { at: at[4], cue: 'step-4' });
        d.msg('Storage', 'Booking', Y.r4, `${BK.id} saklandı`, { at: at[4], dashed: true, kind: 'ok', cls: 'w6-ret' });
        if (opts.answer !== false) {
          d.msg('Booking', 'Browser', Y.s5, stepLabel(5), { at: at[5], kind: 'ok', cue: 'step-5' });
          const line = s('g', { class: 'rv' }, [s('line', { x1: 20, y1: Y.div, x2: d.W - 20, y2: Y.div, class: 'w6-div' }), text(d.W - 24, Y.div - 8, `${ARI.name} yanıtı aldı`, { class: 'w6-div-t', 'text-anchor': 'end' })]);
          d.layer.appendChild(line); d.items.push({ node: line, from: at[5] });
        }
      };
      // baseline: a normal day
      const dN = seqDiagram(api, 'n-', `${RJ.request_id} isteğinin normal bir gündeki sırası`);
      dN.bar('Browser', Y.s1, Y.s5, 'w6-act--wait', 1, 4);
      dN.bar('Browser', Y.s1, Y.s5, 'w6-act--done', 5);
      dN.bar('Booking', Y.s1, Y.s5, '', 1);
      base(dN, { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5 });
      dN.msg('Booking', 'Notification', Y.s6, stepLabel(6), { at: 6, dashed: true, kind: 'accent', cue: 'step-6' });
      dN.msg('Notification', 'Mail provider', Y.s7, stepLabel(7), { at: 7, dashed: true, kind: 'accent', cue: 'step-7' });
      dN.note(dN.X['Mail provider'] - 6, Y.s7 + 34, `${N1.id} teslim edildi`, 'w6-svg-note--ok', 7, null, 'end', 'delivered');
      dN.svg.setAttribute('data-cond', 'normal-day');
      // changed: the email before the answer
      const dW = seqDiagram(api, 'w-', `${RJ.request_id} isteğinin sırası: e-posta yanıttan önce geliyor ve e-posta hizmeti çalışmıyor`);
      unavailable(dW);
      dW.bar('Browser', Y.s1, 440, 'w6-act--wait', 1, 2);
      dW.bar('Browser', Y.s1, 460, 'w6-act--lost', 3);
      dW.bar('Booking', Y.s1, 470, '', 1);
      base(dW, { 1: 1, 2: 1, 3: 1, 4: 1 }, { answer: false });
      dW.msg('Booking', 'Notification', Y.s5, '5 · önce e-postayı gönder', { at: 2, cue: 'email-first' });
      dW.msg('Notification', 'Mail provider', 400, '6 · şimdi gönder', { at: 2, kind: 'bad', dashed: true, cue: 'deliver-now' });
      dW.x(dW.X['Mail provider'] - 18, 400, 2);
      dW.note(dW.X.Browser + 14, 488, `zaman aşımı: ${trx(OUT.wait_for_email.user_sees)}`, 'w6-svg-note--bad', 3, null, 'start', 'timeout');
      dW.note(dW.X.Booking + 14, 520, `${BK.id} saklandı, ama hiçbir yanıt gönderilmedi`, 'w6-svg-note--warn', 4, null, 'start', 'no-answer');
      dW.svg.setAttribute('data-cond', 'wait-for-email');
      // changed: record the email as pending work
      const dR = seqDiagram(api, 'r-', `${RJ.request_id} isteğinin sırası: e-posta bekleyen iş ve e-posta hizmeti çalışmıyor`);
      unavailable(dR);
      dR.bar('Browser', Y.s1, Y.s5, 'w6-act--done', 1);
      dR.bar('Booking', Y.s1, Y.s5, '', 1);
      base(dR, { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 });
      dR.msg('Booking', 'Notification', Y.s6, stepLabel(6), { at: 2, dashed: true, kind: 'accent', cue: 'pending' });
      dR.msg('Notification', 'Mail provider', Y.s7, stepLabel(7), { at: 3, dashed: true, kind: 'bad', cue: 'deliver-fails' });
      dR.x(dR.X['Mail provider'] - 18, Y.s7, 3);
      dR.note(dR.X.Notification + 8, Y.note, `${N1.id} bekliyor: yeniden deneme planlandı`, 'w6-svg-note--warn', 3, null, 'end', 'pending-note');
      dR.svg.setAttribute('data-cond', 'record-separately');
      h.diagrams = { 'normal-day': dN, 'wait-for-email': dW, 'record-separately': dR };
      const left = el('div', { style: 'position:relative;min-width:0' }, [dN.svg, dW.svg, dR.svg]);
      // right column: the request, what Ari waits for, the screen, the stored booking, the pending email
      h.barFill = WAIT_STEPS.filter((n) => MS_OF(n)).map((n) => {
        const seg = el('span', { class: `w6-seg w6-seg--${n}`, style: `flex:0 0 ${(MS_OF(n) / WAIT_TOTAL) * 62}%` });
        seg.n = n; return seg;
      });
      h.barWait = el('span', { class: 'w6-seg w6-seg--hang', style: 'flex:1 1 auto' });
      const bar = el('div', { class: 'w6-bar', role: 'img', 'aria-label': `${ARI.name} neyi bekliyor, örnek milisaniyelerle` }, [...h.barFill, h.barWait]);
      h.waitRows = WAIT_STEPS.filter((n) => MS_OF(n)).map((n) => {
        const st = STEPS.find((x) => x.n === n);
        const who = n === 5 ? 'yanıtın dönüş yolu' : trx(st.to);
        const r = el('div', { class: 'w6-wrow rv' }, [el('span', { class: `w6-wkey w6-seg--${n}` }), el('span', {}, `${n} · ${who}`), el('b', {}, `${MS_OF(n)} ms`)]);
        r.n = n; return r;
      });
      h.waitTotal = el('div', { class: 'w6-wtotal' });
      h.hangRow = el('div', { class: 'w6-wrow w6-wrow--hang rv' }, [el('span', { class: 'w6-wkey w6-seg--hang' }), el('span', {}, 'e-posta hizmeti bekleniyor'), el('b', {}, 'yanıt yok')]);
      const waitCard = api.cue(el('div', { class: 'card w6-waitcard' }, [
        el('div', { style: 'display:flex;gap:10px;align-items:center;margin-bottom:2px' }, [api.cue(chip(RJ.request_id, 'accent', { style: 'font-size:17px;padding:1px 12px' }), 'request'), cardTitle(`${ARI.name} neyi bekliyor`, 'margin-bottom:0;font-size:15px'), el('span', { class: 'example-tag', style: 'margin-left:auto' }, 'örnek ms')]),
        bar, ...h.waitRows, h.hangRow, h.waitTotal,
      ]), 'waits');
      h.screen = bookingScreen(api, { who: `${ARI.name} (${ARI.id})`, room: RJ.request.room, start: RJ.request.start, end: RJ.request.end, cue: 'screen', cls: 'w6-screen--small' });
      h.dbRow = el('p', { class: 'w6-stored-row' });
      h.db = api.cue(el('div', { class: 'card w6-stored w6-stored--small' }, [el('span', { class: 'w6-db-ico', 'aria-hidden': 'true' }), el('div', {}, [cardTitle('Rezervasyon veritabanı', 'margin-bottom:0;font-size:14px'), h.dbRow])]), 'stored');
      h.nRow = el('p', { class: 'w6-stored-row' });
      h.nSupport = el('p', { class: 'w6-support rv rv--rise' }, [chip('destek görüyor', 'warn', { style: 'font-size:14px;padding:1px 10px' }), ` ${trx(OUT.record_separately.support_sees)}`]);
      h.notif = api.cue(el('div', { class: 'card w6-notif' }, [cardTitle('Bekleyen bildirimler', 'margin-bottom:0;font-size:14px'), h.nRow, h.nSupport]), 'notifications');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, [waitCard, h.screen, h.db, h.notif]);
      right.style.cssText += ';min-height:0;overflow:hidden';
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:820px minmax(0,1fr);grid-template-rows:minmax(0,1fr);gap:16px' }, [left, right]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, c = view.conditionId;
      const d = h.diagrams[c];
      d.apply(st);
      // how far the request has come, per condition
      let reached;   // highest step number done
      if (c === 'normal-day') reached = st;
      else if (c === 'wait-for-email') reached = st >= 1 ? 4 : 0;
      else reached = st >= 1 ? 5 + Math.max(0, st - 1) : 0;
      h.barFill.forEach((seg) => seg.classList.toggle('is-on', seg.n <= reached));
      h.waitRows.forEach((r) => { showIf(r, r.n <= reached); focusIf(r, c === 'normal-day' && r.n === st); });
      const hang = c === 'wait-for-email' && st >= 2;
      h.barWait.classList.toggle('is-on', hang);
      showIf(h.hangRow, hang);
      const sofar = WAIT_STEPS.filter((n) => n <= Math.min(reached, 5)).reduce((t, n) => t + (MS_OF(n) || 0), 0);
      h.waitTotal.textContent = hang ? `${sofar} ms, sonra zaman aşımına kadar bekleme` : reached >= 5 ? `${ARI.name} toplam ${WAIT_TOTAL} ms bekledi` : reached >= 1 ? `şimdiye kadar ${sofar} ms` : 'henüz gönderilmedi';
      // the screen
      if (reached === 0) h.screen.setStatus('idle', 'Rezervasyona hazır', '');
      else if (c === 'wait-for-email') {
        if (st >= 3) h.screen.setStatus('unknown', trx(OUT.wait_for_email.user_sees), 'Zaman aşımından önce yanıt gelmedi');
        else h.screen.setStatus('wait', 'Gönderiliyor…', st >= 2 ? 'hâlâ bekliyor' : '');
      } else if (reached >= 5) h.screen.setStatus('ok', `Onaylandı · ${BK.id}`, `${BK.room_id}, ${span(BK.start, BK.end)}`);
      else h.screen.setStatus('wait', 'Gönderiliyor…', '');
      // stored booking and pending email
      const stored = reached >= 4;
      h.dbRow.replaceChildren(...(stored ? [el('b', {}, BK.id), ` · ${BK.room_id} · ${span(BK.start, BK.end)} · `, el('b', { class: 'ok' }, trx(BK.state))] : [el('span', { class: 'muted' }, 'bu istek için henüz hiçbir şey saklanmadı')]));
      let nState = null;
      if (c === 'normal-day') nState = st >= 7 ? 'Delivered' : st >= 6 ? 'Pending' : null;
      else if (c === 'record-separately') nState = st >= 3 ? 'Pending · attempt 1 failed · retry scheduled' : st >= 2 ? 'Pending' : null;
      else nState = st >= 2 ? 'not recorded: the email is part of the request' : null;
      h.nRow.replaceChildren(...(nState ? [el('b', {}, N1.id), ` (${N1.for}) · `, el('b', { class: nState === 'Delivered' ? 'ok' : nState.startsWith('not') ? 'bad' : 'warn' }, trx(nState))] : [el('span', { class: 'muted' }, 'henüz yok')]));
      showIf(h.nSupport, c === 'record-separately' && st >= 4);
      focusIf(h.notif, c === 'record-separately' && st >= 3 && st <= 4);
      focusIf(h.db, (c === 'normal-day' && st === 4) || (c === 'wait-for-email' && st === 3));
      if (c === 'normal-day' && st >= 1 && st <= 7) {
        const part = { 1: 'Booking', 2: 'Identity', 3: 'Policy', 4: 'Storage', 5: 'Browser', 6: 'Notification', 7: 'Mail provider' }[st];
        Object.entries(d.head).forEach(([p, g]) => g.classList.toggle('is-focus', p === part));
      } else Object.values(d.head).forEach((g) => g.classList.remove('is-focus'));
      if (c === 'wait-for-email' && st === 3) glow(api, h.screen, RED, 1);
      if ((c === 'normal-day' && st === 5) || (c === 'record-separately' && st === 1)) glow(api, h.screen, GREEN, 1);
    },
    print: [
      { title: 'Normal bir gün: 1–5 arası adımlar yanıtı bekletir, 6 ve 7 yanıttan sonra gelir', condition: 'normal-day', state: 8, note: `${STEPS.map((x) => `${x.n}. ${trx(x.from)} → ${trx(x.to)}: ${trx(x.label)}${x.blocking ? `, ${ARI.name} bekliyor` : ', yanıttan sonra'}${x.illustrative_ms != null ? ` (${x.illustrative_ms} ms)` : ''}`).join('; ')}. ${upper1(trx(RJ.note))}.` },
      { title: 'E-posta hizmeti çalışmıyor ve e-posta yanıttan önce geliyor', condition: 'wait-for-email', state: 4, principle: true, note: `${upper1(trx(RJ.changed_condition.design_wait_for_email))}. Depolama'daki kayıt: ${trx(OUT.wait_for_email.storage)}; ${trx(OUT.wait_for_email.consequence)}.` },
      { title: 'E-posta hizmeti çalışmıyor; e-posta bekleyen iş olarak kaydediliyor', condition: 'record-separately', state: 5, principle: true, note: `${upper1(trx(RJ.changed_condition.design_record_separately))}. ${upper1(trx(OUT.record_separately.notification))}. Desteğin gördüğü: ${trx(OUT.record_separately.support_sees)}.` },
    ],
  };

  // =====================================================================
  // SCENE 3 · monolith-and-services (Bridge)
  // =====================================================================
  const ALT = MS.alternatives;
  const CC3 = MS.changed_condition;
  /** One architecture drawing: 'modular' | 'services' | 'targeted'. */
  function altDrawing(api, kind, cue) {
    const W = 616, H = 252;
    const svg = window.VC.svg(W, H, { label: `${trx(ALT[kind].name)}: çizim`, uid: (x) => api.uid(`${kind}-${x}`), class: 'w6-alt' });
    const lay = s('g', {}); lay.uid = svg.uid; svg.appendChild(lay);
    const h = { svg, nodes: {} };
    const mod = (name, x, y, w, hgt, extra) => { const g = archBox({ x, y, w, h: hgt, label: w < 120 ? trx(name).split(' ') : trx(name), en: name, lh: 19, cls: `w6-mod${extra ? ` ${extra}` : ''}` }); lay.appendChild(g); h.nodes[name] = g; return g; };
    if (kind === 'modular' || kind === 'targeted') {
      const names = kind === 'modular' ? ALT.modular.parts : ALT.targeted.parts;
      const appW = kind === 'modular' ? 596 : 436;
      const box = s('g', { class: 'w6-deploy' }, [s('rect', { x: 10, y: 22, width: appW, height: 148, rx: 16 }), text(26, 46, kind === 'modular' ? 'Uygulama · 1 dağıtım birimi' : 'Uygulama', { class: 'w6-deploy-t' })]);
      lay.appendChild(box);
      const mw = kind === 'modular' ? 104 : 96, step = kind === 'modular' ? 116 : 104;
      names.forEach((n, i) => mod(n, 24 + i * step, 72, mw, 70));
      lay.appendChild(text(10 + appW / 2, 162, 'tek süreç içinde fonksiyon çağrıları', { class: 'w6-svg-note', 'text-anchor': 'middle' }));
      const dbx = kind === 'modular' ? 208 : 120;
      const db = archBox({ x: dbx, y: 186, w: 200, h: 62, kind: 'store', label: trx('Booking database'), en: 'Booking database', cls: 'w6-mod' });
      lay.appendChild(db); h.nodes.db = db;
      arrow(lay, { from: { x: dbx + 100, y: 170 }, to: { x: dbx + 100, y: 190 } });
      if (kind === 'targeted') {
        const wk = s('g', { class: 'w6-deploy w6-deploy--new' }, [s('rect', { x: 462, y: 22, width: 144, height: 148, rx: 16 }), text(476, 46, 'İşleyici', { class: 'w6-deploy-t' })]);
        lay.appendChild(wk);
        mod('Notification', 474, 72, 120, 70, 'w6-mod--hot');
        arrow(lay, { from: { x: 534, y: 170 }, via: [{ x: 534, y: 218 }], to: { x: dbx + 200, y: 218 }, dashed: true, kind: 'accent' });
        lay.appendChild(text(442, 208, 'bekleyen e-postayı okur', { class: 'w6-svg-note', 'text-anchor': 'middle' }));
        h.worker = wk;
      }
    } else {
      // every component a service: Booking in the middle-left, three services to the right, each its own deployable
      const svc = (name, x, y) => {
        const g = archBox({ x, y, w: 190, h: 64, kindLabel: 'Servis', label: trx(name).replace(' servisi', ''), en: name.replace(' service', ''), cls: 'w6-svc' });
        lay.appendChild(g); h.nodes[name] = g; return g;
      };
      const parts = ALT.services.parts;   // Booking, Policy, Room Catalog, Notification services
      svc(parts[0], 10, 94);
      svc(parts[1], 296, 8); svc(parts[2], 296, 94); svc(parts[3], 296, 180);
      const d1 = archBox({ x: 20, y: 188, w: 170, h: 60, kind: 'store', label: 'Rezervasyon verisi', en: 'Booking data', cls: 'w6-mod' });
      const d2 = archBox({ x: 506, y: 94, w: 106, h: 64, kind: 'store', label: ['Katalog', 'verisi'], en: 'Catalog data', lh: 17, cls: 'w6-mod' });
      lay.append(d1, d2);
      arrow(lay, { from: { x: 105, y: 158 }, to: { x: 105, y: 190 } });
      arrow(lay, { from: { x: 486, y: 126 }, to: { x: 512, y: 126 } });
      [[40, parts[1]], [126, parts[2]], [212, parts[3]]].forEach(([y, n], i) => arrow(lay, { from: { x: 200, y: 112 + (i - 1) * 14 + 14 }, to: { x: 296, y }, dashed: true, kind: 'accent', label: i === 0 ? 'ağ' : null, labelAt: 0.5, labelDy: -12 }));
      h.nodes.d1 = d1; h.nodes.d2 = d2;
    }
    if (cue) api.cue(svg, cue);
    cueDrawing(api, svg, kind);
    svg.style.height = `${H}px`;
    return h;
  }
  const monolithAndServices = {
    id: 'monolith-and-services', role: 'bridge',
    heading: 'Ayrı servisler küçük bir ekibe ne kazandırır?',
    lead: `${upper1(trx(MS.team))}. Aynı bileşenler tek bir modüler uygulama olarak da ayrı servisler olarak da çalışabilir. Her birinin kazandırdığını ve maliyetini karşılaştırın.`,
    principle: 'Dağıtım sınırlarını kanıtlanmış ihtiyaçlara göre seçin; modülerlik ile dağıtık olmak ayrı kararlardır.',
    principleShort: 'Bir süreci yalnızca gerçek bir ihtiyaç istediğinde bölün.',
    conditions: [
      { id: 'steady-load', baseline: true, label: 'Başlangıç: küçük bir ekip, sabit yük', short: 'Sabit yük',
        states: [
          { prompt: { question: 'Küçük bir ekip, sabit yük. Ayrı servisler onlara ne kazandırır?', options: ['Bedelsiz gevşek bağlaşım', 'Ağ ve koordinasyon işiyle bedeli ödenen bağımsız yayın ve ölçekleme', 'Dağıtılacak ve izlenecek daha az şey'] }, caption: 'Aynı beş bileşen, iki çalışma biçimi. Modüler uygulama modüllerini korur: bölünmemiş tek bir yığın değildir.' },
          ...MS.rows.map((r) => ({ caption: `**${trx(r.aspect)}.** Tek uygulama: ${trx(r.modular)}. Servisler: ${trx(r.services)}.` })),
          { caption: `${trx(MS.steady_judgment)}` },
        ] },
      { id: 'notifications-grow', label: 'Değişiklik: yalnızca bildirimler artıyor', short: 'Bildirimler artıyor',
        states: [
          { prompt: { question: 'Bildirimler artıyor, rezervasyon yazmaları artmıyor. Hangi bölme bu ihtiyacı hedefler?', options: ['Her bileşeni bir servise bölmek', 'Politika bileşenini ayırmak', 'Yalnızca Bildirim\'i kendi işleyicisine taşımak'] }, caption: `Tek bir koşul değişiyor: ${lower1(trx(CC3.change))}.` },
          ...CC3.rows.map((r) => ({ caption: `**${trx(r.aspect)}.** İşleyici: ${trx(r.targeted)}. Servisler: ${trx(r.services)}.` })),
          { caption: `${trx(CC3.judgment)}`, principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      h.dMod = altDrawing(api, 'modular', 'drawing-modular');
      h.dTar = altDrawing(api, 'targeted', 'drawing-worker');
      h.dSvc = altDrawing(api, 'services', 'drawing-services');
      h.dMod.svg.setAttribute('data-cond', 'steady-load');
      h.dTar.svg.setAttribute('data-cond', 'notifications-grow');
      const title = (txt, cls) => el('div', { class: `w6-alt-title ${cls || ''}` }, txt);
      h.leftTitle = title(trx(ALT.modular.name));
      const left = api.cue(el('div', { class: 'card w6-alt-card' }, [h.leftTitle, h.dMod.svg, h.dTar.svg]), 'left');
      const right = api.cue(el('div', { class: 'card w6-alt-card' }, [title(trx(ALT.services.name)), h.dSvc.svg]), 'right');
      // the comparison table; rows of the baseline and of the changed condition
      const row = (r, a, b, key) => {
        const tr = el('tr', { class: 'rv' }, [el('th', { scope: 'row' }, trx(r.aspect)), el('td', {}, upper1(trx(a))), el('td', {}, upper1(trx(b)))]);
        api.cue(tr, `row-${key}`);
        return tr;
      };
      h.baseRows = MS.rows.map((r) => row(r, r.modular, r.services, r.id));
      h.cRows = CC3.rows.map((r) => row(r, r.targeted, r.services, r.id));
      h.thLeft = el('th', { scope: 'col' }, trx(ALT.modular.name));
      const table = el('table', { class: 'data-table data-table--compact w6-cmp-table' }, [
        el('thead', {}, el('tr', {}, [el('th', { scope: 'col' }, 'Karşılaştırma'), h.thLeft, el('th', { scope: 'col' }, trx(ALT.services.name))])),
        el('tbody', {}, [...h.baseRows, ...h.cRows]),
      ]);
      h.table = api.cue(el('div', { class: 'card', style: 'padding:6px 12px 4px;min-height:0' }, table), 'table');
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;gap:10px' }, [
        el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:14px' }, [left, right]), h.table,
      ]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, base = view.conditionId === 'steady-load';
      h.leftTitle.textContent = trx(base ? ALT.modular.name : ALT.targeted.name);
      h.thLeft.textContent = trx(base ? ALT.modular.name : ALT.targeted.name);
      h.baseRows.forEach((tr, i) => { tr.style.display = base ? '' : 'none'; showIf(tr, base && st >= i + 1); focusIf(tr, base && st === i + 1); });
      h.cRows.forEach((tr, i) => { tr.style.display = base ? 'none' : ''; showIf(tr, !base && st >= i + 1); focusIf(tr, !base && st === i + 1); });
      const hot = !base;
      ['Notification service'].forEach((n) => h.dSvc.nodes[n].classList.toggle('is-focus', hot));
      if (h.dTar.nodes.Notification) h.dTar.nodes.Notification.classList.toggle('is-focus', hot);
      if (!base && st === 0 && h.dTar.worker) glow(api, h.dTar.worker, GOLD, 1);
    },
    print: [
      { title: 'Küçük bir ekip, sabit yük: iki alternatif, kazanan etiketi yok', condition: 'steady-load', state: 7, note: `${trx(ALT.modular.name)}: ${ALT.modular.deployables} dağıtım birimi (${listAnd(ALT.modular.parts.map(trx))}), ${trx(ALT.modular.data)}. ${trx(ALT.services.name)}: ${ALT.services.deployables} dağıtım birimi, ${lower1(trx(ALT.services.data))}. ${trx(MS.steady_judgment)}` },
      { title: `Değişiklik: ${lower1(trx(CC3.change))}`, condition: 'notifications-grow', state: 4, principle: true, note: `${trx(ALT.targeted.name)}: ${ALT.targeted.deployables} dağıtım birimi, ${trx(ALT.targeted.data)}. ${trx(CC3.judgment)}` },
    ],
  };

  // =====================================================================
  // SCENE 4 · concurrent-booking (Anchor)
  // =====================================================================
  const RA = RQ.A, RB = RQ.B;
  const CAL = CB.calendar;
  const DC = CB.display_code;
  const NAIVE = CB.naive_interleaving, FIXED = CB.corrected_interleaving;
  const SIM = Object.fromEntries(CB.snippets.map((sn) => [sn.function, sn.cases[0].expected]));   // recorded results of the executable fixtures
  if (SIM.check_then_write !== 2 || SIM.unique_start !== 2 || SIM.atomic_decide_and_write !== 1) throw new Error('w06/concurrent-booking snippets disagree with the scene');
  const reqLabel = (r) => `${r.user} · ${r.room} · ${span(r.start, r.end)}`;
  // what each event cell says, per condition: [lane, action, result, kind]
  const EVENTS = {
    'check-then-write': NAIVE.map((e) => [e.lane, e.action, e.result, e.action.startsWith('write') ? 'ok' : 'accent']),
    'in-a-transaction': [['A', 'begin · read availability', 'available', 'accent'], ['B', 'begin · read availability', 'available', 'accent'], ['A', 'write Confirmed · commit', 'stored', 'ok'], ['B', 'write Confirmed · commit', 'stored: two confirmations', 'ok']],
    'unique-start': [['A', 'read availability', 'available', 'accent'], ['B', 'read availability', 'available', 'accent'], ['A', `write key ${CB.unique_key.keys[0]}`, 'accepted', 'ok'], ['B', `write key ${CB.unique_key.keys[1]}`, 'accepted: a different key', 'ok']],
    'atomic-decision': FIXED.map((e) => [e.lane, e.action, e.result, e.result.startsWith('Confirmed') ? 'ok' : 'bad']),
  };
  const concurrentBooking = {
    id: 'concurrent-booking', role: 'anchor',
    heading: 'Makul iki istek, bozulan bir kural',
    lead: `${RA.user} ve ${RB.user}, ${RA.room} odasını neredeyse aynı anda rezerve ediyor: ${span(RA.start, RA.end)} ve ${span(RB.start, RB.end)}. Saatler çakışıyor; ${CB.invariant} yalnızca birine izin verir.`,
    principle: 'Eş zamanlı işlemlerin paylaştığı değişmez bir kural, bu işlemlerin iç içe geçme sırası ne olursa olsun uygulatılmalıdır.',
    principleShort: 'Ortak bir kural, yarışların aşamayacağı tek bir koruma ister.',
    conditions: [
      { id: 'check-then-write', baseline: true, label: 'Başlangıç: her istek okur, karar verir, sonra yazar', short: 'Kontrol et, sonra yaz',
        states: [
          { caption: `İki istek aynı kodu çalıştırıyor: ${RA.room} rezervasyonlarını oku, karar ver, yaz. Olayların sırasını izleyin.` },
          { caption: `**1 · ${RA.user}'nin isteği okur:** ${span(RA.start, RA.end)} ile çakışan bir şey yok. Uygun.` },
          { prompt: { question: 'İki okuma da “uygun” dedi. İstekler neye karar verecek?', options: ['İkisi de onaylanır', `${RA.user} onaylanır, ${RB.user} reddedilir`, 'İkisi de reddedilir'] }, caption: `**2 · ${RB.user}'nun isteği**, ${RA.user}'nin yazması gerçekleşmeden **okur**: o da uygun görür.` },
          { caption: `**3 · ${RA.user}'nin isteği yazar:** ${RA.booking} Onaylandı.` },
          { caption: `**4 · ${RB.user}'nun isteği yazar:** ${RB.booking} Onaylandı. ${trx(CAL.overlap)} arası iki kez rezerve edildi. **${CB.invariant} bozuldu.**` },
          { caption: 'Her karar, okuduğu bilgiye göre makuldü. Tıklamaların sırası önemli değil: kural, okuma ile yazma arasında bozuldu.' },
        ] },
      { id: 'in-a-transaction', label: 'Değişiklik: read committed veritabanı işlemi', short: 'Veritabanı işleminde',
        states: [
          { prompt: { question: 'İstekler artık birer veritabanı işlemi (transaction) içinde. Bu, çakışmayı önler mi?', options: ['Evet: çift rezervasyonu önler', 'Hayır: ikisi de önce yine “uygun” okudu', 'Yalnızca isteklerden biri daha yavaşsa'] }, caption: 'Aynı kod, PostgreSQL\'in varsayılan düzeyinde (read committed).' },
          { caption: `**1 ·** ${RA.user}'nin veritabanı işlemi başlar ve okur: uygun.` },
          { caption: `**2 ·** ${RB.user}'nun veritabanı işlemi başlar ve okur: uygun. Hiçbir şey kilitlenmez: kilitlenecek bir satır henüz yok.` },
          { caption: `**3 ·** ${RA.user}'nin veritabanı işlemi yazar ve commit eder: ${RA.booking}.` },
          { caption: `**4 ·** ${RB.user}'nun veritabanı işlemi yazar ve commit eder: ${RB.booking}. Yine iki onay.` },
          { caption: `“Veritabanı işlemi” etiketi bir kural değildir. ${upper1(trx(CB.transaction.serializable))}.` },
        ] },
      { id: 'unique-start', label: 'Değişiklik: oda ve başlangıç için benzersiz anahtar', short: 'Benzersiz oda + başlangıç',
        states: [
          { prompt: { question: 'Depolama artık aynı oda ve başlangıç saatine ikinci rezervasyonu reddediyor. Bu çakışma önlenir mi?', options: ['Evet: ikinci rezervasyon reddedilir', 'Evet, ikisi de saat başında başlarsa', `Hayır: ${RA.start} ve ${RB.start} farklı anahtarlardır`] }, caption: 'Yeni kural: oda ve başlangıç saati başına tek rezervasyon.' },
          { caption: `**1 ·** ${RA.user}'nin isteği okur: uygun.` },
          { caption: `**2 ·** ${RB.user}'nun isteği okur: uygun.` },
          { caption: `**3 ·** ${RA.user}'nin yazması **${CB.unique_key.keys[0]}** anahtarını kullanır: kabul edilir.` },
          { caption: `**4 ·** ${RB.user}'nun yazması **${CB.unique_key.keys[1]}** anahtarını kullanır: farklı bir anahtar, kabul edilir. Saatler yine de çakışır.` },
          { caption: `Anahtar “aynı oda, aynı başlangıç” kuralını korur; bu, ${CB.invariant} kuralından daha dar bir kuraldır.` },
        ] },
      { id: 'atomic-decision', label: 'Değişiklik: oda başına tek bir atomik karar', short: 'Tek atomik karar',
        states: [
          { prompt: { question: 'Şimdi kontrol ve yazma, her oda için tek adımda gerçekleşiyor. Aynı iki isteğe ne olur?', options: ['Biri onaylanır, öteki çakışma yanıtı alır', 'İkisi de onaylanır', 'İkisi de çakışma yanıtı alır'] }, caption: 'Kontrol ile yazma arasına hiçbir şey giremez.' },
          { caption: `**1 · ${RA.user}'nin isteği** tek adımda kontrol eder ve yazar: ${RA.booking} Onaylandı.` },
          { caption: `**2 · ${RB.user}'nun isteği** kontrol eder ve ${RA.booking} rezervasyonunu bulur: çakışma var, bu yüzden hiçbir şey yazmaz.` },
          { caption: `${RB.user} şunu görür: ${trx(CB.atomic.bo_sees)}. ${RB.user} başka bir saat seçebilir. **${CB.invariant} korunur.**` },
          { caption: 'Kural, yarışan isteklerin karşılaştığı yerde uygulatılmalıdır. İşte bunun üç yolu.' },
          { caption: 'Aynı iki istek, aynı zamanlama: bu kez kural ayakta kalır.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      // ---- the calendar of C101
      const CW = 1232, CH = 104;
      const x0 = 74, x1 = CW - 28, t0 = toMin(CAL.from), t1 = toMin(CAL.to);
      const X = (min) => x0 + ((min - t0) / (t1 - t0)) * (x1 - x0);
      const cal = window.VC.svg(CW, CH, { label: `${CAL.room} takvimi, ${CAL.from}–${CAL.to}`, uid: (x) => api.uid(`cal-${x}`), class: 'w6-cal' });
      for (let m = t0; m <= t1; m += 30) {
        const full = m % 60 === 0;
        cal.appendChild(s('line', { x1: X(m), y1: 6, x2: X(m), y2: full ? 84 : 78, class: full ? 'w6-cal-tick' : 'w6-cal-tick w6-cal-tick--half' }));
        if (full) cal.appendChild(text(X(m), 100, hhmm(m), { class: 'w6-cal-t', 'text-anchor': 'middle' }));
      }
      const rowY = { A: 8, B: 44 };
      const ov = [Math.max(RA.interval[0], RB.interval[0]), Math.min(RA.interval[1], RB.interval[1])];
      h.overlap = s('g', { class: 'rv' }, [s('rect', { x: X(ov[0]), y: 4, width: X(ov[1]) - X(ov[0]), height: 74, rx: 6, fill: `url(#${cal.uid('hatch-bad')})`, class: 'w6-overlap' })]);
      cal.appendChild(h.overlap);   // under the bars, so their labels stay readable
      api.cue(h.overlap, 'overlap');
      const lane = (key, r) => {
        const g = s('g', { class: 'w6-cal-req' });
        const [a, b] = r.interval;
        const rect = s('rect', { x: X(a), y: rowY[key], width: X(b) - X(a), height: 30, rx: 8 });
        // Ari's label sits at the start of the bar, Bo's at its end: both stay clear of the shared half hour
        const atEnd = key === 'B';
        const lbl = text(atEnd ? X(b) - 12 : X(a) + 12, rowY[key] + 21, r.user, { class: 'w6-cal-l', 'text-anchor': atEnd ? 'end' : 'start' });
        g.append(rect, lbl);
        g.rect = rect; g.lbl = lbl;
        cal.appendChild(g);
        cal.appendChild(text(x0 - 10, rowY[key] + 21, r.user, { class: 'w6-cal-who', 'text-anchor': 'end' }));
        return g;
      };
      h.calA = lane('A', RA); h.calB = lane('B', RB);
      cal.style.height = `${CH}px`;
      h.inv = api.cue(chip('', 'ok', { style: 'font-size:16px;padding:2px 12px' }), 'invariant');
      const calCard = api.cue(el('div', { class: 'card w6-calcard' }, [
        el('div', { style: 'display:flex;align-items:center;gap:12px;margin-bottom:2px' }, [cardTitle(`${CAL.room} odası · ${span(CAL.from, CAL.to)}`, 'margin-bottom:0;font-size:15px'),
          el('span', { class: 'w6-inv' }, [el('b', {}, `${CB.invariant} · `), 'bir odada çakışan onaylanmış rezervasyon olamaz']), h.inv]),
        cal,
      ]), 'calendar');
      api.cue(h.calA, 'request-a'); api.cue(h.calB, 'request-b');
      // ---- the interleaving: two lanes, four moments in time
      h.cells = { A: [], B: [] };
      const head = el('div', { class: 'w6-il-row w6-il-head' }, [el('span', { class: 'w6-il-axis' }, 'zaman →'), ...[1, 2, 3, 4].map((n) => el('span', { class: 'w6-il-n' }, String(n)))]);
      const laneRow = (key, r) => {
        const cells = [1, 2, 3, 4].map((n) => {
          const c = api.cue(el('div', { class: 'w6-cell rv rv--rise' }, [el('span', { class: 'w6-cell-n' }, String(n)), el('span', { class: 'w6-cell-a' }), el('span', { class: 'w6-cell-r' })]), `cell-${key.toLowerCase()}-${n}`);
          c.n = n; return c;
        });
        h.cells[key] = cells;
        return el('div', { class: 'w6-il-row' }, [el('div', { class: `w6-il-lane w6-il-lane--${key.toLowerCase()}` }, [el('b', {}, `${key} · ${r.user} (${r.user_id})`), el('span', {}, `${r.room} · ${span(r.start, r.end)}`)]), ...cells.map((c) => el('div', { class: 'w6-il-slot' }, c))]);
      };
      h.ways = api.cue(el('div', { class: 'card w6-ways rv rv--rise', 'data-cond': 'atomic-decision' }, [cardTitle('Bunu tek karar yapmanın yolları', 'margin-bottom:4px;font-size:15px'), el('ul', {}, CB.atomic.ways.map((w) => el('li', {}, upper1(trx(w)))))]), 'ways');
      const il = api.cue(el('div', { class: 'card w6-il' }, [head, laneRow('A', RA), laneRow('B', RB), h.ways]), 'interleaving');
      // ---- the code and the stored bookings
      h.codes = {};
      const codeOf = { 'check-then-write': DC.check_then_write, 'in-a-transaction': DC.transaction, 'unique-start': DC.unique_key, 'atomic-decision': DC.atomic };
      Object.entries(codeOf).forEach(([cond, src]) => {
        const c = codeCard(api, trx(src), { label: `Sözde kod: ${concurrentBooking.conditions.find((x) => x.id === cond).short}`, cls: 'w6-code--small', lineCues: `code-${cond}` });
        c.setAttribute('data-cond', cond);
        h.codes[cond] = c;
      });
      const codeBox = api.cue(el('div', { class: 'w6-codebox' }, [el('div', { class: 'w6-codebox-t' }, 'Her isteğin çalıştırdığı kod · overlaps(), R-01 aralık denetimidir'), ...Object.values(h.codes)]), 'code');
      h.rowsEl = el('div', { class: 'w6-dbrows' });
      h.sees = el('div', { class: 'w6-sees' });
      const db = api.cue(el('div', { class: 'card w6-dbcard' }, [cardTitle('Rezervasyon veritabanı', 'margin-bottom:4px;font-size:15px'), h.rowsEl, h.sees]), 'stored');
      h.db = db;
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:flex;flex-direction:column;gap:10px' }, [
        calCard, il, el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 430px;gap:14px;min-height:0;flex:1' }, [codeBox, db]),
      ]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, c = view.conditionId;
      const ev = EVENTS[c];
      const atomic = c === 'atomic-decision';
      // which events have happened: one event per state from state 1 on
      const done = Math.max(0, Math.min(ev.length, st));
      ['A', 'B'].forEach((k) => h.cells[k].forEach((cell) => { showIf(cell, false); cell.classList.remove('is-now'); cell.className = cell.className.replace(/ w6-cell--\w+/g, ''); }));
      ev.forEach(([laneKey, action, result, kind], i) => {
        const cell = h.cells[laneKey][i];
        cell.children[1].textContent = upper1(trx(action));
        cell.children[2].textContent = trx(result);
        cell.classList.add(`w6-cell--${kind}`);
        showIf(cell, i < done);
        cell.classList.toggle('is-now', i === done - 1 && st <= ev.length);
      });
      // stored bookings after the events so far
      const writes = ev.slice(0, done).filter(([, action, result]) => /write/.test(action) && !/conflict/.test(result));
      const storedKeys = writes.map(([k]) => k);
      const both = storedKeys.includes('A') && storedKeys.includes('B');
      const rows = storedKeys.map((k) => { const r = RQ[k]; return el('div', { class: `w6-dbrow${both ? ' is-bad' : ''}` }, [el('b', {}, r.booking), ` · ${r.user} · ${r.room} · ${span(r.start, r.end)} · `, el('b', { class: 'ok' }, trx('Confirmed'))]); });
      h.rowsEl.replaceChildren(...(rows.length ? rows : [el('div', { class: 'w6-dbrow muted' }, `${CAL.room} için ${CAL.from}–${CAL.to} arasında rezervasyon yok`)]));
      // calendar: requests outlined, stored ones solid, the overlap hatched
      [['A', h.calA], ['B', h.calB]].forEach(([k, g]) => {
        const storedNow = storedKeys.includes(k);
        const rejected = atomic && k === 'B' && done >= 2;
        g.setAttribute('class', `w6-cal-req${storedNow ? ' is-stored' : ''}${rejected ? ' is-rejected' : ''}`);
        g.lbl.textContent = `${RQ[k].start}–${RQ[k].end}${storedNow ? ` · ${RQ[k].booking}` : rejected ? ' · çakışma' : ''}`;
      });
      showIf(h.overlap, both);
      h.inv.textContent = both ? 'bozuldu' : storedKeys.length ? 'korunuyor' : 'henüz sınanmadı';
      h.inv.className = `chip chip--${both ? 'bad' : storedKeys.length ? 'ok' : 'muted'}`;
      // what each person is told
      const told = (k) => {
        if (!ev.slice(0, done).some(([lk, action]) => lk === k && /write|decide/.test(action))) return 'bekliyor';
        if (storedKeys.includes(k)) return `Onaylandı · ${RQ[k].booking}`;
        return 'Reddedildi: rezervasyon çakışması';
      };
      h.sees.replaceChildren(el('span', {}, [el('b', {}, `${RA.user}'ye söylenen: `), told('A')]), el('span', {}, [el('b', {}, `${RB.user}'ya söylenen: `), told('B')]));
      h.db.classList.toggle('is-bad', both);
      // the code lines that run in the current event
      const code = h.codes[c];
      const L = {
        'check-then-write': { read: [2], write: [3, 5] },
        'in-a-transaction': { read: [2, 3], write: [4, 6] },
        'unique-start': { read: [3], write: [1, 6] },
        'atomic-decision': { A: [2, 3, 4, 6], B: [2, 3, 4, 5] },
      }[c];
      const cur = ev[done - 1];
      if (!cur || st > ev.length) code.focusLines([]);
      else if (atomic) code.focusLines(L[cur[0]]);
      else code.focusLines(/write/.test(cur[1]) ? L.write : L.read);
      showIf(h.ways, atomic && st >= 4);
      if (both && st === 4 && api.motion) { glow(api, h.overlap, RED, 2); glow(api, h.db, RED, 1); }
      if (atomic && st === 2) glow(api, h.cells.B[1], RED, 1);
    },
    print: [
      { title: 'Kontrol et, sonra yaz: iki okuma da aynı eski durumu görür', condition: 'check-then-write', state: 5, note: `Olayların sırası: ${NAIVE.map((e) => `${e.n}. ${e.lane === 'A' ? `${RA.user}'nin` : `${RB.user}'nun`} isteği: ${trx(e.action)} (${trx(e.result)})`).join('; ')}. ${CB.invariant}: bir odada çakışan onaylanmış rezervasyon olamaz. ${trx(CAL.overlap)} arası iki kez rezerve edildi.` },
      { title: 'Read committed düzeyinde bir veritabanı işlemi içinde', condition: 'in-a-transaction', state: 5, note: `${upper1(trx(CB.transaction.result))}. ${upper1(trx(CB.transaction.serializable))}.` },
      { title: 'Oda ve başlangıç saati için benzersiz anahtar', condition: 'unique-start', state: 5, note: `Anahtarlar ${listAnd(CB.unique_key.keys)}: ${trx(CB.unique_key.result)}.` },
      { title: 'Oda başına tek bir atomik karar', condition: 'atomic-decision', state: 5, principle: true, note: `${FIXED.map((e) => `${e.n}. ${e.lane === 'A' ? `${RA.user}'nin` : `${RB.user}'nun`} isteği: ${trx(e.action)} (${trx(e.result)})`).join('; ')}. ${RB.user} şunu görür: ${trx(CB.atomic.bo_sees)}. Kuralı uygulatmanın yolları: ${CB.atomic.ways.map(trx).join('; ')}. ${upper1(trx(CB.guardrail))}.` },
    ],
  };

  // =====================================================================
  // SCENE 5 · retry-and-idempotency (Anchor)
  // =====================================================================
  const TL = RI.timeline;   // t0 .. t4
  const PR = RI.plain_retry;
  const HANDLE = snippetMain(RI, 'handle');
  const P1 = RI.payload, P2 = RI.changed_payload;
  const pretty = (p) => p.replace(/(\d\d:\d\d)-(\d\d:\d\d)/, '$1–$2');
  const SEQ5 = ['Ari\'s browser', 'Booking', 'Booking database'];
  const ROOM2 = CASE.rooms[1];   // the second room, C202
  if (!PR.then.includes(ROOM2)) throw new Error('w06/retry-and-idempotency plain_retry names another room');
  const retryAndIdempotency = {
    id: 'retry-and-idempotency', role: 'anchor',
    heading: 'Zaman aşımı, yazmanın gerçekleşip gerçekleşmediğini söylemez',
    lead: `${ARI.name}, ${pretty(P1)} için rezervasyon yaptı. Rezervasyon saklandı, yanıt yolda kayboldu. Şimdi ne olmalı?`,
    principle: 'Yeniden denemeler; kimlik, tekrarlanan etkiler ve belirsiz sonuçlar için tanımlı bir anlam gerektirir.',
    principleShort: 'Her işleme bir kimlik verin ki yeniden deneme onu ikiye katlamasın.',
    conditions: [
      { id: 'plain-retry', baseline: true, label: 'Başlangıç: tarayıcı anahtarsız yeniden dener', short: 'Anahtarsız yeniden deneme',
        states: [
          { caption: `${ARI.name}'nin isteği yalnızca rezervasyonu taşıyor: ${pretty(P1)}.` },
          { caption: `Rezervasyon bileşeni **${BK.id}** rezervasyonunu Onaylandı olarak saklar.` },
          { prompt: { question: `${ARI.name}'nin ekranında “Sonuç bilinmiyor” yazıyor. Tarayıcı isteği yeniden göndermeli mi?`, options: ['Evet: hata, kayıt yok demektir', 'Körü körüne değil: yazma gerçekleşmiş olabilir', `Hayır: ${ARI.name}'ye başarısız olduğu söylenmeli`] }, caption: 'Yanıt dönüş yolunda kaybolur.' },
          { caption: `Tarayıcı aynı rezervasyonu yeniden gönderir. Rezervasyon bileşeninin gördüğü: ${trx(PR.server_sees)}.` },
          { caption: `R-01, ${BK.id} ile çakışmayı bulur: **${trx(PR.result)}**. ${ARI.name}'ye odanın dolu olduğu söylenir; oysa odayı dolduran ${ARI.name}'nin kendi rezervasyonudur.` },
          { caption: `${upper1(trx(PR.then))}.` },
          { caption: `${upper1(trx(PR.duplicate))}. Rezervasyon bileşeni, yeniden denemeyi yeni bir istekten ayırt edemedi.` },
        ] },
      { id: 'same-key', label: `Değişiklik: yeniden denemede aynı ${KEY.id} anahtarı`, short: `${KEY.id} anahtarı, aynı istek`,
        states: [
          { prompt: { question: `Tarayıcı ${KEY.id} anahtarını ilk istekle gönderiyor, yeniden denemede tekrarlıyor. Yanıt ne olmalı?`, options: ['İkinci bir rezervasyon', `${BK.id} ile çakışma`, `İlk sonucu: ${BK.id} Onaylandı`] }, caption: `Aynı rezervasyon, artı bir işlem anahtarı: ${ARI.name}'nin yalnızca bu rezervasyonu için ${KEY.id}.` },
          { caption: `Rezervasyon bileşeni ${BK.id} rezervasyonunu saklar ve aynı commit içinde **${KEY.id} → ${trx(OPREC.result)}** kaydını tutar.` },
          { caption: `Yanıt yine kaybolur. ${ARI.name} **Sonuç bilinmiyor** mesajını görür.` },
          { caption: `Yeniden deneme ${KEY.id} anahtarını ve aynı isteği taşır. Rezervasyon bileşeni ${KEY.id} kaydını bulur ve **ilk sonucu** döndürür: ${trx(OPREC.result)}. İkinci rezervasyon oluşmaz.` },
          { caption: `${upper1(trx(RI.http_note.text))}.` },
        ] },
      { id: 'changed-payload', label: `Değişiklik: ${KEY.id}, ${pretty(P2).replace('C101 ', '')} için yeniden kullanılıyor`, short: 'Aynı anahtar, yeni istek',
        states: [
          { prompt: { question: `Yeniden deneme ${KEY.id} ile geliyor, ama ${pretty(P2).replace('C101 ', '')} için. Ne olmalı?`, options: [`Açık bir çakışma yanıtı: ${KEY.id} başka isteğe ait`, `${BK.id}, ${P2.split(' ')[1].split('-')[0]} saatine taşınmalı`, `${P2.split(' ')[1].split('-')[0]} için yeni rezervasyon yapılmalı`] }, caption: `${KEY.id} kaydının zaten bir sonucu var: ${trx(OPREC.result)}.` },
          { caption: `**${upper1(trx(HANDLE.snippet.cases[1].expected))}.** Hiçbir şey saklanmaz, hiçbir şey taşınmaz.` },
          { caption: `Anahtar, bir istekte bulunana ve amaçlanan tek bir eyleme aittir. ${BO.name} (${BO.id}) aynı ${KEY.id} anahtarını gönderirse bu farklı bir işlemdir.` },
          { caption: 'Amaçlanan her eyleme bir kimlik: eylemi tekrarlarsanız sonuç tekrarlanır; eylemi değiştirirseniz anahtar bunu reddeder.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const Y = { e0: 112, e1: 168, e1r: 196, e2: 250, e2n: 292, e3: 352, e3a: 402, e3b: 430, e3c: 482, e4: 556, e4b: 606, e4n: 650 };
      const mk = (cond) => {
        const d = seqDiagram(api, `${cond}-`, `${ARI.name}'nin rezervasyonunun mesajları: ${retryAndIdempotency.conditions.find((x) => x.id === cond).short}`, { parts: SEQ5, W: 600, H: 680, margin: 90, headW: 164 });
        d.svg.setAttribute('data-cond', cond);
        return d;
      };
      const keyed = (cond) => cond !== 'plain-retry';
      const lost = (d, at) => {
        d.msg('Booking', 'Ari\'s browser', Y.e2, `Onaylandı · ${BK.id}`, { at, kind: 'bad', dashed: true, cue: 'lost' });
        d.x(d.X.Booking - 46, Y.e2, at);
        d.note(d.X['Ari\'s browser'] + 14, Y.e2n, 'yolda kayboldu: Sonuç bilinmiyor', 'w6-svg-note--bad', at, null, 'start');
      };
      h.d = {};
      ['plain-retry', 'same-key', 'changed-payload'].forEach((cond) => {
        const d = mk(cond);
        const at = cond === 'plain-retry' ? [0, 1, 2] : cond === 'same-key' ? [0, 1, 2] : [0, 0, 0];
        d.msg('Ari\'s browser', 'Booking', Y.e0, keyed(cond) ? `${KEY.id} anahtarı · ${pretty(P1)}` : `istek · ${pretty(P1)}`, { at: at[0], cue: 'first' });
        d.msg('Booking', 'Booking database', Y.e1, keyed(cond) ? `sakla: ${BK.id} ve ${KEY.id} sonucu` : `sakla: ${BK.id} Onaylandı`, { at: at[1], kind: 'ok', cue: 'store' });
        d.msg('Booking database', 'Booking', Y.e1r, 'saklandı', { at: at[1], dashed: true, kind: 'ok', cls: 'w6-ret' });
        lost(d, at[2]);
        h.d[cond] = d;
      });
      // plain retry: a new request, a rejection, a second booking
      const dp = h.d['plain-retry'];
      dp.msg('Ari\'s browser', 'Booking', Y.e3, 'aynı rezervasyon yeniden · anahtar yok', { at: 3, cue: 'retry' });
      dp.msg('Booking', 'Booking database', Y.e3a, `R-01 denetimi: ${pretty(P1)}`, { at: 4 });
      dp.msg('Booking database', 'Booking', Y.e3b, `${BK.id} ile çakışıyor`, { at: 4, dashed: true, kind: 'warn', cls: 'w6-ret' });
      dp.msg('Booking', 'Ari\'s browser', Y.e3c, 'Reddedildi · rezervasyon çakışması', { at: 4, kind: 'warn', cue: 'rejected' });
      dp.msg('Ari\'s browser', 'Booking', Y.e4, `yerine ${ROOM2}, ${span(BK.start, BK.end)}`, { at: 5, cue: 'instead' });
      dp.msg('Booking', 'Booking database', Y.e4b, 'ikinci bir rezervasyon sakla', { at: 5, kind: 'warn' });
      dp.note(dp.X.Booking, Y.e4n, 'tek toplantı için iki rezervasyon', 'w6-svg-note--bad', 6, null, null, 'two-bookings');
      // same key: the original result comes back
      const ds = h.d['same-key'];
      ds.msg('Ari\'s browser', 'Booking', Y.e3, `yeniden deneme · ${KEY.id} · aynı istek`, { at: 3, cue: 'retry' });
      ds.msg('Booking', 'Booking database', Y.e3a, `${KEY.id} kaydını ara`, { at: 3 });
      ds.msg('Booking database', 'Booking', Y.e3b, `${KEY.id} → ${trx(OPREC.result)}`, { at: 3, dashed: true, kind: 'ok', cls: 'w6-ret' });
      ds.msg('Booking', 'Ari\'s browser', Y.e3c, `${trx(OPREC.result)} · ilk sonuç`, { at: 3, kind: 'ok', cue: 'original' });
      // changed payload: an explicit conflict
      const dc = h.d['changed-payload'];
      dc.msg('Ari\'s browser', 'Booking', Y.e3, `yeniden deneme · ${KEY.id} · ${pretty(P2)}`, { at: 1, cue: 'retry' });
      dc.msg('Booking', 'Booking database', Y.e3a, `${KEY.id} kaydını ara`, { at: 1 });
      dc.msg('Booking database', 'Booking', Y.e3b, `${KEY.id}: ${pretty(P1)} içindi`, { at: 1, dashed: true, kind: 'warn', cls: 'w6-ret' });
      dc.msg('Booking', 'Ari\'s browser', Y.e3c, 'çakışma: anahtar yeniden kullanıldı', { at: 1, kind: 'bad', cue: 'conflict' });
      const left = el('div', { style: 'position:relative;min-width:0' }, Object.values(h.d).map((d) => d.svg));
      // right column
      h.screen = bookingScreen(api, { who: `${ARI.name} (${ARI.id})`, room: RI.opening.request.room, start: RI.opening.request.start, end: RI.opening.request.end, cue: 'screen', cls: 'w6-screen--small' });
      h.dbRows = el('div', { class: 'w6-dbrows' });
      h.db = api.cue(el('div', { class: 'card w6-dbcard' }, [cardTitle('Rezervasyon veritabanı · rezervasyonlar', 'margin-bottom:4px;font-size:14px'), h.dbRows]), 'stored');
      h.keyRow = el('tr', { class: 'rv' }, [el('td', {}, el('b', {}, OPREC.key)), el('td', {}, OPREC.requester), el('td', {}, pretty(OPREC.payload)), el('td', {}, el('b', { class: 'ok' }, trx(OPREC.result)))]);
      h.keys = api.cue(el('div', { class: 'card w6-keys', 'data-cond': 'same-key,changed-payload' }, [
        cardTitle('Rezervasyon veritabanı · işlem anahtarları', 'margin-bottom:2px;font-size:14px'),
        el('table', { class: 'data-table data-table--compact w6-keytable' }, [el('thead', {}, el('tr', {}, ['Anahtar', 'İsteyen', 'İstek', 'Sonuç'].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, h.keyRow)]),
      ]), 'keys');
      h.code = codeCard(api, trx(HANDLE.code), { label: 'Sözde kod: işlem anahtarı taşıyan bir isteği yanıtlama', cls: 'w6-code--small', lineCues: 'handle' });
      h.codeBox = api.cue(el('div', { class: 'w6-codebox', 'data-cond': 'same-key,changed-payload' }, [el('div', { class: 'w6-codebox-t' }, 'Anahtarlı bir istek nasıl yanıtlanır'), h.code]), 'code');
      const caseRows = HANDLE.snippet.cases.map((cs, i) => {
        const [seen, who, key, payload] = cs.args;
        return api.cue(el('tr', { class: 'rv' }, [el('td', {}, seen.length ? `${seen[0][1]} → ${trx(seen[0][3])}` : 'henüz yok'), el('td', {}, `${who} · ${key}`), el('td', {}, pretty(payload)), el('td', {}, el('b', { class: /conflict/.test(cs.expected) ? 'bad' : /Confirmed/.test(cs.expected) ? 'ok' : '' }, trx(cs.expected)))]), `case-${i + 1}`);
      });
      h.caseRows = caseRows;
      h.cases = api.cue(el('div', { class: 'card w6-cases rv rv--rise', 'data-cond': 'changed-payload' }, [
        cardTitle('Aynı fonksiyon, dört istek (denetlenmiş sonuçlar)', 'margin-bottom:2px;font-size:14px'),
        el('table', { class: 'data-table data-table--compact w6-casetable' }, [el('thead', {}, el('tr', {}, ['Saklanan anahtar', 'Kimden · anahtar', 'İstek', 'Yanıt'].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, caseRows)]),
      ]), 'cases');
      h.saw = api.cue(el('div', { class: 'callout callout--bad rv rv--rise', 'data-cond': 'plain-retry', style: 'font-size:18px;line-height:1.3;padding:8px 14px' }, [el('b', {}, 'Tek niyet, iki rezervasyon. '), `${upper1(trx(PR.duplicate))}.`]), 'duplicate');
      h.http = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', 'data-cond': 'same-key', style: 'font-size:17px;line-height:1.3;padding:8px 14px' }, [el('b', {}, 'HTTP ve yeniden denemeler. '), `${upper1(trx(RI.http_note.text))}. “Tam bir kez” garantisi kendiliğinden ortaya çıkmaz.`]), 'http');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0;position:relative' }, [h.screen, h.db, h.keys, h.codeBox, h.cases, h.saw, h.http]);
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:600px minmax(0,1fr);gap:16px' }, [left, right]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, c = view.conditionId;
      h.d[c].apply(st);
      const plain = c === 'plain-retry', same = c === 'same-key', diff = c === 'changed-payload';
      // the screen
      if (plain) {
        if (st <= 1) h.screen.setStatus('wait', 'Gönderiliyor…', '');
        else if (st <= 3) h.screen.setStatus('unknown', 'Sonuç bilinmiyor', st === 3 ? 'yeniden deneniyor…' : 'yanıt hiç gelmedi');
        else if (st === 4) h.screen.setStatus('bad', trx(PR.user_sees), `${ARI.name} odayı kaybettiğini sanıyor`);
        else h.screen.setStatus('ok', `Onaylandı · ${ROOM2}`, `${ARI.name} başka bir oda rezerve etti`);
      } else if (same) {
        if (st <= 1) h.screen.setStatus('wait', 'Gönderiliyor…', `${KEY.id} anahtarı`);
        else if (st === 2) h.screen.setStatus('unknown', 'Sonuç bilinmiyor', `tarayıcı ${KEY.id} anahtarını yeniden deneme için saklar`);
        else h.screen.setStatus('ok', `Onaylandı · ${BK.id}`, `${KEY.id} sayesinde ilk sonuç`);
      } else if (st === 0) h.screen.setStatus('ok', `Onaylandı · ${BK.id}`, `${KEY.id} daha önce yanıtlandı`);
      else h.screen.setStatus('bad', 'Çakışma: anahtar farklı bir istekle yeniden kullanıldı', 'hiçbir şey değişmedi');
      // stored bookings
      const rows = [];
      const b1 = plain ? st >= 1 : same ? st >= 1 : true;
      if (b1) rows.push(el('div', { class: 'w6-dbrow' }, [el('b', {}, BK.id), ` · ${ARI.name} · ${BK.room_id} · ${span(BK.start, BK.end)} · `, el('b', { class: 'ok' }, trx(BK.state))]));
      if (plain && st >= 5) rows.push(el('div', { class: 'w6-dbrow is-bad' }, [el('b', {}, 'ikinci rezervasyon'), ` · ${ARI.name} · ${ROOM2} · ${span(BK.start, BK.end)} · `, el('b', { class: 'ok' }, trx('Confirmed'))]));
      h.dbRows.replaceChildren(...(rows.length ? rows : [el('div', { class: 'w6-dbrow muted' }, 'henüz hiçbir şey saklanmadı')]));
      showIf(h.keyRow, (same && st >= 1) || diff);
      // the handler: which lines answer
      if (same && st >= 3) h.code.focusLines([3, 4, 5, 6]);
      else if (diff && st === 1) h.code.focusLines([3, 4, 7]);
      else if (diff && st >= 2) h.code.focusLines([4]);
      else if (same && st >= 1) h.code.focusLines([8]);
      else h.code.focusLines([]);
      showIf(h.cases, diff && st >= 2);
      h.codeBox.style.display = diff && st >= 2 ? 'none' : '';
      h.caseRows.forEach((r) => showIf(r, diff && st >= 2));
      focusIf(h.caseRows[1], diff && st === 2); focusIf(h.caseRows[2], diff && st >= 2);
      showIf(h.saw, plain && st >= 6);
      showIf(h.http, same && st >= 4);
      h.db.style.display = diff && st >= 2 ? 'none' : '';
      if (plain && st === 5) glow(api, h.db, RED, 1);
      if (same && st === 3) glow(api, h.screen, GREEN, 1);
      if (diff && st === 1) glow(api, h.screen, RED, 1);
    },
    print: [
      { title: 'Kaybolan bir yanıt, ardından anahtarsız bir yeniden deneme', condition: 'plain-retry', state: 6, note: `${ARI.name}'nin isteği yalnızca rezervasyonu taşıyor: ${pretty(P1)}. Rezervasyon bileşeni ${BK.id} rezervasyonunu Onaylandı olarak saklar; yanıt kaybolur ve tarayıcıda “Sonuç bilinmiyor” yazar. Yeniden deneme kimlik taşımaz. Rezervasyon bileşeninin gördüğü: ${trx(PR.server_sees)}. Sonuç: ${trx(PR.result)}; ${ARI.name}'nin gördüğü: “${trx(PR.user_sees)}”. ${upper1(trx(PR.then))}: ${trx(PR.duplicate)}.` },
      { title: `Aynı ${KEY.id} anahtarı, aynı istekle`, condition: 'same-key', state: 4, note: `Anahtarın kapsamı: ${listAnd(KEY.scope.map(trx))}. ${upper1(trx(OPREC.stored_with))}. t${TL[3].t}: ${trx(TL[3].event)}: ${trx(TL[3].result)}. ${upper1(trx(RI.http_note.text))}.` },
      { title: `Farklı bir istekle yeniden kullanılan ${KEY.id}`, condition: 'changed-payload', state: 3, principle: true, note: `t${TL[4].t}: ${trx(TL[4].event)}: ${trx(TL[4].result)}. Fonksiyonun denetlenmiş yanıtları: ${HANDLE.snippet.cases.map((cs) => `${cs.args[1]}, ${cs.args[2]}, ${pretty(cs.args[3])}${cs.args[0].length ? '' : ' (henüz hiçbir şey saklanmamışken)'}: ${trx(cs.expected)}`).join('; ')}.` },
    ],
  };

  // =====================================================================
  // PAGE · what each answer tells you about the write (after scene 5)
  // =====================================================================
  const termTr = (str) => (str === 'Unknown outcome' ? 'Bilinmeyen sonuç' : trx(str));   // the concept; the screen message is “Sonuç bilinmiyor”
  const ANSWER_STYLE = { conflict: 'warn', unavailable: 'accent', 'server-error': 'bad', timeout: 'bad' };
  const answers = {
    kind: 'page', id: 'answers', role: 'page',
    heading: 'Ari dört farklı yanıt alabilir. Her biri yazma hakkında ne söyler?',
    lead: `${ARI.name}, ${pretty(P1)} için istek gönderdi. Yanıtların bir kısmı Rezervasyon bileşeninden, biri yalnızca ${ARI.name}'nin kendi saatinden gelir. Açmadan önce her biri için karar verin.`,
    printRole: 'Bir yanıt size ne söyler',
    build(body, api) {
      body.setAttribute('data-state', '0');
      const rows = ANS.answers.map((a) => {
        const more = el('div', { class: 'w6-arow-more rv rv--rise' }, [
          el('p', {}, [el('b', {}, 'Saklandı mı? '), trx(a.write)]),
          el('p', { class: 'muted' }, [el('b', {}, 'Sonraki adım: '), trx(a.next)]),
        ]);
        const btn = api.cue(el('button', { type: 'button', class: 'ctl-btn w6-ask' }, 'Ne biliyoruz?'), `ask-${a.id}`);
        const row = api.cue(el('div', { class: `w6-arow w6-arow--${ANSWER_STYLE[a.id]}` }, [
          el('div', { class: 'w6-arow-obs' }, [chip(trx(a.observed), ANSWER_STYLE[a.id], { style: 'font-size:18px;white-space:normal' }), el('span', { class: 'w6-arow-from' }, upper1(trx(a.from)))]),
          btn, more,
        ]), `answer-${a.id}`);
        row.btn = btn; row.more = more; row.def = a;
        return row;
      });
      const list = api.cue(el('div', { class: 'card', style: 'padding:10px 16px;display:flex;flex-direction:column;gap:6px' }, [cardTitle(`${ARI.name}'nin isteği: ${pretty(P1)}`, 'margin-bottom:2px;font-size:16px'), ...rows]), 'answers');
      const termBtn = api.cue(el('button', reveal({ type: 'button', class: 'ctl-btn ctl-btn--step w6-big-btn rv rv--rise' }), 'Üç gözlemi adlandır'), 'name-them');
      const terms = ANS.terms.map((t) => api.cue(el('div', { class: 'card w6-term rv rv--rise' }, [el('b', {}, termTr(t.term)), el('span', {}, upper1(trx(t.means)))]), `term-${slug(t.term)}`));
      const wrapUp = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', style: 'font-size:18px;line-height:1.32;padding:10px 14px' }, [el('b', {}, 'Hata mesajı her zaman “hayır” demek değildir. '), 'Dört yanıttan ikisi yazmayı bilinmez bırakır; aynı işlem anahtarı bunları güvenle sorulabilir hâle getirir.']), 'wrap-up');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, [termBtn, ...terms, wrapUp]);   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:1180px minmax(0,1fr);gap:26px;align-items:start;height:100%' }, [list, right]));
      const apply = () => {
        const st = Number(body.getAttribute('data-state'));
        rows.forEach((r, i) => { showIf(r.more, st >= i + 1); r.btn.setAttribute('aria-disabled', st >= i + 1 ? 'true' : 'false'); focusIf(r, st === i + 1); });
        const n = rows.length;
        showIf(termBtn, st >= n); termBtn.setAttribute('aria-disabled', st === n ? 'false' : 'true');
        terms.forEach((t) => showIf(t, st >= n + 1));
        showIf(wrapUp, st >= n + 1);
      };
      rows.forEach((r, i) => r.btn.addEventListener('click', () => { if (Number(body.getAttribute('data-state')) === i) { body.setAttribute('data-state', String(i + 1)); apply(); } }));
      termBtn.addEventListener('click', () => { if (Number(body.getAttribute('data-state')) === rows.length) { body.setAttribute('data-state', String(rows.length + 1)); apply(); } });
      body.reset = () => { body.setAttribute('data-state', '0'); apply(); };
      apply();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, `${ARI.name}'nin isteği: ${pretty(P1)}`),
          el('ul', {}, ANS.answers.map((a) => el('li', {}, `${trx(a.observed)} (${trx(a.from)}). Saklandı mı? ${trx(a.write)}. Sonraki adım: ${lower1(trx(a.next))}.`))),
        ]),
        el('div', {}, [
          el('h3', {}, 'Üç gözlem, üç ad'),
          el('ul', {}, ANS.terms.map((t) => el('li', {}, `${termTr(t.term)}: ${trx(t.means)}.`))),
          el('p', {}, 'Hata mesajı her zaman “hayır” demek değildir. Dört yanıttan ikisi yazmayı bilinmez bırakır; aynı işlem anahtarı bunları güvenle sorulabilir hâle getirir.'),
        ]),
      ]));
    },
  };

  // =====================================================================
  // SCENE 6 · async-and-consistency (Bridge)
  // =====================================================================
  const NT = AS.notification, BT = AS.booking;
  const DUP = AS.duplicate_attempt;
  const CRASH = AS.crash_points;
  const CR = AS.curriculum_refinement;
  const COMBO_KIND = { Pending: 'warn', 'Failed delivery': 'bad', Delivered: 'ok', none: 'muted' };
  const asyncAndConsistency = {
    id: 'async-and-consistency', role: 'bridge',
    heading: 'Rezervasyon onaylı, e-posta bekliyor: ikisi de doğru',
    lead: `${BT.id} ile onay e-postası ${NT.id}, zaman çizgileri ayrı iki olgudur. R-04: başarısız bir e-posta, onaylanmış rezervasyonu asla geri almaz.`,
    principle: 'Eşzamansız iş, zamanlama ve hata sözleşmesini değiştirir; işin tamamlanması sorumluluğunu ortadan kaldırmaz.',
    principleShort: 'Sonraya kalan iş de sizin işinizdir: bitene kadar izleyin.',
    conditions: [
      { id: 'two-timelines', baseline: true, label: `Başlangıç: ${BT.id} ve ${NT.id}, iki zaman çizgisi`, short: 'İki zaman çizgisi',
        states: [
          { prompt: { question: `${ARI.name}'nin rezervasyonu onaylandı, ama e-posta hâlâ gelmedi. Rezervasyon başarısız mı?`, options: ['Evet: e-posta yoksa rezervasyon da yok', 'Hayır: ikisi ayrı olgulardır', 'Yalnızca e-posta geri dönerse'] }, caption: `${BT.id} onaylandı. ${NT.id} henüz teslim edilmedi.` },
          { caption: `İki zaman çizgisi. ${BT.id}: **Onaylandı**. ${NT.id}: **Bekliyor**. ${ARI.name} rezervasyona şimdiden güvenebilir.` },
          { caption: `**${upper1(trx(NT.timeline[1]))}.** ${BT.id} değişmez. Destek, başarısızlığı görebilir.` },
          { caption: `**${upper1(trx(NT.timeline[2]))}.** Artık iki olgu da tamam.` },
          { caption: 'Her kombinasyonun, rezervasyonu yapan kişi ve destek için anlamı.' },
          { caption: 'Onay, rezervasyon kararına bağlıdır. E-posta sonra bitebilir ve bitene kadar görünür kalır.' },
        ] },
      { id: 'duplicate-attempt', label: `Değişiklik: ${NT.id} iki kez deneniyor`, short: 'Tekrarlanan deneme',
        states: [
          { prompt: { question: `${NT.id} ikinci kez deneniyor. Bu ikinci deneme ne yapmalı?`, options: ['Yeniden göndermeli: tekrarların zararı yok', 'Rezervasyonu iptal etmeli', `Yeni bir şey yapmamalı: ${NT.id} zaten teslim edildi`] }, caption: 'İki işleyici. Aynı rezervasyon, aynı e-posta, aynı tekrarlanan deneme.' },
          { caption: `1. deneme: iki işleyici de ${NT.id} bildirimini teslim eder. Her birinden bir e-posta.` },
          { caption: `2. deneme gelir. İlk işleyici ${trx(DUP.tolerant.does)}; ikincisi ${trx(DUP.naive.does)}.` },
          { caption: `${upper1(trx(DUP.booking))}. Tekrarlanan işin zararsız olup olmadığını yalnızca işleyici belirler.` },
        ] },
      { id: 'outbox', label: 'Değişiklik: üç farklı anda çökme', short: 'Çökmeler ve giden kutusu',
        states: [
          { prompt: { question: `Rezervasyon bileşeni önce ${BT.id} kaydını, sonra ayrıca bekleyen e-postayı yazıyor. Süreç arada çöküyor. Geriye ne kalır?`, options: [`Yalnızca ${BT.id}: e-posta sessizce kaybolur`, 'İkisi de', 'Hiçbiri'] }, caption: 'E-postayı kaydetmenin iki yolu ve üç çökme anı.' },
          { caption: `**İki ayrı yazma, arada çökme:** ${trx(CRASH[0].survives)}. ${upper1(trx(CRASH[0].meaning))}.` },
          { caption: `**${upper1(trx(CR.pattern))} (transactional outbox):** ${listAnd(CR.atomic_commit.map((x) => (x === 'booking' ? `${BT.id} rezervasyonu` : `bekleyen ${NT.id} bildirimi`)))} birlikte commit edilir. Bir işleyici sonra teslim eder.` },
          { caption: `**Commit'ten sonra çökme:** ${trx(CRASH[1].survives)}. ${upper1(trx(CRASH[1].meaning))}.` },
          { caption: `**Gönderdikten sonra, teslim edildi diye işaretlemeden önce çökme:** ${trx(CRASH[2].meaning)}. ${trx(CR.guarantee_limit)}.` },
          { caption: 'Giden kutusu, işin bulunabilir kalmasını sağlar. İşleyicinin tekrarı yine de tolere etmesi gerekir.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      // ---------------- baseline: the two timelines
      const W = 1264, H = 236;
      const tl = window.VC.svg(W, H, { label: `${BT.id} ve ${NT.id} zaman çizgileri`, uid: (x) => api.uid(`tl-${x}`), class: 'w6-tl' });
      const yB = 74, yN = 178, x0 = 230, x1 = W - 20;
      const T = { submit: 250, confirm: 400, att1: 700, att2: 1010 };
      const rowLabel = (y, a, b) => { tl.appendChild(text(20, y - 6, a, { class: 'w6-tl-k' })); tl.appendChild(text(20, y + 20, b, { class: 'w6-tl-id' })); };
      rowLabel(yB, 'Rezervasyon', BT.id); rowLabel(yN, 'Bildirim', NT.id);
      [yB, yN].forEach((y) => tl.appendChild(s('line', { x1: x0, y1: y, x2: x1, y2: y, class: 'w6-tl-axis' })));
      const band = (x, y, w, cls) => s('rect', { x, y: y - 9, width: w, height: 18, rx: 9, class: `w6-band ${cls}` });
      const dot = (x, y, cls) => s('circle', { cx: x, cy: y, r: 11, class: `w6-dot ${cls}` });
      const lab = (x, y, str, cls, anchor) => text(x, y, str, { class: `w6-tl-l ${cls || ''}`, 'text-anchor': anchor || 'middle' });
      const grp = (kids) => { const g = s('g', { class: 'rv' }, kids); tl.appendChild(g); return g; };
      h.tl = {
        bSubmit: grp([dot(T.submit, yB, 'is-muted'), lab(T.submit, yB - 22, trx(BT.timeline[0]))]),
        bConfirm: grp([band(T.confirm, yB, x1 - T.confirm, 'is-ok'), dot(T.confirm, yB, 'is-ok'), lab(T.confirm, yB - 22, trx(BT.timeline[1]), 'ok')]),
        nPending: grp([band(T.confirm, yN, T.att1 - T.confirm, 'is-warn'), dot(T.confirm, yN, 'is-warn'), lab(T.confirm, yN - 22, trx(NT.timeline[0]), 'warn')]),
        nAtt1: grp([band(T.att1, yN, T.att2 - T.att1, 'is-warn'), dot(T.att1, yN, 'is-bad'), lab(T.att1, yN - 22, trx(NT.timeline[1]), 'bad')]),
        nAtt2: grp([band(T.att2, yN, x1 - T.att2, 'is-ok'), dot(T.att2, yN, 'is-ok'), lab(T.att2, yN - 22, trx(NT.timeline[2]), 'ok')]),
      };
      Object.entries({ bSubmit: 'tl-submitted', bConfirm: 'tl-confirmed', nPending: 'tl-pending', nAtt1: 'tl-attempt-1', nAtt2: 'tl-attempt-2' }).forEach(([k, n]) => api.cue(h.tl[k], n));
      h.now = s('g', { class: 'w6-now' }, [s('line', { x1: 0, y1: 26, x2: 0, y2: H - 10 }), text(0, 18, 'şimdi', { 'text-anchor': 'middle' })]);
      api.cue(h.now, 'now');
      tl.appendChild(h.now);
      tl.style.height = `${H}px`;
      h.tlCard = api.cue(el('div', { class: 'card', style: 'padding:4px 10px', 'data-cond': 'two-timelines' }, tl), 'timelines');
      h.T = T;
      h.ariSees = el('p', { class: 'w6-sees-t' });
      h.inbox = el('p', { class: 'w6-inbox' });
      h.supSees = el('p', { class: 'w6-sees-t' });
      const ari = api.cue(el('div', { class: 'card w6-seecard' }, [cardTitle(`${ARI.name} ne görür`, 'margin-bottom:2px;font-size:15px'), h.ariSees, h.inbox]), 'ari-sees');
      const sup = api.cue(el('div', { class: 'card w6-seecard' }, [cardTitle('Destek ne görür', 'margin-bottom:2px;font-size:15px'), h.supSees]), 'support-sees');
      h.comboRows = AS.combinations.map((cmb, i) => api.cue(el('tr', { class: 'rv' }, [
        el('td', {}, chip(trx(cmb.booking), cmb.booking === 'Confirmed' ? 'ok' : 'bad', { style: 'font-size:16px;padding:1px 10px' })),
        el('td', {}, chip(trx(cmb.notification), COMBO_KIND[cmb.notification], { style: 'font-size:16px;padding:1px 10px' })),
        el('td', {}, trx(cmb.user)), el('td', {}, upper1(trx(cmb.support))),
      ]), `combination-${i + 1}`));
      h.combos = api.cue(el('div', { class: 'card rv rv--rise', 'data-cond': 'two-timelines', style: 'padding:6px 12px' }, el('table', { class: 'data-table data-table--compact w6-combos' }, [
        el('thead', {}, el('tr', {}, ['Rezervasyon', 'E-posta', `${ARI.name}'ye söylenen`, 'Desteğin gördüğü'].map((t) => el('th', { scope: 'col' }, t)))), el('tbody', {}, h.comboRows),
      ])), 'combinations');
      const basePanel = el('div', { 'data-cond': 'two-timelines', style: 'display:flex;flex-direction:column;gap:10px' }, [h.tlCard, el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:14px' }, [ari, sup]), h.combos]);
      // ---------------- duplicate attempt: two handlers
      const handler = (k, def) => {
        const att1 = el('div', { class: 'w6-att rv rv--rise' }, [el('b', {}, '1. deneme'), el('span', {}, `${NT.id} gönderilir`), chip('teslim edildi', 'ok', { style: 'font-size:15px;padding:1px 10px' })]);
        const att2 = el('div', { class: 'w6-att rv rv--rise' }, [el('b', {}, '2. deneme'), el('span', {}, trx(def.does)), chip(k === 'tolerant' ? 'yeni bir şey yok' : 'yeniden gönderildi', k === 'tolerant' ? 'ok' : 'bad', { style: 'font-size:15px;padding:1px 10px' })]);
        const inbox = el('div', { class: 'w6-mails' });
        const effect = el('p', { class: `w6-effect rv rv--rise ${k === 'tolerant' ? 'ok' : 'bad'}` }, upper1(trx(def.effect)));
        const card = api.cue(el('div', { class: `card w6-handler w6-handler--${k}` }, [cardTitle(trx(def.name), 'margin-bottom:4px;font-size:16px'), att1, att2, el('div', { class: 'w6-inboxrow' }, [el('span', { class: 'muted' }, `${ARI.name}'nin gelen kutusu`), inbox]), effect]), `handler-${k}`);
        card.att1 = att1; card.att2 = att2; card.inbox = inbox; card.effect = effect;
        api.cue(att1, `handler-${k}-attempt-1`); api.cue(att2, `handler-${k}-attempt-2`); api.cue(effect, `handler-${k}-effect`);
        api.cue(inbox.parentElement, `handler-${k}-inbox`);
        return card;
      };
      h.hT = handler('tolerant', DUP.tolerant); h.hN = handler('naive', DUP.naive);
      h.bk6 = api.cue(el('div', { class: 'card w6-bkfixed' }, [el('span', { class: 'w6-db-ico', 'aria-hidden': 'true' }), el('span', {}, [el('b', {}, BT.id), ` · ${BK.room_id} · ${span(BK.start, BK.end)} · `, el('b', { class: 'ok' }, trx('Confirmed')), ' · hiçbir deneme bunu değiştirmez'])]), 'booking');
      const dupPanel = el('div', { 'data-cond': 'duplicate-attempt', style: 'display:flex;flex-direction:column;gap:12px' }, [h.bk6, el('div', { style: 'display:grid;grid-template-columns:1fr 1fr;gap:16px' }, [h.hT, h.hN])]);
      // ---------------- the outbox and three crash points
      const flow = (title, kind, steps) => {
        const rows = steps.map((stp) => {
          const r = el('div', { class: `w6-fstep${stp.crash ? ' w6-fstep--crash' : ''} rv rv--rise` }, [el('span', { class: 'w6-fstep-i', 'aria-hidden': 'true' }, stp.crash ? '⚡' : stp.n), el('span', {}, stp.t)]);
          r.def = stp; return r;
        });
        rows.forEach((r, i) => api.cue(r, `design-${kind}-step-${i + 1}`));
        const card = api.cue(el('div', { class: `card w6-flow w6-flow--${kind}${kind === 'outbox' ? ' rv rv--rise' : ''}` }, [cardTitle(title, 'margin-bottom:6px;font-size:16px'), ...rows]), `design-${kind}`);
        card.rows = rows;
        return card;
      };
      h.fSep = flow('İki ayrı yazma', 'separate', [
        { n: '1', t: `yaz: ${BT.id} Onaylandı · commit`, at: 0 },
        { crash: true, t: 'süreç burada çöker', at: 0 },
        { n: '2', t: `yaz: ${NT.id} Bekliyor`, at: 0, lost: true },
      ]);
      h.fOut = flow(`${upper1(trx(CR.pattern))}`, 'outbox', [
        { n: '1', t: `tek commit: ${BT.id} Onaylandı ve ${NT.id} Bekliyor`, at: 2 },
        { crash: true, t: 'commit\'ten sonra, teslimden önce çökme', at: 3 },
        { n: '2', t: `bir işleyici ${NT.id} kaydını okur ve gönderir`, at: 3 },
        { crash: true, t: 'gönderimden sonra, işaretlemeden önce çökme', at: 4 },
        { n: '3', t: `işleyici yeniden başlar ve ${NT.id} bildirimini tekrar gönderir`, at: 4 },
      ]);
      h.results = CRASH.map((cp, i) => api.cue(el('div', { class: `card w6-crash w6-crash--${i === 0 ? 'bad' : i === 1 ? 'ok' : 'warn'} rv rv--rise` }, [
        el('div', { class: 'w6-crash-h' }, [el('span', { 'aria-hidden': 'true' }, '⚡'), el('b', {}, upper1(trx(cp.where)))]),
        el('p', {}, [el('b', {}, 'Geriye kalan: '), trx(cp.survives)]), el('p', { class: 'muted' }, upper1(trx(cp.meaning))),
      ]), `crash-${cp.id}`));
      h.practice = api.cue(el('div', { class: 'callout callout--accent rv rv--rise', style: 'font-size:17px;line-height:1.3;padding:8px 14px' }, [el('b', {}, 'Uygulamada: '), 'kuyruğa alınan işler çoğunlukla RabbitMQ ya da Kafka üzerinde yürür. Kuyruk işi taşır; bir tekrarın ne yapması gerektiğine karar vermez.']), 'in-practice');
      const outPanel = el('div', { 'data-cond': 'outbox', style: 'display:grid;grid-template-columns:1fr 1fr;gap:14px;align-content:start' }, [
        h.fSep, h.fOut, h.results[0], el('div', { style: 'display:flex;flex-direction:column;gap:10px' }, [h.results[1], h.results[2]]), el('div', { style: 'grid-column:1 / -1' }, h.practice),
      ]);
      stage.appendChild(el('div', { style: 'position:absolute;inset:0' }, [basePanel, dupPanel, outPanel]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, c = view.conditionId;
      if (c === 'two-timelines') {
        showIf(h.tl.bSubmit, true); showIf(h.tl.bConfirm, true); showIf(h.tl.nPending, true);
        showIf(h.tl.nAtt1, st >= 2); showIf(h.tl.nAtt2, st >= 3);
        const nowX = st >= 3 ? 1150 : st >= 2 ? 840 : 560;
        h.now.setAttribute('transform', `translate(${nowX} 0)`);
        const combo = st >= 3 ? AS.combinations[2] : st >= 2 ? AS.combinations[1] : AS.combinations[0];
        h.ariSees.replaceChildren(el('b', {}, trx(combo.user)));
        h.inbox.textContent = st >= 3 ? `Gelen kutusu: “${BT.id} rezervasyonunuz onaylandı: ${BK.room_id}, ${span(BK.start, BK.end)}”` : 'Gelen kutusu: henüz onay e-postası yok';
        h.supSees.replaceChildren(chip(trx(combo.notification), COMBO_KIND[combo.notification], { style: 'font-size:16px;padding:1px 10px;margin-right:8px' }), upper1(trx(combo.support)));
        h.comboRows.forEach((r, i) => { showIf(r, st >= 4); focusIf(r, st === 4 && i === (st >= 3 ? 2 : 0)); });
        showIf(h.combos, st >= 4);
        if (st === 2) glow(api, h.tl.nAtt1, RED, 1);
        if (st === 3) glow(api, h.tl.nAtt2, GREEN, 1);
      } else if (c === 'duplicate-attempt') {
        [h.hT, h.hN].forEach((card, i) => {
          showIf(card.att1, st >= 1); showIf(card.att2, st >= 2); showIf(card.effect, st >= 2);
          const n = st >= 2 && i === 1 ? 2 : st >= 1 ? 1 : 0;
          card.inbox.replaceChildren(...Array.from({ length: n }, () => el('span', { class: 'w6-mail', 'aria-hidden': 'true' }, '✉')), el('span', { class: 'w6-mail-n' }, n === 1 ? '1 e-posta' : `${n} e-posta`));
          card.classList.toggle('is-bad', i === 1 && st >= 2);
        });
        focusIf(h.bk6, st === 3);
        if (st === 2) glow(api, h.hN.inbox, RED, 2);
      } else {
        h.fSep.rows.forEach((r) => {
          showIf(r, st >= r.def.at);
          r.classList.toggle('is-lost', !!r.def.lost && st >= 1);
          if (r.def.lost) r.lastChild.textContent = st >= 1 ? `${r.def.t} · hiç gerçekleşmez` : r.def.t;
        });
        h.fOut.rows.forEach((r) => showIf(r, st >= r.def.at));
        showIf(h.fOut, st >= 2);
        showIf(h.results[0], st >= 1); showIf(h.results[1], st >= 3); showIf(h.results[2], st >= 4);
        focusIf(h.results[0], st === 1); focusIf(h.results[1], st === 3); focusIf(h.results[2], st === 4);
        showIf(h.practice, st >= 5);
        h.fSep.classList.toggle('is-dim', st >= 2);
        if (st === 2) glow(api, h.fOut, GREEN, 1);
      }
    },
    print: [
      { title: `${BT.id} ve ${NT.id}: iki zaman çizgisi ve her kombinasyonun anlamı`, condition: 'two-timelines', state: 4, note: `${BT.id}: ${BT.timeline.map(trx).join(' → ')}. ${NT.id}: ${NT.timeline.map(trx).join(' → ')}. ${AS.combinations.map((cmb) => `Rezervasyon ${trx(cmb.booking)}, e-posta ${cmb.notification === 'none' ? 'yok' : trx(cmb.notification)}: “${trx(cmb.user)}”; desteğin gördüğü: ${trx(cmb.support)}`).join('. ')}.` },
      { title: `${NT.id} için tekrarlanan bir teslim denemesi`, condition: 'duplicate-attempt', state: 3, note: `${trx(DUP.tolerant.name)}: ${trx(DUP.tolerant.does)} (${trx(DUP.tolerant.effect)}). ${trx(DUP.naive.name)}: ${trx(DUP.naive.does)} (${trx(DUP.naive.effect)}). ${upper1(trx(DUP.booking))}.` },
      { title: `İki ayrı yazma ve ${trx(CR.pattern)} ile çökme noktaları`, condition: 'outbox', state: 5, principle: true, note: `${CRASH.map((cp) => `${upper1(trx(cp.design))}, ${trx(cp.where)}: ${trx(cp.survives)}; ${trx(cp.meaning)}`).join('. ')}. ${trx(CR.guarantee_limit)}.` },
    ],
  };

  // =====================================================================
  // SCENE 7 · contracts-and-evolution (Bridge)
  // =====================================================================
  const CT = CE.contract;
  const CONS = CE.consumers;
  const CHG = Object.fromEntries(CE.changes.map((x) => [x.id, x]));
  const OAPI = CE.openapi;
  const RES_KIND = { works: 'ok', fails: 'bad', 'silently wrong': 'warn' };
  const respLines = (cond, st) => {   // the response body the producer sends in this state
    const id = CT.response[0], out = CT.response[1];
    const L = [{ k: id.field, v: id.example }, { k: out.field, v: out.example }];
    if (cond === 'add-field' && st >= 1) L.push({ k: CHG['add-field'].field, v: CHG['add-field'].example, cls: 'is-new' });
    if (cond === 'new-meaning' && st >= 1) L[1].cls = 'is-slip';
    if (cond === 'new-status') {
      if (st === 1) { L[1].v = CHG['new-status-abrupt'].to; L[1].cls = 'is-slip'; }
      if (st >= 3) L.push({ k: CHG['new-status-transition'].new_field, v: CHG['new-status-transition'].value, cls: 'is-new' });
      if (st >= 5) { L.splice(1, 1); }
    }
    return L;
  };
  const contractsAndEvolution = {
    id: 'contracts-and-evolution', role: 'bridge',
    heading: 'Alan eklemek ile anlam değiştirmek aynı şey değildir',
    lead: 'Rezervasyon sözleşmesi: çağıranın ne gönderdiği, ne geri aldığı, hangi hataların bulunduğu ve nasıl yeniden deneneceği. Yanıtlarını üç tüketen taraf okuyor.',
    principle: 'Uyumluluk, bir yayının üzerindeki etiket değil, gerçek üreten ve tüketen taraflar arasındaki ilişkidir.',
    principleShort: 'Bir alanı değiştirmeden önce onu kimin okuduğunu sorun.',
    conditions: [
      { id: 'the-contract', baseline: true, label: 'Başlangıç: bugünkü rezervasyon sözleşmesi', short: 'Sözleşme',
        states: [
          { caption: 'Rezervasyon bileşeni ile onu çağıran herkes arasında tek bir sözleşme. Onu parça parça somutlaştıralım.' },
          { caption: `**İstek:** ${listAnd(CT.request.map((f) => f.field))}. İşlem anahtarı (operation_key), 5. sahnedeki yeniden deneme kimliğidir.` },
          { caption: `**Kimlik bir alan değildir.** ${upper1(trx(CT.identity))}.` },
          { caption: `**Yanıt:** ${listAnd(CT.response.map((f) => f.field))}.` },
          { caption: `**Dört hata anlamı;** her birinin ne zaman kullanılacağı bellidir. “Hizmet kullanılamıyor” yanıtı ${trx(CT.errors[3].when)}.` },
          { caption: `**Yeniden deneme kuralı.** ${trx(CT.retry_rule)}` },
          { caption: `Bir **OpenAPI** tanımı ${trx(OAPI.describes)} anlatır. Şunları ise kanıtlamaz: ${OAPI.does_not_establish.map(trx).join('; ')}.` },
          { caption: 'Üç tüketen taraf bugünkü yanıtları kendi yöntemiyle okuyor. Üçü de çalışıyor.' },
        ] },
      { id: 'add-field', label: `Değişiklik: ${lower1(trx(CHG['add-field'].label))}`, short: 'Alan ekle',
        states: [
          { prompt: { question: `Yanıta ${CHG['add-field'].field} adında bir alan ekleniyor. Hangi tüketen taraflar çalışmayı sürdürür?`, options: ['Üçü de: eklemek her zaman güvenlidir', 'Web uygulaması ve kapı ekranı; katı gece aktarımı reddeder', 'Hiçbiri'] }, caption: 'Tek değişiklik: yanıtta yeni bir alan.' },
          { caption: `Üreten taraf **${CHG['add-field'].field}** alanını ekler. Başka hiçbir şey değişmez.` },
          { caption: `**${trx(CONS[0].name)}:** ${trx(CHG['add-field'].results.web[1])}.` },
          { caption: `**${trx(CONS[1].name)}:** ${trx(CHG['add-field'].results.display[1])}.` },
          { caption: `**${trx(CONS[2].name)}:** ${trx(CHG['add-field'].results.export[1])}.` },
          { caption: 'Alan eklemek, yalnızca bilmediğini yok sayan tüketen taraflar için güvenlidir.' },
        ] },
      { id: 'new-meaning', label: 'Değişiklik: aynı alan, yeni anlam', short: 'Aynı alan, yeni anlam',
        states: [
          { prompt: { question: 'Aynı alan, aynı değer: “Confirmed” artık R-01 denetlenmeden, istek gelir gelmez gönderiliyor. Ne bozulur?', options: ['Hiçbir şey: yanıt aynı görünüyor', 'Yalnızca gece aktarımı', 'Tüketen tarafların hepsi, üstelik hiçbir kontrol hata vermez'] }, caption: 'Baytlar aynı kalır. Yalnızca anlamları değişir.' },
          { caption: `Yanıt eskisiyle tıpatıp aynı: ${CT.response[1].field} “${CT.response[1].example}”. Ama artık karardan önce geliyor.` },
          { caption: `Tüketen taraflar yanıtı hâlâ ayrıştırır, ama hepsi yanılır: ${CONS.map((cn) => `${lower1(trx(cn.name))} ${trx(CHG['new-meaning'].results[cn.id][1])}`).join('; ')}.` },
          { caption: 'Değişen bir anlam, OpenAPI tanımı dâhil, her biçim kontrolünden geçer.' },
        ] },
      { id: 'new-status', label: 'Değişiklik: yeni durum değerleri', short: 'Yeni durum değerleri',
        states: [
          { prompt: { question: `${CT.response[1].field} değeri tek bir yayında “${CHG['new-status-abrupt'].from}” yerine “${CHG['new-status-abrupt'].to}” oluyor. Kapı ekranı ne yapar?`, options: ['Odayı sessizce boş gösterir', 'Açıkça hata verir', 'Çalışmayı sürdürür'] }, caption: 'Aynı rezervasyon, durumunun yeni bir yazılışı.' },
          { caption: `**Ani değişiklik:** web uygulaması çalışır, kapı ekranı ${trx(CHG['new-status-abrupt'].results.display[1])}, gece aktarımı ${trx(CHG['new-status-abrupt'].results.export[1])}.` },
          { caption: `**Bir geçiş, 1. adım:** ${lower1(trx(CHG['new-status-transition'].steps[0]))}.` },
          { caption: `**2. adım:** ${lower1(trx(CHG['new-status-transition'].steps[1]))}. Eski okuyanlar ${CT.response[1].field} alanını bulmaya devam eder.` },
          { caption: `**3. adım:** ${lower1(trx(CHG['new-status-transition'].steps[2]))}.` },
          { caption: `**4. adım:** ${lower1(trx(CHG['new-status-transition'].steps[3]))}. Yol boyunca hiçbir tüketen taraf bozulmadı.` },
          { caption: 'Resmin bütünü: her değişiklik, her tüketen taraf ve her hücrenin ardındaki varsayım.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      // ---- the contract card (left)
      const sec = (key, title, body) => api.cue(el('div', { class: 'w6-csec rv rv--rise' }, [el('div', { class: 'w6-csec-t' }, title), el('div', { class: 'w6-csec-b' }, body)]), `contract-${key}`);
      const fld = (f) => el('span', { class: 'w6-fld' }, [el('code', {}, f.field), el('span', {}, f.example)]);
      h.secs = {
        request: sec('request', 'İstek', el('div', { class: 'w6-flds' }, CT.request.map(fld))),
        identity: sec('identity', 'Kimlik', upper1(trx(CT.identity))),
        response: sec('response', 'Yanıt', el('div', { class: 'w6-flds' }, CT.response.map(fld))),
        errors: sec('errors', 'Hatalar', el('ul', { class: 'w6-errs' }, CT.errors.map((e) => el('li', {}, [el('b', {}, trx(e.meaning)), ` · ${trx(e.when)}`])))),
        retry: sec('retry', 'Yeniden deneme', trx(CT.retry_rule)),
      };
      const head = el('div', { class: 'w6-chead' }, [el('code', {}, CT.operation), el('span', { class: 'muted' }, 'Rezervasyon sözleşmesi')]);
      h.contract = api.cue(el('div', { class: 'card w6-contract' }, [head, ...Object.values(h.secs)]), 'contract');
      h.contract.querySelectorAll('.w6-fld').forEach((f) => api.cue(f, `field-${slug(f.firstChild.textContent)}`));
      h.secs.errors.querySelectorAll('li').forEach((li, i) => api.cue(li, `error-${i + 1}`));
      h.oapi = api.cue(el('div', { class: 'card w6-oapi rv rv--rise' }, [
        el('div', { class: 'w6-oapi-col' }, [el('b', { class: 'ok' }, 'OpenAPI tanımı şunları anlatır'), el('p', {}, upper1(trx(OAPI.describes)))]),
        el('div', { class: 'w6-oapi-col' }, [el('b', { class: 'bad' }, 'Şunları kanıtlamaz'), el('ul', {}, OAPI.does_not_establish.map((x) => el('li', {}, trx(x))))]),
      ]), 'openapi');
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, [h.contract, h.oapi]);
      // ---- the response the producer sends (right, top)
      h.respLines = el('div', { class: 'w6-json' });
      h.respNote = el('p', { class: 'w6-resp-note' });
      const resp = api.cue(el('div', { class: 'card w6-resp' }, [cardTitle('Rezervasyon bileşeninin gönderdiği yanıt', 'margin-bottom:4px;font-size:14px'), h.respLines, h.respNote]), 'response');
      // ---- the consumers
      h.cons = CONS.map((cn) => {
        const res = el('div', { class: 'w6-cres' });
        const card = api.cue(el('div', { class: 'card w6-cons' }, [el('div', { class: 'w6-cons-n' }, trx(cn.name)), el('p', { class: 'w6-cons-r' }, [el('b', {}, 'Okuduğu: '), cn.reads === 'outcome' ? cn.reads : trx(cn.reads)]), el('p', { class: 'w6-cons-s' }, upper1(trx(cn.style))), res]), `consumer-${cn.id}`);
        card.res = res; card.def = cn;
        return card;
      });
      const consRow = el('div', { class: 'w6-consrow' }, h.cons);
      h.consRow = consRow;
      // ---- the transition steps and the compatibility matrix
      h.steps = CHG['new-status-transition'].steps.map((t, i) => api.cue(el('li', { class: 'rv rv--rise' }, trx(t)), `transition-${i + 1}`));
      h.stepsCard = api.cue(el('div', { class: 'card w6-steps', 'data-cond': 'new-status' }, [cardTitle('Ani değişim yerine bir geçiş', 'margin-bottom:2px;font-size:14px'), el('ol', {}, h.steps)]), 'transition');
      const cell = (r) => el('td', {}, [chip(trx(r[0]), RES_KIND[r[0]], { style: 'font-size:14px;padding:0 9px' }), el('span', { class: 'w6-mx-why' }, trx(r[1]))]);
      const SHORT = {
        'add-field': `${CHG['add-field'].field} ekle`,
        'new-meaning': 'Aynı alan, yeni anlam',
        'new-status-abrupt': `Tek yayında “${CHG['new-status-abrupt'].from}” yerine “${CHG['new-status-abrupt'].to}”`,
        'new-status-transition': `${CHG['new-status-transition'].new_field} alanı üzerinden geçiş`,
      };
      const mxRows = CE.changes.map((ch) => api.cue(el('tr', {}, [el('th', { scope: 'row' }, SHORT[ch.id]), ...CONS.map((cn) => cell(ch.results[cn.id]))]), `matrix-${ch.id}`));
      h.matrix = api.cue(el('div', { class: 'card w6-matrix rv rv--rise', 'data-cond': 'new-status' }, el('table', { class: 'data-table data-table--compact' }, [
        el('thead', {}, el('tr', {}, [el('th', { scope: 'col' }, 'Değişiklik'), ...CONS.map((cn) => el('th', { scope: 'col' }, [trx(cn.name), el('span', { class: 'w6-mx-ass' }, trx(cn.style).split(';')[0])]))])),
        el('tbody', {}, mxRows),
      ])), 'matrix');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0;position:relative' }, [resp, consRow, h.stepsCard, h.matrix]);
      stage.appendChild(el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:560px minmax(0,1fr);gap:16px' }, [left, right]));
      return h;
    },
    render(h, view, api) {
      const st = view.state, c = view.conditionId;
      const base = c === 'the-contract';
      // contract sections
      const order = ['request', 'identity', 'response', 'errors', 'retry'];
      order.forEach((k, i) => { showIf(h.secs[k], base ? st >= i + 1 : true); focusIf(h.secs[k], base && st === i + 1); });
      showIf(h.oapi, base ? st >= 6 : c === 'new-meaning' && st >= 3);
      // response body
      const L = respLines(c, st);
      h.respLines.replaceChildren(el('span', { class: 'w6-json-b' }, '{'), ...L.map((x, i) => el('div', { class: `w6-json-l ${x.cls || ''}` }, [el('span', { class: 'w6-json-k' }, `"${x.k}"`), ': ', el('span', { class: 'w6-json-v' }, `"${x.v}"`), i < L.length - 1 ? ',' : ''])), el('span', { class: 'w6-json-b' }, '}'));
      h.respNote.textContent = c === 'new-meaning' && st >= 1 ? 'Baytlar aynı; artık R-01 denetlenmeden gönderiliyor' : c === 'new-status' && st === 1 ? 'Tek adımda yayınlandı' : c === 'new-status' && st >= 3 && st < 5 ? 'Geçiş süresince iki alan birden' : '';
      // consumers: what happens to each under the current change
      let key = null, upTo = 0;
      if (c === 'add-field' && st >= 2) { key = 'add-field'; upTo = st - 1; }
      else if (c === 'new-meaning' && st >= 2) { key = 'new-meaning'; upTo = 3; }
      else if (c === 'new-status' && st === 1) { key = 'new-status-abrupt'; upTo = 3; }
      else if (c === 'new-status' && st >= 2) { key = 'new-status-transition'; upTo = 3; }
      h.cons.forEach((card, i) => {
        let r = null;
        if (base && st >= 7) r = ['works', 'reads today’s answers'];
        else if (key && i < upTo) r = CHG[key].results[card.def.id];
        card.res.replaceChildren(...(r ? [chip(trx(r[0]), RES_KIND[r[0]], { style: 'font-size:15px;padding:1px 10px' }), el('span', {}, trx(r[1]))] : []));
        card.classList.toggle('is-bad', !!r && r[0] === 'fails');
        card.classList.toggle('is-warn', !!r && r[0] === 'silently wrong');
        card.classList.toggle('is-ok', !!r && r[0] === 'works');
        focusIf(card, c === 'add-field' && st === i + 2);
      });
      h.steps.forEach((li, i) => { showIf(li, c === 'new-status' && st >= i + 2); li.classList.toggle('is-now', c === 'new-status' && st === i + 2); });
      showIf(h.matrix, c === 'new-status' && st >= 6);
      const whole = c === 'new-status' && st >= 6;   // the matrix takes the place of the cards it summarizes
      h.stepsCard.style.display = whole ? 'none' : '';
      h.consRow.style.display = whole ? 'none' : '';
      if (c === 'new-status' && st === 1) glow(api, h.cons[1], GOLD, 1);
      if (c === 'add-field' && st === 4) glow(api, h.cons[2], RED, 1);
    },
    print: [
      { title: `Rezervasyon sözleşmesi, ${CT.operation}`, condition: 'the-contract', state: 7, note: `İstek: ${CT.request.map((f) => `${f.field} (${f.example})`).join(', ')}. Kimlik: ${trx(CT.identity)}. Yanıt: ${CT.response.map((f) => `${f.field} (${f.example})`).join(', ')}. Hatalar: ${CT.errors.map((e) => `${trx(e.meaning)} (${trx(e.when)})`).join('; ')}. ${trx(CT.retry_rule)} Bir OpenAPI tanımı ${trx(OAPI.describes)} anlatır; şunları kanıtlamaz: ${OAPI.does_not_establish.map(trx).join('; ')}.` },
      { title: `Eklenen alan: ${CHG['add-field'].field}`, condition: 'add-field', state: 5, note: CONS.map((cn) => `${trx(cn.name)} (${trx(cn.style)}): ${CHG['add-field'].results[cn.id].map(trx).join(', ')}`).join('. ') + '.' },
      { title: 'Aynı alan, yeni anlam', condition: 'new-meaning', state: 3, note: `${upper1(trx(CHG['new-meaning'].label))}. ${CONS.map((cn) => `${trx(cn.name)}: ${CHG['new-meaning'].results[cn.id].map(trx).join(', ')}`).join('. ')}.` },
      { title: 'Üreten ve tüketen tarafların uyumluluk matrisi', condition: 'new-status', state: 6, principle: true, note: `Geçiş adımları: ${CHG['new-status-transition'].steps.map((x) => lower1(trx(x))).join('; ')}. Her hücrenin varsayımı, tüketen tarafın okuma biçimidir: ${CONS.map((cn) => `${trx(cn.name)}: ${trx(cn.style).replace('; ', ', ')}`).join('; ')}.` },
    ],
  };

  // =====================================================================
  // SCENE 8 · architecture-decision (Bridge)
  // =====================================================================
  const CS8 = AD.changed_scope;
  const SECTIONS = [
    { key: 'context', title: 'Bağlam', body: () => trx(REC.context) },
    { key: 'decision', title: 'Karar', body: () => trx(REC.decision) },
    { key: 'scenarios', title: 'Kalite senaryoları', body: () => el('div', { class: 'w6-qs' }, REC.scenarios.map((q) => el('div', { class: 'w6-qsrow' }, [el('b', {}, q.id), el('span', {}, [trx(q.situation), el('span', { class: 'w6-qs-arrow' }, ' → '), el('i', {}, trx(q.expected))]), el('span', { class: 'w6-qs-by' }, trx(q.protected_by))]))) },
    { key: 'tradeoffs', title: 'Ödünleşimler', body: () => el('ul', {}, REC.tradeoffs.map((t) => el('li', {}, trx(t)))) },
    { key: 'ownership', title: 'Sahiplik', body: () => trx(REC.ownership) },
    { key: 'failures', title: 'Parçalar arızalanınca', body: () => el('ul', {}, REC.failures.map((t) => el('li', {}, trx(t)))) },
    { key: 'revisit', title: 'Yeniden ele alma koşulları', body: () => el('ul', {}, REC.revisit_when.map((t) => el('li', { 'data-trigger': t }, trx(t)))) },
  ];
  const architectureDecision = {
    id: 'architecture-decision', role: 'bridge',
    heading: 'Hangi yapı vaatleri korur?',
    lead: `${REC.id}, Campus Rooms'un varsayılan mimarisinin gerekçesini kaydeder. Önce bölüm bölüm okuyun, sonra bir koşulu değiştirin.`,
    principle: 'Mimari kararlar, hangi gereksinimleri koruduklarını ve hangi varsayımların seçimi değiştireceğini açıklamalıdır.',
    principleShort: 'Bir seçimin neyi koruduğunu ve onu neyin değiştireceğini yazın.',
    conditions: [
      { id: 'one-campus', baseline: true, label: `Başlangıç: ${lower1(trx(REC.context).split('.')[0])}`, short: 'Tek kampüs',
        states: [
          { prompt: { question: 'Campus Rooms için bu mimariyi hangi kanıt destekler?', options: ['En modern tarz olması', 'En az kutuya sahip olması', 'Koruduğu gereksinimlerin sınanabilir senaryolar olarak yazılmış olması'] }, caption: `Bir diyagram neyin seçildiğini gösterir. ${REC.id} nedenini söyler.` },
          { caption: '**Bağlam:** tek kampüs, tek ekip ve yapının tutması gereken üç vaat.' },
          { caption: '**Karar:** tek modüler uygulama, tek atomik aralık kuralı, rezervasyonla birlikte commit edilen bildirimler, işlem anahtarları.' },
          { caption: '**Kalite senaryoları** her vaadi sınayabileceğiniz bir senaryoya dönüştürür: bir yarış, bir kesinti, kaybolan bir yanıt.' },
          { caption: '**Ödünleşimler ve sahiplik:** seçimin bedeli ve hangi parçadan kimin sorumlu olduğu.' },
          { caption: '**Parçalar arızalanınca:** davranışa önceden karar verilir, üretim ortamında keşfedilmez.' },
          { caption: `**Yeniden ele alma koşulları**, kararı yeniden açacak değişiklikleri adlandırır. ${trx(REC.baseline_note)}.` },
        ] },
      { id: 'several-campuses', label: 'Değişiklik: bağımsız işletilen birkaç kampüs', short: 'Birkaç kampüs',
        states: [
          { prompt: { question: `Campus Rooms artık ${trx(CS8.change).split(',')[0]} için çalışıyor. ${REC.id} kaydına ne olmalı?`, options: ['Aynen kalmalı: şimdiye kadar işe yaradı', 'Yeniden açılmalı: yeniden ele alma koşullarından biri gerçekleşti', 'Yerine her yerde servisler kullanılmalı'] }, caption: `Koşullar değişiyor: ${trx(CS8.change)}.` },
          { caption: `“${trx(CS8.trigger)}” koşulu gerçekleşti. ${REC.id} yeniden ele alınmalı.` },
          { caption: 'Yeniden ele alınması gerekenler: sahiplik, yetkili karar, ağ bölünmeleri ve sözleşmeler.' },
          { caption: `${trx(CS8.not_solved)}`, principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      // ---- the chosen structure, drawn small inside the record
      const W = 600, H = 216;
      const svg = window.VC.svg(W, H, { label: `${REC.id} kaydının seçtiği mimari`, uid: (x) => api.uid(`ad-${x}`), class: 'w6-adsvg' });
      const lay = s('g', {}); lay.uid = svg.uid; svg.appendChild(lay);
      lay.appendChild(s('rect', { x: 8, y: 12, width: 404, height: 120, rx: 14, class: 'w6-deploy-r' }));
      lay.appendChild(text(22, 34, 'Uygulama', { class: 'w6-deploy-t' }));
      ['Booking', 'Policy', 'Room Catalog', 'Storage'].forEach((n, i) => lay.appendChild(archBox({ x: 20 + i * 98, y: 44, w: 88, h: 58, label: trx(n).split(' '), en: n, lh: 17, cls: 'w6-mod w6-mod--tiny' })));
      lay.appendChild(text(210, 122, 'oda başına tek atomik aralık kuralı', { class: 'w6-svg-note', 'text-anchor': 'middle' }));
      const db = archBox({ x: 76, y: 150, w: 290, h: 62, kind: 'store', label: trx('Booking database'), en: 'Booking database', sub: 'rezervasyon · bekleyen iş · anahtar' });
      lay.appendChild(db);
      const wk = archBox({ x: 440, y: 36, w: 150, h: 72, label: trx(WORKER.new_container.name).split(' '), en: WORKER.new_container.name, lh: 18, cls: 'w6-mod w6-mod--tiny w6-mod--hot' });
      lay.appendChild(wk);
      arrow(lay, { from: { x: 221, y: 132 }, to: { x: 221, y: 152 } });
      arrow(lay, { from: { x: 515, y: 108 }, via: [{ x: 515, y: 182 }], to: { x: 366, y: 182 }, dashed: true, kind: 'accent' });
      svg.style.height = `${H}px`;
      cueDrawing(api, svg, 'chosen');
      h.diagram = api.cue(el('div', { class: 'w6-rslot', 'data-cond': 'one-campus' }, [el('div', { class: 'w6-rsec-t' }, `${REC.id} neyi seçiyor`), svg]), 'diagram');
      h.situation = api.cue(el('div', { class: 'card rv rv--rise w6-situation', 'data-cond': 'several-campuses' }, [el('div', { class: 'w6-rsec-t' }, 'Yeni koşullar'), el('p', {}, `${upper1(trx(CS8.change))}.`)]), 'situation');
      h.reconsider = api.cue(el('div', { class: 'card rv rv--rise w6-reconsider', 'data-cond': 'several-campuses' }, [el('div', { class: 'w6-rsec-t' }, 'Yeniden ele alınacaklar'), el('ul', {}, CS8.reconsider.map((q) => el('li', {}, trx(q))))]), 'reconsider');
      // ---- the record: two columns of sections
      h.secs = SECTIONS.map((sc) => api.cue(el('div', { class: 'w6-rsec rv rv--rise' }, [el('div', { class: 'w6-rsec-t' }, sc.title), el('div', { class: 'w6-rsec-b' }, sc.body())]), `record-${sc.key}`));
      const sec = (k) => h.secs[SECTIONS.findIndex((x) => x.key === k)];
      sec('scenarios').querySelectorAll('.w6-qsrow').forEach((r, i) => api.cue(r, `qs-${i + 1}`));
      ['tradeoffs', 'failures', 'revisit'].forEach((k) => sec(k).querySelectorAll('li').forEach((li, i) => api.cue(li, `${k}-${i + 1}`)));
      h.status = chip(trx(REC.status), 'ok', { style: 'font-size:15px;padding:2px 10px;margin-left:auto' });
      api.cue(h.status, 'record-status');
      h.reqs = el('div', { class: 'w6-rreqs' }, [el('span', { class: 'w6-rreqs-k' }, 'Korudukları'), ...REC.requirements.map((r) => chip(r, 'violet', { style: 'font-size:15px;padding:1px 10px' })), el('span', { class: 'muted', style: 'font-size:15px' }, 've kayıp yanıttan sonra güvenli yeniden deneme')]);
      const colL = el('div', { class: 'w6-rcol' }, [sec('context'), sec('decision'), sec('ownership'), h.diagram, h.situation, h.reconsider]);
      const colR = el('div', { class: 'w6-rcol' }, [sec('scenarios'), sec('tradeoffs'), sec('failures'), sec('revisit')]);
      const record = api.cue(el('div', { class: 'card w6-record' }, [
        el('div', { class: 'w6-rhead' }, [el('span', { class: 'w6-rid' }, REC.id), el('span', { class: 'w6-rtitle' }, trx(REC.title)), h.status]),
        h.reqs, el('div', { class: 'w6-rbody' }, [colL, colR]),
      ]), 'record');
      stage.appendChild(el('div', { style: 'position:absolute;inset:0' }, [record]));
      h.trigger = record.querySelector(`[data-trigger="${CS8.trigger}"]`);
      return h;
    },
    render(h, view) {
      const st = view.state, base = view.conditionId === 'one-campus';
      const at = { context: 1, decision: 2, scenarios: 3, tradeoffs: 4, ownership: 4, failures: 5, revisit: 6 };
      h.secs.forEach((n, i) => { const k = SECTIONS[i].key; showIf(n, base ? st >= at[k] : true); focusIf(n, base ? st === at[k] : false); });
      if (h.trigger) h.trigger.classList.toggle('w6-fired', !base && st >= 1);
      const due = !base && st >= 1;
      h.status.textContent = due ? 'Yeniden ele alınmalı' : trx(REC.status);
      h.status.className = `chip chip--${due ? 'warn' : 'ok'}`;
      focusIf(h.secs[SECTIONS.findIndex((x) => x.key === 'revisit')], !base && st === 1);
      showIf(h.situation, !base);
      showIf(h.reconsider, !base && st >= 2);
    },
    print: [
      { title: `${REC.id}: ${trx(REC.title)}`, condition: 'one-campus', state: 6, principle: true, note: `Durum: ${trx(REC.status)}. Korudukları: ${REC.requirements.join(', ')} ve güvenli yeniden denemeler. Bağlam: ${trx(REC.context)} Karar: ${trx(REC.decision)} Yeniden ele alma koşulları: ${REC.revisit_when.map((x) => lower1(trx(x))).join('; ')}. ${trx(REC.baseline_note)}.` },
      { title: `Değişiklik: ${trx(CS8.change)}`, condition: 'several-campuses', state: 3, note: `“${trx(CS8.trigger)}” koşulu gerçekleşti. Yeniden ele alınacaklar: ${CS8.reconsider.map((x) => lower1(trx(x))).join('; ')}. ${trx(CS8.not_solved)}` },
    ],
  };

  // =====================================================================
  // PAGE · principles and checks
  // =====================================================================
  const CHECKS = [   // plan Section 8, questions 1 to 5, and the answered transfer question (fixtures transfer_checks.w06)
    { q: 'İki uygunluk kontrolü neden aynı anda “uygun” sonucu verebilir?', a: 'Çünkü herhangi bir yazma için kural uygulatılmadan önce ikisi de aynı eski durumu görebilir.' },
    { q: 'Onay neden her bildirim denemesini beklememeli?', a: 'Çünkü bu, R-04\'e göre rezervasyon vaadini gereksiz yere bir dış bağımlılığa bağlar; ayrılan işin de güvenilir biçimde izlenmesi gerekir.' },
    { q: 'Bir işlem anahtarı farklı bir içerikle yeniden kullanılırsa ne olmalı?', a: 'Tanımlı bir çakışma ya da ret yanıtı verilmeli; değişen istek sessizce ilk işlem sayılmamalıdır.' },
    { q: 'C4 kapsayıcısı her zaman bir Docker kapsayıcısı mıdır?', a: 'Hayır. C4 modelinde bir uygulama ya da veri deposu sınırını belirtir, belirli bir paketleme teknolojisini değil.' },
    { q: 'Rezervasyon ve bekleyen bildirim atomik olarak commit edildikten sonraki bir çökmeden geriye ne kalır?', a: 'Rezervasyon ve bekleyen iş kayıtlı kalır; teslim yine de kurtarma gerektirir ve sonraki bir yeniden deneme, teslim denemesini tekrarlayabilir.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const SCENES = [architectureZoom, requestJourney, monolithAndServices, concurrentBooking, retryAndIdempotency, asyncAndConsistency, contractsAndEvolution, architectureDecision];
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
    ['Mimari görünümü', 'Bir sistemin, belirtilmiş tek bir ayrıntı düzeyindeki çizimi.'],
    ['Sistem bağlamı', 'Sistemin tamamı, kullanıcıları ve bağımlı olduğu dış sistemler.'],
    ['Kapsayıcı (C4 container)', 'Ayrı çalışan bir uygulama ya da veri deposu; Docker kapsayıcısı olması gerekmez.'],
    ['Bileşen', 'Çalışan tek bir uygulamanın içinde, tek sorumluluğu olan bir parça.'],
    ['Dağıtım sınırı', 'Ayrı yayınlanıp çalıştırılan bir parçanın bittiği, bir başkasının başladığı yer.'],
    ['Senkron çağrı (synchronous)', 'Çağıran taraf, devam etmeden önce yanıtı bekler.'],
    ['Eşzamansız iş (asynchronous)', 'Şimdi kaydedilen, çağıran taraf yoluna devam ederken sonra tamamlanan iş.'],
    ['Zaman aşımı (timeout)', 'Bekleyen taraf beklemeyi bırakır; bu, karşı taraf hakkında hiçbir şey söylemez.'],
    ['Bilinmeyen sonuç', 'İstekte bulunan, işlemin etkili olup olmadığını bilemez.'],
    ['Değişmez kural (invariant)', 'R-01 gibi, her durumda geçerli olması gereken kural.'],
    ['İç içe geçme sırası (interleaving)', 'Eş zamanlı işlemlerin adımlarının gerçekte çalıştığı sıra.'],
    ['Atomik', 'Bölünemez tek bir adım olarak yapılan: arada hiçbir şey olmaz.'],
    ['Yalıtım düzeyi (isolation level)', 'Bir veritabanı işleminin (transaction), aynı anda çalışan diğerlerini ne kadar görebildiği.'],
    ['Eş etkili (idempotent)', 'İşlemi tekrarlamanın etkisi, onu bir kez yapmakla aynıdır.'],
    ['İşlem anahtarı (idempotency key)', 'Yeniden denemenin tanınabilmesi için amaçlanan tek bir eyleme verilen kimlik.'],
    ['İşlemsel giden kutusu (transactional outbox)', 'Bekleyen işin, onu doğuran değişiklikle birlikte commit edilmesi (tek seferde kalıcı olması).'],
    ['Uyumluluk', 'Bir değişiklikten sonra üreten taraf ile gerçek tüketen tarafların hâlâ birlikte çalışıp çalışmadığı.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society, Guide to the Software Engineering Body of Knowledge (SWEBOK V4.0a)', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI, Computer Science Curricula 2023, final report', 'https://csed.acm.org/final-report/'],
    ['S08', 'Simon Brown, the C4 model', 'https://c4model.com/'],
    ['S09', 'IETF, RFC 9110: HTTP Semantics', 'https://www.rfc-editor.org/rfc/rfc9110.html'],
    ['S10', 'PostgreSQL documentation, Transaction Isolation', 'https://www.postgresql.org/docs/current/transaction-iso.html'],
    ['S52', 'OpenAPI Initiative, OpenAPI Specification 3.2.1', 'https://spec.openapis.org/oas/v3.2.1.html'],
  ];
  const IN_PRACTICE = 'HTTP sözleşmeleri çoğunlukla OpenAPI ile tanımlanır; PostgreSQL, zaman aralıkları için çakışma yasağını bir dışlama kısıtıyla (exclusion constraint) uygulatabilir; kuyruğa alınan işler çoğunlukla RabbitMQ ya da Kafka üzerinde yürür; servisler ise Docker imajları olarak dağıtılır. Docker imajı bir paketleme biçimidir, C4 modelindeki kapsayıcı değildir.';
  const PRACTICE_YEAR = (String(AD.reviewed).match(/\b(\d{4})\b/) || [])[1];
  if (!PRACTICE_YEAR) throw new Error('fixture w06/architecture-decision carries no year for the dated In practice examples');
  const IN_PRACTICE_TITLE = `Uygulamada · ${PRACTICE_YEAR} yılından örnekler`;
  const HANDOFF_QUESTION = 'Birkaç kişi, niyeti ya da güveni kaybetmeden tek bir sistemi birlikte nasıl değiştirebilir?';
  const CARRIED = [
    'Rezervasyon sözleşmesi: istek, yanıt, hata anlamları ve işlem anahtarıyla yeniden deneme kuralı.',
    `${REC.id} (${lower1(trx(REC.title))}) ve yeniden ele alma koşulları.`,
    `İstekler yarıştığında oda başına tek atomik karar, ${CB.invariant} kuralını korur.`,
  ];
  const sources = {
    kind: 'page', id: 'sources', role: 'page',
    heading: 'Sonraki haftaya taşınanlar ve okuma kaynakları',
    lead: 'Gelecek hafta bu sistemi birkaç kişi birlikte değiştiriyor. Sözleşmeler ve karar kaydı onlarla birlikte yola devam ediyor.',
    printRole: 'Devir, terimler, kaynaklar',
    build(body, api) {
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:14px;min-height:0' }, [
        api.cue(el('div', { class: 'handoff', style: 'font-size:26px;padding:16px 22px' }, [el('span', { class: 'muted', style: 'font-size:19px;display:block;margin-bottom:8px;font-family:var(--font-text);font-weight:500' }, '7. hafta bu soruyla başlıyor:'), el('span', { class: 'quote' }, HANDOFF_QUESTION)]), 'handoff'),
        api.cue(el('div', { class: 'card', style: 'padding:12px 18px' }, [cardTitle('7. haftaya taşınanlar'), el('ul', { style: 'font-size:18px;line-height:1.36;display:flex;flex-direction:column;gap:6px' }, CARRIED.map((t) => el('li', {}, t)))]), 'carried'),
        api.cue(el('div', { class: 'card', style: 'padding:12px 18px' }, [cardTitle(IN_PRACTICE_TITLE), el('p', { style: 'font-size:17px;line-height:1.36' }, IN_PRACTICE)]), 'in-practice'),
      ]);
      const middle = api.cue(el('div', { class: 'card', style: 'min-height:0;padding:12px 18px;align-self:start' }, [cardTitle('Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:22px;font-size:14.5px;line-height:1.22' }, TERMS.map(([t, d]) => el('div', { style: 'break-inside:avoid;margin-bottom:5px' }, [el('dt', {}, t), el('dd', {}, d)])))]), 'terms');
      const right = api.cue(el('div', { class: 'card', style: 'min-height:0;padding:12px 18px;align-self:start' }, [cardTitle('Bu dersin kaynakları'), el('ul', { class: 'source-list', style: 'font-size:16px;gap:7px' }, SOURCES.map(([k, t, u]) => el('li', {}, [el('span', { class: 'key' }, k), el('span', {}, [t, ' ', el(api.record ? 'span' : 'a', api.record ? { class: 'url', style: 'font-size:14px' } : { class: 'url', href: u, style: 'font-size:14px' }, u)])])))]), 'sources');   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:540px minmax(0,1fr) 450px;gap:22px;height:100%;min-height:0' }, [left, middle, right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('div', { class: 'handoff' }, [el('span', { class: 'muted', style: 'display:block;font-size:14px' }, '7. hafta bu soruyla başlıyor:'), el('span', { class: 'quote' }, HANDOFF_QUESTION)]),
          el('h3', {}, '7. haftaya taşınanlar'), el('ul', {}, CARRIED.map((t) => el('li', {}, t))),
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
    week: 6, file: FILE,
    shortTitle: 'Hafta 06',
    wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'Mimari, etkileşimler ve dağıtık sistemlerde hatalar',
    question: WEEK_Q,
    coverLead: '6. ders için öğrenci notları. Campus Rooms artık tek bir kutu değil: parçaları çalışır, birbirini bekler ve ayrı ayrı arızalanır. Her sahne bir senaryo gösterir, tahmin etmenizi ister, mekanizmayı ortaya koyar, bir koşulu değiştirir, sonuçları karşılaştırır ve ilkeyi adlandırır: üç düzeyde mimari görünümler, gerçek sınırlardan geçen tek bir istek, modüler uygulama ile ayrı servislerin karşılaştırması, yarışan iki rezervasyon, kaybolan bir yanıt ve güvenli yeniden deneme, e-postası bekleyen onaylanmış bir rezervasyon, bir sözleşme ve onu tüketen taraflar, bir de karar kaydı.',
    coverNote: 'Campus Rooms kurgusal bir oda rezervasyon hizmetidir; her değer bir öğretim örneğidir ve her milisaniye değeri örnek bir etikettir. Kod, Python benzeri sözde koddur.',
    pages: [opening, outcomes, { kind: 'scene', scene: architectureZoom }, { kind: 'scene', scene: requestJourney }, { kind: 'scene', scene: monolithAndServices },
      { kind: 'scene', scene: concurrentBooking }, { kind: 'scene', scene: retryAndIdempotency }, answers, { kind: 'scene', scene: asyncAndConsistency },
      { kind: 'scene', scene: contractsAndEvolution }, { kind: 'scene', scene: architectureDecision }, principles, sources],
  });
})();
