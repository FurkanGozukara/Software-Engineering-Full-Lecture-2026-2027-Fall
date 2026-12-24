/* =====================================================================
   Week 12 · Maintenance, evolution, and sustainable change
   Central question: How can a useful system change without losing the
   behavior people rely on?

   Shared controls, palette, modes and print live in site/shared/.
   Every number, identifier and scenario is read from CAMPUS_ROOMS_FIXTURES.
   Each prediction keeps its decide card on screen in the state that reveals
   its answer, with the correct option marked; each Step reveals one item.
   
      Turkish edition (week-12.tr.html): every user-visible string is Turkish.
      Fixture text is shown through trx(), which reads assets/fixtures/tr/week-12.js
      and demo-fixtures.tr.js (window.CAMPUS_ROOMS_FIXTURES_TR); comparisons,
      lookups and cue names keep using the English fixture values.
      Terms: notes/tr-terminology.md and notes/week-12.tr-terminology.md.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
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

  const FILE = 'week-12.tr.html';
  const WEEK_Q = 'Yararlı bir sistem, insanların güvendiği davranışı kaybetmeden nasıl değişebilir?';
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
  const fmtInt = (n) => Number(n).toLocaleString('tr-TR');
  const fmtPct = (x) => `%${Math.round(x * 100)}`;
  /** First letter upper or lower case with the Turkish mapping (i ↔ İ, ı ↔ I); the strings passed here start with plain words, never an identifier. */
  const upper1 = (str) => String(str).charAt(0).toLocaleUpperCase('tr') + String(str).slice(1);
  const lower1 = (str) => String(str).charAt(0).toLocaleLowerCase('tr') + String(str).slice(1);
  const lowerTr = (str) => String(str).toLocaleLowerCase('tr');
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);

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
    heading: 'Rezervasyonlar başlangıcı ve bitişi gösterecek. Bu yalnızca bir ad değişikliği mi?',
    lead: `Her Campus Rooms rezervasyonu durationMinutes saklıyor. İstek küçük görünüyor; bu alana neler bağlı, bakın.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      const b = OPEN.booking;
      const rec = cue(api, card([
        title(`Bugünkü ${b.id} rezervasyonu`),
        el('dl', { class: 'w12-kv', style: 'grid-template-columns:200px minmax(0,1fr)' }, [
          el('dt', {}, 'id'), el('dd', { class: 'w12-mono' }, nb(b.id)),
          el('dt', {}, 'room'), el('dd', { class: 'w12-mono' }, nb(b.room)),
          el('dt', {}, 'owner'), el('dd', {}, nb(`${b.owner} (${userName(b.owner)})`)),
          el('dt', {}, 'start'), el('dd', { class: 'w12-mono' }, `"${b.start}"`),
          el('dt', {}, 'durationMinutes'), el('dd', { class: 'w12-mono' }, String(b.durationMinutes)),
        ]),
      ]), 'booking-record');
      const req = cue(api, card([
        title('Değişiklik isteği'),
        el('p', { class: 'w12-big' }, nb(trx(OPEN.change_request))),
      ], 'is-focus'), 'change-request');
      const decide = cue(api, card([
        title('Kartları açmadan önce karar verin'),
        el('p', { class: 'w12-big' }, nb('durationMinutes alanının adını değiştirmek tek satırlık bir iş gibi görünüyor. Bu alana başka neler bağlı?')),
      ]), 'opening-prompt');
      const deps = OPEN.dependents.map((d, i) => {
        const detail = rv(el('p', { class: 'w12-body', style: 'margin-top:6px' }, nb(trx(d.detail))));
        const tag = rv(el('span', { class: 'w12-tag w12-tag--violet' }, `${SCENE_NO[d.scene]}. sahne`));
        const btn = cue(api, el('button', { type: 'button', class: 'card w12-card', style: 'text-align:left;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;font:inherit;color:inherit;min-height:150px' }, [
          el('span', { style: 'display:flex;justify-content:space-between;align-items:center;gap:10px' }, [
            el('span', { class: 'w12-big' }, trx(d.label)), tag,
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
        el('p', {}, `${b.id} rezervasyonu (oda ${b.room}, sahibi ${b.owner}, ${userName(b.owner)}) start "${b.start}" ve durationMinutes ${b.durationMinutes} değerlerini saklıyor. Değişiklik isteği: ${trx(OPEN.change_request)}.`),
        el('h3', {}, 'durationMinutes alanına şimdiden bağlı olanlar'),
        list(OPEN.dependents.map((d) => `${trx(d.label)}: ${trx(d.detail)} (${SCENE_NO[d.scene]}. sahne).`)),
      );
    },
  };

  // ================================================================== Page 2: Outcomes
  const OUTCOMES = [
    'Gözlemlenen mevcut davranışı, amaçlanan ve gereken davranıştan ayırt etmek.',
    'Uyumluluğu koruyan bir veri geçişini ve kurtarma koşullarını açıklamak.',
    'Belirli bir borç kaleminin temsil ettiği gelecekteki değişiklik maliyetini ve riski belirlemek.',
    'Bakımı; etki, belirsizlik ve geri alınabilirlik kanıtlarına göre önceliklendirmek.',
    'Başarılı görev başına kaynak kullanımını, çevresel sonuçları abartmadan karşılaştırmak.',
  ];
  const RECALL = [
    'Biçim değiştikten sonra, saklanan durumun uyumluluğu geri almayı sınırlar.',
    'Bir hizmet kesintisinden sonra sorumlusu belli, sınanabilir takip kontrolleri.',
    'R-01 çakışma yok, R-02 30–120 dakika, R-03 yalnızca kendi gelecek rezervasyonları, R-04 bildirim bir rezervasyonu asla geri almaz.',
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'Bu dersin sonunda şunları yapabileceksiniz',
    lead: 'Beş kazanım, 11. haftadan taşınan kurallar ve bu dersin sorusu.',
    printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', { style: 'padding:10px 14px' }, [
        el('span', { class: 'n' }, String(i + 1)),
        el('span', {}, t),
      ]), `outcome-${i + 1}`));
      const qCard = cue(api, card([title('Bu dersin sorusu'), el('p', { class: 'w12-big' }, WEEK_Q)]), 'central-question');
      const recall = cue(api, card([
        title('11. haftadan taşınanlar'),
        el('ul', { class: 'w12-list' }, RECALL.map((r) => el('li', {}, [mark('ok'), el('span', {}, nb(r))]))),
      ]), 'recall');
      const fictional = cue(api, el('div', { class: 'w12-note' },
        'Campus Rooms kurgusaldır. Buradaki kayıtlar, tüketen taraflar, sayılar ve saatler benzetimle üretilmiş öğretim değerleridir.'), 'fictional');
      body.append(el('div', { class: 'w12-grid', style: 'grid-template-columns:820px 760px;gap:24px;align-items:start' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:14px' }, [qCard, recall, fictional]),
      ]));
    },
    print(body) {
      body.append(
        el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'),
        list(OUTCOMES),
        el('h3', {}, '11. haftadan taşınanlar'),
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
  const P1a = predict('Bugünkü davranışı belirleyen bir test, 121 dakikayı kabul etmeyi sürdürmeli mi?', [
    'Evet: bugün ne çalışıyorsa kural odur',
    'Evet, biri şikâyet edene kadar',
    "Hayır: kararı R-02 verir, test kaydeder",
  ], 2);
  const P1b = predict('Sınırı 121 yerine 120 yapıyorsunuz. Bu bir yeniden düzenleme (refactoring) mi?', [
    'Evet: yalnızca bir karakter değişiyor',
    'Hayır: bir sonuç bilerek değişiyor',
    'Evet, diğer testler hâlâ geçiyorsa',
  ], 1);
  const CHAR_ROWS = [121, 120, 122];

  const understandScene = {
    id: 'understand-before-changing',
    role: 'bridge',
    heading: 'Bir test, eski kodun yaptığı her şeyi korumalı mı?',
    lead: 'Tek bir satırını değiştirmeden önce, rezervasyon işleyicisinin bugün ne yaptığını öğrenin.',
    principle: 'Mevcut davranışı değiştirmeden önce anlayın, sonra hangi davranışın kalacağına açıkça karar verin.',
    principleShort: 'Kodun ne yaptığını öğrenin, sonra neyin kalacağını seçin.',
    conditions: [
      {
        id: 'characterize',
        baseline: true,
        label: 'İşleyicinin bugün ne yaptığını kaydet',
        short: 'Bugünü kaydet',
        states: [
          ask(P1a, 'Bugün sürelere rezervasyon işleyicisi karar veriyor.'),
          reveal(P1a, '**121 dakika:** bugün kabul ediliyor; R-02 ise ret gerektiriyor.'),
          { caption: '**120 dakika:** bugün kabul ediliyor, R-02 de bunu gerektiriyor. Bu davranışı koruyun.' },
          { caption: '**122 dakika:** bugün reddediliyor, R-02 de reddediyor. Bu davranışı da koruyun.' },
          { caption: 'Mevcut davranışı belirleyen test, var olanı **kaydeder**. Neyin kalacağına R-02 karar verir: iki satır kalır, 121 düzeltme listesine girer.' },
        ],
      },
      {
        id: 'correct-boundary',
        label: 'İşleyicinin üst sınırını değiştir',
        short: 'Sınırı düzelt',
        states: [
          ask(P1b, 'İşleyicide tek bir sınır değişiyor.'),
          reveal(P1b, '**Hata düzeltmesi:** 121 artık bilerek reddediliyor; bu yüzden bu bir yeniden düzenleme değil.'),
          { caption: '121 için **bugün gözlemlenen:** kabul. Eski kodun yaptığı bu.' },
          { caption: "121 için **R-02'nin gerektirdiği:** ret. Kararı eski çıktı değil, kural verir." },
          { caption: "121 için **düzeltilmiş beklenti:** ret; R-02'den türetildi." },
          { caption: 'Bugünün 121 sonucunu donduran bir test, **düzeltmeyle birlikte başarısız olur**. Olduğu gibi tutulursa kusuru korur.' },
          { caption: '29, 30, 120 ve 122 için sonuçlar aynı: yalnızca amaçlanan davranış değişti.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // code card: legacy code, or the diff in the bug-fix condition
      h.code = el('div', { class: 'w12-code' });
      h.codeCard = cue(api, card([el('div', { class: 'w12-title', 'data-title': '' }, `Bugünkü ${lower1(trx(UBCD.legacy_location))}`), h.code]), 'handler-code');
      const rule = cue(api, card([
        title('Gereken kural'),
        el('div', { class: 'w12-rule' }, [el('span', { class: 'w12-rule-id' }, 'R-02'), el('span', {}, trx(UBCD.required_rule).replace(/^R-02:\s*/, ''))]),
      ]), 'r02-rule');
      h.top = el('div', { class: 'w12-grid', style: 'grid-template-columns:700px minmax(0,1fr);gap:14px' }, [h.codeCard, rule]);

      // characterize: table rows, one per Step
      h.rows = CHAR_ROWS.map((m) => {
        const o = obsOf(m);
        const bad = o.observed !== o.required;
        const tr = cue(api, rv(el('tr', { class: bad ? 'is-bad' : '' }, [
          el('th', { scope: 'row', class: 'num w12-mono' }, String(m)),
          el('td', { class: o.observed === 'accepted' ? 'is-ok' : 'is-bad' }, upper1(trx(o.observed))),
          el('td', { class: o.required === 'accepted' ? 'is-ok' : 'is-bad' }, upper1(trx(o.required))),
          el('td', {}, bad ? 'Kusur: düzeltme için işaretle' : 'Koru: R-02 ile uyumlu'),
        ])), `row-${m}`);
        return tr;
      });
      h.table = cue(api, card([
        title('Gözlemler ve kural yan yana'),
        el('table', { class: 'w12-table', 'aria-label': 'İşleyicinin gözlemlenen sonuçları, R-02 ile yan yana' }, [
          thead([{ label: 'Dakika', cls: 'num' }, 'Bugün gözlemlenen', "R-02'nin gerektirdiği", 'Karar']),
          el('tbody', {}, h.rows),
        ]),
      ]), 'observation-table');
      h.recordNote = cue(api, rv(el('div', { class: 'w12-note w12-note--violet' }, nb('Mevcut davranışı belirleyen test var olanı kaydeder. Ne olması gerektiğine gereksinimler karar verir.'))), 'record-note');
      h.charPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'characterize' }, [h.table, h.recordNote]);

      // correct-boundary: kind of change, three expectations, frozen check, unrelated results
      h.kind = cue(api, rv(el('div', { class: 'w12-grid w12-two' }, [
        el('div', { class: 'w12-note w12-note--ok' }, [el('b', {}, 'Hata düzeltmesi: '), trx(UBCD.correction.kind).replace(/^hata düzeltmesi:\s*/, ''), '.']),
        el('div', { class: 'w12-note' }, [el('b', {}, 'Yeniden düzenleme: '), 'gözlemlenebilir her sonuç aynı kalır.']),
      ])), 'change-kind');
      const exp = (label, value, kind, name) => cue(api, rv(card([
        title(label),
        el('p', { class: `w12-big w12-${kind}` }, [mark(kind === 'ok' ? 'ok' : kind === 'warn' ? 'warn' : 'bad'), upper1(trx(value))]),
      ], kind === 'bad' ? 'is-bad' : 'is-ok')), name);
      const o121 = obsOf(121);
      h.exp = [
        exp('Bugün gözlemlenen · 121', o121.observed, 'warn', 'observed-121'),
        exp("R-02'nin gerektirdiği · 121", o121.required, 'ok', 'required-121'),
        exp('Düzeltilmiş beklenti · 121', o121.required, 'ok', 'corrected-121'),
      ];
      h.exp[0].classList.remove('is-ok'); h.exp[0].classList.add('is-focus');
      h.frozen = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(`Dondurulmuş test ${trx(UBCD.frozen_check)}: düzeltmeden sonra başarısız olur, korunursa kusuru da korur.`))), 'frozen-check');
      h.unrelated = cue(api, rv(el('div', { class: 'w12-note w12-note--ok', style: 'display:flex;align-items:center;gap:12px;flex-wrap:wrap' }, [
        el('b', {}, 'Değişmeyen sonuçlar:'),
        ...UBCD.unrelated_inputs.map((m) => el('span', { class: 'w12-chip w12-chip--ok' }, `${m} · ${trx(obsOf(m).observed)}`)),
      ])), 'unrelated-results');
      h.fixPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'correct-boundary' }, [
        h.kind, el('div', { class: 'w12-grid w12-three' }, h.exp), h.frozen, h.unrelated,
      ]);
      h.st = cue(api, status('Kodu değiştirmeden önce okuyun'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [h.top, h.charPanel, h.fixPanel, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const legacy = codeLines(LEGACY.code);
      const fixed = codeLines(FIXED.code);
      if (v.conditionId === 'characterize') {
        h.code.replaceChildren(el('span', {}, legacy[0]), '\n', el('span', {}, legacy[1]));
        h.codeCard.querySelector('[data-title]').textContent = `Bugünkü ${lower1(trx(UBCD.legacy_location))}`;
        h.rows.forEach((r, i) => show(r, st >= i + 1));
        show(h.recordNote, st >= 4);
        const S = [
          ['Herhangi bir karar vermeden önce kodu ve kuralı okuyun', 'warn'],
          ['121 dakika: kod kabul ediyor, R-02 reddediyor', 'bad'],
          ['120 dakika: kod ve R-02 uyuşuyor', 'ok'],
          ['122 dakika: kod ve R-02 uyuşuyor', 'ok'],
          ['İki gözlem kalır; 121 düzeltme için işaretlenir', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st >= 1 && st <= 3) { pulse(api, h.rows[st - 1]); glow(api, h.rows[st - 1], st === 1 ? RED : GREEN); }
        if (st === 4) pulse(api, h.recordNote);
      } else {
        h.codeCard.querySelector('[data-title]').textContent = `${trx(UBCD.legacy_location)}: değişiklik`;
        h.code.replaceChildren(el('span', {}, ` ${legacy[0]}`), '\n',
          el('span', { class: 'del' }, `-${legacy[1]}`), el('span', { class: 'add' }, `+${fixed[1]}`));
        show(h.kind, st >= 1);
        h.exp.forEach((e, i) => show(e, st >= i + 2));
        show(h.frozen, st >= 5);
        show(h.unrelated, st >= 6);
        const S = [
          ['Tek bir sınır değişiyor; bunun ne tür bir değişiklik olduğuna karar verin', 'warn'],
          ["Hata düzeltmesi: gözlemlenebilir bir sonuç R-02'ye uymak için değişir", 'ok'],
          ['Bugün gözlemlenen: eski kod 121 dakikayı kabul ediyor', 'warn'],
          ["R-02'nin gerektirdiği: 121 reddedilir", 'ok'],
          ["Düzeltilmiş beklenti: ret, R-02'den alındı", 'ok'],
          ['Eski çıktıyı donduran test, düzeltmeyle birlikte başarısız olur', 'bad'],
          ['İlgisiz sonuçlar değişmedi: 29, 30, 120 ve 122', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pulse(api, h.kind); glow(api, h.codeCard, GREEN); }
        if (st >= 2 && st <= 4) pop(api, h.exp[st - 2]);
        if (st === 5) { pulse(api, h.frozen); glow(api, h.frozen, RED); }
        if (st === 6) h.unrelated.querySelectorAll('.w12-chip').forEach((c, i) => pop(api, c, i * 90));
      }
    },
    print: [
      { title: 'Gözlemlenen davranış ve R-02 yan yana', condition: 'characterize', state: 4, showPrompt: true,
        note: `Sorunun cevabı: ${answerText(P1a)}. İşleyici 121 dakikayı kabul ediyor; R-02 ise sınırlar dâhil 30–120 dakika gerektiriyor. Test 120 ve 122 sonuçlarını olduğu gibi kaydeder, 121 sonucunu düzeltme için işaretler.` },
      { title: 'Bilinçli düzeltme', condition: 'correct-boundary', state: 6, principle: true,
        note: `Cevap: ${answerText(P1b)}. 121 için gözlemlenen kabul, gereken ret, düzeltilmiş beklenti ret. Eski 121 sonucunu donduran bir test, düzeltmeyle birlikte başarısız olurdu. 29, 30, 120 ve 122 için sonuçlar aynı kalır.` },
    ],
  };

  // ================================================================== Scene 2: safe-small-change (Anchor)
  const STEPS = SSC.extraction_steps;
  const CHECKS_KEPT = SSC.checks_preserved;
  const SURF_X = SSC.change_surface_extraction;
  const SURF_R = SSC.change_surface_rewrite;
  const RE_X = SSC.behaviors_to_reestablish.extraction;
  const RE_R = SSC.behaviors_to_reestablish.rewrite;
  const P2a = predict('İki kuralı Politika arayüzünün arkasına taşıyorsunuz. Hangi kanıt geçerli kalır?', [
    'Aynı kontroller, yeniden çalışınca',
    'Hiçbiri: yeni yapı, yeni kanıt',
    'Düzenlenen satırların sayısı',
  ], 0);
  const P2b = predict('Baştan yazılan kod aynı özelliklere sahip. Neler yeniden kanıtlanmalı?', [
    'Yalnızca farklı görünen kod',
    'Kod daha temizse hiçbir şey',
    'Eski yolun tuttuğu her vaat',
  ], 2);

  const safeScene = {
    id: 'safe-small-change',
    role: 'anchor',
    heading: 'Tek bir sorumluluğu ayırmak mı, bütün yolu değiştirmek mi?',
    lead: 'Rezervasyon yolunu değiştirmek için iki yöntem: parça parça taşımak ya da tamamını yenisiyle değiştirmek.',
    principle: 'Değişiklik stratejisini, kodun yeni olup olmadığına göre değil; belirsizliğine, kısıtlarına ve kanıt ihtiyacına göre seçin.',
    principleShort: 'Nasıl değiştireceğinizi kodun yaşına göre değil, riske ve kontrollere göre seçin.',
    conditions: [
      {
        id: 'extract-policy',
        baseline: true,
        label: "Politika'yı adım adım bir arayüzün arkasına ayır",
        short: "Politika'yı ayır",
        states: [
          ask(P2a, 'Bugün iki kural da İşleyici içinde.'),
          reveal(P2a, `**1. adım:** ${trx(STEPS[0])}. Aynı dört kontrol yeniden çalışır ve geçer.`),
          { caption: `**2. adım:** ${trx(STEPS[1])}. Sınır tablosu hâlâ geçiyor.` },
          { caption: `**3. adım:** ${trx(STEPS[2])}. Aralık örnekleri hâlâ geçiyor.` },
          { caption: `**4. adım:** ${trx(STEPS[3])}. Her kontrol hâlâ geçiyor.` },
          { caption: `**Değişiklik yüzeyi:** ${SURF_X.length} parça; ${SURF_X.map(trx).join(' ve ')}.` },
          { caption: `**Yeniden kanıtlanacak:** ${trx(RE_X[0])}. **Yeniden düzenleme**, satır sayısı ne olursa olsun, gözlemlenebilir davranışın korunması demektir.` },
        ],
      },
      {
        id: 'rewrite',
        label: 'Bütün rezervasyon yolunu tek seferde değiştir',
        short: 'Baştan yazma',
        states: [
          ask(P2b, 'Aynı özellikler, tümüyle yeni kod.'),
          reveal(P2b, `**Yeniden kanıtlanacak:** ${RE_R.length} vaat: R-01–R-05 kuralları ve 6. haftadan iki davranış.`),
          { caption: `**Değişiklik yüzeyi:** rezervasyon yolunun ${SURF_R.length} parçası da yeni.` },
          { caption: `**Yüzeyleri karşılaştırın:** ayırmada ${SURF_X.length}, baştan yazmada ${SURF_R.length} parça.` },
          { caption: `**Yeniden kanıtlanacakları karşılaştırın:** ayırmada ${RE_X.length}, baştan yazmada ${RE_R.length} madde.` },
          { caption: 'Baştan yazma doğru karar olabilir. Bunun için gerekçeler, bir geçiş stratejisi ve her vaat için kanıt gerekir.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const svg = window.VC.svg(1264, 300, { label: 'Rezervasyon yolunun bileşenleri ile süre ve aralık kuralları', uid: api.uid });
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
      h.ui = box(0, 105, 220, 80, 'Arayüz mesajları', 'node-ui');
      h.handler = box(280, 10, 440, 190, 'İşleyici', 'node-handler');
      h.policy = box(800, 10, 460, 190, 'Politika arayüzü', 'node-policy', 'is-dashed');
      h.storage = box(280, 230, 440, 64, 'Depolama uyarlayıcısı', 'node-storage');
      h.notify = box(800, 230, 460, 64, 'Bildirim devri', 'node-notification');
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
      h.pills = SSCD.rules_moved.map((r, i) => pill(trx(r), `rule-${i + 1}`));
      h.pillPos = [null, null];
      h.home = [[500, 95], [500, 150]];
      h.away = [[1030, 95], [1030, 150]];

      h.checks = CHECKS_KEPT.map((c, i) => {
        const stl = el('span', { style: 'display:inline-flex' }, '');
        const node = cue(api, card([el('div', { class: 'w12-strong w12-body', style: 'display:flex;align-items:center;white-space:nowrap' }, [stl, upper1(trx(c))])], ''), `check-${i + 1}`);
        node.set = (txt, kind) => {
          stl.replaceChildren(mark(kind));
          node.setAttribute('aria-label', `${upper1(trx(c))}: ${txt}`);
          node.classList.toggle('is-ok', kind === 'ok');
          node.classList.toggle('is-focus', kind === 'warn');
        };
        return node;
      });
      h.checkRow = el('div', { class: 'w12-grid w12-four', style: 'gap:12px' }, h.checks);

      const chips = (items, kind) => el('div', { class: 'w12-chips' }, items.map((t) => el('span', { class: `w12-chip w12-chip--${kind}` }, nb(trx(t)))));
      h.surfX = cue(api, rv(card([title('Değişiklik yüzeyi'), chips(SURF_X, 'warn')], 'is-focus')), 'surface-extraction');
      h.reX = cue(api, rv(card([title('Yeniden kanıtlanacak davranış'), chips(RE_X, 'violet')])), 'reestablish-extraction');
      h.panelX = el('div', { class: 'w12-grid w12-two', 'data-cond': 'extract-policy' }, [h.surfX, h.reX]);

      h.reR = cue(api, rv(card([title(`Yeniden kanıtlanacak davranış · ${RE_R.length} madde`), chips(RE_R, 'violet')])), 'reestablish-rewrite');
      h.cmpRows = [
        ['Değişiklik yüzeyi', `${SURF_X.length} parça`, `${SURF_R.length} parça`],
        ['Yeniden kanıtlanacak', `${RE_X.length} madde`, `${RE_R.length} madde`],
        ['Kararın dayanağı', 'her adımdan sonra yeniden çalıştırılan kontroller', SSCD.rewrite_decision_needs.map(trx).join('; ')],
      ].map((r, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, r[0]), el('td', {}, r[1]), el('td', {}, r[2])])), `compare-row-${i + 1}`));
      h.cmp = cue(api, rv(card([
        title('Ayırma ve baştan yazma yan yana'),
        el('table', { class: 'w12-table', 'aria-label': 'Ayırma ile baştan yazmanın karşılaştırması' }, [
          thead(['', 'Ayırma', 'Baştan yazma']),
          el('tbody', {}, h.cmpRows),
        ]),
      ])), 'comparison');
      h.panelR = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'rewrite' }, [h.reR, h.cmp]);
      h.st = cue(api, status('İki kural da İşleyici içinde'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [svg, h.checkRow, h.panelX, h.panelR, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setBox = (g, cls) => { g.setAttribute('class', `w12-box ${cls}`.trim()); };
      const place = (i, pos) => { glide(api, h.pills[i], h.pillPos[i], pos); h.pillPos[i] = pos; };
      if (v.conditionId === 'extract-policy') {
        h.policy.querySelector('text').textContent = 'Politika arayüzü';
        setBox(h.policy, st >= 1 ? 'is-dashed is-violet' : 'is-absent');
        setBox(h.handler, st >= 1 && st <= 4 ? 'is-warn' : '');
        setBox(h.ui, ''); setBox(h.storage, ''); setBox(h.notify, '');
        if (st >= 5) { setBox(h.policy, 'is-warn'); setBox(h.handler, 'is-warn'); }
        place(0, st >= 2 ? h.away[0] : h.home[0]);
        place(1, st >= 3 ? h.away[1] : h.home[1]);
        h.pills.forEach((p, i) => p.setAttribute('class', `w12-pill ${(i === 0 ? st >= 2 : st >= 3) ? 'is-ok' : ''}`));
        show(h.call, st >= 4);
        h.svg.style.display = '';
        h.checks.forEach((c) => (st === 0 ? c.set('bugün geçiyor', 'ok') : c.set(`${Math.min(st, 4)}. adımdan sonra geçiyor`, 'ok')));
        show(h.surfX, st >= 5); show(h.reX, st >= 6);
        const S = [
          ['Bugün dört davranış kontrolü geçiyor; henüz hiçbir şey taşınmadı', 'warn'],
          ['1. adım: arayüz var; aynı kontroller geçiyor', 'ok'],
          ['2. adım: süre kuralı taşındı; kontroller geçiyor', 'ok'],
          ['3. adım: aralık kuralı taşındı; kontroller geçiyor', 'ok'],
          ["4. adım: İşleyici, Politika'yı çağırıyor; kontroller geçiyor", 'ok'],
          ["Değişiklik yüzeyi: Politika modülü ve İşleyici'deki çağrı noktaları", 'warn'],
          ['Davranış aynı kontrollerle korundu: bu bir yeniden düzenleme', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pop(api, h.policy); h.checks.forEach((c, i) => pulse(api, c, i * 90)); }
        if (st === 2 || st === 3) { glow(api, h.pills[st - 2], GREEN); h.checks.forEach((c, i) => pulse(api, c, 300 + i * 60)); }
        if (st === 4) { glow(api, h.call, GREEN); h.checks.forEach((c, i) => pulse(api, c, 200 + i * 60)); }
        if (st === 5) pulse(api, h.surfX);
        if (st === 6) pulse(api, h.reX);
      } else {
        h.policy.querySelector('text').textContent = 'Politika (yeni kod)';
        setBox(h.policy, st >= 2 ? 'is-warn' : 'is-absent');
        [h.ui, h.handler, h.storage, h.notify].forEach((g) => setBox(g, st >= 2 ? 'is-warn' : ''));
        place(0, h.home[0]); place(1, h.home[1]);
        h.pills.forEach((p) => p.setAttribute('class', `w12-pill ${st >= 2 ? 'is-warn' : ''}`));
        show(h.call, false);
        h.checks.forEach((c) => (st === 0 ? c.set('eski yolda geçiyor', 'ok') : c.set('yeniden geçmeli', 'warn')));
        h.svg.style.display = st >= 3 ? 'none' : '';
        show(h.reR, st >= 1);
        show(h.cmp, st >= 3); h.cmp.hidden = st < 3;
        h.cmpRows.forEach((r, i) => show(r, st >= i + 3));
        const S = [
          ['Amaçlanan özellikler aynı; yolun tamamı yeni kod olacak', 'warn'],
          ['Eski yolun her vaadi yeniden kanıtlanmalı', 'warn'],
          ['Değişiklik yüzeyi: beş parçanın hepsi yeni', 'bad'],
          ['Yüzeyler: 2 parçaya karşı 5 parça', 'violet'],
          ['Yeniden kanıtlanacak: 1 maddeye karşı 7 madde', 'violet'],
          ['Baştan yazma kararı gerekçe, geçiş ve kanıt ister', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) h.reR.querySelectorAll('.w12-chip').forEach((c, i) => pop(api, c, i * 70));
        if (st === 2) [h.ui, h.handler, h.policy, h.storage, h.notify].forEach((g, i) => pop(api, g, i * 80));
        if (st >= 3) pulse(api, h.cmpRows[st - 3]);
      }
    },
    print: [
      { title: 'Değişmeyen davranış kontrolleri altında ayırma', condition: 'extract-policy', state: 6,
        note: `Sorunun cevabı: ${answerText(P2a)}. Dört adımın (${STEPS.map(trx).join('; ')}) her birinde aynı kontroller yeniden çalışır: ${CHECKS_KEPT.map(trx).join(', ')}. Değişiklik yüzeyi: ${SURF_X.map(trx).join(' ve ')}. Yeniden kanıtlanacak: ${trx(RE_X[0])}.` },
      { title: 'Baştan yazma: yeniden kanıtlanacaklar daha fazla', condition: 'rewrite', state: 5, principle: true,
        note: `Cevap: ${answerText(P2b)}. Değişiklik yüzeyi: ${SURF_R.map(trx).join(', ')}. Yeniden kanıtlanacak: ${RE_R.map(trx).join(', ').replace(/R-/g, 'R\u2011')}. Baştan yazma, kararı şunları belirtiyorsa haklı olabilir: ${SSCD.rewrite_decision_needs.map(trx).join(', ')}.` },
    ],
  };

  // ================================================================== Scene 3: expand-migrate-contract (Anchor)
  const MATRIX = EMC.compatibility_matrix;
  const RECORD_FORMS = ['old', 'both', 'new only'];
  const cellOf = (reader, record) => MATRIX.find((c) => c.reader === reader && c.record === record).result;
  // the Turkish condition keeps the two ", " separators, so it still splits into three conditions
  const COND3 = trx(EMC.contraction_condition).split(', ');
  const BK = EMCD.backup;
  const RESTORE = EMC.curriculum_refinement;
  const P3a = predict('Eski okuyucular çalışırken durationMinutes adını tek sürümde değiştirmek güvenli mi?', [
    'Evet: alanlar yeni, bilgi aynı',
    "Hayır: eski okuyuculara o alan gerek",
    'Evet, yayın hızlı biterse',
  ], 1);
  const P3b = predict('Eski bir okuyucu çalışırken durationMinutes yazmayı bırakıyorsunuz. Ne olur?', [
    'O okuyucu yeni kayıtları okuyamaz',
    'Hiçbir şey: yeni okuyucular yeter',
    'Saklanan kayıtlar bozulur',
  ], 0);
  const P3c = predict('Gecelik yedekleme görevi başarılı oldu. Artık daraltma geri alınabilir mi?', [
    'Evet: yedek varsa kurtarma da var',
    'Evet, yedek bugünden kalmaysa',
    'Henüz değil: geri yüklemeyi test edin',
  ], 2);

  const emcScene = {
    id: 'expand-migrate-contract',
    role: 'anchor',
    heading: 'Eski okuyucular çalışırken saklanan bir alanın adı değiştirilebilir mi?',
    lead: 'durationMinutes yerini start ve end alanlarına bırakırken tek bir rezervasyon kaydını, B-001 kaydını izleyin.',
    principle: 'Uyumluluk, gerçekten bir arada bulunan durumların hepsinde bilinçli olarak korunduğunda evrim daha güvenlidir.',
    principleShort: 'Eskisi tümüyle kalkana kadar eski ile yeniyi birlikte çalışır tutun.',
    conditions: [
      {
        id: 'deliberate',
        baseline: true,
        label: 'Genişlet, taşı, kontrollerden sonra daralt',
        short: 'Adım adım',
        states: [
          ask(P3a, 'Eski ve yeni okuyucular yan yana çalışıyor.'),
          reveal(P3a, '**Salt yeni biçimli kayıt:** yeni okuyucu okur; eskisi aradığı alanı bulamaz.'),
          { caption: `**Genişlet:** yazan taraflar ${trx(EMC.stages[0].writers)}. Her yeni kayıtta iki biçim de var ve iki okuyucu da onu okur.` },
          { caption: '**Eski bir kayıt:** iki okuyucu da okur; yeni okuyucu end değerini türetir.' },
          { caption: '**Taşı:** mevcut kayıtlarda end geriye dönük doldurulur (backfill); artık saklanan kayıtlarda da iki biçim var.' },
          { caption: `**Okuyucular aynı sonucu veriyor:** ${trx(EMCD.reader_agreement.old_reader)}; ${trx(EMCD.reader_agreement.new_reader)}.` },
          { caption: `**Daraltmadan önce:** ${trx(EMC.contraction_condition)}.` },
          { caption: `**Daralt:** ${trx(EMC.stages[2].action)}. Eski okuyucunun satırı devreden çıkar.` },
          { caption: '**Geri alma zorlaşır:** daraltmadan sonra eski okuyucu, salt yeni biçimli kayıtları okuyamaz.', principle: true },
        ],
      },
      {
        id: 'contract-early',
        label: 'Eski yazma durur; bir eski okuyucu çalışıyor',
        short: 'Hemen daralt',
        states: [
          ask(P3b, `${trx(EMCD.remaining_old_reader)} hâlâ eski biçimi okuyor.`),
          reveal(P3b, `**${trx(EMCD.remaining_old_reader)} okuyamaz:** salt yeni biçimli kayıtta durationMinutes yok.`),
          { caption: `**Geri alma bunu onarmaz:** ${lower1(trx(EMCD.rollback.early))}.` },
          { caption: `**Doğrulanmış yol bekler:** ${lower1(trx(EMCD.remaining_old_reader))} çalıştığı sürece “${COND3[0]}” koşulu karşılanmaz.` },
        ],
      },
      {
        id: 'backup-check',
        label: 'Geri dönüşsüz adımdan önce yedek var',
        short: 'Yedek',
        states: [
          ask(P3c, `Sırada daraltma var; saati ${BK.destructive_step}.`),
          reveal(P3c, `**${upper1(trx(RESTORE.restore_evidence[0]))}:** bunu yedekleme görevi değil, deneme amaçlı bir geri yükleme gösterir.`),
          { caption: `**${upper1(trx(RESTORE.restore_evidence[1]))}:** geri yüklenen kopyanın okuyucuları her rezervasyonda aynı sonucu verir.` },
          { caption: `**${upper1(trx(RESTORE.restore_evidence[2]))}:** ${lower1(trx(BK.later_writes))} yedekte yok.` },
          { caption: `**${upper1(trx(RESTORE.restore_evidence[3]))}:** geri yükleme sırasında hizmet bir süre kullanılamaz.` },
          { caption: `**${upper1(trx(RESTORE.requirements[0]))} ve ${trx(RESTORE.requirements[1])}** birer gereksinimdir; bunları Campus Rooms hizmetine güvenenler belirler. Burada hedef verilmiyor.` },
          { caption: `**${trx(RESTORE.external_effect_limit)}:** Bo'ya gönderilen e-posta (${BK.notification.match(/\d\d:\d\d/)[0]}) teslim edilmiş kalır. Bunu daraltmadan önce söyleyin.` },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // ---- stages (left)
      h.stageCards = EMC.stages.map((sg, i) => {
        const act = sg.action ? trx(sg.action) : `yazan taraflar ${trx(sg.writers)}; okuyucular ${trx(sg.readers)}`;
        return cue(api, el('div', { class: 'w12-stagecard' }, [
          el('span', { class: 'st-name' }, `${i + 1} · ${upper1(trx(sg.stage))}`),
          el('span', { class: 'st-act' }, nb(upper1(act))),
        ]), `stage-${sg.stage}`);
      });
      h.rollRows = ['contract'].map((k) => cue(api, rv(el('li', {}, [
        el('span', { class: 'w12-strong', style: 'min-width:120px' }, `${upper1(trx(k))}:`),
        el('span', {}, nb(trx(EMCD.rollback[k]))),
      ])), `rollback-${k}`));
      h.roll = cue(api, rv(card([title('Daraltmadan sonra geri alma'), el('ul', { class: 'w12-list' }, h.rollRows)])), 'rollback');
      h.rollEarly = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(trx(EMCD.rollback.early)))), 'rollback-early');
      const left = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [...h.stageCards, h.roll, h.rollEarly]);

      // ---- records (right)
      const recRow = (label, lines, name) => cue(api, rv(el('div', { style: 'display:grid;grid-template-columns:120px minmax(0,1fr);gap:10px;align-items:start;padding:4px 0' }, [
        el('span', { class: 'w12-strong' }, label),
        el('span', { class: 'w12-mono w12-body', style: 'white-space:pre' }, lines.join('\n')),
      ])), name);
      const both = EMCD.both_representation;
      h.recOld = recRow('Eski', [recText(EMC.old_representation)], 'record-old');
      h.recBoth = recRow('İkisi', [`durationMinutes: ${both.durationMinutes},`, recText({ start: both.start, end: both.end })], 'record-both');
      h.recNew = recRow('Salt yeni', [recText(EMC.new_representation)], 'record-new');
      h.agree = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, [mark('ok'), ...nb(`Okuyucular aynı sonucu veriyor: ${trx(EMCD.reader_agreement.old_reader)} · ${trx(EMCD.reader_agreement.new_reader)}`)])), 'readers-agree');
      h.recCard = cue(api, card([title('B-001 kaydının biçimleri'), h.recOld, h.recBoth, h.recNew, h.agree]), 'records');

      // ---- matrix
      h.cells = {};
      const rowsM = ['old', 'new'].map((reader) => {
        const tr = el('tr', {}, [el('th', { scope: 'row' }, `${upper1(trx(reader))} okuyucu`),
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
        title('Kim hangi kaydı okuyabilir?'),
        el('table', { class: 'w12-table w12-matrix', 'aria-label': 'Eski ve yeni okuyucuların eski, iki biçimli ve salt yeni kayıtlarla uyumluluğu' }, [
          thead(['Okuyucu \u2193 · kayıt \u2192', 'Eski', 'İkisi', 'Salt yeni']),
          el('tbody', {}, rowsM),
        ]),
      ]), 'matrix');

      // ---- contraction condition
      h.condItems = COND3.map((c, i) => cue(api, el('li', {}, [el('span', { class: 'w12-mark is-open', 'aria-hidden': 'true' }, '?'), el('span', {}, nb(upper1(c)))]), `condition-${i + 1}`));
      h.condCard = cue(api, rv(card([title('Daraltmadan önce'), el('ul', { class: 'w12-list' }, h.condItems)])), 'contraction-conditions');
      const right = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [h.recCard, h.matrix, h.condCard]);
      h.mainPanel = el('div', { class: 'w12-grid', 'data-cond': 'deliberate,contract-early', style: 'grid-template-columns:520px minmax(0,1fr);gap:14px;align-items:start' }, [left, right]);

      // ---- backup panel
      const svg = window.VC.svg(1264, 176, { label: 'Tek bir zaman çizelgesinde yedek, sonraki yazmalar, teslim edilen bir e-posta ve geri dönüşsüz adım', uid: api.uid });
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
      h.mBackup = marker(BK.recovery_point, `${BK.recovery_point} yedek · kurtarma noktası`, 70, 'ok', 'recovery-point');
      h.mStep = marker(BK.destructive_step, `${BK.destructive_step} daraltma`, 70, 'bad', 'destructive-step');
      h.mEmail = marker(BK.notification.match(/\d\d:\d\d/)[0], `${BK.notification.match(/\d\d:\d\d/)[0]} Bo'ya e-posta gitti`, 24, 'warn', 'email-sent');
      h.mEmail.classList.add('rv');
      const x0 = tx(BK.recovery_point), x1 = tx(BK.destructive_step);
      h.bracket = cue(api, s('g', { class: 'rv' }, [
        s('path', { d: `M${x0},126 L${x0},136 L${x1},136 L${x1},126`, fill: 'none', stroke: 'var(--warn)', 'stroke-width': 3 }),
        text((x0 + x1) / 2, 166, `Sonraki yazmalar: ${lower1(trx(BK.later_writes))}`, { class: 'sub', 'text-anchor': 'middle' }),
      ]), 'later-writes');
      svg.appendChild(h.bracket);
      h.job = cue(api, el('div', { class: 'w12-rule' }, [mark('ok'), el('span', {}, nb(`${trx(BK.job_status)} · ${trx(BK.destructive_step_label)} (${BK.destructive_step})`))]), 'backup-job');
      h.evid = RESTORE.restore_evidence.map((e, i) => cue(api, rv(el('div', { class: 'w12-check is-warn' }, [mark('warn'), el('span', {}, [el('b', {}, upper1(trx(e))), ` · ${['deneme geri yüklemesi şart', 'deneme geri yüklemesi şart', `${BK.recovery_point} sonrası eksik`, 'hizmet durur'][i]}`])])), `restore-evidence-${i + 1}`));
      h.evidCard = card([title('Geri yükleme kanıtı'), el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:8px' }, h.evid)]);
      h.reqCard = cue(api, rv(card([
        title('Uydurma hedef değil, gereksinim'),
        el('ul', { class: 'w12-list' }, RESTORE.requirements.map((r) => el('li', {}, [mark('open'), el('span', {}, upper1(trx(r)))]))),
        el('p', { class: 'w12-body w12-muted', style: 'margin-top:8px' }, trx(BK.requirements_status)),
      ])), 'requirements');
      h.emailNote = cue(api, rv(el('div', { class: 'w12-note w12-note--warn' }, nb(`Geri yükleme saklanan veriyi geriye sarar; teslim edilmiş e-postayı (${BK.notification.match(/\d\d:\d\d/)[0]}) geri almaz.`))), 'email-note');
      h.backupPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'backup-check', style: 'gap:10px' }, [
        h.job, svg,
        el('div', { class: 'w12-grid', style: 'grid-template-columns:740px minmax(0,1fr);gap:14px;align-items:start' }, [h.evidCard, h.reqCard]),
        h.emailNote,
      ]);
      h.st = cue(api, status('Eski ve yeni okuyucular yan yana çalışıyor'), 'outcome');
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
        td.textContent = on ? trx(res) : '?';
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
          ['Eski ve yeni okuyucular yan yana çalışıyor; her hücre hâlâ açık', 'warn'],
          ['Eski okuyucu, salt yeni biçimli kaydı okuyamaz', 'bad'],
          ['Genişlet: her yeni kayıtta iki biçim de var', 'ok'],
          ['Eski kayıtlar: yeni okuyucu end değerini türetir', 'ok'],
          ['Taşı: mevcut kayıtlara end eklenir', 'ok'],
          ['Örneklenen okuyucular aynı süreyi buluyor: 60 dakika', 'ok'],
          ['Üç daraltma koşulu da sağlanıyor', 'ok'],
          ['Daralt: durationMinutes ve eski okuyucu kalktı', 'violet'],
          ['Daraltmadan sonra eski okuyucuya geri dönmek artık işe yaramaz', 'bad'],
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
          [`${trx(EMCD.remaining_old_reader)} hâlâ çalışırken daraltma öneriliyor`, 'warn'],
          [`Eski okuyucu (${lower1(trx(EMCD.remaining_old_reader))}) salt yeni biçimli kaydı okuyamaz`, 'bad'],
          ['Yazan tarafı geri almak, salt yeni biçimli kayıtları olduğu gibi bırakır', 'bad'],
          ['İlk daraltma koşulu karşılanmadı: bir eski okuyucu çalışıyor', 'bad'],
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
          [`Yedekleme görevi başarılı; sırada daraltma var (${BK.destructive_step})`, 'warn'],
          ['Kullanılabilir veri: deneme geri yüklemesine kadar kanıtlanmış değil', 'warn'],
          ['Tutarlılık: deneme geri yüklemesine kadar kanıtlanmış değil', 'warn'],
          [`${BK.recovery_point} sonrasındaki yazmalar yedekte yok`, 'bad'],
          ['Geri yükleme hizmeti bir süre kesintiye uğratır', 'warn'],
          ['Kabul edilebilir kayıp ve geri yükleme süresi gereksinimlerden gelir', 'violet'],
          ['Teslim edilmiş bir e-posta geri yüklemeyle geri alınamaz', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st >= 1 && st <= 4) pulse(api, h.evid[st - 1]);
        if (st === 3) glow(api, h.bracket, AMBER);
        if (st === 5) pulse(api, h.reqCard);
        if (st === 6) { pop(api, h.mEmail); pulse(api, h.emailNote, 120); }
      }
    },
    print: [
      { title: 'Okuyucu-kayıt matrisiyle genişlet, taşı, daralt', condition: 'deliberate', state: 8, principle: true,
        note: `Sorunun cevabı: ${answerText(P3a)}. Genişlet: yazan taraflar ${trx(EMC.stages[0].writers)}, okuyucular ${trx(EMC.stages[0].readers)}. Taşı: ${trx(EMC.stages[1].action)}. Yalnızca şu koşullarla daralt: ${trx(EMC.contraction_condition)}. Genişletmeden sonra geri alma: ${lower1(trx(EMCD.rollback.expand))}; taşımadan sonra: ${lower1(trx(EMCD.rollback.migrate))}; daraltmadan sonra: ${lower1(trx(EMCD.rollback.contract))}.` },
      { title: 'Bir eski okuyucu çalışırken daraltmak', condition: 'contract-early', state: 3,
        note: `Cevap: ${answerText(P3b)}. ${trx(EMCD.remaining_old_reader)} durationMinutes okur ve salt yeni biçimli kayıtları okuyamaz. ${trx(EMCD.rollback.early)}.` },
      { title: 'Geri dönüşsüz adımdan önce bir yedek', condition: 'backup-check', state: 6,
        note: `Cevap: ${answerText(P3c)}. Geri yükleme kanıtı: ${RESTORE.restore_evidence.map(trx).join('; ')}. ${upper1(trx(RESTORE.requirements[0]))} ve ${trx(RESTORE.requirements[1])} birer gereksinimdir; bu örnekte hedef verilmiyor. ${trx(RESTORE.external_effect_limit)}.` },
    ],
  };

  // ================================================================== Scene 4: technical-debt-with-interest (Bridge)
  const CAND = DEBT.candidates;
  const COPIES = DEBT.copies.map((c) => {
    const sn = DEBT.snippets.find((x) => x.function === c.function && x.name !== 'handler copy before the correction' && x.name !== 'repaid: one Policy rule');
    return { where: trx(c.where), fn: c.function, expr: codeLines(sn.code)[1].replace(/^\s*return\s+/, '') };
  });
  const REC = DEBT.record;
  const FQ = DEBT.frequency_conditions;
  const P4a = predict('Hangisi faizi olan bir teknik borçtur?', [
    'Üç yere kopyalanmış kural',
    'Dağınık bulduğunuz her fonksiyon',
    'Açık duran her kusur',
  ], 0);
  const P4b = predict('R-02 artık sık değişecek. Bu, borcu şimdi ödeme gerekçesini değiştirir mi?', [
    'Hayır: kod aynı',
    'Evet: her değişiklikte faiz var',
    'Hayır: borç ancak nadirse önemlidir',
  ], 1);

  const debtScene = {
    id: 'technical-debt-with-interest',
    role: 'bridge',
    heading: 'Her dağınık fonksiyon teknik borç mudur?',
    lead: 'Borç etiketi için üç adayı ayırın, sonra her birinin ileride neye mal olacağını izleyin.',
    principle: 'Yararlı bir borç tartışması ertelenen maliyeti, onu tetikleyen koşulu ve harekete geçmeyi destekleyen kanıtı ortaya koyar.',
    principleShort: 'Kestirme çözümün ileride neye mal olacağını ve bunun ne zaman olacağını söyleyin.',
    conditions: [
      {
        id: 'rare-change',
        baseline: true,
        label: trx(FQ.rare.label),
        short: 'Seyrek değişim',
        states: [
          ask(P4a, 'Borç etiketi için üç aday.'),
          reveal(P4a, '**Kopyalanmış kural:** her R-02 değişikliği üç düzenleme ister.'),
          { caption: '**Dağınık biçimlendirici** için gelecekteki bir maliyet belirtilmemiş. Henüz bir borç kalemi değil.' },
          { caption: "**121 dakika kusuru** bir kusurdur: R-02'ye göre düzeltin." },
          { caption: `**1. kopya:** ${lowerTr(COPIES[0].where)}, R-02 kuralını duration_ok içinde kontrol ediyor.` },
          { caption: `**2. kopya:** ${lowerTr(COPIES[1].where)}, aynı kuralı worth_reminding içinde başka biçimde yazıyor.` },
          { caption: `**3. kopya:** ${lowerTr(COPIES[2].where)}, kuralı üçüncü bir biçimde yazıyor. Her R-02 değişikliğinde üç düzenleme.` },
          { caption: `**Risk:** ${lower1(trx(REC.failure_risk))}` },
          { caption: '**Borç kaydı:** kestirme çözüm, faiz, tetikleyen, geri ödeme ve ne zaman yeniden ele alınacağı. Para tutarı yok.' },
          { caption: `**Seyrek değişim:** ${lower1(trx(FQ.rare.decision))}` },
        ],
      },
      {
        id: 'frequent-change',
        label: trx(FQ.frequent.label),
        short: 'Sık değişim',
        states: [
          ask(P4b, 'Aynı kayıt, yeni varsayım.'),
          reveal(P4b, '**Sık değişim**, üç düzenlemelik faizi her değişiklikte yeniden ödetir.'),
          { caption: `**Karar:** ${trx(FQ.frequent.decision)}` },
          { caption: 'Tahmin belirsiz kalır ve başka bir risk öne geçebilir.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.cands = CAND.map((c) => {
        const verdict = rv(el('p', { class: 'w12-body', style: 'margin-top:8px;font-weight:650' }, nb(trx(c.verdict))));
        const node = cue(api, card([el('p', { class: 'w12-big', style: 'font-size:24px' }, nb(trx(c.label))), verdict]), `candidate-${c.id}`);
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
        title('Tek kural, üç kopya'),
        el('table', { class: 'w12-table', 'aria-label': 'R-02 süre kuralının üç kopyası' }, [thead(['Yer', 'Fonksiyon', 'Döndürdüğü']), el('tbody', {}, h.copyRows)]),
      ])), 'copies');
      h.risk = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(trx(REC.failure_risk)))), 'risk');
      h.rec = cue(api, rv(card([
        title('Borç kaydı'),
        el('dl', { class: 'w12-kv' }, [
          el('dt', {}, 'Kestirme çözüm'), el('dd', {}, nb(trx(REC.shortcut))),
          el('dt', {}, 'Faiz'), el('dd', {}, nb(trx(REC.interest))),
          el('dt', {}, 'Tetikleyen'), el('dd', {}, nb(trx(REC.trigger))),
          el('dt', {}, 'Geri ödeme'), el('dd', {}, nb(trx(REC.repayment))),
          el('dt', {}, 'Varsayımlar'), el('dd', {}, nb(REC.assumptions.map(trx).map((x, i) => (i ? lower1(x) : x)).join('; '))),
          el('dt', {}, 'Yeniden ele alma'), el('dd', {}, nb(trx(REC.revisit_trigger))),
        ]),
      ], 'is-violet')), 'debt-record');
      h.rareDecision = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, nb(`Seyrek değişim: ${lower1(trx(FQ.rare.decision))}`))), 'decision-rare');
      h.rarePanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'rare-change' }, [h.candRow, h.copies, h.risk, h.rec, h.rareDecision]);

      const edits = (n) => el('div', { class: 'w12-chips' }, COPIES.map((c) => el('span', { class: `w12-chip w12-chip--${n}` }, `düzenle: ${lowerTr(c.where)}`)));
      h.recSmall = cue(api, card([title('Borç kaydı'), el('p', { class: 'w12-body' }, nb(`Kestirme çözüm: ${trx(REC.shortcut)}`)), el('p', { class: 'w12-body', style: 'margin-top:4px' }, nb(`Tetikleyen: ${trx(REC.trigger)}`))], 'is-violet'), 'debt-record-summary');
      h.freqCmp = cue(api, rv(el('div', { class: 'w12-grid w12-two' }, [
        card([title(trx(FQ.rare.label)), el('p', { class: 'w12-body', style: 'margin-bottom:8px' }, 'Her değişiklik: aynı üç düzenleme, arada bir.'), edits('muted')]),
        card([title(trx(FQ.frequent.label)), el('p', { class: 'w12-body', style: 'margin-bottom:8px' }, 'Her değişiklik: aynı üç düzenleme, tekrar tekrar.'), edits('warn'), el('p', { class: 'w12-body w12-warn', style: 'margin-top:8px' }, '… her değişiklikte')], 'is-focus'),
      ])), 'frequency-compare');
      h.freqDecision = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, nb(trx(FQ.frequent.decision)))), 'decision-frequent');
      h.uncertain = cue(api, rv(el('div', { class: 'w12-note w12-note--violet' }, trx(DEBT.uncertainty_note))), 'uncertainty');
      h.freqPanel = el('div', { class: 'w12-stack w12-stack--auto', 'data-cond': 'frequent-change' }, [h.recSmall, h.freqCmp, h.freqDecision, h.uncertain]);
      h.st = cue(api, status('Borç etiketi için üç aday'), 'outcome');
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
          ['Üç aday; hangisinin faizi olduğuna karar verin', 'warn'],
          ['Kopyalanmış kural: her R-02 değişikliğinde adı konmuş bir maliyet', 'violet'],
          ['Dağınık biçimlendirici: gelecekteki bir maliyet belirtilmemiş', 'warn'],
          ['121 dakika kusuru: borç değil, düzeltilecek bir hata', 'warn'],
          [`1. kopya: ${COPIES[0].where}`, 'violet'],
          [`2. kopya: ${COPIES[1].where}`, 'violet'],
          [`3. kopya: ${COPIES[2].where}; değişiklik başına üç düzenleme`, 'violet'],
          ['Risk: kopyalar zamanla birbirinden ayrılır', 'bad'],
          ['Kayıt; maliyeti, tetikleyeni ve geri ödemeyi belirtir', 'violet'],
          ['Seyrek değişim: kaydedin, bir sonraki R-02 değişikliğinde yeniden ele alın', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st >= 1 && st <= 3) { pulse(api, h.cands[[2, 0, 1][st - 1]].verdict); glow(api, h.cands[[2, 0, 1][st - 1]], st === 1 ? VIOLET : AMBER); }
        if (st >= 4 && st <= 6) { pulse(api, h.copyRows[st - 4]); glow(api, h.copyRows[st - 4], VIOLET); }
        if (st === 7) { pulse(api, h.risk); glow(api, h.risk, RED); }
        if (st === 8) h.rec.querySelectorAll('dd').forEach((d, i) => pulse(api, d, i * 70));
        if (st === 9) pulse(api, h.rareDecision);
      } else {
        show(h.freqCmp, st >= 1);
        h.recSmall.querySelector('p').replaceChildren(...nb(st >= 1 ? `Faiz: ${lower1(trx(REC.interest))}` : `Kestirme çözüm: ${trx(REC.shortcut)}`));
        show(h.freqDecision, st >= 2);
        show(h.uncertain, st >= 3);
        const S = [
          ["Borç kaydı aynı; artık R-02'nin sık değişmesi bekleniyor", 'warn'],
          ['Üç düzenlemelik faiz her değişiklikte yinelenir', 'bad'],
          ['Şimdi ödeyin: üç çağıran için tek bir Politika kuralı', 'ok'],
          ['Tahmin belirsiz; başka riskler öne geçebilir', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) h.freqCmp.querySelectorAll('.w12-chip--warn').forEach((c, i) => pop(api, c, i * 120));
        if (st === 2) pulse(api, h.freqDecision);
        if (st === 3) pulse(api, h.uncertain);
      }
    },
    print: [
      { title: 'Dağınık kod, bir kusur ve bir borç kalemi', condition: 'rare-change', state: 7,
        note: `Sorunun cevabı: ${answerText(P4a)}. ${CAND.map((c) => `${trx(c.label)} → ${lower1(trx(c.verdict))}.`).join(' ')}` },
      { title: 'Tetikleyeniyle birlikte borç kaydı', condition: 'rare-change', state: 9,
        note: `${trx(FQ.rare.label)}: ${lower1(trx(FQ.rare.decision))} Kayda parasal bir tutar eklenmez; kayıt maliyeti, tetikleyeni ve kanıtı belirtir.` },
      { title: 'Sık politika değişiklikleri', condition: 'frequent-change', state: 3, principle: true,
        note: `Cevap: ${answerText(P4b)}. ${trx(FQ.frequent.decision)} ${trx(DEBT.uncertainty_note)}` },
    ],
  };

  // ================================================================== Scene 5: prioritize-by-consequence (Anchor)
  const ITEMS = PRI.items.map((it) => it.item);
  const PROPS = [
    { key: 'complaints', label: 'Şikâyetler', get: (it) => PRID.complaints[it.item] },
    { key: 'impact', label: 'Kullanıcı etkisi', get: (it) => it.impact },
    { key: 'exposure', label: 'Maruz kalma', get: (it) => it.exposure },
    { key: 'frequency', label: 'Sıklık', get: (it) => it.frequency },
    { key: 'uncertainty', label: 'Belirsizlik', get: (it) => it.uncertainty },
    { key: 'reversibility', label: 'Geri alınabilirlik', get: (it) => PRID.reversibility[it.item] },
  ];
  const CHG = PRID.changed_values;
  const orderOf = (id) => (id === 'public' ? PRI.changed_conditions[0].order : id === 'unsupported' ? PRI.changed_conditions[1].order : PRI.baseline_order);
  const P5a = predict('En çok şikâyeti görüntüleme tutarsızlığı alıyor. İlk sıra onun mu?', [
    'Evet: en çok ses getiren önce gelir',
    'Evet: her kullanıcıya ulaşıyor',
    'Sonuçları karşılaştırmadan önce belli değil',
  ], 2);
  const P5b = predict('Yetkilendirme kusuruna artık herkese açık bir yoldan erişilebiliyor. Ne değişir?', [
    'Sıra aynı; hemen harekete geçilir',
    'Görüntüleme sorunu öne geçer',
    'Hiçbir şey: etki zaten yüksekti',
  ], 0);
  const P5c = predict('Kurgusal bağımlılığın desteği bitiyor. Güncelleme yolu hangi sıraya geçer?', [
    'Aşağıya: yalnızca bakımcıları etkiler',
    'İlk sıraya: artık düzeltme gelmeyecek',
    'Listeden çıkar: terk edilmiştir',
  ], 1);
  const shortName = (item) => upper1(trx(item));
  const boldHead = (r) => { const k = r.indexOf(': '); return `**${r.slice(0, k)}:** ${r.slice(k + 2)}`; };

  const priorityScene = {
    id: 'prioritize-by-consequence',
    role: 'anchor',
    heading: 'Hangi bakım ihtiyacı önce gelir ve neden?',
    lead: 'Dört bakım ihtiyacı ve her biri için altı özellik; tablo satır satır doluyor.',
    principle: 'Bakım önceliği sonuçlara ve kanıta göre belirlenmeli, varsayımlar ise gözden geçirilmeye açık kalmalıdır.',
    principleShort: 'Önce en çok ses getireni değil, en önemli olanı düzeltin.',
    conditions: [
      {
        id: 'baseline',
        baseline: true,
        label: 'Başlangıç: dâhilî yol; bağımlılık hâlâ destekleniyor',
        short: 'Başlangıç',
        states: [
          ask(P5a, 'İlk duyduğunuz şey şikâyetlerdir.'),
          reveal(P5a, `**Kullanıcı etkisi:** kusur için ${trx(PRI.items[0].impact)}, görüntüleme sorunu için ${trx(PRI.items[1].impact)}.`),
          { caption: `**Maruz kalma:** kusur için ${trx(PRI.items[0].exposure).replace(/^düşük: /, '')}, görüntüleme sorunu için ${trx(PRI.items[1].exposure)}.` },
          { caption: `**Sıklık:** görüntüleme sorunu ${trx(PRI.items[1].frequency)}, kusur ${trx(PRI.items[0].frequency)}.` },
          { caption: `**Belirsizlik:** yalnızca bağımlılık güncelleme yolu için ${trx(PRI.items[2].uncertainty)}.` },
          { caption: `**Geri alınabilirlik:** kusur için ${trx(PRID.reversibility[ITEMS[0]]).replace(/^zor: /, 'zor; ')}.` },
          { caption: boldHead(trx(PRID.baseline_rationale[0])) },
          { caption: boldHead(trx(PRID.baseline_rationale[1])) },
          { caption: boldHead(trx(PRID.baseline_rationale[2])) },
          { caption: boldHead(trx(PRID.baseline_rationale[3])) },
        ],
      },
      {
        id: 'public',
        label: 'Yetkilendirme kusuru herkese açık bir yolda',
        short: 'Herkese açık',
        states: [
          ask(P5b, 'Aynı dört ihtiyaç, değişen tek bir olgu.'),
          reveal(P5b, '**Sıra değişmez:** yetkilendirme kusuru birinci kalır, düzeltmesi ise hemen yapılacak iş olur.'),
          { caption: `**Gerekçe:** ${lower1(trx(PRID.condition_rationale.public))}` },
        ],
      },
      {
        id: 'unsupported',
        label: 'Bağımlılığın desteği bitiyor (kurgusal)',
        short: 'Destek yok',
        states: [
          ask(P5c, 'Aynı dört ihtiyaç, değişen tek bir olgu.'),
          reveal(P5c, '**Güncelleme yolu ilk sıraya geçer;** yetkilendirme kusuru ikinci sırada acil kalır.'),
          { caption: '**Gerekçe:** artık düzeltme gelmeyecek. Varsayımlar gözden geçirilmeye açık kalır.', principle: true },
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
      const rankRow = cue(api, el('tr', {}, [el('th', { scope: 'row' }, 'Sıra'), ...h.rankCells]), 'row-order');
      h.table = cue(api, card([
        el('table', { class: 'w12-table w12-port', 'aria-label': 'Sonuçlarına göre karşılaştırılan dört bakım ihtiyacı' }, [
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
      h.st = cue(api, status('Önce şikâyetler'), 'outcome');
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
          td.textContent = visible ? trx(val) : '';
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
      const reasons = id === 'baseline' ? PRID.baseline_rationale.map(trx) : null;
      const lis = order.map((item, k) => {
        const li = h.orderItems[item];
        li.firstChild.textContent = String(k + 1);
        let txt = '';
        if (id === 'baseline') txt = st >= 6 + k ? reasons[k] : shortName(item);
        else if (id === 'public') txt = st >= 2 && k === 0 ? `${shortName(item)}: ${lower1(trx(PRID.condition_rationale.public))}` : shortName(item);
        else txt = st >= 2 && k === 0 ? `${trx(PRID.condition_rationale.unsupported).split('. ')[0]}.` : shortName(item);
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
          ['En çok şikâyeti görüntüleme sorunu alıyor', 'warn'],
          ['Etki: yetkilendirme kusuru için yüksek, görüntüleme sorunu için düşük', 'violet'],
          ['Maruz kalma: kusur için dâhilî yol, görüntüleme için tüm kullanıcılar', 'violet'],
          ['Sıklık: görüntüleme sorunu sürekli, kusur nadir', 'violet'],
          ['Belirsizlik: yalnızca bağımlılık yolu için yüksek', 'violet'],
          ['Geri alınabilirlik: kusurun sonucunu geri almak zor', 'bad'],
          ['Birinci: yetkilendirme kusuru', 'ok'],
          ['İkinci: kırılgan bağımlılık güncelleme yolu', 'ok'],
          ['Üçüncü: görüntüleme tutarsızlığı', 'ok'],
          ['Dördüncü: seyrek çalışan yavaş rapor', 'ok'],
        ][st];
      } else if (id === 'public') {
        S = [['Kusur artık herkese açık bir yolda; sıra henüz belli değil', 'warn'], ['Sıra aynı; yetkilendirme düzeltmesi hemen yapılacak', 'bad'], ['Yolun herkese açılması sırayı değiştirmez, aciliyeti artırır', 'ok']][st];
      } else {
        S = [['Bağımlılığa artık düzeltme gelmiyor; sıra henüz belli değil', 'warn'], ['Bağımlılık yolu ilk sıraya geçer', 'bad'], ['Yeni sıra; varsayımlar açık', 'ok']][st];
      }
      h.st.set(S[0], S[1]);
    },
    print: [
      { title: 'Özellik özellik karşılaştırılan dört ihtiyaç', condition: 'baseline', state: 9,
        note: `Sorunun cevabı: ${answerText(P5a)}. Başlangıç sırası: ${PRI.baseline_order.map(trx).join(' → ')}. Sayısal bir puan kullanılmaz; her sıranın belirtilmiş bir gerekçesi vardır.` },
      { title: 'Yetkilendirme kusuru herkese açık bir yolda', condition: 'public', state: 2,
        note: `Cevap: ${answerText(P5b)}. ${upper1(trx(PRI.changed_conditions[0].label))}: ${lower1(trx(PRID.condition_rationale.public))}` },
      { title: 'Kurgusal bağımlılığın desteği bitiyor', condition: 'unsupported', state: 2, principle: true,
        note: `Cevap: ${answerText(P5c)}. Sıra: ${PRI.changed_conditions[1].order.map(trx).join(' → ')}. ${trx(PRID.condition_rationale.unsupported)} ${trx(PRID.scenario_note)}` },
    ],
  };

  // ================================================================== Scene 6: dependency-and-interface-retirement (Bridge)
  const CONS = RET.consumers;
  const P6a = predict('Kaldırma tarihi bir ay önce duyuruldu. Tüketen taraflar hazır mı?', [
    'Evet: hepsine haber verildi',
    'Bilinmiyor: kim hâlâ çağırıyor, bakın',
    'Evet, tarih geçtiği anda',
  ], 1);
  const P6b = predict('Taşıma doğrulandı, geri dönüş yolu denendi. Hâlâ neye karar verilmeli?', [
    'Hiçbir şeye: hepsini bugün silin',
    'Yeni bir duyuru tarihine',
    'Neyin, ne için saklanacağına',
  ], 2);
  const consumerOrder = [2, 0, 1, 3]; // door display, web app, export, monthly report

  const retireScene = {
    id: 'dependency-and-interface-retirement',
    role: 'bridge',
    heading: 'Eski rezervasyon arayüzü ne zaman kapatılabilir?',
    lead: 'Eski arayüzü, kaldırılacağının duyurulmasından gerçekten kaldırılabileceği güne kadar izleyin.',
    principle: 'Kullanımdan kaldırma, kalan bağımlılıklara dair kanıt ile veri ve kurtarma konusunda bilinçli kararlar gerektirir.',
    principleShort: 'Bir şeyi ancak artık kimse ona bağlı değilse kaldırın.',
    conditions: [
      {
        id: 'announced',
        baseline: true,
        label: 'Kaldırma tarihi bir ay önce duyuruldu',
        short: 'Duyuruldu',
        states: [
          ask(P6a, 'Kaldırma, her tüketen tarafa duyuruldu.'),
          reveal(P6a, `**Kullanım kanıtı:** ${lower1(trx(CONS[2].name))} ${trx(CONS[2].baseline)}.`),
          { caption: `**${trx(CONS[0].name)}:** ${trx(CONS[0].baseline)}.` },
          { caption: `**${trx(CONS[1].name)}:** ${trx(CONS[1].baseline)}.` },
          { caption: `**${trx(CONS[3].name)}:** ${trx(CONS[3].baseline)}.` },
          { caption: `**Gözlem penceresi:** ${lower1(trx(RET.observation_window.baseline))}.` },
          { caption: '**Hazır değil:** eski bir istemci duruyor ve pencere tamamlanmadı. Matrisi hatırlayın: eski okuyucu, salt yeni biçimli kaydı okuyamaz.' },
        ],
      },
      {
        id: 'verified',
        label: 'Taşıma doğrulandı; geri dönüş yolu denendi',
        short: 'Doğrulandı',
        states: [
          ask(P6b, 'Her hazır olma koşulu karşılandı.'),
          reveal(P6b, `**Bir amaç için saklayın:** ${lowerTr(trx(RET.retention[0].what))}. Amaç: ${trx(RET.retention[0].purpose)}.`),
          { caption: `**${trx(RET.retention[1].what)}:** saklama amacı, ${trx(RET.retention[1].purpose)}.` },
          { caption: '**Açık politika soruları** burada açıkça yazılı kalır; bu örnek hiçbirini yanıtlamaz.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.iface = cue(api, card([title('Eski arayüz'), el('p', { class: 'w12-big', style: 'font-size:24px' }, nb(trx(RET.old_interface)))], 'is-focus'), 'old-interface');
      h.comm = cue(api, card([title('Duyuru'), el('p', { class: 'w12-body' }, trx(RET.communication))]), 'communication');
      h.support = cue(api, card([title('Geçiş desteği'), el('p', { class: 'w12-body' }, nb(upper1(trx(RET.transition_support))))]), 'transition-support');
      h.ret = cue(api, rv(card([
        title('Saklananlar ve amaçları'),
        el('ul', { class: 'w12-list' }, RET.retention.map((r, i) => cue(api, rv(el('li', {}, [mark('ok'), el('span', {}, [el('b', {}, `${trx(r.what)}: `), trx(r.purpose)])])), `retention-${i + 1}`))),
      ], 'is-ok')), 'retention');
      h.retItems = Array.from(h.ret.querySelectorAll('li'));
      h.questions = cue(api, rv(card([
        title('Açık politika soruları'),
        el('ul', { class: 'w12-list' }, RET.open_policy_questions.map((q) => el('li', {}, [mark('open'), el('span', {}, trx(q))]))),
      ], 'is-violet')), 'policy-questions');
      h.left = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [h.iface, h.comm, h.support, h.ret, h.questions]);

      h.consRows = CONS.map((c, i) => {
        const td = el('td', {}, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, trx(c.name)), td]), `consumer-${i + 1}`);
        tr.val = td;
        return tr;
      });
      h.usage = cue(api, card([
        title('Kullanım kanıtı'),
        el('table', { class: 'w12-table', 'aria-label': 'Hangi tüketen taraflar eski arayüzü hâlâ okuyor' }, [thead(['Tüketen taraf', 'Ne okuyor?']), el('tbody', {}, h.consRows)]),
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
          t.replaceChildren(el('b', {}, `${trx(c.condition)}: `), ...nb(txt));
        };
        return node;
      });
      h.ready = cue(api, rv(card([title('Kaldırma koşulları'), el('div', { class: 'w12-grid w12-two', style: 'gap:8px' }, h.readyItems)])), 'removal-conditions');
      h.st = cue(api, status('Kaldırma duyuruldu'), 'outcome');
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
          h.consRows[ci].val.replaceChildren(...nb(on ? trx(CONS[ci].baseline) : '?'));
          h.consRows[ci].className = on && ci === 2 ? 'is-bad' : on && ci === 3 ? 'is-focus' : '';
          if (st === k + 1) pulse(api, h.consRows[ci]);
        });
        h.windowNote.replaceChildren(...nb(`Gözlem penceresi: ${lower1(trx(RET.observation_window.baseline))}`));
        h.windowNote.className = 'w12-note w12-note--warn rv rv--rise';
        show(h.windowNote, st >= 5);
        show(h.ready, st >= 6);
        h.readyItems.forEach((n, i) => n.set('bad', trx(RET.readiness_conditions[i].baseline).replace(/^karşılanmadı: /, '')));
        const S = [
          ['Kaldırma bir ay önce duyuruldu; tüketen taraflar hazır mı?', 'warn'],
          [`${trx(CONS[2].name)}: ${trx(CONS[2].baseline)}`, 'bad'],
          [`${trx(CONS[0].name)}: start ve end kullanıyor`, 'ok'],
          [`${trx(CONS[1].name)}: start ve end kullanıyor`, 'ok'],
          [`${trx(CONS[3].name)}: henüz görülmedi`, 'warn'],
          ['İki hafta gözlendi; ayda bir çalışan biri gözden kaçabilir', 'warn'],
          ['Hazır değil: dört kaldırma koşulu karşılanmadı', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 5) pulse(api, h.windowNote);
        if (st === 6) h.readyItems.forEach((n, i) => pulse(api, n, i * 90));
      } else {
        h.iface.hidden = st >= 1; h.comm.hidden = true; h.support.hidden = true;
        h.ret.hidden = st < 1; h.questions.hidden = st < 1;
        show(h.ret, st >= 1); h.retItems.forEach((li, i) => show(li, st >= i + 1));
        show(h.questions, st >= 3);
        CONS.forEach((c, i) => { h.consRows[i].val.replaceChildren(...nb(trx(c.verified))); h.consRows[i].className = 'is-ok'; });
        h.windowNote.replaceChildren(...nb(`Gözlem penceresi: ${lower1(trx(RET.observation_window.verified))}`));
        h.windowNote.className = 'w12-note w12-note--ok rv rv--rise is-shown';
        show(h.ready, true);
        h.readyItems.forEach((n, i) => n.set('ok', trx(RET.readiness_conditions[i].verified)));
        const S = [
          ['Her kaldırma koşulu karşılandı', 'ok'],
          [`${trx(RET.retention[0].what)} saklanıyor: ${trx(RET.retention[0].purpose)}`, 'ok'],
          ['Erişim günlükleri yalnızca geri dönüş süresi bitene kadar saklanıyor', 'ok'],
          ['Saklama süresi ve erişim, açık politika soruları olarak kalıyor', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1 || st === 2) pulse(api, h.retItems[st - 1]);
        if (st === 3) pulse(api, h.questions);
      }
    },
    print: [
      { title: 'Hazır olma koşulları ve hâlâ bilinmeyenler', condition: 'announced', state: 6,
        note: `Sorunun cevabı: ${answerText(P6a)}. ${CONS.map((c) => `${trx(c.name)}: ${trx(c.baseline)}`).join('; ')}. Gözlem penceresi: ${lower1(trx(RET.observation_window.baseline))}.` },
      { title: 'Doğrulanmış taşıma, denenmiş geri dönüş yolu ve saklanan veri', condition: 'verified', state: 3, principle: true,
        note: `Cevap: ${answerText(P6b)}. Saklananlar ve amaçları: ${RET.retention.map((r) => `${lowerTr(trx(r.what))} (${trx(r.purpose)})`).join('; ')}. Açık politika soruları: ${RET.open_policy_questions.map(trx).join(' ')}` },
    ],
  };

  // ================================================================== Scene 7: resource-per-useful-outcome (Bridge)
  const PER_BEFORE = RES.expected_reads_per_success_before;
  const PER_AFTER = RES.expected_reads_per_success_after;
  const SV = RESD.stale_variant;
  const P7a = predict(`${RES.successful_searches} aramada okuma sayısı ${fmtInt(RES.before_storage_reads)} yerine ${fmtInt(RES.after_storage_reads)} oldu. Bu bir iyileşme mi?`, [
    'Ancak aynı vaat korunuyorsa',
    'Evet: daha az okuma hep iyidir',
    'Ancak her okuma daha hızlıysa',
  ], 0);
  const P7b = predict('Güncellik sınırını aşan önbellek sonuçları okumaları daha da azaltıyor. Daha mı iyi?', [
    'Evet: sayı iyileşti',
    'Evet, önbellek hızlıysa',
    'Hayır: arama vaadini tutmuyor',
  ], 2);

  const resourceScene = {
    id: 'resource-per-useful-outcome',
    role: 'bridge',
    heading: 'Daha az okuyan bir arama her zaman daha mı iyidir?',
    lead: 'Aramadaki bir değişiklikten önce ve sonra, başarılı arama başına depolama okumalarını sayın.',
    principle: 'Yararlı sonuç başına kaynak kullanımını eşdeğer gereksinimler altında karşılaştırın ve vekil göstergeleri dürüstçe adlandırın.',
    principleShort: 'Kaynakları yararlı sonuç başına sayın ve neyi ölçtüğünüzü söyleyin.',
    conditions: [
      {
        id: 'same-promise',
        baseline: true,
        label: `${RES.successful_searches} aramada okuma ${fmtInt(RES.before_storage_reads)} yerine ${fmtInt(RES.after_storage_reads)}`,
        short: 'Daha az okuma',
        states: [
          ask(P7a, `Başarılı arama sayısı aynı: ${RES.successful_searches}.`),
          reveal(P7a, '**Önce aynı vaat:** uygunluk bilgisi, R-01 kontrolü ve güncellik ikisinde de korunmalı.'),
          { caption: `**Önce:** ${RES.successful_searches} başarılı arama için ${fmtInt(RES.before_storage_reads)} okuma; başarılı arama başına ${PER_BEFORE}.` },
          { caption: `**Sonra:** ${RES.successful_searches} başarılı arama için ${fmtInt(RES.after_storage_reads)} okuma; başarılı arama başına ${PER_AFTER}.` },
          { caption: `**${PER_BEFORE} → ${PER_AFTER}:** aynı koşullar altında ${fmtPct(RES.expected_reduction_fraction)} azalma.` },
          { caption: `**Nasıl:** ${lower1(trx(RESD.mechanism))}.` },
          { caption: '**Okuma sayısı bir vekil göstergedir, ölçülmüş emisyon değildir.** Burada SCI puanı hesaplanmıyor.', principle: true },
        ],
      },
      {
        id: 'stale-cache',
        label: trx(SV.label),
        short: 'Bayat önbellek',
        states: [
          ask(P7b, 'Aynı aramalar, daha eski önbellek yanıtları.'),
          reveal(P7b, '**Bayat sonuç:** B-001 onaylandıktan sonra bile arama, saat 10:00 için C101 odasını boş gösteriyor.'),
          { caption: `**Okumalar yine azaldı:** ${trx(SV.reads)}. Sayı daha iyi görünüyor.` },
          { caption: `**R-01 kontrolü hâlâ geçerli.** ${trx(SV.authoritative)}.` },
          { caption: 'Yanlış uygunluk gösteren daha ucuz bir arama, yararlı bir sonuç değildir.', principle: true },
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
      h.bBefore = barRow('Önce', 'bar-before');
      h.bAfter = barRow('Sonra', 'bar-after');
      h.bStale = barRow('Bayat', 'bar-stale');
      const trow = (cells, name) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, cells[0]), ...cells.slice(1).map((c) => el('td', { class: 'num' }, c))])), name);
      h.tBefore = trow(['Önce', fmtInt(RES.before_storage_reads), String(RES.successful_searches), String(PER_BEFORE)], 'table-before');
      h.tAfter = trow(['Sonra', fmtInt(RES.after_storage_reads), String(RES.successful_searches), String(PER_AFTER)], 'table-after');
      h.tStale = trow(['Bayat önbellek', 'sayılmadı', String(RES.successful_searches), "2'den az"], 'table-stale');
      h.reduction = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, [el('b', {}, `Başarılı arama başına ${fmtPct(RES.expected_reduction_fraction)} daha az okuma`), ` (${PER_BEFORE} \u2192 ${PER_AFTER}); koşullar aynı`])), 'reduction');
      h.barCard = cue(api, card([
        title('Başarılı arama başına depolama okuması'),
        el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:10px' }, [h.bBefore, h.bAfter, h.bStale]),
        el('table', { class: 'w12-table', style: 'margin-top:10px', 'aria-label': 'Depolama okumaları, başarılı aramalar ve başarılı arama başına okuma' }, [
          thead(['Sürüm', { label: 'Okuma', cls: 'num' }, { label: 'Arama', cls: 'num' }, { label: 'Arama başına', cls: 'num' }]),
          el('tbody', {}, [h.tBefore, h.tAfter, h.tStale]),
        ]),
      ]), 'bars');
      h.condRows = RESD.conditions_fixed.map((c, i) => {
        const marks = el('span', { class: 'w12-body', style: 'display:flex;gap:16px;margin-top:4px' }, '');
        marks.style.cssText = 'display:flex;gap:14px;margin:0 0 0 auto';
        const node = cue(api, el('div', { class: 'w12-check', style: 'flex-direction:column;gap:0' }, [el('div', { style: 'display:flex;align-items:baseline;gap:10px;width:100%' }, [el('b', {}, trx(c.name)), marks]), el('span', { class: 'w12-body' }, nb(trx(c.detail)))]), `condition-${i + 1}`);
        node.marks = marks;
        return node;
      });
      h.condCard = cue(api, card([title('Sabit tutulan koşullar'), el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:8px' }, h.condRows)]), 'fixed-conditions');
      h.proxy = cue(api, rv(el('div', { class: 'w12-note w12-note--violet' }, [el('b', {}, 'Kaynak vekil göstergesi. '), trx(RESD.proxy_label).replace(/^Başarılı arama başına okuma, bir kaynak vekil göstergesidir\. /, ''), ` Karbon iddiası için şunlar da gerekir: ${RESD.carbon_needs.items.map(trx).join(', ')} (${RESD.carbon_needs.source}).`])), 'proxy-label');
      h.mech = cue(api, rv(el('div', { class: 'w12-note' }, [el('b', {}, 'Nasıl azaldı: '), lower1(trx(RESD.mechanism)), '.'])), 'mechanism');
      h.staleNote = cue(api, rv(el('div', { class: 'w12-note w12-note--bad' }, nb(`${trx(SV.failure)}.`))), 'stale-result');
      h.authNote = cue(api, rv(el('div', { class: 'w12-note w12-note--ok' }, nb(`${trx(SV.authoritative)}.`))), 'authoritative-check');
      h.st = cue(api, status('Aynı başarılı aramalar'), 'outcome');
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
        setBar(h.bBefore, st >= 2 ? 1 : 0, st >= 2 ? `başarılı arama başına ${PER_BEFORE}` : '?', '', st === 2);
        setBar(h.bAfter, st >= 3 ? PER_AFTER / PER_BEFORE : 0, st >= 3 ? `başarılı arama başına ${PER_AFTER}` : '?', 'is-ok', st === 3);
        h.bStale.hidden = true; h.tStale.hidden = true;
        show(h.tBefore, st >= 2); show(h.tAfter, st >= 3);
        setMarks(st >= 1 ? [['Önce', 'ok'], ['Sonra', 'ok']] : [['Önce', 'open'], ['Sonra', 'open']]);
        show(h.reduction, st >= 4); h.reduction.hidden = false;
        show(h.mech, st >= 5); h.mech.hidden = false;
        show(h.proxy, st >= 6); h.proxy.hidden = false;
        h.staleNote.hidden = true; h.authNote.hidden = true;
        const S = [
          ['Aynı aramalar için daha az okuma', 'warn'],
          ['İki sürüm de aynı doğruluğu ve güncelliği koruyor', 'ok'],
          [`Önce: başarılı arama başına ${PER_BEFORE} okuma`, 'violet'],
          [`Sonra: başarılı arama başına ${PER_AFTER} okuma`, 'violet'],
          [`Başarılı arama başına ${fmtPct(RES.expected_reduction_fraction)} daha az okuma, aynı vaat`, 'ok'],
          ['Yinelenen okumalar azaldı, önbellek güncellik sözleşmesi içinde', 'ok'],
          ['Açıkça adlandırılmış bir vekil gösterge: emisyon rakamı değil', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) h.condRows.forEach((r, i) => pulse(api, r, i * 90));
        if (st === 2) pulse(api, h.tBefore);
        if (st === 3) pulse(api, h.tAfter);
        if (st === 4) { pulse(api, h.reduction); glow(api, h.reduction, GREEN); }
        if (st === 5) pulse(api, h.mech);
        if (st === 6) pulse(api, h.proxy);
      } else {
        setBar(h.bBefore, 1, `başarılı arama başına ${PER_BEFORE}`, '', false);
        setBar(h.bAfter, PER_AFTER / PER_BEFORE, `başarılı arama başına ${PER_AFTER}`, 'is-ok', false);
        h.bStale.hidden = false; h.tStale.hidden = false;
        setBar(h.bStale, st >= 2 ? 0.08 : 0, st >= 2 ? trx(SV.reads) : '?', 'is-bad', st === 2);
        show(h.tBefore, true); show(h.tAfter, true); show(h.tStale, st >= 2);
        // the stale variant breaks availability and freshness; the authoritative R-01 check still holds (shown at its own Step)
        setMarks((i) => [['Önce', 'ok'], ['Sonra', 'ok'], ['Bayat', i === 1 ? (st >= 3 ? 'ok' : 'open') : (st >= 1 ? 'bad' : 'open')]]);
        h.reduction.hidden = true; h.mech.hidden = true; h.proxy.hidden = true;
        h.staleNote.hidden = false; h.authNote.hidden = false;
        show(h.staleNote, st >= 1);
        show(h.authNote, st >= 3);
        const S = [
          ['Aynı aramalar, daha eski önbellek sonuçlarıyla yanıtlanıyor', 'warn'],
          ['Güncellik bozuldu: arama, dolu bir saati boş gösteriyor', 'bad'],
          ['Okuma sayısı yine düşüyor', 'warn'],
          ['R-01, çakışan rezervasyonu hâlâ reddediyor', 'ok'],
          ['Vaadi bozan daha küçük bir sayı iyileşme değildir', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pulse(api, h.staleNote); glow(api, h.condRows[2], RED); }
        if (st === 2) pulse(api, h.tStale);
        if (st === 3) pulse(api, h.authNote);
        if (st === 4) { pulse(api, h.bStale); glow(api, h.condRows[0], RED); }
      }
    },
    print: [
      { title: 'Sayılar, paydalar ve sabit koşullar', condition: 'same-promise', state: 6, principle: true,
        note: `Sorunun cevabı: ${answerText(P7a)}. ${fmtInt(RES.before_storage_reads)} okuma / ${RES.successful_searches} başarılı arama = ${PER_BEFORE}; ${fmtInt(RES.after_storage_reads)} / ${RES.successful_searches} = ${PER_AFTER}; aynı doğruluk ve güncellik koşullarında ${fmtPct(RES.expected_reduction_fraction)} azalma. ${trx(RESD.proxy_label)}` },
      { title: 'Bayat sonuçlarla daha az okuma', condition: 'stale-cache', state: 4,
        note: `Cevap: ${answerText(P7b)}. ${trx(SV.failure)}. ${trx(SV.authoritative)}. Güncellik sözleşmesi bozulduğu için bu aramalar yararlı sonuç sayılmaz.` },
    ],
  };

  // ================================================================== Scene 8: evolution-record (Bridge)
  const ROWS = EVO.rows;
  const AF = EVO.assistant_file;
  const P8a = predict('Yeni bir bakımcı işin ortasında katılıyor. Güvenle sürdürmesini ne sağlar?', [
    'İlk tasarım diyagramı',
    'Biteni, bekleyeni, bilinmeyeni yazan kayıt',
    'Yalnızca commit geçmişi',
  ], 1);
  const P8b = predict('Hangi belge artık bir sonraki bakımcıyı yanıltır?', [
    '“Taşıma tamamlandı” diyen diyagram',
    'Bugün güncellenen kayıt',
    'Hiçbiri: kod her şeyi söyler',
  ], 0);
  const STATUS_LABEL = { completed: 'Tamamlandı', pending: 'Bekliyor', uncertain: 'Belirsiz' };

  const recordScene = {
    id: 'evolution-record',
    role: 'bridge',
    heading: 'Değişikliği sürdürecek bakımcının neye ihtiyacı var?',
    lead: 'Taşımaya yarı yolda katılan yeni bir bakımcının ne bulduğunu izleyin.',
    principle: 'Bakım yapılabilirlik, bir değişikliği sorumlu biçimde sürdürmeye yetecek ortak bilgiyi korumayı da içerir.',
    principleShort: 'Değişikliğin nerede kaldığını yazın ki başkaları sürdürebilsin.',
    conditions: [
      {
        id: 'current-record',
        baseline: true,
        label: 'Taşımanın yarısı tamamlandı',
        short: 'Güncel kayıt',
        states: [
          ask(P8a, 'Bir bakımcı taşımanın ortasında katılıyor.'),
          reveal(P8a, '**Değişen gereksinim:** tamamlandı; yapıldı ve kontrol edildi.'),
          { caption: '**Genişletme sürümü:** tamamlandı. Yazan taraflar iki biçimi de yazıyor.' },
          { caption: '**Doğruluk kontrolü:** tamamlandı. Örneklenen okuyucular aynı sonucu veriyor.' },
          { caption: '**end alanını doldurma:** bekliyor. Bilinen bir iş, henüz yapılmadı.' },
          { caption: '**Kalan eski okuyucular:** belirsiz. Aylık rapor henüz görülmedi.' },
          { caption: '**Geri alma:** tamamlandı. Daraltmaya kadar güvenli, sonrasında değil.' },
          { caption: '**Daraltma:** bekliyor. Üç koşulunun sağlanmasını bekliyor.' },
          { caption: '**Üç durum sözcüğü** sayesinde bir sonraki bakımcı tahmin yürütmeden devam eder.' },
        ],
      },
      {
        id: 'changed-condition',
        label: 'Taşıma koşullarından biri değişiyor',
        short: 'Değişen koşul',
        states: [
          ask(P8b, 'Aylık raporun durationMinutes okuduğu ortaya çıkıyor.'),
          reveal(P8b, '**Eskimiş diyagram** hâlâ her okuyucunun geçtiğini ve sırada daraltma olduğunu iddia ediyor.'),
          { caption: '**Kayıt güncellendi:** artık bilinen iki eski okuyucu var, ikisi de bekliyor.' },
          { caption: '**Daraltma ertelenir:** önce iki eski okuyucu da geçmeli.' },
          { caption: `**${AF.name}** hâlâ taşımadan önceki durumu anlatıyor. Bir asistan buna göre davranırdı.` },
          { caption: 'Talimat dosyası kayıtla birlikte güncellenince insanlara ve asistanlara aynı bilgiyi verir.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.rows = ROWS.map((r, i) => {
        const val = el('td', {}, '');
        const stc = el('td', {}, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, trx(r.field)), val, stc]), `record-row-${i + 1}`);
        tr.val = val; tr.stc = stc;
        return tr;
      });
      h.table = cue(api, card([
        title('Evrim kaydı · durationMinutes yerine start ve end'),
        el('table', { class: 'w12-table w12-tight', 'aria-label': 'Veri geçişinin evrim kaydı' }, [
          el('colgroup', {}, [el('col', { style: 'width:250px' }), el('col', {}), el('col', { style: 'width:190px' })]),
          thead(['Kalem', 'Şu anki durum', 'Durum sözcüğü']),
          el('tbody', {}, h.rows),
        ]),
      ]), 'evolution-record');
      h.legend = cue(api, rv(card([
        title('Durum sözcükleri'),
        el('div', { class: 'w12-chips' }, Object.entries(EVO.status_meaning).map(([k, m]) => el('span', { class: `w12-st is-${k}`, style: 'margin-right:18px' }, `${STATUS_LABEL[k]}: ${trx(m)}`))),
      ])), 'status-words');
      h.diagram = cue(api, rv(card([
        title(trx(EVO.obsolete_diagram.title)),
        el('ul', { class: 'w12-list' }, EVO.obsolete_diagram.claims.map((c) => el('li', {}, [mark('bad'), el('span', {}, trx(c))]))),
        el('p', { class: 'w12-body w12-bad', style: 'margin-top:6px;font-weight:700' }, 'Eskimiş: kendinden emin, ama artık doğru değil'),
      ], 'is-bad')), 'obsolete-diagram');
      h.file = cue(api, rv(card([
        title(`Asistan talimatları · ${AF.name}`),
        el('div', { class: 'w12-file' }, [el('span', { class: 'old' }, nb(trx(AF.stale_line))), el('span', { class: 'new rv' }, nb(trx(AF.updated_line)))]),
      ], 'is-focus')), 'assistant-file');
      h.fileNew = h.file.querySelector('.new');
      h.bottom = el('div', { class: 'w12-grid w12-two', style: 'align-items:start' }, [h.diagram, h.file]);
      h.st = cue(api, status('Bir bakımcı taşımanın ortasında katılıyor'), 'outcome');
      stage.append(el('div', { class: 'w12-stack', style: 'gap:12px' }, [h.table, h.legend, h.bottom, el('div', { style: 'flex:1' }), h.st]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setRow = (tr, value, status, on) => {
        tr.val.replaceChildren(...nb(on ? trx(value) : ''));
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
          ['Bir bakımcı taşımanın ortasında katılıyor', 'warn'],
          ...ROWS.map((r) => [`${trx(r.field)}: ${lowerTr(STATUS_LABEL[r.baseline])}`, r.baseline === 'completed' ? 'ok' : r.baseline === 'pending' ? 'warn' : 'violet']),
          ['Tamamlanan, bekleyen ve belirsiz olanların hepsi yazılı', 'ok'],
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
          ['Taşıma koşullarından biri değişiyor', 'warn'],
          ['Plan diyagramı taşımanın bittiğini iddia ediyor', 'bad'],
          ['Kayıt: bilinen iki eski okuyucu var, ikisi de bekliyor', 'warn'],
          ['Kayıt: daraltma iki okuyucuyu da bekliyor', 'warn'],
          [`${AF.name} hâlâ taşımadan önceki durumu anlatıyor`, 'bad'],
          ['Talimat dosyası artık kayıtla uyumlu', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        if (st === 1) { pulse(api, h.diagram); glow(api, h.diagram, RED); }
        if (st === 4) pulse(api, h.file);
        if (st === 5) { pulse(api, h.fileNew); glow(api, h.file, GREEN); }
      }
    },
    print: [
      { title: 'Tamamlanan, bekleyen ve belirsiz koşullar', condition: 'current-record', state: 8,
        note: `Sorunun cevabı: ${answerText(P8a)}. ${ROWS.map((r) => `${trx(r.field)}: ${trx(r.value)} (${lowerTr(STATUS_LABEL[r.baseline])})`).join('; ')}.` },
      { title: 'Bir koşul değişiyor: diyagram, kayıt ve talimat dosyası', condition: 'changed-condition', state: 5, principle: true,
        note: `Cevap: ${answerText(P8b)}. ${trx(EVO.changed_condition)}. Kayıtta artık bekleyen iki eski okuyucu ve ertelenmiş bir daraltma var. ${AF.name} şöyle diyordu: “${trx(AF.stale_line)}” Artık şöyle diyor: “${trx(AF.updated_line)}”` },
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
    heading: 'İnsanların güvendiği bir sistemi değiştirmek için sekiz ilke',
    lead: 'Her ilke, kendi sahnesinde gösterilen mekanizmayı özetler. Gösterime dönmek için bir kart açın.',
    printRole: 'İlkeler',
    build(body, api) {
      const linkAttrs = (sc) => (api.record
        ? {
          class: 'w12-pcard', role: 'link', tabindex: '0', style: 'cursor:pointer',
          onclick: () => { location.hash = `#/${sc.id}`; },
          onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; },
        }
        : { class: 'w12-pcard', href: `#/${sc.id}` });
      body.append(el('div', { class: 'w12-pgrid' }, SCENES.map((sc, i) => cue(api, el('a', linkAttrs(sc), [
        el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `principle-${i + 1}`))));
    },
    print(body) {
      body.append(el('div', { class: 'principle-grid' }, SCENES.map((sc, i) => el('div', { class: 'principle-card' }, [
        el('span', { class: 'pc-num' }, String(i + 1)),
        el('span', { class: 'pc-text' }, sc.principle),
        el('span', { class: 'pc-short' }, `Kısaca: ${sc.principleShort}`),
        el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`),
      ]))));
    },
  };

  // ================================================================== Page 12: Checks (Section 8 with answers)
  const CHECKS = [
    { q: 'Gösterilen geçişte eski biçim ne zaman güvenle kaldırılabilir?', a: 'İlgili tüketen taraflar ve saklanan veri taşındıktan, uyumluluk kanıtı yeterli olduktan ve kurtarmaya etkileri anlaşıldıktan sonra.' },
    { q: 'Yanlış bir sınırı düzeltmek saf bir yeniden düzenleme midir?', a: 'Hayır. Kurala uymak için dışarıdan gözlemlenebilen davranışı bilerek değiştirir.' },
    { q: 'Bir borç kalemini eyleme dönüştürülebilir yapan nedir?', a: 'Belirli bir ertelenmiş maliyet ya da risk, ona yol açan koşullar, olası bir değişiklik ve önceliği için kanıt.' },
    { q: 'Verilen örnekte kaynak kullanımı ne kadar azalır?', a: `Başarılı arama başına okuma ${PER_BEFORE} yerine ${PER_AFTER} olur; aynı koşullar altında ${fmtPct(RES.expected_reduction_fraction)} azalma. Bu bir emisyon ölçümü değildir.` },
    { q: 'Başarılı bir yedekleme görevi, taşıma sonrası kurtarma konusunu neden çözmez?', a: 'Veri geri yüklenebilir ve tutarlı olmalı, sonraki yazmalar hesaba katılmalı ve geri yükleme kesintisi ilgili gereksinimi karşılamalıdır.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const checks = {
    kind: 'page',
    id: 'checks',
    heading: 'Altı kontrol: her cevabı açmadan önce karar verin',
    lead: 'Önce sahnelere dayanarak yanıtlayın. 6. soru aynı akıl yürütmeyi bir masaüstü uygulamasına uygular.',
    printRole: 'Kontroller ve cevapları',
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
    ['Mevcut davranışı belirleyen test (characterization test)', 'Bir değişiklikten önce, var olan kodun bugün ne yaptığını kaydeden test.'],
    ['Yeniden düzenleme (refactoring)', 'Dışarıdan gözlemlenebilen davranışı aynı tutan yapısal değişiklik.'],
    ['Hata düzeltmesi', 'Bir gereksinimi karşılamak için gözlemlenebilir bir sonucu bilerek değiştiren değişiklik.'],
    ['Değişiklik yüzeyi', 'Bir değişikliğin sistemde dokunduğu parçalar.'],
    ['Genişlet, taşı, daralt (expand, migrate, contract)', 'Yeni biçimi eskisinin yanına ekle, veriyi ve okuyucuları taşı, sonra eski biçimi kaldır.'],
    ['Uyumluluk matrisi', 'Hangi okuyucu sürümünün hangi kayıt biçimini okuyabildiği.'],
    ['Kurtarma noktası', 'Bir yedeğin temsil ettiği an; sonraki yazmalar yedekte yoktur.'],
    ['Teknik borç (technical debt)', 'Gelecekteki maliyeti, tetikleyeni ve geri ödeme yolu belirtilmiş bir kestirme çözüm.'],
    ['Kullanımdan kaldırma duyurusu (deprecation)', 'Bir arayüzün kaldırılacağının, kaldırılmadan önce duyurulan planı.'],
    ['Kaynak vekil göstergesi (proxy)', 'Depolama okumaları gibi sayılabilen, ama enerji ya da emisyon olmayan bir gösterge.'],
    ['Evrim kaydı', 'Bir geçişin tek kaydı: tamamlanan, bekleyen ve belirsiz koşullar.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK Guide V4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S23', 'Pramod Sadalage and Martin Fowler · Evolutionary Database Design', 'https://martinfowler.com/articles/evodb.html'],
    ['S24', 'Software Engineering at Google · What Is Software Engineering?', 'https://abseil.io/resources/swe-book/html/ch01.html'],
    ['S37', 'Green Software Foundation · Software Carbon Intensity (SCI) Specification', 'https://sci.greensoftware.foundation/'],
    ['S56', 'Google SRE · Data Integrity', 'https://sre.google/sre-book/data-integrity/'],
  ];
  const PRACTICE = '2026 yılından örnekler: Renovate ve Dependabot, bağımlılık güncellemelerini incelenebilir değişiklikler olarak önerir; Flyway ve Liquibase, veritabanı taşımalarını adım adım uygular; özellik bayrakları, geçiş sırasında eski ve yeni yolların açılıp kapatılabilmesini sağlar.';
  const CARRIED = [
    'Gereksinim: R-02 ve rezervasyonun start ve end biçimi.',
    'Kontroller: sınır tablosu, aralık örnekleri, uyumluluk matrisi.',
    'Değişikliğin gerekçesi: her adımın neden atıldığı, evrim kaydında.',
    'Bakım kısıtları: eski okuyucular, geri yükleme kanıtı, kullanımdan kaldırma koşulları.',
  ];
  const HANDOFF = 'Daha hızlı kod üretimi, bir değişikliği kabul etmek için gereken kanıtı değiştirir mi?';
  const sources = {
    kind: 'page',
    id: 'sources',
    heading: 'Geçiş kayıt altında. Kod daha hızlı gelirse ne değişir?',
    lead: '13. hafta gereksinimi, kontrolleri, gerekçeyi ve kısıtları yapay zekâ destekli mühendisliğe taşıyor.',
    printRole: 'Devir, araçlar, terimler ve kaynaklar',
    build(body, api) {
      const left = el('div', { class: 'w12-stack w12-stack--auto', style: 'gap:12px' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:26px;padding:14px 20px' }, [
          el('span', { class: 'muted', style: 'font-size:22px;display:block;margin-bottom:6px' }, '13. hafta bu soruyla başlıyor:'),
          HANDOFF,
        ]), 'handoff'),
        cue(api, card([title('13. haftaya taşınanlar'), el('ul', { class: 'w12-list' }, CARRIED.map((c) => el('li', {}, [mark('ok'), el('span', {}, nb(c))])))]), 'carried-forward'),
        cue(api, card([title('Uygulamada'), el('p', { class: 'w12-body' }, PRACTICE)]), 'in-practice'),
      ]);
      const right = cue(api, card([
        title('12. haftanın birincil kaynakları'),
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
          el('h3', {}, '13. hafta bu soruyla başlıyor'),
          el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF),
          el('h3', {}, '13. haftaya taşınanlar'),
          list(CARRIED),
          el('h3', {}, 'Uygulamada'),
          el('p', {}, PRACTICE),
          el('h3', {}, 'Birincil kaynaklar'),
          el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url]) => el('li', {}, [
            el('span', { class: 'key' }, key),
            el('span', {}, [name, ' ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)]),
          ]))),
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
    week: 12,
    file: FILE,
    shortTitle: 'Hafta 12',
    wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'Bakım, evrim ve sürdürülebilir değişim',
    question: WEEK_Q,
    coverLead: '12. ders için okuma notları. Mevcut davranışı değiştirmeden önce kaydedin, neyin kalacağına karar verin; ayırma ile baştan yazmayı, yeniden kanıtlanacaklara göre karşılaştırın; saklanan bir alanı uyumluluk matrisi ve geri yükleme kanıtıyla genişletin, taşıyın, daraltın; bir borcun faizini adlandırın; bakım ihtiyaçlarını sonuçlarına göre sıralayın; bir arayüzü kullanım kanıtıyla kaldırın; aynı vaat altında arama başına kaynağı karşılaştırın; güncel bir evrim kaydı tutun.',
    coverNote: 'Campus Rooms kurgusal bir örnektir. Kayıtları, tüketen tarafları, saatleri, okuma sayıları ve bakım ihtiyaçları benzetimle üretilmiş öğretim değerleridir; canlı bir hizmette yapılmış bir ölçüm değildir. Kod, Python benzeri sözde koddur.',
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
