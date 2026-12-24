/* =====================================================================
   Week 11 · Reliability, observability, and performance reasoning
   Central question: Which observation would help distinguish the possible
   causes of a failure?

   Shared controls, palette, modes and print live in site/shared/.
   Every number, identifier and scenario is read from CAMPUS_ROOMS_FIXTURES.

   Turkish edition (week-11.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads demo-fixtures.tr.js and
   fixtures/tr/week-11.js; comparisons, lookups and cue names keep using the
   English fixture values. Terms: notes/week-11.tr-terminology.md.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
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

  const FILE = 'week-11.tr.html';
  const WEEK_Q = 'Bir arızanın olası nedenlerini birbirinden ayırmaya hangi gözlem yardım eder?';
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
  const fmtInt = (n) => Number(n).toLocaleString('tr-TR');
  const dec = (x) => String(x).replace('.', ',');   // display only: Turkish writes the decimal comma
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  const fmtPct = (x) => {
    const p = x * 100;
    return `%${Math.abs(p - Math.round(p)) < 1e-9 ? Math.round(p) : dec(p.toFixed(1))}`;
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
    return isId(first) ? String(str) : String(str).charAt(0).toLocaleUpperCase('tr') + String(str).slice(1);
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
    heading: 'Ari, C101 için 2,4 saniye bekledi. Bu süre nerede geçti?',
    lead: `${OP.release} sürümü yayında. Ari ${OP.room} odasını rezerve ediyor ve özet göstergeler sağlıklı görünürken ${fmtInt(OP.wait_ms)} ms bekliyor.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      const br = cue(api, browser({
        who: `${ARI.name} (${OP.user})`,
        url: 'campus-rooms.example/book',
        body: [
          field('Oda', OP.room),
          field('Saat', trx(OP.slot)),
          field('Sürüm', OP.release),
          el('div', { class: 'w11-status w11-status--warn', role: 'status' }, [
            el('span', { class: 'w11-symbol', 'aria-hidden': 'true' }, '!'),
            el('span', {}, nb(`${fmtInt(OP.wait_ms)} ms sonra onaylandı · ${OP.request_id}`)),
          ]),
        ],
      }), 'ari-browser');
      const dashBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w11-action' }, 'Özete bak'), 'check-summary');
      const askBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w11-action', disabled: true }, 'Ne açık kalıyor?'), 'ask-open');

      const checks = OP.headline_checks.map((item, i) => cue(api, rv(el('div', { class: 'w11-check is-ok' }, [
        mark('ok'),
        el('span', {}, [el('b', {}, trx(item.label)), el('span', { class: 'w11-small', style: 'display:block' }, trx(item.note))]),
        el('span', { class: 'k' }, trx(item.value)),
      ])), `summary-${i + 1}`));
      const summaryNote = cue(api, rv(el('div', { class: 'w11-note w11-note--warn' }, nb(trx(OP.headline_answers)))), 'summary-note');

      const question = cue(api, card([
        title('Cevabı görmeden karar ver'),
        el('p', { class: 'w11-big' }, 'Ari 2,4 saniye bekledi; oysa durum kodu 200 OK ve ortalama 200 ms. Şimdi neyi incelersiniz?'),
      ]), 'opening-prompt');
      const opens = OP.open_questions.map((q, i) => cue(api, rv(el('div', { class: 'w11-open' }, [
        el('span', {}, nb(trx(q.question))),
        el('span', { class: 'w11-tag w11-tag--warn' }, `${SCENE_NO[q.scene]}. sahne`),
      ])), `open-question-${i + 1}`));

      body.append(el('div', { class: 'w11-grid', style: 'grid-template-columns:520px 560px 660px;gap:28px;align-items:start' }, [
        el('div', { class: 'w11-stack w11-stack--auto' }, [br, el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;margin-top:4px' }, [dashBtn, askBtn])]),
        el('div', { class: 'w11-stack w11-stack--auto', style: 'gap:10px' }, [title('Genel özet'), ...checks, summaryNote]),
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
        el('p', {}, `Ari (${OP.user}), ${OP.release} sürümünde ${OP.room} odasını rezerve ediyor (${trx(OP.slot)}). ${OP.request_id} isteği ${fmtInt(OP.wait_ms)} ms sonra onaylanıyor.`),
        el('h3', {}, 'Genel özetin gösterdikleri'),
        list(OP.headline_checks.map((c) => `${trx(c.label)}: ${trx(c.value)}. ${trx(c.note)}.`)),
        el('p', { style: 'margin:10px 0' }, trx(OP.headline_answers)),
        el('h3', {}, 'Üç tanı sorusu'),
        list(OP.open_questions.map((q) => `${trx(q.question)} (${SCENE_NO[q.scene]}. sahne)`)),
      );
    },
  };

  // ================================================================== Page 2: Outcomes
  const OUTCOMES = [
    'Belirli bir hizmet vaadi için kapsamdaki olayı, iyi olayı, göstergeyi ve hedefi tanımlamak.',
    'Bir gecikme dağılımını yalnızca ortalamasına dayanmadan yorumlamak.',
    'İlişkilendirilmiş gözlemlerle bir kesintinin olası nedenlerini birbirinden ayırmak.',
    'Yeniden denemelerin yükü nasıl artırabildiğini ve kurtarma denetimlerinin neden koşullara bağlı olması gerektiğini açıklamak.',
    'Etkiyi hemen azaltmayı, nedenleri sonradan öğrenmekten ayırmak.',
  ];
  const RECALL = [
    `Üretim ortamında çalışan ${OP.release} sürümü ve yayın kaydı.`,
    'Haftalık görünüm aramalarını da içeren gerçek üretim trafiği.',
    'Geri alma düşünülürken saklanan durumun getirdiği uyumluluk sınırları.',
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'A-101 sürümü çalışıyor. Bir arızayı nasıl açıklarsınız?',
    lead: 'Kullanıcının gördüğü belirtileri ayırt edici gözlemlere bağlayın, ardından ortak kapasiteyi koruyun.',
    printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', { style: 'font-size:21px;padding:10px 14px' }, [
        el('span', { class: 'n' }, String(i + 1)),
        el('span', {}, t),
      ]), `outcome-${i + 1}`));
      const promises = cue(api, card([
        title('İki ayrı vaat'),
        el('p', { class: 'w11-small', style: 'margin-bottom:8px' }, [
          el('b', { class: 'w11-mono w11-accent' }, 'Q-01  '),
          `Arama API'si: belirtilen test verisi ve ${Q01.concurrent_users} eş zamanlı kullanıcıyla p95 ≤ ${Q01.p95_ms_max} ms.`,
        ]),
        el('p', { class: 'w11-small', style: 'margin-bottom:8px' }, [
          el('b', { class: 'w11-mono w11-violet' }, 'Q-02  '),
          `Rezervasyon SLO'su: ${SLO.window_days} günde kapsamdaki isteklerin en az ${fmtPct(SLO.objective_good_fraction)}'u 2 sn içinde doğru sonuçlanır.`,
        ]),
        el('p', { class: 'w11-small' }, [
          el('b', { class: 'w11-mono w11-ok' }, 'R-01 & R-04  '),
          'Onaylanmış rezervasyonlar çakışmaz; bildirim gecikmesi hiçbir onayı geri almaz.',
        ]),
      ]), 'promises');
      const recall = cue(api, card([
        title('10. haftadan taşınanlar'),
        list(RECALL, { class: 'w11-small', style: 'display:flex;flex-direction:column;gap:6px' }),
      ]), 'recall');
      const qCard = cue(api, card([
        title('Bu dersin sorusu'),
        el('p', { class: 'w11-big' }, WEEK_Q),
      ]), 'central-question');
      const fictional = cue(api, el('div', { class: 'w11-note' },
        'Buradaki tüm sayılar, gecikme kümeleri, izler, günlükler ve kuyruk turları benzetimle üretilmiş öğretim verileridir.'), 'fictional');

      body.append(el('div', { class: 'w11-grid', style: 'grid-template-columns:640px 560px 560px;gap:24px;align-items:start' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w11-stack w11-stack--auto' }, [promises, recall]),
        el('div', { class: 'w11-stack w11-stack--auto', style: 'max-width:440px' }, [qCard, fictional]),
      ]));
    },
    print(body) {
      body.append(
        el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'),
        list(OUTCOMES),
        el('h3', {}, 'Söz konusu ayrı vaatler'),
        list([
          `Q-01: Belirtilen test verisi ve ${Q01.concurrent_users} eş zamanlı kullanıcıyla arama API'sinin p95 değeri en fazla ${Q01.p95_ms_max} ms.`,
          `Q-02: ${SLO.window_days} gün boyunca kapsamdaki rezervasyon isteklerinin en az ${fmtPct(SLO.objective_good_fraction)}'u 2 saniye içinde doğru bir sonuç alır.`,
          'R-01: Aynı oda için çakışan onaylanmış rezervasyon olamaz. R-04: Bildirim hatası, onaylanmış bir rezervasyonu geri almaz.',
        ]),
        el('h3', {}, '10. haftadan taşınanlar'),
        list(RECALL),
      );
    },
  };

  // ================================================================== Scene 1: define-good-service (Anchor)
  const EX_TIMES = DGS.example_timings_ms;
  const CLASS_ROWS = DGS.classification_examples.map((ex) => {
    const ms = EX_TIMES[ex.event];
    const outcome = !ex.eligible ? 'Kapsam dışı' : ex.good ? 'İyi olay' : `Kötü (${trx(ex.reason)})`;
    const kind = !ex.eligible ? 'skip' : ex.good ? 'ok' : 'bad';
    return {
      event: cap(trx(ex.event)),
      short: !ex.eligible ? 'Sağlık kontrolü' : ex.good ? 'Çakışma (400 ms)' : ex.reason === 'incorrect' ? 'Çakışan onay (200 ms)' : 'Geç (2,4 sn)',
      eligible: ex.eligible ? 'Evet' : 'Hayır',
      correct: !ex.eligible ? '—' : ex.reason === 'incorrect' ? 'Hayır (R-01)' : 'Evet',
      timing: ms >= 1000 ? `${dec((ms / 1000).toFixed(1))} sn` : `${ms} ms`,
      outcome,
      kind,
    };
  });

  const sloScene = {
    id: 'define-good-service',
    role: 'anchor',
    heading: 'Başarılı bir durum kodu, vaadin tamamı değildir',
    lead: 'Bir yüzdeyi okumadan önce hangi isteklerin sayılacağını ve neyin iyi sayıldığını tanımlayın.',
    principle: 'Bir güvenilirlik göstergesi ancak kullanıcıya verilen vaat, sayılan olaylar ve gözlem penceresi tanımlandıktan sonra anlam kazanır.',
    principleShort: 'Önce kapsamdaki olayları, iyi sonucu ve pencereyi tanımlayın.',
    conditions: [
      {
        id: 'classify-and-measure',
        baseline: true,
        label: 'Dört sonucu Q-02\'ye göre sınıflandır, sonra 1.000 isteği say',
        short: 'Sınıflandır ve ölç',
        states: [
          {
            caption: 'Dört istek geliyor. Q-02, 2 sn içinde doğru bir rezervasyon sonucu vaat ediyor.',
            prompt: {
              question: 'Zamanında verilen “oda uygun değil” yanıtı, yani çakışma reddi, bir hata mıdır?',
              options: [
                'Evet: her ret bir hatadır',
                'Hayır: zamanında ret Q-02\'yi karşılar',
                'Yalnızca HTTP 500 dönerse',
              ],
            },
          },
          { caption: '**Zamanında çakışma reddi (400 ms):** kapsamda, doğru ve 2 sn içinde. Q-02\'ye göre bu bir **iyi olaydır**.' },
          { caption: '**Çakışan rezervasyona hızlı onay (200 ms):** HTTP 200 çabuk geldi ama R-01 bozuldu. Hızlı ama yanlış: **kötü olay**.' },
          { caption: '**2,4 sn\'de doğru yanıt:** cevap doğru ama 2 saniyelik vaat aşıldı. Doğru ama geç: **kötü olay**.' },
          { caption: '**Sağlık kontrolü (15 ms):** paydaya girmez. Kapsamı sayılara bakmadan önce belirleyin.' },
          { caption: `${SLO.window_days} günde kapsamdaki ${fmtInt(SLO.eligible_requests)} isteğin **${fmtInt(SLO.good_correct_within_2s)} tanesi iyi (${fmtPct(SLO.expected_good_fraction)})**; **hedef ${fmtPct(SLO.objective_good_fraction)}**.` },
        ],
      },
      {
        id: 'error-budget',
        label: 'Aynı 1.000 istek: 20 kötü olay, 10 olaylık bütçe, tüketim hızı 2',
        short: 'Hata bütçesi',
        states: [
          {
            caption: `Aynı ${SLO.window_days} günlük kayıt: kapsamda ${fmtInt(SLO.eligible_requests)} istek, hedef ${fmtPct(SLO.objective_good_fraction)}.`,
            prompt: {
              question: 'Hedef %99 ve kapsamda 1.000 istek varsa kaç kötü olaya izin vardır?',
              options: [
                '20 kötü olay (%2)',
                '1 kötü olay (%0,1)',
                '10 kötü olay (%1)',
              ],
            },
          },
          { caption: `**Hata bütçesi:** izin verilen ${SLO.bad_event_allowance} kötü olay. **Gözlenen:** ${SLO.observed_bad_events} (${SLO.correct_but_slow} geç yanıt, ${SLO.timeouts} zaman aşımı, ${SLO.unexpected_server_failures} sunucu hatası).` },
          { caption: `**Tüketim hızı ${SLO.expected_burn_rate}:** yeni bir ${SLO.window_days} günlük bütçeyi **${dec(SLO.expected_days_to_exhaust_budget)} günde** bitirir. Bütçe, zararlı çakışma hatalarını asla mazur göstermez.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const ruleText = el('span', {}, nb('7 gün · Vaat: ≤ 2 sn içinde doğru rezervasyon sonucu'));
      const rule = cue(api, el('div', { class: 'w11-rule' }, [
        el('span', { class: 'w11-rule-id' }, 'Q-02'),
        ruleText,
      ]), 'q02-rule');

      // SVG classification flow strip (1264 x 136, 1:1 scale) with gliding request token pill
      const svg = window.VC.svg(1264, 136, { label: 'Dört istek; kapsam, doğruluk ve 2 saniyelik süre kontrollerinden geçiyor', uid: api.uid });
      svg.classList.add('w11-svg');
      svg.style.height = '136px';
      cue(api, svg, 'slo-flow');
      const gateSpecs = [
        { x: 10, w: 266, lbl: '1. Gelen istek', sub: 'Rezervasyon ya da kontrol' },
        { x: 332, w: 266, lbl: '2. Q-02 kapsamında mı?', sub: 'Sağlık kontrolü sayılmaz' },
        { x: 654, w: 266, lbl: '3. Doğru ve ≤ 2 sn mi?', sub: 'R-01 ve süre koşulu' },
        { x: 976, w: 278, lbl: '4. 7 günlük SLI sayımı', sub: 'İyi / Kötü / Kapsam dışı' },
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
      const tokText = text(0, 6, 'gelen istek', { 'text-anchor': 'middle' });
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
        title('Saymadan önce olayları sınıflandırma'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'İyi ve kötü olay sınıflandırma örnekleri' }, [
          thead(['İstek olayı', 'Kapsamda', 'Doğru', { label: 'Süre', cls: 'num' }, 'Sınıf']),
          el('tbody', {}, cRows),
        ]),
      ]), 'classification-table');

      const summaryStrip = cue(api, rv(el('div', { class: 'w11-grid w11-three' }, [
        el('div', { class: 'w11-kpi is-ok' }, [el('span', { class: 'lbl' }, 'İyi olaylar'), el('span', { class: 'val' }, `${fmtInt(SLO.good_correct_within_2s)} / ${fmtInt(SLO.eligible_requests)}`), el('span', { class: 'sub' }, '2 sn içinde doğru')]),
        el('div', { class: 'w11-kpi is-warn' }, [el('span', { class: 'lbl' }, 'Gözlenen gösterge (SLI)'), el('span', { class: 'val' }, fmtPct(SLO.expected_good_fraction)), el('span', { class: 'sub' }, `${SLO.observed_bad_events} kötü olay gözlendi`)]),
        el('div', { class: 'w11-kpi is-violet' }, [el('span', { class: 'lbl' }, 'Hedef (SLO)'), el('span', { class: 'val' }, fmtPct(SLO.objective_good_fraction)), el('span', { class: 'sub' }, `${SLO.window_days} günlük pencere`)]),
      ])), 'slo-summary');
      const basePanel = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'classify-and-measure', style: 'gap:10px' }, [svg, classCard, summaryStrip]);

      // Error budget panel (condition 2)
      const propBar = cue(api, el('div', { class: 'w11-bar', role: 'img', 'aria-label': 'Kapsamdaki 1.000 istekten 980 iyi olay, 10 geç yanıt, 5 zaman aşımı, 5 sunucu hatası' }, [
        el('div', { class: 'seg seg--ok', style: 'width:49%' }, `${fmtInt(SLO.good_correct_within_2s)} iyi (${fmtPct(SLO.expected_good_fraction)})`),
        el('div', { class: 'seg seg--warn', style: 'width:17%' }, `${SLO.correct_but_slow} geç`),
        el('div', { class: 'seg seg--bad', style: 'width:17%' }, `${SLO.timeouts} zaman aşımı`),
        el('div', { class: 'seg seg--bad', style: 'width:17%' }, `${SLO.unexpected_server_failures} sunucu hatası`),
      ]), 'proportion-bar');

      const bRows = [
        ['2 sn içinde doğru', fmtInt(SLO.good_correct_within_2s), fmtPct(SLO.expected_good_fraction), 'ok', 'Q-02 sağlandı'],
        ['Doğru ama geç (> 2 sn)', String(SLO.correct_but_slow), '%1,0', 'warn', '2 sn hedefi aşıldı'],
        ['Zaman aşımı', String(SLO.timeouts), '%0,5', 'bad', 'Zamanında sonuç yok'],
        ['Beklenmeyen sunucu hatası', String(SLO.unexpected_server_failures), '%0,5', 'bad', 'Hata yanıtı'],
      ].map(([name, cnt, pct, k, note], i) => cue(api, el('tr', { class: k === 'ok' ? 'is-ok' : k === 'bad' ? 'is-bad' : 'is-focus' }, [
        el('th', { scope: 'row' }, name),
        el('td', { class: 'num w11-mono' }, cnt),
        el('td', { class: 'num w11-mono' }, pct),
        el('td', {}, note),
      ]), `budget-row-${i + 1}`));
      const breakCard = cue(api, rv(card([
        title(`7 günlük döküm · kapsamdaki ${fmtInt(SLO.eligible_requests)} rezervasyon isteği`),
        propBar,
        el('div', { style: 'height:8px' }),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Yedi günlük rezervasyon isteği sonuçları' }, [
          thead(['Sonuç türü', { label: 'Sayı', cls: 'num' }, { label: 'Pay', cls: 'num' }, 'Durum']),
          el('tbody', {}, bRows),
        ]),
      ])), 'breakdown-card');

      const burnCards = cue(api, rv(el('div', { class: 'w11-grid w11-three' }, [
        el('div', { class: 'w11-kpi is-accent' }, [el('span', { class: 'lbl' }, 'Hata bütçesi'), el('span', { class: 'val' }, `${SLO.bad_event_allowance} olay`), el('span', { class: 'sub' }, '%99 SLO, %1 hataya izin verir')]),
        el('div', { class: 'w11-kpi is-bad' }, [el('span', { class: 'lbl' }, 'Tüketim hızı'), el('span', { class: 'val' }, `${SLO.expected_burn_rate}×`), el('span', { class: 'sub' }, `${SLO.observed_bad_events} gözlenen / ${SLO.bad_event_allowance} izinli`)]),
        el('div', { class: 'w11-kpi is-warn' }, [el('span', { class: 'lbl' }, 'Yeni pencerede tükenme'), el('span', { class: 'val' }, `${dec(SLO.expected_days_to_exhaust_budget)} gün`), el('span', { class: 'sub' }, 'Gözlenen pencere çoktan aştı')]),
      ])), 'burn-cards');

      const budPanel = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'error-budget', style: 'gap:10px' }, [breakCard, burnCards]);
      const st_ = cue(api, status('Saymadan önce kapsamı ve iyi olayı tanımlayın'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [rule, basePanel, budPanel, st_]));
      return { ruleText, flowBoxes, gateSpecs, token, tpos: null, propBar, cRows, summaryStrip, breakCard, burnCards, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      const fullRule = '7 gün · Kapsam: kimliği doğrulanmış geçerli istekler (çakışma dâhil, sağlık kontrolü hariç) · İyi: doğru ve ≤ 2 sn';
      const openRule = '7 gün · Vaat: ≤ 2 sn içinde doğru rezervasyon sonucu (kapsamı ve iyi olayı tanımlayın)';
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
          [0, 'gelen istek', ''],
          [3, 'çakışma reddi · 400 ms → iyi', 'is-ok'],
          [2, 'çakışan onay · 200 ms → kötü', 'is-dup'],
          [2, 'geç · 2,4 sn → kötü', 'is-dup'],
          [1, 'sağlık kontrolü → kapsam dışı', 'is-retry'],
          [3, '980 / 1.000 = %98', 'is-retry'],
        ][st];
        const tw = h.token.setPill(tokSpecs[1], tokSpecs[2]);
        const g = h.gateSpecs[tokSpecs[0]];
        const tx = Math.max(tw / 2 + 8, Math.min(1256 - tw / 2, g.x + g.w / 2));
        slide(api, h.token, h.tpos, [tx, 20]);
        h.tpos = [tx, 20];
        h.cRows.forEach((r, i) => show(r, st >= i + 1));
        show(h.summaryStrip, st >= 5);
        const S = [
          ['Dört istek geliyor: Q-02 her birini nasıl sınıflandırır, karar verin', 'warn'],
          ['Dürüst ve zamanında verilen çakışma reddi, Q-02\'ye göre iyi bir sonuçtur', 'ok'],
          ['Çakışan rezervasyona verilen hızlı ama yanlış onay kötü olaydır (R-01 bozulur)', 'bad'],
          ['2,4 sn\'de gelen doğru yanıt 2 sn vaadini aşar: kötü olay', 'bad'],
          ['Sağlık kontrolü kapsam dışıdır; neyin sayılacağı saymadan önce bellidir', 'violet'],
          [`7 günlük sonuç: ${fmtInt(SLO.good_correct_within_2s)} / ${fmtInt(SLO.eligible_requests)} = ${fmtPct(SLO.expected_good_fraction)} gözlendi, hedef ${fmtPct(SLO.objective_good_fraction)}`, 'warn'],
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
          ['Kapsamda 1.000 istek, hedef %99: hata bütçesini hesaplayın', 'warn'],
          ['İzin verilen 10 kötü olay (hata bütçesi); gözlenen 20 kötü olay', 'bad'],
          ['Tüketim hızı 2, yeni bir 7 günlük bütçeyi 3,5 günde bitirir; bu pencere bütçeyi çoktan aştı', 'bad'],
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
        title: 'Q-02\'ye göre olayların kapsamı ve sınıflandırılması',
        condition: 'classify-and-measure',
        state: 5,
        note: `Kapsam: ${trx(SLO.eligibility)} Zamanında verilen çakışma reddi iyidir; çakışan rezervasyona hızlı onay ve 2,4 sn'lik yanıt kötüdür; sağlık kontrolleri sayılmaz. ${SLO.window_days} günde ${fmtInt(SLO.eligible_requests)} istekten ${fmtInt(SLO.good_correct_within_2s)} tanesi iyi (${fmtPct(SLO.expected_good_fraction)}); hedef ${fmtPct(SLO.objective_good_fraction)}.`,
      },
      {
        title: '7 günlük kayıtta hata bütçesi ve tüketim hızı',
        condition: 'error-budget',
        state: 2,
        principle: true,
        note: `İzin verilen 10 kötü olaya (%1 hata bütçesi) karşı gözlenen 20 kötü olay (${SLO.correct_but_slow} geç yanıt, ${SLO.timeouts} zaman aşımı, ${SLO.unexpected_server_failures} sunucu hatası), ${SLO.expected_burn_rate} değerinde bir tüketim hızı verir. ${trx(SLO.interpretation_note)}`,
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
    heading: 'Ortalama, iyileştirmemiz gereken deneyimi gizleyebilir',
    lead: `${LAT_N} yanıt süresinden oluşan iki kümenin de ortalaması ${fmtInt(LAT_MEAN.A)} ms. Karşılaştırmadan önce dağılımlarını inceleyin.`,
    principle: 'Soru, kullanıcıdan kullanıcıya değişen bir deneyimle ilgiliyse dağılımı ve tanımlı bir yüzdelik yöntemini kullanın.',
    principleShort: 'Yalnızca ortalamaya değil, dağılıma ve kuyruk ucundaki yüzdeliğe bakın.',
    conditions: [
      {
        id: 'compare-average',
        baseline: true,
        label: 'A ve B veri kümelerini ortalamalarına göre karşılaştır',
        short: 'Ortalamaya göre',
        states: [
          {
            caption: 'Her veri kümesinde, milisaniye cinsinden yirmi yapay yanıt süresi.',
            prompt: {
              question: `İki kümenin de ortalaması ${fmtInt(LAT_MEAN.A)} ms. İkisi de aynı hızda mı yanıt veriyor?`,
              options: [
                'Hayır: ortalama, yavaş bir kuyruk ucunu gizleyebilir',
                'Evet: ortalama eşitse bekleme de eşittir',
                'Yalnızca 1.000\'den çok örnekte böyledir',
              ],
            },
          },
          { caption: `**A veri kümesi:** ${LAT_N} yanıtın hepsi ${fmtInt(LAT.A[0])} ms. Tek ve dar bir sütun; herkes aynı süre bekliyor.` },
          { caption: `**B veri kümesi:** ${LAT_B_FAST} yanıt 100 ms, ${LAT_B_SLOW} yanıt ${fmtInt(1100)} ms. İki kişi bir saniyeden uzun bekliyor.` },
          { caption: `**Aynı ortalama (${fmtInt(LAT_MEAN.A)} ms):** ortalama çizgisi iki grafikte de tam aynı yere düşüyor.` },
          { caption: `B veri kümesinde ${LAT_N} kişiden ikisi **${fmtInt(1100)} ms** bekledi; ${fmtInt(LAT_MEAN.A)} ms ortalamada bu görünmez. Şimdi en yavaş yanıtlara, yani kuyruk ucuna geçin.` },
        ],
      },
      {
        id: 'compare-tail',
        label: 'Aynı veriler, en yakın sıra yöntemiyle bulunan p95\'e göre',
        short: 'Kuyruk ucuna göre (p95)',
        states: [
          {
            caption: `Her kümede aynı ${LAT_N} değer. Şimdi kuyruk ucunu **en yakın sıra yöntemiyle p95** üzerinden karşılaştırın.`,
            prompt: {
              question: `Sıralı ${LAT_N} değerde, en yakın sıra yöntemine göre p95 kaçıncı değerdir?`,
              options: [
                '20. değer (en büyük)',
                '10. değer (medyan)',
                `${LAT_RANK}. değer: ceil(0.95 × ${LAT_N})`,
              ],
            },
          },
          { caption: `**A için p95: ${fmtInt(LAT_P95.A)} ms. B için p95: ${fmtInt(LAT_P95.B)} ms.** Ortalama aynı, kuyruk ucu beş kattan daha uzun.` },
          { caption: `Q-01: ${Q01.concurrent_users} kullanıcıda p95 ≤ ${Q01.p95_ms_max} ms. Bu ${LAT_N} yapay değer yöntemi gösterir; bir yük testi değildir.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const edges = Array.from({ length: 13 }, (_, i) => i * 100);
      h.chartA = histogram({ values: LAT.A, unit: trx(LAT.unit), binEdges: edges, title: 'A veri kümesi', width: 590, height: 295, color: '--accent', maxY: 22, stepSize: 200 });
      h.chartB = histogram({ values: LAT.B, unit: trx(LAT.unit), binEdges: edges, title: 'B veri kümesi', width: 590, height: 295, color: '--violet', maxY: 22, stepSize: 200 });

      // the shared table groups thousands with a comma; Turkish writes 1.100
      [h.chartA, h.chartB].forEach((c) => c.table.querySelectorAll('td, th').forEach((cell) => {
        if (/^\d{1,3}(,\d{3})+$/.test(cell.textContent)) cell.textContent = cell.textContent.replace(/,/g, '.');
      }));

      const chartBox = (hist, key) => {
        h[`stat${key}`] = el('span', {}, '');
        const c = el('div', { class: 'card w11-hist-card rv rv--scale' }, [
          hist.canvas,
          el('div', { class: 'w11-hist-stat' }, [
            el('span', { class: 'w11-accent' }, `ortalama ${fmtInt(LAT_MEAN[key])} ms`),
            h[`stat${key}`],
          ]),
        ]);
        return cue(api, c, `chart-${key.toLowerCase()}`);
      };
      h.boxA = chartBox(h.chartA, 'A');
      h.boxB = chartBox(h.chartB, 'B');

      h.methodFormula = el('p', { class: 'w11-small', style: 'margin-bottom:6px' }, '');
      const method = cue(api, card([
        title('Yüzdelik yöntemi ve Q-01 kapsamı (yapay veri)'),
        h.methodFormula,
        el('p', { class: 'w11-small' }, nb(`Q-01 hedefi: ${Q01.concurrent_users} eş zamanlı kullanıcıda p95 ≤ ${Q01.p95_ms_max} ms. ${trx(LAT.scope)}`)),
      ]), 'method-card');

      const tables = cue(api, el('div', { class: 'w11-grid w11-two w11-hist-tables', style: 'gap:12px' }, [
        card([h.chartA.table]),
        card([h.chartB.table]),
      ]), 'data-tables');

      h.st_ = cue(api, status(`İki kümenin de ortalaması ${fmtInt(LAT_MEAN.A)} ms: şimdi dağılımlarını inceleyin`), 'outcome');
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
        h.methodFormula.replaceChildren(el('b', { style: 'color:var(--text)' }, 'En yakın sıra yöntemiyle p95: '), 'sıralı 20 değerin hangisi 95. yüzdeliği temsil eder, karar verin.');
      } else {
        h.methodFormula.replaceChildren(el('b', { style: 'color:var(--text)' }, 'En yakın sıra yöntemiyle p95: '), `sorted[ceil(0.95 × ${LAT_N}) − 1] = sıralı ${LAT_RANK}. değer.`);
      }
      const markers = (key) => {
        const m = [];
        if (showMean) m.push({ x: LAT_MEAN[key], label: `ortalama ${fmtInt(LAT_MEAN[key])} ms`, color: '--warn', dash: [6, 4], dy: 4, align: 'left' });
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
          [`Her birinde ${LAT_N} istek olan iki yapay küme; ikisinin de ortalaması ${fmtInt(LAT_MEAN.A)} ms`, 'warn'],
          [`A veri kümesi: ${LAT_N} yanıtın hepsi ${fmtInt(LAT.A[0])} ms`, 'ok'],
          [`B veri kümesi: ${LAT_B_FAST} yanıt 100 ms, ${LAT_B_SLOW} yanıt ${fmtInt(1100)} ms`, 'warn'],
          [`Ortalama iki grafikte de ${fmtInt(LAT_MEAN.A)} ms noktasında`, 'warn'],
          [`${fmtInt(LAT_MEAN.A)} ms ortalama, B veri kümesindeki iki ${fmtInt(1100)} ms'lik beklemeyi gizler`, 'bad'],
        ][st];
        h.st_.set(S[0], S[1]);
      } else {
        const S = [
          [`Aynı ${LAT_N} değer: şimdi iki kümeyi en yakın sıra yöntemiyle p95 üzerinden karşılaştırın`, 'warn'],
          [`A için p95 = ${fmtInt(LAT_P95.A)} ms, B için p95 = ${fmtInt(LAT_P95.B)} ms`, 'bad'],
          [`En yakın sıra yöntemini Q-01'in belirttiği iş yüküne uygulayın (${Q01.concurrent_users} kullanıcıda ≤ ${Q01.p95_ms_max} ms)`, 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
      }
    },
    print: [
      {
        title: 'Ortalaması aynı, 200 ms olan iki veri kümesi',
        condition: 'compare-average',
        state: 3,
        note: `A veri kümesi: ${LAT_N} değerin hepsi 200 ms. B veri kümesi: ${LAT_B_FAST} değer 100 ms, ${LAT_B_SLOW} değer 1.100 ms. İki aritmetik ortalama da 200 ms. Veriler yapaydır; her değer tablolarda yer alır.`,
      },
      {
        title: 'Aynı verilerin en yakın sıra yöntemiyle p95 üzerinden karşılaştırılması',
        condition: 'compare-tail',
        state: 2,
        principle: true,
        note: `En yakın sıra yöntemiyle p95 = sorted[ceil(0.95 × ${LAT_N}) − 1] = ${LAT_RANK}. değer: A için ${fmtInt(LAT_P95.A)} ms, B için ${fmtInt(LAT_P95.B)} ms. Q-01, belirtilen test verisi ve ${Q01.concurrent_users} eş zamanlı kullanıcıyla p95 ≤ ${Q01.p95_ms_max} ms ister.`,
      },
    ],
  };

  // ================================================================== Scene 3: correlate-the-observations (Anchor)
  const PK = COR.packet;
  const CC = COR.changed_condition;

  const correlateScene = {
    id: 'correlate-the-observations',
    role: 'anchor',
    heading: 'Her sinyal, sorunun farklı bir parçasını yanıtlar',
    lead: `Tek bir istek kimliğini (${PK.request_id}) bir metrikte, bir dağıtık izde ve hassas alanlardan arındırılmış bir günlükte izleyin.`,
    principle: 'Telemetri, bir belirtiyi sistem hakkında ayırt edici bir soruya bağladığında yararlı kanıta dönüşür.',
    principleShort: 'Nedeni bulmak için metrikleri, izleri ve günlükleri istek kimliğiyle birbirine bağlayın.',
    conditions: [
      {
        id: 'storage-wait',
        baseline: true,
        label: `${PK.release} sürümünde ${PK.request_id} isteği ${fmtInt(PK.latency_ms)} ms'de tamamlanıyor`,
        short: 'Yavaş onay',
        states: [
          {
            caption: `${PK.release} sürümünde gecikme sıçrıyor. İsteklerden biri: ${PK.request_id} (${fmtInt(PK.latency_ms)} ms).`,
            prompt: {
              question: 'Metrikteki 2.400 ms\'lik sıçrama, yavaş bileşeni tek başına belirler mi?',
              options: [
                'Evet: doğrudan Depolama\'yı gösterir',
                'Evet: A-101 sürümü biliniyorsa',
                'Hayır: belirtiyi gösterir, yerini göstermez',
              ],
            },
          },
          { caption: `**Metrik ve sürüm:** ${PK.release} sürümünde kuyruk ucu gecikmesi sıçradı; ${PK.request_id} isteği **${fmtInt(PK.latency_ms)} ms** sürdü. İstek nerede bekledi?` },
          { caption: '**Dağıtık iz:** kimlik 40 ms, politika 5 ms, **depolama beklemesi 2.300 ms**, yazma 35 ms, yanıt 20 ms. İz, beklemenin yerini gösterir.' },
          { caption: `**Arındırılmış günlük ve kuyruk:** ${PK.request_id} için **${trx(PK.log.event)}** kaydı var; pool_waiting = ${PK.queue_depth}. Hassas alanlar kayda girmez.` },
          { caption: `Metrik belirtiyi, iz beklemenin yerini, günlük nedenini gösterir; üçünü ${PK.request_id} kimliği birleştirir.`, principle: true },
        ],
      },
      {
        id: 'delayed-email',
        label: 'Kullanıcı 9 saniye beklediğini söylüyor; onay 125 ms\'de bitiyor',
        short: 'Kullanıcı 9 sn bekliyor',
        states: [
          {
            caption: `Bir kullanıcı “rezervasyonum dokuz saniye sürdü” diyor. ${PK.release} sürümündeki ${COR.changed_request_id} isteğini inceleyin.`,
            prompt: {
              question: 'Onayın izi 125 ms\'de bitiyor, ama kullanıcı 9 sn bekledi. Neden?',
              options: [
                'Gecikme, ayrı e-posta yolunda',
                'İz, depolamadaki 8.875 ms\'yi kaçırdı',
                'Rezervasyon başarısız oldu ve geri alındı',
              ],
            },
          },
          { caption: '**Onay yolu:** depolama 60 ms, **toplam yanıt 125 ms**. Oda hızla onaylandı; R-04, bildirimi onaydan ayrı tutar.' },
          { caption: '**Onay yolunun dışındaki bildirim:** onay başarıyla bittikten sonra bildirim eşzamansız olarak **9.000 ms** bekledi.' },
          { caption: `Aynı şikâyet, farklı yol: ${trx(CC.lesson)}. İlişkilendirme sizi doğru yolda tutar.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const hdrReq = el('span', { class: 'w11-tag w11-tag--accent w11-mono' }, PK.request_id);
      const hdrRel = el('span', { class: 'w11-tag w11-tag--violet w11-mono' }, `sürüm ${PK.release}`);
      const hdrLat = el('span', { class: 'w11-tag w11-tag--warn w11-mono' }, `${fmtInt(PK.latency_ms)} ms`);
      const hdrBar = cue(api, el('div', { class: 'w11-rule', style: 'justify-content:space-between' }, [
        el('span', {}, 'İlişkilendirilmiş gözlem paketi'),
        el('div', { style: 'display:flex;gap:10px;align-items:center' }, [hdrReq, hdrRel, hdrLat]),
      ]), 'packet-header');

      const svgBase = window.VC.svg(1264, 246, { label: 'req-7f3a isteğinin iz şeması: toplam 2.400 ms\'nin 2.300 ms\'si depolama beklemesi', uid: api.uid });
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
        g.append(text(12, y + 23, cap(trx(sp.span)), { class: 'lbl' }));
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

      const svgMail = window.VC.svg(1264, 246, { label: '125 ms süren rezervasyon onayını ve ayrı 9.000 ms bildirim gecikmesini gösteren iz', uid: api.uid });
      svgMail.classList.add('w11-svg');
      svgMail.style.height = '246px';
      cue(api, svgMail, 'trace-notification');
      svgMail.append(s('rect', { x: 8, y: 12, width: 1248, height: 102, rx: 12, fill: 'var(--ok-fill)', stroke: 'var(--ok)', 'stroke-width': 2 }));
      svgMail.append(text(26, 42, 'Onay yolu (eşzamanlı · rezervasyon onaylandı)', { class: 'lbl', fill: 'var(--ok)' }));
      const mailSync1 = cue(api, s('g', { class: 'rv' }, [
        text(26, 86, 'Depolama: 60 ms', { class: 'mono', fill: 'var(--text)' }),
        s('rect', { x: 250, y: 64, width: 80, height: 28, rx: 6, fill: 'var(--accent-fill)', stroke: 'var(--accent)', 'stroke-width': 2 }),
        text(360, 86, 'Toplam yanıt: 125 ms  ✓ Onaylandı', { class: 'mono', fill: 'var(--ok)' }),
      ]), 'mail-confirm-spans');
      svgMail.append(mailSync1);

      const mailAsync = cue(api, s('g', { class: 'rv' }, [
        s('rect', { x: 8, y: 132, width: 1248, height: 104, rx: 12, fill: 'var(--warn-fill)', stroke: 'var(--warn)', 'stroke-width': 2.5, 'stroke-dasharray': '10 6' }),
        text(26, 162, 'Bildirim yolu (eşzamansız · onay yolunun dışında, R-04)', { class: 'lbl', fill: 'var(--warn)' }),
        text(26, 206, 'Bildirim (sonra)', { class: 'lbl' }),
        s('rect', { x: 250, y: 184, width: 760, height: 28, rx: 6, fill: 'var(--bad-fill)', stroke: 'var(--bad)', 'stroke-width': 2.5 }),
        text(1030, 206, '9.000 ms', { class: 'mono', fill: 'var(--bad)' }),
      ]), 'mail-async-span');
      svgMail.append(mailAsync);

      const traceCardBase = cue(api, card([title(`İz · ${PK.request_id} (toplam ${fmtInt(PK.latency_ms)} ms)`), svgBase]), 'trace-card-base');
      const traceCardMail = cue(api, card([title(`İz · ${COR.changed_request_id} (rezervasyon ve bildirim)`), svgMail]), 'trace-card-mail');

      const logCard = cue(api, rv(card([
        title('Arındırılmış yapılandırılmış günlük ve kuyruk'),
        el('div', { class: 'w11-log' }, [
          el('div', {}, [el('span', { class: 'k' }, 'request_id='), el('span', { class: 'v' }, PK.request_id), '  ', el('span', { class: 'k' }, 'release='), el('span', { class: 'v' }, PK.release)]),
          el('div', {}, [el('span', { class: 'k' }, 'level='), el('span', { class: 'bad' }, PK.log.level), '  ', el('span', { class: 'k' }, 'event='), el('span', { class: 'bad' }, `"${trx(PK.log.event)}"`)]),
          el('div', {}, [el('span', { class: 'k' }, 'pool_waiting='), el('span', { class: 'bad' }, String(PK.queue_depth)), '  ', el('span', { class: 'w11-small' }, '(gizli bilgi çıkarıldı)')]),
        ]),
      ])), 'log-card');

      const rolesRows = COR.signal_roles.map((r, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row', class: 'w11-nw' }, trx(r.signal)),
        el('td', {}, nb(trx(r.answers))),
      ]), `signal-role-${i + 1}`));
      const rolesCard = cue(api, rv(card([
        title('Hangi sinyal neyi yanıtlar?'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Metriğin, izin ve yapılandırılmış günlüğün rolü' }, [
          thead(['Sinyal', 'Yanıtladığı soru']),
          el('tbody', {}, rolesRows),
        ]),
      ])), 'roles-card');

      const baseGrid = el('div', { class: 'w11-grid', style: 'grid-template-columns:560px minmax(0,1fr);gap:14px', 'data-cond': 'storage-wait' }, [logCard, rolesCard]);
      const baseWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'storage-wait' }, [traceCardBase, baseGrid]);

      const mailCompare = cue(api, rv(card([
        title('İki vakayı karşılaştırın'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Depolama beklemesi ile geciken bildirimin karşılaştırması' }, [
          thead(['Vaka', 'Onay izi', 'Zaman nerede geçti', 'Sistem açısından anlamı']),
          el('tbody', {}, [
            el('tr', {}, [el('th', { scope: 'row', class: 'w11-mono' }, PK.request_id), el('td', { class: 'is-bad' }, '2.400 ms'), el('td', {}, 'depolama beklemesi (2.300 ms)'), el('td', {}, 'Rezervasyon yolu tıkandı')]),
            el('tr', { class: 'is-focus' }, [el('th', { scope: 'row', class: 'w11-mono' }, COR.changed_request_id), el('td', { class: 'is-ok' }, '125 ms'), el('td', {}, 'sonraki bildirim (9.000 ms)'), el('td', {}, 'E-posta gecikti; rezervasyon onaylı')]),
          ]),
        ]),
      ])), 'mail-compare');
      const mailWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'delayed-email' }, [traceCardMail, mailCompare]);

      const st_ = cue(api, status('Sıçramayı gecikme metriği gösterdi; nedenini iz ve günlük yanıtlar'), 'outcome');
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
          [`Metrik, ${PK.release} sürümünde ${fmtInt(PK.latency_ms)} ms'ye sıçrıyor: bu size ne söyler?`, 'warn'],
          [`Metrik belirtiyi gösterir (${PK.request_id}: ${fmtInt(PK.latency_ms)} ms); sırada izi incelemek var`, 'warn'],
          ['İz, 2.400 ms\'nin 2.300 ms\'sinin depolama beklemesinde geçtiğini gösterir', 'bad'],
          [`İlişkili günlük nedenini açıklar: “${trx(PK.log.event)}” (pool_waiting = ${PK.queue_depth})`, 'bad'],
          ['Metrik belirtiyi, iz beklemenin yerini, günlük nedenini gösterir; istek kimliği üçünü birleştirir', 'ok'],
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
        h.hdrLat.textContent = st === 0 ? 'kullanıcı: 9 sn' : st === 1 ? 'onay 125 ms' : '125 ms + 9.000 ms e-posta';
        show(h.mailSync1, st >= 1);
        show(h.mailAsync, st >= 2);
        show(h.mailCompare, st >= 3);
        const S = [
          ['Kullanıcı dokuz saniye beklediğini söylüyor: ilişkili iz ne gösteriyor, bakın', 'warn'],
          ['Rezervasyon onayı 125 ms\'de bitti (depolama 60 ms)', 'ok'],
          ['Bildirim e-postası, rezervasyon yolunun dışında eşzamansız olarak 9.000 ms bekledi', 'warn'],
          [cap(trx(CC.lesson)) + '; R-04, onay ile e-postayı ayrı tutar', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) glow(api, h.mailSync1, GREEN);
        if (st === 2) { growBar(api, h.mailAsync.querySelector('rect:nth-of-type(2)'), '250px 198px', 80, 680); glow(api, h.mailAsync, AMBER); }
        if (st === 3) changePulse(api, h.mailCompare);
      }
    },
    print: [
      {
        title: `${PK.release} sürümündeki ${PK.request_id} isteği için ilişkilendirilmiş gözlem paketi`,
        condition: 'storage-wait',
        state: 4,
        principle: true,
        note: `${PK.request_id} isteği ${fmtInt(PK.latency_ms)} ms sürdü: kimlik 40 ms, politika 5 ms, depolama beklemesi 2.300 ms, depolama yazması 35 ms, yanıt 20 ms. İlişkili arındırılmış günlük: level=warn, “${trx(PK.log.event)}”, pool_waiting=${PK.queue_depth}.`,
      },
      {
        title: 'Değişen neden: onay yolunun dışında geciken bildirim',
        condition: 'delayed-email',
        state: 3,
        note: `${COR.changed_request_id} isteği 125 ms'de onaylandı (depolama 60 ms); bildirim sonradan çalıştı ve 9.000 ms sürdü. ${cap(trx(CC.lesson))}.`,
      },
    ],
  };

  // ================================================================== Scene 4: hypothesis-before-fix (Bridge)
  const OPT_LOOK = HYP.optional_lookup_comparison;
  const hypothesisScene = {
    id: 'hypothesis-before-fix',
    role: 'bridge',
    heading: 'Makul görünen bir açıklama, ayırt edici bir gözlem ister',
    lead: 'Her aday nedenin neyi öngördüğünü yazın; sonra yalnızca kanıtın çeliştiklerini eleyin.',
    principle: 'Tanı, akla ilk gelen tanıdık nedeni söyleyerek değil, öngörüleri sınayarak ve boşlukları kabul ederek ilerler.',
    principleShort: 'Rakip hipotezleri, onları eleyebilecek gözlemlerle sınayın.',
    conditions: [
      {
        id: 'full-packet',
        baseline: true,
        label: 'Üç aday neden, ize ve kuyruğa bakılarak sınanıyor',
        short: 'İz ve kuyruk',
        states: [
          {
            caption: '2,4 sn\'lik beklemeye üç makul neden uyuyor: depolama, kimlik ya da kapasite.',
            prompt: {
              question: 'Kodu değiştirmeden önce atılacak doğru ilk tanı adımı hangisidir?',
              options: [
                'Önce en büyük fonksiyonu hızlandırmak',
                'Beklenen gözlemleri yazıp kontrol etmek',
                'Kimlik servisini hemen yeniden başlatmak',
              ],
            },
          },
          { caption: '**Beklenen gözlemler:** her neden, izde ya da kuyrukta farklı bir belirti öngörür.' },
          { caption: '**Kanıt uygulandı:** kimlik 40 ms sürdü (elendi); 2.300 ms depolama beklemesi ve pool_waiting = 17, yavaş depolamayı destekliyor.' },
          { caption: '**Bekleme mi, hesaplama mı:** iz, sınırlar arasındaki beklemelerin yerini; profil, bir fonksiyonun içindeki pahalı hesaplamayı gösterir.', principle: true },
        ],
      },
      {
        id: 'missing-trace',
        label: 'Gözlem paketinde iz örneği eksik',
        short: 'İz yok',
        states: [
          {
            caption: 'İzi çıkarın. Geriye yalnızca 2.400 ms gecikme ve pool_waiting = 17 kalır.',
            prompt: {
              question: 'İz eksik ve kimlikle ilgili hiçbir günlük kaydı görünmüyor. Bundan ne çıkar?',
              options: [
                'Kimliğin sağlıklı olduğu kesinleşir',
                'Tek neden depolamadır',
                'Birden çok neden açık kalır',
              ],
            },
          },
          { caption: '**Daha zayıf sonuç:** aralık dökümü olmadan depolama üzerindeki baskı görülür, ama daha önceki beklemeler elenemez.' },
          { caption: 'Bir günlük kaydının olmaması, olayın hiç yaşanmadığını değil, eksik toplamayı ya da örneklemeyi yansıtıyor olabilir.', principle: true },
        ],
      },
      {
        id: 'lookup-index',
        label: 'İsteğe bağlı derinlik: sorguyu ve R-01\'i sabit tut, saklanan rezervasyonları artır',
        short: 'Tarama ve indeks',
        states: [
          {
            caption: 'R-01 sabitken her rezervasyonu taramayı bir indeksle karşılaştırın.',
            prompt: {
              question: 'Saklanan rezervasyonlar artıyor, sorgu aynı kalıyor. İndeks ne katar?',
              options: [
                'Daha dar arama, ama yazmada ek bakım',
                'Bedelsiz olarak daha hızlı okuma ve yazma',
                'Her iş yükünde aynı hızlanma',
              ],
            },
          },
          { caption: '**Nitel karşılaştırma (süre ölçümü yok):** tarama her satırla büyür; indeks aramayı daraltır, ama depolama ve yazma işi ekler.' },
          { caption: 'İşlem sayısı, geçen süre değildir. R-01 kararını yetkili depoda tutarak **gerçeği temsil eden bir okuma/yazma iş yüküyle** sınayın.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const hRows = HYP.hypotheses.map((item) => {
        const pred = el('td', {}, '');
        const evid = el('td', {}, '');
        const verd = el('td', {}, '');
        const tr = cue(api, el('tr', {}, [
          el('th', { scope: 'row', class: 'w11-nw' }, trx(item.cause)),
          pred, evid, verd,
        ]), `hyp-${item.id}`);
        return { tr, pred, evid, verd, item };
      });
      const hypCard = cue(api, card([
        title('Hipotez · öngörü · kanıt'),
        el('table', { class: 'w11-table', 'aria-label': 'Aday nedenler, beklenen gözlemler, gözlenen kanıt ve sonuçlar' }, [
          thead(['Aday neden', 'Beklenen gözlem', 'Gözlenen kanıt', 'Sonuç']),
          el('tbody', {}, hRows.map((r) => r.tr)),
        ]),
      ]), 'hyp-table');

      const traceProfile = cue(api, rv(el('div', { class: 'w11-grid w11-two' }, [
        card([
          title('Bir sınırda bekleme → İz'),
          el('p', { class: 'w11-small' }, cap(trx(HYP.curriculum_refinement.observations.trace)) + '. Burada depolama beklemesi 2.300 ms sürüyor; yerel ayrıştırma kodunu yeniden yazmak bunu kısaltmaz.'),
        ], 'is-ok'),
        card([
          title('Bir fonksiyonun içinde hesaplama → Profil'),
          el('p', { class: 'w11-small' }, cap(trx(HYP.curriculum_refinement.observations.profile)) + '. Hızlandırmadan önce, kullanıcının aldığı sonucu gerçekte hangi işin sınırladığına bakın.'),
        ], 'is-violet'),
      ])), 'trace-vs-profile');

      const missingNote = cue(api, rv(el('div', { class: 'w11-note w11-note--warn' },
        'İz örneği yok (örneklemeye girmedi ya da toplanmadı). Eksik günlük kayıtları, hatanın olmadığını değil, bir gözlem boşluğunu gösterir.')), 'missing-note');

      const diagWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'full-packet,missing-trace' }, [hypCard, traceProfile, missingNote]);

      const heldBar = cue(api, el('div', { class: 'w11-rule w11-rule--violet' }, [
        el('span', { class: 'w11-rule-id' }, 'SABİT TUTULAN'),
        el('span', {}, 'Aynı çakışma sorgusu · istenen aynı sonuç · R-01 için yetkili çakışma kontrolü'),
      ]), 'lookup-fixed');

      const lookRows = HYP.lookup_qualitative.sizes.map((row, i) => cue(api, rv(el('tr', {}, [
        el('th', { scope: 'row' }, trx(row.label)),
        el('td', {}, trx(row.scan)),
        el('td', {}, trx(row.index)),
      ])), `lookup-row-${i + 1}`));
      const lookTable = cue(api, card([
        title('Saklanan veri büyüdükçe nitel karşılaştırma (süre ölçümü yok)'),
        el('table', { class: 'w11-table', 'aria-label': 'Her rezervasyonu tarama ile indeks kullanmanın nitel karşılaştırması' }, [
          thead(['Saklanan veri miktarı', 'Her rezervasyona bak (tarama)', 'Oda-saat indeksini kullan (alt küme)']),
          el('tbody', {}, lookRows),
        ]),
      ]), 'lookup-table');

      const costCard = cue(api, rv(card([
        title('Üç maliyet ve gereken sonraki kanıt'),
        el('div', { class: 'w11-grid w11-three', style: 'gap:12px;margin-bottom:8px' }, [
          el('div', { class: 'w11-note w11-note--ok' }, [el('b', {}, 'Arama işi: '), 'taranan alt küme daralır']),
          el('div', { class: 'w11-note w11-note--warn' }, [el('b', {}, 'İndeks alanı: '), 'diskte ya da bellekte ek yapı']),
          el('div', { class: 'w11-note w11-note--bad' }, [el('b', {}, 'Yazma bakımı: '), 'her rezervasyon yazımında güncellenir']),
        ]),
        el('p', { class: 'w11-small' }, [el('b', { style: 'color:var(--text)' }, 'Sonraki kanıt: '), cap(trx(OPT_LOOK.next_evidence)), '. ', trx(OPT_LOOK.scope)]),
      ])), 'lookup-costs');

      const lookWrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'lookup-index' }, [heldBar, lookTable, costCard]);
      const st_ = cue(api, status('Koda dokunmadan önce rakip hipotezleri ve öngörülerini yazın'), 'outcome');
      stage.append(el('div', { class: 'w11-stack', style: 'gap:10px' }, [diagWrap, lookWrap, st_]));
      return { hRows, traceProfile, missingNote, lookRows, costCard, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId;
      const st = v.state;
      if (id === 'full-packet') {
        h.hRows.forEach(({ tr, pred, evid, verd, item }) => {
          pred.textContent = st >= 1 ? trx(item.predicted) : '—';
          evid.textContent = st >= 2 ? trx(item.evidence_full) : '—';
          tr.classList.remove('is-ok', 'is-bad', 'is-focus', 'is-dim');
          if (st >= 2) {
            const k = item.verdict_full === 'supported' ? 'ok' : item.verdict_full === 'ruled out' ? 'bad' : 'warn';
            verd.replaceChildren(verdict(k, cap(trx(item.verdict_full))));
            if (k === 'ok') tr.classList.add('is-ok');
            else if (k === 'bad') tr.classList.add('is-dim');
            else tr.classList.add('is-focus');
          } else {
            verd.textContent = 'Açık';
          }
        });
        show(h.traceProfile, st >= 3);
        show(h.missingNote, false);
        const S = [
          ['Üç aday neden: onları hangi gözlem birbirinden ayırır, belirtin', 'warn'],
          ['Her neden, izde ya da kuyrukta farklı bir belirti öngörür', 'warn'],
          ['Kimlik elendi (40 ms); yavaş depolama desteklendi (2.300 ms, pool_waiting = 17)', 'ok'],
          ['İz dış beklemelerin, profil ise fonksiyon içindeki CPU işinin yerini gösterir', 'violet'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.hRows.forEach((r, i) => changePulse(api, r.tr, i * 90));
        if (st === 2) { h.hRows.forEach((r, i) => changePulse(api, r.tr, i * 90)); glow(api, h.hRows[0].tr, GREEN); }
        if (st === 3) { changePulse(api, h.traceProfile); glow(api, h.traceProfile, VIOLET); }
      } else if (id === 'missing-trace') {
        h.hRows.forEach(({ tr, pred, evid, verd, item }) => {
          pred.textContent = trx(item.predicted);
          evid.textContent = st >= 1 ? trx(item.evidence_no_trace) : 'İz örneği çıkarıldı';
          tr.classList.remove('is-ok', 'is-bad', 'is-focus', 'is-dim');
          if (st >= 1) {
            verd.replaceChildren(verdict('warn', 'Açık'));
            tr.classList.add('is-focus');
          } else {
            verd.textContent = 'Açık';
          }
        });
        show(h.traceProfile, false);
        show(h.missingNote, st >= 2);
        const S = [
          ['İz örneği çıkarıldı: hangi sonuçlar hâlâ savunulabilir, karşılaştırın', 'warn'],
          ['İz olmadan üç neden de açık kalır ve ek kontrol ister', 'warn'],
          ['Eksik günlük kaydı bir gözlem boşluğudur; hiçbir şeyin bozulmadığını kanıtlamaz', 'bad'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.hRows.forEach((r, i) => changePulse(api, r.tr, i * 90));
        if (st === 2) { changePulse(api, h.missingNote); glow(api, h.missingNote, AMBER); }
      } else {
        h.lookRows.forEach((r) => show(r, st >= 1));
        show(h.costCard, st >= 2);
        const S = [
          ['Sorguyu ve R-01\'i sabit tutun; saklanan rezervasyonları değiştirip tarama ile indeksi karşılaştırın', 'warn'],
          ['Tarama her satırla büyür; indeks aramayı daraltır, ama yazma işi ekler', 'violet'],
          ['Ödünleşimi gerçeği temsil eden bir okuma/yazma iş yükünde ölçün; işlem sayısı süre değildir', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.lookRows.forEach((r, i) => changePulse(api, r, i * 110));
        if (st === 2) { changePulse(api, h.costCard); glow(api, h.costCard, VIOLET); }
      }
    },
    print: [
      {
        title: 'Üç hipotezin iz ve kuyruk kanıtıyla sınanması',
        condition: 'full-packet',
        state: 3,
        principle: true,
        note: '40 ms süren kimlik aralığı, kimlik arızasını eler; 2.300 ms depolama beklemesi ve pool_waiting = 17, yavaş depolamayı destekler. İzler sınırlar arasındaki beklemelerin, profiller fonksiyonların içindeki hesaplamanın yerini gösterir.',
      },
      {
        title: 'Değişen kanıt: eksik iz örneği',
        condition: 'missing-trace',
        state: 2,
        note: 'İz olmadan birden çok neden açık kalır. Eksik günlük kayıtları, bir olayın hiç yaşanmadığını doğrulamaz; eksik toplamayı ya da örneklemeyi yansıtıyor olabilir.',
      },
      {
        title: 'İsteğe bağlı derinlik: tarama ile indeks arasındaki nitel ödünleşim',
        condition: 'lookup-index',
        state: 2,
        note: 'Sabit: çakışma sorgusu, istenen sonuç ve R-01 için yetkili karar. Değişen: saklanan veri miktarı. İndeks arama işini daraltır, ama depolama ve yazma bakımı ekler; gerçeği temsil eden bir okuma/yazma iş yükünde değerlendirin (burada hızlanma ölçümü verilmez).',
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
    heading: 'Daha çok denemek, aksayan bağımlılığı daha da zorlayabilir',
    lead: 'Altı benzersiz istek (Q1–Q6), her turda 2 deneme işleyen bir bağımlılığa geliyor; Q6#1 denemesi 1. turda düşüyor.',
    principle: 'Kurtarma davranışı, ortak kapasiteyi ve önceki bir denemenin zaten etki yapmış olabileceğini hesaba katmalıdır.',
    principleShort: 'Yeniden denemeleri bekleme ve sınırlarla denetleyin; ortak kapasiteyi koruyun.',
    conditions: [
      {
        id: 'naive',
        baseline: true,
        label: 'Öncekiler kuyruktayken hemen yeniden deneme',
        short: 'Denetimsiz deneme',
        states: [
          {
            caption: 'Altı ilk deneme (Q1#1–Q6#1) FIFO kuyruğunda; turda 2 deneme işlenir. Q6#1, 1. turda düşer.',
            prompt: {
              question: '1. turda dört istek zaman aşımına uğruyor. Hepsi hemen yeniden denerse ne olur?',
              options: [
                'Öne geçen denemeler kuyruğu eritir',
                'Denemeler birikir, mükerrer oluşur',
                'Düştüğü için yalnızca Q6 yeniden dener',
              ],
            },
          },
          { caption: '**1. tur:** Q1#1 ve Q2#1 başarılı; Q6#1 düşer. Dört zaman aşımı Q3#2–Q6#2 denemelerini ekler: **kuyruk 7\'ye sıçrar**.' },
          { caption: '**2. tur:** Q3#1 ve Q4#1 başarılı; Q5 ve Q6 istekleri Q5#3 ve Q6#3 denemelerini ekler. **Kuyruk 7\'de, en yüksek düzeyinde kalır**.' },
          { caption: '**3. tur:** Q5#1 başarılı; ardından **Q3#2 ilk mükerrer işlem olarak çalışır**: Q3, 2. turda zaten başarılı olmuştu.' },
          { caption: '**4. tur:** Q4#2 ve Q5#2, ikisi de **mükerrer işlem (toplam 3)** olarak çalışır; Q6 hâlâ arkalarında bekler.' },
          { caption: '**5. tur:** Q6#2 biter (6 benzersiz isteğin hepsi tamam), Q5#3 dördüncü mükerrer işlemdir; geriye **artık gereksiz 3 Q6 denemesi** kalır.' },
          { caption: '**6. tur:** Q6#3 ve Q6#4, ikisi de **mükerrer işlem (toplam 6)** olarak çalışır; geriye Q6#5 kalır.' },
          { caption: `**7. turda kuyruk boşalır:** Q6#5 **yedinci mükerrer işlemdir**. Denetimsiz deneme, 6 istek için **${NAIVE_SUM.served_attempts_total} deneme** işletti (${NAIVE_SUM.duplicate_effects} mükerrer).` },
        ],
      },
      {
        id: 'bounded',
        label: 'En çok 1 yeniden deneme, 2 tur bekleme, 4 turluk süre bütçesi, devre kesici',
        short: 'Sınırlı + devre kesici',
        states: [
          {
            caption: 'Aynı 6 istek, turda 2 işlem kapasitesi, düşen Q6#1; bu kez sınırlı deneme ve devre kesici var.',
            prompt: {
              question: 'En çok 1 yeniden deneme, 2 tur bekleme ve devre kesici olursa ne değişir?',
              options: [
                'Kuyruk yine 7\'ye çıkar, yalnızca daha yavaş',
                'Q6 hiç bitmez ve başarısız olur',
                'Kuyruk en çok 3 olur, mükerrer işlem 0',
              ],
            },
          },
          { caption: '**1. tur:** Q1#1 ve Q2#1 başarılı; Q6#1 düşer. 4 zaman aşımı **devreyi 2 tur için açar**: **yeni deneme 0, kuyruk 3**.' },
          { caption: '**2. tur:** Q3#1 ve Q4#1 başarılı; devre **açık** kaldığı için bekleyen istemciler yeni deneme göndermez. Kuyruk **1**\'e iner.' },
          { caption: '**3. tur:** Q5#1 başarılı; devre **kapanır**. 2 tur bekleyen Q6, tek yeniden deneme hakkını kullanır: **Q6#2**.' },
          { caption: `**4. turda kuyruk boşalır:** Q6#2 başarılı. 6 isteğin hepsi 4. turda tamam: **kuyruk en çok 3, mükerrer 0, işlenen ${BOUND_SUM.served_attempts_total}**. Hatırlayın: 6. haftanın işlem anahtarları.`, principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const kRound = el('span', { class: 'val' }, '0');
      const kQueue = el('span', { class: 'val' }, '6');
      const kDone = el('span', { class: 'val' }, '0 / 6');
      const kDup = el('span', { class: 'val' }, '0');
      const kCirc = el('span', { class: 'val' }, 'Kapalı');
      const kpiQ = el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Kuyruk uzunluğu'), kQueue]);
      const kpiD = el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Mükerrer'), kDup]);
      const kpiC = el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Devre kesici'), kCirc]);
      const kpiRow = cue(api, el('div', { class: 'w11-grid', style: 'grid-template-columns:repeat(5,minmax(0,1fr));gap:10px' }, [
        el('div', { class: 'w11-kpi' }, [el('span', { class: 'lbl' }, 'Tur'), kRound]),
        kpiQ,
        el('div', { class: 'w11-kpi is-ok' }, [el('span', { class: 'lbl' }, 'Biten istek'), kDone]),
        kpiD,
        kpiC,
      ]), 'retry-counters');

      const svg = window.VC.svg(1264, 232, { label: 'İlk ve yeniden denemelerden oluşan FIFO kuyruğu; bir devre kesicinin arkasında, her turda 2 deneme işleyen bağımlılığı besliyor', uid: api.uid });
      svg.classList.add('w11-svg');
      svg.style.height = '232px';
      cue(api, svg, 'queue-diagram');

      svg.append(s('rect', { x: 8, y: 12, width: 704, height: 142, rx: 14, fill: 'var(--surface)', stroke: 'var(--line-strong)', 'stroke-width': 2 }));
      svg.append(text(24, 40, 'FIFO kuyruğu: ilk giren ilk çıkar (ilk denemeler mavi, yeniler sarı)', { class: 'sub' }));
      arrow(svg, { from: { x: 712, y: 84 }, to: { x: 754, y: 84 }, kind: 'accent', uid: api.uid });

      const circuitBar = s('g', {});
      const circuitRect = s('rect', { x: 756, y: 12, width: 148, height: 142, rx: 14, fill: 'var(--surface-2)', stroke: 'var(--ok)', 'stroke-width': 2.5 });
      const circuitLbl = text(830, 72, 'Devre', { class: 'lbl', 'text-anchor': 'middle' });
      const circuitState = text(830, 104, 'KAPALI', { class: 'mono', 'text-anchor': 'middle', fill: 'var(--ok)' });
      circuitBar.append(circuitRect, circuitLbl, circuitState);
      svg.append(cue(api, circuitBar, 'circuit-gate'));
      arrow(svg, { from: { x: 904, y: 84 }, to: { x: 946, y: 84 }, kind: 'accent', uid: api.uid });

      svg.append(s('rect', { x: 948, y: 12, width: 308, height: 142, rx: 14, fill: 'var(--surface-2)', stroke: 'var(--accent)', 'stroke-width': 2.5 }));
      svg.append(text(1102, 40, 'Bağımlılık (2 / tur)', { class: 'lbl', 'text-anchor': 'middle' }));
      svg.append(text(948, 194, 'Bu turda işlenen:', { class: 'sub' }));
      svg.append(text(24, 194, 'Eklenen / düşen:', { class: 'sub' }));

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
        el('th', { scope: 'row' }, 'Denetimsiz (hemen)'),
        el('td', { class: 'num w11-mono' }, String(NAIVE_SUM.peak_queue_after_round)),
        el('td', { class: 'num w11-mono' }, `${NAIVE_SUM.all_unique_done_round}. tur`),
        el('td', { class: 'num w11-mono is-bad' }, String(NAIVE_SUM.duplicate_effects)),
        el('td', { class: 'num w11-mono' }, `${NAIVE_SUM.queue_empty_round}. tur`),
        el('td', { class: 'num w11-mono' }, String(NAIVE_SUM.served_attempts_total)),
      ]);
      const boundCmpRow = el('tr', { class: 'is-ok' }, [
        el('th', { scope: 'row' }, 'Sınırlı + devre kesici'),
        el('td', { class: 'num w11-mono' }, String(BOUND_SUM.peak_queue_after_round)),
        el('td', { class: 'num w11-mono' }, `${BOUND_SUM.all_unique_done_round}. tur`),
        el('td', { class: 'num w11-mono is-ok' }, String(BOUND_SUM.duplicate_effects)),
        el('td', { class: 'num w11-mono' }, `${BOUND_SUM.queue_empty_round}. tur`),
        el('td', { class: 'num w11-mono' }, String(BOUND_SUM.served_attempts_total)),
      ]);
      const cmpCard = cue(api, rv(card([
        title('Basitleştirilmiş model karşılaştırması (aynı gelişler, 1. turda düşen Q6#1)'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Denetimsiz yeniden denemeler ile devre kesicili sınırlı yeniden denemeler' }, [
          thead([
            'Politika',
            { label: 'En uzun kuyruk', cls: 'num' },
            { label: '6 istek tamam', cls: 'num' },
            { label: 'Mükerrer', cls: 'num' },
            { label: 'Kuyruk boş', cls: 'num' },
            { label: 'İşlenen', cls: 'num' },
          ]),
          el('tbody', {}, [naiveCmpRow, boundCmpRow]),
        ]),
      ])), 'retry-comparison');

      const guardNote = cue(api, rv(el('div', { class: 'w11-note w11-note--violet' },
        nb('Kabul denetimi (sınırlı kuyruklar, yük atma) kabul edilmiş işi korur; asılsız bir onay yerine dürüstçe “şu anda kullanılamıyor” der. İşlem anahtarları (6. hafta) mükerrer işlemleri önler; rastgele sapma (jitter), aynı ana denk gelen yeniden denemeleri zamana yayar.'))), 'admission-note');

      const st_ = cue(api, status('İleri\'ye ya da Çalıştır\'a basıp denemelerin, turda 2 deneme işleyen bağımlılığa girişini izleyin'), 'outcome');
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
      h.kCirc.textContent = snap.circuit ? 'AÇIK' : 'Kapalı';

      h.kpiQ.className = `w11-kpi ${snap.queue.length >= 6 ? 'is-bad' : snap.queue.length >= 4 ? 'is-warn' : 'is-ok'}`;
      h.kpiD.className = `w11-kpi ${snap.dup > 0 ? 'is-bad' : 'is-ok'}`;
      h.kpiC.className = `w11-kpi ${snap.circuit ? 'is-warn' : 'is-ok'}`;

      h.circuitRect.setAttribute('stroke', snap.circuit ? 'var(--bad)' : 'var(--ok)');
      h.circuitRect.setAttribute('fill', snap.circuit ? 'var(--bad-fill)' : 'var(--surface-2)');
      h.circuitState.textContent = snap.circuit ? 'AÇIK' : 'KAPALI';
      h.circuitState.setAttribute('fill', snap.circuit ? 'var(--bad)' : 'var(--ok)');

      const qNodes = snap.queue.map((tok, i) => {
        const isRetry = !tok.endsWith('#1');
        return h.drawPill(22 + i * 94, 78, tok, isRetry ? 'is-retry' : '');
      });
      if (!qNodes.length) qNodes.push(text(360, 104, 'Kuyruk boş', { class: 'sub', 'text-anchor': 'middle' }));
      h.queueGroup.replaceChildren(...qNodes);

      const sNodes = snap.served.map((tok, i) => {
        const isRetry = !tok.endsWith('#1');
        const isDup = isRetry && snap.dup > prevDup && !(id === 'bounded' && tok === 'Q6#2') && !(id === 'naive' && tok === 'Q6#2');
        const pillNode = h.drawPill(972 + i * 116, 78, tok, isDup ? 'is-dup' : 'is-ok');
        if (st > 0) slideInX(api, pillNode, -26, i * 90);
        return pillNode;
      });
      if (!sNodes.length) sNodes.push(text(1102, 104, 'Boşta (0. tur)', { class: 'sub', 'text-anchor': 'middle' }));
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
      if (!evNodes.length) evNodes.push(text(236, 194, snap.circuit ? 'Devre açıkken yeni deneme gönderilmez' : 'Yeni deneme eklenmedi', { class: 'sub' }));
      h.eventGroup.replaceChildren(...evNodes);

      const servedTxt = snap.served.length ? snap.served.join(', ') : 'henüz yok';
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
          ['0. tur: 6 ilk deneme kuyrukta; Q6#1, 1. turda düşecek', 'warn'],
          ['1. tur: 4 zaman aşımı hemen 4 yeni deneme ekler → kuyruk 7\'ye sıçrar', 'bad'],
          ['2. tur: Q3#1 ve Q4#1 başarılı; 2 yeni deneme kuyruğu 7\'de tutar', 'bad'],
          ['3. tur: Q3 zaten başarılı olmuşken Q3#2 çalışır → ilk mükerrer etki', 'bad'],
          ['4. tur: Q4#2 ve Q5#2, iki yeri de mükerrer işlemle harcar (toplam 3)', 'bad'],
          ['5. tur: 6 benzersiz isteğin hepsi biter, ama artık gereksiz 3 Q6 denemesi kalır', 'warn'],
          ['6. tur: Q6#3 ve Q6#4, 2 mükerrer etki daha ekler (toplam 6)', 'bad'],
          ['7. tur: kuyruk, işlenen 13 deneme ve 7 mükerrer etkiyle boşalır', 'bad'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
      } else {
        const msgs = [
          ['0. tur: sınırlı politika (en çok 1 yeniden deneme, 2 tur bekleme, devre kesici)', 'warn'],
          ['1. tur: 4 zaman aşımı devreyi açar → yeni deneme 0, kuyruk 3\'e iner', 'warn'],
          ['2. tur: devre açık kalır; ilk denemeler sorunsuz erir (kuyruk 1)', 'ok'],
          ['3. tur: devre kapanır; Q6, izin verilen tek yeniden denemesini gönderir: Q6#2', 'ok'],
          ['4. tur: Q6#2 başarılı; 6 isteğin hepsi 4. turda tamam, kuyruk en çok 3, mükerrer 0', 'ok'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
      }
    },
    print: [
      {
        title: 'Hemen yapılan denetimsiz denemelerde kuyruk 7\'ye çıkar ve 7 mükerrer etki oluşur',
        condition: 'naive',
        state: 7,
        note: 'Kapasite turda 2 deneme; Q1–Q6, 1. turda gelir ve Q6#1 aynı turda düşer. Denetimsiz denemede kuyruk en çok 7 denemeye çıkar; 6 benzersiz isteğin hepsi 7 mükerrer etkiyle 5. turda tamamlanır ve kuyruk 7. turda boşalır (işlenen 13 deneme). Bu, mekanizmayı gösteren basitleştirilmiş bir modeldir; canlı bir ölçüm değildir.',
      },
      {
        title: 'Bekleme süreli ve devre kesicili sınırlı yeniden denemeler',
        condition: 'bounded',
        state: 4,
        principle: true,
        note: '2 tur bekledikten sonra en çok 1 yeniden deneme, 4 turluk zaman aşımı bütçesi; devre, ≥ 4 zaman aşımında 2 tur için açılır. En uzun kuyruk 3\'e iner; 6 isteğin hepsi 0 mükerrer etkiyle 4. turda tamamlanır (işlenen 6 deneme). İşlem anahtarları (6. hafta) mükerrer yazmaları önler; sınırlı kuyruklar ve yük atma, kapasite yokken bunu dürüstçe bildirmeyi sağlar.',
      },
    ],
  };

  // ================================================================== Scene 6: mitigate-and-communicate (Bridge)
  const mitigateScene = {
    id: 'mitigate-and-communicate',
    role: 'bridge',
    heading: 'Yararlı bir hizmeti geri getirmek ile nedeni açıklamak farklı işlerdir',
    lead: 'Zararı hızlı ve güvenli biçimde azaltmayı sonraki neden araştırmasından ayırın; duyurularınız doğru kalsın.',
    principle: 'Olay müdahalesi zararı azaltmalı, kanıtı korumalı ve iddiaları bilinenlerle orantılı tutmalıdır.',
    principleShort: 'Önce zararı azaltın, kanıtı koruyun ve yalnızca bilinen olguları bildirin.',
    conditions: [
      {
        id: 'safe-mitigation',
        baseline: true,
        label: 'Rezervasyonlar 2,4 sn\'ye yavaşladı; yeni özelliği kapatmak güvenli',
        short: 'Yavaş rezervasyon',
        states: [
          {
            caption: 'Kullanıcılar 2,4 sn\'lik beklemeler ve zaman aşımları yaşıyor. Sıraya siz karar verin.',
            prompt: {
              question: 'Ekip, etkiyi azaltmadan önce kök nedeni tümüyle doğrulamak zorunda mı?',
              options: [
                'Hayır: güvenle geri getir, sonra araştır',
                'Evet: önce kök neden kesinleşmeli',
                'Evet: duyurular son raporu beklemeli',
              ],
            },
          },
          { caption: '**Tespit et ve etkiyi değerlendir:** koordinatör yavaşlamayı doğrular; hiçbir şey değiştirilmeden önce izleri ve günlükleri koruma altına alır.' },
          { caption: '**Etkiyi azalt ve doğrula:** operatör yeni quick_rebook özelliğini kullanıma kapatır; pool_waiting 0\'a iner ve rezervasyonlar yine 2 sn içinde sonuçlanır.' },
          { caption: '**Bilgilendir ve araştır:** iletişim sorumlusu, neden hakkında tahmin yürütmeden doğrulanmış etkiyi paylaşır; neden araştırması sonra gelir.', principle: true },
        ],
      },
      {
        id: 'unsafe-rollback',
        label: 'Kodu geri almak güvenli değil: 300 kayıt daha yeni bir biçimde',
        short: 'Geri alma güvensiz',
        states: [
          {
            caption: 'Kodu geri almak, yeni biçimde saklanan 300 rezervasyonu bozar.',
            prompt: {
              question: 'Kodu geri almak güvenli değil. Kullanıcıları hangi önlem korur?',
              options: [
                'Yine de geri al, veriyi sonra onar',
                'Zorunlu olmayan işi kıs, R-01\'i koru',
                'Kesinti sonrası değerlendirme bitene kadar bekle',
              ],
            },
          },
          { caption: '**Geri alma engellendi:** önceki kod, yeni biçimdeki 300 kaydı okuyamaz. Körlemesine geri almak kesintiyi büyütür.' },
          { caption: '**Güvenli işlev azaltma:** A-101 yayında kalsın, haftalık görünüm araması dursun, fazla denemeler atılsın, R-01 korunsun ve kapsam açıkça bildirilsin.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 186, { label: 'Hemen müdahaleyi sonraki neden araştırmasından ayıran altı aşamalı olay müdahalesi zaman çizelgesi', uid: api.uid });
      svg.classList.add('w11-svg');
      svg.style.height = '186px';
      cue(api, svg, 'incident-timeline');

      svg.append(s('rect', { x: 8, y: 10, width: 1018, height: 164, rx: 14, fill: 'var(--accent-fill)', stroke: 'var(--accent)', 'stroke-width': 2 }));
      svg.append(text(24, 38, 'HEMEN MÜDAHALE (ZARARI AZALT, KANITI KORU)', { class: 'sub', fill: 'var(--accent-strong)' }));
      svg.append(s('rect', { x: 1042, y: 10, width: 214, height: 164, rx: 14, fill: 'var(--violet-fill)', stroke: 'var(--violet)', 'stroke-width': 2, 'stroke-dasharray': '8 6' }));
      svg.append(text(1149, 38, 'SONRAKİ İŞ', { class: 'sub', 'text-anchor': 'middle', fill: 'var(--violet)' }));

      const stageBoxes = MIT.stages.map((stObj, i) => {
        const x = i < 5 ? 22 + i * 200 : 1060;
        const w = 172;
        const lines = wrapLines(`${i + 1}. ${trx(stObj.label)}`, 15);   // the longer Turkish stage names take two lines
        const g = s('g', { class: 'w11-box' }, [
          s('rect', { x, y: 56, width: w, height: 96, rx: 12 }),
          text(x + w / 2, lines.length > 1 ? 82 : 92, lines, { class: 'lbl', 'text-anchor': 'middle' }),
          text(x + w / 2, lines.length > 1 ? 136 : 122, wrapLines(stObj.phase === 'later' ? 'Neden incelemesi' : 'Canlı müdahale', 18), { class: 'sub', 'text-anchor': 'middle' }),
        ]);
        if (i < 4) arrow(svg, { from: { x: x + w, y: 104 }, to: { x: x + 198, y: 104 }, kind: 'accent', uid: api.uid });
        if (i === 4) arrow(svg, { from: { x: x + w, y: 104 }, to: { x: 1058, y: 104 }, kind: 'violet', dashed: true, uid: api.uid });
        svg.append(g);
        return cue(api, g, `stage-${stObj.id}`);
      });

      const roleRows = MIT.roles.map((r, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row', class: 'w11-nw' }, trx(r.role)),
        el('td', {}, trx(r.job)),
      ]), `role-${i + 1}`));
      const rolesCard = cue(api, card([
        title('Açık roller ve devir'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Olay müdahalesi rolleri' }, [
          thead(['Rol', 'Sorumluluk']),
          el('tbody', {}, roleRows),
        ]),
        el('p', { class: 'w11-small', style: 'margin-top:8px' }, trx(MIT.small_team_note)),
      ]), 'roles-card');

      const mTitle = title('Seçilen önlem');
      const mAction = el('dd', {});
      const mWhy = el('dd', {});
      const mVer = el('dd', {});
      const mMsg = el('dd', {});
      const mitCard = cue(api, rv(card([
        mTitle,
        el('dl', { class: 'w11-kv', style: 'grid-template-columns:150px minmax(0,1fr)' }, [
          el('dt', {}, 'Eylem'), mAction,
          el('dt', {}, 'Neden güvenli'), mWhy,
          el('dt', {}, 'Doğrulama'), mVer,
          el('dt', {}, 'Duyuru'), mMsg,
        ]),
      ])), 'mitigation-card');

      const st_ = cue(api, status('Kök nedenin tamamının peşine düşmeden önce etkiyi azaltan güvenli bir önlem seçin'), 'outcome');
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
        h.mTitle.textContent = 'Güvenli önlem · yeni özelliği kapatma';
        h.mAction.replaceChildren(...nb(trx(S.action)));
        h.mAction.className = 'is-focus';
        h.mWhy.replaceChildren(...nb(trx(S.why_safe)));
        h.mVer.replaceChildren(...nb(trx(S.verification)));
        h.mVer.className = 'is-ok';
        h.mMsg.textContent = st >= 3 ? `“${trx(S.status_message)}”` : 'Düzelme kanıtı gelince yazılır';
        const msgs = [
          ['Rezervasyonlarda yavaşlama tespit edildi: önlem kök nedeni beklemeli mi, karar verin', 'warn'],
          ['Tespit et ve değerlendir: kapsam doğrulandı, izler ve günlükler işlemden önce korundu', 'warn'],
          ['Azalt ve doğrula: yeni özellik kapatıldı, pool_waiting 0\'a indi (< 2 sn)', 'ok'],
          ['Bilinen olguları doğru aktarın; nedeni, korunmuş kanıt üzerinde araştırın', 'ok'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
        if (st === 1) { glow(api, h.stageBoxes[0], AMBER); glow(api, h.stageBoxes[1], AMBER); }
        if (st === 2) { glow(api, h.stageBoxes[2], GREEN); glow(api, h.stageBoxes[3], GREEN); changePulse(api, h.mitCard); glow(api, h.mitCard, GREEN); }
        if (st === 3) { glow(api, h.stageBoxes[4], GREEN); glow(api, h.stageBoxes[5], VIOLET); }
      } else {
        const U = MIT.unsafe_rollback;
        show(h.mitCard, st >= 1);
        h.mTitle.textContent = st === 1 ? 'Kodu geri alma engellendi' : 'Alternatif önlem · kontrollü işlev azaltma';
        h.mAction.replaceChildren(...nb(st === 1 ? trx(U.blocker) : trx(U.alternative)));
        h.mAction.className = st === 1 ? 'is-bad' : 'is-focus';
        h.mWhy.replaceChildren(...nb(st === 1 ? 'Geri alma, durum uyumluluğunu bozar' : trx(U.why_safe)));
        h.mVer.replaceChildren(...nb(st === 1 ? 'Uyumluluğu koruyan bir seçeneği bekle' : trx(U.verification)));
        h.mVer.className = st === 1 ? '' : 'is-ok';
        h.mMsg.textContent = st >= 2 ? `“${trx(U.status_message)}”` : 'Güvenli önlem seçilene kadar gönderilmez';
        const msgs = [
          ['Kodu geri almak, yeni biçimde saklanan 300 rezervasyonla çelişiyor', 'warn'],
          ['Geri alma güvenli değil: önceki sürüm, saklanan 300 kaydı okuyamaz', 'bad'],
          ['R-01\'i koruyarak zorunlu olmayan haftalık görünüm aramasını durdurun ve fazla denemeleri atın', 'ok'],
        ];
        h.st_.set(msgs[st][0], msgs[st][1]);
        if (st === 1) { glow(api, h.stageBoxes[2], RED); changePulse(api, h.mitCard); glow(api, h.mitCard, RED); }
        if (st === 2) { glow(api, h.stageBoxes[4], GREEN); glow(api, h.stageBoxes[5], VIOLET); changePulse(api, h.mitCard); glow(api, h.mitCard, GREEN); }
      }
    },
    print: [
      {
        title: 'Olay müdahalesi zaman çizelgesi ve yeni özelliğin güvenle kapatılması',
        condition: 'safe-mitigation',
        state: 3,
        principle: true,
        note: 'Aşamalar: Tespit et → Etkiyi değerlendir → Etkiyi azalt → Düzelmeyi doğrula → Bilgilendir → Araştır. Saklama biçimi değişmediği ve R-01 sağlandığı için burada yeni özelliği kapatmak güvenlidir. Roller (koordinatör, operatör, iletişim sorumlusu) devirleri açık tutar.',
      },
      {
        title: 'Değişen koşul: durum uyumluluğu yüzünden güvensiz olan geri alma',
        condition: 'unsafe-rollback',
        state: 2,
        note: 'Saklanan 300 kayıt kodu geri almayı güvensiz kıldığında, R-01\'i koruyarak ve kapsamı açıkça bildirerek zorunlu olmayan haftalık görünüm aramasını durdurun, fazla denemeleri atın.',
      },
    ],
  };

  // ================================================================== Scene 7: actionable-alerts (Bridge)
  const alertsScene = {
    id: 'actionable-alerts',
    role: 'bridge',
    heading: 'Bir uyarı, birinin ne yapacağına karar vermesine yardım etmelidir',
    lead: 'Gürültülü kaynak uyarılarını, hizmet hedefine ve bir sonraki kontrole bağlı bir sinyalle karşılaştırın.',
    principle: 'Uyarı, yalnızca bir sayının değiştiğini bildirmemeli; anlamlı bir koşulu uygun bir müdahaleye bağlamalıdır.',
    principleShort: 'Nöbetçiyi, kullanıcı etkileniyorsa ve sonraki eylem belliyse çağırın.',
    conditions: [
      {
        id: 'noisy-vs-actionable',
        baseline: true,
        label: 'Gürültülü CPU uyarıları ile kullanıcı etkisine bağlı uyarı',
        short: 'Gürültü ve SLO',
        states: [
          {
            caption: 'Kaynak izleyicileri, CPU kullanımı sabit bir eşiği her aştığında uyarı veriyor.',
            prompt: {
              question: 'CPU kullanımı iki dakikalığına %82\'ye çıkıyor. Bu, birini uykusundan uyandırmalı mı?',
              options: [
                'Evet: %80\'in üstü her zaman kesintidir',
                'Evet: CPU, kullanıcı kontrollerinin yerini tutar',
                'Hayır: etkiye ve sonraki eyleme bak',
              ],
            },
          },
          { caption: '**Gürültülü akış:** CPU %82, CPU %79, bellek %71; hiçbiri bir hizmet hedefi belirtmiyor, bir karara bağlanmıyor.' },
          { caption: '**Eyleme dönüştürülebilir uyarı:** Q-02\'yi, Rezervasyon hizmetini, birbirini doğrulayan tüketim pencerelerini ve sıradaki tanı sorusunu belirtir.', principle: true },
        ],
      },
      {
        id: 'counterexamples',
        label: 'Yüksek CPU, sağlıklı rezervasyonlar; düşük CPU, başarısız rezervasyonlar',
        short: 'CPU ve Q-02',
        states: [
          {
            caption: 'İki iş yükünde CPU kullanımını kullanıcıların aldığı sonuçtan ayırın.',
            prompt: {
              question: 'CPU %22\'de duruyor, rezervasyon hataları artıyor. CPU uyarısı ne yapar?',
              options: [
                'Kullanıcılar hata alırken sessiz kalır',
                'CPU düştüğü için nöbetçiyi çağırır',
                'Depolamanın 200 ms altında olduğunu doğrular',
              ],
            },
          },
          { caption: '**1. karşı örnek (benzetim):** önbellek ısıtılırken CPU %88, ama rezervasyonların %99,6\'sı Q-02\'yi sağlıyor. Asılsız aciliyet.' },
          { caption: '**2. karşı örnek (benzetim):** CPU %22, ama rezervasyonların yalnızca %94\'ü başarılı ve beklemeler 2,4 sn\'ye çıkıyor (işleyiciler depolamada bekliyor). Sessiz arıza.', principle: true },
        ],
      },
      {
        id: 'burn-rate-alert',
        label: 'Yeni bir 7 günlük pencerede tüketim hızı 2 ve gözlenen pencere',
        short: 'Tüketim hızı',
        states: [
          {
            caption: '7 günlük kayıtta 20 kötü olay vardı (bütçe 10, tüketim hızı 2).',
            prompt: {
              question: '“3,5 gün”, şu anda 3,5 günlük hata bütçesi kaldığı anlamına mı gelir?',
              options: [
                'Evet: Q-02\'nin bozulmasına 3,5 gün var',
                'Hayır: o pencere bütçenin %200\'ünü harcadı',
                'Evet: tüketim hızı bugünden başlar',
              ],
            },
          },
          { caption: '**Yeni ve gözlenen:** sabit tüketim hızı 2, **yeni** bir 7 günlük bütçeyi 3,5 günde harcar; **gösterilen** pencere bütçeyi çoktan aştı.' },
          { caption: '**Çok pencereli aciliyet:** aciliyeti tek bir orana değil; etkiye, kalan bütçeye ve birbirini doğrulayan pencerelere dayandırın.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const noisyCard = cue(api, rv(card([
        title('Gürültülü alt düzey uyarı akışı'),
        ...ALR.noisy_stream.map((it, i) => cue(api, el('div', { class: 'w11-check is-bad', style: 'margin-bottom:8px' }, [
          mark('bad'),
          el('span', {}, [el('b', { class: 'w11-mono' }, `${it.time}  `), trx(it.text)]),
          el('span', { class: 'w11-small' }, trx(it.decision)),
        ]), `noisy-${i + 1}`)),
        el('div', { class: 'w11-note w11-note--bad', style: 'margin-top:6px' }, 'Hizmet hedefi yok, iş yükü bağlamı yok, yapılacak bir eylem yok.'),
      ])), 'noisy-card');

      const A1 = ALR.actionable_alert;
      const actCard = cue(api, rv(card([
        title('Eyleme dönüştürülebilir, etkiye bağlı uyarı'),
        el('dl', { class: 'w11-kv', style: 'grid-template-columns:160px minmax(0,1fr)' }, [
          el('dt', {}, 'Hedef'), el('dd', { class: 'is-ok' }, nb(trx(A1.promise))),
          el('dt', {}, 'Hizmet'), el('dd', {}, nb(trx(A1.service))),
          el('dt', {}, 'Koşul'), el('dd', { class: 'is-focus' }, trx(A1.condition)),
          el('dt', {}, 'Sonraki kontrol'), el('dd', {}, nb(trx(A1.next_question))),
          el('dt', {}, 'Müdahale'), el('dd', {}, nb(trx(A1.response))),
        ]),
      ], 'is-ok')), 'actionable-card');
      const c1Wrap = el('div', { class: 'w11-grid w11-two', 'data-cond': 'noisy-vs-actionable', style: 'align-items:start' }, [noisyCard, actCard]);

      const ceCards = ALR.counterexamples.map((ce, i) => cue(api, rv(card([
        title(`${i + 1}. karşı örnek · benzetim`),
        el('p', { class: 'w11-big', style: 'margin-bottom:10px' }, trx(ce.label)),
        el('div', { class: 'w11-grid w11-three', style: 'gap:10px;margin-bottom:10px' }, [
          el('div', { class: `w11-kpi ${ce.cpu_pct > 75 ? 'is-bad' : 'is-ok'}` }, [el('span', { class: 'lbl' }, 'CPU'), el('span', { class: 'val' }, `%${dec(ce.cpu_pct)}`)]),
          el('div', { class: `w11-kpi ${ce.good_pct >= 99 ? 'is-ok' : 'is-bad'}` }, [el('span', { class: 'lbl' }, 'İyi'), el('span', { class: 'val' }, `%${dec(ce.good_pct)}`)]),
          el('div', { class: `w11-kpi ${ce.p95_ms <= 500 ? 'is-ok' : 'is-bad'}` }, [el('span', { class: 'lbl' }, 'p95'), el('span', { class: 'val' }, `${fmtInt(ce.p95_ms)} ms`)]),
        ]),
        el('div', { class: `w11-note ${i === 0 ? 'w11-note--warn' : 'w11-note--bad'}` }, nb(trx(ce.verdict))),
      ])), `counterexample-${i + 1}`));
      const c2Wrap = el('div', { class: 'w11-grid w11-two', 'data-cond': 'counterexamples', style: 'align-items:start' }, ceCards);

      const BR = ALR.burn_rate;
      const winCard = cue(api, rv(card([
        title('Yeni 7 günlük pencere ve gözlenmiş pencere (sabit trafik varsayımı)'),
        el('div', { class: 'w11-grid w11-two', style: 'gap:16px' }, [
          el('div', { class: 'w11-card card is-focus' }, [
            title('Yeni 7 günlük pencere · tüketim hızı 2'),
            el('div', { class: 'w11-bar', style: 'margin:8px 0' }, [
              el('div', { class: 'seg seg--warn', style: 'width:50%' }, '0–3,5. gün: 10 kötü olay'),
              el('div', { class: 'seg seg--bad', style: 'width:50%' }, '3,5–7. gün: bütçe bitti'),
            ]),
            el('p', { class: 'w11-small' }, `0. günden başlayan sabit tüketim hızı ${BR.burn_rate}, ${BR.allowance} olaylık bütçeyi ${dec(BR.fresh_window_days)} günde harcar.`),
          ]),
          el('div', { class: 'w11-card card is-bad' }, [
            title('Gösterilen 7 günlük kayıt · bütçe çoktan aşıldı'),
            el('div', { class: 'w11-bar', style: 'margin:8px 0' }, [
              el('div', { class: 'seg seg--bad', style: 'width:100%' }, `gözlenen ${BR.observed_bad} kötü olay, izin verilen ${BR.allowance} (%200)`),
            ]),
            el('p', { class: 'w11-small' }, 'O pencerede hiç bütçe kalmadı; 3,5 gün, pencereden sonra kalan süre DEĞİLDİR.'),
          ]),
        ]),
      ])), 'burn-window-card');

      const multiCard = cue(api, rv(card([
        title('Uyarının aciliyetini seçmek (S45, çok pencereli yaklaşım)'),
        el('div', { class: 'w11-grid w11-three', style: 'gap:12px;margin-bottom:8px' }, BR.urgency_factors.map((f, i) =>
          el('div', { class: 'w11-note w11-note--accent' }, [el('b', {}, `${i + 1}. `), trx(f)]))),
        el('p', { class: 'w11-small' }, trx(BR.corroborating_windows)),
      ])), 'multi-window-card');

      const c3Wrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'burn-rate-alert' }, [winCard, multiCard]);
      const st_ = cue(api, status('Uyarıları ham bir CPU değerine değil, hizmet hedefine ve bir karara bağlayın'), 'outcome');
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
          ['CPU %82\'ye çıktı: bir sayının eşiği aşması nöbetçiyi çağırmalı mı?', 'warn'],
          ['Ham kaynak uyarılarında ne bir hizmet hedefi ne de açık bir eylem var', 'bad'],
          ['Eyleme dönüştürülebilir uyarı, Q-02 etkisini sıradaki tanı sorusuna bağlar', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) [...h.noisyCard.querySelectorAll('.w11-check')].forEach((n, i) => changePulse(api, n, i * 100));
        if (st === 2) { changePulse(api, h.actCard); glow(api, h.actCard, GREEN); }
      } else if (id === 'counterexamples') {
        show(h.ceCards[0], st >= 1);
        show(h.ceCards[1], st >= 2);
        const S = [
          ['İki vakada kaynak kullanımını kullanıcıların aldığı sonuçla karşılaştırın', 'warn'],
          ['Yüksek CPU (%88), %99,6 iyi rezervasyon → CPU uyarısı asılsız aciliyet yaratır', 'warn'],
          ['Düşük CPU (%22), %94 iyi rezervasyon → CPU uyarısı tıkanan depolamayı kaçırır', 'bad'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) { changePulse(api, h.ceCards[0]); glow(api, h.ceCards[0], AMBER); }
        if (st === 2) { changePulse(api, h.ceCards[1]); glow(api, h.ceCards[1], RED); }
      } else {
        show(h.winCard, st >= 1);
        show(h.multiCard, st >= 2);
        const S = [
          ['Tüketim hızı 2 iken “3,5 gün” gerçekte neyi ölçer, bakın', 'warn'],
          ['3,5 gün yeni bir 7 günlük pencere içindir; gösterilen pencere bütçeyi çoktan aştı', 'bad'],
          ['Aciliyeti etkiye, kalan bütçeye ve birbirini doğrulayan pencerelere göre belirleyin', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.winCard.querySelectorAll('.w11-bar').forEach((b, i) => growBar(api, b, 'left center', i * 140));
        if (st === 2) { changePulse(api, h.multiCard); glow(api, h.multiCard, AMBER); }
      }
    },
    print: [
      {
        title: 'Gürültülü kaynak uyarıları ve eyleme dönüştürülebilir, etkiye bağlı uyarı',
        condition: 'noisy-vs-actionable',
        state: 2,
        note: 'Hizmet hedefi ve karar içermeyen ham CPU ve bellek uyarılarını; Q-02\'yi, Rezervasyon hizmetini, birbirini doğrulayan tüketim pencerelerini ve sıradaki tanı kontrolünü belirten bir uyarıyla karşılaştırın.',
      },
      {
        title: 'Kaynak kullanımını Q-02\'den ayıran iki karşı örnek',
        condition: 'counterexamples',
        state: 2,
        note: 'Benzetimle üretilmiş karşı örnekler: CPU %88 iken %99,6 iyi rezervasyon (asılsız aciliyet); CPU %22 iken depolamada tıkanan, %94 iyi rezervasyon (gözden kaçan arıza).',
      },
      {
        title: 'Tüketim hızına bağlı uyarı: yeni pencere ve bütçesi harcanmış pencere',
        condition: 'burn-rate-alert',
        state: 2,
        principle: true,
        note: 'Sabit trafikte tüketim hızı 2, yeni bir 7 günlük bütçeyi 3,5 günde bitirir. Gösterilen 7 günlük kayıt (izin verilen 10 kötü olaya karşı 20), izin verilen sınırı çoktan aşmıştır. Aciliyeti etkiye, kalan bütçeye ve birbirini doğrulayan pencerelere dayandırın.',
      },
    ],
  };

  // ================================================================== Scene 8: learn-after-the-incident (Bridge)
  const learnScene = {
    id: 'learn-after-the-incident',
    role: 'bridge',
    heading: 'Açıklama bir günah keçisi bulmamalı, sistemi iyileştirmelidir',
    lead: 'Olguları hipotezlerden ayırın; her takip değişikliğini sorumlu bir role ve kanıta bağlayın.',
    principle: 'Bir kesintiden öğrenmek, onu ortaya çıkaran koşullarda sınanabilir iyileştirmeler yapmayı gerektirir.',
    principleShort: 'Sistemdeki koşulları, sorumlusu belli ve doğrulanabilir takip kontrolleriyle düzeltin.',
    conditions: [
      {
        id: 'causal-timeline',
        baseline: true,
        label: 'Kesintiyi ortaya çıkaran koşullar, gözlemler ve kararlar',
        short: 'Neden zinciri',
        states: [
          {
            caption: 'Hizmet geri geldi. Kesintinin nasıl geliştiğini kimseyi suçlamadan değerlendirin.',
            prompt: {
              question: '“Biri hata yaptı” demek neyi açıklamaz?',
              options: [
                'Dağıtım düğmesine kimin bastığını',
                'Hangi koruma ve geri bildirimin yetersiz kaldığını',
                'Hizmetin hangi dille yazıldığını',
              ],
            },
          },
          { caption: '**Neden zinciri:** sınanmamış haftalık görünüm yükü, tükenen havuz, hemen yapılan yeniden denemeler ve 200 ms\'lik ortalama birbirini etkiledi.' },
          { caption: '**Olgular ve açık hipotezler:** doğrulanmış ölçümleri, hâlâ iş yükü testi gerektiren fikirlerden ayrı tutun.' },
          { caption: 'Suçlamanın yerine sistemdeki koşulları koymak, onarıp sınayabileceğiniz somut koruma önlemlerini ortaya çıkarır.', principle: true },
        ],
      },
      {
        id: 'vague-vs-verifiable',
        label: 'İçi rahatlatan bir slogan ve sorumlusu belli, doğrulanabilir değişiklikler',
        short: 'Sınanabilir takip',
        states: [
          {
            caption: 'İçi rahatlatan bir sloganı, sınanabilir bir sistem değişikliğiyle karşılaştırın.',
            prompt: {
              question: 'Ekip, riskin gerçekten azaldığını hangi takip eylemiyle doğrulayabilir?',
              options: [
                'Sınırlı, beklemeli deneme ve kuyruk testi',
                'Depolamayı yakından izlemeyi hatırlatmak',
                'Gelecek dönem panolara dikkatle bakmak',
              ],
            },
          },
          { caption: '**Doğrulanamayan slogan:** “daha dikkatli olun” hiçbir koruma önlemini değiştirmez, bir rol atamaz ve başarısız olabilecek bir test içermez.' },
          { caption: '**Sınanabilir eşleme:** her eylem, tek bir sistem değişikliğini sorumlu bir rol ve somut doğrulama kanıtıyla eşleştirir.', principle: true },
        ],
      },
    ],
    setup(stage, api) {
      const tlCards = LRN.timeline.map((t, i) => cue(api, rv(card([
        title(`${i + 1}. ${trx(t.stage)}`),
        el('p', { class: 'w11-small' }, nb(trx(t.detail))),
      ], i === 3 ? 'is-ok' : '')), `causal-${i + 1}`));
      const tlRow = el('div', { class: 'w11-grid', style: 'grid-template-columns:repeat(4,minmax(0,1fr));gap:12px' }, tlCards);

      const factCard = cue(api, rv(card([
        title('Gözlenen olgular (pakette doğrulandı)'),
        el('ul', { class: 'w11-list' }, LRN.facts.map((f) => el('li', {}, [mark('ok'), el('span', {}, nb(trx(f)))]))),
      ], 'is-ok')), 'facts-card');
      const hypCard = cue(api, rv(card([
        title('Açık hipotezler (ek kanıt gerekli)'),
        el('ul', { class: 'w11-list' }, LRN.open_hypotheses.map((x) => el('li', {}, [mark('warn'), el('span', {}, nb(trx(x)))]))),
      ], 'is-focus')), 'hypotheses-card');
      const fhRow = el('div', { class: 'w11-grid w11-two', style: 'gap:14px' }, [factCard, hypCard]);
      const c1Wrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'causal-timeline' }, [tlRow, fhRow]);

      const vagueCard = cue(api, rv(card([
        title('İçi rahatlatan ama doğrulanamayan eylem'),
        el('p', { class: 'w11-big w11-bad', style: 'margin-bottom:8px' }, `“${trx(LRN.vague_action.text)}”`),
        el('div', { class: 'w11-grid w11-three', style: 'gap:10px' }, LRN.vague_action.gaps.map((g) =>
          el('div', { class: 'w11-note w11-note--bad' }, trx(g)))),
      ], 'is-bad')), 'vague-action');

      const actRows = LRN.verifiable_actions.map((a, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row' }, nb(trx(a.change))),
        el('td', { class: 'w11-nw' }, trx(a.owner_role)),
        el('td', { class: 'is-ok' }, nb(trx(a.verification))),
      ]), `action-${i + 1}`));
      const verCard = cue(api, rv(card([
        title('İyileştirmeden doğrulamaya eşleme'),
        el('table', { class: 'w11-table w11-table--tight', 'aria-label': 'Belirli sistem değişiklikleri, sorumlu roller ve doğrulama kanıtı' }, [
          thead(['Belirli sistem değişikliği', 'Sorumlu rol', 'Doğrulama kanıtı']),
          el('tbody', {}, actRows),
        ]),
      ], 'is-ok')), 'verifiable-actions');

      const c2Wrap = el('div', { class: 'w11-stack w11-stack--auto', 'data-cond': 'vague-vs-verifiable' }, [vagueCard, verCard]);
      const st_ = cue(api, status('Kişisel suçlamaya değil, koşullara ve sınanabilir düzeltmelere odaklanın'), 'outcome');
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
          ['Hizmet kararlı: “biri hata yaptı” sözü neyi açıklamadan bırakıyor?', 'warn'],
          ['2,4 sn\'lik beklemeyi ve yeniden deneme dalgasını dört etken birlikte yarattı', 'warn'],
          ['Gözlenen olgular, iş yükü kanıtı bekleyen açık hipotezlerden ayrı durur', 'ok'],
          ['Sistemle ilgili bulgular, doğrulayabileceğiniz sınanabilir koruma önlemlerine götürür', 'ok'],
        ][st];
        h.st_.set(S[0], S[1]);
        if (st === 1) h.tlCards.forEach((c, i) => changePulse(api, c, i * 95));
        if (st === 2) { changePulse(api, h.factCard); changePulse(api, h.hypCard, 120); }
        if (st === 3) glow(api, h.factCard, GREEN);
      } else {
        show(h.vagueCard, st >= 1);
        show(h.verCard, st >= 2);
        const S = [
          ['İçi rahatlatan bir sloganı somut, doğrulanabilir takip eylemleriyle karşılaştırın', 'warn'],
          ['“Daha dikkatli olun” hiçbir koruma önlemini değiştirmez ve bir doğrulama kontrolü içermez', 'bad'],
          ['Sorumlusu belli üç değişiklik doğrulama kontrolü taşır ve 12. haftaya aktarılır', 'ok'],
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
        title: 'Gözlenen olguları açık hipotezlerden ayıran, olgulara dayalı neden zinciri',
        condition: 'causal-timeline',
        state: 3,
        note: 'Sınanmamış iş yükü karışımını, havuzun tükenmesini (pool_waiting = 17), denetimsiz yeniden denemeleri ve yanıltıcı ortalamaları kimseyi suçlamadan birbirine bağlar; doğrulanmış olguları açık hipotezlerden ayrı tutar.',
      },
      {
        title: 'Doğrulanamayan sloganlara karşı iyileştirmeden doğrulamaya eşleme',
        condition: 'vague-vs-verifiable',
        state: 2,
        principle: true,
        note: 'Her takip eylemi, belirli bir sistem değişikliğini sorumlu bir rol ve somut doğrulama kanıtıyla eşleştirir (sınırlı yeniden deneme için kuyruk testi, çok pencereli Q-02 uyarısı için olay tekrarı ve yayından önce uyumluluk kontrolü).',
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
    heading: 'Güvenilir ve gözlemlenebilir sistemler için sekiz ilke',
    lead: 'Her ilke, kendi sahnesinde sınanan mekanizmayı özetler. Gösterimi yeniden görmek için bir kartı açın.',
    printRole: 'İlkeler',
    build(body, api) {
      const linkAttrs = (sc) => (api.record
        ? {
          class: 'w11-pcard', role: 'link', tabindex: '0', style: 'cursor:pointer',
          onclick: () => { location.hash = `#/${sc.id}`; },
          onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; },
        }
        : { class: 'w11-pcard', href: `#/${sc.id}` });

      const cards = el('div', { class: 'w11-pgrid' }, SCENES.map((sc, i) => cue(api, el('a', linkAttrs(sc), [
        el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`),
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
          el('span', { class: 'pc-short' }, `Kısaca: ${sc.principleShort}`),
          el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`),
        ]))),
      );
    },
  };

  // ================================================================== Page 12: Checks (verbatim Section 8 + transfer)
  const CHECKS = [
    { q: 'Verilen kayıtta gözlenen iyi olay oranı nedir?', a: '980 bölü 1.000, yani %98.' },
    { q: 'Örnekteki %99 hedefi, o pencerede kaç kötü olaya izin verir?', a: '1.000 olaydan 10\'una; hata bütçesi budur. Gözlenen kötü olay sayısı 20, yani tüketim hızı 2\'dir.' },
    { q: 'Tek bir isteğin zamanı nerede harcadığını bulmaya hangi sinyal yardım eder?', a: 'İlişkilendirilmiş bir iz, örneklemenin ve koda eklenen ölçümlerin izin verdiği ölçüde, sürenin gözlenen istek yolunun neresinde geçtiğini gösterebilir.' },
    { q: 'Yüksek bir CPU değeri neden tek başına acil bir uyarıyı haklı çıkarmayabilir?', a: 'Önemi yalnızca sayıya değil, kullanıcı etkisine, kapasite riskine ve yapılabilecek bir müdahaleye bağlıdır.' },
    { q: 'Geçmiş kayıttaki tüketim hızı örneği, şu anda ne kadar bütçe kaldığını söyler mi?', a: 'Hayır. Kalan bütçe, güncel pencereye ve gözlemlere bağlıdır; 3,5 günlük hesap yeni bir pencere ve sabit bir hız varsayar.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];

  const checks = {
    kind: 'page',
    id: 'checks',
    heading: 'Altı kontrol: her cevabı açmadan önce karar verin',
    lead: 'Önce akıl yürütmenizi verilen değerler üzerinde sınayın. 6. soru, aynı ilkeyi oda rezervasyonunun dışında uygular.',
    printRole: 'Kontroller ve cevapları',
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
    ['Kapsamdaki olay (eligible event)', 'Saymadan önce tanımlanan SLO kapsamına giren istek.'],
    ['İyi olay (good event)', 'Kapsamda olan, hem doğruluk hem süre vaadini karşılayan istek.'],
    ['Hizmet düzeyi göstergesi (SLI)', 'Kapsamdaki olayların iyi olan kısmının gözlenen oranı.'],
    ['Hizmet düzeyi hedefi (SLO)', 'Belirli bir pencere için hedeflenen iyi olay oranı (burada 7 günde %99).'],
    ['Hata bütçesi (error budget)', 'SLO\'nun izin verdiği kötü olaylar (burada 1.000 olayda 10).'],
    ['Tüketim hızı (burn rate)', 'Gözlenen kötü olay oranının, hata bütçesinin izin verdiği orana bölümü.'],
    ['En yakın sıra yöntemi (nearest-rank)', 'p95 için, sıralı değerlerde ceil(0.95 × n) sırasındaki değer.'],
    ['Metrik (metric)', 'Zaman içinde toplulaştırılmış sayısal ölçüm (belirtiyi gösterir).'],
    ['İz (trace)', 'Tek bir isteğin bileşenler boyunca süresi ölçülmüş aralıkları (beklemenin yerini gösterir).'],
    ['Yapılandırılmış günlük (structured log)', 'İstek kimliğiyle ilişkilendirilmiş, arındırılmış olay kaydı (nedenini açıklar).'],
    ['Profil (profile)', 'Yürütmeden örnek alarak fonksiyonların içindeki pahalı hesaplamayı bulma.'],
    ['Yeniden denemenin yükü katlaması (retry amplification)', 'Fazladan denemelerin, aynı sınırlı kapasite için ilk denemelerle yarışması.'],
    ['Devre kesici (circuit breaker)', 'Sağlıksız bir bağımlılığı çağırmayı geçici olarak ve bilerek reddetme.'],
    ['Yük atma (load shedding)', 'Kabul edilmiş istekleri korumak için fazla ya da zorunlu olmayan işi bırakma.'],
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

  const PRACTICE = 'OpenTelemetry günlükleri, metrikleri ve izleri toplar; Prometheus metrikleri saklar ve uyarı kurallarını değerlendirir; Grafana gösterge panoları çizer; Jaeger tek tek izleri gösterir.';
  const CARRIED = [
    'Kodu geri almayı engelleyen durum uyumluluğu sınırı.',
    'Kesintinin sınanabilir takip kontrolleri ve sorumlu roller.',
    'Q-01, Q-02 ve R-01\'den R-04\'e kadar rezervasyonun değişmez kuralları.',
  ];
  const HANDOFF = 'Yararlı bir sistem, insanların güvendiği davranışı kaybetmeden nasıl değişebilir?';

  const sources = {
    kind: 'page',
    id: 'sources',
    heading: 'Kesinti anlaşıldı. Sistem nasıl güvenle evrilir?',
    lead: '12. hafta, uyumluluk sınırını ve kesintiden çıkan dersleri bakıma ve güvenli evrime taşır.',
    printRole: 'Devir, araçlar, terimler ve kaynaklar',
    build(body, api) {
      const left = el('div', { class: 'w11-stack w11-stack--auto' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:25px;padding:16px 20px' }, [
          el('span', { class: 'muted', style: 'font-size:19px;display:block;margin-bottom:6px' }, '12. hafta bu soruyla başlıyor:'),
          HANDOFF,
        ]), 'handoff'),
        cue(api, card([
          title('12. haftaya taşınanlar'),
          list(CARRIED, { class: 'w11-small', style: 'display:flex;flex-direction:column;gap:6px' }),
        ]), 'carried-forward'),
        cue(api, card([
          title('Uygulamada · 2026 yılından örnekler'),
          el('p', { class: 'w11-small' }, PRACTICE),
        ]), 'in-practice'),
      ]);

      const right = cue(api, card([
        title('11. haftanın birincil kaynakları'),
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
          el('h3', {}, '12. hafta bu soruyla başlıyor'),
          el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF),
          el('h3', {}, 'Taşınanlar'),
          list(CARRIED),
          el('h3', {}, 'Uygulamada · 2026 yılından örnekler'),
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
    week: 11,
    file: FILE,
    title: 'Güvenilirlik, gözlemlenebilirlik ve performans değerlendirmesi',
    question: WEEK_Q,
    coverLead: '11. ders için öğrenci notları. Bir hedefi ve tüketim hızını hesaplamadan önce kapsamdaki ve iyi olayları tanımlayın; gecikme dağılımlarını en yakın sıra yöntemiyle p95 üzerinden inceleyin; metrikleri, izleri ve arındırılmış günlükleri istek kimliğiyle ilişkilendirin; rakip hipotezleri ayırt edici gözlemlerle sınayın; yeniden denemeleri bekleme ve devre kesiciyle sınırlayın; etkiyi hemen azaltmayı neden araştırmasından ayırın; eyleme dönüştürülebilir uyarılar tasarlayın ve kesintileri doğrulanabilir sistem iyileştirmelerine dönüştürün.',
    coverNote: 'Campus Rooms kurgusal bir öğretim örneğidir. 1.000 isteklik kaydı, gecikme veri kümeleri, ilişkilendirilmiş gözlem paketi, yeniden deneme modeli ve iş yükü karşı örnekleri benzetimle üretilmiş öğretim verileridir; canlı bir hizmette ölçüm yapıldığı anlamına gelmez. Kod, Python benzeri sözde koddur.',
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
