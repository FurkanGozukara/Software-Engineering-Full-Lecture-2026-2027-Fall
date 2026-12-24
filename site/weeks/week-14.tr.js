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

   Turkish edition (week-14.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads demo-fixtures.tr.js and
   assets/fixtures/tr/week-14.js; comparisons, lookups and cue names keep
   the English fixture values. Terms: notes/week-14.tr-terminology.md.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  /** Display name of a scene role; the role value itself is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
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

  const FILE = 'week-14.tr.html';
  const WEEK_Q = 'Bir değişikliği, insan ihtiyacından işletim kanıtına kadar, baştaki vaadi gözden kaçırmadan açıklayabilir miyiz?';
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
  const upper1 = (str) => String(str).charAt(0).toLocaleUpperCase('tr') + String(str).slice(1);

  // identifiers stay whole and keep their case
  const ID_SRC = '\\[\\d\\d:\\d\\d,\\d\\d:\\d\\d\\)|\\d\\d:\\d\\d–\\d\\d:\\d\\d|\\d\\d:\\d\\d|R-0[1-6]|U-0[12]|B-00[1-3]|C101|C202|S-01|S\\d{2}|A-11[01]|DR-00[12]|v[12]|GitHub Actions|GitHub Issues|OpenTelemetry|Campus Rooms|Rezervasyonlarım|closure-cue|\\d+\\. hafta|\\d\\. sahne';
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) =>
    (i % 2 ? el('span', { class: 'w14-nw' }, part) : document.createTextNode(part)));
  const title = (str) => el('div', { class: 'w14-title' }, nb(str));
  /** Lower-case only a leading capitalized word, so identifiers (R-06, B-002, UI) keep their case. */
  const lc = (s) => String(s).replace(/^([A-ZÇĞİÖŞÜ])(?=[a-zçğıöşü])/, (c) => c.toLocaleLowerCase('tr'));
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
  const CAP_SRC = ID_SRC.replace('|\\d+\\. hafta|\\d\\. sahne', '');
  function protectIds(caption) {
    caption = caption.replace(/(\d\.) (hafta|sahne)/g, '$1\u00a0$2');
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
    if (eyebrow) eyebrow.textContent = revealed ? 'Cevap' : 'Cevabı görmeden karar ver';
    if (prompt) prompt.classList.toggle('is-revealed', revealed);
    if (!revealed || !prompt) return;
    prompt.querySelectorAll('.prompt-options li').forEach((li, i) => {
      const key = li.querySelector('.opt-key');
      if (i === st.answer) {
        li.classList.add('is-answer');
        if (key) key.textContent = `${String.fromCharCode(65 + i)} ✓`;
        li.setAttribute('aria-label', `Doğru cevap: ${li.textContent}`);
        pop(api, li);
      } else li.classList.add('is-other');
    });
  }

  const predict = (question, options, answer) => ({ prompt: { question, options }, answer });
  const ask = (p, caption) => ({ caption, prompt: p.prompt });
  const reveal = (p, caption, extra = {}) => Object.assign({ caption, prompt: p.prompt, answer: p.answer }, extra);
  const answerText = (p) => `(${String.fromCharCode(65 + p.answer)}) ${p.prompt.options[p.answer]}`;
  /** Reading-copy form: the question, then its answer. */
  const qa = (p) => `Soru: ${p.prompt.question} Cevap: ${answerText(p)}.`;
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
    { who: `${BO} · ${B002.owner}`, fact: `${B002.id} sahibi, ${dash(B002.interval)}`, more: `${B002.id} günler önce onaylandı; ${BO} ona güveniyor.`, bar: 'b002' },
    { who: `${ARI} · ${REQ.user}`, fact: `${B001.id} sahibi; ${dash(REQ.interval)} arasını da istiyor`, more: 'Yeni isteği onaylanacak mı, bilmek istiyor.', bar: 'req' },
    { who: `${STAFF} · personel`, fact: 'Bakım ihtiyacını bildirdi', more: 'Kapanışı kaydetmek için açık ve izinli bir yol gerekiyor.', bar: 'band' },
  ];
  function openingCalendar(api) {
    const t = timeline(1248, 230, 9, 18, `${CLOSURE.room}, gelecek perşembe: ${ARI} için ${B001.id} 10:00–11:00, ${BO} için ${B002.id} 14:00–15:00 ve ${ARI} için 15:00–16:00 isteği; üzerinde sınırları belirsiz bir öğleden sonra kapanışı`);
    const vague = band(t, '12:00', '18:00', 32, 200, '“öğleden sonra”', 'is-vague');
    const b1 = bar(t, B001.start, B001.end, 36, 76, [B001.id, ARI]);
    const b2 = bar(t, ivl(B002.interval)[0], ivl(B002.interval)[1], 36, 76, [B002.id, BO]);
    const rq = bar(t, ivl(REQ.interval)[0], ivl(REQ.interval)[1], 120, 76, [ARI, 'istiyor'], 'is-dashed');
    t.svg.append(ticks(t, 226), vague, b1, b2, rq);
    return { svg: t.svg, bars: { b002: b2, req: rq, band: vague } };
  }
  const opening = {
    kind: 'page',
    id: 'opening',
    heading: `${CLOSURE.room} bakım için kapanmalı. Bu odaya şimdiden kim güveniyor?`,
    lead: `Kurgusal bir personel raporu: ${CLOSURE.room}, gelecek perşembe öğleden sonra.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      const report = cue(api, card([title(`Personel raporu · kurgusal · gönderen ${STAFF}`), el('p', { class: 'w14-read' }, nb(`“${trx(NND.report)}”`))]), 'staff-report');
      const cal = openingCalendar(api);
      const calCard = cue(api, card([title(`${CLOSURE.room} · gelecek perşembe · rezervasyonlar ve bir istek`), cal.svg]), 'calendar');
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
        cue(api, el('div', { class: 'w14-note w14-note--violet' }, nb(`Bu ders, bu tek değişikliği yayınına kadar izler, sonra ${BO}'ya döner.`)), 'arc'),
      ]));
      protectTree(body);
      body.reset = () => people.forEach((p) => p.reset());
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(
        el('p', {}, `${STAFF} tarafından gönderilen kurgusal personel raporu: “${trx(NND.report)}”`),
        el('p', {}, `${CLOSURE.room} için gelecek perşembe iki rezervasyon var: ${B001.id} (${ARI}, ${B001.start}–${B001.end}, Onaylandı) ve ${B002.id} (${BO}, ${B002.interval}, Onaylandı). ${ARI} ayrıca ${REQ.interval} aralığını istiyor.`),
        el('h3', {}, 'İlgili kişiler'),
        list(PEOPLE.map((p) => `${p.who}: ${p.fact}. ${p.more}`)),
      );
    },
  };

  // ================================================================== Page 2: Recall
  const RULES = [
    ['R-01', 'Çakışma yok; [başlangıç,bitiş)'],
    ['R-02', '30–120 dakika, sınırlar dâhil'],
    ['R-03', 'Yalnızca sahibi, başlamadan iptal eder'],
    ['R-04', 'Bildirim gitmese de rezervasyon kalır'],
    ['R-05', 'Klavyeyle kullanım; algılanır durum'],
  ];
  const RECORD = [
    ['İhtiyaç', 'new-need-old-promises'], ['Kural', 'new-need-old-promises'], ['Tasarım', 'locate-authority'],
    ['Kontroller', 'verification-weave'], ['Yayın', 'release-with-a-fault'], ['Gözlem', 'release-with-a-fault'],
    ['Açık soru', 'engineering-explanation'],
  ];
  const recall = {
    kind: 'page',
    id: 'recall',
    heading: 'Beş kural hâlâ geçerli. Bir konu 1. haftadan beri bekliyor.',
    lead: 'R-01–R-05 bu derse değişmeden geliyor; kapanış sorusunun ise zamanı geldi.',
    printRole: 'Hatırlatma',
    build(body, api) {
      const rules = cue(api, card([title('Taşınan kurallar'), el('ul', { class: 'w14-list' }, RULES.map(([id, txt]) => el('li', {}, [
        el('span', { class: 'w14-rule-id', style: 'width:92px;flex:0 0 92px' }, id), el('span', {}, nb(txt)),
      ])))]), 'rules');
      const thread = cue(api, card([title('Bilerek açık bırakılan kapanış konusu'), el('ul', { class: 'w14-list', style: 'gap:10px' }, NND.thread.map((t) => el('li', {}, [
        el('span', { class: 'w14-tag w14-tag--violet', style: 'margin-right:12px;margin-top:3px' }, `${t.week}. hafta`), el('span', {}, nb(trx(t.text))),
      ])))]), 'closure-thread');
      const chips = RECORD.map(([name, id], i) => cue(api, el('a', Object.assign({ class: 'w14-tile w14-link', style: 'min-height:50px;padding:4px 14px' }, goTo(api, id)), [
        el('span', {}, name), el('span', { class: 'n' }, String(SCENE_NO[id])),
      ]), `record-${i + 1}`));
      const flow = [];
      chips.forEach((c, i) => { flow.push(c); if (i < chips.length - 1) flow.push(el('span', { class: 'w14-soft', 'aria-hidden': 'true', style: 'font-size:30px' }, '→')); });
      body.append(el('div', { class: 'w14-page' }, [
        el('div', { class: 'w14-grid', style: 'grid-template-columns:560px 706px;gap:14px;align-items:start' }, [rules, thread]),
        cue(api, card([title('Bu ders tek bir karar kaydını doldurur; her parça kendi sahnesini açar'), el('div', { class: 'w14-row', style: 'flex-wrap:wrap;gap:8px 8px' }, flow)]), 'decision-record'),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, 'Taşınan kurallar'), list(RULES.map(([id, txt]) => `${id}: ${txt}`)),
        el('h3', {}, 'Kapanış konusu'), list(NND.thread.map((t) => `${t.week}. hafta: ${trx(t.text)}`)),
        el('h3', {}, 'Bu dersin doldurduğu karar kaydı'), list(RECORD.map(([name, id]) => `${name}: ${SCENE_NO[id]}. sahne, ${FILE}#/${id}`)));
    },
  };

  // ================================================================== Page 3: Outcomes
  const OUTCOMES = [
    ['Yeni bir kullanıcı ihtiyacını gereksinim, model, tasarım kararı, doğrulama ve işletim gözlemi boyunca izlemek.', '1–5. ve 8. sahneler'],
    ['Yeni bir özelliğe karar verilirken hangi yerleşik değişmez kuralların aynı kaldığını belirlemek.', '1–3. sahneler'],
    ['İki değişiklik stratejisini aynı kısıtlar ve kanıtlar altında karşılaştırmak.', '6. sahne'],
    ['Bir yayın ya da kurtarma kararını varsayımları ve sonuçlarıyla açıklamak.', '5. sahne'],
    ['Genel bir mühendislik ilkesini dersten somut bir karşı örnekle ifade etmek.', '7. sahne'],
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'Bu dersin sonunda şunları yapabileceksiniz',
    lead: 'Beş kazanım, her birini taşıyan sahneler ve bu dersin sorusu.',
    printRole: 'Kazanımlar',
    build(body, api) {
      const rows = OUTCOMES.map(([t, sc], i) => cue(api, el('li', { style: 'grid-template-columns:40px minmax(0,1fr) 170px' }, [
        el('span', { class: 'n' }, String(i + 1)), el('span', {}, t), el('span', { class: 'w14-tag w14-tag--accent', style: 'justify-self:end' }, sc),
      ]), `outcome-${i + 1}`));
      body.append(el('div', { class: 'w14-page' }, [
        el('ol', { class: 'outcome-list', style: 'gap:10px' }, rows),
        cue(api, card([title('Bu dersin sorusu'), el('p', { class: 'w14-big' }, WEEK_Q)]), 'central-question'),
        cue(api, el('div', { class: 'w14-note' }, 'Campus Rooms, kişileri ve kayıtları kurgusaldır. R-06 bir 14. hafta eklemesidir.'), 'fictional'),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), list(OUTCOMES.map(([t, sc]) => `${t} (${sc})`)),
        el('h3', {}, 'Bu dersin sorusu'), el('p', {}, WEEK_Q));
    },
  };

  // ================================================================== Scene 1: new-need-old-promises (Anchor)
  const P1a = predict(`“${CLOSURE.room} devre dışı kalsın” sözü, ${B002.id}'ye ne olacağını söylüyor mu?`, [
    'Evet: kapatmak onu iptal eder',
    `Hayır: ${B002.id} için bir şey demiyor`,
    `Evet: ${B002.id} olduğu gibi kalır`,
  ], 1);
  const T1 = NND.treatments;
  const LOSS = new Set([`${B002.id} is gone`, 'Confirmed, no warning', 'Lost', 'None', 'None started', 'Nothing']);
  const P1b = predict(`Kapanış kaydedildi. ${B002.id} rezervasyonuna ne yapılmalı?`, T1.columns.map(trx), 2);
  // the on-screen short forms of NND.clarified (the reading copy prints the full values)
  const CLARIFIED = [
    ['Ne zaman', `${CLOSURE.room} ${CLOSURE.interval}`],
    ['Kim', `${STAFF}, yalnızca kapanış rolüyle`],
    ['Yeni istekler', 'gerekçesiyle reddedilir'],
    ['Sahipler', `${BO}, ${B002.id} için eylem gerektiğini öğrenir`],
  ];
  const SETTLES = [
    'R-06\'yı politika sorumlusu kabul etti: 14. hafta eklemesi, geriye dönük değil.',
    `1. haftanın açık ihtiyacı: ${STAFF} kaydeder; ${B002.id}, etkilendi işaretiyle ${BO}'da kalır.`,
    '13. hafta: personel her rezervasyonu iptal edebilir mi? Hayır, R-03 geçerli.',
  ];

  const scene1 = {
    id: 'new-need-old-promises',
    role: 'anchor',
    heading: 'Odayı kapatın: peki ona şimdiden güvenenler ne olacak?',
    lead: `Personelden bir istek geliyor. O öğleden sonra ${B002.id} zaten ${BO}'nun.`,
    principle: 'Yeni bir gereksinim, yalnızca sıradaki başarılı eylemi değil, mevcut kullanıcılar için doğuracağı sonuçları da ele almalıdır.',
    principleShort: 'Elinde rezervasyonu olanları gözden kaçırmayın.',
    conditions: [
      {
        id: 'as-written',
        baseline: true,
        label: 'İstek, tam yazıldığı gibi',
        short: 'Yazıldığı gibi',
        states: [
          ask(P1a, `${STAFF}'in kurgusal isteği ve ${CLOSURE.room}'in o öğleden sonrası.`),
          reveal(P1a, `**Sessiz:** iptal mi, koruma mı, haber verme mi? İstek bunu söylemiyor.`),
          { caption: `**Ne zaman:** ${CLOSURE.room} ${CLOSURE.interval}, gelecek perşembe.` },
          { caption: `**Kim kaydeder:** ${STAFF}, yalnızca kapanış rolüyle.` },
          { caption: `**Yeni istekler:** ${ARI}'nin ${REQ.interval} isteği gerekçesiyle reddedilir.` },
          { caption: `**Mevcut sahipler:** ${BO}, ${B002.id} için eylem gerektiğini öğrenmeli.` },
          { caption: '**İki iş:** yeni söz vermeyi durdur; verilmiş sözü sonuca bağla.' },
        ],
      },
      {
        id: 'treat-b002',
        label: `${B002.id} için üç yol`,
        short: `${B002.id} ne olur?`,
        states: [
          ask(P1b, `${B002.id} günler önce onaylandı. Kapanış şimdi onu da kapsıyor.`),
          reveal(P1b, `**${BO}'nun gördüğü:** ${B002.id} hakkında doğruyu yalnızca üçüncü yol söyler.`),
          { caption: '**Geçmiş:** sessiz silme, verilen sözün kaydını yok eder.' },
          { caption: '**Çözüm:** yetkili süreci yalnızca işaretlenen rezervasyon başlatır.' },
          { caption: `**${BO}'ya haber verme:** R-04 uyarınca ayrı bir olgu olarak izlenir.` },
          { caption: '**R-06 ancak şimdi kabul edilir:** seçenekler karşılaştırıldıktan sonra.' },
          { caption: `**1. haftanın konusu kapanır:** ${STAFF} kaydeder; ${B002.id} işaretli kalır.` },
          { caption: '**13. haftanın sorusu:** personel her rezervasyonu iptal edebilir mi? Hayır.' },
          PRINCIPLE('**İlke:** yeni kural, şimdiden etkilediği insanların da hesabını verir.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // as-written: request, calendar, clarifications
      h.request = cue(api, card([title(`Personel isteği · kurgusal · gönderen ${STAFF}`), el('p', { class: 'w14-read' }, nb(`“${trx(NND.report)}”`))]), 'request');
      const t = timeline(1184, 252, 9, 18, `${CLOSURE.room}, gelecek perşembe: ${B001.id}, ${B002.id} ve ${ARI}'nin istediği ${REQ.interval}`);
      h.vague = band(t, '12:00', '18:00', 34, 222, '“öğleden sonra”', 'is-vague');
      h.closed = band(t, ivl(CLOSURE.interval)[0], ivl(CLOSURE.interval)[1], 34, 222, `kapanış ${CLOSURE.interval}`);
      h.b1 = bar(t, B001.start, B001.end, 40, 84, [B001.id, ARI]);
      h.b2 = bar(t, ivl(B002.interval)[0], ivl(B002.interval)[1], 40, 84, [B002.id, BO]);
      h.rq = bar(t, ivl(REQ.interval)[0], ivl(REQ.interval)[1], 136, 84, [ARI, 'istiyor'], 'is-dashed');
      t.svg.append(ticks(t, 248), h.vague, h.closed, h.b1, h.b2, h.rq);
      h.cal = cue(api, el('div', {}, t.svg), 'calendar');
      h.clarRows = CLARIFIED.map(([k, txt], i) => {
        const m = mark('ok');
        const li = cue(api, el('li', {}, [m, el('span', {}, [el('b', {}, `${k}: `), ...nb(txt)])]), `clarified-${i + 1}`);
        li.m = m;
        return li;
      });
      h.clar = cue(api, rv(card([title('Politika sorumlusuyla netleştirilenler'), el('ul', { class: 'w14-list' }, h.clarRows)])), 'clarifications');
      h.aw = [region('w14-top', [h.request, h.cal]), region('w14-bl', [h.clar])];
      // treat-b002: comparison table and what R-06 settles
      const cmp = table(['', ...T1.columns.map(trx)], [250, 270, 290, 358], T1.rows.map((r) => [trx(r.row), '', '', '']), `${B002.id} için üç yol`, 'w14-table--tight');
      h.cmpRows = cmp.trs;
      h.cmpHead = cmp.t.querySelector('thead tr');
      h.cmp = cue(api, el('div', { class: 'w14-plain' }, [title(`${B002.id} · ${BO} · ${CLOSURE.room} ${B002.interval} · kapanışın içinde`), cmp.t]), 'treatment-table');
      h.settles = SETTLES.map((txt, i) => cue(api, rv(el('li', {}, [mark(i ? 'ok' : 'warn'), el('span', {}, nb(txt))])), `settles-${i + 1}`));
      h.settleCard = cue(api, rv(card([title('Neler karara bağlandı'), el('ul', { class: 'w14-list' }, h.settles)])), 'settles');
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
        h.b2.texts[1].textContent = st >= 5 ? 'eylem!' : BO;
        h.rq.setAttribute('class', `w14-bar ${st >= 4 ? 'is-bad' : 'is-dashed'}`);
        h.rq.texts[1].textContent = st >= 4 ? 'ret' : 'istiyor';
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
          r.cells.forEach((c, j) => cell(h.cmpRows[i].children[j + 1], on ? trx(c) : '', on ? (LOSS.has(c) ? 'bad' : 'ok') : ''));
          if (st === i + 1) pulse(api, h.cmpRows[i]);
        });
        Array.from(h.cmpHead.children).forEach((th, j) => th.classList.toggle('col-hl', j === 3 && st >= 1));
        show(h.settleCard, st >= 5);
        h.settles.forEach((li, i) => { show(li, st >= i + 5); if (st === i + 5) pulse(api, li); });
        if (st === 8) keys(api, [h.cmp, h.settleCard], true);
      }
    },
    print: [
      { title: 'Yazıldığı gibi istek ve netleştirilmiş hâli', condition: 'as-written', state: 6, showPrompt: true,
        note: `${qa(P1a)} Netleştirilenler: ${NND.clarified.map((c) => `${lc(trx(c.item))}: ${trx(c.value)}`).join('; ')}. İki iş: ${NND.two_jobs.map((j) => lc(trx(j))).join('; ')}.` },
      { title: `${B002.id} için üç yol ve kabul edilen R-06`, condition: 'treat-b002', state: 8, principle: true,
        note: `${qa(P1b)} R-06: ${trx(NND.r06)} ${NND.unchanged.map(trx).join(' ')} Personel her rezervasyonu iptal edebilir mi? ${trx(NND.week13_answer)}` },
    ],
  };

  // ================================================================== Scene 2: trace-the-change (Bridge)
  const MODELS = TRC.models;
  const VAR = TRC.variant;
  const P2a = predict('Kapanışı kimin kaydedebileceğini hangi model gösterir?', [
    'Karar tablosu', 'Durum notu', 'Bağımlılık grafiği',
  ], 0);
  const P2b = predict('Kapanış ile isteğin sırasını hangi model gösterir?', [
    'Karar tablosu', 'Gereksinim kartı', 'Sıralama diyagramı',
  ], 2);
  const P2c = predict(`Kapanış ${VAR.closure}; ${ARI} ${VAR.request} istiyor. Sonuç ne olur?`, [
    'Ret: ikisi de 15:00\'i içerir', 'İzin: yalnızca uç uca geliyorlar', 'Personel onayını bekler',
  ], 1);

  const scene2 = {
    id: 'trace-the-change',
    role: 'bridge',
    heading: 'Her gösterim bir sonraki soruyu yanıtlar',
    lead: 'R-06 altı tanıdık modele giriyor. Hangisi hangi soruyu yanıtlar?',
    principle: 'İzlenebilirlik, yalnızca bağlantı çizgileri eklediğinde değil, anlamı gösterimler arasında taşıdığında yararlıdır.',
    principleShort: 'Tek bir anlamı her modele taşıyın.',
    conditions: [
      {
        id: 'who-acts',
        baseline: true,
        label: 'Kapanışı kim kaydedebilir?',
        short: 'Kim yapar',
        states: [
          ask(P2a, 'R-06 altı tanıdık modelle buluşuyor. Bu soruyu hangisi yanıtlar?'),
          reveal(P2a, `**Karar tablosu:** ${STAFF} kaydedebilir; ${B002.id} iptalini yalnızca ${BO} yapabilir.`),
          { caption: `**Durum notu:** ${B002.id} Onaylandı kalır; etkilendi, ona eklenen bir nottur.` },
          { caption: '**Bağımlılık grafiği:** üç parça değişir; Bildirim yalnızca haber alır.' },
          { caption: '**Kontrol matrisi:** R-06\'daki her vaat kendi kontrolünü ister.' },
          { caption: '**R-06, R-01–R-05 kurallarına katılır;** hiçbiri değişmez.' },
        ],
      },
      {
        id: 'order',
        label: 'Kapanış ve istek art arda',
        short: 'Sıra',
        states: [
          ask(P2b, `${ARI} istek gönderirken ${STAFF} kapanışı kaydediyor.`),
          reveal(P2b, '**Sıralama diyagramı:** mesajlar, Rezervasyon Servisi\'nin aldığı sırayla.'),
          { caption: '**İki model, iki soru:** biri ötekinin sorusunu yanıtlamaz.' },
        ],
      },
      {
        id: 'boundary',
        label: `Kapanışın değişik hâli: ${VAR.closure}`,
        short: 'Sınır',
        states: [
          ask(P2c, `Yalnızca kapanış değişir; ${ARI} yine ${VAR.request} istiyor.`),
          reveal(P2c, `**İzin verildi:** ${VAR.closure} biterken ${VAR.request} başlar.`),
          { caption: '**Gösterim kuralı:** R-01\'deki [başlangıç,bitiş) başlangıcı içerir, bitişi içermez.' },
          { caption: `**${B002.id} ${B002.interval}** hâlâ çakışıyor; etkilendi olarak kalır.` },
          { caption: `**Aynı kural:** ${CLOSURE.interval} kapanışında ${ADJ.interval} isteğine izin verilir.` },
          PRINCIPLE('**İlke:** tek bir gösterim kuralı, her modelde aynı.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.tiles = MODELS.map((m, i) => cue(api, el('div', { class: 'w14-tile' }, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, trx(m.name))]), `model-${i + 1}`));
      const strip = el('div', { class: 'w14-tiles' }, h.tiles);
      // detail views, one per model or comparison
      h.dReq = el('div', { class: 'w14-rule' }, [el('span', { class: 'w14-rule-id' }, 'R-06'), el('span', {}, nb(trx(NND.r06)))]);
      const dt = table(['Eylem', `${STAFF}, personel`, `${BO}, sahip`], [420, 370, 370], TRC.decision_table.map((r) => [trx(r.action), '', '']), 'R-06 ve R-03 için karar tablosu');
      TRC.decision_table.forEach((r, i) => { cell(dt.trs[i].children[1], trx(r.staff), r.staff.startsWith('Yes') ? 'ok' : 'bad'); cell(dt.trs[i].children[2], trx(r.owner), r.owner.startsWith('Yes') ? 'ok' : 'bad'); });
      h.dTable = card([title('Karar tablosu · kim ne yapabilir'), dt.t]);
      h.dState = card([title(`Durum notu · ${B002.id}`), el('div', { class: 'w14-row', style: 'gap:16px;margin-top:6px' }, [
        el('span', { class: 'w14-chip w14-chip--ok', style: 'font-size:30px' }, 'Onaylandı'),
        el('span', { class: 'w14-warn', style: 'font-size:30px;font-weight:700' }, '+ etkilendi notu (R-06)'),
        el('span', { class: 'w14-soft', style: 'font-size:30px' }, '→'),
        el('span', { class: 'w14-chip', style: 'font-size:30px' }, 'İptal edildi'),
        el('span', { class: 'w14-body' }, nb(`yalnızca ${BO} (R-03)`)),
      ])]);
      const comp = [...TRC.changes.edit.map((c) => [trx(c), 'değişir', 'warn']), [trx(TRC.changes.notify), 'haber alır', 'accent'], ['Oda Kataloğu', 'aynı', ''], ['Depolama', 'aynı', '']];
      h.dDeps = card([title('Bağımlılık grafiği · hangi parçalar değişir'), el('div', { class: 'w14-row', style: 'gap:12px;flex-wrap:nowrap;margin-top:4px' }, comp.map(([name, tag, k]) => el('div', { class: `w14-tile${k === 'warn' ? ' is-focus' : ''}`, style: 'flex-direction:column;align-items:flex-start;gap:2px;padding:6px 12px' }, [
        el('span', {}, name), el('span', { class: `w14-tag${k ? ` w14-tag--${k}` : ''}` }, tag),
      ])))]);
      h.dMatrix = card([title('Kontrol matrisi · hangi kontroller gösterir (4. sahne)'), el('div', { class: 'w14-row', style: 'gap:10px;flex-wrap:wrap;margin-top:4px' },
        ['Sınır', 'Personel eylemi', 'İşlenmekte olan istek', 'Sahibe bildirim', 'Klavyeyle kullanım'].map((c) => el('span', { class: 'w14-chip w14-chip--violet', style: 'font-size:30px' }, c)))]);
      // sequence diagram
      const sq = s('svg', { class: 'w14-svg', width: 1184, height: 226, viewBox: '0 0 1184 226', role: 'img', 'aria-label': `Sıralama: ${TRC.sequence.map(trx).join(', sonra ')}`, focusable: 'false' });
      const lx = [150, 592, 1034];
      [STAFF, 'Rezervasyon Servisi', ARI].forEach((n, i) => { sq.append(s('text', { x: lx[i], y: 30, 'text-anchor': 'middle', class: 'lbl' }, n)); sq.append(s('line', { x1: lx[i], x2: lx[i], y1: 44, y2: 222, class: 'grid' })); });
      const msg = (a, b, y, txt, kind) => {
        const g = s('g', {});
        g.append(s('line', { x1: lx[a], x2: lx[b] + (b > a ? -8 : 8), y1: y, y2: y, stroke: kind === 'bad' ? 'var(--bad)' : 'var(--accent)', 'stroke-width': 3 }));
        g.append(s('path', { d: b > a ? `M${lx[b]} ${y} l-14 -8 v16 z` : `M${lx[b]} ${y} l14 -8 v16 z`, fill: kind === 'bad' ? 'var(--bad)' : 'var(--accent)' }));
        g.append(s('text', { x: (lx[a] + lx[b]) / 2, y: y - 10, 'text-anchor': 'middle' }, txt));
        return g;
      };
      sq.append(msg(0, 1, 96, `1 kaydet ${CLOSURE.interval}`), msg(2, 1, 150, `2 iste ${REQ.interval}`), msg(1, 2, 204, '3 reddedildi: kapanış', 'bad'));
      h.dSeq = el('div', {}, sq);
      h.dBoth = el('div', { class: 'w14-grid', style: 'grid-template-columns:1fr 1fr;gap:14px' }, [
        card([title('Karar tablosu'), el('p', { class: 'w14-big' }, 'Kim, hangi kurala göre ne yapabilir')], 'is-ok'),
        card([title('Sıralama diyagramı'), el('p', { class: 'w14-big' }, 'Önce ne oldu ve sonuç ne')], 'is-ok'),
      ]);
      // boundary time line (variant)
      const t = timeline(1184, 186, 12, 18, `Değişik kapanış ${VAR.closure}, ${B002.id} ${B002.interval}, ${ARI}'nin isteği ${VAR.request}`);
      h.vBand = band(t, ivl(VAR.closure)[0], ivl(VAR.closure)[1], 34, 132, `kapanış ${VAR.closure}`);
      h.vB2 = bar(t, ivl(B002.interval)[0], ivl(B002.interval)[1], 40, 86, [B002.id, BO]);
      h.vRq = bar(t, ivl(VAR.request)[0], ivl(VAR.request)[1], 40, 86, [ARI, 'istiyor'], 'is-dashed');
      h.ends = s('g', {});
      [[ivl(VAR.closure)[1], false, 138], [ivl(VAR.request)[0], true, 138]].forEach(([tm, filled, y]) => h.ends.append(s('circle', { cx: t.x(tm) + (filled ? 10 : -10), cy: y, r: 9, class: `ends${filled ? ' is-filled' : ''}` })));
      t.svg.append(ticks(t, 182), h.vBand, h.vB2, h.vRq, h.ends);
      h.dBound = el('div', {}, t.svg);
      h.details = [h.dReq, h.dTable, h.dState, h.dDeps, h.dMatrix, h.dSeq, h.dBoth, h.dBound];
      h.detail = cue(api, el('div', { class: 'w14-r', style: 'position:static;gap:10px' }, h.details), 'model-detail');
      // bottom left
      h.links = cue(api, rv(card([title('R-06 ve katıldığı kurallar'), el('ul', { class: 'w14-list', style: 'gap:4px' }, TRC.links.map((l) => el('li', {}, [
        el('span', { class: 'w14-rule-id', style: 'width:92px;flex:0 0 92px' }, l.rule), el('span', {}, trx(l.text))])))])), 'rule-links');
      h.adj = cue(api, rv(card([title('Örnek, özgün kapanışla'), el('p', { class: 'w14-body' }, nb(`Kapanış ${CLOSURE.interval}; istek ${ADJ.interval}: ${trx(ADJ.outcome).split(':')[0]}.`))])), 'adjacent-case');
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
        h.vRq.texts[1].textContent = st >= 1 ? 'izin verildi' : 'istiyor';
        h.vB2.setAttribute('class', `w14-bar${st >= 3 ? ' is-warn' : ''}`);
        h.vB2.texts[1].textContent = st >= 3 ? 'etkilendi' : BO;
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
      { title: 'Kim ne yapabilir: karar tablosu', condition: 'who-acts', state: 1, showPrompt: true,
        note: `${qa(P2a)} ${TRC.decision_table.map((r) => `${trx(r.action)}: personel ${lc(trx(r.staff))}, sahip ${lc(trx(r.owner))}`).join('; ')}. Öteki modeller başka soruları yanıtlar: ${MODELS.map((m) => `${lc(trx(m.name))} (${lc(trx(m.answers))})`).join(', ')}. R-06'nın katıldığı kurallar: ${TRC.links.map((l) => `${l.rule}: ${trx(l.text)}`).join('; ')}.` },
      { title: 'Önce ne geldi: sıralama diyagramı', condition: 'order', state: 1, showPrompt: true,
        note: `${qa(P2b)} ${TRC.sequence.map(trx).join('; ')}. Tek bir diyagram iki soruyu birden yanıtlamaz.` },
      { title: 'Bitişik aralıklar ve kural etiketleri', condition: 'boundary', state: 5, principle: true,
        note: `${qa(P2c)} R-01'in yarı açık aralık gösterimi [başlangıç,bitiş) R-06 için de geçerlidir: değişik kapanış ${VAR.closure} (${trx(VAR.label)}) biterken ${VAR.request} başlar, bu yüzden isteğe izin verilir; ${B002.id} ${B002.interval} ise hâlâ çakışır ve etkilendi olarak kalır. Özgün kapanış ${CLOSURE.interval} ile ${ADJ.interval} isteğinin sonucu: ${trx(ADJ.outcome).replace(':', ';')}.` },
    ],
  };

  // ================================================================== Scene 3: locate-authority (Bridge)
  const P3a = predict(`${CLOSURE.room} kartı gizlendi. Yine de bir onay oluşabilir mi?`, [
    'Evet, başka bir yoldan', 'Hayır: kart yoksa rezervasyon yok', 'Yalnızca personel izin verirse',
  ], 0);
  const P3b = predict(`${ARI}'nin isteği işlenirken kapanış geliyor. Sırayı ne belirler?`, [
    'İlk yüklenen ekran', 'Rezervasyonun karar noktası', 'Oda kartındaki kilit simgesi',
  ], 1);

  // on-screen short forms of LA.paths and LA.orders (the reading copy prints the full values)
  const PATHS3 = [['Eski sekme', trx(LA.paths[0].browser_only)], ['Kayıtlı bağlantı', trx(LA.paths[1].browser_only)]];
  const ORDERS3 = [['Yalnızca arayüz', trx(LA.orders[0].result)], ['Önce kapanış', trx(LA.orders[1].result)], ['Önce istek', 'B-003 Onaylandı, sonra etkilendi']];

  const scene3 = {
    id: 'locate-authority',
    role: 'bridge',
    heading: 'Kapanış kuralı nerede uygulanmalı?',
    lead: `Kapanış kaydedildi. ${ARI} hâlâ 15:00 için ${CLOSURE.room} odasını istiyor.`,
    principle: 'Ortak vaatler, kuralın uygulandığı ve farklı yollarla ya da eş zamanlı değişikliklerle aşılamayan bir nokta gerektirir.',
    principleShort: 'Kuralı, her yolun ve her yarış durumunun geçmek zorunda olduğu yerde uygulayın.',
    conditions: [
      {
        id: 'hidden-card',
        baseline: true,
        label: 'Kapanışı yalnızca tarayıcı denetliyor',
        short: 'Yalnızca tarayıcı',
        states: [
          ask(P3a, `Bu tasarım ${CLOSURE.room} kartını gizler; kapanışı yalnızca tarayıcı bilir.`),
          reveal(P3a, '**Evet:** kapanıştan önce açılmış bir sekme C101\'i hâlâ sunar.'),
          { caption: '**Geçerli başka bir yol:** kayıtlı bağlantı aynı isteği gönderir.' },
          { caption: '**9. hafta:** gizlenen bir denetim yol gösterir; hiçbir kuralı uygulatmaz.' },
          { caption: '**Yetkili karar:** Rezervasyon Servisi R-06\'yı her yolda denetler.' },
          { caption: '**Arayüz yine açıklar:** kapanışı ve nedenini.' },
        ],
      },
      {
        id: 'in-flight',
        label: 'İstek işlenirken kaydedilen kapanış',
        short: 'İşlenmekte',
        states: [
          ask(P3b, 'Mantıksal zamanlar t1, t2, t3; saat değerleri gerekmez.'),
          reveal(P3b, '**Karar noktası,** kapanış ile isteği tek bir sıraya koyar.'),
          { caption: '**Yalnızca arayüz:** t3 anında eski kalmış sayfa kapalı odaya onay verir.' },
          { caption: `**Önce kapanış:** ${ARI}'nin isteği, kapanış gerekçesiyle reddedilir.` },
          { caption: '**Önce istek:** B-003 onaylanır, sonra etkilendi olarak işaretlenir.' },
          { caption: '**6. hafta:** eş zamanlı isteklerin aşamayacağı tek bir koruma.' },
          { caption: '**Burada kararlaştırılmayan:** depolama mekanizması. Kilit simgesi bunu çözmez.' },
          PRINCIPLE('**İlke:** her yol ve her yarış durumu için kuralın uygulandığı tek nokta.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // browser-only design
      h.c101 = el('div', { class: 'w14-tile', style: 'justify-content:space-between' }, [el('span', {}, CLOSURE.room), el('span', { class: 'w14-tag' }, 'gizli')]);
      h.notice = rv(el('div', { class: 'w14-note w14-note--warn' }, nb(trx(LA.explains))));
      h.browser = cue(api, card([title(`Tarayıcı · gelecek perşembe 15:00'te boş odalar`),
        el('div', { class: 'w14-tiles', style: 'grid-template-columns:1fr 1fr' }, [el('div', { class: 'w14-tile is-on' }, [el('span', {}, 'C202'), el('span', { class: 'w14-tag w14-tag--ok' }, 'boş')]), h.c101]),
        h.notice]), 'browser');
      h.booking = cue(api, card([title('Rezervasyon Servisi'), el('p', { class: 'w14-body' }, nb('Bu tasarımda yalnızca R-01\'i denetler'))]), 'booking');
      h.paths = PATHS3.map(([k, res], i) => cue(api, rv(el('li', {}, [mark('bad'), el('span', {}, [el('b', {}, `${k}: `), ...nb(res)])])), `path-${i + 1}`));
      h.pathCard = cue(api, rv(card([title('Servise giden diğer yollar'), el('ul', { class: 'w14-list' }, h.paths)], 'is-bad')), 'paths');
      h.week9 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, '9. hafta: sayfa yol gösterir, kuralı servis uygular.')), 'week-9');
      h.auth = cue(api, rv(card([title('Yetkili karar'), el('p', { class: 'w14-body' }, nb('Servis R-06\'yı her yolda denetler')),
        el('div', { class: 'w14-status w14-status--ok', style: 'margin-top:6px' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, trx(LA.orders[1].result))])], 'is-ok')), 'authoritative');
      h.hc = [region('w14-tl', [h.browser, h.booking]), region('w14-tr', [h.pathCard, h.week9]), region('w14-bl', [h.auth])];
      // in-flight
      const il = table(null, [84, 528], LA.interleaving.map((r) => [r.t, trx(r.event)]), 't1–t3 mantıksal zamanlarında iç içe geçme sırası', 'w14-table--tight');
      h.ilRows = il.trs;
      h.decision = cue(api, rv(card([title('Rezervasyon Servisi · tek karar noktası'), el('p', { class: 'w14-body' }, 'Her yolda kapanış ile isteği sıralar')], 'is-ok')), 'decision-point');
      h.week6 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, '6. hafta: yarışan isteklerin aşamayacağı tek bir koruma.')), 'week-6');
      h.storage = cue(api, rv(el('div', { class: 'w14-note w14-note--warn' }, nb(trx(LA.storage_note)))), 'storage-note');
      const ord = table(['Sıra', 'Sonuç'], [214, 430], ORDERS3.map(([o]) => [o, '']), 'Sıraya göre sonuçlar', 'w14-table--tight');
      h.ordRows = ord.trs;
      h.ifl = [
        region('w14-tl', [cue(api, card([title('İç içe geçme sırası, mantıksal zamanlar'), il.t]), 'interleaving'), h.decision]),
        region('w14-tr', [h.week6, h.storage]),
        region('w14-bl', [cue(api, el('div', {}, [title('Sıraya göre kim kazanır'), ord.t]), 'orders')]),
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
      { title: 'Yalnızca tarayıcıdaki denetim ile yetkili karar', condition: 'hidden-card', state: 5, showPrompt: true,
        note: `${qa(P3a)} ${LA.paths.map((p, i) => `${i ? lc(trx(p.path)) : trx(p.path)}: ${trx(p.browser_only)}`).join('; ')}. ${trx(LA.authoritative)}; arayüz yine açıklar: ${trx(LA.explains)}. 9. hafta: arayüzdeki kısıtlar kullanıcılara yardım eder; kuralı ise güvenilen taraftaki uygulama korur.` },
      { title: 'İç içe geçme sırası ve kararların sıralanması gereksinimi', condition: 'in-flight', state: 7, principle: true,
        note: `${qa(P3b)} ${LA.interleaving.map((r) => `${r.t}: ${trx(r.event)}`).join('; ')}. ${LA.orders.map((o, i) => `${i ? lc(trx(o.order)) : trx(o.order)}: ${trx(o.result)}`).join('; ')}. ${trx(LA.storage_note)}` },
    ],
  };

  // ================================================================== Scene 4: verification-weave (Bridge)
  const MX = VW.matrix;
  const P4a = predict('Bu adayı amaçlanan R-06\'dan hangi kontroller ayırt eder?', [
    'Olağan örneğin daha fazlası', 'Kod biçiminin incelenmesi', 'Her riskli sınırda bir örnek',
  ], 2);
  const P4b = predict('Tüm işlev kontrolleri geçiyor. Eksiği hangi kanıt gösterir?', [
    'Klavyeyle bir kullanıcı yolculuğu', 'İşlev kontrollerini yinelemek', 'Kod kapsama raporu',
  ], 0);
  const resultKind = (r) => (r.candidate === r.expected ? 'ok' : 'bad');

  const scene4 = {
    id: 'verification-weave',
    role: 'bridge',
    heading: 'Eksik bir R-06\'yı hangi kontroller yakalar?',
    lead: `Bir aday, ${ARI}'nin isteğini reddediyor. Neyi kaçırdığını hangi kontroller gösterir?`,
    principle: 'Kanıtı yalnızca sınaması en kolay işlev etrafında değil, katmanlar arası riskler ve kullanıcıya verilen sözler etrafında oluşturun.',
    principleShort: 'Katmanlar arası vaatleri sınayın.',
    conditions: [
      {
        id: 'matrix',
        baseline: true,
        label: 'Makul görünen, eksik bir aday',
        short: 'Aday',
        states: [
          ask(P4a, `Kurgusal bir aday, ${ARI}'nin ${REQ.interval} isteğini reddediyor.`),
          reveal(P4a, '**Çakışma yok:** C101 [11:00,12:00) yine izinli. Kontrol geçer.'),
          { caption: '**Sınır:** [17:00,18:00) reddediliyor; oysa R-06 izin verir.' },
          { caption: `**Personel eylemi:** ${STAFF}, ${B002.id} iptalini yapamaz. R-03 hâlâ geçerli.` },
          { caption: '**İşlenmekte:** t2\'den önce onaylanan rezervasyon işaretsiz kalıyor.' },
          { caption: `**Sahibe bildirim:** ${BO} için ${B002.id} hakkında kuyrukta hiçbir şey yok.` },
          { caption: '**Üç eksik,** hiçbiri olağan örnekte görünmüyor.' },
        ],
      },
      {
        id: 'no-cue',
        label: 'İşlev kontrolleri geçiyor; uyarı yok',
        short: 'Uyarı yok',
        states: [
          ask(P4b, 'Aday düzeltildi; artık tüm işlev kontrolleri geçiyor.'),
          reveal(P4b, `**Klavyeyle kullanım:** ${BO}, Rezervasyonlarım sayfasında Tab ile ilerliyor.`),
          { caption: `**${B002.id} için Tab:** odak rezervasyon satırına geliyor.` },
          { caption: `**Duyulan: Onaylandı.** ${B002.id} için eylem gerektiğini ${BO}'ya söyleyen yok.` },
          { caption: '**Yeni matris satırı:** etkilendi uyarısı görünür ve klavyeyle erişilir.' },
          { caption: `**Düzeltme:** ${B002.id} üzerinde etkilendi uyarısı ve bir çözüm yolu.` },
          { caption: '**Durum mesajı olarak duyurulur, klavyeyle erişilir** [S25].' },
          PRINCIPLE('**İlke:** her vaadi, kullanıcının karşılaştığı biçimde kontrol edin.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const mt = table(['Kontrol', 'Örnek', 'Beklenen', 'Aday'], [244, 384, 276, 280], MX.map((r) => [trx(r.check), trx(r.case), trx(r.expected), '']), 'Kontrol matrisi: beklenen değerler ve adayın sonuçları', 'w14-table--tight');
      h.mxRows = mt.trs;
      h.mx = cue(api, mt.t, 'check-matrix');
      h.note = cue(api, el('div', { class: 'w14-note' }, 'Beklenen değerler R-06, R-01 ve R-03 kurallarından gelir, adaydan değil.'), 'expected-basis');
      h.st = cue(api, status('Tek bir olağan örnek'), 'status');
      h.mxView = [region('w14-top', [title('Kontrol matrisi · kurgusal aday'), h.mx]), region('w14-bl', [h.note, el('div', { class: 'w14-foot' }, h.st)])];
      // keyboard journey
      h.row = el('div', { class: 'w14-tile', style: 'justify-content:space-between;flex-wrap:wrap' }, [el('span', {}, nb(`${B002.id} · ${CLOSURE.room} · ${dash(B002.interval)}`)), el('span', { class: 'w14-tag w14-tag--ok' }, 'Onaylandı')]);
      h.cue = rv(el('div', { class: 'w14-note w14-note--warn', role: 'note' }, nb(trx(VW.cue))));
      h.page = cue(api, rv(card([title(`Rezervasyonlarım · ${BO} · benzetim sayfası`), h.row, h.cue])), 'my-bookings');
      h.steps = VW.journey.map((j, i) => cue(api, rv(el('li', {}, [el('span', { class: 'w14-tag', style: 'margin-right:10px;margin-top:3px' }, i < 2 ? `${i + 1}. adım` : 'Duyulan'), el('span', {}, nb(trx(j).replace(/^Duyulan: /, '')))])), `journey-${i + 1}`));
      h.heard = h.steps[2].lastChild;
      h.journey = cue(api, rv(card([title('Klavyeyle kullanım'), el('ul', { class: 'w14-list' }, h.steps)])), 'journey');
      const cr = table(null, [420, 192], [['İşlev kontrolleri, altısı da', ''], [trx(VW.cue_row), '']], 'Kanıt satırları');
      h.crRows = cr.trs;
      h.cueView = [region('w14-tl', [h.page]), region('w14-tr', [h.journey]), region('w14-bl', [cue(api, card([title('R-06 için kanıt'), cr.t]), 'evidence-rows')])];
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
          cell(h.mxRows[i].children[3], on ? trx(r.candidate) : '', on ? resultKind(r) : '');
          h.mxRows[i].className = st === 6 && resultKind(r) === 'bad' ? 'is-bad' : '';
          if (st === i && i > 0) pulse(api, h.mxRows[i]);
        });
        const S = [
          ['Tek bir olağan örnek', 'warn'],
          ['Çakışma yok: geçti', 'ok'],
          ['Sınır: başarısız', 'bad'],
          ['Personel eylemi: geçti', 'ok'],
          ['İşlenmekte: başarısız', 'bad'],
          ['Sahibe bildirim: başarısız', 'bad'],
          ['Altı kontrolün üçü başarısız', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        show(h.page, st >= 1);
        show(h.journey, st >= 1);
        h.steps.forEach((li, i) => { show(li, st >= i + 1); if (st === i + 1) pulse(api, li); });
        h.heard.replaceChildren(...nb(st >= 6 ? 'Etkilendi, C101 13:00–17:00 arası kapalı' : trx(VW.journey[2]).replace(/^Duyulan: /, '')));
        h.steps[2].classList.toggle('w14-ok', st >= 6);
        h.steps[2].classList.toggle('w14-bad', st >= 3 && st < 6);
        h.row.classList.toggle('is-focus', st >= 2);
        show(h.cue, st >= 5);
        cell(h.crRows[0].children[1], 'Geçti', 'ok');
        cell(h.crRows[1].children[1], st >= 6 ? 'Geçti' : st >= 4 ? 'Eksik' : '', st >= 6 ? 'ok' : st >= 4 ? 'bad' : '');
        h.crRows[1].style.visibility = st >= 4 ? '' : 'hidden';
        if (st === 4) pulse(api, h.crRows[1]);
        if (st === 5) pulse(api, h.cue);
        if (st === 6) pop(api, h.steps[2]);
        if (st === 7) keys(api, [h.page, h.journey, h.crRows[1]], true);
      }
    },
    print: [
      { title: 'Eksik adayla kontrol matrisi', condition: 'matrix', state: 6, showPrompt: true,
        note: `${qa(P4a)} ${MX.map((r, i) => `${i ? lc(trx(r.check)) : trx(r.check)} (${trx(r.case)}): beklenen ${lc(trx(r.expected))}, aday ${lc(trx(r.candidate))}`).join('; ')}. ${trx(VW.matrix_note).split(';')[0]}.` },
      { title: 'Tüm işlev kontrolleri geçiyor; eksiği klavyeyle kullanım buluyor', condition: 'no-cue', state: 7, principle: true,
        note: `${qa(P4b)} Yolculuk: ${VW.journey.map(trx).join('; ')}. Yeni satır: ${trx(VW.cue_row)}. Düzeltme şunu gösterir: “${trx(VW.cue)}” Uyarı, durum mesajı olarak duyurulur ve klavyeyle erişilir [S25].` },
    ],
  };

  // ================================================================== Scene 5: release-with-a-fault (Anchor)
  const CHECKS5 = Object.entries(REC.checks);   // [name, result]
  const CHECK_LABEL = { 'interval boundary': 'Aralık sınırı', permission: 'Yetki', 'concurrency ordering': 'Eş zamanlılık sırası', 'affected-booking cue visible and keyboard reachable': 'Etkilendi uyarısı, klavye' };
  const PJ = RF.professional_judgment;
  const P5a = predict(`Kontroller geçiyor ama ${BO} “etkilendi” uyarısını göremiyor. ${REC.artifact} herkese açılsın mı?`, [
    'Evet: kontrollerin hepsi geçti', 'Evet; uyarı haftaya düzelir', 'Henüz değil: duraklatılmış kalsın',
  ], 2);
  const P5b = predict(`Sponsor ${REC.artifact} sürümünü bu hâliyle onaylıyor. Sorun çözüldü mü?`, [
    'Evet: sponsor karar verir', `Hayır: ${BO} hâlâ göremiyor`, 'Evet, günlüğe yazılınca',
  ], 1);

  const scene5 = {
    id: 'release-with-a-fault',
    role: 'anchor',
    heading: `${REC.artifact} kullanıma açılmaya hazır mı?`,
    lead: `R-06, ${REC.artifact} derleme çıktısıyla geliyor. Kullanıma açmayı yayın kaydı belirler.`,
    principle: 'Yayın kararları, kullanıcıya verilen sözün tamamını ve eksik ya da başarısız işin davranışını hesaba katmalıdır.',
    principleShort: 'Vaadin tamamını, hata durumlarıyla birlikte yayınlayın.',
    conditions: [
      {
        id: 'release',
        baseline: true,
        label: `${REC.artifact} yayın kaydı`,
        short: REC.artifact,
        states: [
          ask(P5a, `${REC.artifact} aralık, yetki ve sıralama kontrollerini geçiyor.`),
          reveal(P5a, '**Henüz değil:** kayıtta etkilendi uyarısı için kanıt yok.'),
          { caption: '**Uyumlu:** kapanışlar eklenir; hiçbir rezervasyon yeniden yazılmaz.' },
          { caption: '**Kurtarma:** kapanış geri çekilir; rezervasyonlar asla silinmez.' },
          { caption: `**${RFD.fixed_artifact}** uyarıyı ekler; klavyeyle kullanımı geçer.` },
          { caption: '**Kullanıma açma:** önce küçük bir grup, sonra sahipleri izleyin.' },
        ],
      },
      {
        id: 'sponsor',
        label: 'Düzeltmeden önce sponsor baskısı',
        short: 'Sponsor',
        states: [
          ask(P5b, 'Kurgusal: düzeltmeden önce sponsor devam edilmesini istiyor.'),
          reveal(P5b, `**Hayır:** onay verilse de ${BO} için uyarı hâlâ eksik.`),
          { caption: `**Bedelini kim öder:** ${BO} ve etkilenen her rezervasyonun sahibi.` },
          { caption: '**Kaygıyı açıklayın:** etkilenen sahipler bir şey yapmaları gerektiğini bilmez.' },
          { caption: `**Daha güvenli yol:** erteleyin ya da ${RFD.fixed_artifact} önce küçük bir gruba açılsın.` },
          { caption: `**Üste taşıyın:** açık kararın sahibi ${trx(RFD.responsible_owner)}.` },
          { caption: '**Zarar vermekten kaçının** [S58]: üstelik yeni bir rezervasyon yetkisi de doğmaz.' },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const ct = table(['Kontrol', 'Sonuç'], [400, 212], CHECKS5.map(([n]) => [CHECK_LABEL[n] || upper1(n), '']), `${REC.artifact} kontrolleri`);
      h.ckRows = ct.trs;
      h.ckTitle = title(`${REC.artifact} kontrolleri`);
      h.checks = cue(api, card([h.ckTitle, ct.t]), 'checks');
      const path = [['Derleme çıktısı', ''], ['Uyumluluk', ''], ['Kullanıma açma', ''], ['Gözlem', '']];
      h.path = path.map(([k], i) => {
        const val = el('p', { class: 'w14-body' }, '');
        const n = cue(api, el('div', { class: 'w14-card', style: 'padding:4px 14px 6px' }, [el('div', { class: 'w14-title' }, k), val]), `path-${i + 1}`);
        n.val = val;
        return n;
      });
      h.recovery = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`Kurtarma: ${trx(REC.recovery)}.`))), 'recovery');
      h.relView = [region('w14-tl', [h.checks]), region('w14-tr', h.path), region('w14-bl', [h.recovery])];
      // sponsor
      h.msg = cue(api, card([title('Sponsor · kurgusal mesaj'), el('p', { class: 'w14-read' }, nb(`“${trx(RFD.sponsor_message)}”`))], 'is-focus'), 'sponsor-message');
      h.missing = cue(api, el('div', { class: 'w14-status w14-status--bad' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '×'), el('span', {}, 'Etkilendi uyarısı, klavye: eksik')]), 'known-gap');
      h.inv = cue(api, rv(el('div', { class: 'w14-note w14-note--bad' }, 'Onay, eksik uyarıyı gidermez.')), 'invariant');
      h.bears = cue(api, rv(card([title('Sonucun bedelini kim öder'), el('ul', { class: 'w14-list' }, RFD.bears.map((b) => el('li', {}, [mark('warn'), el('span', {}, nb(trx(b)))])))])), 'who-bears');
      const RESP = [
        ['Açıkla', 'Etkilenen sahipler harekete geçmeleri gerektiğini bilmez'],
        ['Güvenli yol', `Ertele ya da ${RFD.fixed_artifact}'i önce küçük bir gruba aç`],
        ['Üste taşı', `Karar: ${trx(RFD.responsible_owner)}`],
      ];
      h.resp = RESP.map(([k, txt], i) => cue(api, rv(el('li', {}, [el('span', { class: 'w14-tag w14-tag--violet', style: 'margin-right:10px;margin-top:3px' }, k), el('span', {}, nb(txt))])), `response-${i + 1}`));
      h.s58 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb('S58: zarar vermekten kaçının. Yeni bir rezervasyon yetkisi doğmaz.'))), 's58');
      h.respCard = cue(api, rv(card([title('Yanıt'), el('ul', { class: 'w14-list' }, h.resp)])), 'response');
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
          cell(h.ckRows[i].children[1], on ? (fixed ? 'Geçti' : upper1(trx(res))) : '', on ? (missing && !fixed ? 'bad' : 'ok') : '');
          if (missing && (st === 1 || st === 4)) pulse(api, h.ckRows[i]);
        });
        h.ckTitle.replaceChildren(...nb(`${st >= 4 ? RFD.fixed_artifact : REC.artifact} kontrolleri`));
        const vals = [
          st >= 4 ? `${RFD.fixed_artifact}: ${REC.artifact} ve uyarı` : `${REC.artifact}, doğrulandı`,
          st >= 2 ? trx(RFD.compatibility).split(':')[0] + ': rezervasyonlar aynı kalır' : '—',
          st >= 5 ? upper1(trx(RF.after_fix.exposure)) : st >= 1 ? upper1(trx(REC.exposure)) : 'Karar verilecek',
          st >= 5 ? 'İzle: sahipler ne yapıyor?' : '—',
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
      { title: 'Durdurulan karar ve düzeltilmiş kanıt', condition: 'release', state: 5, showPrompt: true,
        note: `${qa(P5a)} ${REC.artifact} kontrolleri: ${CHECKS5.map(([n, r]) => `${trx(n)} ${trx(r)}`).join(', ')}; kullanıma açma ${trx(REC.exposure)}. Uyumluluk: ${lc(trx(RFD.compatibility)).replace(':', ',')}. Kurtarma: ${trx(REC.recovery)}. ${trx(RFD.fix)}; klavyeyle kullanım ${trx(RF.after_fix['keyboard journey'])}; kullanıma açma: ${trx(RF.after_fix.exposure)}.` },
      { title: 'Düzeltmeden önce yayın baskısı', condition: 'sponsor', state: 6, showPrompt: true,
        note: `${qa(P5b)} ${trx(PJ.condition)}. ${trx(PJ.consequence)}. Yanıt: ${PJ.response.map(trx).join('; ')} (${trx(RFD.responsible_owner)}). ${trx(PJ.invariant)}. [S58]` },
    ],
  };

  // ================================================================== Scene 5, continued: release-with-a-fault-2
  const NF = RFD.notice_failure;
  const RECORD5 = RFD.record;
  const P5c = predict(`Kapanış kaydedildi; ${BO}'ya bildirim gitmedi. Ne kalmalı?`, [
    `${B002.id} etkilendi, bildirim bekliyor`, 'Hiçbir şey; sonra denenir', 'Kapanışı geri alın',
  ], 0);
  const P5d = predict('Kullanıma açıldıktan sonra henüz gözlem yok. Kayıt ne iddia edebilir?', [
    'Herkes için hazır', 'Hiç yayınlanamaz', 'Küçük grup için hazır',
  ], 2);
  const ROWS5 = ['Kapanış', `${B002.id} görünümü`, `${BO}'ya bildirim`, `${BO}'nun görevi`];

  const scene5b = {
    id: 'release-with-a-fault-2',
    role: 'anchor',
    heading: 'Değişikliğin bir parçası yayından sonra başarısız olursa',
    lead: 'Yayından sonra bir bildirim gitmiyor; ardından A-111\'in karar kaydı okunuyor.',
    principle: scene5.principle,
    principleShort: scene5.principleShort,
    conditions: [
      {
        id: 'notice-fails',
        baseline: true,
        label: 'Kapanıştan sonra bildirim başarısız',
        short: 'Bildirim gitmez',
        states: [
          ask(P5c, 'Kurgusal: kapanış kaydedilirken e-posta hizmeti çalışmıyor.'),
          reveal(P5c, `**${B002.id} etkilendi kalsın;** bildirimi bekliyor diye kaydedin (R-04).`),
          { caption: `**1. tasarım,** başarısız gönderimle birlikte ${BO}'nun görevini de kaybeder.` },
          { caption: `**İkisi de korur:** kapanış ve ${B002.id} geçmişi kalır; hiçbir şey geri alınmaz.` },
          { caption: '**Kurtarma:** bekleyen bildirim yeniden denenir ve görünür kalır.' },
        ],
      },
      {
        id: 'record',
        label: 'A-111 karar kaydı',
        short: 'Kayıt',
        states: [
          ask(P5d, `${RFD.fixed_artifact} karar kaydı; kullanıma açıldıktan sonra gözlem yok.`),
          reveal(P5d, '**Yalnızca küçük grup:** izin verilen eylem budur, daha genişi değil.'),
          { caption: '**Eksik öğe:** kullanıma açıldıktan sonraki gözlem.' },
          { caption: '**Grupta gözlenen:** sahipler uyarıyı gördü ve harekete geçti.' },
          { caption: '**Artık iddia genişleyebilir;** kurtarma koşulu hâlâ geçerli.' },
          { caption: '**Özellik bayrağının** bir sahibi ve bir kaldırılma koşulu var.' },
          PRINCIPLE('**İlke:** vaadin tamamını, hata durumlarıyla birlikte yayınlayın.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.cause = cue(api, status(trx(NF.cause), 'bad'), 'cause');
      const dt = table(['', '1. tasarım', '2. tasarım'], [300, 430, 430], ROWS5.map((r) => [r, '', '']), 'Bildirim başarısız olduğunda iki tasarım');
      h.dRows = dt.trs;
      h.dHead = dt.t.querySelector('thead tr');
      h.designs = cue(api, dt.t, 'designs');
      h.rec = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`Kurtarma: ${lc(trx(NF.recovery))}`))), 'recovery');
      h.r04 = cue(api, rv(el('div', { class: 'w14-note' }, nb('R-04: gitmeyen bildirim rezervasyonu geri almaz; bekleyen iş görünür kalır.'))), 'r04');
      h.nfView = [region('w14-top', [h.cause, card([title('İki tasarım, tek arıza'), h.designs])]), region('w14-bl', [h.r04, h.rec])];
      // record
      const rt = table(null, [380, 780], RECORD5.map((r) => [upper1(trx(r.item)), '']), 'Küçük gruba yayın için karar kaydı');
      h.rRows = rt.trs;
      h.recCard = cue(api, card([title(`Karar kaydı · ${RFD.fixed_artifact} · kurgusal`), rt.t]), 'decision-record');
      h.claim = cue(api, rv(el('div', { class: 'w14-status w14-status--warn' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '!'), el('span', {}, '')])), 'claim');
      h.flag = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb(`${RFD.flag.name} bayrağı: sahibi ${trx(RFD.flag.owner)}; ${trx(RFD.flag.removal)}.`))), 'flag');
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
          const lost = trx(NF.lost[i]).split(': ')[1].replace(/ görünüyor$/, '');
          const kept = trx(NF.kept[i]).split(': ')[1].replace(/ görünüyor$/, '');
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
          const txt = obs ? (st >= 3 ? trx(r.value) : st >= 2 ? 'gerekli: sahipler uyarıyı görüp harekete geçer' : 'henüz gözlenmedi') : trx(r.value);
          cell(h.rRows[i].children[1], txt, obs ? (st >= 3 ? 'ok' : st >= 2 ? 'warn' : '') : 'ok');
          h.rRows[i].children[1].style.visibility = i === 1 && st < 1 ? 'hidden' : '';
          if (obs && st < 2) h.rRows[i].children[1].className = 'blank';
          h.rRows[i].classList.toggle('is-focus', obs && st === 2);
        });
        show(h.claim, st >= 1);
        h.claim.className = `w14-status w14-status--${st >= 4 ? 'ok' : 'warn'} rv rv--rise${st >= 1 ? ' is-shown' : ''}`;
        h.claim.children[0].textContent = st >= 4 ? '✓' : '!';
        h.claim.children[1].replaceChildren(...nb(`İddia: ${lc(st >= 4 ? trx(RFD.claims.widened) : trx(RFD.claims.narrowed))}`));
        show(h.flag, st >= 5);
        if (st === 1 || st === 4) pulse(api, h.claim);
        if (st === 1) pulse(api, h.rRows[1]);
        if (st === 3) pulse(api, h.rRows[3]);
        if (st === 5) pulse(api, h.flag);
        if (st === 6) keys(api, [h.recCard, h.claim], true);
      }
    },
    print: [
      { title: 'Bildirim başarısız olunca ortaya çıkan sonuç', condition: 'notice-fails', state: 4, showPrompt: true,
        note: `${qa(P5c)} ${trx(NF.cause)}. 1. tasarım: ${NF.lost.map(trx).join('; ')}. 2. tasarım: ${NF.kept.map(trx).join('; ')}. 2. tasarımın koruduğu: ${trx(RF.changed_condition.good_design)}. ${trx(NF.recovery)}` },
      { title: 'Eksik tek bir kayıt öğesi iddiayı daraltır', condition: 'record', state: 6, principle: true,
        note: `${qa(P5d)} Kayıt: ${RECORD5.map((r) => `${trx(r.item)}: ${trx(r.value)}`).join('; ')}. Gözlem yokken iddia: “${trx(RFD.claims.narrowed)}”; gözlem varken: “${trx(RFD.claims.widened)}”. ${RFD.flag.name} bayrağı: sahibi ${trx(RFD.flag.owner)}; ${trx(RFD.flag.removal)}.` },
    ],
  };

  // ================================================================== Scene 6: compare-defensible-options (Anchor)
  const P6a = predict('Hangi yeni gereksinim ayrı dağıtılan bir servis gerektirir?', [
    'Her durumda R-06\'nın kendisi', 'Bugün, tek kampüste, hiçbiri', 'Rezervasyona dokunan her kural',
  ], 1);
  const P6b = predict('B seçeneği, geliştirme dışında neye mal olmaya devam eder?', [
    'İşletim, destek ve çıkış', 'Geliştirildikten sonra hiçbir şeye', 'Yalnızca barındırma ücretine',
  ], 0);
  const P6c = predict('Kampüs işletmecileri ayrı yayın takvimleri istiyor. Artık B mi en iyisi?', [
    'Evet: artık B açıkça kazanır', 'Yeniden bakın: önce yeni sorular', 'Hayır: hiçbir şey değişmedi',
  ], 1);
  const DR2 = A['w06/architecture-decision'].record;
  const DR1 = A['w05/design-rationale'].record;

  const scene6 = {
    id: 'compare-defensible-options',
    role: 'anchor',
    heading: 'Aynı kapanış için iki tasarım',
    lead: 'Aynı gereksinimler, aynı iş yükü, aynı ölçütler. Tek kampüs, küçük ekip.',
    principle: 'Savunulabilir bir seçim; varsayımlarını, ödünleşimlerini, kanıtlarını ve yeniden ele alınma koşullarını açıklar.',
    principleShort: 'Neyi varsaydığınızı ve kararı neyin yeniden açacağını söyleyin.',
    conditions: [
      {
        id: 'one-campus',
        baseline: true,
        label: 'Tek kampüs, tek küçük ekip',
        short: 'Tek kampüs',
        states: [
          ask(P6a, 'A seçeneği uygulamayı değiştirir; B seçeneği bir kapanış servisi dağıtır.'),
          reveal(P6a, '**Hiçbiri:** burada R-06\'nın hiçbir vaadi ayrı bir dağıtım gerektirmez.'),
          { caption: '**Değişiklik yüzeyi:** A üç parçayı değiştirir; B servis ve sözleşme ekler.' },
          { caption: '**Sınır:** A tek dağıtım birimi kalır; B bir ağ geçişi ekler.' },
          { caption: '**Karar yetkisi:** A tek kararı korur; B servisler arasında sıra kurmalıdır.' },
          { caption: '**Bakım:** iki servis de aynı küçük ekibin olurdu.' },
          { caption: '**Arızalar:** B\'de servise ulaşılamayabilir; A\'da DR-002\'dekiler aynen kalır.' },
          { caption: '**Kazananı seçen puan yok:** A bugünkü varsayımlara uyar; B ertelenir.' },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const ct = table(['Ölçüt', trx(COD.A.short), trx(COD.B.short)], [270, 460, 430], COD.rows.map((r) => [trx(r.criterion), '', '']), 'Aynı ölçütlerle iki seçenek');
      h.rows = ct.trs;
      h.cmp = cue(api, card([title(`${trx(COD.same_conditions)} · kurgusal`), ct.t]), 'comparison');
      h.bTag = rv(el('div', { class: 'w14-tag w14-tag--ok', style: 'margin-top:6px' }, 'R-06 gerektirmiyor'));
      h.sum = cue(api, el('div', { class: 'w14-grid', style: 'grid-template-columns:1fr 1fr;gap:12px;align-items:start' }, [
        el('div', { class: 'w14-note' }, nb(`A: ${trx(COD.A.summary)}`)), el('div', { class: 'w14-note w14-note--violet' }, [...nb(`B: ${lc(trx(COD.B.summary))}`), h.bTag]),
      ]), 'options');
      h.st = cue(api, status('Kapanışın neye ihtiyacı var? Karar verin'), 'status');
      h.choice = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, 'Şimdilik A\'yı seçin; B\'yi, yeniden ele alma koşuluyla ertelendi diye kaydedin.')), 'choice');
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
        cell(h.rows[i].children[1], on ? trx(r.A) : '', on ? 'accent' : '');
        cell(h.rows[i].children[2], on ? trx(r.B) : '', on ? 'violet' : '');
        if (st === i + 2) pulse(api, h.rows[i]);
      });
      show(h.choice, st >= 7);
      show(h.bTag, st >= 1);
      if (st === 1) pop(api, h.bTag);
      h.sum.hidden = st >= 7;
      if (st === 7) pulse(api, h.choice);
      const S = [
        ['Kapanışın neye ihtiyacı var? Karar verin', 'warn'],
        ['Hiçbir R-06 vaadi ayrı servis istemez', 'ok'],
        ['Değişiklik yüzeyi karşılaştırıldı', 'violet'],
        ['İşletim sınırı karşılaştırıldı', 'violet'],
        ['Karar yetkisi karşılaştırıldı', 'violet'],
        ['Bakım karşılaştırıldı', 'violet'],
        ['Arıza türleri karşılaştırıldı', 'violet'],
        ['Şimdilik A; B ertelendi', 'ok'],
      ][st];
      h.st.set(S[0], S[1]);
    },
    print: [
      { title: 'Aynı ölçütlerle iki karar kaydı', condition: 'one-campus', state: 7, showPrompt: true,
        note: `${qa(P6a)} ${COD.rows.map((r) => `${trx(r.criterion)}, A: ${trx(r.A)}; B: ${trx(r.B)}`).join('. ')}. ${trx(COD.same_conditions)}; kazananı seçen bir puan yok. A seçeneği tek kampüslü, küçük ekipli başlangıç koşuluna uyar; B ise kaydedilmiş, ertelenmiş bir seçenek olarak kalır.` },
    ],
  };

  const scene6b = {
    id: 'compare-defensible-options-2',
    role: 'anchor',
    heading: 'B seçeneği: geliştirmeden sonra ve yeni bir koşulda',
    lead: 'B seçeneğinin ilk yayından sonraki maliyetleri, ardından değişen tek koşul.',
    principle: scene6.principle,
    principleShort: scene6.principleShort,
    conditions: [
      {
        id: 'running',
        baseline: true,
        label: 'İlk yayından sonraki maliyetler',
        short: 'Süren maliyet',
        states: [
          ask(P6b, 'B seçeneği geliştirildi ve yayınlandı. Ardından ne gelir?'),
          reveal(P6b, '**İşletim, destek ve çıkış** maliyetleri geliştirmeden sonra da sürer.'),
          { caption: '**Destek eforu:** bir değil, iki servis için nöbet.' },
          { caption: '**Çıkış ya da taşıma:** B\'yi kaldırmak, bir sözleşmeyi kaldırmaktır.' },
          { caption: '**Geri plana itilen iş:** B geliştirilirken uyarı düzeltmesi bekler.' },
          { caption: '**4. hafta** bunları saydı: destek, çıkış maliyeti, geri plana itilen iş.' },
          { caption: '**B\'yi erteleyin:** yeniden ele alma koşulu olan, kayıtlı bir kararla.' },
        ],
      },
      {
        id: 'campuses',
        label: 'Birden çok kampüs, ayrı yayınlar',
        short: 'Kampüsler',
        states: [
          ask(P6c, 'Tek bir koşul değişir. Gereksinimler ve ölçütler aynı kalır.'),
          reveal(P6c, '**Yeniden ele alın:** DR-002\'de kayıtlı koşul gerçekleşti.'),
          { caption: '**Yeni soru:** her kampüs hangi sözleşmeyi kullanacak?' },
          { caption: '**Yeni soru:** her kampüsün verisi kimin sorumluluğunda?' },
          { caption: '**Yeni soru:** kapanış ile rezervasyon nasıl sıralanacak? (6. hafta)' },
          { caption: `**Hâlâ açık:** B bir adaydır, verilmiş bir hüküm değil.` },
          PRINCIPLE('**İlke:** varsayımları ve onları neyin yeniden açacağını belirtin.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const rt = table(['Maliyet', 'A', 'B'], [360, 400, 400], COD.running.map((r) => [trx(r.cost), '', '']), 'İlk yayından sonraki maliyetler');
      h.rows = rt.trs;
      h.costs = cue(api, card([title('İlk yayından sonra · kurgusal'), rt.t]), 'costs');
      h.w4 = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb('4. hafta: destek, çıkış maliyeti ve geri plana itilen değerli iş karşılaştırmayı değiştirir.'))), 'week-4');
      h.defer = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`${trx(COD.deferred.decision)}: yeniden ele alma koşuluyla ${COD.deferred.record} içinde kayıtlı.`))), 'deferral');
      h.runView = [region('w14-top', [h.costs]), region('w14-bl', [h.w4, h.defer])];
      // campuses
      h.cond = cue(api, card([title('Değişen koşul · kurgusal'), el('p', { class: 'w14-big' }, 'Her kampüs işletmecisi kendi takvimine göre yayın yapıyor.')], 'is-focus'), 'changed-condition');
      h.dr = cue(api, rv(card([title('Kayıtlı yeniden ele alma koşulları'), el('ul', { class: 'w14-list' }, [
        el('li', {}, [el('span', { class: 'w14-rule-id', style: 'width:120px;flex:0 0 120px' }, DR2.id), el('span', {}, nb(trx(DR2.revisit_when[1])))]),
        el('li', {}, [el('span', { class: 'w14-rule-id', style: 'width:120px;flex:0 0 120px' }, DR1.id), el('span', {}, nb(trx(DR1.revisit_when[0])))]),
      ])], 'is-ok')), 'revisit-triggers');
      h.qs = COD.new_questions.map((q, i) => cue(api, rv(el('li', {}, [mark('open'), el('span', {}, nb(trx(q)))])), `question-${i + 1}`));
      h.open = cue(api, rv(el('div', { class: 'w14-status w14-status--violet' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, 'i'), el('span', {}, nb(`Açık. Sorumlu: ${trx(COD.open_owner)}`))])), 'open-decision');
      h.qCard = cue(api, rv(card([title('Yeni sorular'), el('ul', { class: 'w14-list' }, h.qs)])), 'new-questions');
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
          cell(h.rows[i].children[1], on ? trx(r.A) : '', on ? 'accent' : '');
          cell(h.rows[i].children[2], on ? trx(r.B) : '', on ? 'violet' : '');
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
      { title: 'Süren maliyetler, geri plana itilen iş ve erteleme', condition: 'running', state: 6, showPrompt: true,
        note: `${qa(P6b)} ${COD.running.map((r) => `${trx(r.cost)}, A: ${trx(r.A)}; B: ${trx(r.B)}`).join('. ')}. 4. hafta: ${lc(trx(COD.week4_answer))} ${trx(COD.deferred.decision)}; yeniden ele alma koşulu: ${lc(trx(COD.deferred.trigger))} (${COD.deferred.record}).` },
      { title: 'Değişen tek koşul ve açık soruları', condition: 'campuses', state: 6, principle: true,
        note: `${qa(P6c)} Değişen koşul: ${trx(CO.changed_condition.label)}. ${DR2.id} kaydındaki koşul: “${trx(DR2.revisit_when[1])}”; ${DR1.id} kaydındaki koşul: “${trx(DR1.revisit_when[0])}”. Yeni sorular: ${COD.new_questions.map(trx).join(' ')} Etkisi: ${trx(CO.changed_condition.effect)}. Karar açık kalır; sorumlu: ${trx(COD.open_owner)}.` },
    ],
  };

  // ================================================================== Scene 7: course-principles (Bridge)
  const CARDS = CP.cards;
  const opt = (i) => trx(CARDS[i].option);
  const P7 = [
    predict(`Hem ${ARI} hem ${BO} Onaylandı görüyor. Bu hangi ilkeyi öğretti?`, [opt(2), opt(5), opt(0)], 2),
    predict('“Adil” sözcüğünün üç okunuşu. Bu hangi ilkeyi öğretti?', [opt(1), opt(4), opt(3)], 0),
    predict('Metin temiz birleşti, davranış birleşmedi. Hangi ilke?', [opt(5), opt(2), opt(4)], 1),
    predict('Geçen beş test, kodla aynı yorumu paylaşıyor. Hangi ilke?', [opt(3), opt(5), opt(4)], 0),
    predict('Geri alma, kayıtları ve giden e-postaları geride bıraktı. Hangi ilke?', [opt(0), opt(5), opt(4)], 2),
    predict('Geniş erişim, bir hatanın üretim ortamına ulaşmasına yol açtı. Hangi ilke?', [opt(1), opt(5), opt(2)], 1),
  ];
  const P7g = predict('Hizmetin yeni adı “genel rezervasyon hizmeti” olsun. Neler taşınır?', [
    'Her kural, değişmeden', 'Hiçbir şey; baştan başlanır', 'Akıl yürütme; kurallar yeniden sorulur',
  ], 2);
  const GEN = CP.generic;
  const cardRef = (c) => `${c.week}. hafta · ${c.scene}`;

  function situationSetup(stage, api, idx, extraBuild) {
    const h = {};
    h.rows = idx.map((ci, k) => {
      const c = CARDS[ci];
      const princ = rv(el('p', { class: 'w14-body w14-ok', style: 'font-weight:650' }, nb(trx(c.option))));
      const tag = rv(el('span', { class: 'w14-tag w14-tag--violet' }, `${c.week}. hafta`));
      const name = el('span', { class: 'w14-title', style: 'margin:0' }, `${c.week}. hafta`);
      const row = cue(api, rv(card([
        el('div', { class: 'w14-row', style: 'justify-content:space-between' }, [name, tag]),
        el('p', { class: 'w14-body' }, nb(trx(c.situation))),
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
      row.name.textContent = named ? trx(row.c.name) : `${row.c.week}. hafta`;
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
      h.full.firstChild.replaceChildren(...nb(`${cardRef(c)}${c.origin ? ` (ilk kez ${trx(c.origin)})` : ''}`));
      h.full.lastChild.replaceChildren(...nb(trx(c.principle)));
    }
  }
  const sitStates = (idx, captions) => idx.flatMap((ci, k) => [ask(P7[ci], captions[2 * k]), reveal(P7[ci], captions[2 * k + 1])]);

  const scene7 = {
    id: 'course-principles',
    role: 'bridge',
    heading: 'Senaryoyu hatırladıktan sonra ilkeyi adlandırın',
    lead: 'Önceki haftalardan altı senaryo. Her birini hatırlayın, sonra öğrettiğini adlandırın.',
    principle: 'Kavramsal anlayış ilişkileri ve akıl yürütmeyi taşır; başka bir sistemin kurallarının sorgulanmamış bir kopyasını değil.',
    principleShort: 'Akıl yürütmeyi taşıyın; kuralları yeniden sorun.',
    conditions: [
      {
        id: 'weeks-1-2-7',
        baseline: true,
        label: '1., 2. ve 7. haftalardan senaryolar',
        short: 'Hafta 1, 2, 7',
        states: sitStates([0, 1, 2], [
          '**1. hafta:** tek oda ve tek saat için iki yeşil onay.',
          '**1. hafta:** davranışı amaçlanan sonuca göre değerlendirin.',
          '**2. hafta:** üç paydaşın üç ayrı biçimde okuduğu tek bir cümle.',
          '**2. hafta:** anlam belirsizliğini örnekler ve paydaş kararları giderir.',
          '**7. hafta:** yanlış sınırı duyuran temiz bir birleştirme.',
          '**7. hafta:** metinsel ve anlamsal entegrasyon farklı kanıtlardır.',
        ]),
      },
    ],
    setup(stage, api) { return situationSetup(stage, api, [0, 1, 2]); },
    render(h, v, api) { situationRender(h, [0, 1, 2], v.state, api); },
    print: [
      { title: 'Karşı örnekleriyle üç ilke', condition: 'weeks-1-2-7', state: 5, showPrompt: false, showCaption: false,
        note: [0, 1, 2].map((i) => `${qa(P7[i])} ${trx(CARDS[i].name)} (${cardRef(CARDS[i])}): ${trx(CARDS[i].situation)} İlke: ${trx(CARDS[i].principle)}`).join(' ') },
    ],
  };

  const scene7b = {
    id: 'course-principles-2',
    role: 'bridge',
    heading: 'Üç senaryo daha, sonra yeni bir alan',
    lead: 'Üç senaryo daha hatırlayın; sonra hizmetin adını değiştirip karşılaştırın.',
    principle: scene7.principle,
    principleShort: scene7.principleShort,
    conditions: [
      {
        id: 'weeks-10-13',
        baseline: true,
        label: '13. ve 10. haftalardan senaryolar',
        short: 'Hafta 10, 13',
        states: sitStates([3, 4, 5], [
          '**13. hafta:** üretilen beş test, üretilen kodda geçiyor.',
          '**13. hafta, ilk kez 8. haftada:** beklenen değerlerin dayanağı olmalı.',
          '**10. hafta:** v2 yeni kayıtlar yazdıktan sonra v1 sürümüne dönmek.',
          '**10. hafta:** kurtarma durumu, uyumluluğu ve dış etkileri kapsar.',
          '**13. hafta:** geniş erişimli, gözetimsiz çalışan bir asistan.',
          '**13. hafta:** erişimi görevle sınırlayın; sınırı dışarıdan uygulatın.',
        ]),
      },
      {
        id: 'generic',
        label: 'Genel rezervasyon hizmeti',
        short: 'Genel hizmet',
        states: [
          ask(P7g, 'İlişkiler aynı; yalnızca alanın adı değişiyor.'),
          reveal(P7g, '**Akıl yürütme taşınır;** her politika yeniden sorulur.'),
          { caption: '**Yeniden sorun:** süre sınırları; 30–120 bir kampüs tercihiydi.' },
          { caption: '**Yeniden sorun:** kim, kimin adına iptal edebilir?' },
          { caption: '**Yeniden sorun:** kapanış mevcut rezervasyonlara ne yapar?' },
          { caption: '**Yeniden sorun:** aralık gösterimi bile kopyalanmaz, üzerinde anlaşılır.' },
          PRINCIPLE('**İlke:** akıl yürütmeyi taşıyın; kuralları yeniden sorun.'),
        ],
      },
    ],
    setup(stage, api) {
      return situationSetup(stage, api, [3, 4, 5], (h) => {
        h.relabel = cue(api, card([title('Yeni adıyla · kurgusal'), el('p', { class: 'w14-big' }, nb(`${trx(GEN.relabel)}: odalar kaynaklara dönüşüyor.`))], 'is-focus'), 'relabel');
        h.tr = cue(api, rv(card([title('Taşınanlar'), el('ul', { class: 'w14-list', style: 'gap:4px' }, GEN.transfers.map((t) => el('li', {}, [mark('ok'), el('span', {}, nb(trx(t)))])))], 'is-ok')), 'transfers');
        h.again = GEN.ask_again.map((t, i) => cue(api, rv(el('li', {}, [mark('warn'), el('span', {}, nb(trx(t)))])), `ask-again-${i + 1}`));
        h.againCard = cue(api, rv(card([title('Yeniden sorulanlar'), el('ul', { class: 'w14-list', style: 'gap:6px' }, h.again)])), 'ask-again');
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
      { title: 'Karşı örnekleriyle üç ilke daha', condition: 'weeks-10-13', state: 5, showPrompt: false, showCaption: false,
        note: [3, 4, 5].map((i) => `${qa(P7[i])} ${trx(CARDS[i].name)} (${cardRef(CARDS[i])}${CARDS[i].origin ? `; ilk kez ${trx(CARDS[i].origin)}` : ''}): ${trx(CARDS[i].situation)} İlke: ${trx(CARDS[i].principle)}`).join(' ') },
      { title: 'Genel bir rezervasyon hizmeti: neler taşınır', condition: 'generic', state: 6, principle: true,
        note: `${qa(P7g)} Taşınanlar: ${GEN.transfers.map((t) => lc(trx(t))).join('; ')}. Yeniden sorulanlar: ${GEN.ask_again.map((t) => lc(trx(t))).join('; ')}.` },
    ],
  };

  // ================================================================== Scene 8: engineering-explanation (Bridge)
  const NAR = EE.narrative;
  const LAB = EE.lab;
  const P8a = predict(`${BO}, ${B002.id} için neden etkilendi dendiğini soruyor. Bunu ne gerekçelendirir?`, [
    'Her kararın gösterdiği kanıt', 'Son diyagramın eksiksiz olması', 'Her kontrolün bir kez geçmesi',
  ], 0);
  const P8b = predict('İşlenmekte olan istek kontrolünü çıkarın. İddiaya ne olur?', [
    'Olduğu gibi kalır', 'Tasarım yanlış olur', 'Daralır: sıra kanıtsız kalır',
  ], 2);
  const P8c = predict('Bir laboratuvarda ortak cihazlar ayırtılıyor. Ne yeniden sorulmalı?', [
    'Hiçbiri: kurallar taşınır', 'Her politika varsayımı', 'Yalnızca ekrandaki sözler',
  ], 1);

  const scene8 = {
    id: 'engineering-explanation',
    role: 'bridge',
    heading: `Kapanışı ${BO}'ya nasıl gerekçelendirirsiniz?`,
    lead: `Kapanışın tek bir anlatısı: ${BO}'nun rezervasyonundan hâlâ açık olan soruya kadar.`,
    principle: 'İyi mühendislik açıklamaları kararları kanıta bağlar ve henüz neyin kanıtlanmadığı konusunda dürüst kalır.',
    principleShort: 'Kanıtın gösterdiğini iddia edin; açık kalanı adlandırın.',
    conditions: [
      {
        id: 'account',
        baseline: true,
        label: 'Kapanış kararının açıklaması',
        short: 'Anlatı',
        states: [
          ask(P8a, `${B002.id} neden etkilendi olarak işaretli? ${BO}'ya açıklayın.`),
          reveal(P8a, `**Her karar kanıtını gösterir:** ${BO}'nun ihtiyacından başlayın.`),
          { caption: '**Kural:** R-06 bir 14. hafta eklemesidir; R-01–R-05 hâlâ geçerli.' },
          { caption: '**Tasarım:** kapanışı ve sırayı servis uygular; arayüz açıklar.' },
          { caption: `**Kontroller:** altı matris kontrolü ve ${BO}'nun klavyeyle kullanımı.` },
          { caption: '**Yayın:** uyarı için duraklatıldı, sonra önce küçük bir grup.' },
          { caption: '**Gözlem:** gruptaki sahipler uyarıyı gördü ve harekete geçti.' },
          { caption: '**Açık soru:** birden çok kampüs; sorumlusu belli.' },
          { caption: '**İddia:** R-06, bu kontrollerde ve tek kampüs için sağlanıyor.' },
        ],
      },
      {
        id: 'check-removed',
        label: 'İşlenmekte olan istek kontrolünü çıkarın',
        short: 'Kontrol eksik',
        states: [
          ask(P8b, 'Tek bir kontrol çıkarıldı; geri kalan her şey aynı.'),
          reveal(P8b, '**Daralır:** işlenmekte olan istekler için artık kanıt yok.'),
          { caption: '**Tasarım yine doğru olabilir;** ama kanıt artık bunu göstermiyor.' },
          { caption: '**Son diyagram,** bugünkü varsayımlarla verilmiş bir kararı kaydeder.' },
          { caption: '**Kontrolü geri koyun;** daha geniş iddia yeniden hak edilir.' },
        ],
      },
      {
        id: 'new-domain',
        label: 'Oda değil, ortak laboratuvar cihazları',
        short: 'Yeni alan',
        states: [
          ask(P8c, 'Kurgusal: aynı akıl yürütme, bir laboratuvarın cihazlarına uygulanıyor.'),
          reveal(P8c, '**Her politika varsayımı:** önce, 30–120 dakika doğru mu?'),
          { caption: '**Adillik,** 2. haftadaki gibi, paydaşların kararı olarak kalır.' },
          { caption: '**Kimlik:** kim ayırtabilir ve laboratuvar adına kim hareket eder?' },
          { caption: '**Zarar:** bir cihaz iki kişiye birden ayrılırsa ne aksar?' },
          { caption: '**Taşınan:** tek yetkili karar ve kurala dayalı kontroller.' },
          { caption: `**${BO}'ya dönersek:** ${B002.id} korundu, işaretlendi ve ${BO} ile çözüldü.` },
          PRINCIPLE('**İlke:** kanıtın gösterdiğini iddia edin; açık kalanı adlandırın.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const nt = table(null, [196, 416], NAR.map((n) => [trx(n.part), '']), 'Kapanış için karar anlatısı');
      h.nRows = nt.trs;
      h.nar = cue(api, card([title('Karar anlatısı · kurgusal'), nt.t]), 'narrative');
      h.boQ = cue(api, card([title(`${BO} soruyor`), el('p', { class: 'w14-read' }, nb(`“${trx(EE.bo_question)}”`))], 'is-focus'), 'bo-question');
      h.avail = cue(api, card([title('Elimizdekiler'), el('ul', { class: 'w14-list', style: 'gap:2px' }, EE.artifacts.map((a) => el('li', {}, upper1(trx(a)))))]), 'artifacts');
      h.owner = cue(api, rv(el('div', { class: 'w14-note w14-note--violet' }, nb(trx(EE.open_owner)))), 'owner');
      h.claim = cue(api, rv(el('div', { class: 'w14-status w14-status--ok' }, [el('span', { class: 'w14-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, '')])), 'claim');
      h.diagram = cue(api, rv(el('div', { class: 'w14-note' }, 'Son diyagram bugünkü varsayımları kaydeder; varsayımlar değişince yeniden açın.')), 'diagram-note');
      h.acc = [region('w14-left', [h.nar]), region('w14-tr', [h.boQ, h.avail, h.owner, h.claim, h.diagram])];
      // new domain
      h.lab = cue(api, card([title('Yeni alan · kurgusal'), el('p', { class: 'w14-big' }, nb(trx(LAB.setting)))], 'is-focus'), 'lab');
      h.trf = cue(api, rv(el('div', { class: 'w14-note w14-note--ok' }, nb(`Taşınan: ${lc(trx(LAB.transfers))}`))), 'lab-transfers');
      h.ask = LAB.ask_again.map((a, i) => cue(api, rv(el('li', {}, [el('span', { class: 'w14-tag w14-tag--warn', style: 'margin-right:10px;margin-top:3px;min-width:118px' }, trx(a.what)), el('span', {}, nb(trx(a.text)))])), `lab-${i + 1}`));
      h.bo = cue(api, rv(card([title(`${BO}'ya dönersek`), el('p', { class: 'w14-read' }, nb(trx(EE.closing).replace(new RegExp(`^${BO}: `), '')))], 'is-ok')), 'back-to-bo');
      h.askCard = cue(api, rv(card([title('Yeniden sorulanlar'), el('ul', { class: 'w14-list', style: 'gap:6px' }, h.ask)])), 'asked-again');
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
          cell(h.nRows[i].children[1], on ? trx(n.text) : '', on ? (i === 6 ? 'violet' : '') : '');
          if (st === i + 1) pulse(api, h.nRows[i]);
        });
        h.nar.hidden = st === 0;
        h.boQ.hidden = false; h.avail.hidden = st >= 1;
        show(h.owner, st >= 7);
        show(h.claim, st >= 8);
        h.claim.className = 'w14-status w14-status--ok rv rv--rise' + (st >= 8 ? ' is-shown' : '');
        h.claim.children[1].replaceChildren(...nb(trx(EE.claim)));
        h.diagram.hidden = true;
        if (st === 7) pulse(api, h.owner);
        if (st === 8) pulse(api, h.claim);
      } else if (c === 'check-removed') {
        NAR.forEach((n, i) => {
          h.nRows[i].style.visibility = '';
          const cut = i === 3 && st < 4;
          const txt = cut ? `${trx(n.text)}; eksi ${lc(trx(EE.removed_check))}` : trx(n.text);
          cell(h.nRows[i].children[1], txt, cut ? 'bad' : i === 3 ? 'ok' : i === 6 ? 'violet' : '');
        });
        h.nar.hidden = false;
        h.boQ.hidden = true; h.avail.hidden = true;
        show(h.owner, false);
        show(h.claim, true);
        const warn = st >= 1 && st < 4;
        h.claim.className = `w14-status w14-status--${warn ? 'warn' : 'ok'} rv rv--rise is-shown`;
        h.claim.children[0].textContent = warn ? '!' : '✓';
        h.claim.children[1].replaceChildren(...nb(st >= 4 ? 'Kontrol geri geldi: iddia yeniden genişleyebilir' : st >= 1 ? trx(EE.narrowed_claim) : `Önceki iddia: ${trx(EE.claim)}`));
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
      { title: 'Eksiksiz karar anlatısı ve sınırları belli iddiası', condition: 'account', state: 8, showPrompt: true,
        note: `${qa(P8a)} ${NAR.map((n) => `${trx(n.part)} (${n.scene}. sahne): ${trx(n.text)}`).join('. ')}. ${trx(EE.open_owner)}. İddia: ${trx(EE.claim)}` },
      { title: 'Bir kontrol çıkarıldı: iddia daralıyor', condition: 'check-removed', state: 4, showPrompt: true,
        note: `${qa(P8b)} “${trx(EE.removed_check)}” kontrolü olmadan: “${trx(EE.narrowed_claim)}” Son diyagram, bugünkü varsayımlarla verilmiş bir kararı kaydeder; kontrol geri konunca daha geniş iddia da geri gelir.` },
      { title: 'Başka bir rezervasyon alanı, ardından yine Bo', condition: 'new-domain', state: 7, principle: true,
        note: `${qa(P8c)} ${trx(LAB.setting)}. Yeniden sorulanlar: ${LAB.ask_again.map((a) => `${trx(a.what)}: ${trx(a.text)}${/[?.]$/.test(trx(a.text)) ? '' : '.'}`).join(' ')} Taşınan: ${lc(trx(LAB.transfers))}. ${trx(EE.closing)}.` },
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
    lead: 'Her ilke kendi sahnesini özetler. Gösterimi yeniden izlemek için bir kart açın.',
    printRole: 'İlkeler',
    build(body, api) {
      body.append(el('div', { class: 'w14-pgrid' }, MAIN.slice(from, from + 4).map((sc, k) => cue(api, el('a', Object.assign({ class: 'w14-pcard' }, goTo(api, sc.id), api.record ? { style: 'cursor:pointer' } : {}), [
        el('span', { class: 'pc-num' }, `${from + k + 1}. sahne · ${roleTr(sc.role)}`),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `principle-${from + k + 1}`))));
    },
    print(body) {
      body.append(el('div', { class: 'principle-grid', style: 'grid-template-columns:repeat(2,1fr)' }, MAIN.slice(from, from + 4).map((sc, k) => el('div', { class: 'principle-card' }, [
        el('span', { class: 'pc-num' }, String(from + k + 1)),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, `Kısaca: ${sc.principleShort}`),
        el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`),
      ]))));
    },
  });
  const principles = principlePage('principles', 0, 'Tek bir değişiklikten sekiz ilke: 1–4. sahneler');
  const principles2 = principlePage('principles-2', 4, 'Tek bir değişiklikten sekiz ilke: 5–8. sahneler');

  // ================================================================== Misconception clinic
  const CLINIC = [
    { m: 'Son diyagram, tasarımın sonsuza dek bittiği anlamına gelir.', d: 'Bugünkü varsayımlarla verilmiş bir kararı kaydeder.', scenes: ['compare-defensible-options', 'engineering-explanation'] },
    { m: 'Yeni gereksinimler eski güvencelerin yerini kendiliğinden alır.', d: 'Hangi vaatlerin sürdüğünü belirleyin ve çatışmaları açıkça çözün.', scenes: ['new-need-old-promises'] },
    { m: 'Her zaman tek bir en iyi mimari vardır.', d: 'Gerekçeli bir seçim bağlama, kanıta ve ödünleşimlere bağlıdır.', scenes: ['compare-defensible-options'] },
  ];
  const clinic = {
    kind: 'page',
    id: 'clinic',
    heading: 'Üç yaygın yanılgı ve tanıları',
    lead: 'Tanıyı açmadan önce her ifadede neyin yanlış olduğuna karar verin.',
    printRole: 'Yaygın yanılgılar',
    build(body, api) {
      const items = CLINIC.map((c, i) => {
        const dx = el('div', { class: 'qa-a', id: `w14-clinic-${i + 1}`, hidden: '' }, [
          el('span', {}, c.d), ' ',
          ...c.scenes.flatMap((id) => [' ', el('span', { class: 'w14-tag w14-tag--accent', style: 'margin-left:4px' }, `${SCENE_NO[id]}. sahne`)]),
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
        el('span', { class: 'a' }, `${c.d} (${c.scenes.map((id) => SCENE_NO[id]).join('. ve ')}. ${c.scenes.length > 1 ? 'sahneler' : 'sahne'})`),
      ]))));
    },
  };

  // ================================================================== Checks (Section 8 with answers), two pages
  const CHECKS = [
    { q: 'Etkilenen mevcut rezervasyon neden sessizce silinmek yerine korunur?', a: 'Sahibi bu vaade zaten güvendi; açık bir etkilendi durumu, geçmiş ve yetkili bir çözüm, sonucu ele almak için gereken bilgiyi korur.' },
    { q: 'Kapanış ile rezervasyonun sırası nerede uygulatılmalıdır?', a: 'Yetkili karar sınırında, belirtilen eş zamanlı davranışı koruyan bir mekanizmayla.' },
    { q: 'İşlev kontrolleri geçerken kullanıcılar etkilenen rezervasyonu algılayamıyorsa eksik olan nedir?', a: 'Erişilebilir durum bilgisi dâhil, kullanıcıya dönük gereksinimin tamamının karşılandığını gösteren kanıt.' },
    { q: 'Bir varsayım değiştiğinde son mühendislik iddiasına ne olmalıdır?', a: 'Etkilenen kararı yeniden ele alın; uygun kanıt elde edilene kadar iddiayı daraltın ya da gözden geçirin.' },
    { q: 'Etkilenen rezervasyon bilgisinin erişilebilir olmadığı biliniyorsa, sponsorun onayı bu eksiği giderir mi?', a: 'Hayır. Kullanıcı için sonuç aynı kalır. Onayı bir düzeltme saymak yerine kimin etkilendiğini açıklayın, daha güvenli bir seçenek sunun ve çözülmemiş kararı üst kademeye taşıyın.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const checksPage = (id, from, heading, lead) => ({
    kind: 'page',
    id,
    heading,
    lead,
    printRole: 'Kontroller ve cevapları',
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
  const checks = checksPage('checks', 0, 'Altı kontrol: her cevabı açmadan önce karar verin', '1–3. sorular kapanışı istekten kontrollerine kadar izler.');
  const checks2 = checksPage('checks-2', 3, 'Altı kontrol, devamı', '4. ve 5. sorular iddiayı ve yayını sınar; 6. soru akıl yürütmeyi başka bir alana taşır.');

  // ================================================================== Handoff and In practice
  const PATTERN = [
    ['Vaadi belirleyin', `${B002.id}, ${BO} için onaylandı`, 'new-need-old-promises'],
    ['Varsayımları görünür kılın', 'Tek kampüs, tek küçük ekip', 'compare-defensible-options'],
    ['Bir gösterim seçin', 'Her soruya bir model', 'trace-the-change'],
    ['Bir mekanizmayı inceleyin', 'Her yolda tek bir nokta karar verir', 'locate-authority'],
    ['Değişen bir koşulla sınayın', 'Gitmeyen bir bildirim', 'release-with-a-fault'],
    ['Sonucu kanıtla gerekçelendirin', 'Kontrollerinin içinde kalan bir iddia', 'engineering-explanation'],
  ];
  const PRACTICE = 'Uygulamada (2026 yılından örnekler): GitHub Issues ya da Jira\'da bir iş kaydı, incelenmiş bir pull request, GitHub Actions\'ta sürekli entegrasyon geçiş kapıları, kullanıma açma için bir özellik bayrağı ve yayından sonra OpenTelemetry sinyalleri. Bunlar örnektir, sıralama değildir.';
  const CLOSING_ANSWER = `Evet: her karar kanıtını gösterdiğinde, iddia bu kanıtın içinde kaldığında ve ${BO}'ya verilen söz göz önünde tutulduğunda.`;
  const handoff = {
    kind: 'page',
    id: 'handoff',
    heading: 'Ders, yeniden kullanılabilir tek bir akıl yürütme düzeniyle kapanıyor',
    lead: 'Kapanışı altı adım taşıdı; sıradaki değişikliği de aynı altı adım taşır.',
    printRole: 'Devir ve araçlar',
    build(body, api) {
      const steps = PATTERN.map(([k, ex, id], i) => {
        const more = rv(el('span', { class: 'w14-body w14-accent' }, nb(`${ex} (${SCENE_NO[id]}. sahne)`)));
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
        cue(api, card([title('Uygulamada'), el('p', { class: 'w14-body' }, nb(PRACTICE.replace(/^Uygulamada \(2026 yılından örnekler\): /, '2026 yılından örnekler: ')))]), 'in-practice'),
        cue(api, card([title('Bu dersin sorusu, cevabıyla'), el('p', { class: 'w14-body' }, nb(CLOSING_ANSWER))], 'is-ok'), 'closing-answer'),
      ]));
      protectTree(body);
      body.reset = () => steps.forEach((b) => b.reset());
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('h3', {}, 'Akıl yürütme düzeni'), el('ol', {}, PATTERN.map(([k, ex, id]) => el('li', {}, `${k}. Bu derste: ${ex} (${SCENE_NO[id]}. sahne, ${FILE}#/${id}).`))),
        el('h3', {}, 'Uygulamada'), el('p', {}, PRACTICE),
        el('h3', {}, 'Bu dersin sorusu'), el('p', { class: 'handoff', style: 'font-size:18px' }, WEEK_Q), el('p', {}, CLOSING_ANSWER));
    },
  };

  // ================================================================== Sources and terms
  const TERMS = [
    ['Etkilenen rezervasyon', 'Artık bir kapanışın kapsadığı onaylanmış rezervasyon; korunur, işaretlenir ve çözülür, asla sessizce iptal edilmez.'],
    ['Kapanış (R-06)', '14. hafta eklemesi: yürürlükteki bir kapanış, odası ve aralığıyla çakışan yeni onayları reddeder.'],
    ['Yarı açık aralık', '[başlangıç,bitiş): başlangıç dâhildir, bitiş değildir; bu yüzden bitişik aralıklar çakışmaz.'],
    ['Yetkili karar noktası', 'Ortak bir vaade, her istek yolu için karar veren tek yer.'],
    ['İç içe geçme sırası (interleaving)', 'Eş zamanlı olayların karar noktasına ulaşma sırası; mantıksal zamanlarla yazılır.'],
    ['Klavyeyle kullanıcı yolculuğu', 'Bir görevi klavyeyle tamamlayan ve durum mesajlarını dinleyen kontrol.'],
    ['Yayın kaydı', 'Tek bir yayının derleme çıktısı, kontrolleri, uyumluluğu, kullanıma açılması, kurtarması ve gözlemleri.'],
    ['Yeniden ele alma koşulu', 'Kararla birlikte kaydedilen ve gerçekleştiğinde kararı yeniden açan koşul.'],
    ['Geri plana itilen iş', 'Seçilen seçenek zamanı aldığı için bekleyen değerli iş.'],
    ['Sınırları belli iddia', 'Kendisini destekleyen kanıtın ötesine geçmeyen sonuç.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK Guide V4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering', 'Dersin tamamı için yaşam döngüsü çerçevesi'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/', 'Bu dersin birbirine bağladığı kazanımlar'],
    ['S25', 'W3C · Web Content Accessibility Guidelines (WCAG) 2.2', 'https://www.w3.org/TR/WCAG22/', '4. sahne: klavyeyle kullanım ve durum mesajları'],
    ['S58', 'ACM · Code of Ethics and Professional Conduct', 'https://www.acm.org/binaries/content/assets/about/acm-code-of-ethics-booklet.pdf', '5. sahne: yayın baskısı altında zarar vermekten kaçınma'],
  ];
  const CURRENCY = '21 Aralık 2026\'da kontrol edildi. Kapanış senaryosu, kayıtları ve kişileri bu ders için yazılmış özgün örneklerdir; gerçek bir hizmetin davranışı anlatılmaz.';
  const sources = {
    kind: 'page',
    id: 'sources',
    heading: '14. haftanın birincil kaynakları',
    lead: 'Sahnelerin dayandığı dört kaynak. Tam adresler PDF notlarındadır.',
    printRole: 'Terimler ve kaynaklar',
    build(body, api) {
      body.append(el('div', { class: 'w14-page' }, [
        cue(api, card([el('ul', { class: 'w14-sources' }, SOURCES.map(([key, name, , use]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [el('span', {}, name), el('br'), el('span', { class: 'w14-soft' }, use)])])))]), 'sources'),
        cue(api, el('div', { class: 'w14-note' }, CURRENCY), 'currency'),
      ]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Birincil kaynaklar'),
          el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url, use]) => el('li', {}, [
            el('span', { class: 'key' }, key),
            el('span', {}, [name, '. ', use, '. ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)]),
          ]))),
          el('p', { style: 'font-size:12px;margin-top:8px' }, CURRENCY),
        ]),
        el('div', {}, [
          el('h3', {}, 'Bu hafta kullanılan temel terimler'),
          el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:16px' }, TERMS.map(([term, meaning]) =>
            el('div', { style: 'break-inside:avoid;margin-bottom:6px' }, [el('dt', {}, term), el('dd', {}, meaning)]))),
        ]),
      ]));
    },
  };

  window.lecture.deck({
    week: 14,
    file: FILE,
    shortTitle: 'Hafta 14',
    wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'Yaşam döngüsünü tek bir mühendislik kararıyla birbirine bağlamak',
    question: WEEK_Q,
    coverLead: `14. ders için öğrenci notları: ${CLOSURE.room} odasının tek bir kapanışı, personel isteğinden yayına kadar izlenir, sonra rezervasyonu zaten olan kişiye dönülür.`,
    coverNote: 'Campus Rooms ve içindeki her istek, kayıt ve kişi kurgusaldır. R-06 bir 14. hafta eklemesidir ve geriye dönük değildir; araç adları tarihli örneklerdir.',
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
