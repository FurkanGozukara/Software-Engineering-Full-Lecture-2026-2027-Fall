/* =====================================================================
   Week 01 · Engineering software that people can depend on
   Central question: What makes working code an engineered system?

   Every name, number, state and rule below is read from the fixtures
   (plan/assets/demo-fixtures.json → assets/fixtures/demo-fixtures.js).
   Scene identifiers come from plan/plan_manifest.json and never change.
   The shell (shared/lecture-controls.js) owns navigation, the control
   contract, modes and print; this file defines content and scenes.

   Turkish edition (week-01.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads
   assets/fixtures/demo-fixtures.tr.js and assets/fixtures/tr/week-01.js
   (window.CAMPUS_ROOMS_FIXTURES_TR); comparisons, lookups, cue names and
   the self-checks keep using the English fixture values.
   Terms: notes/tr-terminology.md and notes/week-01.tr-terminology.md.
   ===================================================================== */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  const A = F.anchors;
  const { el, s, text, node, person, boundary, arrow, badge, markX, browser, field, status, chip, table } = window.VC;
  const CASE = F.case;
  const ARI = CASE.users[0];   // U-01 Ari
  const BO = CASE.users[1];    // U-02 Bo
  const TC = A['w01/two-confirmations'];
  const REQ = TC.requests[0];   // room C101, 10:00–11:00
  const ROOM = REQ.room, START = REQ.start, END = REQ.end;
  const ROOM2 = CASE.rooms[1];  // C202
  const SLOT = `${START}–${END}`;
  const FILE = 'week-01.tr.html';

  // ------------------------------------------------------------------ helpers shared by the scenes
  function deckScale() {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--deck-scale'));
    return isFinite(v) && v > 0 ? v : 1;
  }
  /** Fly a small chip from one element to another inside the stage (decorative; the end state is set by render). */
  function flyToken(api, stage, fromEl, toEl, label, kind) {
    if (!api.motion || !fromEl || !toEl) return;
    const sc = deckScale();
    const sr = stage.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
    if (!sr.width) return;
    const token = chip(label, kind || 'accent', { 'aria-hidden': 'true' });
    token.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:5;will-change:transform;';
    stage.appendChild(token);
    const x0 = (a.left + a.width / 2 - sr.left) / sc, y0 = (a.top + a.height / 2 - sr.top) / sc;
    const x1 = (b.left + b.width / 2 - sr.left) / sc, y1 = (b.top + b.height / 2 - sr.top) / sc;
    const anim = api.animate(token, [
      { transform: `translate(${x0}px, ${y0}px) translate(-50%, -50%) scale(0.9)`, opacity: 0 },
      { transform: `translate(${x0}px, ${y0}px) translate(-50%, -50%) scale(1)`, opacity: 1, offset: 0.15 },
      { transform: `translate(${x1}px, ${y1}px) translate(-50%, -50%) scale(1)`, opacity: 1, offset: 0.85 },
      { transform: `translate(${x1}px, ${y1}px) translate(-50%, -50%) scale(0.8)`, opacity: 0 },
    ], { duration: api.dur(900), easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'forwards' });
    anim.finished.then(() => token.remove(), () => token.remove());
  }
  const reveal = (attrs) => Object.assign({ class: 'rv rv--rise' }, attrs);
  function personSvg(x, y, name, cls) { return person({ x, y, name, cls }); }
  function kbd(k) { return el('kbd', { class: 'kbd' }, k); }
  function wrapText(str, width) {
    const words = str.split(' '); const lines = [''];
    words.forEach((w) => { if ((lines[lines.length - 1] + ' ' + w).trim().length > width) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); });
    return lines;
  }
  // Turkish case mapping: i ↔ İ and ı ↔ I
  const lower1 = (str) => str.charAt(0).toLocaleLowerCase('tr') + str.slice(1);
  const upper1 = (str) => str.charAt(0).toLocaleUpperCase('tr') + str.slice(1);
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  const NUMBER_WORDS = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];
  const inWords = (n) => NUMBER_WORDS[n] || String(n);
  const listAnd = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ve ${items[items.length - 1]}`);
  /** A rule of the fictional case, labeled where the lecture first states it (plan week1.txt, section 9). */
  const ruleIntro = (id) => `[[Kural ${id}|örnek varsayım]]`;

  // =====================================================================
  // PAGE · opening situation
  // =====================================================================
  const opening = {
    kind: 'page', id: 'opening', role: 'page',
    heading: 'Ekranda Onaylandı yazıyor. Bu yeterli mi?',
    lead: 'Campus Rooms kurgusal bir oda rezervasyon hizmetidir; bu dersteki her ad, sayı ve olay örnektir.',
    printRole: 'Açılış senaryosu',
    build(body, api) {
      body.setAttribute('data-state', '0');
      const reserve = api.cue(el('button', { type: 'button', class: 'btn-reserve' }, 'Rezerve et'), 'reserve');
      const ok = status('ok', `Onaylandı: ${ROOM}, ${SLOT}`, 'Rezervasyonunuz kaydedildi. Onay mesajı yolda.', reveal({ 'data-show-from': '1' }));
      const win = browser({ who: `${ARI.name} · ${ARI.id}`, label: `${ARI.name} için rezervasyon ekranı`, body: [
        field('Oda', ROOM), field('Tarih', 'bugün'), field('Saat', SLOT), reserve, ok,
      ] });
      win.style.cssText = 'width:560px;align-self:start;';
      const q = el('div', reveal({ class: 'rail-card rail-prompt rv rv--rise', 'data-show-from': '1', style: 'align-self:start' }), [
        el('div', { class: 'rail-eyebrow' }, 'Bu haftanın sorusu'),
        el('p', { class: 'prompt-q' }, 'Bu mesaja güvenmeden önce neyi görmeniz gerekirdi?'),
        el('ul', { class: 'prompt-options' }, ['Yeşil onay işaretini ve Onaylandı yazısını', 'Odanın saklanan takvimini', "Saat 10:00'da kapıda yaşananları"].map((o, i) => el('li', {}, [el('span', { class: 'opt-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)), el('span', {}, o)]))),
        el('p', { class: 'rail-note', style: 'margin-top:12px' }, 'Cevabınızı aklınızda tutun. İlk sahne onu sınıyor.'),
      ]);
      api.cue(q, 'question');
      // the thread of the course and where it applies, revealed by a click on the opening page
      const threadBtn = api.cue(el('button', reveal({ type: 'button', class: 'ctl-btn ctl-btn--step rv rv--rise', 'data-show-from': '1', style: 'align-self:flex-start;height:56px;font-size:22px;padding:0 20px' }), 'Bu ders ne kazandırıyor?'), 'thread');
      const thread = el('div', reveal({ class: 'rail-card rv rv--rise', 'data-show-from': '2' }), [
        el('div', { class: 'rail-eyebrow' }, 'Bu dersin kazandırdıkları'),
        el('p', { style: 'font-size:21px;line-height:1.35' }, THROUGH_LINE),
        el('p', { style: 'font-size:19px;line-height:1.35;margin-top:10px;color:var(--text-muted)' }, WHERE_IT_APPLIES),
        el('p', { style: 'font-size:19px;line-height:1.35;margin-top:10px;color:var(--text-muted)' }, COURSE_ORDER),
      ]);
      const side = el('div', { style: 'display:flex;flex-direction:column;gap:16px;align-items:stretch;min-width:0' }, [threadBtn, thread]);
      const wrap = el('div', { style: 'display:grid;grid-template-columns:560px 600px minmax(0,1fr);gap:40px;align-items:start;height:100%' }, [win, q, side]);
      body.appendChild(wrap);
      const apply = () => {
        const st = Number(body.getAttribute('data-state'));
        ok.classList.toggle('is-shown', st >= 1); q.classList.toggle('is-shown', st >= 1);
        threadBtn.classList.toggle('is-shown', st >= 1); thread.classList.toggle('is-shown', st >= 2);
        reserve.setAttribute('aria-disabled', st >= 1 ? 'true' : 'false');
        threadBtn.setAttribute('aria-disabled', st === 1 ? 'false' : 'true');
      };
      reserve.addEventListener('click', () => { if (body.getAttribute('data-state') === '0') { body.setAttribute('data-state', '1'); apply(); } });
      threadBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '1') { body.setAttribute('data-state', '2'); apply(); } });
      body.reset = () => { body.setAttribute('data-state', '0'); apply(); };
      apply();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Senaryo'),
          el('p', {}, `${ARI.name} (${ARI.id}), ${ROOM} odasını ${SLOT} için rezerve ediyor. Ekranın yanıtı: Onaylandı: ${ROOM}, ${SLOT}. Rezervasyonunuz kaydedildi. Onay mesajı yolda.`),
          el('h3', {}, 'Bu haftanın sorusu'),
          el('p', {}, "Bu mesaja güvenmeden önce neyi görmeniz gerekirdi? (A) Yeşil onay işaretini ve Onaylandı yazısını. (B) Odanın saklanan takvimini. (C) Saat 10:00'da kapıda yaşananları."),
        ]),
        el('div', {}, [
          el('h3', {}, 'Örnekler hakkında'),
          el('p', {}, 'Campus Rooms kurgusal bir oda rezervasyon hizmetidir. Sayfada bir kaynak belirtilmedikçe bu dersteki her ad, sayı ve olay bir öğretim örneğidir. C101 odası ve 10:00–11:00 saatleri ders boyunca tekrar tekrar karşınıza çıkar.'),
        ]),
      ]));
    },
  };

  // =====================================================================
  // PAGE · recall and outcomes
  // =====================================================================
  const OUTCOMES = [
    'Kendi başına doğru çalışan bir fonksiyonu, kullanıcıya sunulan güvenilir bir hizmetten ayırt etmek.',
    'Paydaşları, sistem sınırlarını ve birbiriyle yarışan kalite kaygılarını belirlemek.',
    'Teslimin ve bakımın neden mühendislik yaşam döngüsünün parçası olduğunu açıklamak.',
    'Bir gözlemi, bir varsayımı ve bir iddiayı destekleyen kanıtı birbirinden ayırmak.',
    'Teknik bir kararı yararı, maliyeti ve etkilediği insanlar açısından açıklamak.',
  ];
  const WHERE_IT_APPLIES = 'Kendi bilgisayarınızda bir kez kullanıp atacağınız bir hesaplama bunların hiçbirini gerektirmez; başkalarının güvendiği ortak bir rezervasyon hizmeti hepsini gerektirir. Hatanın sonuçları ve bilmedikleriniz arttıkça göstereceğiniz özen de artar.';
  const THROUGH_LINE = 'Bu dersteki her alışkanlık (kesin bir kural, bağımsız bir kontrol, sınırlı bir yetki, incelenebilir bir değişiklik), otomatik bir mühendislik asistanını yönlendirip denetlemek için de gerekir. 2, 7, 8, 9, 10 ve 12. haftalar buna değinir; 13. hafta tümüyle ele alır.';
  // plan week1.txt, section 1: the weekly ordering is a learning sequence, not fourteen isolated phases
  const COURSE_ORDER = 'On dört hafta bir öğrenme sırasıdır, bir projenin on dört ayrı evresi değil. Gerçek bir proje gereksinimlere, tasarıma, kontrollere ve işletime tekrar tekrar döner.';
  const outcomes = {
    kind: 'page', id: 'outcomes', role: 'page',
    heading: 'Zaten bildikleriniz ve bu dersin hedefi',
    lead: 'Çalışan kodu mühendislik ürünü bir sistem yapan nedir?',
    printRole: 'Hatırlatma ve kazanımlar',
    build(body) {
      const recall = el('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:12px' }, [
        el('div', { class: 'card-title' }, 'Bildiğiniz bir programla başlayın'),
        el('p', { style: 'font-size:25px;line-height:1.35' }, 'Yazdığınız ya da her hafta kullandığınız bir programı düşünün: bir hesap makinesi, bir yapılacaklar listesi, bir oyun, bir betik.'),
        el('ul', { style: 'font-size:22px;line-height:1.4;display:flex;flex-direction:column;gap:8px;color:var(--text-muted)' }, [
          el('li', {}, 'Her şey planlandığı gibi giderken ne yapıyor?'),
          el('li', {}, 'Bu olağan akışın dışında onu ne bozabilir: ikinci bir kullanıcı mı, kopan bir bağlantı mı, değişen bir kural mı, yanlış bir varsayım mı?'),
          el('li', {}, 'Hata verdiğinde başka kim etkilenir: yalnızca siz mi, yoksa kodu hiç görmemiş insanlar da mı?'),
        ]),
        el('p', { class: 'rail-note' }, 'Kısa bir fonksiyonu, if deyimini ve listeyi okuyabilmeniz yeterli. Belirli bir dil, çatı ya da araç gerekmez.'),
      ]);
      const frame = el('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:10px' }, [
        el('div', { class: 'card-title' }, 'Nerede geçerli ve dersi baştan sona bağlayan konu'),
        el('p', { style: 'font-size:21px;line-height:1.4' }, [el('b', {}, 'Nerede geçerli? '), WHERE_IT_APPLIES]),
        el('p', { style: 'font-size:21px;line-height:1.4' }, [el('b', {}, 'Bağlayan konu. '), THROUGH_LINE]),
      ]);
      const list = el('ol', { class: 'outcome-list', 'aria-label': 'Bu dersin sonunda şunları yapabileceksiniz' }, OUTCOMES.map((o, i) => el('li', {}, [el('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)), el('span', {}, o)])));
      const order = el('div', { class: 'card', style: 'margin-top:16px;padding:14px 20px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:6px' }, 'Haftaların sırası'),
        el('p', { style: 'font-size:21px;line-height:1.4' }, COURSE_ORDER),
      ]);
      const right = el('div', {}, [el('div', { class: 'card-title' }, 'Bu dersin sonunda şunları yapabileceksiniz'), list, order]);
      body.appendChild(el('div', { class: 'page-columns' }, [el('div', { style: 'display:flex;flex-direction:column;gap:16px' }, [recall, frame]), right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [el('h3', {}, 'Bildiğiniz bir programla başlayın'), el('p', {}, 'Yazdığınız ya da her hafta kullandığınız bir programı düşünün. Her şey planlandığı gibi giderken ne yapıyor? Bu olağan akışın dışında onu ne bozabilir: ikinci bir kullanıcı mı, kopan bir bağlantı mı, değişen bir kural mı, yanlış bir varsayım mı? Hata verdiğinde başka kim etkilenir?'),
          el('h3', {}, 'Nerede geçerli?'), el('p', {}, WHERE_IT_APPLIES), el('h3', {}, 'Dersi baştan sona bağlayan konu'), el('p', {}, THROUGH_LINE),
          el('h3', {}, 'Haftaların sırası'), el('p', {}, COURSE_ORDER)]),
        el('div', {}, [el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), el('ol', { class: 'outcome-list' }, OUTCOMES.map((o, i) => el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, o)])))]),
      ]));
    },
  };

  // =====================================================================
  // SCENE 1 · two-confirmations (Anchor)
  // =====================================================================
  const twoConfirmations = {
    id: 'two-confirmations', role: 'anchor',
    heading: 'İki yeşil onayın ikisi birden doğru olamaz',
    lead: `${ARI.name} ve ${BO.name}, ${ROOM} odasını ${SLOT} için istiyor. Önce ekranlara, sonra saklanan takvime bakın.`,
    principle: 'Mühendislik, davranışı yalnızca görünüşe göre değil, amaçlanan sonuca ve doğurduğu etkilere göre değerlendirir.',
    principleShort: 'Ekranın ne dediğine değil, sistemin ne yaptığına bakın.',
    conditions: [
      { id: 'each-screen-decides', baseline: true, label: 'Başlangıç: her ekran, oda takviminin kendi kopyasına bakar ve tek başına karar verir', short: 'Ekranlar karar verir',
        states: [
          { caption: `**${ARI.name}** ve **${BO.name}**, ${ROOM} odasını ${SLOT} arası için istiyor. Her ekran oda takviminin kendi kopyasını tutuyor ve iki kopyada da bu saat boş görünüyor. ${ARI.name} ekranındaki Rezerve et düğmesine tıklayın ya da İleri'ye basın.`, alt: `${ROOM} odasının takvimi; hiç rezervasyon yok.` },
          { caption: `${ARI.name}, Rezerve et düğmesine tıklıyor. Ekranı kendi kopyasına bakıyor, saat ${START} için odayı boş buluyor ve **Onaylandı** gösteriyor. Saklanan takvimde artık ${ARI.name} için bir rezervasyon var.`, alt: `Tek rezervasyonlu takvim: ${ARI.name}, ${SLOT}.` },
          { caption: `${BO.name}, Rezerve et düğmesine tıklıyor. Onun kopyasında oda hâlâ boş; bu yüzden ekranı da **Onaylandı** gösteriyor. Tek oda ve tek saat için iki yeşil onay.`, alt: `Aynı saatte iki rezervasyon olan takvim: ${ARI.name} ve ${BO.name}.` },
          { prompt: { question: 'İki ekranda da Onaylandı yazıyor. Sistemin doğru çalışıp çalışmadığına hangi kanıtla karar verirdiniz?', options: ['İki ekran: ikisi de Onaylandı dedi', `${ROOM} odasının saklanan takvimi`, `Saat ${START}'da kapıda yaşananlar`] }, caption: "Burada durup karar verin. Sonra saklanan takvimi görmek için İleri'ye basın." },
          { caption: `Saklanan takvimde **${ROOM} için aynı saatte iki onaylanmış rezervasyon** var. ${ruleIntro('R-01')}: bir odanın çakışan onaylanmış rezervasyonları olamaz. Her ekran doğru görünse de saklanan kayıt bu kuralı ihlal ediyor.`, alt: `Takvimde çakışan iki rezervasyon, R-01 kuralının ihlali olarak işaretli.` },
          { caption: `Saat ${START} olunca ${ROOM} odasının kapısına iki kişi geliyor. Birine, hizmetin yerine getiremeyeceği bir söz verilmişti. Ekranlar görünüştü; kapıda yaşanan ise sonuç.` },
          { caption: 'Her ekran hatasız çalıştı. Oysa amaçlanan sonuç, her oda ve saat için tek bir onaylanmış rezervasyondu; buna göre davranış başarısız oldu.', principle: true },
        ] },
      { id: 'shared-decision', label: 'Değişiklik: ekranda Onaylandı yazmadan önce tek bir ortak karar saklanan takvimi okur', short: 'Tek ortak karar',
        states: [
          { caption: `Aynı iki kişi, aynı oda, aynı saat. Artık kararı ekranlar vermiyor. Her istek, saklanan takvimi okuyan **tek bir ortak rezervasyon kararına** gidiyor.`, alt: `${ROOM} odasının rezervasyonsuz takvimi ve üstünde ortak bir rezervasyon kararı.` },
          { caption: `${ARI.name}, Rezerve et düğmesine tıklıyor. İstek ortak karara gidiyor; karar saat ${START} için odayı boş buluyor, rezervasyonu saklıyor ve **Onaylandı** yanıtını veriyor.`, alt: `Tek rezervasyonlu takvim: ${ARI.name}.` },
          { caption: `${BO.name}, Rezerve et düğmesine tıklıyor. Ortak karar aynı saatte ${ARI.name} adına bir rezervasyon buluyor ve **uygun değil: oda çakışması** yanıtını veriyor. ${BO.name} ekranında reddi görüyor; ekran ${END}–12:00 saatlerini ya da ${ROOM2} odasını öneriyor.`, alt: `Tek rezervasyonlu takvim; ${BO.name} için istek, oda çakışması nedeniyle reddedilmiş.` },
          { caption: `İki sonucu karşılaştırın. Asılsız bir vaat, iki kişiyi aynı kapıya gönderir. Dürüst bir ret ise rezervasyon sırasında ${BO.name} için bir dakikaya mal olur ve kimseyi yanıltmaz. İki istek aynı anda geldiğinde ortak kararın nasıl doğru kaldığı 6. haftanın sorusu.` },
          { caption: 'Kural her ekranda ayrı ayrı değil, rezervasyonların saklandığı yerde korunuyor. Ekranlar artık karar vermiyor, verilmiş bir kararı bildiriyor.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const grid = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:372px minmax(0,1fr) 372px;grid-template-rows:minmax(0,1fr) 196px;gap:16px 24px;' });
      stage.appendChild(grid);
      // --- browser cards
      const makeCard = (user, key, gridCol) => {
        const copy = field('Takvim kopyası', `${START} boş`, { 'data-cond': 'each-screen-decides' });
        const reserve = api.cue(el('button', { type: 'button', class: 'btn-reserve' }, 'Rezerve et'), `reserve-${key}`);
        const okStatus = status('ok', 'Onaylandı', `${ROOM}, ${SLOT}`, reveal({}));
        const badStatus = status('bad', 'Uygun değil: oda çakışması', `${ROOM}, ${SLOT} dolu. ${END}–12:00 ya da ${ROOM2} odasını deneyin.`, reveal({ 'data-cond': 'shared-decision' }));
        const win = browser({ who: `${user.name} · ${user.id}`, label: `${user.name} için rezervasyon ekranı`, body: [field('Oda', ROOM), field('Saat', SLOT), copy, reserve, okStatus, badStatus] });
        win.style.cssText = `grid-column:${gridCol};grid-row:1;align-self:start;`;
        return { win, copy, reserve, okStatus, badStatus };
      };
      h.ari = makeCard(ARI, 'ari', 1);
      h.bo = makeCard(BO, 'bo', 3);
      h.ari.okStatus.setAttribute('data-show-from', '1');
      h.bo.okStatus.setAttribute('data-show-from', '2'); h.bo.okStatus.setAttribute('data-cond', 'each-screen-decides');
      h.bo.badStatus.setAttribute('data-show-from', '2');
      h.bo.copy.setAttribute('data-focus-at', '2-4');
      h.ari.reserve.addEventListener('click', () => { if (api.state === 0) api.setState(1); });
      h.bo.reserve.addEventListener('click', () => { if (api.state === 1) api.setState(2); });
      grid.append(h.ari.win, h.bo.win);
      // --- middle column: shared decision (condition B) + stored calendar (SVG)
      const mid = el('div', { style: 'grid-column:2;grid-row:1;display:flex;flex-direction:column;gap:10px;min-height:0;align-items:stretch;' });
      h.decision = el('div', { class: 'card', 'data-cond': 'shared-decision', style: 'padding:10px 14px;' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:4px;font-size:17px' }, 'Ortak karar · saklanan takvimi okur'),
        (h.decisionText = el('p', { style: 'font-size:19px;color:var(--text-muted);line-height:1.3' }, 'Bir istek bekleniyor.')),
      ]);
      api.cue(h.decision, 'decision');
      mid.appendChild(h.decision);
      const W = 460, H = 440;
      const svg = window.VC.svg(W, H, { label: `${ROOM} odasının saklanan takvimi`, uid: (x) => api.uid(x) });
      svg.style.cssText = 'flex:1;min-height:0;';
      const hours = ['09:00', '10:00', '11:00', '12:00', '13:00'];
      const rowH = 84, top = 44, left = 86;
      svg.appendChild(text(left, 24, `Saklanan takvim · ${ROOM} · bugün`, { class: 'n-kind', style: 'font-size:17px' }));
      hours.forEach((hh, i) => {
        const y = top + i * rowH;
        svg.appendChild(s('line', { x1: left, y1: y, x2: W - 10, y2: y, stroke: 'var(--line)', 'stroke-width': i === 0 || i === hours.length - 1 ? 2 : 1 }));
        svg.appendChild(text(left - 12, y + 6, hh, { class: 'n-sub', 'text-anchor': 'end', style: 'font-size:18px' }));
      });
      const slotY = top + rowH; // 10:00 row
      const block = (x, w, who, attrs) => {
        const g = s('g', Object.assign({ class: 'rv rv--rise fx' }, attrs));
        g.appendChild(s('rect', { x, y: slotY + 5, width: w, height: rowH - 10, rx: 10, fill: 'var(--ok-fill)', stroke: 'var(--ok)', 'stroke-width': 2.5 }));
        g.appendChild(text(x + 12, slotY + 30, who, { class: 'n-label', style: 'font-size:20px' }));
        g.appendChild(text(x + 12, slotY + 52, 'Onaylandı', { class: 'n-sub', style: 'fill:var(--ok);font-weight:700;font-size:17px' }));
        g.appendChild(text(x + 12, slotY + 71, SLOT, { class: 'n-sub', style: 'font-size:15px' }));
        return g;
      };
      h.blockAri = block(left + 8, 170, ARI.name, { 'data-show-from': '1' });
      h.blockBo = block(left + 186, 170, BO.name, { 'data-show-from': '2', 'data-cond': 'each-screen-decides' });
      svg.append(h.blockAri, h.blockBo);
      const badgeY = top + 4 * rowH + 30;
      const conflict = s('g', { class: 'rv', 'data-show-from': '4', 'data-cond': 'each-screen-decides' });
      conflict.appendChild(s('rect', { x: left + 2, y: slotY + 2, width: W - left - 14, height: rowH - 4, rx: 12, fill: `url(#${api.uid('hatch-bad')})`, stroke: 'var(--bad)', 'stroke-width': 3, 'stroke-dasharray': '10 7' }));
      conflict.appendChild(badge({ x: left + (W - left) / 2 - 6, y: badgeY, label: 'R-01 ihlali: iki rezervasyon çakışıyor', kind: 'bad' }));
      svg.appendChild(conflict);
      const rej = s('g', { class: 'rv rv--rise', 'data-show-from': '2', 'data-cond': 'shared-decision' });
      rej.appendChild(s('rect', { x: left + 186, y: slotY + 5, width: 170, height: rowH - 10, rx: 10, fill: 'none', stroke: 'var(--bad)', 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }));
      rej.appendChild(text(left + 198, slotY + 30, BO.name, { class: 'n-label', style: 'font-size:20px;fill:var(--bad)' }));
      rej.appendChild(text(left + 198, slotY + 52, 'Reddedildi', { class: 'n-sub', style: 'fill:var(--bad);font-weight:700;font-size:17px' }));
      rej.appendChild(text(left + 198, slotY + 71, 'oda çakışması', { class: 'n-sub', style: 'font-size:15px' }));
      const keptBadge = badge({ x: left + (W - left) / 2 - 6, y: badgeY, label: 'R-01 korundu: tek onaylanmış rezervasyon', kind: 'ok', cls: 'rv rv--rise' });
      keptBadge.setAttribute('data-show-from', '2'); keptBadge.setAttribute('data-cond', 'shared-decision');
      svg.append(rej, keptBadge);
      h.svg = svg; h.calendar = svg;
      mid.appendChild(svg);
      grid.appendChild(mid);
      api.cue(mid, 'calendar');
      // --- bottom strip: the door (baseline) or the comparison (changed); both share one grid cell
      const strip = el('div', { style: 'grid-column:1 / -1;grid-row:2;display:grid;min-height:0;' });
      const doorSvg = window.VC.svg(1216, 150, { label: `Saat ${START}, ${ROOM} odasının kapısında iki kişi`, uid: (x) => api.uid(`door-${x}`) });
      const doorG = s('g');
      doorG.appendChild(s('rect', { x: 566, y: 10, width: 84, height: 118, rx: 8, fill: 'var(--surface-3)', stroke: 'var(--line-strong)', 'stroke-width': 2.5 }));
      doorG.appendChild(s('circle', { cx: 636, cy: 72, r: 5, fill: 'var(--text-muted)' }));
      doorG.appendChild(badge({ x: 608, y: 142, label: `${ROOM} · ${START}`, kind: 'default' }));
      const pA = personSvg(450, 76, ARI.name); const pB = personSvg(766, 76, BO.name);
      pA.setAttribute('class', pA.getAttribute('class') + ' is-focus'); pB.setAttribute('class', pB.getAttribute('class') + ' is-focus');
      doorG.append(pA, pB);
      doorG.appendChild(text(30, 60, ['İkisine de Onaylandı dendi.', 'Bir oda, bir saat, iki kişi.'], { class: 'n-label', style: 'font-size:22px', lineHeight: 30 }));
      doorG.appendChild(text(860, 60, ['Asılsız vaadin bedelini ikinci', 'gelen öder: oda yok, uyarı yok.'], { class: 'n-sub', style: 'font-size:19px', lineHeight: 27 }));
      doorSvg.appendChild(doorG);
      h.door = el('div', reveal({ class: 'rv rv--rise card', 'data-show-from': '5', 'data-cond': 'each-screen-decides', style: 'grid-area:1 / 1;padding:8px 12px;min-height:0;display:flex;' }), doorSvg);
      api.cue(h.door, 'door');
      const li = (t) => el('li', {}, t);
      h.compare = el('div', reveal({ class: 'rv rv--rise compare', 'data-show-from': '3', 'data-cond': 'shared-decision', style: 'grid-area:1 / 1;min-height:0;' }), [
        el('div', { class: 'card card--bad', style: 'padding:12px 16px' }, [el('div', { class: 'card-title', style: 'margin-bottom:6px' }, [chip('✕', 'bad'), 'Asılsız vaat · kararı iki ekran verir']), el('ul', { style: 'font-size:18px;gap:3px' }, [li('İki onay, bir oda, bir saat: saklanan takvimde R-01 kuralı ihlal edilir.'), li(`Saat ${START}, kapıda iki kişi; ikinci gelen odayı uyarısız kaybeder.`), li('Birinin çifte rezervasyonu sonradan bulup düzeltmesi gerekir.')])]),
        el('div', { class: 'card card--ok', style: 'padding:12px 16px' }, [el('div', { class: 'card-title', style: 'margin-bottom:6px' }, [chip('✓', 'ok'), 'Dürüst ret · tek ortak karar']), el('ul', { style: 'font-size:18px;gap:3px' }, [li('Bir onay, bir açık ret: R-01 kuralı rezervasyonların saklandığı yerde korunur.'), li(`${BO.name} rezervasyon sırasında bir dakika kaybeder; ${END}–12:00 saatlerini ya da ${ROOM2} odasını seçer.`), li('Düzeltilecek bir şey yok; kimse yanıltılmaz.')])]),
      ]);
      api.cue(h.compare, 'compare');
      strip.append(h.door, h.compare);
      grid.appendChild(strip);
      h.stage = stage; h.prevState = 0; h.prevCond = null;
      return h;
    },
    render(h, view, api) {
      const st = view.state, cond = view.conditionId, shared = cond === 'shared-decision';
      h.ari.reserve.setAttribute('aria-disabled', st === 0 ? 'false' : 'true');
      h.bo.reserve.setAttribute('aria-disabled', st === 1 ? 'false' : 'true');
      if (shared) {
        h.decisionText.textContent = st === 0 ? 'Bir istek bekleniyor.' : st === 1 ? `${ARI.name}: saat ${START} boş → saklandı → Onaylandı` : `${BO.name}: ${SLOT} arası ${ARI.name} adına dolu → saklanmadı → Reddedildi (oda çakışması)`;
        h.decisionText.style.color = st === 2 ? 'var(--bad)' : st === 1 ? 'var(--ok)' : 'var(--text-muted)';
      }
      const forward = h.prevCond === cond && st === h.prevState + 1;
      if (forward && (st === 1 || st === 2)) {
        const card = st === 1 ? h.ari : h.bo;
        flyToken(api, h.stage, card.reserve, shared ? h.decision : h.calendar, `istek · ${ROOM} ${SLOT}`, 'accent');
      }
      h.prevState = st; h.prevCond = cond;
    },
    print: [
      { title: 'Ekranda iki onay, saklanan takvimde çakışan iki rezervasyon', condition: 'each-screen-decides', state: 4, note: `Her ekran başarı gösterdiği hâlde saklanan takvimde R-01 kuralı (aynı oda için çakışan onaylanmış rezervasyon olamaz) ihlal edilmiştir. Her ekran takvimin kendi kopyasına bakarak karar verdi ve ${BO.name} ekranındaki kopya güncel değildi.` },
      { title: 'Tek ortak karar: bir onay, bir açık ret', condition: 'shared-decision', state: 2, note: `R-01 kuralı korunur: ortak karar, herhangi bir ekranda Onaylandı yazmadan önce saklanan takvimi okur. ${BO.name} reddin nedenini ve iki alternatifi görür.` },
      { title: 'Sonuçları karşılaştırın', condition: 'shared-decision', state: 3, principle: true, note: 'İki istek aynı anda geldiğinde ortak kararın nasıl doğru kaldığı 6. haftanın sorusudur.' },
    ],
  };

  // =====================================================================
  // SCENE 2 · system-boundary (Bridge)
  // =====================================================================
  const SB = A['w01/system-boundary'];
  const systemBoundary = {
    id: 'system-boundary', role: 'bridge',
    heading: 'Rezerve et düğmesi sistemin tamamı değildir',
    lead: 'Bir bağlam haritası: sınırın içinde rezervasyon hizmeti, dışında ise bağımlı olduğu kişiler ve sistemler.',
    principle: 'Sistem sınırı, sorumluluğu ve bağımlılıkları belirler; dışarıdaki davranışı ortadan kaldırmaz.',
    principleShort: 'Sınırınızın dışında kalan da kullanıcılarınıza ulaşır.',
    conditions: [
      { id: 'all-available', baseline: true, label: 'Başlangıç: bütün dış sistemler çalışıyor', short: 'Hepsi çalışıyor',
        states: [
          { prompt: { question: 'Ekip bu haritanın hangi kısımlarını doğrudan değiştirebilir?', options: ['Haritadaki her şeyi', 'Yalnızca kesikli sınırın içindekileri', 'Sınırın içini ve oturum açma sağlayıcısını'] }, caption: "Kesikli çizgi, rezervasyon hizmetinin sınırıdır: ekibin yazdığı ve dağıttığı modüller. Geri kalan her şey başkalarına aittir. Etkileşimleri tek tek görmek için İleri'ye basın.", alt: 'Bağlam haritası: kesikli bir sınırın içinde Campus Rooms rezervasyon hizmeti; dışında kişiler ve dış sistemler, henüz ok yok.' },
          { caption: `**${upper1(trx(SB.interactions[0].label))}.** ${trx(SB.interactions[0].information)}`, alt: 'Öğrencilerden ve personelden hizmete giden ok: rezervasyon isteği.' },
          { caption: `**${upper1(trx(SB.interactions[1].label))}.** ${trx(SB.interactions[1].information)}`, alt: 'Kampüs kimliğinden hizmete giden ok: kimlik beyanı.' },
          { caption: `**${upper1(trx(SB.interactions[2].label))}.** ${trx(SB.interactions[2].information)}`, alt: 'Oda kayıtlarından hizmete giden ok: oda bilgileri.' },
          { caption: `Önce **${trx(SB.interactions[3].label)}**, sonra **${trx(SB.interactions[4].label)}**. ${trx(SB.interactions[4].information)}`, alt: 'Hizmetten bildirim teslimine ve bildirim tesliminden kullanıcılara giden oklar.' },
          { caption: 'Rezervasyon isteği, kimlik beyanı ve bildirim üç ayrı bilgi türüdür. Biri **ister**, biri bir olguya **kefil olur**, biri bir sonucu **bildirir**. Hizmet bunları farklı ele alır: istek hakkında karar verir, beyana belirli sınırlar içinde güvenir, bildirimi ise bir sağlayıcıya devreder.', alt: 'Okların üzerinde ister, kefil olur ve bildirir etiketleri var.' },
          { caption: 'Ekip yalnızca sınırın içindeki beş modülü değiştirebilir. Çizgiyi geçen her ok bir bağımlılıktır: ekip ona güvenir ama onu denetleyemez.', principle: true },
        ] },
      { id: 'notification-unavailable', label: `Değişiklik: ${lower1(trx(SB.changed_condition.label))}`, short: 'Bildirim çalışmıyor',
        states: [
          { prompt: { question: `Bildirim teslimi kullanılamıyor. ${ARI.name} için hangi sonuçlar hâlâ mümkün?`, options: ['Hiçbiri: mesaj yoksa rezervasyon da yok', 'Rezervasyon saklanır ve onaylanır; mesaj gecikir', 'Rezervasyon, sağlayıcı geri gelene kadar bekler'] }, caption: 'Aynı sınır, aynı oklar. Sınırın dışındaki bir bağımlılık çalışmıyor; oda deposu değişmedi.', alt: 'Bağlam haritasında bildirim teslimi kullanılamıyor olarak işaretli: kesikli kırmızı kutu ve üstü çizilmiş oklar.' },
          { caption: `Hâlâ mümkün: karar verilir ve saklanır; ${ARI.name} ekranında Onaylandı yazısını ve mesajın geciktiği bilgisini görür. Şu anda mümkün değil: mesajın ${ARI.name}'ye ulaşması. ${ruleIntro('R-04')}: başarısız bir bildirim, onaylanmış bir rezervasyonu geri almaz; bekleyen mesaj görünür ve kurtarılabilir kalır.`, alt: 'Sınırın yanında kontrol listesi: üç sonuç hâlâ mümkün, biri mümkün değil.' },
          { caption: 'Sınır yer değiştirmedi, bağımlılık da ortadan kalkmadı. Ekip onu adlandırdığı için, çalışmadığı sürede kullanıcının ne göreceğine karar verebilir.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const W = 1264, H = 680;
      const svg = window.VC.svg(W, H, { label: 'Campus Rooms rezervasyon hizmetinin bağlam haritası', uid: (x) => api.uid(x) });
      stage.appendChild(svg);
      const bx = 402, by = 130, bw = 500, bh = 400;
      svg.appendChild(boundary({ x: bx, y: by, w: bw, h: bh, label: trx(SB.boundary_label.split(' · ')[0]) }));
      svg.appendChild(text(bx + 20, by + 56, 'ekip, içeride olanı değiştirir', { class: 'n-sub', style: 'font-size:17px' }));
      const inside = SB.inside; // Booking, Policy, Room Catalog, Notification, Storage
      const pos = [[bx + 30, by + 80], [bx + 280, by + 80], [bx + 30, by + 180], [bx + 280, by + 180]];
      inside.slice(0, 4).forEach((name, i) => svg.appendChild(node({ x: pos[i][0], y: pos[i][1], w: 190, h: 66, label: trx(name) })));
      svg.appendChild(node({ x: bx + 155, y: by + 280, w: 190, h: 90, label: trx(inside[4]), kind: 'store' }));
      // outside actors
      const users = personSvg(150, 330, trx(SB.outside[0].label)); svg.appendChild(users);
      svg.appendChild(text(150, 404, trx(SB.outside[0].sub), { class: 'n-sub', 'text-anchor': 'middle', style: 'font-size:16px' }));
      const identity = node({ x: 60, y: 60, w: 250, h: 76, label: trx(SB.outside[1].label), sub: trx(SB.outside[1].sub), kind: 'ext', kindLabel: 'dış sistem' });
      const rooms = node({ x: 1000, y: 206, w: 250, h: 76, label: trx(SB.outside[2].label), sub: trx(SB.outside[2].sub), kind: 'ext', kindLabel: 'dış sistem' });
      const notif = node({ x: 1000, y: 560, w: 250, h: 76, label: trx(SB.outside[3].label), sub: trx(SB.outside[3].sub), kind: 'ext', kindLabel: 'dış sistem' });
      svg.append(identity, rooms, notif);
      api.cue(users, 'users'); api.cue(identity, 'identity'); api.cue(rooms, 'room-records'); api.cue(notif, 'notification-delivery');
      // arrows
      const a1 = arrow(svg, { from: { x: 184, y: 330 }, to: { x: bx, y: 330 }, label: 'rezervasyon isteği:', kind: 'accent', cls: 'rv rv--draw', labelDy: -14 });
      a1.appendChild(text(292, 354, 'oda, başlangıç, bitiş', { class: 'a-label', 'text-anchor': 'middle', style: 'fill:var(--accent-strong)' }));
      const a2 = arrow(svg, { from: { x: 310, y: 98 }, to: { x: bx, y: 214 }, label: ['kimlik beyanı:', 'oturumu kimin açtığı'], kind: 'violet', cls: 'rv rv--draw', labelAt: 0, labelAnchor: 'start', labelDx: 14, labelDy: -30 });
      const a3 = arrow(svg, { from: { x: 1000, y: 244 }, to: { x: bx + bw, y: 244 }, label: ['oda bilgileri: varlığı,', 'kapasitesi, basamaksız erişim'], kind: 'default', cls: 'rv rv--draw', labelAnchor: 'start', labelDx: -40, labelDy: -74 });
      const a4 = arrow(svg, { from: { x: bx + bw, y: 480 }, to: { x: 1000, y: 592 }, label: 'teslim edilecek mesaj', kind: 'ok', cls: 'rv rv--draw', labelAnchor: 'start', labelDx: 22, labelDy: -20 });
      const a5 = arrow(svg, { from: { x: 1125, y: 636 }, via: [{ x: 1125, y: 662 }, { x: 150, y: 662 }], to: { x: 150, y: 422 }, label: 'onay mesajı', kind: 'ok', cls: 'rv rv--draw', labelDx: 80, labelDy: -12 });
      [a1, a2, a3, a4, a5].forEach((a, i) => { a.setAttribute('data-show-from', String([1, 2, 3, 4, 4][i])); api.cue(a, `arrow-${SB.interactions[i].id}`); });
      h.arrows = [a1, a2, a3, a4, a5];
      // information kind tags (baseline state 5)
      const tag = (x, y, label, kind) => { const b = badge({ x, y, label, kind, cls: 'rv rv--rise' }); b.setAttribute('data-show-from', '5'); b.setAttribute('data-cond', 'all-available'); return b; };
      svg.append(tag(256, 270, 'ister', 'accent'), tag(575, 75, 'kefil olur', 'violet'), tag(1198, 662, 'bildirir', 'ok'), tag(1125, 304, 'referans verisi', 'default'));
      // unavailable marking (condition B)
      const down = s('g', { class: 'rv', 'data-cond': 'notification-unavailable', 'data-show-from': '0' });
      down.appendChild(s('rect', { x: 994, y: 554, width: 262, height: 88, rx: 14, fill: 'none', stroke: 'var(--bad)', 'stroke-width': 3, 'stroke-dasharray': '10 8' }));
      down.appendChild(markX(1246, 566, 11));
      down.appendChild(badge({ x: 1125, y: 540, label: 'kullanılamıyor', kind: 'bad' }));
      down.appendChild(markX(951, 536, 11)); down.appendChild(markX(640, 662, 11));
      svg.appendChild(down);
      api.cue(down, 'unavailable');
      // outcome checklist (condition B, state 1), top right
      const list = s('g', { class: 'rv rv--rise', 'data-cond': 'notification-unavailable', 'data-show-from': '1' });
      list.appendChild(s('rect', { x: 950, y: 332, width: 306, height: 160, rx: 14, fill: 'var(--surface)', stroke: 'var(--line-strong)', 'stroke-width': 1.5 }));
      list.appendChild(text(966, 356, `${ARI.name} için sonuçlar`, { class: 'n-kind' }));
      const shortStill = ['Kararın verilip saklanması', 'Ekranda Onaylandı yazması', 'Ekranda gecikme bilgisi olması'];
      shortStill.forEach((t, i) => { list.appendChild(text(966, 386 + i * 26, '✓', { class: 'n-label', style: 'fill:var(--ok);font-size:19px' })); list.appendChild(text(990, 386 + i * 26, t, { class: 'n-sub', style: 'font-size:16px;fill:var(--text)' })); });
      list.appendChild(text(966, 464, '✕', { class: 'n-label', style: 'fill:var(--bad);font-size:19px' })); list.appendChild(text(990, 464, `Mesajın ${ARI.name}'ye şimdi ulaşması`, { class: 'n-sub', style: 'font-size:16px;fill:var(--text)' }));
      list.appendChild(text(966, 486, `${SB.changed_condition.rule}: rezervasyon onaylı kalır`, { class: 'n-sub', style: 'font-size:15px' }));
      svg.appendChild(list);
      api.cue(list, 'outcomes');
      // answer to the prompt (baseline state 6)
      const ans = badge({ x: 652, y: by + bh + 40, label: 'Ekip yalnızca sınırın içindekileri değiştirebilir', kind: 'warn', cls: 'rv rv--rise' });
      ans.setAttribute('data-show-from', '6'); ans.setAttribute('data-cond', 'all-available');
      svg.appendChild(ans);
      h.svg = svg;
      return h;
    },
    render(h, view) {
      if (view.conditionId === 'notification-unavailable') h.arrows.forEach((a) => a.classList.add('is-shown'));
      h.arrows[3].classList.toggle('arrow--unavailable', view.conditionId === 'notification-unavailable');
      h.arrows[4].classList.toggle('arrow--unavailable', view.conditionId === 'notification-unavailable');
    },
    print: [
      { title: 'Bütün etkileşimleri etiketlenmiş bağlam haritası', condition: 'all-available', state: 5, note: 'Kesikli sınırın içinde ekibin değiştirdiği modüller var: Rezervasyon, Politika, Oda Kataloğu, Bildirim ve Depolama. Dışında: öğrenciler ve personel, kampüs kimliği, oda kayıtları ve bildirim teslimi.' },
      { title: 'Bir bağımlılık kullanılamıyor: neler hâlâ mümkün?', condition: 'notification-unavailable', state: 1, principle: true, note: `Bildirim teslimi, kesikli bir çizgi ve “kullanılamıyor” yazısıyla işaretlidir. Hâlâ mümkün: ${SB.changed_condition.still_possible.map(trx).join('; ')}. Şu anda mümkün değil: ${SB.changed_condition.no_longer_possible.map(trx).join('; ')} (R-04 kuralı).` },
    ],
  };

  // =====================================================================
  // SCENE 3 · stakeholder-lenses (Anchor)
  // =====================================================================
  const SL = A['w01/stakeholder-lenses'];
  const stakeholderLenses = {
    id: 'stakeholder-lenses', role: 'anchor',
    heading: 'Aynı ekran bir kişinin işini görürken bir başkasını dışarıda bırakabilir',
    lead: 'Rezervasyon ekranı kimleri etkiliyor ve her biri için işe yarıyor mu?',
    principle: 'Kalite, başarı tanımına hangi insanların ve koşulların dâhil edildiğine bağlıdır.',
    principleShort: 'Biri görevi tamamlayamıyorsa, o şey çalışmıyor demektir.',
    conditions: [
      { id: 'mouse', baseline: true, label: 'Başlangıç: şık rezervasyon ekranı, fareyle kullanılıyor', short: 'Fare',
        states: [
          { prompt: { question: `Rezerve et düğmesine tıklayan ${ARI.name} dışında bu ekrandan kim etkilenir?`, options: ['Yalnızca rezervasyon yapan kişi', 'Rezervasyon yapanlar ve odaları yönetenler', 'Rezervasyon yapan, hizmeti yürüten, destek veren ya da sonradan bakımını yapan herkes'] }, caption: `${ARI.name} haritanın üstünde, Rezerve et düğmesine tıklıyor. O düğmeye hiç tıklamayan ama ondan etkilenen kişileri İleri ile ekleyin.`, alt: `Merkezinde rezervasyon hizmeti olan ve ${ARI.name} ile bağlantısını gösteren paydaş haritası.` },
          { caption: `**${trx(SL.stakeholders[0].who)}.** Kaygısı: ${trx(SL.stakeholders[0].concern)} Sistemin yanıtlaması gereken: ${trx(SL.stakeholders[0].system_question)}`, alt: 'Paydaş haritasına basamaksız erişime ihtiyaç duyan bir öğrenci eklendi.' },
          { caption: `**${trx(SL.stakeholders[1].who)}.** Kaygısı: ${trx(SL.stakeholders[1].concern)} Sistemin yanıtlaması gereken: ${trx(SL.stakeholders[1].system_question)}`, alt: 'Paydaş haritasına oda personeli eklendi.' },
          { caption: `**${trx(SL.stakeholders[2].who)}.** Kaygısı: ${trx(SL.stakeholders[2].concern)} Sistemin yanıtlaması gereken: ${trx(SL.stakeholders[2].system_question)}`, alt: 'Paydaş haritasına destek personeli eklendi.' },
          { caption: `**${trx(SL.stakeholders[3].who)}.** Kaygısı: ${trx(SL.stakeholders[3].concern)} Sistemin yanıtlaması gereken: ${trx(SL.stakeholders[3].system_question)}`, alt: 'Paydaş haritasına bir bakımcı eklendi.' },
          { caption: 'Her kaygı, sistemin yanıtlaması gereken bir soruya dönüştü: oda verileri, kapanışlar, kayıtlar ve kararlar hakkında. Oda kapanışları 14. haftaya kadar açık bir soru olarak kalıyor.', alt: 'Rezervasyon hizmetinin çevresinde beş kişiyle tamamlanmış paydaş haritası.' },
          { caption: 'Şık ekran fareyle çalışıyor: odaya tıklayın, saate tıklayın, Rezerve et düğmesine tıklayın, Onaylandı yazısını okuyun. Şimdi koşulu yalnızca klavye olarak değiştirin ve aynı ekranı izleyin.', alt: 'Rezervasyon ekranında fareyle izlenen yol: oda, saat, Rezerve et, Onaylandı.' },
        ] },
      { id: 'keyboard', label: 'Değişiklik: aynı ekran, yalnızca klavyeyle kullanılıyor', short: 'Yalnızca klavye',
        states: [
          { prompt: { question: 'Rezervasyon yalnızca klavyeyle tamamlanabilir mi?', options: ['Evet: Tab ekrandaki her şeye ulaşır', 'Hayır: ekrandaki bir şeye ulaşılamıyor', 'Yalnızca bir ekran okuyucuyla'] }, caption: 'Aynı ekran, fare yok. Sarı odak halkası klavyenin nerede olduğunu gösterir. Her adımda Tab tuşuna basılır.', alt: 'Şık rezervasyon ekranı; klavye odak halkası adres çubuğunda.' },
          { caption: `**Tab** → odak halkası oda listesine gelir.`, alt: 'Odak halkası oda listesinde.' },
          { caption: `**Tab** → odak halkası saat alanlarına gelir.`, alt: 'Odak halkası saat alanlarında.' },
          { caption: `**Tab** → odak halkası Rezerve et düğmesini atlayıp sayfadan çıkar. Şık Rezerve et, gerçek bir düğme değil, çizilmiş bir kutudur. **${trx(SL.keyboard_paths.flawed[2])}**`, alt: 'Odak halkası ekrandan çıkıyor; Rezerve et ulaşılamıyor olarak işaretli; görev tamamlanamıyor.' },
          { caption: 'Yanında düzeltilmiş ekran belirir. Görünüşü aynıdır. Tab, oda listesine ve saat alanlarına tam önceki gibi ulaşır.', alt: 'İlk ekranın yanında düzeltilmiş ikinci bir ekran; odak onun saat alanlarında.' },
          { caption: `**Tab** → düzeltilmiş Rezerve et gerçek bir düğmedir; bu yüzden odak halkası ona gelir.`, alt: 'Odak halkası düzeltilmiş ekranın Rezerve et düğmesinde.' },
          { caption: `**Enter** → Onaylandı; durum mesajı duyurulur, yani bir ekran okuyucu da onu seslendirir. ${ruleIntro('R-05')}: temel görev klavyeyle tamamlanabilir; durum ve hata bilgileri algılanabilir biçimde sunulur.`, alt: 'Düzeltilmiş ekranda Onaylandı yazıyor; durum mesajı duyuruluyor.' },
          { caption: `Karşılaştırma ölçütü: **${trx(SL.compare_on)}**. Yalnızca klavyeyle şık ekran rezervasyonu tamamlayamaz (0 / 1), düzeltilmiş ekran tamamlar (1 / 1). Aynı görünüm, farklı hizmet.`, principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      // ---------- baseline: stakeholder map (SVG) + concern table
      const base = el('div', { 'data-cond': 'mouse', style: 'position:absolute;inset:0;display:grid;grid-template-columns:540px minmax(0,1fr);gap:24px;' });
      const W = 540, H = 680;
      const svg = window.VC.svg(W, H, { label: 'Campus Rooms rezervasyon hizmetinin çevresindeki paydaş haritası', uid: (x) => api.uid(x) });
      const box = { x: 165, y: 330, w: 210, h: 80 };
      const centre = node({ x: box.x, y: box.y, w: box.w, h: box.h, label: ['Campus Rooms', 'rezervasyon ekranı'] });
      svg.appendChild(centre);
      const ari = personSvg(270, 76, `${ARI.name} · Rezerve et'e tıklıyor`); svg.appendChild(ari);
      svg.appendChild(arrow(svg, { from: { x: 270, y: 140 }, to: { x: 270, y: box.y }, kind: 'accent' }));
      // names sit on the outer side of each figure, so every dashed arrow runs from a figure to the box without crossing a name
      const spots = [[128, 262], [412, 262], [128, 560], [412, 560]];
      const short = ['Basamaksız erişime', 'Kapanışları yöneten', 'Hataları teşhis eden', 'Eski kararları'];
      const short2 = ['ihtiyaç duyan öğrenci', 'oda personeli', 'destek personeli', 'yorumlayan bakımcı'];
      h.people = SL.stakeholders.map((stk, i) => {
        const [x, y] = spots[i];
        const above = y < box.y;
        const g = s('g', { class: 'rv rv--rise', 'data-show-from': String(i + 1), 'data-focus-at': String(i + 1) });
        const p = personSvg(x, y, short[i]);
        if (above) p.querySelector('text').setAttribute('y', '-92');
        p.appendChild(text(0, above ? -68 : 74, short2[i], { class: 'n-label', 'text-anchor': 'middle', style: 'font-size:20px' }));
        const to = { x: x < 270 ? box.x + 35 : box.x + box.w - 35, y: above ? box.y : box.y + box.h };
        g.appendChild(arrow(svg, { from: { x, y: above ? y + 30 : y - 60 }, to, kind: 'default', dashed: true }));
        g.appendChild(p);
        svg.appendChild(g);
        api.cue(g, `stakeholder-${i + 1}`);
        return g;
      });
      const tbl = table({
        caption: 'Kim etkileniyor, neye ihtiyacı var, sistem neyi yanıtlamalı',
        columns: [{ key: 'who', label: 'Kim', cls: 'col-who' }, { key: 'concern', label: 'Kaygısı' }, { key: 'q', label: 'Sistemin yanıtlaması gereken soru' }],
        rows: SL.stakeholders.map((stk, i) => ({ attrs: { class: 'rv', 'data-show-from': String(i + 1), 'data-focus-at': String(i + 1) }, cells: { who: trx(stk.who), concern: trx(stk.concern), q: trx(stk.system_question) } })),
      });
      tbl.querySelectorAll('th.col-who').forEach((th) => { th.style.width = '30%'; });
      api.cue(tbl, 'table');
      const mouseRoute = el('div', reveal({ class: 'rv rv--rise callout callout--ok', 'data-show-from': '6', style: 'margin-top:16px;display:flex;gap:12px;align-items:center;flex-wrap:wrap' }), [
        el('b', {}, 'Fareyle tıkla:'), chip('oda'), '→', chip('saat'), '→', chip('Rezerve et'), '→', chip('Onaylandı', 'ok'), el('span', { class: 'muted', style: 'margin-left:auto' }, 'görev tamamlandı'),
      ]);
      api.cue(mouseRoute, 'mouse-route');
      base.append(svg, el('div', { style: 'min-width:0;display:flex;flex-direction:column;' }, [tbl, mouseRoute]));
      stage.appendChild(base);
      // ---------- changed: keyboard route with two screens
      const kb = el('div', { 'data-cond': 'keyboard', style: 'position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:auto auto;gap:14px 28px;align-items:start;align-content:start;' });
      const screen = (title, corrected) => {
        const room = field('Oda listesi', ROOM, { 'data-focus-at': '1' });
        const time = field('Saat alanları', SLOT, { 'data-focus-at': corrected ? '4' : '2' });
        let reserve;
        if (corrected) {
          reserve = el('button', { type: 'button', class: 'btn-reserve', 'data-focus-at': '5-6', tabindex: '-1', 'aria-disabled': 'true' }, 'Rezerve et');
        } else {
          reserve = el('div', { class: 'btn-reserve', 'aria-hidden': 'true', style: 'display:inline-flex;align-items:center;' }, 'Rezerve et');
        }
        const notReach = el('div', reveal({ class: 'rv status status--bad', 'data-show-from': '3' }), [el('span', { class: 'ico', 'aria-hidden': 'true' }, '✕'), el('span', {}, ['Rezerve et düğmesine ulaşılamıyor', el('span', { class: 'sub' }, 'Odak halkası çizilmiş bir kutunun üzerinden geçti. Görev tamamlanamıyor.')])]);
        const done = el('div', reveal({ class: 'rv status status--ok', 'data-show-from': '6' }), [el('span', { class: 'ico', 'aria-hidden': 'true' }, '✓'), el('span', {}, [`Onaylandı: ${ROOM}, ${SLOT}`, el('span', { class: 'sub' }, 'Durum mesajı duyurulur (canlı bölge).')])]);
        const keys = el('div', { class: 'keys', style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-height:40px;font-size:19px;color:var(--text-muted)' }, [el('span', {}, 'Basılan tuşlar:')]);
        const win = browser({ who: title, label: title, url: corrected ? 'campus-rooms.example/book (düzeltilmiş)' : 'campus-rooms.example/book', body: [room, time, reserve, corrected ? done : notReach, keys] });
        return { win, room, time, reserve, keys };
      };
      h.flawed = screen('Şık ekran', false);
      h.fixed = screen('Düzeltilmiş ekran · görünüşü aynı', true);
      h.fixed.win.classList.add('rv', 'rv--rise'); h.fixed.win.setAttribute('data-show-from', '4');
      h.flawed.win.setAttribute('data-dim-at', '5-7'); h.flawed.win.classList.add('dm');
      api.cue(h.flawed.win, 'screen-polished'); api.cue(h.fixed.win, 'screen-corrected');
      h.escape = el('div', reveal({ class: 'rv callout callout--bad', 'data-show-at': '3-6', style: 'grid-column:1;grid-row:2;font-size:19px' }), [el('b', {}, 'Odak halkası:'), ' sayfadan çıkıp tarayıcının araç çubuğuna geçti. Saat alanlarından sonra ekrandaki hiçbir şey odağı almadı.']);
      // the formal term after its mechanism: the comparison names accessibility (plan week1.txt, scene 3; source S25)
      const wcag = SOURCES.find(([key]) => key === 'S25');
      const accessibility = el('div', { style: 'min-width:0;border-left:4px solid var(--violet);padding:2px 0 2px 18px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:6px;color:var(--violet)' }, 'Bu farkın adı'),
        el('p', { style: 'font-size:20px;line-height:1.35' }, [el('b', {}, 'Erişilebilirlik'), ': hizmeti fareyle, yalnızca klavyeyle ya da ekran okuyucuyla, nasıl kullanırsanız kullanın görevi tamamlayabilirsiniz. Bu, hizmetin çalışıp çalışmadığının bir parçasıdır.']),
        el('p', { class: 'muted', style: 'font-size:16px;line-height:1.3;margin-top:6px' }, `Kaynak: ${wcag[1]} (${wcag[0]})`),
      ]);
      h.compareK = el('div', reveal({ class: 'rv rv--rise card', 'data-show-from': '7', style: 'grid-column:1 / -1;grid-row:2;padding:12px 18px;display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:26px;align-items:start' }), [
        el('div', { style: 'min-width:0' }, [
          el('div', { class: 'card-title', style: 'margin-bottom:4px' }, `Ölçüt: ${trx(SL.compare_on)}`),
          table({ cls: 'data-table--compact', columns: [{ key: 'screen', label: 'Ekran' }, { key: 'look', label: 'Görünüm' }, { key: 'mouse', label: 'Fare' }, { key: 'kbd', label: 'Yalnızca klavye' }], rows: [
            { cells: { screen: 'Şık ekran', look: 'aynı', mouse: el('span', { class: 'ok' }, '1 / 1 tamamlandı'), kbd: el('span', { class: 'bad' }, '0 / 1 tamamlandı') } },
            { cells: { screen: 'Düzeltilmiş ekran', look: 'aynı', mouse: el('span', { class: 'ok' }, '1 / 1 tamamlandı'), kbd: el('span', { class: 'ok' }, '1 / 1 tamamlandı') } },
          ] }),
        ]),
        accessibility,
      ]);
      api.cue(h.compareK, 'compare-keyboard');
      api.cue(accessibility, 'accessibility');
      h.flawed.win.style.cssText = 'grid-column:1;grid-row:1;'; h.fixed.win.style.cssText += 'grid-column:2;grid-row:1;';
      kb.append(h.flawed.win, h.fixed.win, h.escape, h.compareK);
      stage.appendChild(kb);
      h.stage = stage;
      return h;
    },
    render(h, view) {
      if (view.conditionId !== 'keyboard') return;
      const st = view.state;
      const keysFlawed = ['Tab', 'Tab', 'Tab'].slice(0, Math.min(3, st));
      const keysFixed = st >= 4 ? ['Tab', 'Tab'].concat(st >= 5 ? ['Tab'] : []).concat(st >= 6 ? ['Enter'] : []) : [];
      const setKeys = (holder, keys) => {
        const nodes = [el('span', {}, 'Basılan tuşlar:'), ...keys.map((k) => kbd(k))];
        if (!keys.length) nodes.push(el('span', { class: 'muted' }, 'henüz yok'));
        holder.replaceChildren(...nodes);
      };
      setKeys(h.flawed.keys, keysFlawed); setKeys(h.fixed.keys, keysFixed);
      h.flawed.reserve.style.outline = st >= 3 ? '3px dashed var(--bad)' : '';
      h.flawed.reserve.style.outlineOffset = st >= 3 ? '3px' : '';
      h.fixed.reserve.classList.toggle('is-focus', st === 5 || st === 6);
    },
    print: [
      { title: 'Kim etkileniyor ve sistem neyi yanıtlamalı', condition: 'mouse', state: 5, note: 'Oda kapanışları 14. haftaya kadar açık bir ihtiyaç olarak kalır: bir kapanışı kim kaydedebilir ve etkilenen rezervasyonlara ne olur?' },
      { title: 'Rezervasyonu tamamlayan klavye yolu', condition: 'keyboard', state: 6, note: `Şık ekranda başarısız olan yol: ${SL.keyboard_paths.flawed.map(trx).join('; ')}. Düzeltilmiş yol: ${SL.keyboard_paths.corrected.map(trx).join('; ')}. Karşılaştırma ölçütü: ${trx(SL.compare_on)}.` },
      { title: 'Aynı görünüm, farklı hizmet: erişilebilirlik', condition: 'keyboard', state: 7, principle: true, note: 'İki ekran aynı görünür ve fareyle ikisi de rezervasyonu tamamlar. Yalnızca klavyeyle biri tamamlar, diğeri tamamlayamaz. Bu fark erişilebilirliktir ve hizmetin çalışıp çalışmadığının bir parçasıdır.' },
    ],
  };

  // =====================================================================
  // SCENE 4 · quality-tradeoffs (Bridge, wide)
  // =====================================================================
  const QT = A['w01/quality-tradeoffs'];
  const qualityTradeoffs = {
    id: 'quality-tradeoffs', role: 'bridge', layout: 'wide',
    heading: '“Daha hızlı”, “daha iyi” demek için yetmez',
    lead: 'Aynı rezervasyon isteği, iki kurgusal tasarım. Davranışlarını görmeden karar verin: hangisi daha iyi?',
    principle: 'Alternatifleri belirtilen kısıtlar altında karşılaştırın; bazı gereksinimler puan değil, kabul koşuludur.',
    principleShort: 'Bazı gereksinimler puan değil, zorunluluktur.',
    conditions: [
      { id: 'target-2s', baseline: true, label: `Başlangıç: ${lower1(trx(QT.response_time_targets[0].label))}`, short: 'Hedef 2 s',
        states: [
          { prompt: { question: 'İki tasarım bir rezervasyon isteğine yanıt veriyor. Hangisi daha iyi?', options: ['Tasarım 1: daha hızlı yanıt veriyor', 'Tasarım 2: önce saklanan rezervasyonlara bakıyor', '“Daha iyi” kavramının neleri içermesi gerektiğine bağlı'] }, caption: `${trx(QT.designs[0].name)}. ${trx(QT.designs[1].name)}. Kalite özelliklerini tek tek görmek için İleri'ye basın. Her satır, hizmetin yapması gerekeni ne kadar iyi yaptığını söyler; takvimi dışa aktarmak gibi ekleyip çıkarabileceğiniz bir özellik başka türden bir şeydir ve bu tabloda yer almaz.` },
          { caption: `**Yanıt süresi.** Tasarım 1 ${trx(QT.attributes[0].D1)} içinde, Tasarım 2 ${trx(QT.attributes[0].D2)} içinde yanıt verir. İki değer de örnek varsayımdır ve ikisi de 2 s hedefinin içindedir.` },
          { caption: `**Doğruluk (R-01).** Tasarım 1'de ${trx(QT.attributes[1].D1)}; Tasarım 2'de sonuç her zaman ${trx(QT.attributes[1].D2)}. Bu satır bir puan değil, bir kabul koşuludur.` },
          { caption: `**Kurtarılabilirlik.** Yanlış bir onaydan sonra Tasarım 1'de ${trx(QT.attributes[2].D1)}. Tasarım 2'de ${trx(QT.attributes[2].D2)}.` },
          { caption: `**Gizlilik.** Tasarım 1'de ${trx(QT.attributes[3].D1)}. Tasarım 2'de ${trx(QT.attributes[3].D2)}.` },
          { caption: `**Değişiklik eforu.** Rezervasyon kuralı değiştiğinde Tasarım 1'de ${trx(QT.attributes[4].D1)}; Tasarım 2'de ${trx(QT.attributes[4].D2)}.` },
          { caption: '2 s hedefi altında iki tasarım da yeterince hızlı. Doğruluk bir kabul koşulu olduğu için Tasarım 1, hız karşılaştırılmadan elenir. “Daha hızlı” tek bir özelliği anlatıyordu; “daha iyi” demek için belirtilmiş kısıtlar gerekir.', principle: true },
        ] },
      { id: 'target-0-3s', label: `Değişiklik: ${lower1(trx(QT.response_time_targets[1].label))}`, short: 'Hedef 0,3 s',
        states: [
          { prompt: { question: `Tasarım 2 ${trx(QT.attributes[0].D2)} içinde yanıt veriyor ve 0,3 s hedefini kaçırıyor. Doğruluk hâlâ zorunlu. Neyi değiştirirsiniz?`, options: QT.under_tight_target.map((o) => trx(o.option)) }, caption: 'Yalnızca yanıt süresi hedefini sıkılaştırın. R-01 kuralı zorunlu kalıyor. Üç seçeneği İleri ile izleyin.' },
          { caption: `**${trx(QT.under_tight_target[0].option)}.** Bu, ${trx(QT.under_tight_target[0].effect)}. Sayıyı kuraldan vazgeçerek tutturur.` },
          { caption: `**${trx(QT.under_tight_target[1].option)}.** ${upper1(trx(QT.under_tight_target[1].effect))}. Kural korunur ve hedefe ulaşılır.` },
          { caption: `**${trx(QT.under_tight_target[2].option)}.** ${upper1(trx(QT.under_tight_target[2].effect))}. Kural korunur; gecikme dürüstçe gösterilir.` },
          { caption: "İki seçenek kuralı koruyup hedefle ilgilenir; ilki ise kuraldan vazgeçerek gecikmeyi gizler. Kuralı koruyan bir optimizasyon mühendisliktir; gecikmeyi gizleyen bir optimizasyon ise Tasarım 1'e geri dönmektir.", principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);gap:28px;' });
      const okMark = (ok) => el('span', { class: ok ? 'ok' : 'bad' }, ok ? '✓ ' : '✕ ');
      const rows = QT.attributes.map((a, i) => ({
        attrs: { class: 'rv', 'data-show-from': String(i + 1), 'data-focus-at': String(i + 1) },
        cells: {
          attr: [trx(a.attribute), a.mandatory ? [' ', chip('kabul koşulu', 'warn', { style: 'font-size:16px' })] : null, a.example ? [' ', el('span', { class: 'example-tag' }, 'örnek varsayım')] : null],
          d1: a.D1_ok === undefined ? trx(a.D1) : [okMark(a.D1_ok), trx(a.D1)],
          d2: a.D2_ok === undefined ? trx(a.D2) : [okMark(a.D2_ok), trx(a.D2)],
        },
      }));
      const tbl = table({
        caption: 'İki tasarımın kalite özellikleri (örnek varsayımlar)', cls: 'data-table--compact',
        columns: [{ key: 'attr', label: 'Kalite özelliği' }, { key: 'd1', label: trx(QT.designs[0].short) }, { key: 'd2', label: trx(QT.designs[1].short) }],
        rows,
      });
      api.cue(tbl, 'table');
      const targetBox = el('div', { class: 'card', style: 'padding:12px 16px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:4px' }, ['Belirtilen kısıtlar ', el('span', { class: 'example-tag' }, 'örnek varsayımlar')]),
        (h.targetText = el('p', { style: 'font-size:21px' }, '')),
        el('p', { class: 'muted', style: 'font-size:18px;margin-top:4px' }, 'Doğruluk (R-01): her durumda zorunlu, hız uğruna feda edilmez.'),
      ]);
      // the standard vocabulary, named once after the rows are revealed (plan week1.txt, scene 4; source S46)
      const SV = QT.standard_vocabulary;
      const attributeIds = QT.attributes.map((a) => a.id);
      if (!SV.named_examples.every((n) => SV.characteristics.includes(n)) || SV.rows.length !== attributeIds.length
        || !SV.rows.every((r, i) => r.attribute === attributeIds[i] && SV.characteristics.includes(r.characteristic))) {
        throw new Error('w01/quality-tradeoffs standard_vocabulary does not match the table rows or the nine characteristics');
      }
      const vocab = el('div', reveal({ class: 'rv rv--rise card', 'data-cond': 'target-2s', 'data-show-from': '6', style: 'padding:12px 16px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:4px' }, 'Standart terimler'),
        el('p', { style: 'font-size:19px;line-height:1.35' }, `${SV.standard} standardında ${inWords(SV.characteristics.length)} ürün kalitesi karakteristiği vardır; ${listAnd(SV.named_examples.map(trx))} bunlar arasındadır.`),
        el('p', { class: 'muted', style: 'font-size:17px;margin-top:8px' }, 'Bu tablonun satırları, standarttaki adlarıyla:'),
        el('dl', { style: 'display:grid;grid-template-columns:max-content 1fr;gap:2px 14px;margin:4px 0 0;font-size:18px;line-height:1.3' },
          SV.rows.flatMap((r) => [el('dt', { class: 'muted', style: 'margin:0' }, trx(r.row)), el('dd', { style: 'margin:0;font-weight:600' }, trx(r.characteristic))])),
      ]);
      api.cue(vocab, 'standard-vocabulary');
      const optRows = QT.under_tight_target.map((o, i) => ({
        attrs: { class: 'rv', 'data-show-from': String(i + 1), 'data-focus-at': String(i + 1) },
        cells: { option: trx(o.option), rule: o.keeps_rule ? el('span', { class: 'ok' }, "R-01'i korur") : el('span', { class: 'bad' }, "R-01'i ihlal eder"), effect: trx(o.effect) },
      }));
      const optTbl = table({ caption: '0,3 s hedefi altındaki seçenekler', cls: 'data-table--compact', columns: [{ key: 'option', label: 'Seçenek' }, { key: 'rule', label: 'Kural' }, { key: 'effect', label: 'Etki' }], rows: optRows });
      const optWrap = el('div', { 'data-cond': 'target-0-3s' }, optTbl);
      api.cue(optWrap, 'options');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:14px;min-width:0' }, [targetBox, vocab, optWrap, el('p', { class: 'rail-note', style: 'margin-top:auto;font-size:17px' }, trx(QT.label))]);
      wrap.append(el('div', { style: 'min-width:0' }, tbl), right);
      stage.appendChild(wrap);
      h.tbl = tbl;
      return h;
    },
    render(h, view) {
      const t = QT.response_time_targets.find((x) => x.id === view.conditionId) || QT.response_time_targets[0];
      h.targetText.textContent = `Yanıt süresi hedefi: ${String(t.seconds).replace('.', ',')} s içinde yanıt.`;
      if (view.conditionId === 'target-0-3s') {
        h.tbl.querySelectorAll('tbody tr').forEach((tr) => { tr.classList.add('is-shown'); tr.classList.toggle('is-focus', tr.getAttribute('data-show-from') === '1' && view.state === 0); });
      }
    },
    print: [
      { title: 'Belirtilen kısıtlar altında iki tasarım', condition: 'target-2s', state: 6, principle: true, note: "Satırları bir akıl yürütme olarak okuyun: Tasarım 1 bir kabul koşulu olan doğruluğu sağlamıyor; bu yüzden hızı belirleyici olmuyor. Yanıt süreleri ve hedefler, kurgusal iki tasarım için örnek varsayımlardır." },
      { title: '0,3 s hedefi altında aynı tasarımlar', condition: 'target-0-3s', state: 4, note: 'Doğruluk (R-01) zorunlu kalır. İki seçenek kuralı korur; ilki kuraldan vazgeçerek gecikmeyi gizler.' },
    ],
  };

  // =====================================================================
  // SCENE 5 · feedback-lifecycle (Anchor)
  // =====================================================================
  const FL = A['w01/feedback-lifecycle'];
  const STAGES = FL.stages; // Need, Model, Implementation, Checks, Release, Operation, Revision
  const DISCOVERY = FL.discovery_points; // Requirements conversation, Integration check, Operation
  const PATHS = FL.feedback_paths; // per condition: the steps the defect's information takes, and what they change
  // the state at which each step of a path appears, and where its label sits in the 860 by 680 loop diagram
  const PATH_SHOW = { 'found-in-operation': [2, 3, 3, 4, 4, 5], 'found-at-check': [2, 2, 3, 3], 'found-in-conversation': [1, 2, 2, 2] };
  const PATH_LABEL = {
    'found-in-operation': [{ x: 196, y: 302, anchor: 'start' }, { x: 440, y: 236, anchor: 'middle' }, { x: 440, y: 261, anchor: 'middle' }, null, { x: 604, y: 452, anchor: 'end' }, null],
    'found-at-check': [{ x: 548, y: 412, anchor: 'end' }, { x: 548, y: 437, anchor: 'end' }, null, null],
    'found-in-conversation': [{ x: 430, y: 270, anchor: 'middle' }, { x: 592, y: 302, anchor: 'end' }, null, { x: 604, y: 452, anchor: 'end' }],
  };
  /** The steps of a path shown at a state, in words, for the diagram's text alternative. */
  const pathSoFar = (cid, st) => {
    const shown = PATHS[cid].steps.filter((_, k) => PATH_SHOW[cid][k] <= st);
    if (!shown.length) return '';
    return ` Şimdiye kadarki yol: ${shown.map((p) => `${p.from === p.to ? `yeniden ${trx(p.from)}` : `${trx(p.from)} → ${trx(p.to)}`}, ${trx(p.kind)}${p.changes ? `: ${trx(p.changes)}` : ''}`).join('; ')}.`;
  };
  /** The route of a path in one line, for the print note. */
  const pathRoute = (cid) => {
    const steps = PATHS[cid].steps;
    const stops = [steps[0].from, ...steps.map((p) => p.to)].filter((name, k, all) => k === 0 || name !== all[k - 1]);
    return `Yol: ${stops.map(trx).join(' → ')}. Kesikli adımlar öğrenileni döngüye geri taşır; düz adımlar değişikliği ileriye taşır.`;
  };
  const feedbackLifecycle = {
    id: 'feedback-lifecycle', role: 'anchor',
    heading: 'Bir hata, sonraki gereksinimi öğretebilir',
    lead: `Bir kusur: ${lower1(trx(FL.incident))}. İlk nerede fark edilir, sonra ne değişmeli?`,
    principle: 'Yaşam döngüsü, kod çalışınca biten tek yönlü bir taşıma bandı değil, bir geri bildirim döngüleri ağıdır.',
    principleShort: 'Erken öğrenen, daha az şeyi yeniden yapar.',
    conditions: [
      { id: 'found-in-operation', baseline: true, label: 'Başlangıç: eksik mesajı ilk kez işletim sırasında bir kullanıcı fark eder', short: 'İşletimde',
        states: [
          { prompt: { question: 'Başarısız bir bildirimin kullanıcıyı mesajsız bıraktığını ilk nerede fark ederdiniz?', options: ['İhtiyacı konuşurken', 'Bir entegrasyon kontrolünde', 'İşletimde, bir kullanıcı bildirdiğinde'] }, caption: `Yedi aşamalı bir döngü: ${STAGES.map(trx).join(', ')}. Bir olay kartı bunlardan geçecek.`, alt: `Yedi aşamalı yaşam döngüsü: ${STAGES.map(trx).join(', ')}.` },
          { caption: `Bir kullanıcı sorunu bildiriyor. Rezervasyon saklanmıştı, mesaj hiç ulaşmadı ve ekran hiçbir şey söylemedi. Olay kartı **${trx(STAGES[5])}** aşamasında belirir.`, alt: 'Olay kartı İşletim aşamasında.' },
          { caption: `Kart **${trx(STAGES[6])}** aşamasına geçer. Olay ele alınır: biri kaydı okur, başarısız bildirim işini bulur ve kullanıcıya haber verir. Şimdiye kadar iki tür yeniden çalışma.`, alt: `Olay kartı Revizyon aşamasında.${pathSoFar('found-in-operation', 2)}` },
          { caption: `**${trx(STAGES[0])}** ve **${trx(STAGES[1])}** aşamalarına dönülür. İhtiyaç yeniden ifade edilir: mesajı gönderilemeyen bir rezervasyon bunu söylemelidir. Modele bir mesaj durumu eklenir: gönderildi, gecikti, başarısız.`, alt: `Olay kartı Model aşamasında.${pathSoFar('found-in-operation', 3)}` },
          { caption: `Sırada **${trx(STAGES[2])}** ve **${trx(STAGES[3])}** var. Yeni bir kontrol: bildirim başarısız olduğunda rezervasyon onaylı kalır ve ekran mesajın geciktiğini gösterir.`, alt: `Olay kartı Kontroller aşamasında.${pathSoFar('found-in-operation', 4)}` },
          { caption: `**${trx(STAGES[4])}.** Değişiklik yayınlanır. Yeniden çalışmayı sayın: ${trx(DISCOVERY[2].rework)}. Beş tür; üstelik kusuru kullanıcı buldu.`, alt: `Olay kartı Yayın aşamasında; beş yeniden çalışma maddesi listelenmiş.${pathSoFar('found-in-operation', 5)}` },
          { caption: '**Yineleme**, anlayışı yeniden ele almak için döngüyü bir daha dolaşmaktır. **Artım**, her turun eklediği kullanılabilir yetenektir. Koşulu değiştirip ilk geri bildirimi öne alın ve yeniden çalışmayı karşılaştırın.', principle: true, alt: `Olay kartı Yayın aşamasında.${pathSoFar('found-in-operation', 6)}` },
        ] },
      { id: 'found-at-check', label: 'Değişiklik: aynı kusur ilk kez bir entegrasyon kontrolünde fark edilir', short: 'Kontrolde',
        states: [
          { caption: 'Aynı kusur, daha erken geri bildirim. Entegrasyon kontrolü, rezervasyonu bildirim sağlayıcısı kapalıyken çalıştırır. Kart şimdi nereden başlar?', alt: 'Yaşam döngüsü, henüz kart yok.' },
          { caption: `Kontrol sırasında ekran sessiz kalır: kusur bulundu. Kart, hiçbir kullanıcı görmeden **${trx(STAGES[3])}** aşamasında belirir.`, alt: 'Olay kartı Kontroller aşamasında.' },
          { caption: `**${trx(STAGES[1])}** ve **${trx(STAGES[2])}** aşamalarına dönülür: ${trx(DISCOVERY[1].rework)}. İki tür yeniden çalışma; ele alınacak bir olay ve özür dilenecek bir kullanıcı yok.`, alt: `Olay kartı Model aşamasında.${pathSoFar('found-at-check', 2)}` },
          { caption: `**${trx(STAGES[4])}**: mesaj durumu artık yerinde. Yeniden çalışma listesini başlangıç koşuluyla karşılaştırın.`, principle: true, alt: `Olay kartı Yayın aşamasında.${pathSoFar('found-at-check', 3)}` },
        ] },
      { id: 'found-in-conversation', label: 'Değişiklik: aynı kusur ilk kez gereksinim görüşmesinde fark edilir', short: 'Görüşmede',
        states: [
          { caption: 'Aynı kusur, en erken geri bildirim. R-04 kuralı yazılırken biri soruyor: mesaj gönderilemezse kullanıcı ne görür?', alt: 'Yaşam döngüsü, henüz kart yok.' },
          { caption: `Kart **${trx(STAGES[0])}** aşamasında belirir. Yeniden çalışma: ${trx(DISCOVERY[0].rework)}. Henüz hiçbir şey geliştirilmediği için geri alınacak bir şey de yok.`, alt: `Olay kartı İhtiyaç aşamasında.${pathSoFar('found-in-conversation', 1)}` },
          { caption: `Örnek, **${trx(STAGES[1])}** ve **${trx(STAGES[3])}** yazılırken onlara aktarılır. Üç yeniden çalışma listesini karşılaştırın: aynı kusur, üç farklı miktarda yeniden çalışma.`, principle: true, alt: `Olay kartı Model aşamasında.${pathSoFar('found-in-conversation', 2)}` },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:minmax(0,1fr) 480px;gap:22px;' });
      const W = 860, H = 680;
      const svg = window.VC.svg(W, H, { label: 'Yaşam döngüsü', uid: (x) => api.uid(x) });
      const cx = 430, cy = 358, rx = 330, ry = 222, nw = 176, nh = 60;
      h.pos = STAGES.map((_, i) => { const ang = (-90 + i * (360 / STAGES.length)) * Math.PI / 180; return { x: cx + rx * Math.cos(ang), y: cy + ry * Math.sin(ang) }; });
      const ring = STAGES.map((_, i) => {
        const a = h.pos[i], b = h.pos[(i + 1) % STAGES.length];
        const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy);
        const ux = dx / len, uy = dy / len;
        const from = { x: a.x + ux * 100, y: a.y + uy * 42 }, to = { x: b.x - ux * 100, y: b.y - uy * 42 };
        arrow(svg, { from, to, kind: 'default', bend: -22 });
        return { from, to };
      });
      // the feedback path of each condition (fixtures: feedback_paths). A step along the loop traces the loop arrow;
      // a step back across the loop is a curve through the middle; a question raised where it is found loops back into its stage.
      const stageAt = (name) => { const i = STAGES.indexOf(name); if (i < 0) throw new Error(`feedback path names an unknown stage: ${name}`); return i; };
      const pathLabels = [];
      Object.keys(PATH_SHOW).forEach((cid) => {
        const steps = PATHS[cid] && PATHS[cid].steps;
        if (!steps || steps.length !== PATH_SHOW[cid].length || steps.length !== PATH_LABEL[cid].length) {
          throw new Error(`w01/feedback-lifecycle feedback_paths for ${cid} do not match the steps this scene reveals`);
        }
        steps.forEach((p, k) => {
          const a = stageAt(p.from), b = stageAt(p.to), dashed = p.kind === 'feedback', show = String(PATH_SHOW[cid][k]);
          let g;
          if (a === b) {
            const q = h.pos[a];
            g = s('g', { class: `arrow arrow--warn${dashed ? ' arrow--dashed' : ''}` });
            g.appendChild(s('path', { class: 'a-line', d: `M${q.x - 44},${q.y + nh / 2 + 2} C${q.x - 88},${q.y + 132} ${q.x + 88},${q.y + 132} ${q.x + 44},${q.y + nh / 2 + 6}`, 'marker-end': `url(#${api.uid('arrow-warn')})` }));
            svg.appendChild(g);
          } else if (b === (a + 1) % STAGES.length) {
            g = arrow(svg, { from: ring[a].from, to: ring[a].to, kind: 'warn', bend: -22, dashed });
          } else {
            const pa = h.pos[a], pb = h.pos[b];
            g = arrow(svg, { from: { x: pa.x - 14, y: pa.y - nh / 2 - 6 }, to: { x: pb.x - 30, y: pb.y + nh / 2 + 8 }, kind: 'warn', bend: -40, dashed });
          }
          g.classList.add('rv');
          g.setAttribute('data-cond', cid); g.setAttribute('data-show-from', show);
          g.querySelector('.a-line').style.strokeWidth = '3.2';
          api.cue(g, `path-${cid}-${k + 1}`);
          if (p.changes) {
            const at = PATH_LABEL[cid][k];
            if (!at) throw new Error(`w01/feedback-lifecycle: step ${k + 1} of ${cid} changes something but has no label position`);
            pathLabels.push(text(at.x, at.y, trx(p.changes), { class: 'rv path-label', 'text-anchor': at.anchor, 'data-cond': cid, 'data-show-from': show,
              style: 'font-size:18px;font-weight:600;fill:var(--warn);paint-order:stroke;stroke:var(--bg);stroke-width:7px;stroke-linejoin:round' }));
          }
        });
        // legend of the two line styles, shown with the first step of the path
        const legend = s('g', { class: 'rv', 'data-cond': cid, 'data-show-from': String(Math.min(...PATH_SHOW[cid])) });
        legend.appendChild(s('line', { x1: 14, y1: 22, x2: 60, y2: 22, stroke: 'var(--warn)', 'stroke-width': 3.2, 'stroke-dasharray': '10 9' }));
        legend.appendChild(text(70, 28, 'geri bildirim: öğrenilen', { style: 'font-size:17px;fill:var(--text-muted)' }));
        legend.appendChild(s('line', { x1: 14, y1: 50, x2: 60, y2: 50, stroke: 'var(--warn)', 'stroke-width': 3.2 }));
        legend.appendChild(text(70, 56, 'değişiklik: ileriye taşınan', { style: 'font-size:17px;fill:var(--text-muted)' }));
        pathLabels.push(legend);
      });
      h.nodes = STAGES.map((name, i) => { const n = node({ x: h.pos[i].x - nw / 2, y: h.pos[i].y - nh / 2, w: nw, h: nh, label: trx(name), cls: 'stage-node' }); svg.appendChild(n); api.cue(n, `stage-${name.toLowerCase()}`); return n; });
      svg.appendChild(text(cx, cy - 14, 'geri bildirim döngüleri', { class: 'n-kind', 'text-anchor': 'middle' }));
      svg.appendChild(text(cx, cy + 16, 'taşıma bandı değil', { class: 'n-kind', 'text-anchor': 'middle' }));
      svg.append(...pathLabels);
      // the incident card sits above a stage, or below the two stages at the bottom so it never covers a path label
      // and shifted away from the vertical middle, so it does not cover the loop arrows next to its stage
      h.cardAt = (p) => `translate(${Math.min(W - 122, Math.max(122, p.x + Math.sign(Math.round(p.x - cx)) * 50))}px, ${p.y > cy + 100 ? p.y + 78 : p.y - 78}px)`;
      h.card = s('g', { class: 'incident-card rv', style: 'transition: transform var(--t-move) var(--ease);' });
      h.card.appendChild(s('rect', { x: -120, y: -40, width: 240, height: 80, rx: 12, fill: 'var(--warn-fill)', stroke: 'var(--warn)', 'stroke-width': 3 }));
      h.card.appendChild(text(0, -12, 'Olay', { class: 'n-kind', 'text-anchor': 'middle', style: 'fill:var(--warn)' }));
      h.card.appendChild(text(0, 12, ['Bildirim başarısız oldu;', 'kullanıcı mesaj görmedi'], { class: 'n-sub', 'text-anchor': 'middle', style: 'font-size:17px;fill:var(--text)', lineHeight: 20 }));
      svg.appendChild(h.card);
      api.cue(h.card, 'incident-card');
      h.reworkTitle = el('div', { class: 'card-title' }, 'Yeniden çalışma');
      h.reworkList = el('ol', { style: 'font-size:21px;line-height:1.35;display:flex;flex-direction:column;gap:6px;padding-left:1.3em' });
      const reworkCard = el('div', { class: 'card', style: 'flex:0 0 auto' }, [h.reworkTitle, h.reworkList]);
      api.cue(reworkCard, 'rework');
      const cmpRows = DISCOVERY.map((d) => ({ attrs: { 'data-discovery': d.at }, cells: { at: trx(d.at), rework: trx(d.rework) } }));
      h.cmp = table({ caption: 'Aynı kusur, üç bulunma noktası', cls: 'data-table--compact', columns: [{ key: 'at', label: 'İlk fark edildiği yer' }, { key: 'rework', label: 'Yeniden çalışma' }], rows: cmpRows });
      const cmpCard = el('div', reveal({ class: 'rv rv--rise card', style: 'flex:1 1 auto;min-height:0' }), h.cmp);
      h.cmpCard = cmpCard;
      api.cue(cmpCard, 'compare');
      wrap.append(svg, el('div', { style: 'display:flex;flex-direction:column;gap:16px;min-width:0' }, [reworkCard, cmpCard]));
      stage.appendChild(wrap);
      h.svg = svg;
      return h;
    },
    render(h, view) {
      const st = view.state, c = view.conditionId;
      const at = (name) => STAGES.indexOf(name);
      let stageIdx = null, items = [], showCmp = false, current = null, focus = [];
      if (c === 'found-in-operation') {
        const seq = [null, at('Operation'), at('Revision'), at('Model'), at('Checks'), at('Release'), at('Release')];
        stageIdx = seq[st];
        const all = ['olayın ele alınması', 'kullanıcıyla iletişim', 'mesaj durumu', 'kontrol', 'yayın'];
        items = all.slice(0, [0, 0, 2, 3, 4, 5, 5][st]);
        showCmp = st >= 5; current = 'Operation';
        focus = [[], [5], [5, 6], [6, 0, 1], [1, 2, 3], [3, 4], []][st];
      } else if (c === 'found-at-check') {
        const seq = [null, at('Checks'), at('Model'), at('Release')];
        stageIdx = seq[st];
        items = ['mesaj durumu', 'kontrol'].slice(0, [0, 0, 2, 2][st]);
        showCmp = st >= 2; current = 'Integration check';
        focus = [[], [3], [3, 1, 2], [2, 4]][st];
      } else {
        const seq = [null, at('Need'), at('Model')];
        stageIdx = seq[st];
        items = ["R-04'e eklenen bir cümle", 'bir kabul örneği'].slice(0, [0, 2, 2][st]);
        showCmp = st >= 1; current = 'Requirements conversation';
        focus = [[], [0], [0, 1, 3]][st];
      }
      h.nodes.forEach((n, i) => n.classList.toggle('is-focus', focus.includes(i)));
      const restIdx = at('Operation');
      if (stageIdx == null) { h.card.classList.remove('is-shown'); h.card.style.transform = h.cardAt(h.pos[restIdx]); }
      else { h.card.style.transform = h.cardAt(h.pos[stageIdx]); h.card.classList.add('is-shown'); }
      h.reworkList.replaceChildren(...items.map((t) => el('li', {}, t)));
      if (!items.length) h.reworkList.appendChild(el('li', { class: 'muted', style: 'list-style:none;margin-left:-1.3em' }, 'henüz yok'));
      h.reworkTitle.textContent = items.length ? `Yeniden çalışma · ${items.length} tür` : 'Yeniden çalışma';
      h.cmpCard.classList.toggle('is-shown', showCmp);
      h.cmp.querySelectorAll('tbody tr').forEach((tr) => tr.classList.toggle('is-focus', tr.getAttribute('data-discovery') === current));
    },
    print: [
      { title: 'Döngü ve işletimde bulunan bir kusurun geri bildirim yolu', condition: 'found-in-operation', state: 5, note: `${pathRoute('found-in-operation')} Yeniden çalışma: ${trx(DISCOVERY[2].rework)}.` },
      { title: 'Aynı kusur entegrasyon kontrolünde bulunduğunda izlenen geri bildirim yolu', condition: 'found-at-check', state: 3, note: `${pathRoute('found-at-check')} Yeniden çalışma: ${trx(DISCOVERY[1].rework)}; kusuru bir kullanıcı bulduğunda ise ${inWords(DISCOVERY[2].rework.split(', ').length)} tür vardı.` },
      { title: 'Aynı kusur ihtiyaç konuşulurken bulunduğunda izlenen geri bildirim yolu', condition: 'found-in-conversation', state: 2, principle: true, note: `${pathRoute('found-in-conversation')} Yeniden çalışma: ${trx(DISCOVERY[0].rework)}. Yineleme anlayışı yeniden ele alır; artım kullanılabilir bir yetenek ekler.` },
    ],
  };

  // =====================================================================
  // SCENE 6 · evidence-not-confidence (Bridge, wide)
  // =====================================================================
  const EV = A['w01/evidence-not-confidence'];
  const evidenceNotConfidence = {
    id: 'evidence-not-confidence', role: 'bridge', layout: 'wide',
    heading: 'Bunun çalıştığına sizi ne inandırırdı?',
    lead: 'Rezervasyon hizmeti hakkında üç iddia. Her biri bir kontrolü hak eder ve her kontrol bir şeyi belirsiz bırakır.',
    principle: 'Bir kontrol, sınırları belli bir iddiayı destekler; kapsamı belirtilmeyen güveni değerlendirmek zordur.',
    principleShort: 'Bir test, neyi sınadıysa onu gösterir. Kapsamını söyleyin.',
    conditions: [
      { id: 'one-user', baseline: true, label: `Başlangıç: ${lower1(trx(EV.workloads[0].label))}`, short: 'Bir seferde bir kişi',
        states: [
          { prompt: { question: 'Bu iddialardan hangisini, neye dayanarak kabul ederdiniz?', options: EV.claims.map((c) => trx(c.claim)) }, caption: "İlk sütunda üç iddia var. Her birini destekleyen kontrolü ve kontrolün belirsiz bıraktığını yerleştirmek için İleri'ye basın." },
          { caption: `**${trx(EV.claims[0].claim)}.** Kontrol: ${lower1(trx(EV.claims[0].check))}. Belirsiz kalan: ${lower1(trx(EV.claims[0].uncertainty))}.` },
          { caption: `**${trx(EV.claims[1].claim)}.** Kontrol: ${trx(EV.claims[1].check)}. Belirsiz kalan: ${lower1(trx(EV.claims[1].uncertainty))}.` },
          { caption: `**${trx(EV.claims[2].claim)}.** Kontrol: ${lower1(trx(EV.claims[2].check))}. Belirsiz kalan: ${lower1(trx(EV.claims[2].uncertainty))}.` },
          { caption: 'Her kontrol, iddiasını kendi koşulları altında destekler. Koşulları iddianın yanına yazın; üçüncü sütun hiçbir zaman boş kalmaz.', principle: true },
        ] },
      { id: 'simultaneous-users', label: `Değişiklik: ${lower1(trx(EV.workloads[1].label))}`, short: 'Aynı anda iki kişi',
        states: [
          { caption: `Üç iddia ve kontrolleri aynı kalsın. İş yükünü değiştirin: **${trx(EV.counterexample.label)}**.` },
          { caption: `**${trx(EV.claims[1].claim)}** iddiası değişmedi, kontrolü de değişmedi. Yeni iş yükü bir varsayımı ortaya çıkarıyor: **${trx(EV.counterexample.exposes)}**. ${upper1(trx(EV.counterexample.kept))}.` },
          { caption: 'Üçüncü iddia koşullarını belirtmişti ve kontrolleri arasında depolama sınırında aynı anda gelen iki istek de var; bu yüzden yeni iş yükünü de kapsıyor. Bu dersin alışkanlığı: kanıtı ve sınırlarını birlikte belirtin.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const board = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:1fr 1.4fr 1.4fr;grid-template-rows:auto 1fr 1fr 1fr auto;gap:10px 20px;' });
      const head = (t, kind) => el('div', { class: 'card-title', style: `margin:0;padding:4px 10px;border-bottom:2px solid var(--${kind});color:var(--${kind === 'line-strong' ? 'text-muted' : kind})` }, t);
      board.append(head('İddia', 'line-strong'), head('Onu destekleyen kontrol', 'ok'), head('Kalan belirsizlik', 'warn'));
      h.rows = EV.claims.map((c, i) => {
        const claim = el('div', { class: 'card', style: 'display:flex;align-items:center;font-size:22px;font-weight:600;padding:10px 16px;' }, trx(c.claim));
        const check = el('div', reveal({ class: 'rv rv--rise card', 'data-show-from': String(i + 1), style: 'border-color:var(--ok);font-size:19px;line-height:1.3;padding:10px 16px' }), [el('span', { class: 'ok', style: 'font-weight:700;margin-right:8px' }, '✓'), trx(c.check)]);
        const unc = el('div', reveal({ class: 'rv rv--rise card', 'data-show-from': String(i + 1), style: 'border-color:var(--warn);font-size:19px;line-height:1.3;padding:10px 16px' }), [el('span', { style: 'color:var(--warn);font-weight:700;margin-right:8px' }, '?'), trx(c.uncertainty)]);
        api.cue(claim, `claim-${c.id}`); api.cue(check, `check-${c.id}`); api.cue(unc, `uncertainty-${c.id}`);
        board.append(claim, check, unc);
        return { claim, check, unc };
      });
      h.counter = el('div', reveal({ class: 'rv rv--rise callout', 'data-cond': 'simultaneous-users', 'data-show-from': '0', style: 'grid-column:1 / -1;font-size:19px;padding:6px 14px' }), [el('b', {}, 'Karşı örnek: '), trx(EV.counterexample.label), el('span', { class: 'muted' }, ` · ortaya çıkardığı varsayım: ${trx(EV.counterexample.exposes)}`)]);
      api.cue(h.counter, 'counterexample');
      h.exposed = el('span', reveal({ class: 'rv chip chip--bad', 'data-cond': 'simultaneous-users', 'data-show-from': '1', style: 'margin-left:10px;white-space:normal;font-size:17px' }), `ortaya çıkan varsayım: ${trx(EV.counterexample.exposes)}`);
      h.rows[1].unc.appendChild(h.exposed);
      h.covered = el('span', reveal({ class: 'rv chip chip--ok', 'data-cond': 'simultaneous-users', 'data-show-from': '2', style: 'margin-left:10px;white-space:normal;font-size:17px' }), 'yeni iş yükünü kapsıyor');
      h.rows[2].check.appendChild(h.covered);
      board.appendChild(h.counter);
      stage.appendChild(board);
      return h;
    },
    render(h, view) {
      const sim = view.conditionId === 'simultaneous-users';
      h.rows.forEach((r, i) => {
        if (sim) { r.check.classList.add('is-shown'); r.unc.classList.add('is-shown'); }
        const focus = sim ? (view.state === 1 && i === 1) || (view.state === 2 && i === 2) : view.state === i + 1;
        [r.claim, r.check, r.unc].forEach((n) => { n.style.boxShadow = focus ? '0 0 0 3px var(--warn)' : ''; });
      });
    },
    print: [
      { title: 'İddia, kontrol ve kalan belirsizlik; karşı örnekle birlikte', condition: 'simultaneous-users', state: 2, principle: true, note: `Karşı örnek: ${trx(EV.counterexample.label)}. Ortaya çıkardığı varsayım: ${trx(EV.counterexample.exposes)}. ${upper1(trx(EV.counterexample.kept))}.` },
    ],
  };

  // =====================================================================
  // SCENE 7 · responsibility-and-impact (Bridge)
  // =====================================================================
  const RI = A['w01/responsibility-and-impact'];
  const responsibilityAndImpact = {
    id: 'responsibility-and-impact', role: 'bridge',
    heading: 'Mühendislikteki bir kestirmenin bedelini kim öder?',
    lead: `Tek bir soruyu yanıtlamak için yazılmış bir destek günlüğü kaydı: ${ARI.name}'nin rezervasyonu neden başarısız oldu?`,
    principle: 'Mesleki sorumluluk, teknik seçimi yapmamış insanlara yüklenen sonuçları da kapsar.',
    principleShort: 'Sizin kestirmenizin bedelini başkası öder.',
    conditions: [
      { id: 'why-failed', baseline: true, label: `Başlangıç: ${lower1(trx(RI.support_questions[0].label))}`, short: 'Neden başarısız?',
        states: [
          { prompt: { question: 'Günlükte ekranın gönderdiği her şey var. Bundan kim yararlanır, riski kim üstlenir?', options: ['Destek: ayrıntı işlerini kolaylaştırır', 'Kullanıcılar: daha hızlı yardım alırlar', 'Çoğu gereksiz; riski kullanıcılar taşır'] }, caption: `${trx(RI.incident)}. İlk kaydın yedi alanından üçü soruyu yanıtlıyor, dördü ${ARI.name}'yi anlatıyor.` },
          { caption: `**${trx(RI.consequences[0].party)}.** Her şey günlüğe yazılırsa: ${trx(RI.consequences[0].verbose)}. En az bilgiyle: ${trx(RI.consequences[0].minimal)}.` },
          { caption: `**${trx(RI.consequences[1].party)}.** Her şey günlüğe yazılırsa: ${trx(RI.consequences[1].verbose)}. En az bilgiyle: ${trx(RI.consequences[1].minimal)}.` },
          { caption: `**${trx(RI.consequences[2].party)}.** Her şey günlüğe yazılırsa: ${trx(RI.consequences[2].verbose)}. En az bilgiyle: ${trx(RI.consequences[2].minimal)}.` },
          { caption: `**${trx(RI.consequences[3].party)}.** Her şey günlüğe yazılırsa: ${trx(RI.consequences[3].verbose)}. En az bilgiyle: ${trx(RI.consequences[3].minimal)}.` },
          { caption: `En az bilgi içeren kayıt: ${RI.minimal_record.map((f) => trx(f.field)).join(', ')}. Her alanın yazılı bir gerekçesi var. Destek, isteği tanımlayıcısıyla bulur; ${ARI.name}'nin rezervasyon amacı günlüğe hiç girmez.` },
          { caption: 'Günlükte bilgileri duran insanlar bu günlük tasarımını seçmedi, ama riskini onlar taşıyor. Seçim mühendislerindir; sonucun sorumluluğu da öyle.', principle: true },
        ] },
      { id: 'which-room', label: `Değişiklik: ${lower1(trx(RI.support_questions[1].label))}`, short: 'Tek oda mı?',
        states: [
          { prompt: { question: 'Destek sorusu değişiyor: hata tek bir odaya mı özgü? Kaydın şimdi hangi tek alana ihtiyacı var?', options: ['room_id', 'kullanıcı', 'amaç'] }, caption: 'En az bilgi içeren kayıttan başlayın. Yeni bir soru, bir alan daha eklemeyi haklı kılabilir.' },
          { caption: `**${RI.support_questions[1].added_field.field} = ${RI.support_questions[1].added_field.value}** gerekçesiyle birlikte eklenir: ${trx(RI.support_questions[1].added_field.reason)}. Bilinçli toplama: bir alan, bir yazılı gerekçe. Varsayılan olarak her şeyi toplamak hiçbir gerekçe istemez ve hiçbir soruyu daha iyi yanıtlamaz.` },
          { caption: 'Kayıt, gerekçesi olan tek bir alanla büyüdü. Diğer bütün kişisel ayrıntılar yine dışarıda kalıyor, çünkü hiçbir soru onları gerektirmiyor.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:600px minmax(0,1fr);gap:24px;' });
      const logLine = (f) => el('div', { class: 'log-line', style: 'display:grid;grid-template-columns:150px 1fr auto;gap:12px;align-items:center;padding:7px 12px;border-bottom:1px solid var(--line);font-size:20px' }, [
        el('code', { style: 'color:var(--accent-strong)' }, trx(f.field)), el('span', { class: 'mono', style: 'color:var(--text)' }, trx(f.value)),
        f.needed === undefined ? null : chip(f.needed ? 'gerekli' : 'gereksiz', f.needed ? 'ok' : 'bad', { style: 'font-size:16px' }),
      ]);
      const verbose = el('div', { class: 'card rv', 'data-cond': 'why-failed', 'data-show-from': '0', 'data-show-until': '4', style: 'grid-area:1 / 1;padding:12px 14px;align-self:start' }, [
        el('div', { class: 'card-title' }, trx(RI.verbose_record.label)), ...RI.verbose_record.fields.map((f) => logLine(f)),
      ]);
      api.cue(verbose, 'verbose-record');
      const reasonRow = (f, extra) => el('div', Object.assign({ style: 'display:grid;grid-template-columns:150px 1fr;gap:12px;padding:7px 12px;border-bottom:1px solid var(--line);font-size:20px' }, extra || {}), [el('code', { style: 'color:var(--accent-strong)' }, trx(f.field)), el('span', {}, [el('span', { class: 'mono' }, trx(f.value)), el('span', { class: 'muted', style: 'display:block;font-size:17px' }, `neden: ${trx(f.reason)}`)])]);
      const add = RI.support_questions[1].added_field;
      const addedRow = reasonRow(add, reveal({ class: 'rv rv--rise', 'data-cond': 'which-room', 'data-show-from': '1', style: 'display:grid;grid-template-columns:150px 1fr;gap:12px;padding:7px 12px;border-bottom:1px solid var(--line);font-size:20px;background:var(--warn-fill);border-left:4px solid var(--warn)' }));
      const minimal = el('div', { class: 'card rv rv--rise', 'data-show-from': '5', style: 'grid-area:1 / 1;padding:12px 14px;align-self:start' }, [el('div', { class: 'card-title' }, 'En az bilgili tanılama kaydı · gerekçeleriyle'), ...RI.minimal_record.map((f) => reasonRow(f)), addedRow]);
      h.minimal = minimal;
      api.cue(minimal, 'minimal-record');
      const left = el('div', { style: 'display:grid;min-height:0' }, [verbose, minimal]);
      // consequence map (SVG): decision at the top, a spine down the left, parties beside their consequences
      const W = 640, H = 680;
      const svg = window.VC.svg(W, H, { label: 'Günlük tutma kararının sonuç haritası', uid: (x) => api.uid(x) });
      const dec = node({ x: 60, y: 16, w: 320, h: 80, label: ['Karar: ekranın gönderdiği', 'her şeyi günlüğe yaz'], kindLabel: 'mühendislik kestirmesi' });
      const ys = [150, 280, 410, 540];
      svg.appendChild(s('line', { x1: 80, y1: 96, x2: 80, y2: ys[3] + 38, stroke: 'var(--bad)', 'stroke-width': 3, class: 'rv', 'data-show-from': '1' }));
      svg.appendChild(dec);
      h.parties = RI.consequences.map((c, i) => {
        const g = s('g', { class: 'rv rv--rise', 'data-show-from': String(i + 1), 'data-focus-at': String(i + 1) });
        const n = node({ x: 60, y: ys[i], w: 200, h: 76, label: trx(c.party) });
        g.appendChild(s('line', { x1: 260, y1: ys[i] + 38, x2: 284, y2: ys[i] + 38, stroke: 'var(--bad)', 'stroke-width': 3 }));
        g.appendChild(n);
        g.appendChild(s('rect', { x: 284, y: ys[i] + 4, width: 344, height: 68, rx: 10, fill: 'var(--bad-fill)', stroke: 'var(--bad)', 'stroke-width': 1.5 }));
        const lines = wrapText(trx(c.verbose), 36);
        g.appendChild(text(298, ys[i] + 30, lines[0], { class: 'n-sub', style: 'fill:var(--text);font-size:17px' }));
        if (lines[1]) g.appendChild(text(298, ys[i] + 52, lines[1], { class: 'n-sub', style: 'fill:var(--text);font-size:17px' }));
        svg.appendChild(g);
        api.cue(g, `consequence-${c.id}`);
        return g;
      });
      svg.appendChild(text(60, 646, 'Kırmızı: her şeyi günlüğe yazmanın yükü; en az bilgili kayıt hepsini kaldırır.', { class: 'n-sub', style: 'font-size:16px' }));
      api.cue(svg, 'consequence-map');
      wrap.append(left, svg);
      stage.appendChild(wrap);
      return h;
    },
    render(h, view) {
      if (view.conditionId === 'which-room') { h.minimal.classList.add('is-shown'); h.parties.forEach((g) => g.classList.add('is-shown')); }
    },
    print: [
      { title: 'Günlük kaydının ilk hâli ve yüklediği sonuçlar', condition: 'why-failed', state: 4, note: 'Gereksiz olarak işaretlenen alanlar hatayı değil, kişiyi anlatır. Her kırmızı kutu, günlük tasarımını seçmemiş insanlar için bir sonuçtur.' },
      { title: 'En az bilgi içeren tanılama kaydı ve her alanın gerekçesi', condition: 'which-room', state: 1, principle: true, note: 'Değişen destek sorusu, gerekçesiyle birlikte tam olarak bir alan daha eklemeyi haklı kıldı: room_id. Saat aralığı, kişi ve amaç günlüğün dışında kalır.' },
    ],
  };

  // =====================================================================
  // SCENE 8 · course-evidence-map (Bridge, wide)
  // =====================================================================
  const CM = A['w01/course-evidence-map'];
  const courseEvidenceMap = {
    id: 'course-evidence-map', role: 'bridge', layout: 'wide',
    heading: 'Tek bir konu alanı, pek çok açıklama biçimi',
    lead: 'Aynı rezervasyon hizmeti, sekiz soru ve her birini yanıtlayan gösterim. Bu, dersin haritasıdır.',
    principle: 'Bütün ders için tek bir diyagram biçimi değil, soruya uygun bir gösterim seçin.',
    principleShort: 'Sorunuzu yanıtlayan diyagramı seçin.',
    conditions: [
      { id: 'who-depends', baseline: true, label: `Başlangıç: ${lower1(trx(CM.questions[0].label))}`, short: 'Kim bağımlı?',
        states: [
          { prompt: { question: 'Tek bir akış şeması bu soruların hepsini eşit ölçüde iyi yanıtlayabilir mi?', options: ['Evet: tek bir diyagram her soruya uyar', 'Hayır: her sorunun kendine en uygun gösterimi vardır', 'Hepsini yalnızca tablolar yanıtlayabilir'] }, caption: "Tek bir rezervasyon hizmeti hakkında sekiz soru. Soruları ikişer ikişer, onları yanıtlayan gösterimlerle birlikte görmek için İleri'ye basın." },
          { caption: `**${CM.rows[0].week}. hafta:** ${trx(CM.rows[0].question)} ${upper1(trx(CM.rows[0].representation))}. **${CM.rows[1].week}. hafta:** ${trx(CM.rows[1].question)} ${upper1(trx(CM.rows[1].representation))}.` },
          { caption: `**${CM.rows[2].week}. hafta:** ${trx(CM.rows[2].question)} ${upper1(trx(CM.rows[2].representation))}. **${CM.rows[3].week}. hafta:** ${trx(CM.rows[3].question)} ${upper1(trx(CM.rows[3].representation))}.` },
          { caption: `**${CM.rows[4].week}. hafta:** ${trx(CM.rows[4].question)} ${upper1(trx(CM.rows[4].representation))}. **${CM.rows[5].week}. hafta:** ${trx(CM.rows[5].question)} ${upper1(trx(CM.rows[5].representation))}.` },
          { caption: `**${CM.rows[6].week}. hafta:** ${trx(CM.rows[6].question)} ${upper1(trx(CM.rows[6].representation))}. **${CM.rows[7].week}. hafta:** ${trx(CM.rows[7].question)} ${upper1(trx(CM.rows[7].representation))}.` },
          { caption: '**Rezervasyon kararına kim bağımlı?** diye sorun; bağımlılık grafiği öne çıkar: bileşenler ve aralarındaki bağlantılar. Bir sıralama diyagramı aynı rezervasyonu gösterirdi, ama başka bir soruyu yanıtlar.' },
          { caption: 'Rezervasyon davranışı on dört ders boyunca aynı kalır; gösterim soruyla birlikte değişir.', principle: true },
        ] },
      { id: 'what-first', label: `Değişiklik: ${lower1(trx(CM.questions[1].label))}`, short: 'Önce ne oldu?',
        states: [
          { caption: `Aynı rezervasyon, farklı soru: **${ARI.name} rezervasyon yaptığında önce ne oldu?** Bunu hangi gösterim yanıtlar?` },
          { caption: 'Sıralama diyagramı öne çıkar: istek, karar, depoya yazma ve yanıt, zaman sırasıyla. Bağımlılık grafiğinde aynı kutular vardır ama sıra yoktur; bu soruyu yanıtlayamaz.' },
          { caption: 'İki soru, iki gösterim, değişmeyen tek bir hizmet.', principle: true },
        ] },
      { id: 'assistant-drafted', label: `Değişiklik: ${lower1(trx(CM.questions[2].label))}`, short: 'Asistan taslağı',
        states: [
          { caption: 'Soruyu değil, aktörü değiştirin. Aynı rezervasyon değişikliğinin taslağını bir iş arkadaşı yerine otomatik bir asistan hazırlıyor. Hangi gösterimlere ve kontrollere artık gerek yok?' },
          { caption: '**Hiçbiri gereksiz değil.** Gereksinim kartı, durum diyagramı, bağımlılık grafiği, sıralama diyagramı, test tablosu, yayın yolu ve olay zaman çizelgesi hâlâ geçerli; çünkü taslağı kimin yazdığını değil, sistemi ve davranışını betimliyorlar. 13. hafta bunu bütünüyle ele alır.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const grid = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:1fr 1fr;gap:12px 16px;' });
      h.tiles = CM.rows.map((r, i) => {
        const thumb = miniDiagram(r.id, api);
        const chipText = trx(r.representation.split(':')[0].split(' with')[0]);   // the short name is cut from the English text, then translated
        const tile = el('div', { class: 'card rv rv--rise fx', 'data-show-from': String(Math.floor(i / 2) + 1), style: 'padding:8px 14px;display:grid;grid-template-rows:auto 1fr auto;gap:4px;min-height:0' }, [
          el('div', { style: 'display:flex;justify-content:space-between;align-items:center' }, [el('span', { class: 'example-tag' }, `${r.week}. hafta`), chip(chipText, r.id === 'assistant' ? 'violet' : 'accent', { style: 'font-size:15px' })]),
          thumb,
          el('p', { style: 'font-size:17px;line-height:1.3;color:var(--text)' }, trx(r.question)),
        ]);
        api.cue(tile, `tile-${r.id}`);
        grid.appendChild(tile);
        return tile;
      });
      stage.appendChild(grid);
      return h;
    },
    render(h, view) {
      const c = view.conditionId, st = view.state;
      const hl = CM.questions.find((q) => q.id === c).highlight;
      const showAll = c !== 'who-depends';
      h.tiles.forEach((t, i) => {
        if (showAll) t.classList.add('is-shown');
        const active = (c === 'who-depends' && st >= 5) || (c !== 'who-depends' && st >= 1);
        const isHl = active && CM.rows[i].id === hl;
        t.classList.toggle('is-focus', isHl);
        t.style.borderColor = isHl ? 'var(--warn)' : '';
        t.style.opacity = active && !isHl && c !== 'assistant-drafted' ? '0.45' : '';
        if (c === 'assistant-drafted' && st >= 1) { t.style.borderColor = CM.rows[i].id === 'assistant' ? 'var(--violet)' : 'var(--ok)'; }
      });
    },
    print: [
      { title: 'Dersin haritası: sorudan gösterime', condition: 'who-depends', state: 4, note: CM.rows.map((r) => `${r.week}. hafta: ${trx(r.question)} → ${trx(r.representation)}.`).join(' ') },
      { title: 'Aktör değişir; gösterimler ve kontroller kalır', condition: 'assistant-drafted', state: 1, principle: true, note: 'Taslağını otomatik bir asistanın hazırladığı bir değişiklik için de gereksinim kartı, durum diyagramı, bağımlılık grafiği, sıralama diyagramı, test tablosu, yayın yolu ve olay zaman çizelgesi gerekir. 13. hafta bunu bütünüyle ele alır.' },
    ],
  };
  /** Small illustrative thumbnails for the course map (decorative; the question text carries the meaning). */
  function miniDiagram(kind, api) {
    const svg = window.VC.svg(300, 120, { label: `Küçük resim: ${trx(CM.rows.find((r) => r.id === kind).representation)}`, uid: (x) => api.uid(`mini-${kind}-${x}`) });
    svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('role');
    svg.style.cssText = 'width:100%;height:100%;min-height:0;';
    const box = (x, y, w, hh, extra) => s('rect', Object.assign({ x, y, width: w, height: hh, rx: 6, fill: 'var(--surface-2)', stroke: 'var(--line-strong)', 'stroke-width': 2 }, extra || {}));
    const ln = (x1, y1, x2, y2, extra) => s('line', Object.assign({ x1, y1, x2, y2, stroke: 'var(--line-strong)', 'stroke-width': 2 }, extra || {}));
    const dot = (x, y, r, fill) => s('circle', { cx: x, cy: y, r, fill: fill || 'var(--accent)' });
    switch (kind) {
      case 'requirement':
        svg.append(box(40, 14, 220, 92), ln(60, 40, 200, 40, { 'stroke-width': 4, stroke: 'var(--accent)' }), ln(60, 60, 240, 60), ln(60, 78, 220, 78), s('path', { d: 'M212 88 l10 10 l18 -22', fill: 'none', stroke: 'var(--ok)', 'stroke-width': 4 }));
        break;
      case 'state':
        [[60, 60], [150, 30], [240, 60], [150, 95]].forEach(([x, y]) => svg.appendChild(dot(x, y, 16, 'var(--surface-3)')));
        [[60, 60], [150, 30], [240, 60], [150, 95]].forEach(([x, y]) => svg.appendChild(s('circle', { cx: x, cy: y, r: 16, fill: 'none', stroke: 'var(--accent)', 'stroke-width': 2.5 })));
        svg.append(ln(76, 52, 134, 36, { stroke: 'var(--accent)' }), ln(166, 36, 224, 52, { stroke: 'var(--accent)' }), ln(224, 70, 166, 90, { stroke: 'var(--accent)' }), ln(134, 90, 76, 70, { stroke: 'var(--accent)' }));
        break;
      case 'dependency':
        svg.append(box(20, 15, 80, 34), box(200, 15, 80, 34), box(110, 76, 80, 34), ln(100, 32, 200, 32, { stroke: 'var(--accent)', 'stroke-width': 2.5 }), ln(60, 49, 140, 76, { stroke: 'var(--accent)', 'stroke-width': 2.5 }), ln(240, 49, 160, 76, { stroke: 'var(--accent)', 'stroke-width': 2.5 }));
        break;
      case 'sequence':
        [50, 150, 250].forEach((x) => { svg.append(box(x - 30, 8, 60, 22), ln(x, 30, x, 112, { 'stroke-dasharray': '4 4' })); });
        svg.append(ln(50, 50, 150, 50, { stroke: 'var(--accent)', 'stroke-width': 2.5 }), ln(150, 70, 250, 70, { stroke: 'var(--accent)', 'stroke-width': 2.5 }), ln(250, 90, 50, 90, { stroke: 'var(--ok)', 'stroke-width': 2.5, 'stroke-dasharray': '6 4' }));
        break;
      case 'tests':
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) svg.appendChild(box(30 + c * 62, 14 + r * 32, 56, 26, { fill: c === 3 ? (r === 1 ? 'var(--bad-fill)' : 'var(--ok-fill)') : 'var(--surface-2)', stroke: c === 3 ? (r === 1 ? 'var(--bad)' : 'var(--ok)') : 'var(--line-strong)' }));
        break;
      case 'release':
        [30, 120, 210].forEach((x, i) => svg.appendChild(s('path', { d: `M${x} 30 h60 l18 30 l-18 30 h-60 l18 -30 z`, fill: i === 1 ? 'var(--warn-fill)' : 'var(--surface-2)', stroke: i === 1 ? 'var(--warn)' : 'var(--line-strong)', 'stroke-width': 2 })));
        break;
      case 'timeline':
        svg.append(ln(20, 60, 280, 60, { 'stroke-width': 3 }), dot(60, 60, 8), dot(120, 60, 8), dot(175, 60, 10, 'var(--bad)'), dot(240, 60, 8, 'var(--ok)'), ln(175, 60, 175, 22, { stroke: 'var(--bad)' }), box(150, 6, 60, 16, { fill: 'var(--bad-fill)', stroke: 'var(--bad)' }));
        break;
      default: // assistant: a draft document beside the same checks
        svg.append(box(20, 12, 100, 96), ln(36, 36, 104, 36), ln(36, 54, 104, 54), ln(36, 72, 90, 72), s('text', { x: 40, y: 100, class: 'n-kind', style: 'font-size:13px;fill:var(--violet)' }, 'taslak'),
          box(150, 14, 130, 24, { fill: 'var(--ok-fill)', stroke: 'var(--ok)' }), box(150, 48, 130, 24, { fill: 'var(--ok-fill)', stroke: 'var(--ok)' }), box(150, 82, 130, 24, { fill: 'var(--ok-fill)', stroke: 'var(--ok)' }),
          ln(120, 60, 150, 60, { stroke: 'var(--violet)', 'stroke-width': 2.5 }));
    }
    return svg;
  }

  // =====================================================================
  // PAGE · principles and checks
  // =====================================================================
  const CHECKS = [
    { q: 'İkisi de başarılı görünen, çakışan iki onayın nesi yanlıştır?', a: 'Her ekran ve her istek başarılı görünse bile, bir odanın aynı saatte tek kişiye ayrılması kuralını ihlal ederler.' },
    { q: 'Paydaş haritasına destek personeli neden eklenir?', a: 'Tanılama ihtiyaçları; gözlemlenebilirlik, belgeleme, gizlilik ve kurtarma kararlarını etkiler.' },
    { q: 'Tek bir rezervasyon örneğinden geçmek, eş zamanlı istekler için doğruluğu kanıtlar mı?', a: 'Hayır. Kanıt, bu etkileşim koşulunu kapsamaz.' },
    { q: '“Zaman aşımından sonra ne olur?” sorusunu hangi gösterim yanıtlar?', a: 'Sorunun olası durumlarla mı yoksa belirli bir etkileşimle mi ilgili olduğuna göre, bir durum modeli ya da bir sıralama veya zaman çizelgesi görünümü.' },
  ];
  const SCENES = [twoConfirmations, systemBoundary, stakeholderLenses, qualityTradeoffs, feedbackLifecycle, evidenceNotConfidence, responsibilityAndImpact, courseEvidenceMap];
  const principles = {
    kind: 'page', id: 'principles', role: 'page',
    heading: 'Sekiz ilke, dört kontrol',
    lead: 'Her sahne için bir ilke, ardından dört soru: her birini açmadan önce cevabınıza karar verin.',
    printRole: 'İlkeler ve kontroller',
    build(body, api) {
      const cards = el('div', { class: 'principle-grid' }, SCENES.map((sc, i) => api.cue(el('a', { class: 'principle-card', href: `#/${sc.id}`, style: 'text-decoration:none;color:inherit' }, [
        el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`), el('span', { class: 'pc-text' }, sc.principle), el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `card-${i + 1}`)));
      const qa = el('ol', { class: 'qa-list', style: 'margin-top:12px' }, CHECKS.map((c, i) => {
        const ans = el('p', { class: 'qa-a', id: `qa-a-${i + 1}`, hidden: '' }, c.a);
        const btn = api.cue(el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': `qa-a-${i + 1}` }, [el('span', {}, `${i + 1}. ${c.q}`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+')]), `question-${i + 1}`);
        btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', open ? 'false' : 'true'); if (open) ans.setAttribute('hidden', ''); else ans.removeAttribute('hidden'); });
        return el('li', { class: 'qa-item' }, [btn, ans]);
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
    ['Yazılım mühendisliği (software engineering)', 'İnsanların güvendiği yazılımları bütün ömürleri boyunca üretmek ve değiştirmek: ne yapmaları gerektiğinde anlaşmak, onları geliştirmek, kontrol etmek, çalıştırmak ve gözden geçirmek; başkaları için doğan sonuçları da hesaba katarak. Konusu değişim, koordinasyon ve kalitedir.'],
    ['Paydaş (stakeholder)', 'Hizmetten etkilenen kişi ya da grup: rezervasyon yapan kişi, oda personeli, destek personeli, gelecekteki bir bakımcı.'],
    ['Erişilebilirlik (accessibility)', 'Hizmeti nasıl kullanırsanız kullanın görevi tamamlayabilmeniz: fareyle, yalnızca klavyeyle ya da ekran okuyucuyla. Hizmetin çalışıp çalışmadığının bir parçasıdır.'],
    ['Gereksinim (requirement)', 'Hizmetin ne yapması ya da neyi hep doğru tutması gerektiğini söyleyen ve bir kontrolle sınanabilecek biçimde yazılmış ifade. R-01 bunlardan biridir.'],
    ['Kısıt (constraint)', 'Kabul edilebilir her tasarımın sağlaması gereken koşul; örneğin çakışan isteklerde doğruluk.'],
    ['Kalite özelliği (quality attribute)', 'Hizmetin nasıl davrandığına ilişkin bir özellik: yanıt süresi, kurtarılabilirlik, gizlilik, değişiklik eforu. ISO/IEC 25010:2023 bunları dokuz ürün kalitesi karakteristiğinde toplar.'],
    ['Kanıt (evidence)', 'Bir kontrolün gösterdiği şey ve hangi koşullarda yapıldığı. Kapsamı da kanıtın parçasıdır.'],
    ['Yaşam döngüsü (lifecycle)', 'Bir hizmetin tekrar tekrar geçtiği döngü: ihtiyaç, model, geliştirme, kontroller, yayın, işletim ve revizyon.'],
    ['Ödünleşim (trade-off)', 'Belirtilen kısıtlar altında alternatifler arasında yapılan seçim; her seçenek, diğerinin koruduğu bir şeye mal olur.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society, Guide to the Software Engineering Body of Knowledge (SWEBOK V4.0a)', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI, Computer Science Curricula 2023, final report', 'https://csed.acm.org/final-report/'],
    ['S24', 'Software Engineering at Google, chapter 1: What is software engineering?', 'https://abseil.io/resources/swe-book/html/ch01.html'],
    ['S25', 'W3C, Web Content Accessibility Guidelines 2.2', 'https://www.w3.org/TR/WCAG22/'],
    ['S46', 'ISO/IEC 25010:2023, SQuaRE product quality model', 'https://www.iso.org/standard/78176.html'],
  ];
  const IN_PRACTICE = 'Ekipler gereksinimleri ve olay kayıtlarını GitHub Issues ya da Jira gibi araçlarda tutar; erişilebilirliği axe ya da Lighthouse ile ve yalnızca klavyeyle dener; bağlam haritalarını Mermaid ya da draw.io ile çizer.';
  // tools are named as dated examples (plan 00_START_HERE.txt); the year is the research date of the fixtures
  const PRACTICE_YEAR = (String(F.metadata && F.metadata.date).match(/\b(\d{4})\b/) || [])[1];
  if (!PRACTICE_YEAR) throw new Error('fixtures metadata.date carries no year for the dated In practice examples');
  const IN_PRACTICE_TITLE = `Uygulamada · ${PRACTICE_YEAR} yılından örnekler`;
  const HANDOFF_SENTENCE = A['w02/ambiguous-request'].sentence; // "Make room booking fair and easy."
  const CARRIED = [
    'Bağlam haritası: sınırının içinde rezervasyon hizmeti, dışında dört bağımlılık.',
    'Çakışma olmaması kaygısı: her oda ve saat için tek onaylanmış rezervasyon (R-01); kural, rezervasyonların saklandığı yerde korunur.',
    'Açık varsayımlar: bir oda kapanışını kim kaydedebilir; mesaj gecikirken kullanıcı ne görür; iki istek aynı anda geldiğinde ortak karar nasıl davranır.',
  ];
  const sources = {
    kind: 'page', id: 'sources', role: 'page',
    heading: 'Sonraki haftaya taşınanlar ve okuma kaynakları',
    lead: 'Gelecek hafta tek bir cümleyle başlıyor ve onu kontrol edebileceğiniz gereksinimlere dönüştürüyor.',
    printRole: 'Devir, terimler, kaynaklar',
    build(body, api) {
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:18px;min-height:0' }, [
        api.cue(el('div', { class: 'handoff' }, [el('span', { class: 'muted', style: 'font-size:20px;display:block;margin-bottom:8px;font-family:var(--font-text);font-weight:500' }, '2. hafta bu istekle başlıyor:'), el('span', { class: 'quote' }, `“${trx(HANDOFF_SENTENCE)}”`)]), 'handoff'),
        el('div', { class: 'card' }, [el('div', { class: 'card-title' }, '2. haftaya taşınanlar'), el('ul', { style: 'font-size:21px;line-height:1.4;display:flex;flex-direction:column;gap:8px' }, CARRIED.map((t) => el('li', {}, t)))]),
        el('div', { class: 'card' }, [el('div', { class: 'card-title' }, IN_PRACTICE_TITLE), el('p', { style: 'font-size:20px;line-height:1.4' }, IN_PRACTICE)]),
      ]);
      // nine terms: two balanced columns, each term kept whole
      const middle = el('div', { class: 'card', style: 'min-height:0' }, [el('div', { class: 'card-title' }, 'Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:24px;font-size:16.5px;line-height:1.3' }, TERMS.map(([t, d]) => el('div', { style: 'break-inside:avoid' }, [el('dt', {}, t), el('dd', {}, d)])))]);
      const right = el('div', { class: 'card', style: 'min-height:0' }, [el('div', { class: 'card-title' }, 'Bu dersin kaynakları'), el('ul', { class: 'source-list' }, SOURCES.map(([k, t, u]) => el('li', {}, [el('span', { class: 'key' }, k), el('span', {}, [t, ' ', el('a', { class: 'url', href: u }, u)])])))]);
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:640px minmax(0,1fr) 470px;gap:28px;height:100%;min-height:0' }, [left, middle, right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('div', { class: 'handoff' }, [el('span', { class: 'muted', style: 'display:block;font-size:14px' }, '2. hafta bu istekle başlıyor:'), el('span', { class: 'quote' }, `“${trx(HANDOFF_SENTENCE)}”`)]),
          el('h3', {}, '2. haftaya taşınanlar'),
          el('ul', {}, CARRIED.map((t) => el('li', {}, t))),
          el('h3', {}, IN_PRACTICE_TITLE),
          el('p', {}, IN_PRACTICE),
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
    week: 1, file: FILE,
    shortTitle: 'Hafta 01',
    wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'İnsanların güvenebileceği yazılımlar geliştirmek',
    question: 'Çalışan kodu mühendislik ürünü bir sistem yapan nedir?',
    coverLead: '1. ders için öğrenci notları. Her sahne bir senaryo gösterir, tahmin etmenizi ister, mekanizmayı ortaya koyar, bir koşulu değiştirir, sonuçları karşılaştırır ve ilkeyi adlandırır. Sonraki sayfalarda her sahnenin seçilmiş durumları açıklamalarıyla birlikte yer alır.',
    coverNote: 'Campus Rooms kurgusal bir oda rezervasyon hizmetidir; bir kaynak belirtilmedikçe her ad, sayı ve olay bir öğretim örneğidir. Örnek varsayım olarak işaretlenen kurallar ve değerler o örneğe aittir: açıklayıcıdır; ölçüm ya da gerçek bir politika değildir.',
    pages: [
      opening,
      outcomes,
      { kind: 'scene', scene: twoConfirmations },
      { kind: 'scene', scene: systemBoundary },
      { kind: 'scene', scene: stakeholderLenses },
      { kind: 'scene', scene: qualityTradeoffs },
      { kind: 'scene', scene: feedbackLifecycle },
      { kind: 'scene', scene: evidenceNotConfidence },
      { kind: 'scene', scene: responsibilityAndImpact },
      { kind: 'scene', scene: courseEvidenceMap },
      principles,
      sources,
    ],
  });
})();
