/* =====================================================================
   Week 02 · From ambiguous requests to verifiable requirements
   Central question: How would we know that a requirement has been satisfied?

   Every name, number, state and rule below is read from the fixtures
   (plan/assets/demo-fixtures.json → assets/fixtures/demo-fixtures.js).
   Scene identifiers come from plan/plan_manifest.json and never change.
   The shell (shared/lecture-controls.js) owns navigation, the control
   contract, modes and print; this file defines content and scenes.

   Turkish edition (week-02.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads demo-fixtures.tr.js and
   assets/fixtures/tr/week-02.js; comparisons, lookups, cue names and ids keep
   the English fixture values. Terms: notes/week-02.tr-terminology.md.
   ===================================================================== */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  const A = F.anchors;
  const { el, s, text, node, person, boundary, arrow, badge, markX, browser, field, status, chip, table, legend, histogram } = window.VC;
  const CASE = F.case;
  const ARI = CASE.users[0];   // U-01 Ari
  const BO = CASE.users[1];    // U-02 Bo
  const ROOM = CASE.rooms[0];  // C101
  const DUR = CASE.duration_minutes;   // 30..120 inclusive
  const FILE = 'week-02.tr.html';
  const AR = A['w02/ambiguous-request'];
  const SENTENCE = trx(AR.sentence);   // six words in Turkish too: the text counts them

  // ------------------------------------------------------------------ helpers shared by the scenes
  const reveal = (attrs) => Object.assign({ class: 'rv rv--rise' }, attrs);
  const lower1 = (str) => str.charAt(0).toLocaleLowerCase('tr') + str.slice(1);
  const upper1 = (str) => str.charAt(0).toLocaleUpperCase('tr') + str.slice(1);
  const NUMBER_WORDS = ['sıfır', 'bir', 'iki', 'üç', 'dört', 'beş', 'altı', 'yedi', 'sekiz', 'dokuz', 'on', 'on bir', 'on iki'];
  const inWords = (n) => NUMBER_WORDS[n] || String(n);
  const listAnd = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ve ${items[items.length - 1]}`);
  /** A rule of the fictional case, labeled where the lecture first states it. */
  const ruleIntro = (id, noun) => `[[${id} ${noun || 'kuralı'}|örnek varsayım]]`;
  /** Who made a request: a name stays, the role is translated. */
  const who = (w) => (w === ARI.name || w === BO.name ? w : trx(w));
  /** Short verdict words for tables and lists; the fixture value stays the logic. */
  const VERDICT_TR = { accepted: 'kabul', rejected: 'ret' };
  const short = (v) => VERDICT_TR[v] || trx(v);
  /** Display name of a scene role; the role value itself is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  function kbd(k) { return el('kbd', { class: 'kbd' }, k); }
  function wrapText(str, width) {
    const words = str.split(' '); const lines = [''];
    words.forEach((w) => { if ((lines[lines.length - 1] + ' ' + w).trim().length > width) lines.push(w); else lines[lines.length - 1] = (lines[lines.length - 1] + ' ' + w).trim(); });
    return lines;
  }
  /** Python-like snippet with light keyword coloring (the code is read from the fixtures, never typed here). */
  function codeBlock(src, attrs) {
    const pre = el('pre', Object.assign({ class: 'code', style: 'margin:0' }, attrs || {}));
    src.replace(/\n$/, '').split('\n').forEach((line, i) => {
      if (i) pre.appendChild(document.createTextNode('\n'));
      line.split(/(\bdef\b|\breturn\b|"""[^"]*"""|\b\d+\b)/).forEach((part) => {
        if (!part) return;
        if (part === 'def' || part === 'return') pre.appendChild(el('span', { class: 'kw' }, part));
        else if (part.startsWith('"""')) pre.appendChild(el('span', { class: 'cm' }, part));
        else if (/^\d+$/.test(part)) pre.appendChild(el('span', { class: 'num' }, part));
        else pre.appendChild(document.createTextNode(part));
      });
    });
    return pre;
  }
  const okMark = (ok) => el('span', { class: ok ? 'ok' : 'bad' }, ok ? '✓ ' : '✕ ');
  const verdict = (ok, yes, no) => el('span', { class: ok ? 'ok' : 'bad' }, `${ok ? '✓' : '✕'} ${ok ? (yes || 'kabul edildi') : (no || 'reddedildi')}`);

  // =====================================================================
  // PAGE · opening situation
  // =====================================================================
  const REGISTER_PREVIEW = ['R-01 çakışan onay yok', 'R-02 süre 30–120 dakika', 'R-03 kim iptal edebilir', 'R-04 bildirim ayrı bir iştir', 'R-05 klavyeyle tamamlama', 'Q-01 arama yanıt süresi'];
  const THREAD = 'Otomatik bir asistanın taslağı da ancak kesin bir gereksinim varsa değerlendirilebilir: 3. sahne aynı isteği bir asistana iki kez verir; bir kez muğlak hâliyle, bir kez de R-02 olarak. Sonra iki taslağı da tek bir örnekle kontrol eder.';
  const WHERE_IT_APPLIES = 'Sözle aldığınız her istek bu biçimdedir: bir dilek, birkaç eksik karar ve bir iki varsayım. Göstereceğiniz özen, sonuçla yaşayacak insanların sayısıyla birlikte artar.';
  const opening = {
    kind: 'page', id: 'opening', role: 'page',
    heading: 'Tek bir cümle geldi. Ondan ne geliştirirdiniz?',
    lead: '1. hafta, odaları yöneten kişilerden gelen bir istekle bitti. Kod yazmadan önce bu cümlenin ne istediğine karar verin.',
    printRole: 'Açılış senaryosu',
    build(body, api) {
      body.setAttribute('data-state', '0');
      const request = el('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:12px;align-self:start' }, [
        el('div', { class: 'card-title' }, 'Oda personelinden istek · 1. haftanın sonu'),
        el('p', { class: 'handoff', style: 'font-size:38px;padding:20px 24px' }, el('span', { class: 'quote' }, `“${SENTENCE}”`)),
        el('p', { class: 'muted', style: 'font-size:20px;line-height:1.35' }, 'Örnek yok, sayı yok, ad yok. Koca bir hizmetin üzerine kurulacağı altı sözcük.'),
      ]);
      api.cue(request, 'request');
      const readBtn = api.cue(el('button', { type: 'button', class: 'ctl-btn ctl-btn--step', style: 'align-self:flex-start;height:56px;font-size:22px;padding:0 20px' }, 'Geliştirici gözüyle oku'), 'read');
      const reading = el('div', reveal({ class: 'card rv rv--rise', style: 'align-self:stretch' }), [
        el('div', { class: 'card-title' }, 'Kendinden emin bir ilk okuma'),
        el('ul', { style: 'font-size:21px;line-height:1.4;display:flex;flex-direction:column;gap:6px;color:var(--text)' }, [
          el('li', {}, [el('b', {}, 'adil'), ' → odayı ilk isteyen alır']),
          el('li', {}, [el('b', {}, 'kolay'), ' → rezervasyon ekranında daha az tıklama']),
        ]),
        el('p', { class: 'rail-note', style: 'margin-top:8px' }, 'Burada henüz yanlış bir şey yok; verilmiş bir karar da yok.'),
      ]);
      api.cue(reading, 'reading');
      const q = el('div', reveal({ class: 'rail-card rail-prompt rv rv--rise', style: 'align-self:start' }), [
        el('div', { class: 'rail-eyebrow' }, 'Bu haftanın sorusu'),
        el('p', { class: 'prompt-q' }, 'Bir gereksinimin karşılandığını nasıl anlarız?'),
        el('ul', { class: 'prompt-options' }, ['İsteyen kişi “tamam” dediğinde', 'Somut bir örnek, gereksinimin söylediği gibi davrandığında', 'Kod hatasız çalıştığında'].map((o, i) => el('li', {}, [el('span', { class: 'opt-key', 'aria-hidden': 'true' }, String.fromCharCode(65 + i)), el('span', {}, o)]))),
        el('p', { class: 'rail-note', style: 'margin-top:12px' }, 'Cevabınızı aklınızda tutun. 3. sahne onu dört sayıyla sınıyor.'),
      ]);
      api.cue(q, 'question');
      const threadBtn = api.cue(el('button', reveal({ type: 'button', class: 'ctl-btn ctl-btn--step rv rv--rise', style: 'align-self:flex-start;height:56px;font-size:22px;padding:0 20px' }), 'Bu derste ne kuracağız?'), 'thread');
      const thread = el('div', reveal({ class: 'rail-card rv rv--rise' }), [
        el('div', { class: 'rail-eyebrow' }, 'Bu derste kuracaklarımız'),
        el('p', { style: 'font-size:20px;line-height:1.35' }, 'Campus Rooms için küçük ve birbirine bağlı bir gereksinim kümesi: her birinin kontrol edebileceğiniz bir örneği ve her birinden bir tasarım kararına ve bağımsız bir kontrole giden bağlantıları var.'),
        el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 6px' }, REGISTER_PREVIEW.map((t) => chip(t, 'accent', { style: 'font-size:17px' }))),
        el('p', { style: 'font-size:19px;line-height:1.35;margin-top:8px;color:var(--text-muted)' }, WHERE_IT_APPLIES),
        el('p', { style: 'font-size:19px;line-height:1.35;margin-top:8px;color:var(--text-muted)' }, THREAD),
      ]);
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:16px;min-width:0' }, [request, readBtn, reading]);
      const side = el('div', { style: 'display:flex;flex-direction:column;gap:16px;align-items:stretch;min-width:0' }, [threadBtn, thread]);
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:560px 540px minmax(0,1fr);gap:36px;align-items:start;height:100%' }, [left, q, side]));
      const apply = () => {
        const st = Number(body.getAttribute('data-state'));
        reading.classList.toggle('is-shown', st >= 1); q.classList.toggle('is-shown', st >= 1);
        threadBtn.classList.toggle('is-shown', st >= 1); thread.classList.toggle('is-shown', st >= 2);
        readBtn.setAttribute('aria-disabled', st >= 1 ? 'true' : 'false');
        threadBtn.setAttribute('aria-disabled', st === 1 ? 'false' : 'true');
      };
      readBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '0') { body.setAttribute('data-state', '1'); apply(); } });
      threadBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '1') { body.setAttribute('data-state', '2'); apply(); } });
      body.reset = () => { body.setAttribute('data-state', '0'); apply(); };
      apply();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('h3', {}, 'Senaryo'),
          el('p', {}, `Oda personeli 1. haftanın sonunda tek bir cümle gönderdi: “${SENTENCE}” Örnek yok, sayı yok, ad yok. Kendinden emin bir ilk okuma: adil, odayı ilk isteyenin alması demektir; kolay, daha az tıklama demektir. Bu okumada henüz yanlış bir şey yok; verilmiş bir karar da yok.`),
          el('h3', {}, 'Bu haftanın sorusu'),
          el('p', {}, 'Bir gereksinimin karşılandığını nasıl anlarız? (A) İsteyen kişi “tamam” dediğinde. (B) Somut bir örnek, gereksinimin söylediği gibi davrandığında. (C) Kod hatasız çalıştığında.'),
        ]),
        el('div', {}, [
          el('h3', {}, 'Bu derste kuracaklarımız'),
          el('p', {}, `Campus Rooms için küçük ve birbirine bağlı bir gereksinim kümesi: ${REGISTER_PREVIEW.join('; ')}. Her birinin kontrol edebileceğiniz bir örneği var ve her biri bir tasarım kararına ve bağımsız bir kontrole bağlanıyor.`),
          el('h3', {}, 'Nerede geçerli?'), el('p', {}, WHERE_IT_APPLIES),
          el('h3', {}, 'Ana çizgi'), el('p', {}, THREAD),
        ]),
      ]));
    },
  };

  // =====================================================================
  // PAGE · recall and outcomes
  // =====================================================================
  const OUTCOMES = [
    'Bir istekteki anlam belirsizliğini, eksik paydaşları ve gizli varsayımları bulmak.',
    'Bir isteği, sınır ve hata durumlarıyla birlikte gözlemlenebilir davranışa dönüştürmek.',
    'Bir gereksinimi, bir çözüm kararından ve onu destekleyen bir varsayımdan ayırt etmek.',
    'Bir gereksinimi bir tasarım kararına ve bağımsız bir doğrulama kontrolüne bağlamak.',
    'Değişen bir gereksinimin, bağlı kanıtları nasıl etkilediğini açıklamak.',
  ];
  const KINDS_INTRO = 'Bu hafta dört tür ifadeyi birbirinden ayıracağız: hizmetin ne yapması gerektiği (davranış), bunu ne kadar iyi yapması gerektiği (kalite hedefi), kurumun koyduğu bir kural (iş kuralı) ve onu geliştirmenin bir yolu (gerçekleştirim kararı). Yalnızca ilk üçü gereksinimdir.';
  const outcomes = {
    kind: 'page', id: 'outcomes', role: 'page',
    heading: 'Zaten bildikleriniz ve bu dersin hedefi',
    lead: 'Bir gereksinimin karşılandığını nasıl anlarız?',
    printRole: 'Hatırlatma ve kazanımlar',
    build(body) {
      const recall = el('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:12px' }, [
        el('div', { class: 'card-title' }, 'Sözle aldığınız bir istekten başlayın'),
        el('p', { style: 'font-size:24px;line-height:1.35' }, 'Birinin sizden tek bir cümleyle bir şey istediği son anı düşünün: hızlandır, basitleştir, adil yap.'),
        el('ul', { style: 'font-size:22px;line-height:1.4;display:flex;flex-direction:column;gap:8px;color:var(--text-muted)' }, [
          el('li', {}, 'Önce neyi yaptınız ve buna nasıl karar verdiniz?'),
          el('li', {}, 'Onlara sormadan neleri siz belirlediniz: bir sınır, bir varsayılan değer, bir “kim”?'),
          el('li', {}, 'Sonunda ihtiyaç duydukları şeyi alıp almadıklarını nasıl anladınız?'),
        ]),
        el('p', { class: 'rail-note' }, window.VC.rich(`1. haftadan üç şey kaldı: bağlam haritası, çakışma olmaması kaygısı (${ruleIntro('R-01')}) ve kapanışlar, geciken mesajlar ve eş zamanlı isteklerle ilgili açık varsayımlar.`)),
      ]);
      const kinds = el('div', { class: 'card', style: 'display:flex;flex-direction:column;gap:10px' }, [
        el('div', { class: 'card-title' }, 'Dört tür ifade ve hangileri gereksinimdir'),
        el('p', { style: 'font-size:21px;line-height:1.4' }, KINDS_INTRO),
        el('p', { style: 'font-size:19px;line-height:1.4;color:var(--text-muted)' }, THREAD),
      ]);
      const list = el('ol', { class: 'outcome-list', 'aria-label': 'Bu dersin sonunda şunları yapabileceksiniz' }, OUTCOMES.map((o, i) => el('li', {}, [el('span', { class: 'n', 'aria-hidden': 'true' }, String(i + 1)), el('span', {}, o)])));
      const order = el('div', { class: 'card', style: 'margin-top:16px;padding:14px 20px;max-width:660px' }, [   // left of the presenter corner (x < 1664)
        el('div', { class: 'card-title', style: 'margin-bottom:6px' }, 'Gereksinim listesi bundan sonra nereye gidiyor?'),
        el('p', { style: 'font-size:20px;line-height:1.4' }, 'Bu hafta yazılan gereksinimler 3. haftada model, 8. haftada kontrol olarak geri döner; 12. haftada ise değişir. Gereksinimler bir kez yazılıp bitmez, yeniden ele alınır.'),
      ]);
      const right = el('div', {}, [el('div', { class: 'card-title' }, 'Bu dersin sonunda şunları yapabileceksiniz'), list, order]);
      body.appendChild(el('div', { class: 'page-columns' }, [el('div', { style: 'display:flex;flex-direction:column;gap:16px' }, [recall, kinds]), right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [el('h3', {}, 'Sözle aldığınız bir istekten başlayın'), el('p', {}, 'Birinin sizden tek bir cümleyle bir şey istediği son anı düşünün: hızlandır, basitleştir, adil yap. Önce neyi yaptınız? Onlara sormadan neleri siz belirlediniz? İhtiyaç duydukları şeyi alıp almadıklarını nasıl anladınız?'),
          el('h3', {}, 'Dört tür ifade'), el('p', {}, KINDS_INTRO), el('h3', {}, 'Ana çizgi'), el('p', {}, THREAD),
          el('h3', {}, 'Gereksinim listesi bundan sonra nereye gidiyor?'), el('p', {}, 'Bu hafta yazılan gereksinimler 3. haftada model, 8. haftada kontrol olarak geri döner; 12. haftada ise değişir.')]),
        el('div', {}, [el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), el('ol', { class: 'outcome-list' }, OUTCOMES.map((o, i) => el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, o)])))]),
      ]));
    },
  };

  // =====================================================================
  // SCENE 1 · ambiguous-request (Anchor)
  // =====================================================================
  const EX = AR.example;
  const INTERP = AR.interpretations;   // Student, Department coordinator, Room staff
  const SAYS = AR.stakeholder_examples;
  const REQS = EX.requests;
  const outcomeOf = (rule) => EX.outcomes[rule];
  const SLOT = EX.slot.replace('-', '–');
  const ambiguousRequest = {
    id: 'ambiguous-request', role: 'anchor',
    heading: 'Tek cümle, üç sistem',
    lead: `“${SENTENCE}” Üç kişi aynı altı sözcüğü okuyor; her biri başka bir hizmet anlatıyor.`,
    principle: 'Anlam belirsizliği, daha iddialı ifadelerle değil, örneklerle ve paydaş kararlarıyla giderilir.',
    principleShort: 'İddialı ifadeler hiçbir şeyi çözmez; örnekler ve kararlar çözer.',
    conditions: [
      { id: 'developer-reads', baseline: true, label: 'Başlangıç: geliştirici yalnızca cümleyi okuyup geliştiriyor', short: 'Geliştirici karar veriyor',
        states: [
          { prompt: { question: 'Bu cümlede “adil” ne anlama geliyor?', options: [trx(INTERP[0].rule), `${trx(INTERP[1].rule)}`, 'Personel istekleri önce gelir'] }, caption: `Geldiği hâliyle istek ve onun her okumasını sınayacak üç istek (${ROOM}, ${SLOT}). Kendinden emin tek bir okumanın ne ürettiğini görmek için İleri'ye basın.` },
          { caption: `Geliştirici **adil** sözcüğünü “${lower1(trx(INTERP[0].rule))}” diye okuyor ve cümleyi daha iddialı biçimde yeniden yazıyor: **“${trx(AR.developer_rewrite)}”** Cümle daha iddialı oldu, ama yeni bir karar verilmedi.` },
          { caption: `Ekran, yeniden yazılan cümleye göre geliştirildi. ${who(outcomeOf(INTERP[0].rule).winner)} önce istediği için onaylanıyor; ${who(REQS[1].who)} ve oda personeli **uygun değil** yanıtını görüyor. Ekran tam yazıldığı gibi çalışıyor.` },
          { caption: `Bölüm koordinatörü sonucu görüyor: “${trx(SAYS[1].says)}” Onun “adil” okuması **${lower1(trx(INTERP[1].rule))}**: ${who(REQS[0].who)} ${EX.weekly_limit} rezervasyonluk sınıra ulaştı; bu kurala göre odayı **${who(outcomeOf(INTERP[1].rule).winner)}** alır.` },
          { caption: `Oda personeli de görüyor: “${trx(SAYS[2].says)}” Onların okuması: **${lower1(trx(INTERP[2].rule))}**. Bu kurala göre **${lower1(who(outcomeOf(INTERP[2].rule).winner))}nin isteği** kazanır ve iki öğrenci de geri çevrilir.` },
          { caption: `Üç kural, üç farklı kazanan, tek cümle; üçü de aynı altı sözcükle savunulabilir. Hiç sorulmayan sorular: **${AR.open_questions.map(trx).join('** **')}**` },
          { caption: `Yeniden yazılan cümle hiçbir şeyi karara bağlamadı; yalnızca öyle göründü. **Kolay** da ikinci bir anlam belirsizliği: ${lower1(trx(AR.easy_question.label))} Bu, açık bir kalite sorusu olarak 4. sahneye ve ${ruleIntro('R-05', 'kuralına')} gidiyor.`, principle: true },
        ] },
      { id: 'ask-stakeholders', label: 'Değişiklik: geliştirmeden önce her paydaşa soruluyor', short: 'Önce sor',
        states: [
          { caption: 'Aynı cümle, aynı üç istek, henüz kod yok. Her paydaştan adil bir sonuç için bir örnek isteniyor. Onları tek tek dinlemek için İleri\'ye basın.' },
          { caption: `**Öğrenci:** “${trx(SAYS[0].says)}” Kural: ${lower1(trx(INTERP[0].rule))}. Örnek: ${who(outcomeOf(INTERP[0].rule).winner)} onaylanır, çünkü ${trx(outcomeOf(INTERP[0].rule).reason)}.` },
          { caption: `**Bölüm koordinatörü:** “${trx(SAYS[1].says)}” Kural: ${lower1(trx(INTERP[1].rule))}. Örnek: ${who(outcomeOf(INTERP[1].rule).winner)} onaylanır, çünkü ${trx(outcomeOf(INTERP[1].rule).reason)}.` },
          { caption: `**Oda personeli:** “${trx(SAYS[2].says)}” Kural: ${lower1(trx(INTERP[2].rule))}. Örnek: ${lower1(who(outcomeOf(INTERP[2].rule).winner))}nin isteği onaylanır, çünkü ${trx(outcomeOf(INTERP[2].rule).reason)}.` },
          { caption: `Tek cümleden üç kazanan çıktı ve bu, hiç kod yazılmadan **önce** masada. Çatışma, geliştirilmiş bir ürünün içinde saklı değil; bu kişilerin vermesi gereken bir karar: ${AR.open_questions.map(trx).join(' ')}` },
          { caption: `Bu ders için netleşen: **${trx(AR.settled_scope).split(';')[0]}**. Bilerek açık bırakılan: adillik politikası; paydaşların hâlâ vermesi gereken bir karar olarak kaydedildi. **${trx(AR.easy_question.label)}** sorusu da 4. sahneye ve ${ruleIntro('R-05', 'kuralına')} gidiyor.` },
          { caption: 'Aynı cümle, aynı kişiler, farklı bir hizmet: ekrana ulaşan okuma, paydaşların seçtiği okumadır ve örnekleri de yanında yazılıdır.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const grid = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:560px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr) auto;gap:16px 24px;align-content:start' });
      stage.appendChild(grid);
      // row 1: the sentence, and the rewrite (baseline) or the scope card (changed)
      const sentence = el('div', { class: 'card', style: 'grid-column:1;grid-row:1;padding:12px 18px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:4px' }, 'İstek'),
        el('p', { style: 'font-size:27px;font-weight:600;font-family:var(--font-display);line-height:1.2' }, `“${SENTENCE}”`),
        el('p', { class: 'muted', style: 'font-size:16px;margin-top:4px' }, `Üç istek · ${ROOM}, ${SLOT}: ${REQS.map((r) => `${who(r.who)} ${r.asked_at}`).join(' · ')}`),
      ]);
      api.cue(sentence, 'sentence');
      h.rewrite = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'developer-reads', 'data-show-from': '1', style: 'grid-column:2;grid-row:1;padding:12px 18px;border-color:var(--warn)' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:4px;display:flex;gap:10px;align-items:center' }, ['Geliştiricinin yeniden yazdığı cümle', chip('daha iddialı ifade', 'warn', { style: 'font-size:15px' })]),
        el('p', { style: 'font-size:26px;font-weight:600;font-family:var(--font-display);line-height:1.2' }, `“${trx(AR.developer_rewrite)}”`),
        el('p', reveal({ class: 'rv muted', 'data-show-from': '6', style: 'font-size:18px;margin-top:6px' }), 'Hiçbir şeyi karara bağlamadı: bir okumayı seçti, diğer ikisini gizledi.'),
      ]);
      api.cue(h.rewrite, 'rewrite');
      h.scope = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'ask-stakeholders', 'data-show-from': '5', style: 'grid-column:2;grid-row:1;padding:12px 18px;border-color:var(--ok)' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:4px' }, 'Netleşenler ve açık kalanlar, yazılı olarak'),
        el('div', { style: 'display:flex;flex-direction:column;gap:6px;font-size:19px;line-height:1.3' }, [
          el('div', {}, [chip('netleşti', 'ok', { style: 'font-size:15px;margin-right:8px' }), upper1(trx(AR.settled_scope).split(';')[0])]),
          el('div', {}, [chip('açık karar', 'warn', { style: 'font-size:15px;margin-right:8px' }), 'Adillik politikası: paydaşlar kendi örnekleriyle karar verir']),
          el('div', {}, [chip('açık kalite sorusu', 'violet', { style: 'font-size:15px;margin-right:8px' }), `${trx(AR.easy_question.label)} → ${trx(AR.easy_question.routed_to)}`]),
        ]),
      ]);
      api.cue(h.scope, 'scope');
      grid.append(sentence, h.rewrite, h.scope);
      // row 2: three cards, each a stakeholder's rule and the outcome of the three requests under it
      const row = el('div', { style: 'grid-column:1 / -1;grid-row:2;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px;min-height:0;align-items:start' });
      const outcomeRows = (rule) => {
        const o = outcomeOf(rule);
        return REQS.map((r) => {
          const wins = r.who === o.winner;
          return el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;background:var(--bg-2);font-size:18px' }, [
            el('span', {}, [el('b', {}, who(r.who)), el('span', { class: 'muted' }, ` · ${r.asked_at}${r.bookings_this_week != null ? ` · bu hafta ${r.bookings_this_week}` : ''}`)]),
            el('span', { class: wins ? 'ok' : 'bad', style: 'font-weight:700;white-space:nowrap' }, wins ? '✓ Onaylandı' : '✕ uygun değil'),
          ]);
        });
      };
      const stakeholderCard = (i, header, extraClass) => {
        const rule = INTERP[i].rule;
        const c = el('div', { class: `card rv rv--rise fx ${extraClass || ''}`, style: 'padding:12px 16px;display:flex;flex-direction:column;gap:8px;min-height:0' }, [
          el('div', { class: 'card-title', style: 'margin-bottom:0' }, `${trx(INTERP[i].stakeholder)} · ${header}`),
          el('p', { style: 'font-size:19px;line-height:1.3;font-style:italic;color:var(--text-muted)' }, `“${trx(SAYS[i].says)}”`),
          el('div', {}, chip(trx(rule), 'accent', { style: 'font-size:17px;white-space:normal' })),
          el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, outcomeRows(rule)),
          el('p', { class: 'muted', style: 'font-size:16px' }, `Kazanan: ${who(outcomeOf(rule).winner)}; ${trx(outcomeOf(rule).reason)}.`),
        ]);
        return c;
      };
      h.built = el('div', { class: 'card rv rv--rise fx', style: 'padding:12px 16px;display:flex;flex-direction:column;gap:8px;min-height:0;border-color:var(--warn)' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:0' }, 'Yeniden yazılan cümlenin ekranı'),
        el('p', { style: 'font-size:19px;line-height:1.3;color:var(--text-muted)' }, 'Ekran en erken isteği onaylıyor, diğerlerini geri çeviriyor.'),
        el('div', {}, chip(trx(INTERP[0].rule), 'warn', { style: 'font-size:17px;white-space:normal' })),
        el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, outcomeRows(INTERP[0].rule)),
        el('p', { class: 'muted', style: 'font-size:16px' }, 'Tam yazıldığı gibi çalışıyor. Başka kimseye sorulmadı.'),
      ]);
      h.student = stakeholderCard(0, 'önce soruldu');
      h.coordinator = stakeholderCard(1, 'aynı cümleyi okuyor');
      h.staff = stakeholderCard(2, 'aynı cümleyi okuyor');
      api.cue(h.built, 'built'); api.cue(h.student, 'student'); api.cue(h.coordinator, 'coordinator'); api.cue(h.staff, 'staff');
      const col1 = el('div', { style: 'display:grid;min-height:0' }, [h.built, h.student]);
      h.built.style.gridArea = '1 / 1'; h.student.style.gridArea = '1 / 1';
      row.append(col1, h.coordinator, h.staff);
      grid.appendChild(row);
      // row 3: the questions nobody asked, the three winners, the easy question
      h.strip = el('div', { class: 'rv rv--rise', style: 'grid-column:1 / -1;grid-row:3;display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:10px 16px;border-radius:12px;border:1px solid var(--line);background:var(--surface)' }, [
        el('span', { class: 'card-title', style: 'margin:0' }, 'Hiç sorulmadı:'),
        ...AR.open_questions.map((q) => chip(trx(q), 'warn', { style: 'font-size:18px' })),
        (h.winners = el('span', { class: 'muted', style: 'font-size:18px;margin-left:8px' }, `Tek cümleden üç kazanan: ${listAnd(INTERP.map((x) => who(outcomeOf(x.rule).winner))).replace('Oda', 'oda')}.`)),
        (h.easy = el('span', { class: 'rv', style: 'margin-left:auto;display:inline-flex;align-items:center;gap:8px;font-size:18px' }, [chip(`${trx(AR.easy_question.label)} `, 'violet', { style: 'font-size:17px' }), el('span', { class: 'muted' }, `${listAnd(AR.easy_question.candidates.map(trx))} → ${trx(AR.easy_question.routed_to)}`)])),
      ]);
      api.cue(h.strip, 'questions'); api.cue(h.easy, 'easy');
      grid.appendChild(h.strip);
      return h;
    },
    render(h, view) {
      const st = view.state, dev = view.conditionId === 'developer-reads';
      const show = (n, on) => n.classList.toggle('is-shown', !!on);
      show(h.built, dev && st >= 2); show(h.student, !dev && st >= 1);
      show(h.coordinator, dev ? st >= 3 : st >= 2); show(h.staff, dev ? st >= 4 : st >= 3);
      show(h.strip, dev ? st >= 5 : st >= 4); show(h.easy, dev ? st >= 6 : st >= 5);
      h.winners.style.display = (dev ? st >= 5 : st >= 4) ? '' : 'none';
      const focus = dev ? { 2: h.built, 3: h.coordinator, 4: h.staff }[st] : { 1: h.student, 2: h.coordinator, 3: h.staff }[st];
      [h.built, h.student, h.coordinator, h.staff].forEach((c) => { c.classList.toggle('is-focus', c === focus); c.style.borderColor = c === focus ? 'var(--warn)' : ''; });
      h.coordinator.querySelector('.card-title').textContent = `${trx(INTERP[1].stakeholder)} · ${dev ? 'itiraz ediyor' : 'önce soruldu'}`;
      h.staff.querySelector('.card-title').textContent = `${trx(INTERP[2].stakeholder)} · ${dev ? 'itiraz ediyor' : 'önce soruldu'}`;
    },
    print: [
      { title: 'Kendinden emin tek bir okuma, geliştirilmiş hâli ve aldığı iki itiraz', condition: 'developer-reads', state: 5, note: `Yeniden yazılan cümle (“${trx(AR.developer_rewrite)}”) “adil” sözcüğünün tek bir okumasını seçti. ${ROOM}, ${SLOT} için üç istek: “${lower1(trx(INTERP[0].rule))}” kuralında ${who(outcomeOf(INTERP[0].rule).winner)} kazanır; haftalık ${EX.weekly_limit} rezervasyon sınırında ${who(outcomeOf(INTERP[1].rule).winner)} kazanır; personel önceliğinde personelin isteği kazanır. Hiç sorulmayan sorular: ${AR.open_questions.map(trx).join(' ')}` },
      { title: 'Aynı cümle, bu kez önce her paydaşla okunuyor: netleşen kapsam ve açık kararlar', condition: 'ask-stakeholders', state: 5, principle: true, note: `Bu ders için netleşen: ${trx(AR.settled_scope)}. “Kolay” ayrı bir anlam belirsizliğidir (${lower1(trx(AR.easy_question.label))} ${listAnd(AR.easy_question.candidates.map(trx))}); ele alınacağı yer: ${trx(AR.easy_question.routed_to)}. İstekler, sayılar ve sınır, benzetimle üretilmiş örnek değerlerdir.` },
    ],
  };

  // =====================================================================
  // SCENE 2 · elicitation-and-scope (Bridge)
  // =====================================================================
  const ES = A['w02/elicitation-and-scope'];
  const BQ = ES.boundary_questions;     // identity, cancellation, accessibility, closures
  const REG = ES.register;              // F1, A1, F2, A2
  const KIND_STYLE = { fact: ['ok', 'Olgu · söylendi'], assumption: ['warn', 'Varsayım · çıkarım'], question: ['violet', 'Açık soru'], deferred: ['accent', 'Ertelendi · karar verildi'], omitted: ['bad', 'Atlandı · yazılmadı'] };
  const elicitationAndScope = {
    id: 'elicitation-and-scope', role: 'bridge',
    heading: 'Kullanıcı bir e-posta istedi. Gereksinim bu mu?',
    lead: `${ARI.name} bir onay e-postası daha istiyor. Geliştirmeden önce ne olduğunu öğrenin; neyin bilindiğini, neyin varsayıldığını ve neyin hâlâ açık olduğunu yazın.`,
    principle: 'Açıkça çizilmiş bir sınır ve bir açık soru listesi, belirsizliği konuşulabilir kılar.',
    principleShort: 'Bildiğinizi, varsaydığınızı ve açık kalanı yazın.',
    conditions: [
      { id: 'email-request', baseline: true, label: 'Başlangıç: bir kampüs üyesi ikinci bir onay e-postası istiyor', short: 'E-posta isteği',
        states: [
          { prompt: { question: `${ARI.name} ${trx(ES.requested_solution)} istiyor. Ne geliştirirsiniz?`, options: ['İstendiği gibi ikinci bir e-posta', 'Geçen sefer ne olduğunu sormak', 'Hiçbir şey: tek e-posta yeter'] }, caption: `Kesikli çizgi bu sürümün kapsamıdır: ${lower1(trx(ES.scope_boundary).split(': ')[1])}. İsteği bir soruyla yanıtlamak için İleri'ye basın.` },
          { caption: `İkinci bir e-posta yerine tek bir soru: **“${trx(ES.elicitation_question)}”** İstek bir çözümün adını söyler; soru ise onun arkasındaki durumu arar.` },
          { caption: `Cevap [[kurgusal gözlem]]: **“${trx(ES.observation)}”** Bu, ${ARI.name}'nin söylediği bir olgudur; bu yüzden listeye, kimin söylediğiyle birlikte olgu olarak girer.` },
          { caption: `İstenen: **${trx(ES.requested_solution)}**. İhtiyaç: **${trx(ES.underlying_need)}**. İkinci bir e-postanın ${ARI.name}'ye sonucu bildireceği ise geliştiricinin çıkardığı bir varsayımdır; listeye de varsayım olarak girer.` },
          { caption: `Küçük bir prototip üç sonucu doğrudan ekranda ayırıyor: **${ES.prototype_states.map(trx).join('**, **')}**. ${trx(ES.comparison)}` },
          { caption: `Şimdi soruyu sınırdaki bir misafire genişletin. Bir misafirden gelen isteği kabul etmeden önce: **${trx(BQ[0].question)}** **${trx(BQ[1].question)}** İki açık soru, çizginin üzerinde işaretli.` },
          { caption: `**${trx(BQ[2].question)}** Bu zaten yazılı bir kural: ${ruleIntro('R-05')}. **${trx(BQ[3].question)}** Bu soru 14. haftaya kadar açık. Listenin iki yeni satırı, koordinatörün söylediğini geliştiricinin çıkardığından ayırıyor.` },
          { caption: 'Olguların bir söyleyeni, varsayımların bir sahibi, soruların çizgi üzerinde bir yeri vardır. Liste, bunların her birini ekibin konuşabileceği bir şeye dönüştürür.', principle: true },
        ] },
      { id: 'external-visitor', label: 'Değişiklik: bir dış ziyaretçi ortaya çıkıyor; sınır aynı', short: 'Ziyaretçi geliyor',
        states: [
          { caption: `Yeni bir paydaş: kampüsün de kesikli çizginin de dışında kalan bir ${lower1(trx(ES.visitor.label))}. Çizgi yerinden oynamıyor. Bundan sonra ne olacağını, ziyaretçi hakkında yazılanlar belirler.` },
          { caption: `**Açıkça ertelendi:** “${trx(ES.visitor.deferred.text)}.” ${upper1(trx(ES.visitor.deferred.record))}.` },
          { caption: `**Kazara atlandı:** ${trx(ES.visitor.omitted.text)}. ${upper1(trx(ES.visitor.omitted.record))}.` },
          { caption: 'Aynı sınır, aynı ziyaretçi. Ertelenmiş bir davranış, tarihi ve sahibi olan bir karardır; atlanmış bir davranış ise kapıda bekleyen bir sürprizdir.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:600px minmax(0,1fr);gap:24px;' });
      // ---- left: the scope map
      const W = 600, H = 680;
      const svg = window.VC.svg(W, H, { label: 'Sınırındaki sorularla birlikte bu sürümün kapsam haritası', uid: (x) => api.uid(x) });
      const bx = 40, by = 100, bw = 520, bh = 360;
      svg.appendChild(boundary({ x: bx, y: by, w: bw, h: bh, label: 'Bu sürüm' }));
      svg.appendChild(text(bx + 20, by + 56, 'kampüs üyeleri oda rezerve eder', { class: 'n-sub', style: 'font-size:17px' }));
      const booking = node({ x: bx + 160, y: by + 100, w: 200, h: 76, label: ['Rezervasyon', 'ekranı ve kararı'] });
      svg.appendChild(booking); api.cue(booking, 'booking');
      const ari = person({ x: bx + 80, y: by + 250, name: `${ARI.name} · ${ARI.id}`, role: 'kampüs üyesi' });
      const staff = person({ x: bx + 440, y: by + 250, name: 'Oda personeli', role: 'odaları yönetir' });
      svg.append(ari, staff); api.cue(ari, 'ari'); api.cue(staff, 'room-staff');
      svg.appendChild(arrow(svg, { from: { x: bx + 110, y: by + 240 }, to: { x: bx + 160, y: by + 160 }, kind: 'accent', label: 'ayırtır', labelDx: -30 }));
      const guest = person({ x: 150, y: 580, name: 'Misafir', role: 'üye değil', cls: 'dm' });
      svg.appendChild(guest); api.cue(guest, 'guest');
      svg.appendChild(arrow(svg, { from: { x: 150, y: 520 }, to: { x: 150, y: by + bh }, kind: 'warn', dashed: true, label: 'oda istiyor', labelDx: -64 }));
      h.visitor = s('g', { class: 'rv rv--rise', 'data-cond': 'external-visitor', 'data-show-from': '0' });
      h.visitor.appendChild(person({ x: 450, y: 580, name: trx(ES.visitor.label), role: 'kampüs dışından' }));
      h.visitor.appendChild(arrow(svg, { from: { x: 450, y: 520 }, to: { x: 450, y: by + bh }, kind: 'violet', dashed: true }));
      svg.appendChild(h.visitor); api.cue(h.visitor, 'visitor');
      // question badges on the boundary line
      const spots = { identity: { x: bx + bw / 2, y: by, kind: 'violet', anchor: 'middle' }, cancellation: { x: bx + bw - 6, y: by + 50, kind: 'violet', anchor: 'end' }, accessibility: { x: bx + 6, y: by + 80, kind: 'ok', anchor: 'start' }, closures: { x: bx + 400, y: by + bh, kind: 'violet', anchor: 'middle' } };
      const labels = { identity: '? kimlik', cancellation: '? iptal hakları', accessibility: 'R-05: klavyeyle tamamlama', closures: '? kapanışlar (14. hafta)' };
      h.badges = {};
      BQ.forEach((q, i) => {
        const sp = spots[q.id];
        const b = badge({ x: sp.x, y: sp.y, label: labels[q.id], kind: sp.kind, anchor: sp.anchor, cls: 'rv rv--rise' });
        b.setAttribute('data-cond', 'email-request'); b.setAttribute('data-show-from', String(i < 2 ? 5 : 6));
        svg.appendChild(b); api.cue(b, `question-${q.id}`); h.badges[q.id] = b;
      });
      // deferred / omitted marks (changed condition)
      h.deferredMark = badge({ x: W - 8, y: 36, label: 'ertelendi: ekranda söylenir', kind: 'accent', anchor: 'end', cls: 'rv rv--rise' });
      h.deferredMark.setAttribute('data-cond', 'external-visitor'); h.deferredMark.setAttribute('data-show-from', '1');
      h.omittedMark = badge({ x: W - 8, y: 72, label: 'atlandı: kapıda öğrenir', kind: 'bad', anchor: 'end', cls: 'rv rv--rise' });
      h.omittedMark.setAttribute('data-cond', 'external-visitor'); h.omittedMark.setAttribute('data-show-from', '2');
      svg.append(h.deferredMark, h.omittedMark);
      wrap.appendChild(svg); api.cue(svg, 'map');
      // ---- right: conversation, need, prototype, register
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0;min-height:0' });
      const bubble = (who, textStr, attrs) => el('div', Object.assign({ style: 'display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:start;font-size:18px;line-height:1.28' }, attrs || {}), [el('span', { class: 'muted', style: 'font-weight:700' }, who), el('span', {}, textStr)]);
      h.conversation = el('div', { class: 'card', 'data-cond': 'email-request', style: 'padding:8px 14px;display:flex;flex-direction:column;gap:4px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:2px' }, 'Konuşma'),
        bubble(ARI.name, `“Lütfen bana ${trx(ES.requested_solution)} gönderin.”`),
        bubble('Siz', `“${trx(ES.elicitation_question)}”`, reveal({ class: 'rv', 'data-show-from': '1' })),
        bubble(ARI.name, [`“${trx(ES.observation)}”`, ' ', el('span', { class: 'example-tag' }, 'kurgusal gözlem')], reveal({ class: 'rv', 'data-show-from': '2' })),
      ]);
      api.cue(h.conversation, 'conversation');
      h.need = el('div', reveal({ class: 'rv rv--rise', 'data-cond': 'email-request', 'data-show-from': '3', style: 'display:grid;grid-template-columns:1fr 1fr;gap:12px' }), [
        el('div', { class: 'callout callout--bad', style: 'font-size:18px;padding:6px 12px' }, [el('b', {}, 'İstenen: '), trx(ES.requested_solution)]),
        el('div', { class: 'callout callout--ok', style: 'font-size:18px;padding:6px 12px' }, [el('b', {}, 'İhtiyaç: '), `${trx(ES.underlying_need)}`]),
      ]);
      api.cue(h.need, 'need');
      const mini = (label, kind) => el('div', { style: `flex:1;border:1.5px solid var(--${kind === 'wait' ? 'line-strong' : kind});border-radius:10px;padding:8px 10px;background:var(--bg-2);font-size:18px;font-weight:600;color:var(--${kind === 'wait' ? 'text-muted' : kind});display:flex;align-items:center;gap:8px` }, [el('span', { 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '?' : '…'), label]);
      h.proto = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'email-request', 'data-show-from': '4', style: 'padding:8px 14px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:6px;font-size:17px' }, 'Prototip: ekranın birbirinden ayırdığı üç sonuç'),
        el('div', { style: 'display:flex;gap:10px' }, [mini(trx(ES.prototype_states[0]), 'wait'), mini(trx(ES.prototype_states[1]), 'ok'), mini(trx(ES.prototype_states[2]), 'bad')]),
      ]);
      api.cue(h.proto, 'prototype');
      h.visitorCard = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'external-visitor', 'data-show-from': '1', style: 'padding:10px 16px;display:flex;flex-direction:column;gap:8px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:2px' }, `${trx(ES.visitor.label)}: dışarıda bırakmanın iki yolu`),
        el('div', { class: 'callout callout--accent', style: 'font-size:18px;padding:8px 14px' }, [el('b', {}, 'Ertelendi: '), `${trx(ES.visitor.deferred.text)}. ${upper1(trx(ES.visitor.deferred.record))}.`]),
        el('div', reveal({ class: 'rv callout callout--bad', 'data-show-from': '2', style: 'font-size:18px;padding:8px 14px' }), [el('b', {}, 'Atlandı: '), `${trx(ES.visitor.omitted.text)}. ${upper1(trx(ES.visitor.omitted.record))}.`]),
      ]);
      api.cue(h.visitorCard, 'visitor-card');
      const kindCell = (kind) => chip(KIND_STYLE[kind][1], KIND_STYLE[kind][0], { style: 'font-size:14px;white-space:normal' });
      const rows = [
        { attrs: { class: 'rv', 'data-cond': 'email-request', 'data-show-from': '2', 'data-focus-at': '2' }, cells: { kind: kindCell('fact'), text: trx(REG[0].text), who: trx(REG[0].who) } },
        { attrs: { class: 'rv', 'data-cond': 'email-request', 'data-show-from': '3', 'data-focus-at': '3' }, cells: { kind: kindCell('assumption'), text: trx(REG[1].text), who: trx(REG[1].who) } },
        { attrs: { class: 'rv', 'data-show-from': '0', 'data-cond': 'external-visitor' }, cells: { kind: kindCell('fact'), text: trx(REG[2].text), who: trx(REG[2].who) } },
        { attrs: { class: 'rv', 'data-show-from': '0', 'data-cond': 'external-visitor' }, cells: { kind: kindCell('assumption'), text: trx(REG[3].text), who: trx(REG[3].who) } },
        { attrs: { class: 'rv', 'data-cond': 'email-request', 'data-show-from': '6', 'data-focus-at': '6' }, cells: { kind: kindCell('fact'), text: trx(REG[2].text), who: trx(REG[2].who) } },
        { attrs: { class: 'rv', 'data-cond': 'email-request', 'data-show-from': '6', 'data-focus-at': '6' }, cells: { kind: kindCell('assumption'), text: trx(REG[3].text), who: trx(REG[3].who) } },
        { attrs: { class: 'rv', 'data-cond': 'external-visitor', 'data-show-from': '1', 'data-focus-at': '1' }, cells: { kind: kindCell('deferred'), text: trx(ES.visitor.deferred.text), who: 'tarihli ve sahibi belli' } },
        { attrs: { class: 'rv', 'data-cond': 'external-visitor', 'data-show-from': '2', 'data-focus-at': '2', style: 'opacity:0.75' }, cells: { kind: kindCell('omitted'), text: trx(ES.visitor.omitted.text), who: 'kimse; gösterilecek bir kayıt yok' } },
      ];
      h.register = table({ captionHidden: 'Liste: bilinenler, varsayılanlar ve açık kalanlar', cls: 'data-table--compact', columns: [{ key: 'kind', label: 'Tür', cls: 'col-kind' }, { key: 'text', label: 'İfade' }, { key: 'who', label: 'Kim' }], rows });
      h.register.querySelectorAll('td, th').forEach((c) => { c.style.padding = '5px 9px'; c.style.fontSize = '17px'; c.style.lineHeight = '1.25'; });
      h.register.querySelectorAll('th.col-kind').forEach((th) => { th.style.width = '150px'; });
      api.cue(h.register, 'register');
      right.append(h.conversation, h.need, h.proto, h.visitorCard, el('div', { style: 'min-height:0;overflow:hidden' }, h.register));
      wrap.appendChild(right);
      stage.appendChild(wrap);
      return h;
    },
    render(h, view) {
      const st = view.state, base = view.conditionId === 'email-request';
      Object.entries(h.badges).forEach(([id, b], i) => b.classList.toggle('is-focus', base && ((i < 2 && st === 5) || (i >= 2 && st === 6))));
    },
    print: [
      { title: 'İstenen bir e-postadan arkasındaki ihtiyaca', condition: 'email-request', state: 4, note: `${ARI.name} ${trx(ES.requested_solution)} istedi; “${trx(ES.elicitation_question)}” sorusu kurgusal bir gözlem ortaya çıkardı: ${lower1(trx(ES.observation))} İhtiyaç: ${trx(ES.underlying_need)}. Prototip şu üç sonucu birbirinden ayırıyor: ${ES.prototype_states.map(trx).join(', ')}. ${trx(ES.comparison)}` },
      { title: 'Sınırdaki sorular ve olguların, varsayımların ve açık soruların listesi', condition: 'email-request', state: 7, principle: true, note: `Bir misafirin isteğini kabul etmeden önce: ${BQ.map((q) => trx(q.question)).join(' ')} Olguların bir söyleyeni, varsayımların bir sahibi, soruların çizgi üzerinde bir yeri vardır.` },
      { title: 'Bir ziyaretçi ortaya çıkıyor: açıkça ertelendi ya da kazara atlandı', condition: 'external-visitor', state: 3, note: `Ertelendi: ${trx(ES.visitor.deferred.text)}; ${trx(ES.visitor.deferred.record)}. Atlandı: ${trx(ES.visitor.omitted.text)}; ${trx(ES.visitor.omitted.record)}.` },
    ],
  };

  // =====================================================================
  // SCENE 3 · observable-behavior (Anchor)
  // =====================================================================
  const OB = A['w02/observable-behavior'];
  const CASES = F.duration_cases;                 // 29 F, 30 T, 31 T, 119 T, 120 T, 121 F
  const SHOWN = [29, 30, 120, 121];
  const V90 = OB.variant_90;
  const AI = OB.ai_beat;
  const W13 = A['w13/plausible-candidate'];
  const EXCLUSIVE = W13.snippets[0];              // the fluent candidate with the exclusive bound
  const durValid = (m, hi) => m >= DUR.min && m <= hi;
  const observableBehavior = {
    id: 'observable-behavior', role: 'anchor',
    heading: '“Kısa rezervasyon” sözünü sınanabilir bir kurala çevirin',
    lead: 'Dört istek: 29, 30, 120 ve 121 dakika. Hangileri kabul edilmeli? Önce karar verin, sonra kuralı ve örneklerini görün.',
    principle: 'Yararlı bir gereksinim, kabul edilebilir ve edilemez sonuçlar arasındaki anlamlı farkları görünür kılar.',
    principleShort: 'İyi bir kural, kabulün tam olarak nerede redde döndüğünü gösterir.',
    conditions: [
      { id: 'rule-120', baseline: true, label: `Başlangıç: R-02 kuralı, sınırlar dâhil ${DUR.min}–${DUR.max} dakika`, short: 'Kural 30–120',
        states: [
          { prompt: { question: '29, 30, 120 ve 121 dakikadan hangileri kabul edilmeli?', options: ['Yalnızca 30', '30 ve 120', '30, 120 ve 121'] }, caption: 'Dakika cetveli üzerinde dört istek. “Rezervasyonları kısa tut” hiçbir çizgi çekmiyor. Kuralı görmek için İleri\'ye basın.' },
          { caption: `${ruleIntro('R-02')}: bir rezervasyon **sınırlar dâhil en az ${DUR.min}, en çok ${DUR.max} dakika** sürer. Cetveldeki bant kuralın kendisidir; iki ucu da kurala dâhildir.` },
          { caption: `Dört örnek, her biri bir satırda: **29 ret, 30 kabul, 120 kabul, 121 ret**. İkisi bandın bir dakika dışında, ikisi tam uçlarında. Bir kural ne demek istediğini işte burada gösterir.` },
          { caption: `Kuralın dört parça hâlinde yazılışı: **kim** (${trx(OB.rule_parts.actor)}), **hangi koşulda** (${trx(OB.rule_parts.condition)}), **beklenen davranış** (${trx(OB.rule_parts.expected)}), **ret davranışı** (${trx(OB.rule_parts.rejection)}).` },
          { caption: `Önerilen bir ekran: **${trx(OB.widget.proposal)}**. Bu bir çözümdür, gereksinim değil: ${trx(OB.widget.note)}. Hangi ekran geliştirilirse geliştirilsin kural ve örnekler aynı kalır.` },
          { caption: `Bir istek daha: başlangıç ${OB.invalid_shape.start}, bitiş ${OB.invalid_shape.end}. Sonuç: **${trx(OB.invalid_shape.outcome)}**. Tek bir sınır kuralı her geçerlilik koşulunu anlatmaz; listeye aralığın biçimiyle ilgili kural da gerekir.` },
          { caption: 'İki kabul, iki ret; her uçta aralarında bir dakika var. Kabul edilebilir ile edilemez arasındaki fark örneklerde görünüyor; kuralı yararlı kılan da bu.', principle: true },
        ] },
      { id: 'variant-90', label: `Geçici varyant: üst sınır ${V90.cases[1].minutes} dakika, yalnızca karşılaştırma için`, short: 'Varyant 30–90',
        states: [
          { caption: `Yalnızca üst sınır değişiyor: ${DUR.max} yerine ${V90.cases[1].minutes} dakika. Kart da bunu söylüyor: geçici varyant. Cetveldeki bant daha erken bitiyor. Hangi örnekler değişir?` },
          { caption: `Yeni uçta yeni satırlar: **${V90.cases[0].minutes} kabul, ${V90.cases[1].minutes} kabul, ${V90.cases[2].minutes} ret**. Eski satırlardan biri de tersine dönüyor: **${DUR.max} dakika artık reddediliyor**.` },
          { caption: `Alt uçtaki satırlar, 29 ve 30, değişmedi: alt sınıra dokunulmadı. Ardından asıl kural geri yükleniyor: **${trx(V90.restore)}**.` },
          { caption: 'Kuralda tek bir sayıyı değiştirin; yalnızca o uçtaki örnekler değişir. Örnekler, henüz hiçbir şey geliştirilmeden bir değişikliğin ne anlama geldiğini görmenizi sağlar.', principle: true },
        ] },
      { id: 'assistant-drafts', label: 'Değişiklik: bir asistana iki taslak isteği; biri muğlak, biri R-02 ile', short: 'Asistan',
        states: [
          { caption: `Otomatik bir asistana hazırlanmış iki istek. A isteği yalnızca **“${trx(AI.request_a)}”** diyor. B isteği ise **${trx(AI.request_b)}** kuralını taşıyor. Aşağıdaki adaylar bu karşılaştırma için elle yazılmış örneklerdir.` },
          { caption: `A adayı ${trx(AI.candidate_a)}: kodda ${AI.invented_limit_minutes} yazıyor. Kimse ${AI.invented_limit_minutes} istemedi; istekte sayı yoktu, sayıyı aday koydu. Onu değerlendirecek bir ölçüt de yok.` },
          { caption: `B adayı ${trx(AI.candidate_b)}: \`${DUR.min} <= duration <= ${DUR.max}\`. Kesin istek, adayı kuralla satır satır karşılaştırmayı kolaylaştırdı.` },
          { caption: `Kesin bir istek yine de konuyu kapatmaz. Aynı R-02 için 13. haftadan bir aday daha: akıcı bir açıklama, “${trx(W13.explanation_claims)}”, ve şu kod: \`30 <= duration < 120\`. Açıklama “sınırlar dâhil” diyor; kod öyle değil.` },
          { caption: `Kararı bağımsız örnek veriyor: **${W13.counterexample_minutes} dakika kabul edilmeli**. B adayı kabul ediyor; akıcı aday reddediyor. R-02 ile uyuşan, B adayı.` },
          { caption: `Kesin bir gereksinim taslağı kontrol edilebilir kılar; ama kontrolün yine de yapılması gerekir. Kural bağımsız bir değerlendirmeyi mümkün kıldı, ${W13.counterexample_minutes} dakikalık örnek de o değerlendirmeyi yaptı.`, principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-rows:170px minmax(0,1fr);gap:16px;' });
      // ---- ruler
      const W = 1264, H = 170, x0 = 70, x1 = 1200, maxMin = 150;
      const mx = (m) => x0 + (x1 - x0) * m / maxMin;
      const svg = window.VC.svg(W, H, { label: 'Dakika cinsinden rezervasyon süresi cetveli: kabul edilen bant ve örnek istekler', uid: (x) => api.uid(x) });
      const ly = 112;
      svg.appendChild(text(x0, 24, 'İstenen süre, dakika', { class: 'n-kind' }));
      h.band120 = s('rect', { class: 'rv', 'data-cond': 'rule-120,assistant-drafts', 'data-show-from': '1', x: mx(DUR.min), y: ly - 26, width: mx(DUR.max) - mx(DUR.min), height: 52, rx: 8, fill: 'var(--ok-fill)', stroke: 'var(--ok)', 'stroke-width': 2.5 });
      h.band90 = s('rect', { class: 'rv', 'data-cond': 'variant-90', 'data-show-from': '0', x: mx(DUR.min), y: ly - 26, width: mx(V90.cases[1].minutes) - mx(DUR.min), height: 52, rx: 8, fill: 'var(--warn-fill)', stroke: 'var(--warn)', 'stroke-width': 2.5, 'stroke-dasharray': '10 7' });
      svg.append(h.band120, h.band90);
      svg.appendChild(s('line', { x1: x0, y1: ly, x2: x1, y2: ly, stroke: 'var(--line-strong)', 'stroke-width': 3 }));
      for (let m = 0; m <= maxMin; m += 30) {
        svg.appendChild(s('line', { x1: mx(m), y1: ly - 8, x2: mx(m), y2: ly + 8, stroke: 'var(--line-strong)', 'stroke-width': 2 }));
        svg.appendChild(text(mx(m), ly + 34, String(m), { class: 'n-sub', 'text-anchor': 'middle', style: 'font-size:18px' }));
      }
      const bandLabel = (cond, hi, kind, from) => { const t = text((mx(DUR.min) + mx(hi)) / 2, ly + 6, `kabul: ${DUR.min}–${hi}`, { class: 'rv n-label', 'data-cond': cond, 'data-show-from': String(from), 'text-anchor': 'middle', style: `font-size:19px;fill:var(--${kind})` }); svg.appendChild(t); return t; };
      bandLabel('rule-120,assistant-drafts', DUR.max, 'ok', 1); bandLabel('variant-90', V90.cases[1].minutes, 'warn', 0);
      /** A request pin: a marker on the ruler with its minutes above; colored once its verdict is revealed. */
      h.pins = {};
      const pin = (m, cond, from, verdictFrom, valid, dy) => {
        const g = s('g', { class: 'rv rv--rise', 'data-cond': cond, 'data-show-from': String(from) });
        const py = ly - 30 - (dy || 0);
        g.appendChild(s('path', { d: `M${mx(m)},${ly - 6} l-9,-16 h18 z`, fill: 'var(--text)', class: 'pin-head' }));
        g.appendChild(s('line', { x1: mx(m), y1: py + 8, x2: mx(m), y2: ly - 22, stroke: 'var(--text)', 'stroke-width': 2, class: 'pin-line' }));
        g.appendChild(text(mx(m), py, String(m), { class: 'n-label pin-text', 'text-anchor': 'middle', style: 'font-size:22px' }));
        svg.appendChild(g);
        h.pins[`${cond}:${m}`] = { g, verdictFrom, valid };
        api.cue(g, `pin-${cond.split(',')[0]}-${m}`);
        return g;
      };
      pin(29, 'rule-120', 0, 2, false, 0); pin(30, 'rule-120', 0, 2, true, 28); pin(120, 'rule-120', 0, 2, true, 0); pin(121, 'rule-120', 0, 2, false, 28);
      pin(89, 'variant-90', 1, 1, true, 0); pin(90, 'variant-90', 1, 1, true, 28); pin(91, 'variant-90', 1, 1, false, 56); pin(120, 'variant-90', 1, 1, false, 0);
      pin(29, 'variant-90', 2, 2, false, 0); pin(30, 'variant-90', 2, 2, true, 28);
      pin(AI.invented_limit_minutes, 'assistant-drafts', 1, 99, false, 0); pin(120, 'assistant-drafts', 4, 4, true, 0);
      h.invented = badge({ x: mx(AI.invented_limit_minutes) + 30, y: 52, label: `${AI.invented_limit_minutes}: A adayı uydurdu`, kind: 'bad', anchor: 'start', cls: 'rv rv--rise' });
      h.invented.setAttribute('data-cond', 'assistant-drafts'); h.invented.setAttribute('data-show-from', '1');
      svg.appendChild(h.invented);
      h.restored = badge({ x: mx(DUR.max) + 30, y: 52, label: `yeniden ${trx(V90.restore)}`, kind: 'ok', anchor: 'start', cls: 'rv rv--rise' });
      h.restored.setAttribute('data-cond', 'variant-90'); h.restored.setAttribute('data-show-from', '2');
      svg.appendChild(h.restored);
      wrap.appendChild(svg); api.cue(svg, 'ruler');
      // ---- lower area, baseline and variant: rule card + widget on the left, examples on the right
      const lower = el('div', { 'data-cond': 'rule-120,variant-90', style: 'display:grid;grid-template-columns:600px minmax(0,1fr);gap:24px;min-height:0;align-items:start' });
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' });
      h.ruleCard = el('div', reveal({ class: 'card rv rv--rise', 'data-show-from': '1', style: 'padding:12px 18px;display:flex;flex-direction:column;gap:8px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:0;display:flex;gap:10px;align-items:center' }, [(h.ruleTitle = el('span', {}, 'Kural R-02')), (h.ruleTag = el('span', { class: 'example-tag' }, 'örnek varsayım'))]),
        (h.ruleText = el('p', { style: 'font-size:22px;font-weight:600;font-family:var(--font-display);line-height:1.25' }, '')),
        el('dl', reveal({ class: 'rv', 'data-cond': 'rule-120', 'data-show-from': '3', style: 'display:grid;grid-template-columns:max-content 1fr;gap:3px 14px;margin:2px 0 0;font-size:17px;line-height:1.28' }), [
          el('dt', { class: 'muted', style: 'margin:0' }, 'Kim'), el('dd', { style: 'margin:0' }, trx(OB.rule_parts.actor)),
          el('dt', { class: 'muted', style: 'margin:0' }, 'Koşul'), el('dd', { style: 'margin:0' }, trx(OB.rule_parts.condition)),
          el('dt', { class: 'muted', style: 'margin:0' }, 'Beklenen'), el('dd', { style: 'margin:0' }, trx(OB.rule_parts.expected)),
          el('dt', { class: 'muted', style: 'margin:0' }, 'Ret'), el('dd', { style: 'margin:0' }, trx(OB.rule_parts.rejection)),
        ]),
      ]);
      api.cue(h.ruleCard, 'rule');
      const slider = el('div', { style: 'position:relative;height:34px;margin:4px 0 0' }, [
        el('div', { style: 'position:absolute;left:0;right:0;top:16px;height:6px;border-radius:3px;background:var(--line-strong)' }),
        el('div', { style: 'position:absolute;left:20%;width:60%;top:16px;height:6px;border-radius:3px;background:var(--accent)' }),
        el('div', { style: 'position:absolute;left:20%;top:8px;width:22px;height:22px;border-radius:50%;background:var(--accent-strong);margin-left:-11px' }),
        el('div', { style: 'position:absolute;left:80%;top:8px;width:22px;height:22px;border-radius:50%;background:var(--accent-strong);margin-left:-11px' }),
        el('span', { class: 'muted', style: 'position:absolute;left:20%;top:-4px;transform:translateX(-50%);font-size:15px' }, String(DUR.min)),
        el('span', { class: 'muted', style: 'position:absolute;left:80%;top:-4px;transform:translateX(-50%);font-size:15px' }, String(DUR.max)),
      ]);
      h.widget = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'rule-120', 'data-show-from': '4', style: 'padding:8px 16px 8px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:0;display:flex;gap:10px;align-items:center;flex-wrap:wrap;font-size:17px' }, [`Önerilen bir ekran: ${trx(OB.widget.proposal)}`, chip('bir çözüm, gereksinim değil', 'violet', { style: 'font-size:14px' })]),
        slider,
        el('p', { class: 'muted', style: 'font-size:16px;line-height:1.3' }, upper1(trx(OB.widget.note)) + '.'),
      ]);
      api.cue(h.widget, 'widget');
      left.append(h.ruleCard, h.widget);
      const exRow = (m, cond, from, hi, focusAt, note) => ({ attrs: { class: 'rv', 'data-cond': cond, 'data-show-from': String(from), 'data-focus-at': focusAt || '' }, cells: { req: `${m} dakika`, rule: (durValid(m, hi) ? `${DUR.min}–${hi} aralığında` : (m < DUR.min ? `${DUR.min} dakikadan kısa` : `${hi} dakikadan uzun`)) + (note ? ` (${note})` : ''), out: verdict(durValid(m, hi)) } });
      const rows = [
        ...SHOWN.map((m) => exRow(m, 'rule-120', 2, DUR.max, '2')),
        { attrs: { class: 'rv', 'data-cond': 'rule-120', 'data-show-from': '5', 'data-focus-at': '5' }, cells: { req: `başlangıç ${OB.invalid_shape.start}, bitiş ${OB.invalid_shape.end}`, rule: 'bitiş başlangıçtan sonra değil: süre kararı değil, biçim kuralı', out: verdict(false, '', 'reddedildi: biçimi bozuk aralık') } },
        ...V90.cases.map((c) => exRow(c.minutes, 'variant-90', 1, V90.cases[1].minutes, '1')),
        exRow(120, 'variant-90', 1, V90.cases[1].minutes, '1', `${DUR.max} sınırıyla kabul edilirdi`),
        exRow(29, 'variant-90', 2, V90.cases[1].minutes, '2', 'değişmedi'), exRow(30, 'variant-90', 2, V90.cases[1].minutes, '2', 'değişmedi'),
      ];
      h.examples = table({ caption: 'Örnekler: istek, kuralın söylediği, ekranın gösterdiği', cls: 'data-table--compact', columns: [{ key: 'req', label: 'İstek', cls: 'col-req' }, { key: 'rule', label: 'Kural' }, { key: 'out', label: 'Ekran', cls: 'col-out' }], rows });
      h.examples.querySelectorAll('th.col-req').forEach((th) => { th.style.width = '150px'; });
      h.examples.querySelectorAll('th.col-out').forEach((th) => { th.style.width = '210px'; });
      api.cue(h.examples, 'examples');
      lower.append(left, el('div', { style: 'min-width:0' }, h.examples));
      wrap.appendChild(lower);
      // ---- lower area, AI beat: two requests, three candidates, one deciding example
      const ai = el('div', { 'data-cond': 'assistant-drafts', style: 'display:grid;grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:auto auto;gap:10px 18px;min-height:0;align-content:start' });
      const reqCard = (title, body, kind) => el('div', { class: `callout callout--${kind}`, style: 'font-size:18px;padding:6px 12px;line-height:1.3' }, [el('b', {}, `${title}: `), body]);
      const candCard = (title, code, from, tagText, tagKind) => el('div', reveal({ class: 'card rv rv--rise', 'data-show-from': String(from), style: 'padding:10px 14px;display:flex;flex-direction:column;gap:8px;min-width:0' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:0;display:flex;gap:8px;align-items:center;flex-wrap:wrap' }, [title, chip(tagText, tagKind, { style: 'font-size:14px;white-space:normal' })]),
        codeBlock(trx(code), { style: 'margin:0;font-size:15px;line-height:1.3;padding:6px 10px;white-space:pre-wrap;word-break:break-word' }),
      ]);
      h.candA = candCard('A adayı', AI.candidate_a_code, 1, `${trx(AI.candidate_a)}`, 'bad');
      h.candB = candCard('B adayı', AI.candidate_b_code, 2, trx(AI.candidate_b), 'ok');
      h.candX = candCard('Bir aday daha (13. hafta)', EXCLUSIVE.code, 3, `“sınırlar dâhil” diyor; kodda ${W13.counterexample_minutes} hariç`, 'warn');
      api.cue(h.candA, 'candidate-a'); api.cue(h.candB, 'candidate-b'); api.cue(h.candX, 'candidate-exclusive');
      const colA = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, [reqCard('A isteği', `“${trx(AI.request_a)}”`, 'bad'), h.candA]);
      const colB = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, [reqCard('B isteği', `${trx(AI.request_b)}: sınırlar dâhil ${DUR.min}–${DUR.max}`, 'ok'), h.candB]);
      const colX = el('div', { style: 'display:flex;flex-direction:column;gap:10px;min-width:0' }, [el('div', reveal({ class: 'rv callout callout--accent', 'data-show-from': '3', style: 'font-size:18px;padding:6px 12px;line-height:1.3' }), [el('b', {}, 'Aynı B isteği, '), 'farklı bir taslak']), h.candX]);
      api.cue(colA, 'request-a'); api.cue(colB, 'request-b');
      const judged = table({ captionHidden: 'R-02 için belirleyici örnekler', cls: 'data-table--compact', columns: [{ key: 'm', label: 'İstek' }, { key: 'exp', label: 'R-02 ne bekler?' }, { key: 'b', label: 'B adayı' }, { key: 'x', label: 'Akıcı aday' }],
        rows: AI.judged_cases.map((c) => ({ attrs: { class: 'rv', 'data-show-from': '4', 'data-focus-at': c.minutes === W13.counterexample_minutes ? '4-5' : '' }, cells: { m: `${c.minutes} dakika`, exp: verdict(c.expected, 'kabul', 'ret'), b: [okMark(c.candidate_b === c.expected), c.candidate_b ? 'kabul ediyor' : 'reddediyor'], x: [okMark(c.exclusive_candidate === c.expected), c.exclusive_candidate ? 'kabul ediyor' : 'reddediyor'] } })) });
      api.cue(judged, 'judged');
      const judgedWrap = el('div', reveal({ class: 'rv rv--rise', 'data-show-from': '4', style: 'grid-column:1 / -1' }), judged);
      ai.append(colA, colB, colX, judgedWrap);
      wrap.appendChild(ai);
      stage.appendChild(wrap);
      return h;
    },
    render(h, view) {
      const st = view.state, c = view.conditionId;
      const hi = c === 'variant-90' ? V90.cases[1].minutes : DUR.max;
      h.ruleTitle.textContent = c === 'variant-90' ? 'Kural R-02 · geçici varyant' : 'Kural R-02';
      h.ruleTag.textContent = c === 'variant-90' ? 'yalnızca karşılaştırma' : 'örnek varsayım';
      h.ruleText.textContent = `Bir rezervasyon sınırlar dâhil en az ${DUR.min}, en çok ${hi} dakika sürer.`;
      h.ruleCard.style.borderColor = c === 'variant-90' ? 'var(--warn)' : '';
      if (c === 'variant-90') h.ruleCard.classList.add('is-shown');
      Object.entries(h.pins).forEach(([key, p]) => {
        const [cond] = key.split(':');
        const decided = cond === c && st >= p.verdictFrom;
        const color = decided ? `var(--${p.valid ? 'ok' : 'bad'})` : 'var(--text)';
        p.g.querySelector('.pin-head').setAttribute('fill', color);
        p.g.querySelector('.pin-line').setAttribute('stroke', color);
        p.g.querySelector('.pin-text').style.fill = color;
      });
    },
    print: [
      { title: 'Kural, dört parçası ve iki uçtaki örnekler', condition: 'rule-120', state: 5, note: `Dört parçasıyla R-02: kim (${trx(OB.rule_parts.actor)}); koşul (${trx(OB.rule_parts.condition)}); beklenen (${trx(OB.rule_parts.expected)}); ret (${trx(OB.rule_parts.rejection)}). Örnekler: ${SHOWN.map((m) => `${m} ${durValid(m, DUR.max) ? 'kabul' : 'ret'}`).join(', ')}; başlangıç ${OB.invalid_shape.start}, bitiş ${OB.invalid_shape.end}: ${trx(OB.invalid_shape.outcome)}. Kaydırıcı bir çözümdür, gereksinim değil.` },
      { title: `Geçici ${V90.cases[1].minutes} dakika varyantı, yalnızca karşılaştırma için`, condition: 'variant-90', state: 2, note: `Yalnızca üst sınır değişiyor: ${V90.cases.map((x) => `${x.minutes} ${x.valid ? 'kabul' : 'ret'}`).join(', ')}; ${DUR.max} artık ret; 29 ve 30 değişmedi. Sonunda asıl kural geri yükleniyor: ${trx(V90.restore)}.` },
      { title: 'Bir asistana iki istek, üç aday, tek bir belirleyici örnek', condition: 'assistant-drafts', state: 5, principle: true, note: `A isteğinden (“${trx(AI.request_a)}”) gelen aday ${trx(AI.candidate_a)}; B isteğinden (${trx(AI.request_b)}) gelen aday ${trx(AI.candidate_b)}; aynı istek için üçüncü bir aday “${trx(W13.explanation_claims)}” diye açıklıyor, ama üst ucu dışarıda bırakan bir sınır kodluyor. Kararı ${W13.counterexample_minutes} dakikalık örnek veriyor. Adaylar elle yazılmış örneklerdir, canlı bir asistanın çıktısı değildir.` },
    ],
  };

  // =====================================================================
  // SCENE 4 · quality-with-conditions (Bridge)
  // =====================================================================
  const QC = A['w02/quality-with-conditions'];
  const LAT = F.latency;
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const nearestRank = (values, p) => { const o = values.slice().sort((a, b) => a - b); return o[Math.ceil(p * o.length) - 1]; };
  const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length;
  const NLAT = LAT.A.length;
  const P95 = { A: nearestRank(LAT.A, 0.95), B: nearestRank(LAT.B, 0.95) };
  const MEAN = { A: mean(LAT.A), B: mean(LAT.B) };
  const KP = QC.keyboard_path;
  const qualityWithConditions = {
    id: 'quality-with-conditions', role: 'bridge',
    heading: '“Hızlı” demek için bir iş yükü ve bir ölçüm sınırı gerekir',
    lead: `Bir arama ${fmt(LAT.A[0])} milisaniyede yanıtlandı. Bu, hizmetin hızlı olduğunu kanıtlar mı? Sayının bir anlam taşıması için kalite gereksinimine üç şey daha gerekir.`,
    principle: 'Bir kalite gereksinimi için gözlemlenebilir bir kabul, bir ölçüm sınırı ve belirtilmiş koşullar gerekir.',
    principleShort: 'İş yükü, ölçüm sınırı ve eşik yoksa “hızlı” hiçbir şey ifade etmez.',
    conditions: [
      { id: 'one-user', baseline: true, label: `Başlangıç: ${trx(QC.workloads[0].label)} (örnek değerler)`, short: 'Tek kullanıcı',
        states: [
          { prompt: { question: `Bir arama ${fmt(LAT.A[0])} ms sürdü. Hizmet hızlı mı?`, options: ['Evet: saniyenin beşte biri hızlıdır', 'Yalnızca o tek arama hızlıydı', 'Yalnızca belirtilen koşullarda'] }, caption: 'Tek bir sayı, hiç koşul yok. Neyin üzerinde ölçüldüğünü görmek için İleri\'ye basın.' },
          { caption: `Sayının arkasındaki örneklem: tek bir kişinin yaptığı ${NLAT} arama; hepsi ${fmt(LAT.A[0])} ms içinde yanıtlandı. Ortalama ${fmt(MEAN.A)} ms. Başka insanlar, başka veriler ya da yoğun bir saat hakkında hiçbir şey söylemiyor.` },
          { caption: `Gereksinim, ${ruleIntro('Q-01', 'hedefi')}: **${QC.concurrent_users} eş zamanlı kullanıcı** altında arama yanıt süresinin **95. yüzdeliği** en çok **${QC.p95_ms_max} ms** olmalı; ölçüm yeri **${trx(QC.boundary)}**. Bu ders için yazılmış bir hedef, evrensel bir standart değil.` },
          { caption: `Ölçüleni, iddia edilenle karşılaştırın. Ölçüm: tek kullanıcı. Hedef: ${QC.concurrent_users} kullanıcı. Örneklem şimdilik Q-01 hakkında hiçbir şey söylemiyor; başka bir sorunun kanıtı.` },
          { caption: `Ölçüm sınırı: ölçülen aralık, arama API'si ve depolamasıdır. Tarayıcı ve ağ bunun dışındadır. Kullanıcının yaşadığı toplam süre bu sayıdan uzundur; gereksinim hangi aralığı kastettiğini söyler.` },
          { caption: `Diğer mühendislerin kullandığı adlar: ${QC.vocabulary.standard}, yanıt süresini **${trx(QC.vocabulary.rows[0].characteristic)}**, klavyeyle tamamlamayı ise **${trx(QC.vocabulary.rows[1].characteristic)}** altında ele alır. Aynı fikirler, ortak sözcükler.` },
          { caption: `Eşik, yüzdelik, iş yükü, ölçüm sınırı. Birini çıkarın, “hızlı” yeniden bir histen ibaret kalır.`, principle: true },
        ] },
      { id: 'fifty-users', label: `Değişiklik: ${trx(QC.workloads[1].label)}; aynı hedef, aynı kod (örnek değerler)`, short: 'Elli kullanıcı',
        states: [
          { caption: `Yalnızca iş yükü değişiyor: ${QC.concurrent_users} eş zamanlı kullanıcı. Kod aynı, hedef aynı. Örneklenen ${NLAT} yanıt: ${LAT.B.filter((v) => v === 100).length} tanesi ${fmt(100)} ms, ${LAT.B.filter((v) => v === 1100).length} tanesi ${fmt(1100)} ms.` },
          { caption: `Ortalama yine ${fmt(MEAN.B)} ms, tam önceki gibi. En yakın sıra yöntemiyle p95, yani sıralanmış ${Math.ceil(0.95 * NLAT)}. değer, **${fmt(P95.B)} ms**: ${QC.p95_ms_max} ms sınırının üzerinde. Belirtilen iş yükünde Q-01 **karşılanmıyor**.` },
          { caption: 'Ortalama iki yavaş yanıtı gizledi; koşullarıyla birlikte yüzdelik gizlemedi. Farkı görünür kılan, iş yükünü belirtmek oldu.', principle: true },
        ] },
      { id: 'keyboard-path', label: 'Değişiklik: farklı bir kalite, R-05 kuralı: rezervasyonu yalnızca klavyeyle tamamlamak', short: 'Klavye yolu',
        states: [
          { caption: 'Her kalite bir sayı değildir. R-05, temel işin klavyeyle ve kişinin algılayabildiği durum bilgisiyle tamamlanıp tamamlanamadığını sorar. Yolu İleri ile izleyin.' },
          { caption: `**${KP.steps[0].key}** → odak halkası şurada: ${trx(KP.steps[0].lands)}. Ulaşılabilir.` },
          { caption: `**${KP.steps[1].key}** → ${trx(KP.steps[1].lands)}. Ulaşılabilir.` },
          { caption: `**${KP.steps[2].key}** → ${trx(KP.steps[2].lands)}. Ulaşılabilir: gerçek bir düğme.` },
          { caption: `**${KP.steps[3].key}** → ${trx(KP.steps[3].lands)}. Anlaşılır: sonuç, renge bakmadan algılanıyor.` },
          { caption: `Buradaki kabul kategoriktir: **${KP.acceptance.reachable ? 'ulaşılabilir' : 'ulaşılamaz'} ve ${KP.acceptance.understandable ? 'anlaşılır' : 'anlaşılmaz'}**; evet ya da hayır. Kabulü Q-01 için bir sayı, R-05 için bir sonuç belirler. İkisi de gözlemlenebilir.`, principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:600px minmax(0,1fr);gap:24px;align-items:start' });
      const left = el('div', { style: 'display:grid;min-height:0' });
      const edges = Array.from({ length: 13 }, (_, i) => i * 100);
      h.chartA = histogram({ values: LAT.A, unit: trx(LAT.unit), binEdges: edges, title: `${upper1(trx(QC.workloads[0].label).split(';')[0])} · n = ${NLAT}`, width: 560, height: 300, color: '--accent', maxY: 22, stepSize: 200 });
      h.chartB = histogram({ values: LAT.B, unit: trx(LAT.unit), binEdges: edges, title: `${upper1(trx(QC.workloads[1].label).split(';')[0])} · n = ${NLAT}`, width: 560, height: 300, color: '--violet', maxY: 22, stepSize: 200 });
      // the shell's value table writes 1,100; Turkish groups thousands with a point
      [h.chartA, h.chartB].forEach((c) => c.table.querySelectorAll('tbody th, tbody td').forEach((n) => { n.textContent = n.textContent.replace(/,/g, '.'); }));
      const chartBox = (hist, key, cond, from) => {
        const c = el('div', reveal({ class: 'card rv rv--scale', 'data-cond': cond, 'data-show-from': String(from), style: 'grid-area:1 / 1;padding:10px 12px;display:flex;flex-direction:column;gap:6px;align-items:center;align-self:start' }), [
          hist.canvas,
          el('div', { class: 'small muted', style: 'align-self:stretch;display:flex;justify-content:space-between;gap:12px' }, [el('span', {}, `ortalama ${fmt(MEAN[key])} ms`), (h[`stat${key}`] = el('span', {}, ''))]),
          el('p', { class: 'muted', style: 'font-size:15px;line-height:1.3;align-self:stretch' }, [el('span', { class: 'example-tag' }, 'örnek değerler'), ` ${upper1(trx(QC.samples_note))}. En yakın sıra yöntemiyle p95: sorted[ceil(0.95 × n) − 1].`]),
          el('div', { style: 'align-self:stretch' }, hist.table),
        ]);
        api.cue(c, `chart-${key.toLowerCase()}`);
        return c;
      };
      h.boxA = chartBox(h.chartA, 'A', 'one-user', 1);
      h.boxB = chartBox(h.chartB, 'B', 'fifty-users', 0);
      // keyboard path: a booking screen with a focus ring and the keys pressed
      const room = field('Oda listesi', ROOM, { 'data-focus-at': '1' });
      const time = field('Saat alanları', `${CASE.booking.start}–${CASE.booking.end}`, { 'data-focus-at': '2' });
      const reserve = el('button', { type: 'button', class: 'btn-reserve', tabindex: '-1', 'aria-disabled': 'true', 'data-focus-at': '3-4' }, 'Rezerve et');
      const done = status('ok', `Onaylandı: ${ROOM}, ${CASE.booking.start}–${CASE.booking.end}`, 'Durum mesajı duyurulur (canlı bölge).', reveal({ class: 'rv status status--ok', 'data-show-from': '4' }));
      h.keys = el('div', { class: 'keys', style: 'display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-height:40px;font-size:19px;color:var(--text-muted)' }, [el('span', {}, 'Basılan tuşlar:')]);
      const screen = browser({ who: `${ARI.name} · yalnızca klavye`, label: 'Klavyeyle kullanılan rezervasyon ekranı', body: [room, time, reserve, done, h.keys] });
      screen.setAttribute('data-cond', 'keyboard-path'); screen.style.cssText = 'grid-area:1 / 1;align-self:start;width:560px';
      api.cue(screen, 'screen');
      left.append(h.boxA, h.boxB, screen);
      // right column
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' });
      const q01 = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'one-user', 'data-show-from': '2', style: 'padding:12px 16px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:6px;display:flex;gap:10px;align-items:center' }, ['Gereksinim Q-01', el('span', { class: 'example-tag' }, 'örnek varsayım')]),
        el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px' }, [chip(`eşik: p95 ≤ ${QC.p95_ms_max} ms`, 'warn'), chip(`iş yükü: ${QC.concurrent_users} eş zamanlı kullanıcı`, 'warn'), chip(`ölçüm sınırı: ${trx(QC.boundary)}`, 'warn')]),
        el('p', { class: 'muted', style: 'font-size:17px;line-height:1.3' }, 'Bu ders için yazılmış bir hedef; evrensel bir hizmet standardı değil.'),
      ]);
      api.cue(q01, 'q01');
      const q01Other = q01.cloneNode(true); q01Other.setAttribute('data-cond', 'fifty-users,keyboard-path'); q01Other.setAttribute('data-show-from', '0'); q01Other.removeAttribute('data-cue-target');
      api.cue(q01Other, 'q01-again');
      h.measured = el('div', reveal({ class: 'rv rv--rise callout', 'data-cond': 'one-user', 'data-show-from': '3', style: 'font-size:19px;padding:8px 14px;line-height:1.3' }), [el('b', {}, 'Ölçülen: '), 'tek kullanıcı. ', el('b', {}, 'İddia edilen: '), `${QC.concurrent_users} kullanıcı. `, chip('henüz Q-01 için kanıt değil', 'bad', { style: 'font-size:15px' })]);
      api.cue(h.measured, 'measured');
      h.verdict = el('div', reveal({ class: 'rv rv--rise callout callout--bad', 'data-cond': 'fifty-users', 'data-show-from': '1', style: 'font-size:19px;padding:8px 14px;line-height:1.3' }), [el('b', {}, `p95 = ${fmt(P95.B)} ms `), `${QC.concurrent_users} kullanıcıda: ${QC.p95_ms_max} ms sınırının üzerinde. `, chip('Q-01 karşılanmıyor', 'bad', { style: 'font-size:15px' }), el('span', { class: 'muted' }, ` Ortalama yine ${fmt(MEAN.B)} ms.`)]);
      api.cue(h.verdict, 'verdict');
      // boundary span
      const SPAN = QC.boundary_span;
      const sw = 640, sh = 120;
      const span = window.VC.svg(sw, sh, { label: 'Yanıt süresinin ölçüldüğü yer: arama API\'si ve depolama; tarayıcı ya da ağ değil', uid: (x) => api.uid(`span-${x}`) });
      const bxw = 140, gap = 20, sx0 = 10;
      SPAN.forEach((p, i) => {
        const x = sx0 + i * (bxw + gap);
        const n = node({ x, y: 34, w: bxw, h: 56, label: trx(p.label), cls: p.measured ? 'is-focus' : '' });
        if (!p.measured) n.classList.add('dm', 'is-dim');
        span.appendChild(n);
        if (i) span.appendChild(arrow(span, { from: { x: x - gap + 2, y: 62 }, to: { x: x - 2, y: 62 }, kind: p.measured ? 'warn' : 'default' }));
      });
      const mx0 = sx0 + 2 * (bxw + gap), mx1 = sx0 + 4 * (bxw + gap) - gap;
      span.appendChild(s('line', { x1: mx0, y1: 108, x2: mx1, y2: 108, stroke: 'var(--warn)', 'stroke-width': 3 }));
      span.appendChild(text((mx0 + mx1) / 2, 22, 'ölçülen aralık: hizmet sınırı', { class: 'n-sub', 'text-anchor': 'middle', style: 'fill:var(--warn);font-weight:700;font-size:16px' }));
      span.appendChild(text(sx0 + bxw + gap / 2, 112, 'kullanıcının yaşadığı süre daha uzun', { class: 'n-sub', 'text-anchor': 'middle', style: 'font-size:15px' }));
      h.spanCard = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'one-user,fifty-users', 'data-show-from': '4', style: 'padding:8px 12px' }), span);
      api.cue(h.spanCard, 'boundary');
      const vocab = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'one-user', 'data-show-from': '5', style: 'padding:10px 16px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:4px' }, `Standart terimler · ${QC.vocabulary.standard}`),
        el('dl', { style: 'display:grid;grid-template-columns:max-content 1fr;gap:2px 14px;margin:0;font-size:18px;line-height:1.3' }, QC.vocabulary.rows.flatMap((r) => [el('dt', { class: 'muted', style: 'margin:0' }, trx(r.quality)), el('dd', { style: 'margin:0;font-weight:600' }, trx(r.characteristic))])),
        el('p', { class: 'muted', style: 'font-size:15px;margin-top:6px' }, `Kaynak: ${QC.vocabulary.source}, ${QC.vocabulary.standard}.`),
      ]);
      api.cue(vocab, 'vocabulary');
      const kbCard = el('div', { class: 'card', 'data-cond': 'keyboard-path', style: 'padding:10px 16px;display:flex;flex-direction:column;gap:6px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:2px' }, `Klavye yolu, ${KP.rule}`),
        ...KP.steps.map((st, i) => el('div', reveal({ class: 'rv', 'data-show-from': String(i + 1), 'data-focus-at': String(i + 1), style: 'display:flex;gap:10px;align-items:center;font-size:19px;padding:4px 8px;border-radius:8px' }), [kbd(st.key), el('span', {}, `→ ${trx(st.lands)}`)])),
      ]);
      api.cue(kbCard, 'keyboard-steps');
      const acceptance = table({ caption: 'İki gereksinim, iki tür kabul', cls: 'data-table--compact', columns: [{ key: 'r', label: 'Gereksinim' }, { key: 'a', label: 'Kabul koşulu' }, { key: 'k', label: 'Tür' }], rows: [
        { cells: { r: 'Q-01 arama yanıtı', a: `hizmet sınırında, ${QC.concurrent_users} kullanıcıyla p95 ≤ ${QC.p95_ms_max} ms`, k: chip('sayısal', 'accent', { style: 'font-size:15px' }) } },
        { cells: { r: 'R-05 klavyeyle tamamlama', a: `${trx(QC.qualitative_acceptance.acceptance)}`, k: chip('kategorik', 'violet', { style: 'font-size:15px' }) } },
      ] });
      h.acceptCard = el('div', reveal({ class: 'rv rv--rise', 'data-cond': 'keyboard-path', 'data-show-from': '5' }), acceptance);
      api.cue(h.acceptCard, 'acceptance');
      right.append(q01, q01Other, h.measured, h.verdict, h.spanCard, vocab, kbCard, h.acceptCard);
      wrap.append(left, right);
      stage.appendChild(wrap);
      h.room = room; h.time = time; h.reserve = reserve;
      h.ready = new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return h;
    },
    render(h, view) {
      const c = view.conditionId, st = view.state;
      const markersA = st >= 1 && c === 'one-user' ? [{ x: MEAN.A, label: `ortalama ${fmt(MEAN.A)} ms`, color: '--warn', dash: [6, 4], dy: 4 }] : [];
      const markersB = [];
      if (c === 'fifty-users') {
        markersB.push({ x: MEAN.B, label: `ortalama ${fmt(MEAN.B)} ms`, color: '--warn', dash: [6, 4], dy: 4 });
        if (st >= 1) markersB.push({ x: P95.B, label: `p95 ${fmt(P95.B)} ms`, color: '--bad', dy: 30, align: 'right' });
      }
      h.chartA.update(markersA); h.chartB.update(markersB);
      h.statA.textContent = c === 'one-user' && st >= 1 ? `p95 ${fmt(P95.A)} ms` : '';
      h.statB.textContent = c === 'fifty-users' && st >= 1 ? `p95 ${fmt(P95.B)} ms` : '';
      h.statB.className = c === 'fifty-users' && st >= 1 ? 'bad' : 'small muted';
      if (c === 'keyboard-path') {
        const keys = KP.steps.slice(0, Math.min(KP.steps.length, st)).map((x) => x.key);
        h.keys.replaceChildren(el('span', {}, 'Basılan tuşlar:'), ...(keys.length ? keys.map((k) => kbd(k)) : [el('span', { class: 'muted' }, 'henüz yok')]));
        h.reserve.classList.toggle('is-focus', st === 3 || st === 4);
      }
    },
    print: [
      { title: 'Tek bir sayı, sonra eşiği, iş yükü ve ölçüm sınırıyla gereksinim', condition: 'one-user', state: 5, note: `Q-01: ${QC.concurrent_users} eş zamanlı kullanıcıyla p95 ≤ ${QC.p95_ms_max} ms; ölçüm yeri ${trx(QC.boundary)}; bu ders için yazılmış bir hedef. Tek kullanıcıyla alınan ${NLAT} yanıtlık örneklem (hepsi ${fmt(LAT.A[0])} ms) yalnızca açıklama amaçlıdır ve Q-01 hakkında hiçbir şey söylemez. Terimler: ${QC.vocabulary.rows.map((r) => `${lower1(trx(r.quality))}: ${trx(r.characteristic)}`).join('; ')} (${QC.vocabulary.standard}).` },
      { title: 'Elli kullanıcıyla aynı hedef: ortalama kuyruk ucunu gizler, yüzdelik gösterir', condition: 'fifty-users', state: 2, note: `${LAT.B.filter((v) => v === 100).length} yanıt 100 ms, ${LAT.B.filter((v) => v === 1100).length} yanıt ${fmt(1100)} ms: ortalama ${fmt(MEAN.B)} ms, en yakın sıra yöntemiyle p95 ${fmt(P95.B)} ms; ${QC.p95_ms_max} ms eşiğinin üzerinde. Bunlar gecikme verisinden örnek değerlerdir, bir yük testi değildir.` },
      { title: 'Kategorik bir kalite: R-05 kuralının klavye yolu', condition: 'keyboard-path', state: 5, principle: true, note: `${KP.steps.map((x) => `${x.key}: ${trx(x.lands)}`).join('; ')}. Sonuç ulaşılabilir ve anlaşılır olduğunda kabul edilir; evet ya da hayır.` },
    ],
  };

  // =====================================================================
  // SCENE 5 · acceptance-and-validation (Bridge)
  // =====================================================================
  const AV = A['w02/acceptance-and-validation'];
  const acceptanceAndValidation = {
    id: 'acceptance-and-validation', role: 'bridge',
    heading: 'Kesin bir gereksinim yine de yanlış şeyi tarif edebilir',
    lead: `Sistem ${AV.verification_cases[0].minutes} dakikalık üst sınırı kusursuz uyguluyor; ama biri ${AV.need.minutes} yerine ${AV.verification_cases[0].minutes} yazmış. Bunu hangi kontrol yakalar?`,
    principle: 'Hem sistemin tanımıyla uyuşup uyuşmadığını hem de tanımın ihtiyaçla uyuşup uyuşmadığını sorgulamalıyız.',
    principleShort: 'Sistemi yazılanla, yazılanı ihtiyaçla karşılaştırın.',
    conditions: [
      { id: 'verify-against-statement', baseline: true, label: 'Başlangıç: sistem, yazılı ifadesine göre kontrol ediliyor', short: 'Yazılanı kontrol et',
        states: [
          { prompt: { question: 'Sistemi yazılı ifadesine göre kontrol etmek, yazım hatasını yakalar mıydı?', options: ['Evet: kontroller davranışı yazılanla karşılaştırır', 'Hayır: sistem yazılanla uyuşuyor', 'Yalnızca biri ifadeyi yeniden okursa'] }, caption: `İhtiyaç, ifade, davranış. İhtiyaç hâlâ gizli. Kontrolleri çalıştırmak için İleri'ye basın.` },
          { caption: `Doğrulama: her kontrol davranışı ifadeyle karşılaştırır. **${AV.verification_cases.map((c) => `${c.minutes} ${short(c.system_does)}`).join(', ')}**: üçü de uyuşuyor. Sistem, ifadede yazılanın ta kendisi.` },
          { caption: `Şimdi ihtiyaç: ${ARI.name}, **${trx(AV.need.example)}** istedi; bu ${AV.need.minutes} dakika eder. Amaçlanan ifade şuydu: “${trx(AV.intended_statement)}” ${upper1(trx(AV.transcription))}. Uyuşmazlık ihtiyaç ile yazılan arasında, yani hiçbir kontrolün bakmadığı yerde.` },
          { caption: `Bir özellik eksiksiz teslim edilip yine de amaçlanan sonucu kaçırabilir: ${trx(AV.observed_behavior)}. Her rezervasyonu kısaltmak yazılı sınırı karşılar, ama işe yarar bir oturumu imkânsız kılar.` },
          { caption: `Bir tanımı kabul etmeden önce, önerilen davranışı somut bir paydaş örneğiyle karşılaştırın. Buradaki örnek ${AV.need.minutes} dakika; daha ilk okumada kalırdı.` },
          { caption: `${trx(AV.fairness)} Sahne bilerek başka hiçbir şeyi değiştirmiyor: tek bir yazım hatası yeter.` },
          { caption: `Bir değil, iki soru. Doğrulama (verification): ${lower1(trx(AV.questions.verification))} Geçerleme (validation): ${lower1(trx(AV.questions.validation))} Uygulamada ikisi karıştırılır; ikisi de gereklidir.`, principle: true },
        ] },
      { id: 'correct-the-requirement', label: 'Değişiklik: gerçekleştirim aynı; amaçlanan gereksinim düzeltiliyor', short: 'Yazılanı düzelt',
        states: [
          { caption: `İfade düzeltildi: **“${trx(AV.corrected_statement)}”** Gerçekleştirime dokunulmadı; ${AV.verification_cases[0].minutes} dakikadan uzun her şeyi hâlâ reddediyor.` },
          { caption: `Aynı kontrolleri yeniden çalıştırın: **${AV.after_correction.map((c) => `${c.minutes} dakika: ifadede ${short(c.statement_says)}, sistemde ${short(c.system_does)}`).join('; ')}**. Şimdi doğrulama açıkça başarısız oluyor ve düzeltmenin nereye yapılacağı belli.` },
          { caption: 'Yazılanı düzeltmek, uyuşmazlığı kontrollerin görebileceği yere taşıdı. Geçerleme tanımı düzeltti; şimdi gerçekleştirime doğrulama yön verecek.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);gap:18px;' });
      const strip = el('div', { style: 'display:grid;grid-template-columns:1fr 40px 1fr 40px 1fr;gap:8px;align-items:stretch' });
      const part = (title, kind, body, attrs) => el('div', Object.assign({ class: 'card', style: `padding:12px 16px;display:flex;flex-direction:column;gap:6px;border-color:var(--${kind})` }, attrs || {}), [el('div', { class: 'card-title', style: `margin-bottom:0;color:var(--${kind})` }, title), ...body]);
      const arrowEl = () => el('div', { 'aria-hidden': 'true', style: 'display:flex;align-items:center;justify-content:center;font-size:34px;color:var(--text-soft)' }, '→');
      h.needHidden = el('div', { class: 'card', 'data-cond': 'verify-against-statement', 'data-show-until': '1', style: 'padding:12px 16px;display:flex;flex-direction:column;gap:6px;border-style:dashed' }, [el('div', { class: 'card-title', style: 'margin-bottom:0' }, 'İhtiyaç'), el('p', { class: 'muted', style: 'font-size:24px' }, '? henüz bakılmadı')]);
      h.needHidden.classList.add('rv');
      h.needCard = part('İhtiyaç', 'ok', [el('p', { style: 'font-size:21px;line-height:1.3' }, `${ARI.name} (${ARI.id}): ${trx(AV.need.example)}.`), el('p', { style: 'font-size:19px;color:var(--ok);font-weight:600;display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, [`${AV.need.minutes} dakika kabul edilmeli`, badgeHtml('ifadeyle uyuşmuyor', 'bad')])], reveal({ class: 'card rv rv--rise', 'data-show-from': '2' }));
      h.needCard.style.borderColor = 'var(--ok)';
      const needCell = el('div', { style: 'display:grid' }, [h.needHidden, h.needCard]);
      h.needHidden.style.gridArea = '1 / 1'; h.needCard.style.gridArea = '1 / 1';
      api.cue(needCell, 'need');
      h.statement = part('Yazılı ifade', 'warn', [(h.statementText = el('p', { style: 'font-size:23px;font-weight:600;font-family:var(--font-display);line-height:1.25' }, trx(AV.written_statement))), (h.statementNote = el('p', { class: 'muted', style: 'font-size:17px' }, ''))]);
      api.cue(h.statement, 'statement');
      h.behavior = part('Gözlenen davranış', 'accent', [el('p', { style: 'font-size:21px;line-height:1.3' }, upper1(trx(AV.observed_behavior)) + '.')]);
      api.cue(h.behavior, 'behavior');
      h.mismatch = el('div', reveal({ class: 'rv', 'data-cond': 'verify-against-statement', 'data-show-from': '2', style: 'grid-area:1 / 1;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;color:var(--bad)' }), '✕');
      const midArrow = arrowEl(); midArrow.style.gridArea = '1 / 1'; h.midArrow = midArrow;
      strip.append(needCell, el('div', { style: 'display:grid' }, [midArrow, h.mismatch]), h.statement, arrowEl(), h.behavior);
      wrap.appendChild(strip);
      // lower: checks table left, the two questions right
      const lower = el('div', { style: 'display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:24px;min-height:0;align-items:start' });
      const rowOf = (c, cond, from, focus, against) => ({ attrs: { class: 'rv', 'data-cond': cond, 'data-show-from': String(from), 'data-focus-at': focus || '' }, cells: { m: `${c.minutes} dakika`, says: `${against}: ${short(c.statement_says || c.need_says)}`, does: `sistem: ${short(c.system_does)}`, match: c.match ? el('span', { class: 'ok' }, '✓ uyuşuyor') : el('span', { class: 'bad' }, '✕ uyuşmuyor') } });
      const rows = [
        ...AV.verification_cases.map((c) => rowOf(c, 'verify-against-statement', 1, '1', 'ifade')),
        rowOf(AV.validation_case, 'verify-against-statement', 2, '2-4', 'ihtiyaç'),
        ...AV.after_correction.map((c) => rowOf(c, 'correct-the-requirement', 1, '1', 'düzeltilmiş ifade')),
      ];
      h.checks = table({ caption: 'Kontroller: yazılanın söylediği ve sistemin yaptığı', cls: 'data-table--compact', columns: [{ key: 'm', label: 'İstek' }, { key: 'says', label: 'Yazılan' }, { key: 'does', label: 'Sistem' }, { key: 'match', label: 'Sonuç' }], rows });
      h.checks.querySelectorAll('tbody th, tbody td:last-child').forEach((n) => { n.style.whiteSpace = 'nowrap'; });
      api.cue(h.checks, 'checks');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' });
      h.feature = el('div', reveal({ class: 'rv rv--rise callout callout--bad', 'data-cond': 'verify-against-statement', 'data-show-from': '3', style: 'font-size:19px;padding:10px 14px;line-height:1.3' }), [el('b', {}, 'Özellik teslim edildi, amaçlanan sonuç kaçırıldı: '), 'her rezervasyon kısa, iki saatlik oturum ise imkânsız.']);
      h.example = el('div', reveal({ class: 'rv rv--rise callout callout--ok', 'data-cond': 'verify-against-statement', 'data-show-from': '4', style: 'font-size:19px;padding:10px 14px;line-height:1.3' }), [el('b', {}, 'Bir tanımı kabul etmeden önce: '), `önerilen davranışı somut bir paydaş örneğiyle karşılaştırın. Burada: ${AV.need.minutes} dakika.`]);
      h.fair = el('div', reveal({ class: 'rv rv--rise rail-note', 'data-cond': 'verify-against-statement', 'data-show-from': '5', style: 'padding:0 4px' }), trx(AV.fairness));
      const qCard = (title, q, kind, from, cond) => el('div', reveal({ class: 'card rv rv--rise', 'data-cond': cond, 'data-show-from': String(from), style: `padding:10px 16px;border-color:var(--${kind})` }), [el('div', { class: 'card-title', style: `margin-bottom:2px;color:var(--${kind})` }, title), el('p', { style: 'font-size:21px;line-height:1.3' }, q)]);
      h.qVerify = qCard(['Doğrulama (', el('span', { lang: 'en' }, 'verification'), ')'], trx(AV.questions.verification), 'accent', 6, 'verify-against-statement');
      h.qValidate = qCard(['Geçerleme (', el('span', { lang: 'en' }, 'validation'), ')'], trx(AV.questions.validation), 'ok', 6, 'verify-against-statement');
      h.qVerify2 = qCard('Doğrulama · başarısız; düzeltmeye yön verir', trx(AV.questions.verification), 'accent', 2, 'correct-the-requirement');
      h.qValidate2 = qCard('Geçerleme · tanımı düzeltti', trx(AV.questions.validation), 'ok', 0, 'correct-the-requirement');
      api.cue(h.feature, 'feature'); api.cue(h.example, 'example'); api.cue(h.qVerify, 'verification'); api.cue(h.qValidate, 'validation'); api.cue(h.qVerify2, 'verification-again'); api.cue(h.qValidate2, 'validation-again');
      right.append(h.feature, h.example, h.fair, h.qValidate2, h.qVerify, h.qValidate, h.qVerify2);
      lower.append(el('div', { style: 'min-width:0' }, h.checks), right);
      wrap.appendChild(lower);
      stage.appendChild(wrap);
      return h;
    },
    render(h, view) {
      const corrected = view.conditionId === 'correct-the-requirement';
      h.statementText.textContent = trx(corrected ? AV.corrected_statement : AV.written_statement);
      h.statementNote.textContent = corrected ? 'Amaçlanan kurala göre düzeltildi; gerçekleştirim değişmedi' : (view.state >= 2 ? upper1(trx(AV.transcription)) : '');
      h.statement.style.borderColor = corrected ? 'var(--ok)' : 'var(--warn)';
      if (corrected) h.needCard.classList.add('is-shown');
      h.midArrow.style.visibility = !corrected && view.state >= 2 ? 'hidden' : '';
      h.behavior.style.borderColor = corrected && view.state >= 1 ? 'var(--bad)' : 'var(--accent)';
    },
    print: [
      { title: 'Sistem ifadesiyle uyuşuyor; ifade ihtiyaçla uyuşmuyor', condition: 'verify-against-statement', state: 4, note: `Doğrulama: ${AV.verification_cases.map((c) => `${c.minutes} dakika ${short(c.system_does)}`).join('; ')}; hepsi ifadede yazdığı gibi. Geçerleme: ${ARI.name}'nin ihtiyacı (${trx(AV.need.example)}) ${AV.need.minutes} dakika ve reddediliyor. ${upper1(trx(AV.transcription))}.` },
      { title: 'İki soru ve doğrulamanın açıkça başarısız olmasını sağlayan düzeltilmiş ifade', condition: 'correct-the-requirement', state: 2, principle: true, note: `Doğrulama: ${trx(AV.questions.verification)} Geçerleme: ${trx(AV.questions.validation)} Düzeltmeden sonra ${AV.after_correction.map((c) => `${c.minutes} dakika için ifadede ${short(c.statement_says)}, sistemde ${short(c.system_does)}`).join('; ')}: uyuşmazlık artık kontrollerin görebileceği yerde. ${trx(AV.fairness)}` },
    ],
  };
  /** A small HTML badge (the SVG badge has no HTML twin). */
  function badgeHtml(label, kind) { return chip(label, kind, { style: 'font-size:16px' }); }

  // =====================================================================
  // SCENE 6 · traceability-matrix (Anchor)
  // =====================================================================
  const TM = A['w02/traceability-matrix'];
  const TROW = Object.fromEntries(TM.rows.map((r) => [r.requirement, r]));
  const VAR = TM.variant;
  const TM_ORDER = ['R-01', 'R-03', 'R-02'];
  const TM_SHOW = { 'R-01': { row: 0, decision: 1, examples: 2, checks: 3 }, 'R-03': { row: 4, decision: 4, examples: 4, checks: 4 }, 'R-02': { row: 5, decision: 5, examples: 5, checks: 5 } };
  const traceabilityMatrix = {
    id: 'traceability-matrix', role: 'anchor',
    heading: 'Bir gereksinim bir yere bağlanmalıdır',
    lead: 'R-01 ve boş bir matrisle başlayın. “Çakışan onay yok” kuralını bir gerçekleştirime hangi kanıt bağlar ve bir kural değişikliğinin neye dokunduğunu nasıl görürsünüz?',
    principle: 'İzlenebilirlik, ilişkileri incelenebilir kılar; bir bağlantı ancak anlamı ve kanıtı güncelse yararlıdır.',
    principleShort: 'Bir bağlantının değeri, kanıtının bugünkü değeri kadardır.',
    conditions: [
      { id: 'grow-matrix', baseline: true, label: 'Başlangıç: matris her seferinde bir gereksinim büyüyor', short: 'Matrisi büyüt',
        states: [
          { prompt: { question: 'R-01\'i (çakışan onay yok) bir gerçekleştirime ne bağlar?', options: ['Çakışmaları kontrol eden kod', 'Bir karar, örnekler ve bir kontrol', 'Geçen bir test'] }, caption: `Tek satır, R-01, üç boş hücre. Satırı doldurmak için İleri'ye basın.` },
          { caption: `Tasarım kararı: **${trx(TROW['R-01'].decision)}**. Karar, kuralın uygulandığı yerdir ve böyle tek bir yer vardır; 1. hafta bunun neden önemli olduğunu gösterdi.` },
          { caption: `Örnekler: **${TROW['R-01'].examples.map(trx).join('; ')}**. Aralık verisinden üç sınır durumu; bitişik olan da dâhil.` },
          { caption: `Kontroller: **${TROW['R-01'].checks.map(trx).join('** ve **')}**. İkincisi, 1. haftanın tek örneğinin yerini tutamadığı kontroldür.` },
          { caption: `İkinci satır, R-03, iptal yetkilendirmesi. Karar: **${trx(TROW['R-03'].decision)}**; örnekler: ${TROW['R-03'].examples.map(trx).join('; ')}; kontrol: **${trx(TROW['R-03'].checks[0])}**.` },
          { caption: `Üçüncü satır, 3. sahneden R-02. Karar: **${trx(TROW['R-02'].decision)}**; dört sınır örneği; bir **${trx(TROW['R-02'].checks[0])}**. Satırını vurgulamak için bir hücreye tıklayın: hücrenin ait olduğu zincir budur.` },
          { caption: `Neden bir işlem hattı diyagramı değil de matris? Kapsama, satırlar ve boşluklarla ilgili bir sorudur ve boş bir hücre burada görünür. Sınırı şu: **${trx(TM.blank_row.note)}**.` },
          { caption: 'Her hücre tek bir soruyu yanıtlar: kural nerede uygulanıyor, onu hangi örnekler tanımlıyor, bozulduğunu ne gösterir? Satır, akıl yürütmenin kendisidir; bağlantılar da ancak bu cevaplar kadar iyidir.', principle: true },
        ] },
      { id: 'delegated-cancellation', label: `Varyant: ${trx(VAR.label)} (${trx(VAR.requires)} gerektirir)`, short: 'Varyant: devredilen iptal',
        states: [
          { caption: `R-03 için önerilen bir değişiklik: **${trx(VAR.label)}**. Henüz hiçbir şeye karar verilmedi; matris, değişikliğin neye dokunacağını görmek için kullanılıyor.` },
          { caption: `R-03 kuralına gerçekten bağlı olanlar: **${VAR.affected.map(trx).join('**, **')}**. Bu hücreler yalnızca renkle değil, bir simge ve bir sözcükle de gözden geçirilmek üzere işaretlendi.` },
          { caption: `Etkilenmeyenler: **${VAR.unaffected.map(trx).join('** ve **')}**. Süre satırı ve aralık kontrolü kimin iptal edebileceğine bağlı değildir; oldukları gibi kalırlar.` },
          { caption: `Varyantın üzerinde **${trx(VAR.requires)}** gerektirdiği yazıyor: matris bir kararın neye mal olacağını gösterir, karar ise paydaşlara aittir.`, principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-rows:auto minmax(0,1fr);gap:14px;' });
      const ORDER = TM_ORDER, SHOW = TM_SHOW;
      const AFFECTED = { 'R-03:decision': 'R-03 decision', 'R-03:examples': 'cancellation decision table', 'R-03:checks': 'authorization matrix check' };
      const UNAFFECTED = { 'R-02:checks': 'duration checks', 'R-01:checks': 'interval checks' };
      h.cells = {};
      const cell = (rid, col, content) => {
        const inner = el('div', reveal({ class: 'rv', 'data-cond': 'grow-matrix', 'data-show-from': String(SHOW[rid][col]) }), content);
        const always = el('div', { 'data-cond': 'delegated-cancellation' }, content.map((n) => (typeof n === 'string' ? n : n.cloneNode(true))));
        const mark = el('div', { class: 'rv', style: 'margin-top:6px' });
        if (AFFECTED[`${rid}:${col}`]) { mark.appendChild(chip(`⟳ gözden geçirilmeli: ${trx(AFFECTED[`${rid}:${col}`])}`, 'warn', { style: 'font-size:15px;white-space:normal' })); mark.setAttribute('data-cond', 'delegated-cancellation'); mark.setAttribute('data-show-from', '1'); }
        else if (UNAFFECTED[`${rid}:${col}`]) { mark.appendChild(chip(`✓ değişmedi: ${trx(UNAFFECTED[`${rid}:${col}`])}`, 'ok', { style: 'font-size:15px;white-space:normal' })); mark.setAttribute('data-cond', 'delegated-cancellation'); mark.setAttribute('data-show-from', '2'); }
        else mark.style.display = 'none';
        const box = el('div', { class: 'tm-cell', style: 'min-height:44px;cursor:pointer;border-radius:8px;padding:2px 4px' }, [inner, always, mark]);
        api.cue(box, `cell-${rid}-${col}`);
        box.addEventListener('click', () => h.select(rid));
        h.cells[`${rid}:${col}`] = box;
        return box;
      };
      const list = (items) => el('ul', { style: 'margin:0;padding-left:1.1em;font-size:17px;line-height:1.28' }, items.map((t) => el('li', {}, t)));
      const rows = ORDER.map((rid) => {
        const r = TROW[rid];
        const reqCell = el('div', { style: 'display:flex;flex-direction:column;gap:4px' }, [el('b', { style: 'font-size:22px' }, rid), el('span', { class: 'muted', style: 'font-size:16px' }, trx(TM.row_kinds[rid]))]);
        api.cue(reqCell, `req-${rid}`);
        reqCell.style.cursor = 'pointer'; reqCell.addEventListener('click', () => h.select(rid));
        return { attrs: { class: 'rv tm-row', 'data-row': rid, 'data-show-from': String(SHOW[rid].row), 'data-cond-any': 'x' }, cells: { req: reqCell, decision: cell(rid, 'decision', [trx(r.decision)]), examples: cell(rid, 'examples', [list(r.examples.map(trx))]), checks: cell(rid, 'checks', [list(r.checks.map(trx))]) } };
      });
      rows.push({ attrs: { class: 'rv tm-row', 'data-cond': 'grow-matrix', 'data-show-from': '6', style: 'opacity:0.7' }, cells: { req: el('b', { style: 'font-size:22px;color:var(--text-soft)' }, TM.blank_row.label), decision: el('span', { class: 'muted' }, '— satır yok —'), examples: el('span', { class: 'muted' }, trx(TM.blank_row.note)), checks: el('span', { class: 'muted' }, '—') } });
      h.table = table({ caption: 'İzlenebilirlik matrisi: gereksinim · tasarım kararı · örnekler · kontroller', cls: 'data-table--compact', columns: [{ key: 'req', label: 'Gereksinim', cls: 'col-req' }, { key: 'decision', label: 'Tasarım kararı' }, { key: 'examples', label: 'Örnekler' }, { key: 'checks', label: 'Kontroller' }], rows });
      h.table.querySelectorAll('th.col-req').forEach((th) => { th.style.width = '170px'; });
      h.table.querySelectorAll('tbody tr').forEach((tr) => { tr.classList.remove('rv'); tr.classList.add('rv'); });
      api.cue(h.table, 'matrix');
      wrap.appendChild(el('div', { style: 'min-width:0' }, h.table));
      // lower: legend, the selected chain, the variant card
      const lower = el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:20px;min-height:0;align-items:start' });
      h.chain = el('div', { class: 'card', style: 'padding:10px 16px;display:flex;flex-direction:column;gap:6px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:2px' }, 'Seçilen satırın zinciri'),
        (h.chainText = el('p', { style: 'font-size:19px;line-height:1.35', class: 'muted' }, 'Zincirini vurgulamak için bir gereksinime ya da hücreye tıklayın.')),
      ]);
      api.cue(h.chain, 'chain');
      const lg = legend([{ kind: 'edit', label: 'değişiklikten sonra gözden geçirilmeli' }, { kind: 'ok', label: 'değişmedi' }, { kind: 'unaffected', label: 'satır yok: izlenecek bir şey yok' }]);
      lg.style.marginTop = '8px';
      h.chain.appendChild(lg);
      h.variantCard = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'delegated-cancellation', 'data-show-from': '0', style: 'padding:10px 16px;border-color:var(--warn);display:flex;flex-direction:column;gap:6px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:2px;display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, ['R-03 için önerilen varyant', chip(`${trx(VAR.requires)} gerektirir`, 'warn', { style: 'font-size:15px' })]),
        el('p', { style: 'font-size:19px;line-height:1.3' }, upper1(trx(VAR.label)) + '.'),
        el('p', reveal({ class: 'rv muted', 'data-show-from': '1', style: 'font-size:16px;line-height:1.3' }), `⟳ ${VAR.affected.map(trx).join(', ')}`),
        el('p', reveal({ class: 'rv muted', 'data-show-from': '2', style: 'font-size:16px;line-height:1.3' }), `✓ ${VAR.unaffected.map(trx).join(', ')}`),
      ]);
      api.cue(h.variantCard, 'variant');
      h.why = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'grow-matrix', 'data-show-from': '6', style: 'padding:10px 16px;display:flex;flex-direction:column;gap:4px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:2px' }, 'Neden matris?'),
        el('p', { style: 'font-size:18px;line-height:1.3' }, 'Kapsama, satırlar ve boşluklarla ilgili bir sorudur. İşlem hattı diyagramı hareketi, matris ise boş kalan hücreyi gösterir.'),
        el('p', { class: 'muted', style: 'font-size:17px;line-height:1.3' }, upper1(trx(TM.blank_row.note)) + '.'),
      ]);
      api.cue(h.why, 'why');
      lower.append(h.chain, el('div', { style: 'display:grid;min-height:0' }, [h.why, h.variantCard]));
      h.why.style.gridArea = '1 / 1'; h.variantCard.style.gridArea = '1 / 1';
      wrap.appendChild(lower);
      stage.appendChild(wrap);
      h.selected = null;
      h.select = (rid) => {
        h.selected = h.selected === rid ? null : rid;
        h.table.querySelectorAll('tbody tr[data-row]').forEach((tr) => tr.classList.toggle('is-focus', tr.getAttribute('data-row') === h.selected));
        if (!h.selected) { h.chainText.textContent = 'Zincirini vurgulamak için bir gereksinime ya da hücreye tıklayın.'; h.chainText.className = 'muted'; return; }
        const r = TROW[h.selected];
        h.chainText.className = '';
        h.chainText.replaceChildren(el('b', {}, `${h.selected}`), ` → karar: ${trx(r.decision)} → ${r.examples.length} örnek → ${r.checks.length} kontrol: ${r.checks.map(trx).join(', ')}.`);
      };
      return h;
    },
    render(h, view) {
      const c = view.conditionId, st = view.state;
      if (c === 'delegated-cancellation') h.table.querySelectorAll('tbody tr[data-row]').forEach((tr) => tr.classList.add('is-shown'));
      const focusRow = c === 'grow-matrix' ? ({ 1: 'R-01', 2: 'R-01', 3: 'R-01', 4: 'R-03', 5: 'R-02' })[st] : (st >= 1 && st <= 2 ? 'R-03' : null);
      if (h.selected == null) h.table.querySelectorAll('tbody tr[data-row]').forEach((tr) => tr.classList.toggle('is-focus', tr.getAttribute('data-row') === focusRow));
      Object.entries(h.cells).forEach(([key, box]) => {
        const [rid, col] = key.split(':');
        const hot = c === 'grow-matrix' && rid === focusRow && ((rid === 'R-01' && TM_SHOW[rid][col] === st) || (rid !== 'R-01'));
        box.style.boxShadow = hot ? '0 0 0 3px var(--warn) inset' : '';
      });
    },
    print: [
      { title: 'Üç satırlı matris ve her satırın zinciri', condition: 'grow-matrix', state: 6, note: TM.rows.map((r) => `${r.requirement}: ${trx(r.decision)}; örnekler: ${r.examples.map(trx).join('; ')}; kontroller: ${r.checks.map(trx).join(', ')}.`).join(' ') + ` ${upper1(trx(TM.blank_row.note))}.` },
      { title: `Varyant yalnızca R-03 kuralına bağlı olanları öne çıkarır`, condition: 'delegated-cancellation', state: 3, principle: true, note: `${upper1(trx(VAR.label))}. Gözden geçirilmeli: ${VAR.affected.map(trx).join(', ')} (⟳ ile işaretli); değişmedi: ${VAR.unaffected.map(trx).join(', ')} (✓ ile işaretli). Varyant bir ${trx(VAR.requires)} gerektirir.` },
    ],
  };

  // =====================================================================
  // SCENE 7 · priority-and-risk (Bridge, wide)
  // =====================================================================
  const PR = A['w02/priority-and-risk'];
  const PREQ = Object.fromEntries(PR.requests.map((r) => [r.id, r]));
  const priorityAndRisk = {
    id: 'priority-and-risk', role: 'bridge', layout: 'wide',
    heading: 'Sesi en çok çıkan istek, kendiliğinden sıradaki iş değildir',
    lead: `Üç istek bekliyor: ${PR.requests.map((r) => lower1(trx(r.title))).join('; ')}. Sırada hangisi var ve bunu söyleyebilmek için neyi bilmeniz gerekir?`,
    principle: 'Öncelik, bir özelliğin kalıcı niteliği değil, kısıtlar altında gerekçeli bir seçimdir.',
    principleShort: 'Sıra, bir özelliğin etiketi değil, gerekçeleri olan bir karardır.',
    conditions: [
      { id: 'no-closure', baseline: true, label: 'Başlangıç: sıradan bir hafta, planlanmış kapanış yok', short: 'Sıradan hafta',
        states: [
          { prompt: { question: 'Üç istek bekliyor. Sırada hangisi olmalı?', options: PR.requests.map((r) => trx(r.title)) }, caption: 'Üç başlık ve başka hiçbir şey yok. Seçmeden önce neyi bilmeniz gerektiğini görmek için İleri\'ye basın.' },
          { caption: `Beş bilgi sütunu; hiçbiri puan değil: **${PR.columns.map(trx).join('**, **')}**. Her biri okuyup tartışabileceğiniz bir olgu ya da yargı.` },
          { caption: `**${trx(PREQ.P1.title)}.** Yarar: ${trx(PREQ.P1.benefit)}. Bağımlılık: ${trx(PREQ.P1.dependency)}. Belirsizlik ${trx(PREQ.P1.uncertainty)}. Beklemenin sonucu: ${trx(PREQ.P1.consequence)}. Efor ${trx(PREQ.P1.effort)}.` },
          { caption: `**${trx(PREQ.P2.title)}.** Yarar: ${trx(PREQ.P2.benefit)}. Bağımlılık: ${trx(PREQ.P2.dependency)}. Belirsizlik ${trx(PREQ.P2.uncertainty)}. Beklemenin sonucu: ${trx(PREQ.P2.consequence)}. Efor ${trx(PREQ.P2.effort)}.` },
          { caption: `**${trx(PREQ.P3.title)}.** Yarar: ${trx(PREQ.P3.benefit)}. Bağımlılık: ${trx(PREQ.P3.dependency)}. Belirsizlik ${trx(PREQ.P3.uncertainty)}. Beklemenin sonucu: ${trx(PREQ.P3.consequence)}. Efor ${trx(PREQ.P3.effort)}.` },
          { caption: `Sıra: **${PR.baseline_order.join(' → ')}**. ${trx(PR.baseline_rationale)} Bunu bir sayı üretmedi; gerekçeler üretti ve hepsi masada.` },
          { caption: 'Tablo özellikleri puanlamadı; bir seçimin açıklanabilmesi için sonuçları ve bağımlılıkları ortaya koydu. Seçim ekibindir ve yeniden ele alınabilir.', principle: true },
        ] },
      { id: 'closure-tomorrow', label: `Değişiklik: ${lower1(trx(PR.changed_condition.label))}`, short: 'Yarın kapanış',
        states: [
          { caption: `Tek bir koşul değişiyor: **${trx(PR.changed_condition.label)}**. Yeni bir sütun beliriyor: aciliyet. Diğer beş sütunun tek bir sözcüğü bile değişmiyor.` },
          { caption: `Aciliyet: P1 ${trx(PR.changed_condition.urgency.P1)}; P2 ${trx(PR.changed_condition.urgency.P2)}; P3 **${trx(PR.changed_condition.urgency.P3)}**.` },
          { caption: `Yeni sıra: **${PR.changed_condition.order.join(' → ')}**. ${trx(PR.changed_condition.rationale)}`, principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-rows:minmax(0,1fr) auto;gap:12px;' });
      const revealCell = (txt, from, rid) => el('span', reveal({ class: 'rv', 'data-cond': 'no-closure', 'data-show-from': String(from) }), txt);
      const alwaysCell = (txt) => el('span', { 'data-cond': 'closure-tomorrow' }, txt);
      const both = (txt, from) => el('span', {}, [revealCell(txt, from), alwaysCell(txt)]);
      const showAt = { P1: 2, P2: 3, P3: 4 };
      const rows = PR.requests.map((r) => ({
        attrs: { 'data-row': r.id, 'data-focus-at': String(showAt[r.id]) },
        cells: {
          req: el('span', { style: 'font-weight:600;font-size:20px' }, [chip(r.id, 'accent', { style: 'font-size:15px;margin-right:8px' }), trx(r.title)]),
          benefit: both(trx(r.benefit), showAt[r.id]), dependency: both(trx(r.dependency), showAt[r.id]), uncertainty: both(trx(r.uncertainty), showAt[r.id]),
          consequence: both(trx(r.consequence), showAt[r.id]), effort: both(upper1(trx(r.effort)), showAt[r.id]),
          urgency: el('span', reveal({ class: 'rv', 'data-cond': 'closure-tomorrow', 'data-show-from': '1', style: r.id === 'P3' ? 'color:var(--warn);font-weight:700' : '' }), upper1(trx(PR.changed_condition.urgency[r.id]))),
        },
      }));
      const cols = [{ key: 'req', label: 'İstek' }, ...['benefit', 'dependency', 'uncertainty', 'consequence', 'effort'].map((k, i) => ({ key: k, label: trx(PR.columns[i]), cls: 'col-info' })), { key: 'urgency', label: 'Aciliyet', cls: 'col-urgency' }];
      h.table = table({ caption: 'Karar tablosu (nitel; puan yok)', cls: 'data-table--compact', columns: cols, rows });
      h.table.querySelectorAll('.col-urgency').forEach((n) => n.setAttribute('data-cond', 'closure-tomorrow'));
      h.table.querySelectorAll('thead th.col-info').forEach((th) => { th.classList.add('rv'); th.setAttribute('data-show-from', '1'); th.setAttribute('data-cond', 'no-closure'); th.setAttribute('data-focus-at', '1'); });
      h.headAlways = Array.from(h.table.querySelectorAll('thead th.col-info')).map((th) => { const t = th.cloneNode(true); t.removeAttribute('data-cond'); t.classList.remove('rv'); t.removeAttribute('data-show-from'); t.removeAttribute('data-focus-at'); t.setAttribute('data-cond', 'closure-tomorrow'); th.after(t); return t; });
      h.table.querySelectorAll('tbody tr').forEach((tr) => api.cue(tr, `row-${tr.getAttribute('data-row')}`));
      api.cue(h.table, 'table');
      wrap.appendChild(el('div', { style: 'min-width:0;min-height:0;overflow:hidden' }, h.table));
      const strip = (order, rationale, cond, from, kind) => {
        const st = el('div', reveal({ class: 'rv rv--rise', 'data-cond': cond, 'data-show-from': String(from), style: `display:flex;gap:14px;align-items:center;flex-wrap:wrap;padding:10px 16px;border-radius:12px;border:1.5px solid var(--${kind});background:var(--surface)` }), [
          el('span', { class: 'card-title', style: 'margin:0' }, 'Sıra:'),
          ...order.flatMap((id, i) => [chip(`${i + 1}. ${trx(PREQ[id].title)}`, kind, { style: 'font-size:18px' }), i < order.length - 1 ? el('span', { 'aria-hidden': 'true', style: 'font-size:22px;color:var(--text-soft)' }, '→') : null]),
          el('span', { class: 'muted', style: 'font-size:17px;flex:1 1 380px;line-height:1.3' }, trx(rationale)),
        ]);
        return st;
      };
      h.order = strip(PR.baseline_order, PR.baseline_rationale, 'no-closure', 5, 'ok');
      h.order2 = strip(PR.changed_condition.order, PR.changed_condition.rationale, 'closure-tomorrow', 2, 'warn');
      api.cue(h.order, 'order'); api.cue(h.order2, 'order-closure');
      const strips = el('div', { style: 'display:grid' }, [h.order, h.order2]);
      h.order.style.gridArea = '1 / 1'; h.order2.style.gridArea = '1 / 1';
      wrap.appendChild(strips);
      stage.appendChild(wrap);
      return h;
    },
    render(h, view) {
      const closure = view.conditionId === 'closure-tomorrow';
      h.table.querySelectorAll('tbody tr').forEach((tr) => { if (closure) tr.classList.toggle('is-focus', view.state === 1 && tr.getAttribute('data-row') === 'P3'); });
    },
    print: [
      { title: 'Karar tablosu ve açıkladığı sıra', condition: 'no-closure', state: 5, note: `Sütunlar: ${PR.columns.map(trx).join(', ')}. Sıra ${PR.baseline_order.join(' → ')}: ${trx(PR.baseline_rationale)}` },
      { title: 'Yarınki bir kapanış değeri değil, aciliyeti değiştirir', condition: 'closure-tomorrow', state: 2, principle: true, note: `${trx(PR.changed_condition.label)}. Aciliyet: ${Object.entries(PR.changed_condition.urgency).map(([k, v]) => `${k} ${trx(v)}`).join('; ')}. Sıra ${PR.changed_condition.order.join(' → ')}: ${trx(PR.changed_condition.rationale)}` },
    ],
  };

  // =====================================================================
  // SCENE 8 · requirements-under-change (Bridge)
  // =====================================================================
  const RC = A['w02/requirements-under-change'];
  const EV = RC.linked_evidence;
  const requirementsUnderChange = {
    id: 'requirements-under-change', role: 'bridge',
    heading: 'Kural değiştiğinde kanıtlarına ne olur?',
    lead: `${RC.requirement} kuralına dört örnek ve iki kontrol bağlı. Sonra kural değişiyor; eski kanıt, güncelmiş gibi görünmemeli.`,
    principle: 'Bir değişikliğin anlamını, gerekçesini ve kanıtını birlikte yönetin.',
    principleShort: 'Kuralı, gerekçesini ve kanıtını tek hamlede değiştirin.',
    conditions: [
      { id: 'rule-changes', baseline: true, label: `Başlangıç: ${lower1(trx(RC.rule_change.label)).replace(': ', '; ')} (bir senaryo; asıl R-02 ${DUR.min}–${DUR.max} olarak kalır)`, short: 'Kural değişiyor',
        states: [
          { prompt: { question: 'Kural, kontroller yazıldıktan sonra değişiyor. Kontrollere ne olur?', options: ['Silip baştan başlanır', 'Hiçbir şey: hepsi geçti', 'Anlamı değişenler gözden geçirilir'] }, caption: `${RC.requirement} ${RC.version_1.version} ve ona bağlı, hepsi güncel altı kanıt. Kuralı değiştirmek için İleri'ye basın.` },
          { caption: `Değişen ifade, ${RC.rule_change.version}: **“${trx(RC.rule_change.text)}”** Gerekçe: ${trx(RC.rule_change.rationale)}. Karar tarihi: ${trx(RC.rule_change.decided)}. ${upper1(trx(RC.rule_change.history))}.` },
          { caption: `Bağlı örnekler: **${EV.filter((e) => e.kind === 'example').map((e) => `${e.id} ${trx(RC.rule_change.evidence[e.id]).split(':')[0]}`).join(', ')}**. Yalnızca eski uçtaki örnek eskidi. E3 ${trx(RC.rule_change.evidence.E3)}.` },
          { caption: `Bağlı kontroller: **C1 ${trx(RC.rule_change.evidence.C1)}**; **C2 ${trx(RC.rule_change.evidence.C2)}**, çünkü aralık çakışması hiçbir zaman en uzun süreye bağlı değildi.` },
          { caption: `Birlikte taşınanlar: yeni ifade, gerekçesi, tarihli karar, sahibi, gözden geçirilmek üzere işaretlenen iki eskimiş öğe ve geçmiş olarak saklanan eski ifade. Hiçbir şey güncelmiş gibi görünmüyor.` },
          { caption: 'Bir değişiklik yalnızca yeni bir cümle değildir; yeni bir cümle, onun gerekçesi ve onunla birlikte taşınması gereken kanıttır.', principle: true },
        ] },
      { id: 'wording-correction', label: `Değişiklik: ${lower1(trx(RC.wording_correction.label)).replace(': ', '; ')}`, short: 'Yalnızca ifade',
        states: [
          { caption: `Farklı bir istek: **“${trx(RC.wording_correction.text)}”** Gerekçe: ${trx(RC.wording_correction.rationale)}. Aynı davranış, daha açık bir cümle.` },
          { caption: `Tepki vermeden önce anlamı kontrol edin: bağlı her örnek, yeni cümleyle de aynı sonucu veriyor; bu yüzden **altı öğenin hepsi güncel kalıyor**. ${upper1(trx(RC.wording_correction.history))}.` },
          { caption: 'Anlam değişikliği ile ifade düzeltmesi bir farkta (diff) birbirine benzer, ama farklı şeyler ifade eder. Önce anlamı değerlendirin, sonra neyin gözden geçirileceğine karar verin.', principle: true },
        ] },
    ],
    setup(stage, api) {
      const h = {};
      const wrap = el('div', { style: 'position:absolute;inset:0;display:grid;grid-template-columns:560px minmax(0,1fr);gap:24px;align-items:start' });
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' });
      const versionCard = (v, kind, attrs, extra) => el('div', Object.assign({ class: 'card', style: `padding:12px 16px;display:flex;flex-direction:column;gap:6px;border-color:var(--${kind})` }, attrs || {}), [
        el('div', { class: 'card-title', style: `margin-bottom:0;color:var(--${kind});display:flex;gap:10px;align-items:center;flex-wrap:wrap` }, [`${RC.requirement} · ${v.version}`, ...(extra || [])]),
        el('p', { class: 'req-text', style: 'font-size:23px;font-weight:600;font-family:var(--font-display);line-height:1.25' }, `“${trx(v.text)}”`),
        el('p', { class: 'muted', style: 'font-size:17px;line-height:1.3' }, `Karar tarihi: ${trx(v.decided)} · sahibi: ${trx(v.owner)}`),
        v.rationale ? el('p', { style: 'font-size:18px;line-height:1.3' }, [el('b', {}, 'Gerekçe: '), trx(v.rationale)]) : null,
      ]);
      h.v1 = versionCard(RC.version_1, 'accent', {}, [chip('güncel', 'ok', { style: 'font-size:14px' })]);
      api.cue(h.v1, 'version-1');
      h.v2 = versionCard(RC.rule_change, 'warn', reveal({ class: 'card rv rv--rise', 'data-cond': 'rule-changes', 'data-show-from': '1' }), [chip('kural değişikliği', 'warn', { style: 'font-size:14px' }), chip('senaryo', 'muted', { style: 'font-size:14px' })]);
      h.v1a = versionCard(RC.wording_correction, 'ok', reveal({ class: 'card rv rv--rise', 'data-cond': 'wording-correction', 'data-show-from': '0' }), [chip('ifade düzeltmesi', 'ok', { style: 'font-size:14px' })]);
      api.cue(h.v2, 'version-2'); api.cue(h.v1a, 'wording');
      h.history = el('p', reveal({ class: 'rv rail-note', 'data-cond': 'rule-changes', 'data-show-from': '1', style: 'padding:0 4px' }), upper1(trx(RC.rule_change.history)) + '.');
      h.history2 = el('p', reveal({ class: 'rv rail-note', 'data-cond': 'wording-correction', 'data-show-from': '1', style: 'padding:0 4px' }), upper1(trx(RC.wording_correction.history)) + '.');
      left.append(h.v1, h.v2, h.v1a, h.history, h.history2);
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' });
      h.badges = {};
      const evRow = (e) => {
        const b = chip('güncel', 'ok', { style: 'font-size:15px;white-space:normal' });
        h.badges[e.id] = b;
        const row = el('div', { class: 'ev-row', style: 'display:grid;grid-template-columns:56px 1fr auto;gap:12px;align-items:center;padding:7px 12px;border-bottom:1px solid var(--line);font-size:19px' }, [
          el('code', { style: 'color:var(--accent-strong)' }, e.id), el('span', {}, [el('span', { class: 'muted', style: 'font-size:15px;text-transform:uppercase;letter-spacing:.06em;margin-right:8px' }, trx(e.kind)), trx(e.text)]), b,
        ]);
        api.cue(row, `evidence-${e.id}`);
        return row;
      };
      h.evidence = el('div', { class: 'card', style: 'padding:10px 14px' }, [el('div', { class: 'card-title' }, 'Bağlı kanıtlar ve durumları'), ...EV.map(evRow)]);
      api.cue(h.evidence, 'evidence');
      const item = (txt, ok) => el('li', { style: 'display:flex;gap:10px;align-items:flex-start' }, [el('span', { class: ok ? 'ok' : 'muted', 'aria-hidden': 'true' }, ok ? '✓' : '·'), el('span', {}, txt)]);
      h.travel = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'rule-changes', 'data-show-from': '4', style: 'padding:10px 16px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:6px' }, 'Birlikte taşınanlar'),
        el('ul', { style: 'list-style:none;padding:0;margin:0;font-size:18px;line-height:1.35;display:flex;flex-direction:column;gap:4px' }, [
          item('yeni ifade, eskisinin yerinde', true), item('hemen yanında yazılı gerekçesi', true), item('sahibi belli, tarihli bir karar', true),
          item(`E3 gözden geçirildi: ${trx(RC.rule_change.evidence.E3).split(': ')[1]}`, true), item(`C1 yeniden yazıldı: ${trx(RC.rule_change.evidence.C1).split(': ')[1]}`, true), item('geçmiş olarak saklanan eski ifade', true),
        ]),
      ]);
      h.travel2 = el('div', reveal({ class: 'card rv rv--rise', 'data-cond': 'wording-correction', 'data-show-from': '1', style: 'padding:10px 16px' }), [
        el('div', { class: 'card-title', style: 'margin-bottom:6px' }, 'Birlikte taşınanlar'),
        el('ul', { style: 'list-style:none;padding:0;margin:0;font-size:18px;line-height:1.35;display:flex;flex-direction:column;gap:4px' }, [
          item('daha açık ifade, eskisinin yerinde', true), item('hemen yanında yazılı gerekçesi', true), item('sahibi belli, tarihli bir karar', true),
          item('örnekler: değişmedi, her sonuç aynı', false), item('kontroller: değişmedi, yeniden yazılacak bir şey yok', false), item('geçmiş notunda saklanan eski ifade', true),
        ]),
      ]);
      api.cue(h.travel, 'travels'); api.cue(h.travel2, 'travels-wording');
      right.append(h.evidence, h.travel, h.travel2);
      wrap.append(left, right);
      stage.appendChild(wrap);
      return h;
    },
    render(h, view) {
      const c = view.conditionId, st = view.state;
      const src = c === 'rule-changes' ? RC.rule_change.evidence : RC.wording_correction.evidence;
      EV.forEach((e) => {
        const b = h.badges[e.id];
        const decided = c === 'rule-changes' ? (e.kind === 'example' ? st >= 2 : st >= 3) : st >= 1;
        const status = decided ? src[e.id] : 'current';
        const stale = status.startsWith('stale');
        b.textContent = decided ? (stale ? `eskimiş · ${trx(status).split(': ')[1]}` : 'güncel') : 'güncel';
        b.className = `chip chip--${stale ? 'bad' : 'ok'}`;
        b.style.cssText = 'font-size:15px;white-space:normal';
        b.closest('.ev-row').style.background = decided && stale ? 'var(--bad-fill)' : '';
      });
      h.v1.style.opacity = c === 'rule-changes' && st >= 1 ? '0.55' : '';
      h.v1.querySelector('.chip').textContent = c === 'rule-changes' && st >= 1 ? 'geçmiş' : 'güncel';
      h.v1.querySelector('.chip').className = `chip chip--${c === 'rule-changes' && st >= 1 ? 'muted' : 'ok'}`;
    },
    print: [
      { title: 'Kural değişiyor: yeni ifade, gerekçe, tarihli karar ve eskiyen kanıt', condition: 'rule-changes', state: 4, note: `${trx(RC.rule_change.label)}: “${trx(RC.rule_change.text)}” Gerekçe: ${trx(RC.rule_change.rationale)}. Kanıtlar: ${EV.map((e) => `${e.id} ${trx(RC.rule_change.evidence[e.id])}`).join('; ')}. ${upper1(trx(RC.rule_change.history))}. Bu, kurgusal tarihleri olan bir değişiklik yönetimi senaryosudur; dersin asıl R-02 kuralı ${DUR.min}–${DUR.max} dakika olarak kalır.` },
      { title: 'İfade düzeltmesi: aynı davranış, her öğe güncel kalıyor', condition: 'wording-correction', state: 2, principle: true, note: `“${trx(RC.wording_correction.text)}” Gerekçe: ${trx(RC.wording_correction.rationale)}. Altı öğenin hepsi güncel kalıyor; ${trx(RC.wording_correction.history)}.` },
    ],
  };

  // =====================================================================
  // PAGE · the requirement register of this lecture
  // =====================================================================
  const IC = F.interval_cases[0];
  const CANC = F.cancellation_matrix;
  const REGISTER = [
    { id: 'R-01', kind: 'behavior', text: 'Aynı oda için çakışan onaylanmış rezervasyon olamaz; aralıklar yarı açıktır, bu yüzden bitişik rezervasyonlar çakışmaz.', example: trx(TROW['R-01'].examples[0]), status: 'yazılı, örnekli, izlenebilir' },
    { id: 'R-02', kind: 'behavior', text: `Rezervasyon süresi sınırlar dâhil ${DUR.min}–${DUR.max} dakikadır; tam dakika, bitiş başlangıçtan sonra.`, example: `${CASES.map((c) => `${c.minutes} ${c.expected_valid_duration ? 'kabul' : 'ret'}`).join(', ')}`, status: 'yazılı, örnekli, izlenebilir' },
    { id: 'R-03', kind: 'business rule', text: 'Kimliği doğrulanmış kişi, kendisine ait, gelecekteki onaylanmış bir rezervasyonu iptal edebilir; başlamış ya da başkasına ait rezervasyonlarda izin verilmez.', example: `${CANC[0].requester}, ${CANC[0].start} başlangıçlı kendi ${CANC[0].booking} rezervasyonunu saat ${CANC[0].now}'da iptal ediyor: ${trx(CANC[0].expected)}; ${CANC[1].requester}: ${trx(CANC[1].expected)}`, status: 'yazılı, örnekli, izlenebilir; devredilen iptal açık bir varyant' },
    { id: 'R-04', kind: 'behavior', text: 'Bildirim hatası onaylanmış bir rezervasyonu geri almaz; bekleyen ya da başarısız mesajlar görünür ve kurtarılabilir kalır.', example: 'e-posta hizmeti kullanılamıyor: rezervasyon onaylı kalır, ekran mesajın geciktiğini söyler (1. hafta)', status: 'yazılı, örnekli' },
    { id: 'R-05', kind: 'quality (accessibility)', text: 'Temel iş, klavyeyle ve kişinin algılayabildiği durum ve hata bilgisiyle tamamlanabilir.', example: `${KP.steps.map((s0) => s0.key).join(', ')}: rezervasyon tamamlandı, durum duyuruldu`, status: 'yazılı, örnekli; kabul kategorik' },
    { id: 'Q-01', kind: 'quality target', text: `Arama yanıt süresinin p95 değeri, ${QC.concurrent_users} eş zamanlı kullanıcıyla en çok ${QC.p95_ms_max} ms; ölçüm yeri ${trx(QC.boundary)} (öğretim verisi).`, example: `elli kullanıcıyla ${NLAT} örnek: p95 ${fmt(P95.B)} ms, karşılanmıyor (örnek değerler)`, status: 'yazılı; eşik, iş yükü ve ölçüm sınırı belirtildi; koşulları altında henüz kontrol edilmedi' },
  ];
  const OPEN = [
    { id: 'open', kind: 'open decision', text: 'Adillik politikası: ilk isteyen alır, kişi başına sınır ya da personel önceliği.', example: '1. sahne', status: 'açık; paydaşlar karar verir' },
    { id: 'open', kind: 'open quality question', text: `Kimin için kolay: ${listAnd(AR.easy_question.candidates.map(trx))}.`, example: '1. sahne → 4. sahne, R-05', status: 'açık' },
    { id: 'deferred', kind: 'deferred', text: trx(ES.visitor.deferred.text) + '.', example: '2. sahne', status: 'karar verildi, tarihli, sahibi belli' },
    { id: 'open', kind: 'open question', text: 'Bir oda kapanışını kim kaydedebilir ve etkilenen rezervasyonlara ne olur?', example: '2. ve 7. sahne', status: '14. haftaya kadar açık' },
  ];
  const NOT_REQUIREMENTS = [
    { text: '“Rezervasyonu hızlandırmak için Framework X kullan.”', why: 'muğlak bir kalite hedefiyle karışmış bir çözüm seçimi; sonucu ve koşullarını ayrıca belirtin', kind: 'çözüm + muğlak kalite' },
    { text: '“İlişkisel veritabanı kullan.”', why: 'bir gerçekleştirim kararı; yeri, hizmet ettiği gereksinimin yanındaki tasarım kaydıdır', kind: 'gerçekleştirim kararı' },
    { text: `“${upper1(trx(OB.widget.proposal))}.”`, why: 'bir ekran tasarımı; arkasındaki gereksinim R-02', kind: 'çözüm' },
  ];
  const KIND_COLOR = { behavior: 'accent', 'business rule': 'warn', 'quality (accessibility)': 'violet', 'quality target': 'violet', 'open decision': 'warn', 'open quality question': 'violet', deferred: 'accent', 'open question': 'warn' };
  /** Display names of the register kinds; the English kind stays the key of KIND_COLOR. */
  const KIND_TR = { behavior: 'davranış', 'business rule': 'iş kuralı', 'quality (accessibility)': 'kalite (erişilebilirlik)', 'quality target': 'kalite hedefi', 'open decision': 'açık karar', 'open quality question': 'açık kalite sorusu', deferred: 'ertelendi', 'open question': 'açık soru' };
  const register = {
    kind: 'page', id: 'register', role: 'page',
    heading: 'Bu dersin gereksinim listesi',
    lead: 'Sonraki haftalarda aynı tanımlayıcılarla yeniden karşınıza çıkacak altı ifade, görünür tutulan dört açık madde ve gereksinim olmayan üç cümle.',
    printRole: 'Gereksinim listesi',
    build(body, api) {
      body.setAttribute('data-state', '0');
      const kindChip = (k) => chip(KIND_TR[k], KIND_COLOR[k] || 'muted', { style: 'font-size:14px;white-space:normal' });
      const rows = [...REGISTER, ...OPEN].map((r) => ({
        attrs: { class: r.id.startsWith('R') || r.id.startsWith('Q') ? '' : 'reg-open', style: r.id.startsWith('R') || r.id.startsWith('Q') ? '' : 'background:var(--surface-2)' },
        cells: { id: el('b', { style: 'font-size:19px' }, r.id.startsWith('R') || r.id.startsWith('Q') ? r.id : '·'), kind: el('span', { class: 'reg-kind' }, kindChip(r.kind)), text: r.text, example: el('span', { class: 'muted' }, r.example), status: r.status },
      }));
      NOT_REQUIREMENTS.forEach((n) => rows.push({ attrs: { class: 'reg-not', style: 'background:var(--bad-fill)' }, cells: { id: el('span', { class: 'bad', style: 'font-weight:700' }, '✕'), kind: el('span', { class: 'reg-kind' }, chip(n.kind, 'bad', { style: 'font-size:15px;white-space:normal' })), text: n.text, example: el('span', { class: 'muted' }, n.why), status: 'gereksinim değil' } }));
      const tbl = table({ captionHidden: 'Liste: davranışlar, iş kuralları, kalite hedefleri, açık maddeler', cls: 'data-table--compact', columns: [{ key: 'id', label: 'Kimlik' }, { key: 'kind', label: 'Tür', cls: 'col-kind' }, { key: 'text', label: 'İfade' }, { key: 'example', label: 'Kabul örneği' }, { key: 'status', label: 'Durum' }], rows });
      tbl.style.fontSize = '16px';
      tbl.querySelectorAll('td, th').forEach((c) => { c.style.padding = '4px 8px'; c.style.fontSize = '16px'; c.style.lineHeight = '1.25'; });
      tbl.querySelectorAll('tbody th, tbody td:first-child').forEach((c) => { c.style.whiteSpace = 'nowrap'; });
      api.cue(tbl, 'table');
      const kindsBtn = api.cue(el('button', { type: 'button', class: 'ctl-btn ctl-btn--step', style: 'height:50px;font-size:20px' }, 'Türleri göster'), 'kinds');
      const notBtn = api.cue(el('button', { type: 'button', class: 'ctl-btn', style: 'height:50px;font-size:20px', 'aria-disabled': 'true' }, 'Hangileri gereksinim değil?'), 'not-requirements');
      const bar = el('div', { style: 'display:flex;gap:12px;align-items:center;margin-bottom:10px' }, [kindsBtn, notBtn, el('span', { class: 'muted', style: 'font-size:17px' }, 'Tanımlayıcılar değişmez: 3. haftadaki R-01, bu tablodaki R-01\'dir.')]);
      const notRows = Array.from(tbl.querySelectorAll('tr.reg-not'));
      notRows.forEach((tr) => tr.remove());
      const notCard = el('div', { class: 'card reg-not', style: 'padding:6px 14px;display:flex;flex-direction:column;gap:3px;border-color:var(--bad)' }, [   // ends above the presenter corner (y < 696)
        el('div', { class: 'card-title', style: 'margin-bottom:2px;color:var(--bad)' }, 'Gereksinim olmayanlar'),
        ...NOT_REQUIREMENTS.map((nr) => el('div', { style: 'font-size:15px;line-height:1.22;padding:3px 0;border-top:1px solid var(--line)' }, [el('b', {}, nr.text), ' ', chip(nr.kind, 'bad', { style: 'font-size:13px;white-space:normal' }), el('span', { class: 'muted', style: 'display:block;font-size:15px' }, upper1(nr.why) + '.')])),
      ]);
      api.cue(notCard, 'not-card');
      const kindsCard = el('div', { class: 'card reg-kind', style: 'padding:8px 14px;display:flex;flex-direction:column;gap:4px' }, [
        el('div', { class: 'card-title', style: 'margin-bottom:2px' }, 'Dört tür'),
        el('p', { style: 'font-size:16px;line-height:1.3' }, [kindChip('behavior'), ' hizmet ne yapar']),
        el('p', { style: 'font-size:16px;line-height:1.3' }, [kindChip('quality target'), ' ne kadar iyi, gözlemlenebilir']),
        el('p', { style: 'font-size:16px;line-height:1.3' }, [kindChip('business rule'), ' kim neyi yapabilir']),
        el('p', { style: 'font-size:16px;line-height:1.3' }, [chip('gerçekleştirim kararı', 'bad', { style: 'font-size:14px' }), ' nasıl geliştirilir; gereksinim değil']),
      ]);
      api.cue(kindsCard, 'kinds-card');
      const right = el('div', { style: 'display:flex;flex-direction:column;gap:12px;min-width:0' }, [kindsCard, notCard]);
      body.append(el('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 380px;gap:24px;height:100%;min-height:0;align-items:start' }, [el('div', { style: 'min-width:0' }, [bar, tbl]), right]));
      const apply = () => {
        const st = Number(body.getAttribute('data-state'));
        body.querySelectorAll('.reg-kind').forEach((n) => { n.style.visibility = st >= 1 ? '' : 'hidden'; });
        notCard.style.visibility = st >= 2 ? '' : 'hidden';
        kindsBtn.setAttribute('aria-disabled', st >= 1 ? 'true' : 'false');
        notBtn.setAttribute('aria-disabled', st === 1 ? 'false' : 'true');
      };
      kindsBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '0') { body.setAttribute('data-state', '1'); apply(); } });
      notBtn.addEventListener('click', () => { if (body.getAttribute('data-state') === '1') { body.setAttribute('data-state', '2'); apply(); } });
      body.reset = () => { body.setAttribute('data-state', '0'); apply(); };
      apply();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.appendChild(el('table', { class: 'data-table data-table--compact', style: 'font-size:12.5px' }, [
        el('thead', {}, el('tr', {}, ['Kimlik', 'Tür', 'İfade', 'Kabul örneği', 'Durum'].map((t) => el('th', { scope: 'col' }, t)))),
        el('tbody', {}, [...REGISTER, ...OPEN].map((r) => el('tr', {}, [el('td', { style: 'white-space:nowrap' }, r.id.startsWith('R') || r.id.startsWith('Q') ? r.id : '·'), el('td', {}, KIND_TR[r.kind]), el('td', {}, r.text), el('td', {}, r.example), el('td', {}, r.status)]))),
      ]));
      body.appendChild(el('h3', {}, 'Gereksinim olmayanlar'));
      body.appendChild(el('ul', {}, NOT_REQUIREMENTS.map((n) => el('li', {}, `${n.text} ${upper1(n.why)}. (${n.kind})`))));
    },
  };

  // =====================================================================
  // PAGE · principles and checks
  // =====================================================================
  const CHECKS = [
    { q: '“Rezervasyonu hızlandırmak için Framework X kullan” açık bir davranış gereksinimi mi?', a: 'Bir çözüm seçimini, yeterince tanımlanmamış bir kalite hedefiyle karıştırıyor; gereken sonucu ve koşulları ayrıca tanımlayın.' },
    { q: '120 dakikalık bir rezervasyon R-02\'yi karşılar mı?', a: 'Evet. Üst sınır dâhildir; diğer geçerlilik ve uygunluk kontrolleri yine de uygulanır.' },
    { q: '“Arama 500 milisaniyede bitmeli” ifadesinde ne eksik?', a: 'En azından ölçüm sınırı, iş yükü, oran ya da yüzdelik ve koşullar.' },
    { q: 'Matriste R-03\'ü seçmek bize ne söyler?', a: 'Hangi kararların ve kontrollerin iptal yetkilendirmesine bağlı olduğunu; kural değiştiğinde bu bağlantıların gözden geçirilmesi gerekir.' },
    { q: 'Bir asistana R-02\'yi vermek, ürettiği adayın doğru olmasını garanti eder mi?', a: 'Hayır. Açık kural bağımsız bir değerlendirmeyi mümkün kılar; üst sınırın dâhil olduğu yine de kontrol edilmelidir.' },
    { q: 'Masaüstü düzenleyici için bir istek geliyor: “çalışmamı güvenle kaydet.” Otomatik kaydetmeyi seçmeden önce ne netleştirilmeli?', a: 'Neyin kaydedilmiş sayıldığını, kesintiden sonra kabul edilebilir kaybı, kurtarma geri bildirimini ve üzerine yazma davranışını netleştirin. Kullanıcıyla birlikte gözlemlenebilir bir kurtarma örneği seçin; otomatik kaydetme olası bir tasarımdır, gereksinimin kendisi değil.' },
  ];
  const SCENES = [ambiguousRequest, elicitationAndScope, observableBehavior, qualityWithConditions, acceptanceAndValidation, traceabilityMatrix, priorityAndRisk, requirementsUnderChange];
  const principles = {
    kind: 'page', id: 'principles', role: 'page',
    heading: 'Sekiz ilke, altı kontrol',
    lead: 'Her sahne için bir ilke, ardından altı kontrol: her birini açmadan önce cevabınıza karar verin.',   // one line: the six checks and their answers fit above the page footer
    printRole: 'İlkeler ve kontroller',
    build(body, api) {
      const cards = el('div', { class: 'principle-grid', style: 'gap:10px' }, SCENES.map((sc, i) => api.cue(el('a', { class: 'principle-card', href: `#/${sc.id}`, style: 'text-decoration:none;color:inherit;padding:10px 16px' }, [
        el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`), el('span', { class: 'pc-text' }, sc.principle), el('span', { class: 'pc-short' }, sc.principleShort),
      ]), `card-${i + 1}`)));
      cards.querySelectorAll('.pc-text').forEach((n) => { n.style.fontSize = '18px'; });
      cards.querySelectorAll('.pc-short').forEach((n) => { n.style.fontSize = '16px'; });
      const qa = el('ol', { class: 'qa-list', style: 'margin-top:6px;grid-template-columns:1fr 1fr 1fr;max-width:1600px' }, CHECKS.map((c, i) => {   // the six checks stay left of the presenter corner (x < 1664)
        const ans = el('p', { class: 'qa-a', id: `qa-a-${i + 1}`, hidden: '', style: 'font-size:16px;line-height:1.28' }, c.a);
        const btn = api.cue(el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': `qa-a-${i + 1}`, style: 'font-size:18px' }, [el('span', {}, `${i + 1}. ${c.q}`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+')]), `question-${i + 1}`);
        btn.addEventListener('click', () => { const open = btn.getAttribute('aria-expanded') === 'true'; btn.setAttribute('aria-expanded', open ? 'false' : 'true'); if (open) ans.setAttribute('hidden', ''); else ans.removeAttribute('hidden'); });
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
    ['Gereksinim (requirement)', 'Hizmetin ne yapması ya da neyi doğru tutması gerektiğini söyleyen, sağlanıp sağlanmadığını bir örneğin gösterebileceği biçimde yazılmış ifade. Bu dersinkiler R-01–R-05 ve Q-01.'],
    ['Davranış (işlevsel gereksinim)', 'Hizmetin bir koşul altında ne yaptığı: 30 dakikalık bir rezervasyonu kabul etmek, 121 dakikalığı reddetmek, mesaj iletilemediğinde rezervasyonu onaylı tutmak.'],
    ['Kalite gereksinimi', 'Bunu ne kadar iyi yaptığı; kabulü gözlemlenebilir: iş yükü ve ölçüm sınırıyla bir eşik (Q-01) ya da klavyeyle tamamlama gibi kategorik bir sonuç (R-05).'],
    ['İş kuralı', 'Kurumun, kimin neyi yapabileceğine dair koyduğu kural: kimliği doğrulanmış kişi yalnızca gelecekteki kendi rezervasyonunu iptal eder (R-03).'],
    ['Gerçekleştirim kararı', 'Kaydırıcı ya da ilişkisel veritabanı gibi bir geliştirme yolu. Hizmet ettiği gereksinimin yanında, tasarıma kaydedilir; gereksinim değildir.'],
    ['Gereksinim toplama (elicitation)', 'Bir isteğin arkasındaki durumu öğrenmek: ne olduğunu sormak, kullanımı adım adım izlemek, söyleneni çıkarılandan ayırmak.'],
    ['Kapsam', 'Bir sürümün sınırı: kimin ve neyin içeride olduğu. Dışarıda kalan ya bir kararla ertelenir ya da kazara atlanır.'],
    ['Varsayım', 'Kimsenin söylemediği, çıkarımla varılan bilgi; bir sahibi vardır. Bir paydaş onu olguya ya da karara dönüştürene kadar listede kalır.'],
    ['Kabul örneği', 'Beklenen sonucu belli, somut bir vaka; örneğin 120 dakika: kabul. Bir gereksinim böyle kontrol edilir, bir değişiklik böyle görülür.'],
    ['İzlenebilirlik (traceability)', 'Bir gereksinimden tasarım kararına, örneklerine ve kontrollerine giden, incelenebilir ve güncel tutulan bağlantılar.'],
    ['Doğrulama (verification)', 'Sistemin yazılı tanımıyla uyuşup uyuşmadığı.'],
    ['Geçerleme (validation)', 'Tanımın ihtiyaçla uyuşup uyuşmadığı.'],
    ['Öncelik', 'Güncel kısıtlar altında yarar, bağımlılık, belirsizlik, sonuç ve eforla açıklanan gerekçeli bir sıra; kısıtlar değişince değişir.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society, Guide to the Software Engineering Body of Knowledge (SWEBOK V4.0a)', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI, Computer Science Curricula 2023, final report', 'https://csed.acm.org/final-report/'],
    ['S25', 'W3C, Web Content Accessibility Guidelines 2.2', 'https://www.w3.org/TR/WCAG22/'],
    ['S46', 'ISO/IEC 25010:2023, SQuaRE product quality model', 'https://www.iso.org/standard/78176.html'],
  ];
  const IN_PRACTICE = 'Gereksinimler GitHub Issues, Jira ya da Azure Boards üzerinde iş kaydı ya da kullanıcı hikâyesi olarak tutulur. Kabul örnekleri çoğu zaman Given/When/Then senaryosu olarak yazılır; Cucumber ya da pytest-bdd gibi araçlar bunları kontrol olarak çalıştırır.';
  const PRACTICE_YEAR = (String(F.metadata && F.metadata.date).match(/\b(\d{4})\b/) || [])[1];
  if (!PRACTICE_YEAR) throw new Error('fixtures metadata.date carries no year for the dated In practice examples');
  const IN_PRACTICE_TITLE = `Uygulamada · ${PRACTICE_YEAR} yılından örnekler`;
  const HANDOFF_QUESTION = 'Yazılı bir kural tek başına rezervasyon, iptal ve hata durumlarının sırasını anlaşılır kılar mı?';
  const CARRIED = [
    'Gereksinim listesi: R-01–R-05 ve Q-01; her birinin bir kabul örneği ve değişmeyen bir tanımlayıcısı var.',
    'İzlenebilirlik matrisi: bir tasarım kararına, örneklere ve kontrollere bağlı R-01, R-02 ve R-03.',
    'Görünür tutulan açık maddeler: adillik politikası, “kimin için kolay” sorusu, ertelenen ziyaretçiler ve 14. haftaya kadar oda kapanışları.',
  ];
  const sources = {
    kind: 'page', id: 'sources', role: 'page',
    heading: 'Sonraki haftaya taşınanlar ve okuma kaynakları',
    lead: 'Gelecek hafta liste modellere dönüşüyor: bir rezervasyon hakkındaki hangi soruyu hangi çizim yanıtlar?',
    printRole: 'Devir, terimler, kaynaklar',
    build(body, api) {
      const left = el('div', { style: 'display:flex;flex-direction:column;gap:16px;min-height:0' }, [
        api.cue(el('div', { class: 'handoff', style: 'font-size:25px' }, [el('span', { class: 'muted', style: 'font-size:19px;display:block;margin-bottom:8px;font-family:var(--font-text);font-weight:500' }, '3. hafta bu soruyla başlıyor:'), el('span', { class: 'quote' }, HANDOFF_QUESTION)]), 'handoff'),
        el('div', { class: 'card' }, [el('div', { class: 'card-title' }, '3. haftaya taşınanlar'), el('ul', { style: 'font-size:19px;line-height:1.4;display:flex;flex-direction:column;gap:8px' }, CARRIED.map((t) => el('li', {}, t)))]),
        el('div', { class: 'card' }, [el('div', { class: 'card-title' }, IN_PRACTICE_TITLE), el('p', { style: 'font-size:19px;line-height:1.4' }, IN_PRACTICE)]),
      ]);
      const middle = el('div', { class: 'card', style: 'min-height:0' }, [el('div', { class: 'card-title' }, 'Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:22px;font-size:15.5px;line-height:1.28' }, TERMS.map(([t, d]) => el('div', { style: 'break-inside:avoid;margin-bottom:6px' }, [el('dt', {}, t), el('dd', {}, d)])))]);
      const right = el('div', { class: 'card', style: 'min-height:0' }, [el('div', { class: 'card-title' }, 'Bu dersin kaynakları'), el('ul', { class: 'source-list', style: 'font-size:18px;gap:9px' }, SOURCES.map(([k, t, u]) => el('li', {}, [el('span', { class: 'key' }, k), el('span', {}, [t, ' ', el('a', { class: 'url', href: u, style: 'font-size:15.5px' }, u)])])))]);   // ends above the presenter corner (y < 696)
      body.appendChild(el('div', { style: 'display:grid;grid-template-columns:600px minmax(0,1fr) 470px;gap:26px;height:100%;min-height:0' }, [left, middle, right]));
    },
    print(body) {
      body.appendChild(el('div', { class: 'print-columns' }, [
        el('div', {}, [
          el('div', { class: 'handoff' }, [el('span', { class: 'muted', style: 'display:block;font-size:14px' }, '3. hafta bu soruyla başlıyor:'), el('span', { class: 'quote' }, HANDOFF_QUESTION)]),
          el('h3', {}, '3. haftaya taşınanlar'), el('ul', {}, CARRIED.map((t) => el('li', {}, t))),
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
    week: 2, file: FILE,
    shortTitle: 'Hafta 02',
    wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'Anlamı belirsiz isteklerden doğrulanabilir gereksinimlere',
    question: 'Bir gereksinimin karşılandığını nasıl anlarız?',
    coverLead: '2. ders için öğrenci notları. Her sahne bir senaryo gösterir, tahmin etmenizi ister, mekanizmayı ortaya koyar, bir koşulu değiştirir, sonuçları karşılaştırır ve ilkeyi adlandırır. Sonraki sayfalar her sahnenin seçilmiş durumlarını açıklamalarıyla birlikte verir; gereksinim listesi sayfası da bu hafta yazılan gereksinimleri toplar.',
    coverNote: 'Campus Rooms kurgusal bir oda rezervasyon hizmetidir; bir kaynak belirtilmedikçe her ad, sayı, istek ve tarih bir öğretim örneğidir. “Örnek varsayım” olarak işaretlenen kurallar ve değerler o örneğe aittir. Geçici varyantlar yalnızca karşılaştırma içindir: asıl kurallar, listede yazdığı gibi kalır.',
    pages: [
      opening,
      outcomes,
      { kind: 'scene', scene: ambiguousRequest },
      { kind: 'scene', scene: elicitationAndScope },
      { kind: 'scene', scene: observableBehavior },
      { kind: 'scene', scene: qualityWithConditions },
      { kind: 'scene', scene: acceptanceAndValidation },
      { kind: 'scene', scene: traceabilityMatrix },
      { kind: 'scene', scene: priorityAndRisk },
      { kind: 'scene', scene: requirementsUnderChange },
      register,
      principles,
      sources,
    ],
  });
})();
