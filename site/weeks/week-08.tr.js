/* Week 08. Original teaching data: plan/assets/demo-fixtures.json, anchors w08/*.
   The frozen shared shell owns navigation, state, recording mode and print.
   Each motion follows an operated step and leaves a readable, deterministic state.

   Turkish edition (week-08.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads window.CAMPUS_ROOMS_FIXTURES_TR
   (assets/fixtures/demo-fixtures.tr.js and assets/fixtures/tr/week-08.js);
   comparisons, lookups, cue names and the self-checks keep using the English
   fixture values. Terms: notes/week-08.tr-terminology.md. */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  // Turkish case mapping: i ↔ İ and ı ↔ I
  const upperFirst = (str) => str.charAt(0).toLocaleUpperCase('tr') + str.slice(1);
  const lowerFirst = (str) => str.charAt(0).toLocaleLowerCase('tr') + str.slice(1);
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  const { el, s, text, arrow } = window.VC;
  const A = F.anchors, C = F.case;
  const FE = A['w08/friendly-example'], PT = A['w08/partition-the-inputs'], SC = A['w08/choose-test-scope'];
  const OR = A['w08/oracle-independence'], PR = A['w08/properties-and-counterexamples'], CV = A['w08/coverage-and-mutation'];
  const RO = A['w08/repeatable-observation'], TF = A['w08/testing-as-feedback'], AI13 = A['w13/shared-assumption'];
  const FILE = 'week-08.tr.html', WEEK_Q = 'Hangi kontroller varsayımlarımızı yalnızca tekrarlamak yerine gerçekten sınar?';
  const TRANSFER = F.transfer_checks.w08, ARI = C.users[0], OP = FE.opening;
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const focus = (node, on) => node.classList.toggle('is-focus', !!on);
  const title = (str) => el('div', { class: 'w8-title' }, str);
  const card = (children, cls = '') => el('div', { class: `card w8-card ${cls}` }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const printApi = { cue: (node) => node, motion: false };
  const verdict = (ok) => (ok ? 'Kabul' : 'Ret');
  const list = (items, attrs = {}) => el('ul', attrs, items.map((t) => el('li', {}, t)));
  const mark = (ok) => el('span', { class: `w8-mark ${ok ? 'is-ok' : 'is-bad'}`, 'aria-hidden': 'true' }, ok ? '✓' : '×');
  const snip = (holder, prefix) => holder.snippets.find((x) => x.name.startsWith(prefix));
  const answer = (snippet, ...args) => snippet.cases.find((c) => JSON.stringify(c.args) === JSON.stringify(args)).expected;
  const clock = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
  const interval = (str) => { const m = str.match(/\[(\d\d):(\d\d),(\d\d):(\d\d)\)/); return [Number(m[1]) * 60 + Number(m[2]), Number(m[3]) * 60 + Number(m[4])]; };
  function status(str, kind = 'warn') {
    const node = el('div', { class: `w8-status w8-status--${kind}`, role: 'status' }, [el('span', { class: 'w8-symbol', 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : '?'), el('span', {}, str)]);
    // Only the kind changes: reveal classes (rv, is-shown) stay on the node.
    node.set = (txt, k) => { ['ok', 'bad', 'warn'].forEach((x) => node.classList.toggle(`w8-status--${x}`, x === k)); node.children[0].textContent = k === 'ok' ? '✓' : k === 'bad' ? '×' : '?'; node.children[1].textContent = txt; };
    return node;
  }
  const KW = new Set(['def', 'return', 'if', 'and', 'or', 'not', 'True', 'False', 'None', 'in', 'for', 'else', 'from', 'import', 'assert']);
  function colored(src) {
    const hash = src.indexOf('#');
    const [head, tail] = hash >= 0 ? [src.slice(0, hash), src.slice(hash)] : [src, ''];
    const nodes = head.split(/("[^"]*"|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b|\s+|[^\sA-Za-z0-9_"]+)/).filter(Boolean).map((t) =>
      (t.startsWith('"') ? el('span', { class: 'str' }, t) : /^\d+$/.test(t) ? el('span', { class: 'num' }, t) : KW.has(t) ? el('span', { class: 'kw' }, t) : document.createTextNode(t)));
    if (tail) nodes.push(el('span', { class: 'cm' }, tail));
    return nodes;
  }
  /** Spoken names of the code boxes; the name itself is the cue prefix. */
  const CODE_LABELS = { 'check-code': 'Kontrolün kodu', 'read-a-check': 'Örnek kontrol', regression: 'Gerileme kontrolünün kodu', 'helper-code': 'Yardımcı fonksiyonun kodu', 'self-check': 'Kendini doğrulayan kontrolün kodu', 'independent-check': 'Bağımsız kontrolün kodu', 'code-under-test': 'Test edilen kod', 'waiting-code': 'Bekleyen kontrolün kodu', 'injected-code': 'Kasıtlı hata kontrolünün kodu', code: 'Kod', 'focused-check': 'Odaklı kontrolün kodu' };
  function code(api, src, name, small = false) {
    const root = el('div', { class: `w8-code${small ? ' w8-code--small' : ''}`, role: 'group', 'aria-label': CODE_LABELS[name] || name });
    root.setCode = (source) => {
      root.replaceChildren(...source.split('\n').map((ln, i) => cue(api, el('div', { class: 'w8-line' }, [el('span', { class: 'w8-ln', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'w8-src' }, ln ? colored(ln) : ' ')]), `${name}-line-${i + 1}`)));
    };
    root.setCode(src);
    root.focusLines = (lines) => [...root.children].forEach((row, i) => focus(row, lines.includes(i + 1)));
    root.ranLines = (lines) => [...root.children].forEach((row, i) => row.classList.toggle('is-ran', lines.includes(i + 1)));
    root.badLines = (lines) => [...root.children].forEach((row, i) => row.classList.toggle('is-bad', lines.includes(i + 1)));
    return root;
  }
  function diff(api, before, after, name) {
    return el('div', { class: 'w8-diff', role: 'group', 'aria-label': 'Fark (diff): eksi bir satırı çıkarır, artı bir satır ekler' }, [
      cue(api, el('div', { class: 'w8-diff-row w8-diff-row--remove' }, [el('span', { class: 'w8-diff-sign' }, '−'), el('span', { class: 'w8-diff-source' }, before)]), `${name}-removed`),
      cue(api, el('div', { class: 'w8-diff-row w8-diff-row--add' }, [el('span', { class: 'w8-diff-sign' }, '+'), el('span', { class: 'w8-diff-source' }, after)]), `${name}-added`),
    ]);
  }
  function glow(api, node, color = '255,209,102') {
    if (api.motion) api.animate(node, [{ filter: `drop-shadow(0 0 0 rgba(${color},0))` }, { filter: `drop-shadow(0 0 16px rgba(${color},.8))` }, { filter: `drop-shadow(0 0 0 rgba(${color},0))` }], { duration: 900, easing: 'ease-out' });
  }
  const GREEN = '111,220,154', RED = '255,139,123';
  function changePulse(api, node, delay = 0) {
    if (api.motion) api.animate(node, [{ opacity: 0.3, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 460, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }
  // Carry a copy of a value from one element to another inside a positioned root. The final state is
  // already rendered, so cancelling the motion or stepping back loses no information.
  function fly(api, root, token, from, to, opts = {}) {
    if (!api.motion) return;
    const r = root.getBoundingClientRect(), k = r.width / (root.offsetWidth || r.width) || 1;
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const fx = (a.left - r.left) / k + (opts.fromX || 10), fy = (a.top - r.top) / k + (opts.fromY || 6);
    const tx = (b.left - r.left) / k + (opts.toX || 10), ty = (b.top - r.top) / k + (opts.toY || 6);
    if (opts.label != null) token.textContent = opts.label;
    api.animate(token, [{ transform: `translate(${fx}px,${fy}px)`, opacity: 0 }, { transform: `translate(${fx}px,${fy}px)`, opacity: 1, offset: 0.12 }, { transform: `translate(${tx}px,${ty}px)`, opacity: 1, offset: 0.85 }, { transform: `translate(${tx}px,${ty}px)`, opacity: 0 }], { duration: opts.duration || 950, delay: opts.delay || 0, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  // Count a value from one number to another over a short time; the final value is applied at once when motion is off.
  function tween(api, from, to, ms, apply) {
    if (!api.motion || from === to) { apply(to); return; }
    let t0 = null;
    const frame = (t) => { if (t0 == null) t0 = t; const p = Math.min(1, (t - t0) / ms), e = 1 - (1 - p) ** 3; apply(from + (to - from) * e); if (p < 1) api.raf(frame); };
    apply(from); api.raf(frame);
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
  const ruleBar = (api, name) => cue(api, el('div', { class: 'w8-rule' }, [el('span', { class: 'w8-rule-id' }, FE.rule.id), el('span', {}, trx(FE.rule.text))]), name);

  // ------------------------------------------------------------------ Opening
  const S1 = { exclusive: snip(FE, 'incorrect'), inclusive: snip(FE, 'correct'), no_limit: snip(FE, 'overcorrected') };
  const required = (n) => answer(S1.inclusive, n);
  const opening = {
    kind: 'page', id: 'opening', heading: `Kontrol yeşil. ${ARI.name}’nin rezervasyonu neden reddedildi?`,
    lead: `Kontrol geçti, her satır çalıştı ve kural yayına alındı. Sonra ${ARI.name}, izin verilen en uzun süreyi istedi.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      const rule = ruleBar(api, 'requirement');
      const check = cue(api, code(api, OP.check_code, 'check-code'), 'shipped-check');
      const bar = el('div', { class: 'w8-runbar' }, el('i'));
      const report = cue(api, status('Henüz çalıştırılmadı'), 'check-report');
      const lines = cue(api, rv(el('div', { class: 'w8-note w8-note--ok' }, `${trx(OP.lines)}. Burada yanlış görünen hiçbir şey yok.`)), 'lines-executed');
      const runBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w8-action' }, 'Kontrolü çalıştır'), 'run-check');
      const tryBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w8-action', disabled: true }, `${ARI.name} adına ${OP.request.minutes} dakika rezerve et`), 'try-request');
      const answerNote = cue(api, rv(el('div', { class: 'w8-note w8-note--warn' }, `Kontrol 60 dakika için doğruyu söyledi. Ona ${OP.request.minutes} dakikayı kimse sormadı.`)), 'finding');
      const left = el('div', { class: 'w8-stack' }, [rule,
        card([title('Yayına alınan kontrol'), check, el('div', { style: 'height:10px' }), bar]), report, lines,
        el('div', { style: 'display:flex;gap:14px' }, [runBtn, tryBtn]), answerNote,
        el('p', { class: 'w8-small' }, 'Campus Rooms kurgusaldır. Bu dersteki her sonuç, kendiniz de kontrol edebileceğiniz küçük bir örnekten gelir.')]);
      const duration = el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Süre'), el('span', { class: 'v' }, `${OP.request.minutes} dakika`)]);
      const message = cue(api, el('div', { class: 'w8-screen-msg' }, [el('small', {}, 'Mesaj'), el('span', {}, trx(OP.message))]), 'screen-message');
      const result = cue(api, status('Henüz gönderilmedi'), 'screen-result');
      const screen = cue(api, window.VC.browser({ who: `${ARI.name} (${ARI.id})`, url: 'campus-rooms.example/book', cls: 'w8-screen', body: [
        el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Oda'), el('span', { class: 'v' }, OP.request.room)]),
        el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Saat'), el('span', { class: 'v' }, `${OP.request.start}–${OP.request.end}`)]),
        duration, message, el('span', { class: 'w8-fake-btn', 'aria-hidden': 'true' }, 'Rezerve et'), result] }), 'booking-screen');
      const question = card([title('Cevabı görmeden karar ver'), el('p', { class: 'w8-big', style: 'font-size:25px' }, `Kontrol yeşil. ${ARI.name}’nin ${OP.request.minutes} dakikalık rezervasyonu kabul edilecek mi?`)]);
      const token = el('div', { class: 'w8-flying', 'aria-hidden': 'true' });
      body.append(el('div', { class: 'w8-grid', style: 'grid-template-columns:minmax(0,1fr) 590px;gap:26px;height:100%' }, [left, el('div', { class: 'w8-stack' }, [question, el('div', { class: 'w8-title', style: 'margin:4px 0 -6px' }, `${ARI.name} ne görüyor?`), screen])]), token);
      const render = (st) => {
        body.dataset.state = String(st);
        bar.classList.toggle('is-on', st >= 1);
        report.set(st >= 1 ? `${trx(OP.report)}: duration_ok(60) True döndürdü` : 'Henüz çalıştırılmadı', st >= 1 ? 'ok' : 'warn');
        show(lines, st >= 1); show(answerNote, st >= 2);
        result.set(st >= 2 ? `${trx(OP.outcome)}: ${OP.request.minutes} dakika` : st ? 'Gönderilmeye hazır' : 'Henüz gönderilmedi', st >= 2 ? 'bad' : 'warn');
        duration.classList.toggle('is-bad', st >= 2);
        runBtn.disabled = st >= 1; tryBtn.disabled = st !== 1;
        if (st === 1) glow(api, report, GREEN);
        if (st === 2) { glow(api, result, RED); fly(api, body, token, duration, result, { label: `${OP.request.minutes}`, fromX: 380, fromY: 4, toX: 60, toY: 8 }); }
      };
      runBtn.addEventListener('click', () => render(1)); tryBtn.addEventListener('click', () => render(2));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('p', {}, `R-02: ${trx(FE.rule.text)} Tek kontrol şuydu: “${OP.check_code}”.`),
        el('div', { class: 'print-columns', style: 'margin:14px 0' }, [
          el('div', {}, [title('Koşum'), el('p', {}, `${trx(OP.report)}. ${trx(OP.lines)}.`)]),
          el('div', {}, [title(`${ARI.name} ne görüyor?`), el('p', {}, `${OP.request.room}, ${OP.request.start}–${OP.request.end}, ${OP.request.minutes} dakika. Ekranda “${trx(OP.message)}” yazıyor ve gelen yanıt şu: ${trx(OP.outcome)}.`)])]),
        el('p', {}, `Tahmin: kontrol yeşil olduğuna göre ${OP.request.minutes} dakikalık rezervasyon kabul edilecek mi? Reddedilir. Kontrol 60 dakika için doğruyu söyledi, ama ona ${OP.request.minutes} dakika hiç sorulmadı.`),
        el('div', { class: 'print-note' }, 'Dersin geri kalanı iki şeyi soruyor: bir kontrol size ne söyleyebilir ve hangi kontroller bu kodu gerçekten sınardı?'));
    },
  };

  const OUTCOMES = [   // plan Section 2
    'Belirtilen bir kuraldan olağan, sınır ve geçersiz test durumları türetmek.',
    'Bir kontrol için uygun kapsamı seçmek ve neyi incelemeden bıraktığını açıklamak.',
    'Kodu çalıştırmayı, amaçlanan sonucu doğrulamaktan ayırt etmek.',
    'Bir özelliği ve bir test takımının küçük bir mutasyonla nasıl sınandığını açıklamak.',
    'Ortak varsayımları, denetlenmeyen girdileri ve kararsız gözlemleri tanımak.',
  ];
  const RULES = [['R-01', 'Aynı oda için çakışan onaylanmış rezervasyon olamaz. [10:00,11:00) ile [11:00,12:00) bitişiktir ve bitişik rezervasyonlara izin verilir.'], ['R-02', 'Bir rezervasyon 30 ile 120 dakika arasında sürer; iki sınır da dâhildir.'], ['R-03', 'Kendinize ait, gelecekteki onaylanmış bir rezervasyonu iptal edebilirsiniz.'], ['R-04', 'Bildirim başarısız olsa da onaylanmış bir rezervasyon onaylı kalır.']];
  const outcomes = {
    kind: 'page', id: 'outcomes', heading: 'Kurallar elinizde. Arkalarındaki kanıt ne kadar sağlam?',
    lead: '2. hafta gereksinimleri kontrollere bağladı. 7. hafta bu kontrolleri inceledi. Şimdi sıra kontrollerin kendisini sınamakta.', printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, t)]), `outcome-${i + 1}`));
      body.append(el('div', { class: 'w8-grid', style: 'grid-template-columns:680px minmax(0,1fr);gap:26px;height:100%' }, [
        el('ol', { class: 'outcome-list' }, rows), el('div', { class: 'w8-stack' }, [
          cue(api, card([title('Test edeceğiniz kurallar'), ...RULES.map(([k, v], i) => cue(api, el('p', { class: 'w8-small', style: 'margin-bottom:7px' }, [el('b', { class: 'w8-mono', style: 'color:var(--accent-strong)' }, `${k}  `), v]), `rule-${i + 1}`))]), 'rules'),
          cue(api, card([title('Bir kontrol nasıl okunur?'), code(api, FE.assert_reading.code, 'read-a-check'), el('p', { class: 'w8-small', style: 'margin-top:8px' }, trx(FE.assert_reading.plain))]), 'how-to-read'),
          cue(api, el('div', { class: 'w8-note' }, '[başlangıç,bitiş) gösterimi, 1. haftada olduğu gibi, başlangıcın dâhil olduğunu, bitişin ise dâhil olmadığını belirtir.'), 'half-open'),
          card([title('Bu dersin sorusu'), el('p', { class: 'w8-big' }, WEEK_Q)]),
        ]),
      ]));
    },
    print(body) { body.append(el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), list(OUTCOMES), el('h3', {}, 'Test edilen kurallar'), list(RULES.map(([k, v]) => `${k}: ${v}`)), el('h3', {}, 'Bir kontrol nasıl okunur?'), el('p', {}, `${FE.assert_reading.code}. ${trx(FE.assert_reading.plain)}`)); },
  };

  // ------------------------------------------------------------------ 1. A friendly example and the boundary it hides
  const WALK = FE.walk, upTo = (n) => WALK.slice(0, WALK.indexOf(n) + 1);
  const S1_CFG = {
    exclusive: { under: 'exclusive', other: 'inclusive', otherFrom: 2, seen: [[], [60], [60], upTo(31), upTo(119), upTo(119), upTo(120), upTo(121)] },
    inclusive: { under: 'inclusive', other: 'exclusive', otherFrom: 1, seen: [[], upTo(119), upTo(120), upTo(121)] },
    'no-limit': { under: 'no_limit', other: 'inclusive', otherFrom: 1, seen: [[], upTo(119), upTo(120), upTo(121)] },
  };
  const opParts = (display) => { const m = display.match(/^(30 <= minutes)(?: (<=?) (120))?$/); return [m[1] + (m[2] ? ' ' : ''), m[2] || '', m[3] ? ` ${m[3]}` : '']; };
  const friendly = {
    id: 'friendly-example', role: 'anchor', heading: 'Altmış dakika geçiyor. Kural doğru mu uygulanmış?',
    lead: 'Süre kartlarını karşılaştırma ifadesinden birer birer geçirin ve her yanıtı R-02’ye göre değerlendirin.',
    principle: 'Test durumları, makul görünen yanlış davranışı amaçlanan davranıştan ayırt etmelidir.',
    principleShort: 'Doğruyu, doğruya çok yakın olandan ayıran durumu seçin.',
    conditions: [
      { id: 'exclusive', baseline: true, label: 'Yayındaki kod: üst sınırdaki karşılaştırma <', short: 'Yayındaki kod', states: [
        { caption: 'Kural R-02’dir; test edilen kod ise bu karşılaştırmadır. Henüz hiçbir şey çalıştırılmadı.', prompt: { question: '60 dakikalık bir istek geçiyor. Kural doğru uygulanmış mı?', options: ['Evet: kontrol yeşil', 'Henüz bilinmiyor: tek bir örnek diğer süreleri açık bırakır', 'Hayır: 60 reddedilmeli'] } },
        { caption: '**60 dakika kabul ediliyor.** R-02 de aynı şeyi söylüyor, bu yüzden kontrol yeşil.' },
        { caption: '**<= 120** ile biten ikinci bir karşılaştırma deneyin. O da 60’ı kabul ediyor. Bu tek örnek **ikisini birbirinden ayıramıyor**.' },
        { caption: 'Alt sınırda ilerleyin: **29 reddediliyor; 30 ve 31 kabul ediliyor.** Her yanıt hâlâ R-02 ile uyuşuyor.' },
        { caption: '**119 kabul ediliyor.** Hâlâ uyuşmazlık yok ve üst sınıra bir dakika kaldı.' },
        { caption: 'Sıradaki kart 120: R-02’nin izin verdiği son değer.', prompt: { question: 'Test edilen kod < 120 kullanıyor. 120 için ne yanıt verir?', options: ['Kabul: R-02’ye 120 dâhildir', 'Odaya göre değişir', 'Ret: karşılaştırma 120’yi dışarıda bırakır'] } },
        { caption: '**120 reddediliyor; R-02 ise kabul diyor.** Tek bir karakter, yani **<=** yerine **<**, kuralın izin verdiği en uzun rezervasyonu reddediyor.' },
        { caption: '**121 reddediliyor** ve bu kısım doğru. Yalnızca bir satır uyuşmuyor; onu da ancak sınırdaki bir durum bulabilirdi.', principle: true },
      ] },
      { id: 'inclusive', label: 'Yalnızca karşılaştırma değişiyor: üst sınırdaki karşılaştırma <=', short: '120 dâhil', states: [
        { caption: 'Tek bir karakteri değiştirin ve aynı kartları çalıştırın.', prompt: { question: 'Artık <= kullanılıyor. Düzeltmenin üst sınırı koruduğunu hangi iki durum gösterir?', options: ['120 ve 121', '60 ve 119', '29 ve 30'] } },
        { caption: 'Sınırın altındaki her kart önceki yanıtı veriyor.' },
        { caption: '**120 artık kabul ediliyor.** Uyuşmazlık ortadan kalktı.' },
        { caption: '**121 hâlâ reddediliyor.** Düzeltme uç değeri geri getirdi ve sınırı korudu.', principle: true },
      ] },
      { id: 'no-limit', label: 'Fazla ileri giden bir düzeltme: üst sınırdaki karşılaştırma kaldırılmış', short: 'Üst sınır yok', states: [
        { caption: 'Birinin hatayı, üst sınırdaki karşılaştırmayı silerek düzelttiğini varsayın.', prompt: { question: 'Üst sınırdaki karşılaştırma artık yok. 120 kartı bunu yakalar mı?', options: ['Evet: daha önce başarısız olan kart oydu', 'Hayır: 120 iki durumda da kabul edilir; bunu yalnızca 121 yakalar', 'Evet: başarısız olan herhangi bir kart bunu yakalar'] } },
        { caption: 'Sınırın altında hiçbir şey değişmiyor.' },
        { caption: '**120 kabul ediliyor.** Yalnızca buna bakılırsa bu sürüm düzelmiş görünür.' },
        { caption: '**121 kabul ediliyor; R-02 ise ret diyor.** 120 ile 121 birlikte, dâhil olan bir üst sınırı hiç üst sınır olmamasından ayırır.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const rule = ruleBar(api, 'requirement');
      const svg = window.VC.svg(1264, 226, { label: 'Süre kartları bir karşılaştırmadan geçip Kabul ya da Ret bölmesine gidiyor', uid: api.uid });
      svg.classList.add('w8-belt'); cue(api, svg, 'belt');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      add(text(8, 62, 'DENENECEK SÜRELER', { class: 'w8-belt-label' }));
      const tray = (y, label, kind, name) => add(s('g', { class: `w8-tray w8-tray--${kind}` }, [s('rect', { x: 890, y, width: 374, height: 104, rx: 14 }), text(906, y + 24, label)]), name);
      tray(4, 'KABUL', 'ok', 'tray-accepted'); tray(118, 'RET', 'bad', 'tray-rejected');
      const pred = (y, label, name) => {
        const tspans = [s('tspan', {}), s('tspan', { class: 'w8-op' }), s('tspan', {})];
        const g = add(s('g', { class: 'w8-pred' }, [s('rect', { x: 430, y, width: 430, height: 96, rx: 14 }), text(450, y + 26, label, { class: 'w8-pred-k' }), s('text', { x: 450, y: y + 66, class: 'w8-pred-c' }, tspans)]), name);
        g.setDisplay = (display) => opParts(display).forEach((part, i) => { tspans[i].textContent = part; });
        return g;
      };
      const predA = pred(4, 'TEST EDİLEN KOD', 'comparison-under-test'), predB = pred(118, 'İKİNCİ KARŞILAŞTIRMA', 'second-comparison');
      predB.classList.add('rv');
      const nums = WALK.map((n, i) => {
        const g = s('g', { class: 'w8-num' }, [s('rect', { width: 52, height: 44, rx: 9 }), text(26, 30, String(n))]);
        cue(api, add(g), `card-${n}`);
        return { n, g, home: [8 + i * 58, 80], pos: null };
      });
      const rows = WALK.slice().sort((a, b) => a - b).map((n) => {
        const cells = [el('th', { scope: 'row', class: 'w8-mono' }, String(n)), el('td', {}), el('td', {}), el('td', {}), el('td', {})];
        return { n, cells, tr: cue(api, el('tr', {}, cells), `row-${n}`) };
      });
      const headUnder = el('th', { class: 'w8-mono' }), headOther = el('th', { class: 'w8-mono' });
      const table = el('table', { class: 'w8-table w8-table--tight', 'aria-label': 'Her sürenin R-02’ye ve iki karşılaştırmaya göre sonucu' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Dakika'), el('th', {}, 'R-02’ye göre'), headUnder, headOther, el('th', {}, 'Kod R-02 ile uyuşuyor mu?')])), el('tbody', {}, rows.map((r) => r.tr))]);
      const tally = cue(api, status('Henüz hiçbir kart çalıştırılmadı.'), 'tally');
      stage.append(el('div', { class: 'w8-stack', style: 'gap:9px' }, [rule, svg, cue(api, card([table], ''), 'boundary-table'), tally]));
      return { predA, predB, nums, rows, headUnder, headOther, tally };
    },
    render(h, v, api) {
      const cfg = S1_CFG[v.conditionId], st = v.state, seen = cfg.seen[st], under = S1[cfg.under], other = S1[cfg.other];
      const prev = st > 0 ? cfg.seen[st - 1] : [], fresh = seen.filter((n) => !prev.includes(n));
      h.predA.setDisplay(FE.display[cfg.under]);
      h.predB.setDisplay(FE.display[cfg.other]);
      const showOther = st >= cfg.otherFrom;
      show(h.predB, showOther);
      const badNow = seen.some((n) => answer(under, n) !== required(n));
      h.predA.classList.toggle('is-bad', badNow); h.predA.classList.toggle('is-ok', v.conditionId === 'inclusive' && st >= 2);
      h.headUnder.textContent = FE.display[cfg.under];
      h.headOther.textContent = showOther ? FE.display[cfg.other] : '';
      let accepted = 0, rejected = 0, stagger = 0;
      const next = v.conditionId === 'exclusive' && st === 5 ? 120 : null;
      h.nums.forEach((card_) => {
        const done = seen.includes(card_.n), res = done ? answer(under, card_.n) : null;
        const pos = !done ? card_.home : res ? [902 + 60 * accepted++, 40] : [902 + 60 * rejected++, 154];
        const wrong = done && res !== required(card_.n);
        const from = card_.pos; card_.pos = pos;
        card_.g.setAttribute('transform', `translate(${pos[0]} ${pos[1]})`);
        card_.g.classList.toggle('is-accepted', done && res); card_.g.classList.toggle('is-rejected', done && !res); card_.g.classList.toggle('is-wrong', wrong); card_.g.classList.toggle('is-next', card_.n === next);
        if (api.motion && from && (from[0] !== pos[0] || from[1] !== pos[1])) {
          const t = (p) => ({ transform: `translate(${p[0]}px,${p[1]}px)` });
          const forward = fresh.includes(card_.n);
          api.animate(card_.g, forward ? [t(from), { ...t([620, 34]), offset: 0.5 }, t(pos)] : [t(from), t(pos)], { duration: forward ? 900 : 520, delay: forward ? stagger++ * 300 : 0, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
        }
      });
      h.rows.forEach((row) => {
        const done = seen.includes(row.n), res = done ? answer(under, row.n) : null, req = required(row.n), agree = res === req;
        row.cells[1].textContent = done ? verdict(req) : '';
        row.cells[2].textContent = done ? verdict(res) : '';
        row.cells[2].className = done ? (res ? 'w8-ok' : 'w8-bad') : '';
        row.cells[3].textContent = done && showOther ? verdict(answer(other, row.n)) : '';
        row.cells[4].replaceChildren(...(done ? [mark(agree), agree ? 'Evet' : 'Hayır'] : []));
        row.tr.classList.toggle('is-bad', done && !agree);
      });
      const wrongCount = seen.filter((n) => answer(under, n) !== required(n)).length;
      h.tally.set(seen.length ? `${WALK.length} karttan ${seen.length} tanesi çalıştırıldı. R-02 ile uyuşmayan: ${wrongCount}` : 'Henüz hiçbir kart çalıştırılmadı.', !seen.length ? 'warn' : wrongCount ? 'bad' : 'ok');
      const hit = h.nums.filter((c) => fresh.includes(c.n) && answer(under, c.n) !== required(c.n));
      if (hit.length) { glow(api, hit[0].g, RED); glow(api, h.predA, RED); }
      if (st === 2 && v.conditionId === 'exclusive') glow(api, h.predB, GREEN);
    },
    print: [
      { title: 'Yayındaki kod: bir satır uyuşmuyor', condition: 'exclusive', state: 7, principle: true, caption: '60 dakikalık istek iki karşılaştırmadan da geçer, bu yüzden bu örnek onları birbirinden ayıramaz. 120 için yayındaki karşılaştırma Ret yanıtını verir, R-02 ise Kabul der.', note: 'Kural 30 ile 120 dakika arasıdır; iki sınır da dâhildir. Yayındaki koşul 30 <= minutes < 120, doğru koşul ise 30 <= minutes <= 120 ifadesidir. Tablo, ilk uyumlu örneği ve altı sınır durumunu gösterir.' },
      { title: 'Değişiklik: sınırı dâhil eden karşılaştırma', condition: 'inclusive', state: 3, note: 'Aynı durumlar yeniden çalıştırıldığında 120 kabul edilir ve 121 hâlâ reddedilir. Düzeltme uç değeri geri getirdi ve sınırı korudu.' },
      { title: 'Değişiklik: fazla ileri giden bir düzeltme', condition: 'no-limit', state: 3, note: 'Üst sınırda karşılaştırma olmayınca 120 de 121 de kabul edilir. Bu iki durum birlikte, diğer koşullar geçerliyken, 120 dakikanın dâhil olduğu bir üst sınırı hiç üst sınır olmamasından ayırt eder.' },
    ],
  };

  // ------------------------------------------------------------------ 2. Groups of inputs and the edges between them
  const P_EXCL = snip(PT, 'the comparison that excludes'), P_MAX = snip(PT, 'R-02 with a named');
  const LX = (m) => 30 + m * (1204 / PT.axis.to);
  const partition = {
    id: 'partition-the-inputs', role: 'bridge', heading: 'Her dakikayı test etmek zorunda mısınız?',
    lead: 'Beklenen yanıtı aynı olan girdileri gruplayın. Sonra bir yanıtın diğerine dönüştüğü yere en dikkatli biçimde bakın.',
    principle: 'Denklik sınıfları beklentileri düzenler; sınırlar, bir beklentinin nerede diğerine dönüştüğünü ortaya çıkarır.',
    principleShort: 'Aynı yanıtları gruplayın, sonra sınırları test edin.',
    conditions: [
      { id: 'r02', baseline: true, label: 'Yazıldığı hâliyle R-02: 30–120 dakika', short: 'R-02: üst sınır 120', states: [
        { caption: 'Her tam dakika olası bir kontroldür. Bunları nasıl azaltacağınıza karar verin.', prompt: { question: `${PT.every_minute.from} ile ${PT.every_minute.to} arasındaki her tam dakikayı kontrol etmek ${PT.every_minute.checks} kontrol gerektirir. Bunların çoğunun yerini ne tutabilir?`, options: ['Biri başarısız olana kadar rastgele seçilen değerler', 'İnsanların en sık seçtiği süreler', 'Aynı yanıtı paylaşan her gruptan bir değer ve her grubun sınırları'] } },
        { caption: '**Üç grup, her biri için tek bir beklenen yanıt.** Kural, bir grubun içindeki her değere aynı biçimde davranır.' },
        { caption: 'Her gruptan bir değer: **10, 60, 150**. Üçü de R-02 ile uyuşuyor; ama 120’yi dışarıda bırakan kod da üçünden geçiyor.' },
        { caption: '**Karar iki sınırda değişiyor:** 29’dan 30’a ve 120’den 121’e geçerken. Makul görünen bir hata tam da burada saklanır. Sınırların hemen içindeki 31 ve 119’u da ekleyince ilk sahnedeki altı durum elinizde olur.' },
        { caption: '**Biçim ve sıra ayrı konulardır.** Ters çevrilmiş bir aralık ya da 45.5 gibi bir değer farklı bir nedenle reddedilir, bu yüzden kendi test durumuna ihtiyaç duyar.' },
        { caption: 'Her grubun kendi beklenen yanıtı ve gerekçesi vardır. Sınırlar, bir yanıtın nerede diğerine dönüştüğünü gösterir.', principle: true },
      ] },
      { id: 'variant-90', label: trx(PT.variant.label), short: 'Deneme: üst sınır 90', states: [
        { caption: 'Yalnızca üst sınır değişiyor ve yalnızca bu etiketli deneme için.', prompt: { question: 'Bir deneme üst sınırı 90’a indiriyor. Hangi durumlar aynı işi yapmayı sürdürür?', options: ['29, 30 ve 31: alt sınırdakiler', 'Altısı da, değişmeden', 'Hiçbiri: yeni kural tümüyle yeni durumlar ister'] } },
        { caption: 'İzin verilen grup **30–90 aralığına** daralıyor ve üst sınır **90 ile 91** arasına kayıyor.' },
        { caption: 'Tabloyu okuyun. Alt sınırdaki durumlar aynı kalıyor. **91, 119 ve 120’nin yanıtı değişiyor**; yeni sınır durumları ise **89, 90 ve 91**.' },
        { caption: '**Deneme bitiyor ve 120 geri geliyor.** Başlangıçtaki durumlar ve yanıtları değişmeden geri dönüyor.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 190, { label: 'Dakika cinsinden sürelerin çok kısa, izin verilen ve çok uzun diye bölündüğü bir sayı doğrusu', uid: api.uid });
      svg.classList.add('w8-line-svg'); cue(api, svg, 'number-line');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const band = (p, kind) => {
        const r = s('rect', { y: 46, height: 66, rx: 10 }), t = text(0, 74, trx(p.label), { class: 'w8-band-t' }), sub = text(0, 98, trx(p.range), { class: 'w8-band-s' });
        const g = add(s('g', { class: `w8-band w8-band--${kind}` }, [r, t, sub]), `group-${p.id}`);
        g.set = (a, b, range) => { r.setAttribute('x', LX(a)); r.setAttribute('width', LX(b) - LX(a)); t.setAttribute('x', (LX(a) + LX(b)) / 2); sub.setAttribute('x', (LX(a) + LX(b)) / 2); if (range) sub.textContent = range; };
        g.classList.add('rv');
        return g;
      };
      const [short_, valid, long_] = [band(PT.partitions[0], 'bad'), band(PT.partitions[1], 'ok'), band(PT.partitions[2], 'bad')];
      add(s('line', { x1: LX(0), y1: 126, x2: LX(180), y2: 126, class: 'w8-axis' }));
      [0, 30, 60, 90, 120, 150, 180].forEach((m) => { add(s('line', { x1: LX(m), y1: 120, x2: LX(m), y2: 132, class: 'w8-tick' })); add(text(LX(m), 152, String(m), { class: 'w8-tick-t' })); });
      add(text(LX(180), 176, 'dakika', { class: 'w8-tick-t', 'text-anchor': 'end' }));
      const reps = PT.representatives.map((m) => add(s('g', { class: 'w8-rep rv rv--scale' }, [s('circle', { cx: LX(m), cy: 126, r: 11 }), text(LX(m), 176, String(m))]), `value-${m}`));
      const pin = (name) => {
        const ln = s('line', { y1: 26, y2: 126 }), r = s('rect', { y: 2, width: 106, height: 28, rx: 7 }), t = text(0, 22, '');
        const g = add(s('g', { class: 'w8-pin rv' }, [ln, r, t]), name);
        g.set = (a, b) => { const x = LX((a + b) / 2); ln.setAttribute('x1', x); ln.setAttribute('x2', x); r.setAttribute('x', x - 53); t.setAttribute('x', x); t.textContent = `${a} | ${b}`; };
        return g;
      };
      const pinLow = pin('edge-lower'), pinHigh = pin('edge-upper');
      pinLow.set(PT.boundaries[0].below, PT.boundaries[0].above);
      // baseline panels
      const repRows = PT.representatives.map((m) => cue(api, el('tr', {}, [el('th', { scope: 'row', class: 'w8-mono' }, String(m)), el('td', {}, verdict(answer(P_MAX, m, 120))), el('td', {}, verdict(answer(P_EXCL, m)))]), `result-${m}`));
      const repCard = cue(api, rv(card([title('Her gruptan bir değer'), el('table', { class: 'w8-table w8-table--tight', 'aria-label': 'Her gruptan bir değer' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Dakika'), el('th', {}, 'R-02’ye göre'), el('th', { class: 'w8-mono' }, FE.display.exclusive)])), el('tbody', {}, repRows)])])), 'representatives');
      const edgeRows = PT.boundaries.map((b, i) => cue(api, el('p', { class: 'w8-body', style: 'margin-bottom:6px' }, [el('b', { class: 'w8-mono w8-warn' }, `${b.below} | ${b.above}`), `  ${trx(b.change)}`]), `edge-text-${i + 1}`));
      const edgeCard = cue(api, rv(card([title('Yanıt nerede değişiyor?'), ...edgeRows, el('p', { class: 'w8-small' }, `Sınırların hemen içi: ${PT.just_inside.join(' ve ')}.`)])), 'edges');
      const SH = PT.shapes, spanCell = (shape) => el('td', { colspan: '3' }, [el('b', { class: 'w8-bad' }, trx(shape.answer)), `. ${trx(shape.reason)}`]);
      const shapeTable = el('table', { class: 'w8-table', 'aria-label': 'Süre gruplarına karşı isteğin biçimi ve sırası' }, [
        el('thead', {}, el('tr', {}, [el('th', {}, 'İstek'), el('th', {}, `${trx(PT.partitions[0].label)} · 29`), el('th', {}, `${trx(PT.partitions[1].label)} · 60`), el('th', {}, `${trx(PT.partitions[2].label)} · 121`)])),
        el('tbody', {}, [
          cue(api, el('tr', {}, [el('th', { scope: 'row' }, [trx(SH.ordered.label), el('div', { class: 'w8-small w8-mono' }, SH.ordered.example)]), el('td', { class: 'w8-bad' }, trx(SH.ordered.short)), el('td', { class: 'w8-ok' }, trx(SH.ordered.valid)), el('td', { class: 'w8-bad' }, trx(SH.ordered.long))]), 'shape-ordered'),
          cue(api, el('tr', {}, [el('th', { scope: 'row' }, [trx(SH.reversed.label), el('div', { class: 'w8-small w8-mono' }, SH.reversed.example)]), spanCell(SH.reversed)]), 'shape-reversed'),
          cue(api, el('tr', {}, [el('th', { scope: 'row' }, [trx(SH.malformed.label), el('div', { class: 'w8-small w8-mono' }, trx(SH.malformed.example))]), spanCell(SH.malformed)]), 'shape-malformed'),
        ]),
      ]);
      const shapeCard = cue(api, rv(card([title('İki ayrı soru: ne kadar sürüyor ve bu geçerli bir istek mi?'), shapeTable])), 'shapes');
      const basePanel = el('div', { class: 'w8-stack', 'data-cond': 'r02' }, [el('div', { class: 'w8-grid w8-two' }, [repCard, edgeCard]), shapeCard]);
      // variant panel
      const varRows = PT.variant.cases.map((c) => { const a = answer(P_MAX, c.minutes, 120), b = answer(P_MAX, c.minutes, PT.variant.max); return cue(api, el('tr', { class: a !== b ? 'is-focus' : '' }, [el('th', { scope: 'row', class: 'w8-mono' }, String(c.minutes)), el('td', {}, verdict(a)), el('td', { class: b ? 'w8-ok' : 'w8-bad' }, verdict(b)), el('td', {}, trx(c.note))]), `trial-${c.minutes}`); });
      const varTable = el('table', { class: 'w8-table w8-table--tight', 'aria-label': 'Her durumun R-02’ye ve etiketli denemeye göre sonucu' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Dakika'), el('th', {}, 'R-02: en fazla 120'), el('th', {}, `Deneme: en fazla ${PT.variant.max}`), el('th', {}, 'Durum şimdi ne işe yarıyor?')])), el('tbody', {}, varRows)]);
      const varCard = cue(api, rv(card([el('div', { style: 'display:flex;align-items:center;gap:12px;margin-bottom:6px' }, [el('span', { class: 'w8-tag w8-variant' }, 'Geçici deneme'), el('span', { class: 'w8-small' }, trx(PT.variant.label))]), varTable])), 'trial-table');
      const restored = cue(api, rv(el('div', { class: 'w8-note w8-note--ok' }, trx(PT.variant.restored))), 'restored');
      const varPanel = el('div', { class: 'w8-stack', 'data-cond': 'variant-90' }, [varCard, restored]);
      stage.append(el('div', { class: 'w8-stack' }, [svg, basePanel, varPanel]));
      return { short_, valid, long_, reps, pinLow, pinHigh, repCard, edgeCard, shapeCard, varCard, restored, max: 120 };
    },
    render(h, v, api) {
      const st = v.state, trial = v.conditionId === 'variant-90';
      const target = trial && st >= 1 && st < 3 ? PT.variant.max : 120;
      const apply = (m) => {
        const label = Math.round(m);
        h.short_.set(0, 30); h.valid.set(30, m, `30–${label} arası`); h.long_.set(m, 180, `${label} üstü`);
        h.pinHigh.set(label, label + 1);
      };
      tween(api, h.max, target, 700, apply); h.max = target;
      [h.short_, h.valid, h.long_].forEach((b) => show(b, trial || st >= 1));
      h.reps.forEach((r) => show(r, !trial && st >= 2));
      show(h.pinLow, trial || st >= 3); show(h.pinHigh, trial ? st >= 1 : st >= 3);
      show(h.repCard, st >= 2); show(h.edgeCard, st >= 3); show(h.shapeCard, st >= 4);
      show(h.varCard, trial && st >= 2); show(h.restored, trial && st >= 3);
      if (!trial && st === 2) h.reps.forEach((r) => glow(api, r, '124,196,255'));
      if (!trial && st === 3) { glow(api, h.pinLow); glow(api, h.pinHigh); }
      if (trial && st === 1) glow(api, h.pinHigh);
    },
    print: [
      { title: 'Üç grup, iki sınır ve iki ayrı soru daha', condition: 'r02', state: 5, principle: true, note: 'Çok kısa, izin verilen ve çok uzun gruplarının her birinde beklenen yanıt tektir; karar 29 ile 30 ve 120 ile 121 arasında değişir. Her gruptan bir değer (10, 60, 150), 120’yi dışarıda bırakan koddan bile geçer; bu yüzden sınır durumları da gerekir. Ters çevrilmiş ve biçimi bozuk istekler farklı nedenlerle reddedilir.' },
      { title: 'Değişiklik: etiketli 90 dakikalık deneme', condition: 'variant-90', state: 2, note: 'Her durumu iki kurala göre karşılaştırın. Alt sınırdaki durumlar aynı işi yapmayı sürdürür. 91, 119 ve 120’nin yanıtı değişir; 89, 90 ve 91 yeni sınır durumları olur. Deneme geçicidir; R-02’nin üst sınırı yeniden 120 olur ve 120 dâhildir.' },
    ],
  };

  // ------------------------------------------------------------------ 3. Scope: which part of the system can a check observe?
  const D = SC.double, CR = SC.curriculum_refinement, CT = SC.contract;
  const scope = {
    id: 'choose-test-scope', role: 'anchor', heading: 'Çakışma fonksiyonu geçiyor. Yine de iki kişi aynı odayı alabilir mi?',
    lead: 'Her kontrol sistemin bir bölümünü gözlemler. Bilmek istediğinizi, baktığınız yerle eşleştirin.',
    principle: 'Uygun test kapsamını iddia ve hata riski belirler, bir test etiketinin saygınlığı değil.',
    principleShort: 'Kontrolü, bilmeniz gerekene göre seçin.',
    conditions: [
      { id: 'real-boundary', baseline: true, label: 'İddialar ve gerçek sınırlar', short: 'İddialar ve kapsam', states: [
        { caption: 'Yeşil kontrolünüz yalnızca kesikli çerçevedeki fonksiyonu görüyor.', prompt: { question: 'Çakışma fonksiyonu her kontrolden geçiyor. Eş zamanlı iki istek C101’i yine de iki kez alabilir mi?', options: ['Hayır: aritmetik doğru', 'Hayır: fonksiyon sunucuda çalışıyor', 'Evet: bu kontrol depolamaya hiç dokunmuyor'] } },
        { caption: `**Birim kontrolü.** ${SC.unit_check}. Hızlıdır ve aritmetik konusunda kesindir; depolama ise çerçevenin dışında kalır.` },
        { caption: '**Bileşen kontrolü.** Rezervasyon işleyicisi, Politika’yı gerçek bir depoyla ve her seferinde tek bir istekle kullanır. İki isteğin iç içe geçtiğini hiç görmez.' },
        { caption: '**Depolama sınırında eş zamanlı kontrol.** Aynı anda iki istek çalıştırın. 6. haftadaki “önce kontrol et, sonra yaz” yöntemiyle **ikisi de onaylanır**; birim kontrolü ise yeşil kalır.' },
        { caption: '**Yolculuk kontrolü.** Ari klavyeyle rezervasyon yapar ve durumu okur. Yolun tamamı gözlemlenir; ama yavaş ve az sayıda durum için.' },
        { caption: 'Her satır bir iddiayı gözlemlenebileceği yerle eşleştirir ve neyin açık kaldığını söyler. Seçiminizi iddiaya ve yanılmanın riskine göre yapın.', principle: true },
      ] },
      { id: 'test-double', label: 'Gerçek bildirim sınırının yerini denetimli bir dublör alıyor', short: 'Test dublörü', states: [
        { caption: 'Bildirim çağrısı artık bir dublöre gidiyor.', prompt: { question: 'Kontrol artık gerçek sağlayıcıyı değil, bir dublörü çağırıyor. Ne kazanırsınız?', options: ['Rezervasyonun hızlı ve tekrarlanabilir biçimde yalıtılması', 'Gerçek sağlayıcının çalıştığına dair kanıt', 'Hiçbir şey: dublör yalnızca sorunları gizler'] } },
        { caption: '**Dublör, istendiğinde hata verir.** Artık R-04’ü dilediğiniz zaman test edebilirsiniz: rezervasyon Onaylandı durumunda kalır, bildirim ise Başarısız olarak işaretlenir.' },
        { caption: 'Bu sonuç **dublörün varsayımı altında** geçerlidir: bildirim hatası, rezervasyon sonucundan ayrı kalır.' },
        { caption: 'Gerçek sağlayıcı hiç çalışmadı. İstediğiniz yanıtı döndüren bir dublör, **sağlayıcı varsayıldığı gibi davranırsa** rezervasyonun nasıl davranacağını söyler.', principle: true },
      ] },
      { id: 'contract-mismatch', label: 'Gerçek sağlayıcı, beklenen sözleşmeye uymuyor', short: 'Sözleşme uyuşmazlığı', states: [
        { caption: 'Dublörlü kontrol hâlâ yeşil. Peki ya gerçek sağlayıcı?', prompt: { question: 'Gerçek sağlayıcı, hatasını rezervasyon akışının içine fırlatıyor. Bunu hangi kontrol görebilir?', options: ['Süre kontrolü', 'Dublörle yapılan kontrolü yeniden çalıştırmak', 'Gerçek sağlayıcıya karşı bir sözleşme kontrolü'] } },
        { caption: `Rezervasyon tarafı beklentisini, sağlayıcının ona göre kontrol edilebileceği bir biçimde belirtir: ${trx(CR.consumer_expects)}.` },
        { caption: `**${trx(CT.result)}.** Gerçek sağlayıcı ${trx(CR.provider_variant)}. Dublör bunu hiç yapmadı, bu yüzden bunu yalnızca bu kontrol gösterebilirdi.` },
        { caption: 'Sınırı onarın ve iki tarafın da tek başına gözlemleyemediği şey için bir yolculuk kontrolü tutun.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 282, { label: 'Tarayıcı, rezervasyon işleyicisi, politika, depolama ve bildirim; bir çerçeve, geçerli kontrolün neyi gözlemlediğini gösteriyor', uid: api.uid });
      svg.classList.add('w8-scope'); cue(api, svg, 'system');
      const lens = s('rect', { class: 'w8-lens', rx: 16 }); svg.appendChild(lens); cue(api, lens, 'check-window');
      const N = window.VC.node;
      const mk = (o, name) => { const g = N(o); svg.appendChild(g); cue(api, g, name); return g; };
      const browser = mk({ x: 14, y: 96, w: 196, h: 92, kind: 'ext', label: `${ARI.name}’nin tarayıcısı`, sub: 'klavye' }, 'browser');
      const handler = mk({ x: 296, y: 96, w: 216, h: 92, label: ['Rezervasyon', 'işleyicisi'] }, 'handler');
      const policy = mk({ x: 606, y: 14, w: 250, h: 92, label: 'Politika', sub: 'overlaps(), duration_ok()' }, 'policy');
      const storage = mk({ x: 606, y: 178, w: 250, h: 92, label: 'Depolama', sub: 'onaylanmış rezervasyonlar' }, 'storage');
      const provider = mk({ x: 964, y: 96, w: 286, h: 92, kind: 'ext', label: 'Bildirim sağlayıcısı', sub: 'gerçek hizmet' }, 'provider');
      provider.setAttribute('data-cond', 'real-boundary');
      const doubleNode = mk({ x: 964, y: 14, w: 286, h: 92, label: trx(D.label), sub: trx(D.behavior), cls: 'w8-double' }, 'double');
      doubleNode.setAttribute('data-cond', 'test-double,contract-mismatch');
      const realNode = mk({ x: 964, y: 178, w: 286, h: 92, kind: 'ext', label: 'Bildirim sağlayıcısı', sub: 'gerçek hizmet', cls: 'is-unrun' }, 'real-provider');
      realNode.setAttribute('data-cond', 'test-double,contract-mismatch');
      const link = (a, b, name, opts = {}) => { const g = arrow(svg, { fromBox: a, toBox: b, kind: opts.kind || 'accent', dashed: opts.dashed, ...opts }); cue(api, g, name); return g; };
      link(browser, handler, 'link-request');
      link(handler, policy, 'link-policy', { toSide: 'left', fromSide: 'right' });
      link(handler, storage, 'link-storage', { toSide: 'left', fromSide: 'right' });
      link(handler, provider, 'link-provider', { toSide: 'left', fromSide: 'right', via: [{ x: 930, y: 142 }] }).setAttribute('data-cond', 'real-boundary');
      link(handler, doubleNode, 'link-double', { toSide: 'left', fromSide: 'right', via: [{ x: 925, y: 142 }, { x: 925, y: 60 }] }).setAttribute('data-cond', 'test-double,contract-mismatch');
      const realLink = link(handler, realNode, 'link-real', { kind: 'warn', dashed: true, toSide: 'left', fromSide: 'right', via: [{ x: 925, y: 142 }, { x: 925, y: 224 }] });
      realLink.setAttribute('data-cond', 'test-double,contract-mismatch');
      // Two overlapping requests reach storage together in the concurrent check.
      const race = ['A [10:00,11:00)', 'B [10:30,11:30)'].map((str, i) => { const g = s('g', { class: 'w8-race' }, [s('rect', { x: -84, y: -15, width: 168, height: 30, rx: 8 }), text(0, 6, str)]); g.style.opacity = 0; svg.appendChild(g); g.dataset.i = i; return g; });
      const raceNote = text(868, 244, trx(SC.concurrent_result), { class: 'w8-scope-note rv' }); svg.appendChild(raceNote); cue(api, raceNote, 'concurrent-result');
      const result = cue(api, status(''), 'check-result');
      const rows = SC.rows.map((r, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row', style: 'font-weight:600' }, trx(r.claim)), el('td', {}, trx(r.scope)), el('td', { class: 'w8-warn' }, trx(r.limitation))])), `claim-${i + 1}`));
      const matrix = cue(api, card([el('table', { class: 'w8-table w8-table--tight', 'aria-label': 'İddialar, onları gözlemleyen kapsam ve her birinin açık bıraktığı' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Bilmek istediğiniz'), el('th', {}, 'Kontrolün kapsamı'), el('th', {}, 'Açık bıraktığı')])), el('tbody', {}, rows)])]), 'claim-matrix');
      matrix.setAttribute('data-cond', 'real-boundary');
      const slots = [0, 1, 2].map((i) => { const t = title(''), b = el('p', { class: 'w8-body', style: 'font-size:22px' }); return { root: cue(api, rv(card([t, b])), `compare-${i + 1}`), t, b }; });
      const compare = el('div', { class: 'w8-grid w8-three', 'data-cond': 'test-double,contract-mismatch' }, slots.map((x) => x.root));
      const journey = cue(api, rv(el('div', { class: 'w8-note', style: 'font-size:21px' }, trx(CT.journey))), 'journey-note');
      journey.setAttribute('data-cond', 'contract-mismatch');
      stage.append(el('div', { class: 'w8-stack', style: 'gap:9px' }, [svg, result, matrix, compare, journey]));
      const around = (...boxes) => {
        const bs = boxes.map((b) => b.box), x0 = Math.min(...bs.map((b) => b.x)) - 8, y0 = Math.min(...bs.map((b) => b.y)) - 8;
        const x1 = Math.max(...bs.map((b) => b.x + b.w)) + 8, y1 = Math.max(...bs.map((b) => b.y + b.h)) + 8;
        return [x0, y0, x1 - x0, y1 - y0];
      };
      return { lens, result, rows, slots, journey, race, raceNote, nodes: { browser, handler, policy, storage, provider, doubleNode, realNode }, around, realNode };
    },
    render(h, v, api) {
      const st = v.state, n = h.nodes, id = v.conditionId;
      let frame, res;
      if (id === 'real-boundary') {
        const S = [[[n.policy], ['Şimdiye kadar tek bir kontrol var ve geçiyor', 'ok']],
          [[n.policy], ['Birim kontrolü: geçiyor', 'ok']],
          [[n.handler, n.policy, n.storage], ['Bileşen kontrolü: geçiyor. Çakışan bir istek reddediliyor', 'ok']],
          [[n.storage], [`Eş zamanlı kontrol: başarısız. ${trx(SC.concurrent_result)}`, 'bad']],
          [[n.browser, n.handler, n.policy, n.storage], [`Yolculuk kontrolü: geçiyor. ${trx(SC.journey_result)}`, 'ok']],
          [[n.handler, n.provider], ['Beş iddia, bakılacak beş yer. Sırada bildirim sınırı var', 'ok']]][st];
        [frame, res] = [h.around(...S[0]), S[1]];
        h.rows.forEach((row, i) => { const at = [1, 2, 3, 4, 5][i]; show(row, st >= at); row.classList.toggle('is-focus', st === at); row.classList.toggle('is-bad', i === 2 && st === 3); });
        show(h.raceNote, st === 3);
      } else if (id === 'test-double') {
        frame = h.around(n.handler, n.policy, n.storage, n.doubleNode);
        res = st === 0 ? ['Gerçek sağlayıcı devre dışı', 'warn'] : [`Rezervasyon kontrolü: geçiyor. Rezervasyon: Onaylandı; bildirim: Başarısız`, st >= 3 ? 'warn' : 'ok'];
        [[title, trx(D.gain), 'Ne kazanırsınız?'], [title, trx(D.assumes), 'Dublörün varsayımı'], [title, trx(D.unknown), 'Bilinmeyen kalan']].forEach(([, body, head], i) => { h.slots[i].t.textContent = head; h.slots[i].b.textContent = body; show(h.slots[i].root, st >= i + 1); h.slots[i].root.classList.toggle('is-focus', st === i + 1); });
      } else {
        frame = st >= 3 ? h.around(n.browser, n.handler, n.storage, n.realNode) : h.around(st >= 1 ? n.realNode : n.doubleNode);
        res = st >= 3 ? ['Onarıldı: sözleşme kontrolü ve yolculuk kontrolü geçiyor', 'ok'] : st >= 2 ? [`${trx(CT.result)}: sağlayıcı ${trx(CR.provider_variant)}`, 'bad'] : ['Dublörle yapılan kontrol: geçiyor', 'ok'];
        [[`${trx(CT.consumer)} tarafının beklentisi`, `${upperFirst(trx(CR.consumer_expects))}.`], [`${trx(CT.provider)} ne yapıyor?`, `${upperFirst(trx(CR.provider_variant))}.`], ['Bu size ne söyler?', trx(CR.limit) + '. Bununla ilgili kanıt, o sınırda yapılan bir kontrolden gelir.']].forEach(([head, body], i) => { h.slots[i].t.textContent = head; h.slots[i].b.textContent = body; show(h.slots[i].root, st >= i + 1); h.slots[i].root.classList.toggle('is-focus', st === i + 1); h.slots[i].root.classList.toggle('is-bad', i === 1 && st === 2); });
        show(h.journey, st >= 3);
      }
      if (id !== 'real-boundary') show(h.raceNote, false);
      const [x, y, w, ht] = frame;
      Object.assign(h.lens.style, { x: `${x}px`, y: `${y}px`, width: `${w}px`, height: `${ht}px` });
      h.result.set(res[0], res[1]);
      n.realNode.classList.toggle('is-unrun', id === 'test-double');
      if (api.motion && id === 'real-boundary' && st === 3) h.race.forEach((g, i) => api.animate(g, [{ transform: `translate(420px,${i ? 170 : 116}px)`, opacity: 0 }, { transform: `translate(440px,${i ? 170 : 116}px)`, opacity: 1, offset: 0.15 }, { transform: `translate(731px,${i ? 240 : 208}px)`, opacity: 1, offset: 0.85 }, { transform: `translate(731px,${i ? 240 : 208}px)`, opacity: 0 }], { duration: 1200, delay: i * 120, easing: 'ease-in-out' }));
      if (st === 3 && id === 'real-boundary') glow(api, h.result, RED);
      if (st === 2 && id === 'contract-mismatch') glow(api, h.slots[1].root, RED);
    },
    print: [
      { title: 'İddialarla kapsamları eşleştiren tablo; her satırda açık kalan bir sınır', condition: 'real-boundary', state: 5, principle: true, note: 'Aralık koşulunun birim kontrolü, eş zamanlı depolama hakkında hiçbir şey söylemez. Çifte rezervasyonu gözlemleyebilen, depolama sınırındaki eş zamanlı kontroldür ve yalnızca denediği iç içe geçme sıralarını kapsar. Yolculuk kontrolü yavaştır ve az sayıda durumu kapsar.' },
      { title: 'Değişiklik: sağlayıcının yerini denetimli bir dublör alıyor', condition: 'test-double', state: 3, note: 'Dublör, hatayı tekrarlanabilir kılar ve rezervasyon davranışını yalıtır. Sağlayıcı hakkında bir varsayım içerir ve gerçek sağlayıcı çalışmamıştır. İstenen değeri döndüren sahte bir nesne bu soruyu açık bırakır.' },
      { title: 'Değişiklik: gerçek sağlayıcı beklentiyi ihlal ediyor', condition: 'contract-mismatch', state: 3, note: 'Rezervasyon tarafı, bildirim hatasının rezervasyon sonucundan ayrı kalmasını bekler; sağlayıcı ise hatayı rezervasyon akışının içine fırlatır. Uyuşmazlığı, gerçek sınırda yapılan bir sözleşme ya da entegrasyon kontrolü gösterir. İki tarafın da tek başına kanıtlayamadığı davranış için bir yolculuk kontrolü kalır.' },
    ],
  };

  // A continuation of scene 3: the same keyboard journey, explored instead of scripted.
  const EX = SC.exploratory_comparison, EXS = SC.exploration_steps;
  const explore = {
    kind: 'page', id: 'explore-the-journey', heading: 'Neyi kontrol edeceğinizi bilmediğinizde neyi kontrol edersiniz?',
    lead: 'Kurtarmayla ilgili tek bir soruyla başlayın. Sonraki kontrolü her seferinde gözleminiz belirlesin.', printRole: 'Yolculuğu keşfetmek',
    build(body, api) {
      const statusField = el('span', { class: 'v' }, 'Taslak');
      const fieldNode = cue(api, el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Ekranda yazan'), statusField]), 'screen-status');
      const storedField = el('span', { class: 'v' }, 'Henüz okunmadı');
      const storedNode = cue(api, el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Saklanan rezervasyon'), storedField]), 'stored-status');
      const screen = cue(api, window.VC.browser({ who: `${ARI.name} (${ARI.id})`, url: 'campus-rooms.example/book', cls: 'w8-screen', body: [
        el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Oda'), el('span', { class: 'v' }, `${C.booking.room_id}, ${C.booking.start}–${C.booking.end}`)]), fieldNode, storedNode] }), 'journey-screen');
      const buttons = EXS.map((step, i) => cue(api, el('button', { type: 'button', class: 'preset-btn w8-action' }, trx(step.button)), `step-${i + 1}`));
      const reset = cue(api, el('button', { type: 'button', class: 'preset-btn w8-action' }, 'Baştan başla'), 'start-again');
      const log = EXS.map((step, i) => cue(api, rv(el('div', { class: 'w8-log-row' }, [el('p', {}, trx(step.observed)), el('p', { class: 'q' }, trx(step.next))])), `observation-${i + 1}`));
      const finding = cue(api, rv(el('div', { class: 'w8-note w8-note--warn' }, `Bulgu: ${trx(EX.discovery)}.`)), 'discovery');
      const regression = cue(api, rv(card([title('Tekrarlanabilir bir kontrol olarak saklanan bulgu'), code(api, SC.regression_code, 'regression')])), 'regression-check');
      const compares = [['Betikli kontrol', 'Zaten bildiğiniz bir beklentiyi korur.'], ['Keşif', 'Kaydedilen gözlemlerle yürütülen, yönlendirilmiş bir araştırma. Bir sonraki beklentiyi bulur.'], ['Kullanılabilirlik çalışması', `Ayrı bir soru: ${lowerFirst(trx(EX.usability_question))}`]].map(([k, val], i) => cue(api, rv(card([title(k), el('p', { class: 'w8-small' }, val)])), `kind-${i + 1}`));
      body.append(el('div', { class: 'w8-stack', style: 'gap:10px' }, [
        el('div', { class: 'w8-grid', style: 'grid-template-columns:600px minmax(0,1fr);gap:20px' }, [
          el('div', { class: 'w8-stack', style: 'gap:10px;height:auto' }, [screen, regression]),
          el('div', { class: 'w8-stack', style: 'gap:8px;height:auto' }, [card([title('Size yol gösteren soru'), el('p', { class: 'w8-big' }, trx(EX.question))]), el('div', { class: 'w8-log' }, log)]),
        ]),
        el('div', { style: 'display:flex;gap:10px;flex-wrap:wrap' }, [...buttons, reset]), finding,
        el('div', { class: 'w8-grid w8-three', style: 'max-width:1600px' }, compares),
      ]));
      const render = (st) => {
        body.dataset.state = String(st);
        statusField.textContent = st >= 3 ? trx(EX.interface_after) : st >= 1 ? trx(EX.interface_before) : 'Taslak';
        storedField.textContent = st >= 2 ? upperFirst(trx(EX.stored_booking)) : 'Henüz okunmadı';
        fieldNode.classList.toggle('is-bad', st === 2); fieldNode.classList.toggle('is-focus', st === 1);
        log.forEach((row, i) => show(row, st > i));
        buttons.forEach((b, i) => { b.disabled = st !== i; });
        show(finding, st >= 2); show(regression, st >= 4); compares.forEach((c) => show(c, st >= 4));
        if (st === 2) glow(api, fieldNode, RED);
        if (st === 3) glow(api, fieldNode, GREEN);
        if (st === 4) glow(api, regression, GREEN);
      };
      buttons.forEach((b, i) => b.addEventListener('click', () => render(i + 1))); reset.addEventListener('click', () => render(0));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('p', {}, `Soru: ${trx(EX.question)} Bu, bir çalışmanın raporu değil, benzetimle hazırlanmış bir örnektir.`),
        el('h3', {}, 'Her gözlem bir sonraki kontrolü seçer'), list(EXS.map((step) => `${trx(step.button)}: ${trx(step.observed)} ${trx(step.next)}`)),
        el('div', { class: 'print-note' }, `Bulgu: ${trx(EX.discovery)}. Saklanan rezervasyon ${trx(EX.stored_booking)} durumundayken ekranda “${trx(EX.interface_before)}” yazıyordu; düzeltmeden sonra “${trx(EX.interface_after)}” yazıyor.`),
        el('h3', {}, 'Ortaya çıkan gerileme (regresyon) örneği'), code(printApi, SC.regression_code, 'regression', true),
        el('p', { style: 'margin-top:10px' }, `Betikli kontroller bilinen beklentileri korur. Keşif yenilerini bulur. Kullanılabilirlik çalışması ise ayrı bir soru sorar: ${trx(EX.usability_question)}`));
    },
  };

  // ------------------------------------------------------------------ 4. Where the expected answer comes from
  const O_SELF = snip(OR, 'expected value computed'), O_IND = snip(OR, 'expected values derived');
  const oracle = {
    id: 'oracle-independence', role: 'bridge', heading: 'Beklenen yanıtı kim kontrol etti?',
    lead: 'Kontrol, kodla uyuşuyor. Beklenen her sonucun nereden geldiğini izleyin.',
    principle: 'Bir test kâhini (test oracle), yani beklenen sonucun dayanağı, incelenen hatayı yalnızca tekrarlamamalıdır.',
    principleShort: 'Beklenen yanıtı koddan değil, gereksinimden alın.',
    conditions: [
      { id: 'shared-helper', baseline: true, label: 'Kod ve beklenen değer aynı yardımcı fonksiyonu okuyor', short: 'Ortak yardımcı', states: [
        { caption: 'Kodu ve kontrolü satır satır okuyun.', prompt: { question: 'Kontrol geçiyor. Bu uyuşma size ne kadar şey söyler?', options: ['Çok şey: iki hesap uyuştu', 'Her şeyi: kontrol geçti', 'Pek az şey: iki yanıt da aynı yardımcıyı kullanıyor'] } },
        { caption: `**119** değerini izleyin. Tek bir yanlış okumadan geliyor: ${trx(OR.misreading)}. Bu tek sayı hem koda **hem de** beklenen değere akıyor.` },
        { caption: '**Kontrol geçiyor.** Kod 120’yi reddediyor; beklenen değer de reddetmesi gerektiğini söylüyor. Aynı kaynağı paylaştıkları için uyuşuyorlar.' },
        { caption: 'Şimdi beklenen yanıtı **doğrudan R-02’den** türetin: iki sınır da dâhildir, bu yüzden 120 kabul edilmelidir.' },
        { caption: `Elle kontrol edin. **${OR.hand_example.interval}** aralığında ${trx(OR.hand_example.working)}; toplam ${OR.hand_example.minutes} dakika. R-02 bunu kabul eder. **Bağımsız kontrol başarısız olur ve hatayı ortaya çıkarır.**` },
        { caption: 'Beklenen sonucun dayanağına **test kâhini (test oracle)** denir. Her kontrol için, beklenen değerin nereden geldiğini sorun.', principle: true },
      ] },
      { id: 'helper-changes', label: 'Yardımcı fonksiyon değişiyor, gereksinim aynı kalıyor', short: 'Yardımcı değişiyor', states: [
        { caption: 'Bir temizlik yardımcı fonksiyonu değiştiriyor; R-02 aynı kalıyor.', prompt: { question: 'Yardımcı artık 90 döndürüyor; R-02 hâlâ 120 diyor. İki kontrol ne yapar?', options: ['Kendini doğrulayan kontrol geçer; bağımsız kontrol başarısız olur', 'İki kontrol de başarısız olur', 'İki kontrol de geçer'] } },
        { caption: 'Yardımcı **90** iken: kendini doğrulayan kontrol **geçiyor**, bağımsız kontrol **başarısız oluyor**.' },
        { caption: 'Yardımcı **150** iken: durum aynı. Sayı ne olursa olsun, kendini doğrulayan kontrol yine geçiyor.' },
        { caption: 'Yardımcı **120** iken: şimdi ikisi de geçiyor. Bu değeri diğerlerinden yalnızca bağımsız kontrol ayırabildi.', principle: true },
      ] },
      { id: 'same-assistant', label: 'Yardımcı fonksiyonun ve testlerinin taslağını tek bir asistan yazdı', short: 'Aynı asistan', states: [
        { caption: 'İki taslağı da tek bir asistan yazdı.', prompt: { question: 'Üretilen beş testin hepsi geçiyor. Neyi gösterdiler?', options: ['R-02’nin sağlandığını: beşte beş', 'Kodun, R-02’nin bir okumasıyla eşleştiğini', 'Asistanın kendini kontrol ettiğini; inceleme bitebilir'] } },
        { caption: '120 satırını okuyun: **test False bekliyor**. Koddaki yanlış okumanın aynısını taşıyor, bu yüzden ikisi uyuşuyor.' },
        { caption: `Bağımsız kontrol, **${trx(AI13.independent_check.derived_from)}** temel alınarak türetilir ve 120’nin kabul edilmesini bekler. Bu aday kodda başarısız olur. 13. hafta bu döngüye geri dönecek.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(560, 342, { label: 'Gereksinim, yardımcı fonksiyon, gerçekleştirim ve beklenen sonuç; oklar her değerin nereden geldiğini gösteriyor', uid: api.uid });
      svg.classList.add('w8-tri'); cue(api, svg, 'triangle');
      const box = (x, y, w, h, t, sub, name) => {
        const st = text(w / 2, h / 2 + 22, sub, { class: 'n-sub', 'text-anchor': 'middle', style: 'font-size:16px' });
        const g = s('g', { class: 'n-box fx', transform: `translate(${x} ${y})` }, [s('rect', { width: w, height: h, rx: 12 }), text(w / 2, h / 2 - 6, t, { class: 'n-label', 'text-anchor': 'middle', style: 'font-size:20px' }), st]);
        g.box = { x, y, w, h }; g.setSub = (str) => { st.textContent = str; };
        svg.appendChild(g); cue(api, g, name); return g;
      };
      const req = box(150, 4, 260, 74, 'Gereksinim', '30–120, sınırlar dâhil', 'requirement');
      const helper = box(170, 128, 220, 74, 'Ortak yardımcı', 'longest_allowed() = 119', 'helper');
      const impl = box(6, 258, 224, 80, 'Gerçekleştirim', 'duration_ok(120)', 'implementation');
      const exp = box(330, 258, 224, 80, 'Beklenen sonuç', '', 'expected-result');
      const L = (a, b, name, o) => { const g = arrow(svg, { fromBox: a, toBox: b, ...o }); cue(api, g, name); return g; };
      const misread = L(req, helper, 'arrow-misread', { kind: 'warn', dashed: true, fromSide: 'bottom', toSide: 'top', label: 'yanlış okuma', labelDx: 44, labelDy: 6 });
      misread.setAttribute('data-cond', 'shared-helper,same-assistant');
      const toImpl = L(helper, impl, 'arrow-to-implementation', { kind: 'warn', fromSide: 'left', toSide: 'top' });
      const toExp = L(helper, exp, 'arrow-to-expected', { kind: 'warn', fromSide: 'right', toSide: 'top' });
      const indep = arrow(svg, { from: { x: 410, y: 41 }, to: { x: 516, y: 256 }, kind: 'ok', bend: -40, cls: 'rv rv--draw', label: 'R-02’den', labelDx: 8, labelDy: -8 }); cue(api, indep, 'arrow-independent');
      const compare = arrow(svg, { from: { x: 232, y: 298 }, to: { x: 328, y: 298 }, kind: 'accent', both: true, cls: 'rv rv--draw' }); cue(api, compare, 'arrow-compare');
      const cmpText = text(280, 334, '', { 'text-anchor': 'middle', style: 'font-size:16px;font-weight:800' }); svg.appendChild(cmpText);
      const token = s('g', { class: 'w8-token', style: 'opacity:0' }, [s('rect', { x: -30, y: -17, width: 60, height: 34, rx: 8 }), text(0, 7, '119')]); svg.appendChild(token);
      const token2 = token.cloneNode(true); svg.appendChild(token2);
      const codeHelper = code(api, OR.helper_code, 'helper-code');
      const selfCode = code(api, OR.self_check_code, 'self-check');
      const indCode = code(api, trx(OR.independent_code), 'independent-check');
      const selfStatus = status(''), indStatus = status('');
      const helperCard = cue(api, card([title('Yardımcı fonksiyon ve kod'), codeHelper]), 'helper-card');
      const selfCard = cue(api, card([title('Kendini doğrulayan kontrol'), selfCode, el('div', { style: 'height:7px' }), selfStatus]), 'self-card');
      const indCard = cue(api, rv(card([title('R-02’den türetilen bağımsız kontrol'), indCode, el('div', { style: 'height:7px' }), indStatus])), 'independent-card');
      const hand = cue(api, rv(card([title('Elle kontrol'), el('p', { class: 'w8-body' }, [el('b', { class: 'w8-mono' }, OR.hand_example.interval), `: ${trx(OR.hand_example.working)}.`]), el('p', { class: 'w8-body', style: 'margin-top:6px' }, `${OR.hand_example.minutes} dakika; R-02’ye göre sonuç: `), el('p', { class: 'w8-big w8-ok', style: 'margin-top:2px' }, trx(OR.hand_example.expected))])), 'hand-check');
      hand.setAttribute('data-cond', 'shared-helper');
      const vals = OR.helper_values.map((val) => { const a = answer(O_SELF, val), b = answer(O_IND, val); return cue(api, rv(el('tr', {}, [el('th', { scope: 'row', class: 'w8-mono' }, String(val)), el('td', {}, [mark(a), a ? 'Geçiyor' : 'Başarısız']), el('td', {}, [mark(b), b ? 'Geçiyor' : 'Başarısız'])])), `helper-${val}`); });
      const valTable = cue(api, card([title('Aynı gereksinim, farklı yardımcı'), el('table', { class: 'w8-table', 'aria-label': 'Yardımcının her değeri için iki kontrol' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Yardımcının döndürdüğü'), el('th', {}, 'Kendini doğrulayan'), el('th', {}, 'Bağımsız')])), el('tbody', {}, vals)])]), 'helper-table');
      valTable.setAttribute('data-cond', 'helper-changes');
      const gen = AI13.generated_tests.map((t, i) => cue(api, el('tr', {}, [el('th', { scope: 'row', class: 'w8-mono' }, String(t.minutes)), el('td', { class: 'w8-mono' }, t.expects ? 'True' : 'False'), el('td', {}, [mark(true), 'Geçiyor'])]), `generated-${i + 1}`));
      const genTable = cue(api, card([title('Asistanın ürettiği testler'), el('table', { class: 'w8-table w8-table--tight', 'aria-label': 'Üretilen testler ve sonuçları' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Dakika'), el('th', {}, 'Testin beklediği'), el('th', {}, 'Sonuç')])), el('tbody', {}, gen)])]), 'generated-tests');
      genTable.setAttribute('data-cond', 'same-assistant');
      stage.append(el('div', { class: 'w8-grid', style: 'grid-template-columns:560px minmax(0,1fr);gap:16px;height:100%' }, [
        el('div', { class: 'w8-stack', style: 'gap:9px' }, [svg, hand, valTable, genTable]),
        el('div', { class: 'w8-stack', style: 'gap:9px' }, [helperCard, selfCard, indCard]),
      ]));
      return { req, helper, impl, exp, misread, toImpl, toExp, indep, compare, cmpText, token, token2, codeHelper, selfStatus, indStatus, selfCode, indCard, hand, vals, gen };
    },
    render(h, v, api) {
      const st = v.state, id = v.conditionId;
      const helperVal = id === 'helper-changes' ? OR.helper_values[Math.min(st, 3)] : 119;
      h.codeHelper.setCode(OR.helper_code.replace('return 119', `return ${helperVal}`));
      h.codeHelper.focusLines(id === 'helper-changes' || st === 1 ? [2] : []);
      h.helper.setSub(id === 'same-assistant' ? 'R-02’nin bir okuması' : `longest_allowed() = ${helperVal}`);
      h.helper.querySelector('.n-label').textContent = id === 'same-assistant' ? 'Tek bir asistan' : 'Ortak yardımcı';
      h.exp.setSub(id === 'same-assistant' ? (st >= 2 ? '120 kabul (R-02’den)' : '120 ret') : (id === 'shared-helper' && st >= 3) ? '120 kabul (R-02’den)' : id === 'helper-changes' && st >= 1 ? 'yardımcıdan hesaplanır' : 'yardımcıdan hesaplanır');
      const indVisible = id === 'shared-helper' ? st >= 3 : id === 'helper-changes' ? st >= 1 : st >= 2;
      show(h.indep, indVisible); show(h.compare, id === 'shared-helper' ? st >= 2 : st >= 1);
      const disagree = id === 'shared-helper' ? st >= 4 : id === 'same-assistant' ? st >= 2 : false;
      h.cmpText.textContent = (id === 'shared-helper' ? st >= 2 : st >= 1) ? (disagree ? 'uyuşmuyor' : 'uyuşuyor') : '';
      h.cmpText.style.fill = disagree ? 'var(--bad)' : 'var(--ok)';
      h.exp.classList.toggle('is-ok', indVisible && id !== 'helper-changes'); h.impl.classList.toggle('is-bad', disagree);
      focus(h.helper, st === 1 && id === 'shared-helper');
      h.selfStatus.set(id === 'helper-changes' ? `${helperVal} değeriyle: geçiyor` : st >= 1 || id === 'same-assistant' ? 'Geçiyor: kod ve beklenen değer uyuşuyor' : 'Geçiyor', 'ok');
      show(h.indCard, indVisible);
      const ind = answer(O_IND, helperVal);
      h.indStatus.set(ind ? `${helperVal} değeriyle: geçiyor` : helperVal < 120 ? `${helperVal} değeriyle: başarısız. duration_ok(120) False döndürdü` : `${helperVal} değeriyle: başarısız. duration_ok(121) True döndürdü`, ind ? 'ok' : 'bad');
      show(h.hand, id === 'shared-helper' && st >= 4);
      h.vals.forEach((row, i) => { const at = [1, 1, 2, 3][i]; show(row, st >= at); row.classList.toggle('is-focus', i === st && st > 0); });
      h.gen.forEach((row, i) => row.classList.toggle('is-focus', st >= 1 && !!AI13.generated_tests[i].note));
      // The copied assumption travels through two cards.
      if (api.motion && id === 'shared-helper' && st === 1) {
        const at = (x, y, o = 1, offset) => ({ transform: `translate(${x}px,${y}px)`, opacity: o, ...(offset != null ? { offset } : {}) });
        api.animate(h.token, [at(280, 165, 0), at(280, 165, 1, 0.12), at(118, 298, 1, 0.85), at(118, 298, 0)], { duration: 1100, easing: 'cubic-bezier(.2,.7,.2,1)' });
        api.animate(h.token2, [at(280, 165, 0), at(280, 165, 1, 0.12), at(442, 298, 1, 0.85), at(442, 298, 0)], { duration: 1100, delay: 120, easing: 'cubic-bezier(.2,.7,.2,1)' });
        glow(api, h.helper);
      }
      if (st === (id === 'shared-helper' ? 4 : 2) && id !== 'helper-changes') glow(api, h.impl, RED);
    },
    print: [
      { title: 'Beklenen her sonuç nereden geliyor?', condition: 'shared-helper', state: 4, principle: true, note: 'Kendini doğrulayan kontrol, beklenen değerini kodun kullandığı yardımcı fonksiyonla hesaplar; bu yüzden kod 120’yi reddederken geçer. Bağımsız beklenti R-02’den gelir: [10:00,12:00) aralığı 60 dakika artı 60 dakika, toplam 120 dakikadır ve R-02 bunu kabul eder. Bu kontrol başarısız olur ve hatayı ortaya çıkarır.' },
      { title: 'Değişiklik: yardımcı fonksiyon değişiyor, gereksinim aynı kalıyor', condition: 'helper-changes', state: 3, note: 'Yardımcının 119, 90 ve 150 değerlerinde kendini doğrulayan kontrol geçer, bağımsız kontrol başarısız olur. 120 değerinde ikisi de geçer. Yardımcının her değerinde geçen bir kontrol, o değer hakkında size pek az şey söyler.' },
      { title: 'Değişiklik: kodun ve testlerin taslağını tek bir asistan yazdı', condition: 'same-assistant', state: 2, note: 'Üretilen beş testin hepsi geçer ve 120 testi False bekler: yanlış okumayı paylaşır. Yazıldığı hâliyle R-02’den türetilen bir kontrol bu aday kodda başarısız olur. 13. hafta bu döngüye geri dönecek.' },
    ],
  };

  // ------------------------------------------------------------------ 5. Properties on a calendar
  const CAL = { from: 540, to: 900 }, CX = (m) => 104 + (m - CAL.from) * (1140 / (CAL.to - CAL.from));
  const P_SEQ = PR.fixed_sequence, P1 = PR.properties[0], P2 = PR.properties[1];
  const truly = (a, b) => a[0] < b[1] && b[0] < a[1], touching = (a, b) => a[0] <= b[1] && b[0] <= a[1];
  // Runs a candidate list through the touching comparison; the count is checked against the fixture.
  function runTouching(list_) {
    const confirmed = [], out = [];
    list_.forEach((str) => {
      const iv = interval(str), refused = confirmed.some((b) => touching(iv, b));
      if (!refused) confirmed.push(iv);
      out.push({ str, room: 'C101', refused, wrong: refused && !confirmed.some((b) => truly(iv, b)) });
    });
    return out;
  }
  PR.shrink_steps.forEach((step) => { if (runTouching(step.intervals).filter((b) => b.wrong).length !== step.wrongly_rejected) throw new Error('w08/properties-and-counterexamples: a reduction step disagrees with its fixture'); });
  const FZ = PR.fuzz, FZ_BAD = snip(PR, 'empty text'), FZ_OK = snip(PR, 'the corrected');
  const quote = (raw) => `"${raw}"`;
  const properties = {
    id: 'properties-and-counterexamples', role: 'anchor', heading: 'Kabul edilen her rezervasyondan sonra ne doğru kalmalı?',
    lead: 'Kuralı her rezervasyon dizisi için geçerli bir ifade olarak yazın, sonra ona adaylar verin.',
    principle: 'Özellikler davranış sınıflarını ortaya çıkarır; ama özelliklerin kendisi de amaçlanan kuralı ifade etmelidir.',
    principleShort: 'Her zaman geçerli olması gerekeni ifade edin; ifadeyi de kontrol edin.',
    conditions: [
      { id: 'strict', baseline: true, label: 'Kesin çakışma: birbirine değen aralıklara izin var', short: 'Kesin çakışma', states: [
        { caption: 'Bir örnek tek bir durumu kontrol eder. Bir özellik hepsini kapsar.', prompt: { question: 'Kabul edilen her rezervasyondan sonra ne doğru kalmalı?', options: ['Bir odadaki onaylanmış iki rezervasyon çakışmaz', 'Her istek sonunda kabul edilir', 'Oda başına tam olarak bir rezervasyon vardır'] } },
        { caption: `${P_SEQ[0].room} için **${P_SEQ[0].interval}** kabul edilir. **P1** sağlanıyor: tek bir rezervasyon hiçbir şeyle çakışamaz.` },
        { caption: `**${P_SEQ[1].interval}** onunla çakışır ve reddedilir. **P1** hâlâ sağlanıyor, çünkü onu koruyan bu rettir.` },
        { caption: `**${P_SEQ[2].interval}** ilk rezervasyona 11:00’de değer. Yarı açık aralıklar buna izin verir; bu yüzden kabul edilir ve **P2** sağlanır.` },
        { caption: `${P_SEQ[3].room} için **${P_SEQ[3].interval}** kabul edilir: başka bir odada aynı saat çakışma değildir.` },
        { caption: 'Özellik tabanlı bir araç çok sayıda dizi üretir ve aynı ifadeleri test eder. Bu dört aday ise sabittir; böylece onları yeniden oynatabilirsiniz.', principle: true },
      ] },
      { id: 'touching', label: 'Karşılaştırma, bitişik rezervasyonları da reddediyor', short: 'Bitişiği reddediyor', states: [
        { caption: `Karşılaştırmada artık < yerine <= var.`, prompt: { question: 'Artık [10:00,11:00) sonrasında [11:00,12:00) reddediliyor. Bunu hangi özellik fark eder?', options: ['P1: çakışan onaylanmış rezervasyon yok', 'P2: geçerli, bitişik bir rezervasyon kabul edilir', 'Hiçbiri: ikisi de hâlâ sağlanıyor'] } },
        { caption: '**[10:00,11:00)** önceki gibi kabul ediliyor. Sonraki adayı yeniden oynatın.' },
        { caption: `**[11:00,12:00)** reddediliyor. **${PR.counterexample.wrong_predicate_says === 'overlap' ? 'Karşılaştırma buna çakışma diyor' : ''}; kural ise bitişik diyor.** P1 hâlâ sağlanıyor, **P2 ise ihlal ediliyor**.` },
        { caption: '**Her şeyi reddeden bir hizmet P1’i sağlar.** P2 de gerekir: özellikler kuralın tamamını söylemelidir.', principle: true },
      ] },
      { id: 'reduce', label: 'Üretilmiş bir başarısızlık, en küçük biçimine indirgeniyor', short: 'En küçük hata', states: [
        { caption: 'Aynı karşılaştırma, üretilen altı rezervasyon: P2 ihlal edildi.', prompt: { question: 'Üretilen altı rezervasyonluk bir koşum P2’yi ihlal ediyor. Size en çok ne yardımcı olur?', options: ['Hâlâ başarısız olan en kısa dizi', 'Geçene kadar yeniden çalıştırmak', 'Daha çok rezervasyon içeren daha uzun bir dizi'] } },
        { caption: `Hiçbir şeye değmeyen rezervasyonları çıkarın. **${PR.shrink_steps[1].intervals.length} rezervasyon kaldı ve P2 hâlâ ihlal ediliyor.**` },
        { caption: `Birini daha çıkarın. **${PR.shrink_steps[2].intervals.length} rezervasyon kaldı ve P2 hâlâ ihlal ediliyor.**` },
        { caption: '**Daha basit saatlerde de başarısız.** En küçük karşı örnek bu: önce [10:00,11:00), sonra [11:00,12:00). Araçlar bu indirgemeye küçültme (shrinking) der.', principle: true },
      ] },
      { id: 'odd-input', label: 'Geçerli bir süre yerine biçimi bozuk metin', short: 'Tuhaf metin', states: [
        { caption: 'Bir fuzz aracı, ayrıştırıcıya üretilmiş tuhaf metinler veriyor.', prompt: { question: 'Bir fuzz aracının hata bildirebilmesi için neye ihtiyacı vardır?', options: ['Her girdi için sabit bir beklenen çıktıya', 'Her girdinin sağlaması gereken bir özelliğe: net yanıt, çökme yok', 'Rezervasyon işleyicisinin kaynak koduna'] } },
        { caption: `Üretilmiş üç girdi. Bir sayı ve bir sözcük net yanıt alıyor. **Üç boşluk ayrıştırıcıyı çökertiyor.**` },
        { caption: 'Hataya yol açan girdiyi küçültün: üç boşluk, tek boşluk, sonra **boş metin**. Üçü de çökertiyor; en küçüğü boş metin.' },
        { caption: `**Düzeltmeden sonra hiçbir şey çökmüyor.** Boş metin net bir yanıt alıyor: “${trx(FZ.fixed)}”`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const pill = () => el('span', { class: 'w8-pill' }, '');
      const prop = (p, name) => { const t = el('span', { class: 't' }, upperFirst(trx(p.statement))), k = pill(), id = el('b', {}, p.id); const root = cue(api, el('div', { class: 'w8-prop' }, [id, t, k]), name); root.set = (label, kind) => { k.textContent = label; k.className = `w8-pill${kind ? ` is-${kind}` : ''}`; root.classList.toggle('is-ok', kind === 'ok'); root.classList.toggle('is-bad', kind === 'bad'); }; root.setText = (a, b) => { id.textContent = a; t.textContent = b; }; return root; };
      const prop1 = prop(P1, 'property-1'), prop2 = prop(P2, 'property-2');
      const predCode = el('code', { class: 'w8-mono', style: 'font-size:19px;color:var(--accent-strong)' });
      const pred = cue(api, el('div', { class: 'w8-note', style: 'display:flex;gap:12px;align-items:center' }, [el('span', { style: 'font-weight:700' }, 'overlaps(a, b):'), predCode]), 'predicate');
      const svg = window.VC.svg(1264, 212, { label: 'İki odanın 09:00–15:00 arası takvimi; onaylanan ve reddedilen rezervasyonlar gösteriliyor', uid: api.uid });
      svg.classList.add('w8-cal'); cue(api, svg, 'calendar');
      const LANES = { C101: 6, C202: 100 };
      Object.entries(LANES).forEach(([room, y]) => { svg.appendChild(s('rect', { x: CX(CAL.from), y, width: CX(CAL.to) - CX(CAL.from), height: 86, rx: 8, class: 'w8-cal-lane' })); svg.appendChild(text(14, y + 50, room, { class: 'w8-cal-room' })); });
      for (let m = CAL.from; m <= CAL.to; m += 60) { svg.appendChild(s('line', { x1: CX(m), y1: 6, x2: CX(m), y2: 190, class: 'w8-cal-hour' })); svg.appendChild(text(CX(m), 208, clock(m), { class: 'w8-cal-t' })); }
      const bars = [0, 1, 2, 3, 4, 5].map((i) => { const r = s('rect', { height: 36, rx: 6 }), t = text(0, 0, ''); const g = s('g', { class: 'w8-bar' }, [r, t]); svg.appendChild(g); cue(api, g, `booking-${i + 1}`); return { g, r, t }; });
      const calendarWrap = el('div', { 'data-cond': 'strict,touching,reduce' }, svg);
      // the replayable sequence
      const rowsSeq = [0, 1, 2, 3, 4, 5].map((i) => { const cells = [el('td', { class: 'w8-mono' }), el('th', { scope: 'row', class: 'w8-mono' }), el('td', {}), el('td', {})]; return { cells, tr: cue(api, rv(el('tr', {}, cells)), `candidate-${i + 1}`) }; });
      const seqHead = el('tr', {}, [el('th', {}, 'Oda'), el('th', {}, 'Aday'), el('th', {}, 'Sonuç'), el('th', {}, 'Neden')]);
      const tableSeq = cue(api, card([el('table', { class: 'w8-table', 'aria-label': 'Adaylar ve sonuçları' }, [el('thead', {}, seqHead), el('tbody', {}, rowsSeq.map((r) => r.tr))])]), 'candidates');
      tableSeq.setAttribute('data-cond', 'strict,touching');
      // reduction steps
      const stepRows = PR.shrink_steps.map((step, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, trx(step.label)), el('td', { class: 'w8-mono' }, String(step.intervals.length)), el('td', { class: 'w8-mono w8-bad' }, String(step.wrongly_rejected))])), `reduction-${i + 1}`));
      const tableStep = cue(api, card([el('table', { class: 'w8-table', 'aria-label': 'Her indirgeme adımı' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'İndirgeme'), el('th', {}, 'Rezervasyon'), el('th', {}, 'Reddedilen geçerli rezervasyon')])), el('tbody', {}, stepRows)])]), 'reduction-table');
      tableStep.setAttribute('data-cond', 'reduce');
      // fuzzing: inputs instead of a calendar
      const rows = [...FZ.generated, ...FZ.reduced.slice(1)].map((raw, i) => { const outcome = el('span', { class: 'w8-pill' }); const root = cue(api, rv(el('div', { class: 'w8-input' }, [el('code', { class: 'w8-mono' }, quote(raw)), el('span', { style: 'flex:1' }, { 90: 'metin olarak yazılmış bir sayı', ninety: 'bir sözcük', '   ': 'üç boşluk', ' ': 'tek boşluk', '': 'boş metin' }[raw]), outcome])), `input-${i + 1}`); root.outcome = outcome; root.raw = raw; return root; });
      const fixedNote = cue(api, rv(el('div', { class: 'w8-note w8-note--ok' }, `Fuzzing, üretilmiş girdiler vermeyi sürdürür. Özellik basit kalır: ${lowerFirst(trx(FZ.property))}`)), 'fuzz-note');
      const fuzzPanel = el('div', { class: 'w8-stack', 'data-cond': 'odd-input', style: 'gap:9px;height:auto' }, [...rows, fixedNote]);
      stage.append(el('div', { class: 'w8-stack', style: 'gap:9px' }, [el('div', { class: 'w8-grid w8-two' }, [prop1, prop2]), pred, calendarWrap, tableSeq, tableStep, fuzzPanel]));
      return { prop1, prop2, pred, predCode, bars, LANES, rowsSeq, stepRows, rows, fixedNote };
    },
    render(h, v, api) {
      const st = v.state, id = v.conditionId;
      h.pred.style.display = id === 'odd-input' ? 'none' : 'flex';
      h.predCode.textContent = id === 'strict' ? PR.display.strict : PR.display.touching;
      let shown = [];
      if (id === 'strict') {
        shown = P_SEQ.slice(0, st).map((c, i) => ({ str: c.interval, room: c.room, refused: c.expected === 'rejected', wrong: false, i }));
        const why = ['Oda boş', '[10:00,11:00) ile çakışıyor', 'Bitişik: başlangıcı öncekinin bitişiyle aynı', 'Farklı bir oda'];
        h.rowsSeq.forEach((r, i) => { const c = P_SEQ[i]; show(r.tr, !!c && st > i); r.tr.classList.toggle('is-focus', st === i + 1); r.tr.style.display = c ? '' : 'none'; if (c) { r.cells[0].textContent = c.room; r.cells[1].textContent = c.interval; r.cells[2].textContent = verdict(c.expected === 'accepted'); r.cells[2].className = c.expected === 'accepted' ? 'w8-ok' : 'w8-bad'; r.cells[3].textContent = why[i]; } });
        h.prop1.set(st >= 1 ? 'Sağlanıyor' : 'Çalışmadı', st >= 1 ? 'ok' : ''); h.prop2.set(st >= 3 ? 'Sağlanıyor' : 'Henüz sınanmadı', st >= 3 ? 'ok' : '');
      } else if (id === 'touching') {
        const pair = [PR.counterexample.existing, PR.counterexample.candidate];
        shown = runTouching(pair.slice(0, st >= 2 ? 2 : st));
        const why = ['Oda boş', `Karşılaştırmaya göre ${trx(PR.counterexample.wrong_predicate_says)}; kurala göre ${trx(PR.counterexample.rule_says)}`];
        h.rowsSeq.forEach((r, i) => { const c = shown[i]; r.tr.style.display = i < 2 ? '' : 'none'; show(r.tr, !!c); r.tr.classList.toggle('is-bad', !!c && c.wrong); r.tr.classList.remove('is-focus'); if (i < 2) { r.cells[0].textContent = 'C101'; r.cells[1].textContent = pair[i]; r.cells[2].textContent = c ? (c.refused ? 'Ret' : 'Kabul') : ''; r.cells[2].className = c && c.refused ? 'w8-bad' : 'w8-ok'; r.cells[3].textContent = c ? why[i] : ''; } });
        h.prop1.set(st >= 1 ? 'Sağlanıyor' : 'Çalışmadı', st >= 1 ? 'ok' : ''); h.prop2.set(st >= 2 ? 'İhlal ediliyor' : 'Henüz sınanmadı', st >= 2 ? 'bad' : '');
      } else if (id === 'reduce') {
        shown = runTouching(PR.shrink_steps[st].intervals);
        h.stepRows.forEach((row, i) => { show(row, st >= i); row.classList.toggle('is-focus', st === i); });
        h.prop1.set('Sağlanıyor', 'ok'); h.prop2.set('İhlal ediliyor', 'bad');
      } else {
        h.prop1.setText('P', upperFirst(trx(FZ.property))); h.prop1.set(st >= 3 ? 'Sağlanıyor' : st >= 1 ? 'İhlal ediliyor' : 'Çalışmadı', st >= 3 ? 'ok' : st >= 1 ? 'bad' : '');
        const seen = st === 0 ? 0 : st === 1 ? FZ.generated.length : h.rows.length;
        const fix = st >= 3;
        h.rows.forEach((row, i) => { const res = answer(fix ? FZ_OK : FZ_BAD, row.raw); show(row, i < seen); row.outcome.textContent = res === 'crash' ? 'Çöktü' : 'Net yanıt'; row.outcome.className = `w8-pill ${res === 'crash' ? 'is-bad' : 'is-ok'}`; row.classList.toggle('is-bad', res === 'crash' && i < seen); row.classList.toggle('is-ok', res !== 'crash' && fix); });
        show(h.fixedNote, st >= 3);
      }
      if (id !== 'odd-input') h.prop1.setText(P1.id, upperFirst(trx(P1.statement)));
      h.prop2.style.display = id === 'odd-input' ? 'none' : ''; h.prop1.style.gridColumn = id === 'odd-input' ? '1 / -1' : '';
      h.bars.forEach((bar, i) => {
        const b = shown[i];
        bar.g.style.display = b ? '' : 'none';
        if (!b) return;
        const [a, z] = interval(b.str), laneY = h.LANES[b.room], y = laneY + (b.refused ? 46 : 5);
        bar.r.setAttribute('x', CX(a)); bar.r.setAttribute('width', CX(z) - CX(a)); bar.r.setAttribute('y', y);
        bar.t.setAttribute('x', (CX(a) + CX(z)) / 2); bar.t.setAttribute('y', y + 24); bar.t.textContent = `${clock(a)}–${clock(z)}`;
        bar.g.classList.toggle('is-refused', b.refused); bar.g.classList.toggle('is-wrong', b.wrong);
        const isNew = id === 'strict' ? i === st - 1 : id === 'touching' ? i === st - 1 : false;
        if (isNew && api.motion) api.animate(bar.g, b.refused ? [{ transform: 'translateX(-14px)', opacity: 0 }, { transform: 'translateX(9px)', opacity: 1, offset: 0.4 }, { transform: 'translateX(-5px)', offset: 0.7 }, { transform: 'translateX(0)', opacity: 1 }] : [{ transform: 'translateY(-22px)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(.2,.7,.2,1)' });
      });
      if (id === 'touching' && st === 2) glow(api, h.prop2, RED);
      if (id === 'strict' && st === 3) glow(api, h.prop2, GREEN);
      if (id === 'odd-input' && st === 3) glow(api, h.prop1, GREEN);
    },
    print: [
      { title: 'İki özellik ve yeniden oynatılabilir bir dizi', condition: 'strict', state: 5, principle: true, note: 'P1: aynı odanın onaylanmış iki rezervasyonu çakışmaz. P2: geçerli, bitişik bir rezervasyon kabul edilir. Aralıklar yarı açıktır; bu yüzden [10:00,11:00) ile [11:00,12:00) bitişiktir ve ikisine de izin verilir. Bu dört aday sabit örneklerdir; özellik tabanlı araçlar çok daha fazlasını üretir.' },
      { title: 'Değişiklik: karşılaştırma bitişik olanı reddediyor', condition: 'touching', state: 3, note: 'Gösterilen en küçük karşı örnek: önce [10:00,11:00), sonra [11:00,12:00). Karşılaştırma buna çakışma, kural ise bitişik der. P1 sağlanır, P2 ihlal edilir. Her şeyi reddeden bir hizmet P1’i sağlar; iki özelliğin de gerekmesinin nedeni budur.' },
      { title: 'Üretilmiş bir başarısızlığın en küçük biçimine indirgenmesi', condition: 'reduce', state: 3, note: 'Üretilen altı rezervasyon önce üçe, sonra ikiye, sonra daha basit saatlere iner ve P2 her adımda ihlal edilir. Özellik tabanlı araçlar, nedeni görebilmeniz için bu küçük karşı örneği bildirir.' },
      { title: 'İsteğe bağlı derinlik: biçimi bozuk metinle fuzzing', condition: 'odd-input', state: 3, note: 'Bir fuzz aracı üretilmiş girdiler gönderir; özellik ise her metnin çökme olmadan net bir yanıt almasıdır. Hataya yol açan girdi üç boşluktan boş metne iner. Düzeltmeden sonra boş metin net bir yanıt alır ve hiçbir şey çökmez.' },
    ],
  };

  // ------------------------------------------------------------------ 6. Executed is not the same as checked
  const CV_S = { good: snip(CV, 'the correct'), mutant: snip(CV, 'the boundary'), equivalent: snip(CV, 'the equivalent') };
  const COV_LINES = `${CV.coverage.executed}/${CV.coverage.total}`;
  const coverage = {
    id: 'coverage-and-mutation', role: 'bridge', heading: 'Satır çalıştı. Yanıtını kontrol eden oldu mu?',
    lead: 'Kapsama, neyin çalıştığını bildirir. Mutasyon ise şunu sorar: davranış değişseydi test takımı bunu fark eder miydi?',
    principle: 'Kapsama ve mutasyon sonuçları, kanıt hakkında tanı koymaya yarayan işaretlerdir; gereksinimlerin yerini tutmaz.',
    principleShort: 'Zayıf kontrolleri bulmak için iki işareti de kullanın.',
    conditions: [
      { id: 'executed-only', baseline: true, label: 'Yayındaki kod ve hiç assert içermeyen bir test takımı', short: 'Yalnızca çalıştı', states: [
        { caption: 'Bu, yayındaki kod; test takımı onu iki kez çağırıyor.', prompt: { question: 'Her satır çalışmış görünüyor ve koşum yeşil. Bu size ne söyler?', options: ['Satırlar çalıştı; yanıtların doğru olup olmadığı hâlâ belirsiz', 'R-02 doğru uygulanmış', 'İki sınır da kontrol edilmiş'] } },
        { caption: `**Çalışan satır: ${COV_LINES}.** Kapsama, test takımı koşarken çalışan her satırı işaretler.` },
        { caption: 'Test takımı **duration_ok(120)** çağrısını bile yapıyor. Yanıt False geliyor ve kimse onu hiçbir şeyle karşılaştırmıyor.' },
        { caption: `Bir assert ifadesi ekleyin. **Kapsama ${COV_LINES} olarak kalıyor, ama koşum artık başarısız.** Aynı satırlar çalıştı; kanıt ise farklı.`, principle: true },
      ] },
      { id: 'mutant-survives', label: `Mutasyon: ${CV.mutation.from} yerine ${CV.mutation.to}; 120 durumu yok`, short: 'Mutant hayatta', states: [
        { caption: 'Kod artık doğru. Bilerek **<=** yerine **<** yazın: bu bir **mutasyondur**.', prompt: { question: 'Test takımında 120 durumu yok. Mutasyonlu kod çalışınca ne olur?', options: ['Test takımı hemen başarısız olur', 'Bazı satırlar artık çalışmaz', 'Her kontrol geçer: hiçbir şey fark etmez'] } },
        { caption: 'Doğru kodda dört kontrolün hepsi geçiyor.' },
        { caption: `Mutasyonu uygulayın: **${CV.mutation.from} yerine ${CV.mutation.to}**. Çalışma aynı görünüyor: aynı satırlar çalışıyor.` },
        { caption: '**Dört kontrol de hâlâ geçiyor. Mutant hayatta kaldı.** Bu test takımında, iki sürümün farklı yanıt verdiği bir durum yok.', principle: true },
      ] },
      { id: 'mutant-detected', label: 'Aynı mutasyon; test takımında artık 120 var', short: 'Mutant yakalandı', states: [
        { caption: 'Aynı mutasyonu koruyun ve bir durum ekleyin.', prompt: { question: '“120 kabul edilmeli” durumunu ekliyorsunuz. Ne değişir?', options: ['Satır kapsaması artar', 'Mutant artık yakalanır', 'Hiçbir şey: aynı satırlar çalışır'] } },
        { caption: `Test takımında artık beş kontrol var ve kapsama hâlâ **${COV_LINES}**.` },
        { caption: 'Mutantta **120 için False dönüyor ve kontrol başarısız oluyor. Mutant yakalandı.**' },
        { caption: 'Sınırlı ama yararlı bir şey öğrendiniz: bu test takımı bu sınır değişikliğini fark ediyor. Neyin doğru olduğuna hâlâ R-02 karar verir.', principle: true },
      ] },
      { id: 'equivalent', label: `İkinci bir mutasyon: ${CV.equivalent.from} yerine ${CV.equivalent.to}`, short: 'Eşdeğer değişiklik', states: [
        { caption: `Araç bir de **${CV.equivalent.from} yerine ${CV.equivalent.to}** değişikliğini deniyor.`, prompt: { question: 'Hiçbir tam dakika bu ikisini ayırt edemez. Bu mutantın hayatta kalması ne gerektirir?', options: ['Yakalanana kadar daha çok test durumu', 'Kod hakkında bir hata raporu', 'Sizin değerlendirmenizi: ikisi aynı davranır'] } },
        { caption: 'Her kontrol iki sürümde de aynı yanıtı veriyor. **Mutant hayatta kalıyor** ve tam dakikalı hiçbir yeni durum bunu değiştiremez.' },
        { caption: `İki mutant denendi, biri yakalandı: **${trx(CV.score.formula)} = ${CV.score.detected} / ${CV.score.valid} = %${CV.score.percent}**. Puan, bakılacak yerleri gösterir. Bu iki mutanttan biri yeni bir test gerektirmiyor.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const metric = (k, name) => { const b = el('span', {}); const root = cue(api, el('div', { class: 'w8-metric' }, [el('b', {}, k), b])); root.set = (val, kind) => { b.textContent = val; root.classList.toggle('is-ok', kind === 'ok'); root.classList.toggle('is-bad', kind === 'bad'); root.classList.toggle('is-warn', kind === 'warn'); }; api.cue(root, name); return root; };
      const mLines = metric('Çalışan satır', 'metric-lines'), mAssert = metric('Karşılaştırılan yanıt', 'metric-assertions'), mVerdict = metric('Sonuç', 'metric-verdict');
      const bar = el('div', { class: 'w8-runbar', style: 'margin-top:8px' }, el('i')); mLines.appendChild(bar);
      const srcCode = code(api, CV.source_code, 'code-under-test'); srcCode.classList.add('w8-code--big');
      const srcTitle = title('Test edilen kod');
      const srcCard = cue(api, card([srcTitle, srcCode]), 'source');
      const mutDiff = cue(api, rv(el('div', {}, [title('Mutasyon'), el('div', { 'data-mut': '' })])), 'mutation');
      const ranBar = () => el('div', { class: 'w8-runbar is-on' }, el('i'));
      const execRow = cue(api, rv(el('div', { class: 'w8-exec' }, [el('b', {}, 'Doğru kod'), ranBar(), el('span', {}, `${COV_LINES} satır çalıştı`), el('b', {}, 'Mutant'), ranBar(), el('span', {}, `${COV_LINES} satır çalıştı`)])), 'execution-compare');
      const rows = [0, 1, 2, 3, 4].map((i) => { const cells = [el('th', { scope: 'row', class: 'w8-mono', style: 'white-space:nowrap' }), el('td', {}), el('td', {})]; return { cells, tr: cue(api, el('tr', {}, cells), `suite-row-${i + 1}`) }; });
      const h1 = el('th', {}, 'Test takımı'), h2 = el('th', {}), h3 = el('th', {});
      const suite = cue(api, card([el('table', { class: 'w8-table w8-table--big', 'aria-label': 'Test takımının kod ve mutant üzerindeki sonuçları' }, [el('thead', {}, el('tr', {}, [h1, h2, h3])), el('tbody', {}, rows.map((r) => r.tr))])]), 'suite');
      const note = cue(api, rv(el('div', { class: 'w8-note' })), 'conclusion');
      stage.append(el('div', { class: 'w8-stack' }, [
        el('div', { class: 'w8-grid w8-three' }, [mLines, mAssert, mVerdict]),
        el('div', { class: 'w8-grid', style: 'grid-template-columns:minmax(0,.86fr) minmax(0,1.14fr);gap:16px' }, [el('div', { class: 'w8-stack', style: 'height:auto' }, [srcCard, mutDiff, execRow]), suite]),
        note]));
      return { mLines, mAssert, mVerdict, bar, srcCode, srcTitle, mutDiff, execRow, rows, h2, h3, note };
    },
    render(h, v, api) {
      const st = v.state, id = v.conditionId;
      const setRows = (data) => h.rows.forEach((r, i) => { const d = data[i]; r.tr.style.display = d ? '' : 'none'; if (!d) return; r.cells[0].textContent = d[0]; r.cells[1].replaceChildren(...[].concat(d[1])); r.cells[2].replaceChildren(...[].concat(d[2])); r.tr.classList.toggle('is-bad', !!d[3]); r.tr.classList.toggle('is-focus', !!d[4]); });
      const passFail = (ok) => [mark(ok), ok ? 'Geçiyor' : 'Başarısız'];
      const check = (n, snippet) => answer(snippet, n) === required(n);
      if (id === 'executed-only') {
        h.srcCode.setCode(CV.shipped_code); h.srcTitle.textContent = 'Test edilen kod · yayındaki';
        h.srcCode.ranLines(st >= 1 ? [1, 2] : []); h.srcCode.focusLines([]); h.srcCode.badLines([]);
        h.h2.textContent = 'Dönen yanıt'; h.h3.textContent = 'R-02 ile karşılaştırıldı mı?';
        const data = CV.no_assert_suite.map((call, i) => { const n = i ? 120 : 60; return [call, st >= 1 ? answer(S1.exclusive, n) ? 'True' : 'False' : '', st >= 2 ? 'Hayır: ona bakan yok' : '', false, st === 2 && n === 120]; });
        if (st >= 3) data.push([CV.added_assertion, 'False', passFail(false), true, true]);
        setRows(data);
        h.bar.classList.toggle('is-on', st >= 1);
        h.mLines.set(st >= 1 ? COV_LINES : 'Çalışmadı', st >= 1 ? 'ok' : '');
        h.mAssert.set(st >= 3 ? '1' : st >= 1 ? '0' : 'Çalışmadı', st >= 3 ? 'ok' : st >= 1 ? 'warn' : '');
        h.mVerdict.set(st >= 3 ? 'Başarısız' : st >= 1 ? 'Yeşil' : 'Çalışmadı', st >= 3 ? 'bad' : st >= 1 ? 'ok' : '');
        show(h.mutDiff, false); show(h.execRow, false);
        show(h.note, st >= 3); h.note.textContent = `Yine ${COV_LINES} satır. Artık bir yanıt R-02 ile karşılaştırılıyor ve hata ortaya çıkıyor.`;
      } else {
        const equiv = id === 'equivalent', suiteCases = id === 'mutant-survives' ? CV.suite_without_120 : CV.suite_with_120;
        const mutated = equiv ? st >= 1 : st >= 2;
        const snippet = equiv ? CV_S.equivalent : CV_S.mutant, fromTo = equiv ? CV.equivalent : CV.mutation;
        h.srcCode.setCode(mutated ? CV.source_code.replace(fromTo.from, fromTo.to) : CV.source_code); h.srcTitle.textContent = mutated ? 'Test edilen kod · mutasyonlu' : 'Test edilen kod · doğru';
        h.srcCode.ranLines(st >= 1 ? [1] : []); h.srcCode.focusLines(mutated ? [2] : []); h.srcCode.badLines([]);
        if (!mutated && st >= 1) h.srcCode.ranLines([1, 2]);
        h.h2.textContent = 'Doğru kodda'; h.h3.textContent = mutated ? 'Mutantta' : '';
        const showCases = id === 'mutant-detected' && st === 0 ? CV.suite_without_120 : suiteCases;
        const reveal = mutated && (id !== 'mutant-survives' || st >= 3);
        setRows(showCases.map((n) => { const a = check(n, CV_S.good), b = check(n, snippet); return [`duration_ok(${n}) == ${required(n) ? 'True' : 'False'}`, st >= 1 || equiv ? passFail(a) : '', reveal ? passFail(b) : '', reveal && !b, id === 'mutant-detected' && n === 120 && st >= 1]; }));
        const box = h.mutDiff.querySelector('[data-mut]');
        box.replaceChildren(diff(api, `    return 30 <= minutes ${fromTo.from}`, `    return 30 <= minutes ${fromTo.to}`, `mutation-${id}`));
        show(h.mutDiff, mutated); show(h.execRow, mutated);
        const ran = id === 'mutant-detected' || equiv || st >= 1;
        h.bar.classList.toggle('is-on', ran);
        h.mLines.set(ran ? COV_LINES : 'Çalışmadı', ran ? 'ok' : '');
        h.mAssert.set(ran ? String(showCases.length) : 'Çalışmadı', ran ? 'ok' : '');
        const finished = mutated && (equiv ? st >= 1 : st >= 2 && (id === 'mutant-survives' ? st >= 3 : true));
        const detected = showCases.some((n) => !check(n, snippet));
        h.mVerdict.set(equiv ? (st >= 2 ? `Puan: %${CV.score.percent}` : st >= 1 ? 'Hayatta kaldı' : 'Çalışmadı') : finished ? (detected ? 'Yakalandı' : 'Hayatta kaldı') : mutated ? 'Çalışıyor' : 'Çalışmadı', equiv ? 'warn' : finished ? (detected ? 'ok' : 'bad') : '');
        const notes = { 'mutant-survives': 'Hayatta kalan bir mutant, eksik bir duruma işaret eder. Bu test takımı 120’yi hiç sormuyor.', 'mutant-detected': '120 durumuyla test takımı bu değişikliği fark ediyor. Bu sonucun size söylediği tam olarak budur.', equivalent: `${CV.equivalent.from} ve ${CV.equivalent.to} her tam dakika için aynı yanıtı verir. Mutasyon araçları böyle bir değişikliği işaretlemenize izin verir; bundan sonra puanı düşürmez.` };
        show(h.note, equiv ? st >= 2 : st >= (id === 'mutant-detected' ? 2 : 3)); h.note.textContent = notes[id];
      }
      if (st === 3 && id === 'executed-only') glow(api, h.mVerdict, RED);
      if (st === 2 && id === 'mutant-detected') glow(api, h.mVerdict, GREEN);
      if (st === 3 && id === 'mutant-survives') glow(api, h.mVerdict, RED);
      if (id !== 'executed-only' && ((id === 'equivalent' && st === 1) || (id !== 'equivalent' && st === 2))) changePulse(api, h.srcCode);
    },
    print: [
      { title: 'Satır çalıştı, yanıtı okunmadı', condition: 'executed-only', state: 3, note: `Test takımı duration_ok(120) çağrısını yaptı ve yanıta hiç bakmadı. Çalışan satır: ${COV_LINES}. Eklenen tek bir assert ifadesi kapsamayı değiştirmez, ama koşumu başarısız kılar; çünkü yayındaki karşılaştırma 120’yi reddeder.`, principle: true },
      { title: '120 durumu eksikken mutant hayatta kalıyor', condition: 'mutant-survives', state: 3, note: 'Mutasyon, <= 120 yerine < 120 yazar. 29, 30, 60 ve 121’den oluşan test takımı iki sürümde de geçer; bu yüzden mutant hayatta kalır. Eksik durum 120’dir.' },
      { title: 'Eklenen tek bir assert ifadesi onu yakalıyor', condition: 'mutant-detected', state: 3, note: 'Eklenen ifade: duration_ok(120) == True. Test takımı artık mutantta başarısız olur. Sınırlı sonuç: bu test takımı bu sınır değişikliğini fark eder. Neyin doğru olduğuna hâlâ R-02 karar verir.' },
      { title: 'Eşdeğer değişiklikler değerlendirme gerektirir', condition: 'equivalent', state: 2, note: 'Tam dakikalarda <= 120 ile < 121 her zaman uyuşur; bu yüzden ne eklerseniz ekleyin bu mutant hayatta kalır. Hiçbir şey işaretlenmeden önce puan: yakalanan / geçerli = 1 / 2 = %50. Bunu, nereye bakılacağını gösteren bir işaret olarak okuyun.' },
    ],
  };

  // ------------------------------------------------------------------ 7. Repeatable observations
  const RO_C = snip(RO, 'may Ari'), RO_W = snip(RO, 'a check that waits'), RO_F = snip(RO, 'booking and notification');
  const WALLX = (m) => 632 + (m - 600) * 130, FIXX = (m) => 632 + (m - 600) * 4.2;
  const minutesOf = (c) => { const [h_, m] = c.split(':').map(Number); return h_ * 60 + m; };
  const repeatable = {
    id: 'repeatable-observation', role: 'bridge', heading: 'Aynı kod, aynı kontrol. Neden önce geçiyor, sonra başarısız oluyor?',
    lead: 'Bir kontrol, listelemediğiniz şeyleri de okur: saati, bir gecikmeyi, komşu bir testi. Bunları kontrolün içine alın.',
    principle: 'İlgisiz değişkenliği denetim altına alın; böylece başarısız bir kontrol, incelenen davranış hakkında bir şey söyler.',
    principleShort: 'Önemsiz olması gerekeni sabitleyin ki başarısızlığın bir anlamı olsun.',
    conditions: [
      { id: 'wall-clock', baseline: true, label: 'Kontrol, saati sistem saatinden okuyor', short: 'Sistem saati', states: [
        { caption: `Kontrol, ${RO.booking.owner}’nin ${RO.booking.start}’da başlayan ${RO.booking.id} rezervasyonunu iptal edebileceğini söylüyor. Saati sistem saatinden okuyor.`, prompt: { question: 'Aynı kontrol bir koşumda geçiyor, sonraki bir koşumda başarısız oluyor. Kod değişmedi. Ne değişti?', options: ['Kural bir gecede değişti', 'Sistem saati, rezervasyonun başlangıcını geçti', 'Hiçbir şey: geçene kadar yeniden çalıştırın'] } },
        { caption: '1. koşum, **09:58**: iptale izin veriliyor. Kontrol geçiyor.' },
        { caption: '2. koşum, **09:59**: yine geçiyor.' },
        { caption: '3. koşum, **10:00**: iptale izin verilmiyor, çünkü rezervasyon başladı. **Kodda hiçbir şey değişmeden kontrol başarısız oluyor.**' },
        { caption: '4. koşum, **10:01**: yine başarısız. **R-03 dört koşumda da haklıydı.** Saat, bu kontrolün hiç denetlemediği bir girdidir.', principle: true },
      ] },
      { id: 'teaching-clock', label: 'Kontrol kendi saatini ayarlıyor', short: 'Sabit saat', states: [
        { caption: 'Saati kontrole dışarıdan verin ve 09:00’a sabitleyin.', prompt: { question: 'Saat 09:00’a sabitlendi. Beş koşumda ne olur?', options: ['Ne zaman çalıştırırsanız çalıştırın, beş özdeş geçiş', '10:00’dan önce geçer, sonra başarısız olur', 'Önceki gibi rastgele sonuçlar'] } },
        { caption: '**09:00, beş koşum, beş geçiş.** Kontrolü günün hangi saatinde çalıştırdığınız artık önemli değil.' },
        { caption: '**10:00, yani başlangıç anı, artık kendi başına bir durum.** Beş koşumun hepsinde, R-03’ün söylediği gibi, izin yok. Ancak şans eseri denk gelebileceğiniz bir sınır, artık kontrolde bir satır.', principle: true },
      ] },
      { id: 'injected-failure', label: 'Saat sabit kalıyor; kasıtlı tek bir bildirim hatası oluşturuluyor', short: 'Kasıtlı hata', states: [
        { caption: 'Bildirimi kontrol etmenin iki yolu.', prompt: { question: 'Bildirim kontrolü ara sıra başarısız oluyor. Hangi sürüm size davranış hakkında bir şey söyler?', options: ['Daha uzun bekle ve yeşil olana kadar yeniden çalıştır', 'Denetimli bir sağlayıcıyla tek bir hata oluştur ve R-04’ü kontrol et', 'Kontrolü kaldır'] } },
        { caption: '**Bekleyen kontrol.** İki saniye bekliyor ve umut ediyor. Sonuç her koşumun gecikmesine bağlı ve R-04 hakkında hiçbir şey söylemiyor.' },
        { caption: `**Kasıtlı hata.** Denetimli bir sağlayıcı, istendiğinde hata veriyor. Beş koşum, her seferinde aynı başarısızlık: **${trx(RO.defect_message)}**. Bu mesaj koddaki bir hatayı gösteriyor.` },
        { caption: `İşleyiciyi onarın. **Beş koşum, beş geçiş:** rezervasyon: ${trx(RO.repaired_state.booking)}; bildirim: ${trx(RO.repaired_state.notification)}.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const ruleId = el('span', { class: 'w8-rule-id' }), ruleText = el('span', {});
      const rule = cue(api, el('div', { class: 'w8-rule', style: 'font-size:20px;font-weight:550' }, [ruleId, ruleText]), 'rule');
      const svg = window.VC.svg(1264, 158, { label: 'Rezervasyonun başlangıcı çevresinde bir zaman çizgisi; bir işaretçi, o koşumda okunan saati gösteriyor', uid: api.uid });
      svg.classList.add('w8-clock'); cue(api, svg, 'timeline');
      svg.appendChild(s('rect', { x: 24, y: 52, width: 608, height: 58, class: 'w8-zone--ok', rx: 8 }));
      svg.appendChild(s('rect', { x: 632, y: 52, width: 608, height: 58, class: 'w8-zone--bad', rx: 8 }));
      svg.appendChild(text(188, 87, 'Başlangıç şimdiden sonra: izin var', { class: 'w8-zone-t', style: 'fill:var(--ok)' }));
      svg.appendChild(text(1100, 87, 'Başladı: izin yok', { class: 'w8-zone-t', style: 'fill:var(--bad)' }));
      svg.appendChild(s('line', { x1: 632, y1: 40, x2: 632, y2: 118, class: 'w8-start' }));
      const startT = text(632, 142, `${RO.booking.id} başlangıcı: ${RO.booking.start}`, { class: 'w8-start-t' }); svg.appendChild(startT);
      const handT = text(0, 22, '');
      const hand = s('g', { class: 'w8-hand' }, [handT, s('line', { x1: 0, y1: 30, x2: 0, y2: 116 }), s('path', { d: 'M-11,28 L11,28 L0,44 Z' })]);
      svg.appendChild(hand); cue(api, hand, 'clock-marker');
      const clockWrap = el('div', { 'data-cond': 'wall-clock,teaching-clock' }, svg);
      const leftTitle = title(''), leftCode = code(api, RO.wall_code, 'check-code');
      const leftCard = cue(api, card([leftTitle, leftCode]), 'check-card');
      const strip = el('div', { class: 'w8-strip', style: 'grid-template-columns:repeat(4,minmax(0,1fr))' });
      const runs = [0, 1, 2, 3, 4].map((i) => { const b = el('b', {}), v2 = el('span', { class: 'v' }), r = el('span', { class: 'r' }); const root = cue(api, rv(el('div', { class: 'w8-run' }, [b, v2, r])), `run-${i + 1}`); root.set = (head, val, res, ok) => { b.textContent = head; v2.textContent = val; r.textContent = res; root.classList.toggle('is-ok', ok); root.classList.toggle('is-bad', !ok); }; strip.append(root); return root; });
      const stripTitle = title('');
      const runCard = cue(api, card([stripTitle, strip]), 'run-card');
      const atStart = cue(api, rv(card([title('Başlangıç anı artık kendi başına bir durum'), el('div', { class: 'w8-strip', style: 'grid-template-columns:repeat(5,minmax(0,1fr))' }, [0, 1, 2, 3, 4].map((i) => el('div', { class: 'w8-run is-ok' }, [el('b', {}, `${i + 1}. koşum`), el('span', { class: 'v' }, RO.fixed_clocks[1].clock), el('span', { class: 'r' }, trx(RO.fixed_clocks[1].expected))])))])), 'at-start-runs');
      atStart.setAttribute('data-cond', 'teaching-clock');
      const finding = cue(api, rv(el('div', { class: 'w8-note' })), 'finding');
      const clockPanel = el('div', { class: 'w8-stack', 'data-cond': 'wall-clock,teaching-clock', style: 'height:auto' }, [el('div', { class: 'w8-grid', style: 'grid-template-columns:590px minmax(0,1fr);gap:14px' }, [leftCard, runCard]), atStart]);
      // injected failure: two lanes
      const lane = (head, src, name, count) => {
        const st = el('div', { class: 'w8-strip', style: `grid-template-columns:repeat(${count},minmax(0,1fr))` });
        const items = Array.from({ length: count }, (_, i) => { const b = el('b', {}), v2 = el('span', { class: 'v' }), r = el('span', { class: 'r' }); const root = cue(api, rv(el('div', { class: 'w8-run' }, [b, v2, r])), `${name}-run-${i + 1}`); root.set = (hd, val, res, ok) => { b.textContent = hd; v2.textContent = val; r.textContent = res; root.classList.toggle('is-ok', ok); root.classList.toggle('is-bad', !ok); }; st.append(root); return root; });
        const message = rv(el('div', { class: 'w8-note' })); cue(api, message, `${name}-message`);
        return { items, message, root: cue(api, card([title(head), code(api, src, `${name}-code`), el('div', { style: 'height:9px' }), st, el('div', { style: 'height:9px' }), message]), name) };
      };
      const wait = lane('Bekleyen kontrol', trx(RO.wait_code), 'waiting', RO.wait_runs.length), fake = lane('Kasıtlı hata', RO.fake_code, 'injected', RO.fixed_runs);
      const injected = el('div', { class: 'w8-grid w8-two', 'data-cond': 'injected-failure' }, [wait.root, fake.root]);
      stage.append(el('div', { class: 'w8-stack' }, [rule, clockWrap, clockPanel, injected, finding]));
      return { ruleId, ruleText, hand, handT, startT, leftTitle, leftCode, runs, stripTitle, strip, atStart, finding, wait, fake };
    },
    render(h, v, api) {
      const st = v.state, id = v.conditionId;
      h.ruleId.textContent = id === 'injected-failure' ? RULES[3][0] : 'R-03';
      h.ruleText.textContent = id === 'injected-failure' ? RULES[3][1] : upperFirst(trx(RO.rule).replace('R-03: ', ''));
      const place = (x, label) => { h.hand.style.transform = `translateX(${x}px)`; h.hand.setAttribute('transform', `translate(${x} 0)`); h.handT.textContent = label; };
      if (id === 'wall-clock') {
        h.leftTitle.textContent = 'Kontrol'; h.leftCode.setCode(RO.wall_code); h.leftCode.focusLines([1]);
        h.stripTitle.textContent = 'Aynı kodun dört koşumu'; h.strip.style.gridTemplateColumns = 'repeat(4,minmax(0,1fr))';
        const now = st >= 1 ? RO.wall_runs[st - 1].clock : RO.wall_runs[0].clock;
        place(WALLX(minutesOf(now)), st >= 1 ? now : '');
        h.hand.style.opacity = st >= 1 ? 1 : 0;
        h.runs.forEach((run, i) => { const r = RO.wall_runs[i]; run.style.display = r ? '' : 'none'; if (!r) return; const allowed = answer(RO_C, minutesOf(r.clock), 600); run.set(`${r.run}. koşum`, r.clock, allowed ? 'Geçiyor' : 'Başarısız', allowed); show(run, st > i); });
        show(h.finding, st >= 4); h.finding.textContent = 'Kural her seferinde haklıydı. Buradaki kırmızı koşum günün saatiyle ilgilidir ve insanlara kırmızı koşumları görmezden gelmeyi öğretir.';
      } else if (id === 'teaching-clock') {
        h.leftTitle.textContent = 'Aynı kontrol; saati dışarıdan veriliyor'; h.leftCode.setCode(RO.fixed_code); h.leftCode.focusLines(st >= 2 ? [4, 5] : st >= 1 ? [1, 2] : []);
        h.stripTitle.textContent = `Saat ${RO.fixed_clocks[0].clock} iken beş koşum`; h.strip.style.gridTemplateColumns = 'repeat(5,minmax(0,1fr))';
        const at = st >= 2 ? RO.fixed_clocks[1].clock : RO.fixed_clocks[0].clock;
        place(FIXX(minutesOf(at)), at); h.hand.style.opacity = 1;
        h.runs.forEach((run, i) => { run.style.display = ''; run.set(`${i + 1}. koşum`, RO.fixed_clocks[0].clock, 'Geçiyor', true); show(run, st >= 1); });
        show(h.atStart, st >= 2);
        show(h.finding, st >= 2); h.finding.textContent = `Saat ${RO.fixed_clocks[1].clock}: ${lowerFirst(trx(RO.fixed_clocks[1].expected))}, çünkü ${trx(RO.fixed_clocks[1].reason)}. Kırmızı bir koşum artık davranışın değiştiği anlamına gelir.`;
      } else {
        RO.wait_runs.forEach((r, i) => { const ok = answer(RO_W, r.delay_ms); h.wait.items[i].set(`${r.run}. koşum`, `${(r.delay_ms / 1000).toFixed(1).replace('.', ',')} sn`, ok ? 'Geçiyor' : 'Başarısız', ok); show(h.wait.items[i], st >= 1); });
        const repaired = st >= 3, [book] = answer(RO_F, !repaired);
        h.fake.items.forEach((item, i) => { item.set(`${i + 1}. koşum`, trx(book), repaired ? 'Geçiyor' : 'Başarısız', repaired); item.querySelector('.v').style.fontSize = '16px'; show(item, st >= 2); });
        show(h.wait.message, st >= 1); h.wait.message.textContent = 'Aynı kod, farklı gecikmeler. Kırmızı koşum mesajın geç kaldığını söyler; kural hakkında hiçbir şey söylemez.';
        show(h.fake.message, st >= 2); h.fake.message.textContent = repaired ? `Rezervasyon: ${trx(RO.repaired_state.booking)}. Bildirim: ${trx(RO.repaired_state.notification)}.` : trx(RO.defect_message);
        h.fake.message.className = `w8-note ${repaired ? 'w8-note--ok' : 'w8-note--bad'} rv rv--rise${st >= 2 ? ' is-shown' : ''}`;
        show(h.finding, false);
      }
      if (id === 'wall-clock' && st === 3) glow(api, h.runs[2], RED);
      if (id === 'injected-failure' && st === 2) glow(api, h.fake.message, RED);
      if (id === 'injected-failure' && st === 3) glow(api, h.fake.message, GREEN);
    },
    print: [
      { title: 'Denetlenmeyen girdi: sistem saati', condition: 'wall-clock', state: 4, principle: true, note: 'Aynı kontrol 09:58, 09:59, 10:00 ve 10:01’de çalışır. R-03 dört koşumda da haklıdır; saat, rezervasyonun 10:00 başlangıcını geçmiştir. Bu saat değerleri benzetimle üretilmiştir.' },
      { title: 'Denetim altındaki girdi: kontrolün ayarladığı saat', condition: 'teaching-clock', state: 2, note: 'Saat 09:00’a sabitken: her koşumda izin verilir. Saat 10:00’a, yani başlangıç anına sabitken: her koşumda izin verilmez, çünkü başlangıç şimdiden sonra değildir.' },
      { title: 'Değişiklik: kasıtlı tek bir bildirim hatası', condition: 'injected-failure', state: 3, note: 'Bekleyen kontrol, benzetimle üretilen gecikmeye göre geçer ya da başarısız olur. Denetimli hata, işleyici onarılana kadar her seferinde tekrarlanır ve mesajı R-04’ü gösterir. Onarımdan sonra: rezervasyon Onaylandı; bildirim Başarısız, görünür ve yeniden denenmeye hazır.' },
    ],
  };

  // ------------------------------------------------------------------ 8. Checks as feedback
  const TF_S = snip(TF, 'the corrected predicate');
  const feedback = {
    id: 'testing-as-feedback', role: 'bridge', heading: 'Hatayı düzeltmeden önce ne yapılmalı?',
    lead: 'Ari’nin reddedilen isteğine dönün. Nedeni dört küçük adımda bulun, değişikliği bir kontrol yönlendirsin.',
    principle: 'Testler geri bildirim araçlarıdır; değerleri, korudukları iddialara, gözlemlere ve varsayımlara bağlıdır.',
    principleShort: 'Bir kontrol, koruduğu şey kadar iyidir.',
    conditions: [
      { id: 'debug-first', baseline: true, label: 'Dört adımda hata ayıklayın, sonra başarısız bir kontrol eşliğinde düzeltin', short: 'Önce hata ayıklama', states: [
        { caption: 'Ari’nin 120 dakikalık rezervasyonu reddediliyor ve kodla ilgili bir şüpheniz var.', prompt: { question: 'Önce ne yapılmalı?', options: ['Doğrulama fonksiyonunu baştan yazmak', 'İsteğe bir yeniden deneme eklemek', 'Hatayı 120 dakikalık durumla yeniden üretmek'] } },
        { caption: `**Yeniden üretin.** ${trx(TF.moves[0].detail)} Artık çalıştırabileceğiniz bir şey var.` },
        { caption: `**Küçültün.** ${trx(TF.moves[1].detail)}` },
        { caption: `**Tek bir hipotez kurun.** ${trx(TF.moves[2].detail)} Her seferinde tek bir fikir; böylece bir sonraki sonuç onu doğrular ya da çürütür.` },
        { caption: `**Doğrulayın.** ${trx(TF.moves[3].detail)}` },
        { caption: `En küçük hatayı odaklı bir kontrole dönüştürün: **${TF.failing_check}**. Kontrol, beklediğiniz nedenle başarısız oluyor.` },
        { caption: 'En küçük değişikliği yapın: tek bir karakter.' },
        { caption: '**Yeniden çalıştırın.** Altı sınır durumunun hepsi geçiyor ve bu kontrol, kuralın anlamını korumak üzere kalıyor.', principle: true },
      ] },
      { id: 'check-first', label: 'Kontrol, koddan önce yazılıyor', short: 'Önce kontrol', states: [
        { caption: 'Aynı kural, farklı sıra: önce kontrolü yazın.', prompt: { question: 'Kontrolü koddan önce yazıyorsunuz. Bu size ne kazandırır?', options: ['Beklenen davranış, değişiklikten önce açıkça belirtilir', 'Gereksinim kendiliğinden doğru olur', 'Artık incelemeye gerek kalmaz'] } },
        { caption: 'Kontrol, beklenen davranışı belirtiyor ve davranış henüz var olmadığı için **başarısız oluyor**.' },
        { caption: 'Yalnızca kontrolün **geçmesine** yetecek kadar kod yazın. Bu sıraya **önce test yaklaşımı (test-first)** denir.' },
        { caption: `Kontrol, ancak türetildiği gereksinim kadar doğrudur. ${trx(TF.wrong_requirement)}`, principle: true },
      ] },
      { id: 'refactor', label: 'Düzeltilen koşul yeniden düzenleniyor; sözleşmesi aynı kalıyor', short: 'Yeniden düzenleme', states: [
        { caption: 'Düzeltme tamam. Şimdi koddaki sınırlara ad verin.', prompt: { question: 'Bu yeniden düzenlemeden sonra kontroller size ne söylemeli?', options: ['Yeni yanıtlar, çünkü kod değişti', 'Her durumda aynı yanıtlar', 'Hiçbir şey: yeniden düzenleme kontrol gerektirmez'] } },
        { caption: 'Yapı değişiyor: sınırların artık adları var. Kararın ise aynı kalması amaçlanıyor.' },
        { caption: '**Altı durumun hepsi aynı yanıtı veriyor.** Kod değişirken kontroller anlamı sabit tuttu.' },
        { caption: 'Bunun neyi açık bıraktığını da söyleyin: aşağıdaki koşullar burada hiç sınanmadı. Daha üst düzey kontrollerin hâlâ kendi işi var.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const moves = TF.moves.map((m, i) => cue(api, el('div', { class: 'w8-move' }, [el('span', { class: 'n' }, String(i + 1)), el('span', { class: 'h' }, ''), rv(el('p', {}, trx(m.detail)))]), `move-${m.id}`));
      const movesRow = el('div', { class: 'w8-grid', style: 'grid-template-columns:repeat(4,minmax(0,1fr));gap:10px', 'data-cond': 'debug-first' }, moves);
      const svg = window.VC.svg(1264, 120, { label: 'Gereksinimden başarısız kontrole, en küçük değişikliğe ve yeniden kontrole giden bir döngü', uid: api.uid });
      svg.classList.add('w8-loop'); cue(api, svg, 'loop');
      const boxes = TF.loop.map((label, i) => { const g = window.VC.node({ x: 18 + i * 312, y: 6, w: 260, h: 62, label: trx(label) }); svg.appendChild(g); cue(api, g, `loop-${i + 1}`); return g; });
      boxes.slice(1).forEach((b, i) => arrow(svg, { fromBox: boxes[i], toBox: b, kind: 'accent', fromSide: 'right', toSide: 'left' }));
      const back = arrow(svg, { from: { x: 1090, y: 68 }, to: { x: 148, y: 70 }, kind: 'ok', via: [{ x: 1090, y: 104 }, { x: 148, y: 104 }], cls: 'rv rv--draw', label: 'bundan sonra anlamı korur', labelDy: -8 });
      cue(api, back, 'loop-back');
      const srcCode = code(api, CV.shipped_code, 'code');
      const srcTitle = title('Kod');
      const srcCard = cue(api, card([srcTitle, srcCode]), 'code-card');
      const checkCode = code(api, TF.failing_check, 'focused-check');
      const checkCard = cue(api, rv(card([title('Odaklı kontrol'), checkCode])), 'focused-check-card');
      const diffBox = cue(api, rv(el('div', {}, diff(api, TF.before, TF.after, 'fix'))), 'smallest-change');
      const rows = TF.check_cases.map((n) => { const cells = [el('th', { scope: 'row', class: 'w8-mono' }, String(n)), el('td', {}, verdict(required(n))), el('td', {})]; return { n, cells, tr: cue(api, el('tr', {}, cells), `case-${n}`) }; });
      const resultTable = cue(api, card([el('table', { class: 'w8-table', 'aria-label': 'Altı sınır durumu' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Dakika'), el('th', {}, 'R-02’ye göre'), el('th', {}, 'Kodun yanıtı')])), el('tbody', {}, rows.map((r) => r.tr))])]), 'results');
      const open = cue(api, rv(card([title('Bu kontrollerin sınamadıkları'), el('ul', { class: 'w8-small', style: 'display:flex;flex-direction:column;gap:4px' }, TF.untested.map((t) => el('li', {}, trx(t))))])), 'untested');
      open.setAttribute('data-cond', 'refactor');
      stage.append(el('div', { class: 'w8-stack', style: 'gap:9px' }, [movesRow, svg,
        el('div', { class: 'w8-grid', style: 'grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px' }, [el('div', { class: 'w8-stack', style: 'gap:9px;height:auto' }, [srcCard, checkCard, diffBox]), el('div', { class: 'w8-stack', style: 'gap:9px;height:auto' }, [resultTable, open])])]));
      return { moves, boxes, back, srcCode, srcTitle, checkCard, checkCode, diffBox, rows, open };
    },
    render(h, v, api) {
      const st = v.state, id = v.conditionId;
      const setLoop = (now, done) => h.boxes.forEach((b, i) => { b.classList.toggle('is-now', i === now); b.classList.toggle('is-done', i < done); });
      let results;   // 'shipped' | 'fixed' | null
      if (id === 'debug-first') {
        h.moves.forEach((m, i) => { const at = i + 1; m.classList.toggle('is-now', st === at); m.classList.toggle('is-done', st > at); m.querySelector('.h').textContent = st >= at ? trx(TF.moves[i].label) : 'Adım'; show(m.querySelector('p'), st >= at); });
        setLoop(st >= 7 ? 3 : st === 6 ? 2 : st === 5 ? 1 : st >= 1 ? 0 : -1, st >= 7 ? 3 : st === 6 ? 2 : st === 5 ? 1 : 0);
        show(h.back, st >= 7);
        h.srcCode.setCode(st >= 6 ? CV.source_code : CV.shipped_code); h.srcCode.focusLines(st === 3 || st === 4 || st === 6 ? [2] : []);
        show(h.checkCard, st >= 5); show(h.diffBox, st >= 6);
        results = st >= 7 ? 'fixed' : st === 4 ? 'probe' : st >= 5 ? 'one' : null;
      } else if (id === 'check-first') {
        setLoop(st >= 2 ? 2 : st === 1 ? 1 : 0, st >= 2 ? 2 : st === 1 ? 1 : 0);
        show(h.back, st >= 3);
        h.srcCode.setCode(st >= 2 ? CV.source_code : CV.shipped_code); h.srcCode.focusLines(st === 2 ? [2] : []);
        show(h.checkCard, st >= 1); show(h.diffBox, st >= 2);
        results = st >= 2 ? 'fixed' : st === 1 ? 'one' : null;
      } else {
        setLoop(st >= 2 ? 3 : st === 1 ? 2 : -1, 3);
        show(h.back, st >= 2);
        h.srcCode.setCode(st >= 1 ? TF.refactored : CV.source_code); h.srcCode.focusLines(st >= 1 ? [1, 2, 5] : []);
        show(h.checkCard, false); show(h.diffBox, false);
        results = st >= 2 ? 'refactored' : 'fixed';
        show(h.open, st >= 3);
      }
      h.srcTitle.textContent = id === 'refactor' ? (st >= 1 ? 'Yeniden yapılandırılmış kod' : 'Düzeltilmiş kod') : 'Kod';
      h.rows.forEach((row) => {
        const res = results === 'fixed' ? answer(S1.inclusive, row.n) : results === 'refactored' ? answer(TF_S, row.n) : results === 'one' && row.n === 120 ? answer(S1.exclusive, 120) : results === 'probe' && (row.n === 119 || row.n === 120) ? answer(S1.exclusive, row.n) : null;
        const agree = res === required(row.n);
        row.cells[2].replaceChildren(...(res === null ? [] : [mark(agree), verdict(res)]));
        row.tr.classList.toggle('is-bad', res !== null && !agree);
      });
      if (id === 'debug-first' && st >= 1 && st <= 4) changePulse(api, h.moves[st - 1].querySelector('p'));
      if (id === 'debug-first' && st === 7) glow(api, h.back, GREEN);
      if (id === 'refactor' && st === 2) glow(api, h.boxes[3], GREEN);
    },
    print: [
      { title: 'Dört hata ayıklama adımı ve geri bildirim döngüsü', condition: 'debug-first', state: 7, principle: true, note: 'Hatayı 120 dakikalık durumla yeniden üretin, duration_ok(120) çağrısına kadar küçültün, karşılaştırma hakkında tek bir hipotez kurun ve onu tek bir hedefli gözlemle doğrulayın. Ardından odaklı ve başarısız bir kontrol, en küçük değişiklik ve altı durumun hepsinin yeniden çalıştırılması gelir.' },
      { title: 'Değişiklik: önce kontrol yazılıyor', condition: 'check-first', state: 3, note: 'Önce test yaklaşımı, beklenen davranışı değişiklikten önce açıkça ortaya koyar. Yanlış bir gereksinimden yazılan kontrol o yanlışı sadakatle taşır; bu yüzden gereksinimin yine de doğru olması gerekir.' },
      { title: 'Değişiklik: kontroller eşliğinde yeniden düzenleme', condition: 'refactor', state: 3, note: 'Adlandırılmış sınırlar hiçbir yanıtı değiştirmez. Liste, bu kontrollerin hiç sınamadığı koşulları gösterir; daha üst düzey kontrollerin kendi işi vardır.' },
    ],
  };

  // ------------------------------------------------------------------ Verification before and during execution; what each piece of evidence lets you claim
  const BR = TF.before_running, KINDS = ['review', 'static', 'dynamic'];
  const evidence = {
    kind: 'page', id: 'evidence-and-limits', heading: 'Her kanıt türü neyi iddia etmenize izin verir?',
    lead: 'Okumak, analiz etmek ve çalıştırmak farklı soruları yanıtlar. Her iddiayı kanıtıyla birlikte tutun.', printRole: 'İddialar ve kanıt',
    build(body, api) {
      const kinds = KINDS.map((k) => cue(api, rv(el('div', { class: 'w8-kind' }, [el('span', { class: 'when' }, trx(BR[k].when)), el('span', { class: 'h' }, trx(BR[k].label)), el('p', {}, trx(BR[k].does)), el('p', { class: 'found' }, trx(BR[k].finds))])), `kind-${k}`));
      const clauses = TF.contract.map((c, i) => cue(api, el('div', { class: 'w8-clause' }, [el('b', {}, trx(c.kind)), el('p', {}, trx(c.text)), el('small', {}, `Dayanağı: ${c.from}`)]), `clause-${i + 1}`));
      const contractBox = cue(api, rv(el('div', { class: 'w8-contract' }, clauses)), 'contract');
      const rows = TF.claims.map((c, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row', style: 'font-weight:600' }, trx(c.claim)), el('td', {}, trx(c.evidence)), el('td', { class: 'w8-warn' }, trx(c.remaining))])), `claim-${i + 1}`));
      const table = cue(api, card([el('table', { class: 'w8-table', 'aria-label': 'İddia, kanıt ve açık kalan' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'İddia'), el('th', {}, 'Kanıt'), el('th', {}, 'Açık kalan')])), el('tbody', {}, rows)])]), 'claims-table');
      const LABELS = ['Kodu oku', 'Çalıştırmadan analiz et', 'Çalıştır', 'Sözleşmeyi belirt', 'Kanıtları yan yana getir'];
      const buttons = LABELS.map((label, i) => cue(api, el('button', { type: 'button', class: 'preset-btn w8-action' }, label), `show-${i + 1}`));
      const reset = cue(api, el('button', { type: 'button', class: 'preset-btn w8-action' }, 'Baştan başla'), 'start-again');
      body.append(el('div', { class: 'w8-stack', style: 'gap:10px' }, [el('div', { class: 'w8-grid w8-three' }, kinds), contractBox, el('div', { style: 'display:flex;gap:9px;flex-wrap:wrap' }, [...buttons, reset]), table]));
      const render = (st) => {
        body.dataset.state = String(st);
        kinds.forEach((k, i) => { show(k, st > i); });
        show(contractBox, st >= 4); rows.forEach((row) => show(row, st >= 5));
        buttons.forEach((b, i) => { b.disabled = st !== i; });
        if (st >= 1 && st <= 3) glow(api, kinds[st - 1]);
        if (st === 4) glow(api, contractBox, '199,166,255');
        if (st === 5 && api.motion) rows.forEach((row, i) => changePulse(api, row, i * 120));
      };
      buttons.forEach((b, i) => b.addEventListener('click', () => render(i + 1))); reset.addEventListener('click', () => render(0));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('h3', {}, 'Çalıştırmadan önce ve çalışırken'), el('div', { class: 'print-columns', style: 'grid-template-columns:1fr 1fr 1fr' }, KINDS.map((k) => el('div', {}, [el('b', {}, `${trx(BR[k].label)} · ${trx(BR[k].when)}`), el('p', {}, `${trx(BR[k].does)} ${trx(BR[k].finds)}`)]))),
        el('h3', {}, 'Sözleşme de gereksinime hesap verir'), list(TF.contract.map((c) => `${trx(c.kind)}: ${trx(c.text)}. Dayanağı: ${c.from}.`)),
        el('h3', {}, 'İddia, kanıt, kalan belirsizlik'), el('table', { class: 'w8-table w8-table--tight' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'İddia'), el('th', {}, 'Kanıt'), el('th', {}, 'Açık kalan')])), el('tbody', {}, TF.claims.map((c) => el('tr', {}, [el('th', { scope: 'row' }, trx(c.claim)), el('td', {}, trx(c.evidence)), el('td', {}, trx(c.remaining))])))]));
    },
  };

  const SCENES = [friendly, partition, scope, oracle, properties, coverage, repeatable, feedback];
  SCENES.forEach(instantConditionChange);
  const CHECKS = [   // plan Section 8, questions 1 to 5, and the answered transfer question (fixtures transfer_checks.w08)
    { q: '120 dakikanın dâhil olduğu bir üst sınırı, hiç üst sınır olmamasından hangi iki durum ayırt eder?', a: 'Diğer koşullar geçerliyken 120 kabul edilmeli, 121 reddedilmelidir.' },
    { q: 'Dersteki kurala göre bitişik aralıklar çakışır mı?', a: 'Hayır. Aralıklar yarı açık olduğu için birinin bitişi bir sonrakinin başlangıcına eşit olabilir.' },
    { q: 'Çakışma fonksiyonunun yanında depolama sınırı neden test edilir?', a: 'Yerel aritmetiğin doğru olması, değişmez kuralı eş zamanlı işlemlere karşı tek başına korumaz.' },
    { q: 'Gerçekleştirim ve test, ikisi de yanlışken neden uyuşabilir?', a: 'Aynı yanlış varsayımı paylaşıyor ya da beklenen sonucu hatalı mantıkla hesaplıyor olabilirler.' },
    { q: 'Denetimli bir test dublörü, gerçek sağlayıcının sözleşmesine uyduğunu kanıtlar mı?', a: 'Hayır. Bir iddiayı yalıtır; gerçek sınırda elde edilen kanıta yine de ihtiyaç vardır.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const principles = {
    kind: 'page', id: 'principles', heading: 'Sekiz ilke, altı kontrol',
    lead: 'Önce cevabınıza karar verin, sonra kontrolü açın. Son soru aynı akıl yürütmeyi oda rezervasyonunun dışına taşır.', printRole: 'İlkeler ve kontroller',
    build(body, api) {
      const attrs = (sc) => (api.record ? { class: 'principle-card', role: 'link', tabindex: '0', onclick: () => { location.hash = `#/${sc.id}`; }, onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; }, style: 'text-decoration:none;color:inherit;padding:9px 15px;cursor:pointer' }
        : { class: 'principle-card', href: `#/${sc.id}`, style: 'text-decoration:none;color:inherit;padding:9px 15px' });
      const cards = el('div', { class: 'principle-grid', style: 'gap:9px' }, SCENES.map((sc, i) => cue(api, el('a', attrs(sc), [el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`), el('span', { class: 'pc-text', style: 'font-size:17.5px' }, sc.principle), el('span', { class: 'pc-short', style: 'font-size:15.5px' }, sc.principleShort)]), `principle-${i + 1}`)));
      const qa = el('ol', { class: 'qa-list', style: 'margin-top:8px;grid-template-columns:1fr 1fr 1fr;max-width:1650px' }, CHECKS.map((item, i) => {
        const answerNode = el('p', { class: 'qa-a', id: `w8-answer-${i + 1}`, hidden: '', style: 'font-size:15.5px;line-height:1.26' }, item.a);
        const button = cue(api, el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': answerNode.id, style: 'font-size:17.5px' }, [el('span', {}, `${i + 1}. ${item.q}`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+')]), `question-${i + 1}`);
        button.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') === 'true'; button.setAttribute('aria-expanded', String(!open)); answerNode.hidden = open; });
        return el('li', { class: 'qa-item', style: 'padding:5px 12px' }, [button, answerNode]);
      }));
      body.append(cards, qa);
      body.reset = () => body.querySelectorAll('.qa-q').forEach((button) => { button.setAttribute('aria-expanded', 'false'); document.getElementById(button.getAttribute('aria-controls')).hidden = true; });
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('h3', {}, 'İlkeler'), el('div', { class: 'principle-grid' }, SCENES.map((sc, i) => el('div', { class: 'principle-card' }, [el('span', { class: 'pc-num' }, String(i + 1)), el('span', { class: 'pc-text' }, sc.principle), el('span', { class: 'pc-short' }, `Kısaca: ${sc.principleShort}`), el('span', { class: 'pc-id' }, `${FILE}#/${sc.id}`)]))),
        el('h3', {}, 'Kontroller: cevabı okumadan önce karar verin'), el('ol', { class: 'print-qa' }, CHECKS.map((item, i) => el('li', {}, [el('span', { class: 'q' }, `${i + 1}. ${item.q}`), el('span', { class: 'a' }, item.a)]))));
    },
  };
  const TERMS = [
    ['Test durumu', 'Beklenen tek bir sonucu olan tek bir girdi.'],
    ['Sınır durumu', 'Beklenen yanıtın değiştiği sınırdaki değer.'],
    ['Denklik sınıfı', 'Beklenen yanıtı aynı olan girdiler grubu.'],
    ['Assert ifadesi (assertion)', 'Kontrolün gerçek sonuçla karşılaştırdığı ifade.'],
    ['Birim kontrolü', 'Saf bir fonksiyon gibi küçük tek bir parçanın kontrolü.'],
    ['Entegrasyon kontrolü', 'Gerçek parçaların birlikte çalışmasının kontrolü.'],
    ['Uçtan uca kontrol', 'Eksiksiz bir kullanıcı yolculuğunun kontrolü.'],
    ['Test dublörü (test double)', 'Gerçek bir bağımlılığın yerine geçen denetimli nesne.'],
    ['Sözleşme kontrolü', 'Bir tarafın, diğer tarafın beklentisine göre kontrolü.'],
    ['Keşif testi', 'Bir sonraki kontrolü az önceki gözleme göre seçmek.'],
    ['Gerileme (regresyon) kontrolü', 'Düzeltilmiş bir hatanın geri gelmesini önleyen kontrol.'],
    ['Test kâhini (test oracle)', 'Beklenen sonucun dayanağı.'],
    ['Özellik (property)', 'Çok sayıda girdi için geçerli olması gereken ifade.'],
    ['Karşı örnek', 'Bir özelliğin ihlal edildiğini gösteren girdi.'],
    ['Küçültme (shrinking)', 'Hataya yol açan girdiyi, hatayı hâlâ gösteren daha küçük bir girdiye indirmek.'],
    ['Fuzzing', 'Çökmeleri ve tuhaf davranışları bulmak için üretilmiş girdiler vermek.'],
    ['Kapsama (coverage)', 'Kontroller sırasında hangi kodun çalıştığının ölçüsü.'],
    ['Mutasyon', 'Kontroller fark ediyor mu diye bilerek yapılan değişiklik.'],
    ['Kararsız kontrol (flaky)', 'Kod değişmeden sonucu değişen kontrol.'],
    ['Önce test (test-first)', 'Kontrolü, sınadığı koddan önce yazmak.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S11', 'Hypothesis · property-based testing', 'https://hypothesis.readthedocs.io/en/latest/'],
    ['S12', 'Stryker · mutant states and metrics', 'https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/'],
    ['S40', 'Software Engineering at Google · testing overview', 'https://abseil.io/resources/swe-book/html/ch11.html'],
    ['S60', 'ISTQB Foundation syllabus · exploratory testing', 'https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf'],
    ['S64', 'Pact · contract testing', 'https://docs.pact.io/'],
  ];
  const PRACTICE = 'pytest ve JUnit örnek tabanlı kontrolleri çalıştırır. Hypothesis özellik tabanlı durumlar üretir. Stryker ve mutmut mutasyon analizi yapar. coverage.py çalışan satırları ölçer. Playwright eksiksiz tarayıcı yolculuklarını yürütür. Pact, tüketen tarafın beklentilerini sağlayıcıya karşı kontrol eder.';
  const CARRIED = ['Koddan bağımsız olarak gereksinimden türetilen beklenen sonuçlar.', 'R-01 gibi açık değişmez kurallar; kontrol edebileceğiniz özellikler olarak yazılmış.', 'Kırmızı bir kontrolün bir anlamı olsun diye denetim altındaki saatler ve dublörler.'];
  const sources = {
    kind: 'page', id: 'sources', heading: 'Kontroller davranışı sınıyor. Peki ya girdiye güvenilemezse?',
    lead: '9. hafta neye izin verildiğini, hangi verinin sınırı geçebileceğini ve bağımlılık hatalarını ele alıyor.', printRole: 'Devir, terimler, kaynaklar',
    build(body, api) {
      const left = el('div', { class: 'w8-stack' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:25px;padding:15px 20px' }, [el('span', { class: 'muted', style: 'font-size:17px;display:block;margin-bottom:8px' }, '9. hafta bu soruyla başlıyor:'), trx(TF.handoff)]), 'handoff'),
        cue(api, card([title('9. haftaya taşınanlar'), list(CARRIED, { class: 'w8-small', style: 'display:flex;flex-direction:column;gap:7px' })]), 'carried-forward'),
        cue(api, card([title('Uygulamada · 2026 yılından örnekler'), el('p', { class: 'w8-small' }, PRACTICE)]), 'in-practice'),
      ]);
      const middle = cue(api, card([title('Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:18px;font-size:14.5px;line-height:1.22' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:6px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]), 'terms');
      middle.style.alignSelf = 'start';
      const right = cue(api, card([title('Bu dersin kaynakları'), el('ul', { class: 'source-list', style: 'font-size:15px;gap:9px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el(api.record ? 'span' : 'a', api.record ? { class: 'url', style: 'font-size:12.5px' } : { class: 'url', href: url, style: 'font-size:12.5px' }, url)])])))]), 'sources');
      right.style.alignSelf = 'start';
      body.append(el('div', { class: 'w8-grid', style: 'grid-template-columns:490px minmax(0,1fr) 450px;gap:20px;height:100%' }, [left, middle, right]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [el('h3', {}, '9. hafta bu soruyla başlıyor'), el('p', { class: 'handoff', style: 'font-size:20px' }, trx(TF.handoff)), el('h3', {}, '9. haftaya taşınanlar'), list(CARRIED), el('h3', {}, 'Uygulamada · 2026 yılından örnekler'), el('p', {}, PRACTICE), el('h3', {}, 'Kaynaklar'), el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)])])))]),
        el('div', {}, [el('h3', {}, 'Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:16px' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:7px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]),
      ]));
    },
  };
  window.lecture.deck({
    week: 8, file: FILE, title: 'Davranışı test etmek ve inandırıcı kanıt oluşturmak', question: WEEK_Q,
    coverLead: '8. ders için öğrenci notları. Uyumlu görünen bir örneğin gizlediği sınırı bulun, girdileri gruplayıp sınırlarını test edin, her kontrolü gözlemleyebildiği şeyle eşleştirin, bir yolculuğu keşfedin, beklenen sonuçları bağımsız olarak türetin, özellikler ifade edip bir karşı örneği küçültün, çalıştırılan kodu kontrol edilen kodla karşılaştırın, saati denetim altına alın ve bir değişikliği tek bir kontrolün yönlendirmesine izin verin.',
    coverNote: 'Campus Rooms kurgusal bir öğretim örneğidir; saat değerleri, gecikmeleri ve test koşumları benzetimle üretilmiştir. 90 dakikalık deneme geçicidir; iki sınırın da dâhil olduğu 30–120 dakikalık asıl aralık yürürlükte kalır. Kod, Python benzeri sözde koddur.',
    pages: [opening, outcomes, { kind: 'scene', scene: friendly }, { kind: 'scene', scene: partition }, { kind: 'scene', scene: scope }, explore,
      { kind: 'scene', scene: oracle }, { kind: 'scene', scene: properties }, { kind: 'scene', scene: coverage }, { kind: 'scene', scene: repeatable }, { kind: 'scene', scene: feedback }, evidence,
      principles, sources],
  });
})();
