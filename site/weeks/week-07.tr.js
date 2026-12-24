/* Week 07. Original teaching data: plan/assets/demo-fixtures.json, anchors w07/*.
   The frozen shared shell owns navigation, state, recording mode and print.
   Each motion follows an operated step and leaves a readable, deterministic state.

   Turkish edition (week-07.tr.html): every user-visible string is Turkish. Fixture text is shown through
   trx(), which reads window.CAMPUS_ROOMS_FIXTURES_TR (demo-fixtures.tr.js and tr/week-07.js); comparisons,
   lookups and cue names keep the English fixture values. Terms: notes/week-07.tr-terminology.md. */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  const { el, s, text, arrow, chip, rich } = window.VC;
  const A = F.anchors, C = F.case;
  const CG = A['w07/commit-graph'], CI = A['w07/conflict-and-intent'];
  const CM = A['w07/clean-merge-wrong-behavior'], RV = A['w07/review-with-context'];
  const IF = A['w07/integration-frequency'], RP = A['w07/same-code-different-result'];
  const HX = A['w07/history-as-explanation'], RD = A['w07/ready-to-integrate'];
  const FILE = 'week-07.tr.html', WEEK_Q = 'Birkaç kişi, niyeti ya da güveni kaybetmeden tek bir sistemi birlikte nasıl değiştirebilir?';
  const TRANSFER = F.transfer_checks.w07, LOC = CG.location_demo;
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const focus = (node, on) => node.classList.toggle('is-focus', !!on);
  const title = (str) => el('div', { class: 'w7-title' }, str);
  const card = (children, cls = '') => el('div', { class: `card w7-card ${cls}` }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const printApi = { cue: (node) => node, motion: false };
  const verdict = (ok) => ok ? 'Kabul edildi' : 'Reddedildi';
  const verdictShort = (ok) => ok ? 'Kabul' : 'Ret';   // table cells: what a resolution does and what the rule requires
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  /** A file name inside an upper-cased Turkish title keeps the English case mapping (POLICY.PY, not POLİCY.PY). */
  const fileName = (str) => el('span', { lang: 'en' }, str);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((t) => el('li', {}, t)));
  const badge = (str, cls = '') => el('span', { class: `w7-tag ${cls}` }, str);
  const upper1 = (str) => str.charAt(0).toLocaleUpperCase('tr') + str.slice(1);
  const mark = (ok) => el('span', { class: `w7-mark ${ok ? 'is-ok' : 'is-bad'}`, 'aria-hidden': 'true' }, ok ? '✓' : '×');
  function status(str, kind = 'warn') {
    const node = el('div', { class: `w7-status w7-status--${kind}`, role: 'status' }, [el('span', { class: 'w7-symbol', 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : '?'), el('span', {}, str)]);
    // Only the kind changes: reveal classes (rv, is-shown) stay on the node.
    node.set = (txt, k) => { ['ok', 'bad', 'warn'].forEach((x) => node.classList.toggle(`w7-status--${x}`, x === k)); node.children[0].textContent = k === 'ok' ? '✓' : k === 'bad' ? '×' : '?'; node.children[1].textContent = txt; };
    return node;
  }
  const KW = new Set(['def', 'return', 'if', 'and', 'or', 'not', 'True', 'False', 'None', 'in', 'for', 'else', 'from', 'import']);
  function colored(src) {
    return src.split(/("[^"]*"|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*\b|\s+|[^\sA-Za-z0-9_"]+)/).filter(Boolean).map((t) =>
      t.startsWith('"') ? el('span', { class: 'str' }, t) : /^\d+$/.test(t) ? el('span', { class: 'num' }, t) : KW.has(t) ? el('span', { class: 'kw' }, t) : document.createTextNode(t));
  }
  /** Spoken names of the code panels; the cue names (first column) stay the logic. */
  const CODE_LABEL = { 'message-code': 'Mesaj kodu', message: 'Mesaj kodu', 'policy-code': 'Politika kodu', 'input-ancestor': 'Ortak atanın kodu', 'input-policy': 'A düzenlemesinin kodu', 'input-structure': 'B düzenlemesinin kodu', resolution: 'Seçilen çözümün kodu', 'dependency-1': 'Bağımlılığın kodu, kayıtlı çalıştırma', 'dependency-2': 'Bağımlılığın kodu, ikinci makine' };
  function code(api, src, name, small = false) {
    const root = el('div', { class: `w7-code${small ? ' w7-code--small' : ''}`, role: 'group', 'aria-label': CODE_LABEL[name] || name });
    root.setCode = (source) => {
      root.replaceChildren(...source.split('\n').map((ln, i) => cue(api, el('div', { class: 'w7-line' }, [el('span', { class: 'w7-ln', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'w7-src' }, ln ? colored(ln) : ' ')]), `${name}-line-${i + 1}`)));
    };
    root.setCode(src);
    root.focusLines = (lines) => [...root.children].forEach((row, i) => focus(row, lines.includes(i + 1)));
    return root;
  }
  function diff(api, before, after, name) {
    const root = el('div', { class: 'w7-diff', role: 'group', 'aria-label': 'Fark (diff): eksi bir satırı çıkarır, artı bir satır ekler' }, [
      cue(api, el('div', { class: 'w7-diff-row w7-diff-row--remove' }, [el('span', { class: 'w7-diff-sign' }, '−'), el('span', { class: 'w7-diff-source' }, before)]), `${name}-removed`),
      cue(api, el('div', { class: 'w7-diff-row w7-diff-row--add' }, [el('span', { class: 'w7-diff-sign' }, '+'), el('span', { class: 'w7-diff-source' }, after)]), `${name}-added`),
    ]);
    return root;
  }
  function glow(api, node, color = '255,209,102') {
    if (api.motion) api.animate(node, [{ filter: `drop-shadow(0 0 0 rgba(${color},0))` }, { filter: `drop-shadow(0 0 16px rgba(${color},.8))` }, { filter: `drop-shadow(0 0 0 rgba(${color},0))` }], { duration: 900, easing: 'ease-out' });
  }
  function changePulse(api, node, delay = 0) {
    if (api.motion) api.animate(node, [{ opacity: .3, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 460, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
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
    api.animate(token, [{ transform: `translate(${fx}px,${fy}px)`, opacity: 0 }, { transform: `translate(${fx}px,${fy}px)`, opacity: 1, offset: .12 }, { transform: `translate(${tx}px,${ty}px)`, opacity: 1, offset: .85 }, { transform: `translate(${tx}px,${ty}px)`, opacity: 0 }], { duration: opts.duration || 950, delay: opts.delay || 0, easing: 'cubic-bezier(.2,.7,.2,1)' });
  }
  function textRows(api, rows, prefix) {
    return rows.map(([k, v], i) => cue(api, el('div', { class: 'w7-review-row' }, [el('b', {}, k), el('span', {}, v)]), `${prefix}-${i + 1}`));
  }
  // A condition change opens the new condition directly at its first state. Its render already writes the
  // new condition's results into the revealed elements, so letting their fades, line drawing and moves play
  // from the previous state would show those results (the answer to the next prediction) for a moment.
  // Every motion the switch starts is settled before the next frame; Step, Back and Replay keep theirs.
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

  // Opening: two collaborators touch different files, and the promise drifts.
  const opening = {
    kind: 'page', id: 'opening', heading: 'Birleştirme yeşil. Hangi sınıra inanmalısınız?',
    lead: `${RV.author} rezervasyon kuralını değiştiriyor. ${RV.reviewer} bir mesaj ekliyor. Campus Rooms içinde farklı dosyaları düzenliyorlar.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      const left = cue(api, card([title([`${RV.author} · `, fileName(CM.policy_file)]), badge('R-02 · geçici varyant', 'w7-variant'), diff(api, LOC.before, LOC.after, 'policy-diff')]), 'policy-edit');
      const right = cue(api, card([title([`${RV.reviewer} · `, fileName(CM.message_file)]), code(api, trx(CM.copied_code), 'message-code')]), 'message-edit');
      // Two edits flow into one combined change: arrows draw in, then the join turns green.
      const join = window.VC.svg(1196, 92, { label: 'İki düzenleme tek bir değişiklikte birleşiyor', uid: (x) => `opening-${x}` });
      join.classList.add('w7-join');
      // arrows meet the top of the join circle, clear of its label
      const joins = [299, 897].map((x, i) => cue(api, arrow(join, { from: { x, y: 4 }, to: { x: i ? 614 : 582, y: 46 }, kind: 'accent', cls: 'rv rv--draw' }), `join-${i + 1}`));
      const node = s('g', { class: 'w7-join-node' }, [s('circle', { cx: 598, cy: 66, r: 21 }), text(598, 75, '✓', { class: 'w7-join-tick', 'text-anchor': 'middle' }), text(632, 74, 'Tek bir birleşik değişiklik', { class: 'w7-join-t' })]);
      join.appendChild(node); cue(api, node, 'combined-change');
      const merge = status('Düzenlemeler hâlâ ayrı.');
      const mergeBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w7-action' }, 'Düzenlemeleri birleştir'), 'combine');
      const checkBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w7-action', disabled: true }, 'Bir isteği kontrol et'), 'check-request');
      const answer = rv(el('div', { class: 'w7-note w7-note--warn' }, 'Dosyalar çakışmadan birleşti. Mesaj ile kural hâlâ uyuşmuyor; bu yüzden birleşik davranış ayrıca kontrol edilmeli.'));
      // What Ari sees: the new message makes a promise; the changed rule answers the request.
      const duration = el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Süre'), el('span', { class: 'v' }, `${CM.request_minutes} dakika`)]);
      const message = cue(api, rv(el('div', { class: 'w7-screen-msg' }, [el('small', {}, 'Mesaj'), el('span', {}, trx(CM.copied_message))])), 'screen-message');
      const result = cue(api, status('Henüz gönderilmedi'), 'screen-result');
      const screen = cue(api, window.VC.browser({ who: `${C.users[0].name} (${C.users[0].id})`, url: 'campus-rooms.example/book', cls: 'w7-screen', body: [
        el('div', { class: 'field' }, [el('span', { class: 'k' }, 'Oda'), el('span', { class: 'v' }, C.rooms[0])]), duration, message,
        el('span', { class: 'w7-fake-btn', 'aria-hidden': 'true' }, 'Rezerve et'), result] }), 'booking-screen');
      const question = card([title('Cevabı görmeden karar ver'), el('p', { class: 'w7-big', style: 'font-size:26px' }, 'İki düzenleme birleşirse davranış hazır mıdır?'), el('p', { class: 'w7-body', style: 'margin-top:8px' }, `${C.users[0].name} ${CM.request_minutes} dakikayı deniyor: mesajın sunduğu aralığın içinde, değişen kuralın sınırının üstünde.`)]);
      body.append(el('div', { class: 'w7-grid', style: 'grid-template-columns:minmax(0,1fr) 600px;gap:28px;height:100%' }, [
        el('div', { class: 'w7-stack' }, [el('div', { class: 'w7-grid w7-two' }, [left, right]), join, merge, el('div', { style: 'display:flex;gap:14px' }, [mergeBtn, checkBtn]), answer,
          el('p', { class: 'w7-small' }, 'Campus Rooms kurgusaldır. 90 dakika kuralı geçici bir denemedir; asıl 30–120 dakika kuralı bu dersin sonunda geri gelir.')]),
        el('div', { class: 'w7-stack' }, [question, el('div', { class: 'w7-title', style: 'margin:4px 0 -6px' }, `${C.users[0].name} ne görüyor?`), screen]),
      ]));
      const render = (st) => {
        body.dataset.state = String(st);
        merge.set(st ? trx(CM.merge_result) : 'Düzenlemeler hâlâ ayrı.', st ? 'ok' : 'warn');
        joins.forEach((a) => show(a, st >= 1)); node.classList.toggle('is-merged', st >= 1); node.querySelector('.w7-join-tick').style.opacity = st >= 1 ? 1 : 0;
        show(message, st >= 1); show(answer, st >= 2);
        result.set(st >= 2 ? `${trx(CM.outcome)}: ${CM.request_minutes} dakika` : st ? 'Göndermeye hazır' : 'Henüz gönderilmedi', st >= 2 ? 'bad' : 'warn');
        duration.classList.toggle('is-bad', st >= 2);
        mergeBtn.disabled = st >= 1; checkBtn.disabled = st !== 1;
        if (st === 1) { glow(api, node, '111,220,154'); glow(api, message); }
        if (st === 2) { glow(api, result, '255,139,123'); glow(api, message); }
      };
      mergeBtn.addEventListener('click', () => render(1)); checkBtn.addEventListener('click', () => render(2));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('p', {}, `${RV.author}, ${CM.policy_file} dosyasını; ${RV.reviewer} ise ${CM.message_file} dosyasını düzenliyor. Eksi bir satırı çıkarır; artı bir satır ekler.`),
        el('div', { class: 'print-columns', style: 'margin:16px 0' }, [el('div', {}, [title('Politika · R-02\'nin geçici varyantı'), diff(printApi, LOC.before, LOC.after, 'policy')]), el('div', {}, [title('Mesaj'), code(printApi, trx(CM.copied_code), 'message', true)])]),
        el('p', {}, `Tahmin: düzenlemeler birleşirse davranış hazır mıdır? Metin çakışmadan birleşir. ${CM.request_minutes} dakikalık bir isteğin sonucu “${trx(CM.outcome)}” olur; mesaj ise “${trx(CM.copied_message)}” der. Mesaj ile politika farklı davranışlar anlatır.`),
        el('div', { class: 'print-note' }, 'Paylaşılan bir değişikliğin amaçlanan bir davranışı, bir geçmişi, odaklı bir incelemesi ve birleşik sonucu sınayan kontrolleri olmalıdır. 90 dakika kuralı geçicidir.'));
    },
  };

  const OUTCOMES = [   // plan Section 2
    'Küçük bir commit grafiğini okumak; commit\'leri, dal referanslarını ve birleştirmeleri ayırt etmek.',
    'Metinsel bir çakışma ile uyumsuz bir davranış değişikliği arasındaki farkı açıklamak.',
    'Bir değişikliği incelemek için gereken bağlamı ve kanıtı belirlemek.',
    'Bağımlılık ve yapılandırma seçimlerinin tekrarlanabilirliği nasıl etkilediğini açıklamak.',
    'Bir değişikliğin neden yapıldığını geçmişe ve karar kayıtlarına dayanarak açıklamak.',
  ];
  const outcomes = {
    kind: 'page', id: 'outcomes', heading: 'Yazılımın sözleşmeleri var. Değişikliğin de bağlama ihtiyacı var.',
    lead: '6. haftada istekleri sınırlar boyunca izledik. Şimdi bu vaatler, sistemi birden çok kişi değiştirirken de korunmalı.', printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, t)]), `outcome-${i + 1}`));
      body.append(el('div', { class: 'w7-grid', style: 'grid-template-columns:760px minmax(0,1fr);gap:28px;height:100%' }, [
        el('ol', { class: 'outcome-list' }, rows), el('div', { class: 'w7-stack' }, [
          card([title('6. haftadan'), el('p', { class: 'w7-body' }, 'Bir rezervasyon sözleşmesi; sonuçları, hataların anlamını ve yeniden deneme kimliğini içerir. Karar kaydı, gerekçeleri ve kararın hangi koşulda yeniden ele alınacağını taşır.')]),
          card([title('Koruduğumuz vaatler'), ...textRows(api, [['R-01', 'Çakışan iki rezervasyonun ikisi birden onaylanamaz.'], ['R-02', `${C.duration_minutes.min}–${C.duration_minutes.max} dakika, sınırlar dâhil.`], ['R-03', `${upper1(trx(RV.ownership.rule).replace('R-03: ', ''))}.`]], 'rule')]),
          cue(api, el('div', { class: 'w7-note w7-note--warn' }, `${trx(CI.reason)} 90 dakikalık denemeyi kullanan her sahne onu geçici olarak işaretler.`), 'temporary-rule'),
          card([title('Bu dersin sorusu'), el('p', { class: 'w7-big' }, WEEK_Q)]),
        ]),
      ]));
    },
    print(body) { body.append(el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), list(OUTCOMES), el('h3', {}, 'Hatırlatma'), el('p', {}, '6. haftada istek ve sonuç sözleşmelerini, güvenli yeniden deneme kimliğini ve hangi koşulda yeniden ele alınacağı belli olan kararları kurduk.'), el('h3', {}, 'Örneğin başlangıç kuralları'), el('p', {}, `R-02, ${C.duration_minutes.min}–${C.duration_minutes.max} dakikayı sınırlar dâhil kabul eder. R-03, iptal hakkını yalnızca rezervasyonun sahibine verir. ${trx(CI.reason)}`)); },
  };

  // Preparation for the graph: saved, selected, committed and shared are separate states.
  const locations = {
    kind: 'page', id: 'what-is-saved', heading: 'Makinenizde kayıtlı olması, ekiple paylaşıldığı anlamına gelmez',
    lead: 'Tek bir politika düzenlemesini dört yer boyunca izleyin. Her eylem kaydın farklı bir bölümünü değiştirir.', printRole: 'Grafikten önce',
    build(body, api) {
      const cards = [], values = [], buttons = [];
      const strip = el('div', { class: 'w7-grid', style: 'grid-template-columns:repeat(4,minmax(0,1fr));gap:20px' });
      LOC.locations.forEach((item, i) => {
        const val = cue(api, el('div', { class: 'w7-location-value' }), `value-${item.id}`);
        const btn = cue(api, el('button', { type: 'button', class: 'preset-btn w7-location-btn' }, trx(item.action)), `action-${item.id}`);
        const box = cue(api, el('div', { class: 'w7-location' }, [el('div', { class: 'w7-location-num' }, String(i + 1)), el('h3', { style: 'font-size:26px' }, trx(item.name)), el('p', { class: 'w7-location-detail' }, trx(item.detail)), val, btn]), item.id);
        cards.push(box); values.push(val); buttons.push(btn); strip.append(box);
      });
      const state = status('Sonraki commit de uzak depo da hâlâ eski politikayı içeriyor.');
      const refs = cue(api, card([title('Hangi referans yer değiştirdi?'), el('div', { class: 'w7-grid w7-two' }, [el('div', { class: 'w7-body w7-mono', 'data-ref-local': '' }), el('div', { class: 'w7-body w7-mono', 'data-ref-shared': '' })])]), 'references');
      // The edit travels from place to place: the moving copy shows what each action carries.
      const token = el('div', { class: 'w7-flying', 'aria-hidden': 'true' });
      body.append(el('div', { class: 'w7-stack' }, [strip, state, refs, el('p', { class: 'w7-small' }, `${trx(LOC.unsaved)} Seçilen değişiklikler, çalışma dosyalarında sonradan yapılan düzenlemelerden farklı olabilir.`)]), token);
      const render = (st) => {
        body.dataset.state = String(st);
        values.forEach((v, i) => { v.textContent = i < 2 ? (st > i ? LOC.after : LOC.before) : (st > i ? LOC.local_after : LOC.local_before); });
        cards.forEach((n, i) => { n.classList.toggle('is-now', st === i); n.classList.toggle('is-done', st > i); });
        buttons.forEach((b, i) => { b.disabled = st !== i; });
        refs.querySelector('[data-ref-local]').textContent = `${LOC.branch} → ${st >= 3 ? LOC.local_after : LOC.local_before} · yerel`;
        refs.querySelector('[data-ref-shared]').textContent = `${LOC.shared_ref} → ${st >= 4 ? LOC.local_after : LOC.local_before}`;
        const captions = ['Düzenleyicide önerilen bir düzenleme var; çalışma dosyasını değiştirmek için onu kaydedin.', 'Çalışma dosyası değişti. Sonraki commit için seçilmiş içerik hâlâ eski.', 'Sonraki anlık görüntü hazır. Henüz yeni bir commit kaydedilmedi.', 'Commit yerel olarak var. Paylaşmak ayrı bir eylemdir.', 'Uzak depo güncellemeyi kabul etti. Uzak izleme referansı artık bunu gösteriyor.'];
        state.set(captions[st], st === 4 ? 'ok' : 'warn');
        if (st > 1) fly(api, body, token, values[st - 2], values[st - 1], { label: st === 2 ? LOC.after : LOC.local_after });
        if (st > 0) { changePulse(api, values[st - 1], st > 1 ? 760 : 0); glow(api, cards[st - 1]); }
      };
      buttons.forEach((b, i) => b.addEventListener('click', () => render(i + 1)));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) { body.append(el('div', { class: 'print-columns' }, LOC.locations.map((item, i) => el('div', {}, [el('h3', {}, `${i + 1}. ${trx(item.name)}`), el('p', {}, `${trx(item.action)}. ${trx(item.detail)}`)]))), el('h3', {}, 'Düzenleme ve referanslar'), el('p', {}, `${LOC.file} dosyasında ${LOC.before} satırı ${LOC.after} olur. Commit kaydedildiğinde yerel ${LOC.branch} referansı ${LOC.local_before} yerine ${LOC.local_after} commit\'ini gösterir. ${LOC.shared_ref}, paylaşım onu güncelleyene kadar ${LOC.local_before} üzerinde kalır. ${trx(LOC.unsaved)}`)); },
  };

  // 1. A branch label moves independently of the recorded nodes.
  const commitGraph = {
    id: 'commit-graph', role: 'anchor', heading: 'Dal adı yer değiştirir. Kaydedilmiş commit yerinde kalır.',
    lead: 'Ebeveyn (parent) bağlantılarını okuyun: her değişikliğin hangi anlık görüntünün üzerine kurulduğunu gösterirler.',
    principle: 'Geçmiş, değişiklikler arasındaki ilişkileri kaydeder; dal adları değişikliklerin kendisi değil, yer değiştirebilen referanslardır.',
    principleShort: 'Ebeveynleri izleyin; adların nasıl yer değiştirdiğine bakın.',
    conditions: [
      { id: 'diverged', baseline: true, label: 'Aynı atadan ayrılan iki çalışma kolu', short: 'Ayrışan işler', states: [
        { caption: 'Aynı başlangıç görüntüsünden iki farklı değişiklik çıkabilir.', prompt: { question: 'Dal adı nedir?', options: ['Her dosyanın kalıcı bir kopyası', 'Bir commit\'i gösteren, yer değiştirebilen bir referans', 'İçindeki değişikliklerin doğru olduğunun güvencesi'] } },
        { caption: `**${CG.commits[0].id}:** süre politikasını kaydeder. Commit, bir anlık görüntüyü ve onun kayıtlı atalarını temsil eder.` },
        { caption: `**${CG.commits[1].id}:** iptalde sahiplik kontrolünü ekler. Ebeveyni ${CG.commits[0].id}. Dal adı bu yeni anlık görüntüye geçer.` },
        { caption: `**${CG.commits[2].id}:** ${LOC.branch} dalı ilerler. Üst sınırı **${CI.variant_max} dakika** yapar; bu geçici bir varyanttır.` },
        { caption: `**${CG.commits[3].id}:** limit-message dalı **${CG.commits[1].id}** üzerinden gelişir. İki commit\'in atası ortaktır; hiçbiri diğerini içermez.` },
        { caption: `**${CG.commits[4].id}:** bir birleştirme commit\'i; **iki ebeveyni** var: ${CG.commits[4].parents.join(' ve ')}. İki geçmiş artık bağlı; davranışlarının yine de kontrol edilmesi gerekir.` },
        { caption: `**${CG.commits[5].id}:** sonraki bir commit asıl **${C.duration_minutes.max} dakika** kuralını geri getirir; main de ebeveyn bağlantıları boyunca ona ilerler. Önceki anlık görüntüler geçmişte kalır.`, principle: true },
      ] },
      { id: 'fast-forward', label: 'Bir dalın ucu, diğer dalın ucunun atası', short: 'Ayrışma yok', states: [
        { caption: `main dalı ${LOC.local_before}, politika dalı ${LOC.local_after} üzerinde. main dalında ayrı bir değişiklik olmadı.`, prompt: { question: 'main, politika değişikliğini nasıl içerebilir?', options: ['Dosyaları çoğaltarak', 'Her zaman iki ebeveynli bir commit oluşturarak', 'main adını, ondan türeyen commit\'e taşıyarak'] } },
        { caption: 'Var olan ebeveyn bağlantısını izleyin. main dalının şu anki geçmişinin tamamı zaten politika dalında.' },
        { caption: `main dalı **${LOC.local_before} yerine ${LOC.local_after}** commit\'ini göstermeye başlar. Buna **ileri sarma (fast-forward)** denir; birleştirme commit\'i eklemez.` },
        { caption: 'Ayrışan bir geçmişin uzlaştırılması gerekir. İleri sarma ise yalnızca bir referansı var olan ata zinciri boyunca taşır.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 370, { label: 'Ebeveyn ilişkileri ve yer değiştiren dal adlarıyla altı kayıtlı anlık görüntü', uid: api.uid });
      svg.classList.add('w7-graph'); cue(api, svg, 'graph');
      const points = { c1: [88, 207], c2: [300, 207], c3: [560, 104], c4: [560, 315], c5: [890, 207], c6: [1140, 207] };
      const edges = [];
      CG.commits.forEach((commit, i) => commit.parents.forEach((parent) => {
        const a = points[parent], b = points[commit.id];
        const edge = arrow(svg, { from: { x: a[0] + 24, y: a[1] }, to: { x: b[0] - 27, y: b[1] }, kind: i === 4 ? 'violet' : 'accent', cls: 'rv rv--draw' });
        cue(api, edge, `parent-${parent}-${commit.id}`); edges.push({ node: edge, at: i + 1, id: commit.id });
      }));
      const nodes = CG.commits.map((commit, i) => {
        const [x, y] = points[commit.id];
        // Use absolute SVG coordinates: the shared print rule clears reveal transforms.
        const g = s('g', { class: `w7-commit rv${commit.parents.length > 1 ? ' w7-merge' : ''}` }, [s('circle', { cx: x, cy: y, r: 25 }), text(x, y + 7, commit.id, { class: 'w7-cid' })]);
        // Each message is explained in the snapshot card; concise graph labels stay clear of the edges.
        const labels = [ 'Süre politikası', 'Sahiplik kontrolü', 'Geçici sınır', 'Kopya mesaj', 'İki ebeveyn', 'Asıl kurala dönüş' ];
        g.appendChild(text(x, y + 49, labels[i], { class: 'w7-cmsg' }));
        cue(api, g, `commit-${commit.id}`); svg.appendChild(g); return g;
      });
      const branch = (name, kind) => {
        const w = name.length * 10 + 26;
        const g = s('g', { class: `w7-branch w7-branch--${kind}` }, [s('rect', { x: -w / 2, y: -15, width: w, height: 30, rx: 8 }), text(0, 6, name, { 'text-anchor': 'middle' })]);
        svg.appendChild(g); cue(api, g, `branch-${name}`); return g;
      };
      const branches = { main: branch('main', 'main'), policy: branch(LOC.branch, 'policy'), message: branch('limit-message', 'message') };
      const snapshotTitle = el('div', { class: 'w7-title' });
      const snapshotBody = el('div', { class: 'w7-body' });
      const snapshot = cue(api, card([snapshotTitle, snapshotBody]), 'snapshot');
      const meaning = cue(api, card([title('Bu çizim nasıl okunur?'), ...CG.legend.map((l) => el('p', { class: 'w7-small', style: 'margin-bottom:7px' }, trx(l)))]), 'legend');
      const message = cue(api, rv(el('div', { class: 'w7-note w7-note--warn' })), 'comparison');
      stage.append(el('div', { class: 'w7-stack' }, [svg, el('div', { class: 'w7-grid w7-two', style: 'min-height:170px' }, [snapshot, meaning]), message]));
      return { svg, nodes, edges, branches, snapshotTitle, snapshotBody, message, positions: {} };
    },
    render(h, v, api) {
      const st = v.state, base = v.conditionId === 'diverged';
      const visible = base ? Math.max(1, st) : 3;
      h.nodes.forEach((node, i) => { show(node, i < visible); node.classList.toggle('is-now', base ? i === Math.max(0, st - 1) : i === 2); });
      h.edges.forEach((e) => show(e.node, base ? e.at <= visible : e.id === 'c2' || e.id === 'c3'));
      const place = (key, pos, on) => {
        const node = h.branches[key]; node.style.display = on ? '' : 'none'; if (!on) return;
        const from = h.positions[key]; node.setAttribute('transform', `translate(${pos[0]} ${pos[1]})`);
        if (api.motion && from && (from[0] !== pos[0] || from[1] !== pos[1])) api.animate(node, [{ transform: `translate(${from[0]}px,${from[1]}px)` }, { transform: `translate(${pos[0]}px,${pos[1]}px)` }], { duration: 700, easing: 'cubic-bezier(.2,.7,.2,1)' });
        h.positions[key] = pos;
      };
      place('main', base ? (st >= 6 ? [1140, 151] : st >= 2 ? [300, 151] : [88, 151]) : st >= 2 ? [560, 14] : [300, 151], true);
      place('policy', base ? st >= 5 ? [890, 151] : [560, 48] : [560, 48], base ? st >= 3 : true);
      place('message', [560, 260], base && st >= 4);
      const cid = base ? CG.commits[Math.max(0, st - 1)].id : 'c3';
      const snapshot = CG.snapshots[cid];
      h.snapshotTitle.textContent = `${cid} · ${base && st < 1 ? 'ilk kayıtlı anlık görüntü' : 'kayıtlı içerik'}`;
      h.snapshotBody.replaceChildren(el('p', { class: 'w7-mono' }, `MAX_MINUTES = ${snapshot.max_minutes}`), el('p', { class: 'w7-small', style: 'margin-top:7px' }, trx(CG.commits.find((c) => c.id === cid).message)), el('p', { class: 'w7-small', style: 'margin-top:6px' }, snapshot.message_max ? `Mesajdaki sınır: ${snapshot.message_max} dakika.` : 'Bu anlık görüntüde süre mesajı yok.'));
      show(h.message, (base && st >= 5) || (!base && st >= 2));
      h.message.textContent = base ? (st === 5 ? `c5 commit\'inde kural ${snapshot.max_minutes}, mesaj ${snapshot.message_max} diyor. Birbirine bağlanan iki geçmiş yine de çelişkili bir vaatte bulunabilir.` : 'Asıl kurala dönüş de kayıtlı bir değişikliktir. Bir adı taşımak, önceki commit\'leri ve ebeveyn bağlantılarını korur.') : `${trx(CG.fast_forward_example)}.`;
      if (api.motion && base && st > 0) glow(api, h.nodes[st - 1]);
    },
    print: [
      { title: 'Ortak ata ve onun ebeveyni', condition: 'diverged', state: 2, caption: 'Hangisi yer değiştirebilir: kayıtlı bir anlık görüntü mü, ebeveyn ilişkisi mi, yoksa dal adı mı? Dal adı, kaydedilen bir sonraki commit\'e geçer.', note: 'Commit, bir anlık görüntüyü ve onun ebeveyn ilişkisini kaydeder. Dal adı bir commit\'i gösterir; sonraki bir commit bu adı kendi üzerine taşıyabilir.' },
      { title: 'Aynı atadan türeyen iki commit', condition: 'diverged', state: 4, note: 'c3 ve c4, ikisi de c2 commit\'inden türer. Biri politikayı değiştirir; diğeri kopyalanmış bir mesaj ekler. Hiçbiri diğerini içermez.' },
      { title: 'İki ebeveynli birleştirme ve ardından asıl kurala dönüş', condition: 'diverged', state: 6, principle: true, caption: 'c5, iki ebeveynli bir birleştirme olarak c3 ile c4 commit\'lerini bağlar. Sonraki c6 asıl kurala dönüşü kaydeder ve main ona geçer. Kaydedilen altı commit\'in hepsi geçmişte kalır.', note: 'c5 commit\'inde 90 dakikalık politika ile 120 dakikalık mesaj uyuşmaz. c6, asıl 120 dakika sınırını geri getirir; entegrasyona hazırlık sahnesi bu dönüşü kontrol eder. Birleştirme geçmişleri birbirine bağlar; birleşik davranışın ayrıca kontrol edilmesi gerekir.' },
      { title: 'Değişiklik: ayrışma yok, bu yüzden referans ileri sarılabilir', condition: 'fast-forward', state: 2, note: 'main dalının bulunduğu c2, c3 commit\'inin atasıdır. main adını c3 commit\'ine taşımak yeni bir birleştirme commit\'i gerektirmez. Daha kısa sınır, geçici olarak işaretlenmiş bir varyant olarak kalır.' },
    ],
  };

  // 2. Resolve a conflict using both intended changes and observable boundaries.
  const predicate = (name) => CI.snippets.find((x) => x.name === `${name} duration predicate`);
  const allowed = (n) => CI.min_minutes <= n && n <= CI.variant_max;   // R-02 under the temporary variant
  const resultOf = (name, n) => predicate(name).cases.find((c) => c.args[0] === n).expected;
  const WRONG = CI.check_values.filter((n) => resultOf('bad', n) !== allowed(n));
  const conflict = {
    id: 'conflict-and-intent', role: 'anchor', heading: 'Çakışmayı kaldırmak kuralı da kaldırabilir.',
    lead: `Aynı kontrolde iki düzenleme: geçici ${CI.variant_max} dakika sınırı ve daha açık bir fonksiyon. Hangi anlam korunur?`,
    principle: 'Bir çakışma çözümü yalnızca çakışma işaretlerini silmekle kalmamalı; niyetleri uzlaştırmalı ve birleşik davranışı doğrulamalıdır.',
    principleShort: 'İki niyeti de koruyun, sonra sınırı kontrol edin.',
    conditions: [
      { id: 'lost-bound', baseline: true, label: 'Çözüm üst sınırı kaybediyor', short: 'Metin düzgün, kural kayıp', states: [
        { caption: 'Ortak atayla ve önerilen iki düzenlemeyle başlayın. İkisi de aynı fonksiyonun aynı satırlarını yeniden yazıyor.', prompt: { question: 'Çözüm neyi korumalı?', options: ['Amaçlanan kuralı ve yararlı yeniden yapılandırmayı', 'Soldaki sürümü, olduğu gibi', 'Sağdaki sürümü, olduğu gibi'] } },
        { caption: `İki düzenleme aynı satırları yeniden yazdığı için birleştirme **metinsel çakışma** ile durur. A düzenlemesi üst sınırı **${CI.original_max} yerine ${CI.variant_max}** yapar ve üst sınır kontrolünü yeniden yazar; B düzenlemesi gövdeyi tek bir mantıksal karara indirir.` },
        { caption: 'Bu çözüm geçerli bir sözde kod ve çakışma işaretleri yok. Ama dönüş değeri yalnızca **alt sınırı** kontrol ediyor.' },
        { caption: `**${WRONG.join(', ').replace(/, (?=[^,]*$)/, ' ve ')} dakika kabul ediliyor.** R-02 bunların hepsini reddeder: geçici üst sınır kaybolmuş.` },
        { caption: 'Temiz görünen bir dosya yine de yanlış kararı içerebilir. Sınır sonuçlarını R-02 ile karşılaştırın.', principle: true },
      ] },
      { id: 'intent-kept', label: 'Çözüm iki niyeti de koruyor', short: 'Niyet korundu', states: [
        { caption: 'Geçici kuralı ve daha kısa kontrol fonksiyonunu koruyun.', prompt: { question: 'İki çözümü hangi kanıt ayırt eder?', options: ['Çakışma işaretlerinin silinip silinmediği', 'Birleşik fonksiyonun onaylanmış sınırları uygulayıp uygulamadığı', 'Dosyanın kısalıp kısalmadığı'] } },
        { caption: `**MAX_MINUTES = ${CI.variant_max}** satırını ve sınırları dâhil eden alt ve üst karşılaştırmaları koruyun.` },
        { caption: `**${CI.variant_max} kabul edildi, ${CI.variant_max + 1} ve ${CI.check_values[5]} reddedildi.** Amaçlanan sınır korunuyor.` },
        { caption: 'Çözüm hem yeni kuralı hem de yapısal iyileştirmeyi koruyor.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const inputs = [['Ortak ata', CI.display.ancestor, 'ancestor'], ['A düzenlemesi · geçici politika', CI.display.policy, 'policy'], ['B düzenlemesi · yeni yapı', CI.display.structure, 'structure']].map(([label, src, key]) => {
        // highlight the lines each edit changed; edit B rewrites the whole body that edit A also touched
        const c = code(api, src, `input-${key}`, true); c.focusLines(key === 'policy' ? [1, 5] : key === 'structure' ? [3, 4, 5, 6] : []);
        return cue(api, card([title(label), c]), key);
      });
      // The requirement both edits serve stays beside them.
      const requirement = cue(api, card([title('R-02 · geçici varyant'), el('div', { class: 'w7-req' }, [
        el('p', { class: 'w7-req-rule' }, ['Bir rezervasyon ', el('b', {}, `${CI.min_minutes}–${CI.variant_max} dakika`), ' sürer (sınırlar dâhil).']),
        el('p', { class: 'w7-small' }, 'A düzenlemesi bu sınırı uygular. B düzenlemesi aynı kuralı daha anlaşılır bir yapıya taşır.')])], 'w7-req-card'), 'requirement');
      const resolutionCode = code(api, CI.display.bad, 'resolution');
      const resolution = cue(api, rv(card([title('Seçilen çözüm'), resolutionCode, el('p', { class: 'w7-small', style: 'margin-top:8px' }, 'Python benzeri sözde kod: dönüş değeri, süreye izin verilip verilmediğini söyler.')])), 'chosen-resolution');
      const rows = CI.check_values.map((n, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, String(n)), el('td', {}, ''), el('td', {}, verdictShort(allowed(n))), el('td', {})]), `boundary-${i + 1}`));
      const table = el('table', { class: 'w7-table', 'aria-label': 'Geçici 90 dakika kuralı altında süre sonuçları' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Dakika'), el('th', {}, 'Çözüm ne yapıyor'), el('th', {}, 'R-02 ne istiyor'), el('th', {}, 'Uyuşuyor mu?')])), el('tbody', {}, rows)]);
      const checks = cue(api, rv(card([title('Sınır karşılaştırması · geçici varyant'), table])), 'checks');
      stage.append(el('div', { class: 'w7-stack' }, [el('div', { class: 'w7-grid w7-three', style: 'height:253px;flex:0 0 auto' }, inputs),
        el('div', { class: 'w7-grid', style: 'grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);flex:1' }, [el('div', { class: 'w7-stack', style: 'gap:12px' }, [requirement, resolution]), checks])]));
      const tokens = [CI.display.good.split('\n')[0], CI.display.good.split('\n')[2].trim()].map((str, i) => cue(api, el('div', { class: 'w7-flying', 'aria-hidden': 'true' }, str), `combined-intent-${i + 1}`));
      stage.append(...tokens);
      return { stage, inputs, requirement, resolution, resolutionCode, checks, rows, tokens };
    },
    render(h, v, api) {
      const good = v.conditionId === 'intent-kept', st = v.state;
      show(h.resolution, st >= (good ? 1 : 2)); show(h.checks, st >= (good ? 2 : 3));
      h.resolutionCode.setCode(good ? CI.display.good : CI.display.bad);
      h.resolutionCode.focusLines(st > 0 ? [3] : []);
      h.resolution.classList.toggle('is-bad', !good); h.resolution.classList.toggle('is-ok', good);
      h.inputs.forEach((n, i) => focus(n, st === 1 && i > 0));
      focus(h.requirement, st === (good ? 2 : 3));
      h.rows.forEach((row, i) => { const n = CI.check_values[i], actual = resultOf(good ? 'good' : 'bad', n), agree = actual === allowed(n); row.children[1].textContent = verdictShort(actual); row.children[3].replaceChildren(mark(agree), agree ? 'Evet' : 'Hayır'); row.classList.toggle('is-bad', !agree); row.classList.toggle('is-ok', agree); });
      // The correct resolution visibly carries both pieces of intent into one function.
      // The final code is already in place, so cancelling motion or stepping back loses no information.
      if (api.motion && good && st === 1) {
        const stageRect = h.stage.getBoundingClientRect(), scale = stageRect.width / 1264;
        const target = h.resolutionCode.getBoundingClientRect();
        h.tokens.forEach((token, i) => {
          const source = h.inputs[i + 1].getBoundingClientRect();
          const fromX = (source.left - stageRect.left) / scale + 12, fromY = (source.top - stageRect.top) / scale + 46;
          const toX = (target.left - stageRect.left) / scale + 28, toY = (target.top - stageRect.top) / scale + 6 + i * 54;
          api.animate(token, [{ transform: `translate(${fromX}px,${fromY}px)`, opacity: 0 }, { transform: `translate(${fromX}px,${fromY}px)`, opacity: 1, offset: .12 }, { transform: `translate(${toX}px,${toY}px)`, opacity: 1, offset: .85 }, { transform: `translate(${toX}px,${toY}px)`, opacity: 0 }], { duration: 1050, delay: i * 150, easing: 'cubic-bezier(.2,.7,.2,1)' });
        });
      }
      if (!good && st === 2) changePulse(api, h.resolutionCode);
      if (st === (good ? 2 : 3)) glow(api, h.checks, good ? '111,220,154' : '255,139,123');
    },
    print: [
      { title: 'Ortak ata ve düzenlemeler: iki niyet tek bir kontrolü değiştiriyor', condition: 'lost-bound', state: 1, caption: 'Hangi niyetler korunmalı? Daha kısa olan geçici politika ve daha anlaşılır kontrol yapısı. Çözüme bakmadan önce ortak atayı ve iki düzenlemeyi okuyun.', note: 'Bir düzenleme üst sınırı 120 dakikadan geçici olarak 90 dakikaya indirir; diğeri, sınırları dâhil eden aralık kontrolünü yeniden yazar. Metinsel çakışma, bu niyetlerin nasıl birleştirileceğini sorar.' },
      { title: 'Geçerli görünen bir çözüm üst sınırı kaybediyor', condition: 'lost-bound', state: 3, note: 'Gösterilen çözüm 91, 120 ve 121 dakikayı kabul eder. Üçü de R-02\'nin geçici üst sınırını ihlal eder. Söz diziminin geçerli olması ve işaretlerin silinmesi, politikanın nasıl davrandığı sorusunu yanıtlamaz.' },
      { title: 'Yeni kuralı ve daha anlaşılır yapıyı koruyun', condition: 'intent-kept', state: 3, principle: true, note: 'Çözüm, MAX_MINUTES = 90 satırını ve sınırları dâhil eden iki karşılaştırmayı korur. Tablo; alt sınırı, değişen üst sınırı ve onu aşan süreleri kapsar.' },
    ],
  };

  // 3. Different files can describe incompatible behavior after a clean merge.
  const cleanMerge = {
    id: 'clean-merge-wrong-behavior', role: 'bridge', heading: 'Farklı dosyalar tek bir vaat konusunda yine de çelişebilir.',
    lead: `Geçici politika ${CM.request_minutes} dakikayı reddediyor. Yeni mesaj size ne söyleyecek?`,
    principle: 'Metinsel entegrasyon ile anlamsal entegrasyon farklı türden kanıtlardır.',
    principleShort: 'Vaadi, birleşen dosyaların bütününde kontrol edin.',
    conditions: [
      { id: 'copied', baseline: true, label: 'Mesaj ikinci bir sınır saklıyor', short: 'Kopya sınır', states: [
        { caption: 'İki dosya ayrı çalışma kollarında değiştirildi.', prompt: { question: 'Çakışmasız bir metinsel birleştirme burada neyi ortaya koyar?', options: ['Kullanıcıya verilen vaadin tutarlı olduğunu', 'Metnin, çözülmemiş bir metinsel çakışma kalmadan birleştiğini', 'İlgili her kontrolün geçtiğini'] } },
        { caption: '**Metin çakışmadan birleşti.** Politika ve mesaj farklı dosyalarda düzenlenmişti.' },
        { caption: `**${CM.request_minutes} dakikalık** bir istek **${trx(CM.outcome)}**. Mesaj ise hâlâ **${CM.hard_coded_max}** dakikaya kadar süre öneriyor.` },
        { caption: 'Aynı kararın iki kopyası birbirinden ayrıştı. Birleşik kullanıcı deneyimini gözden geçirin.', principle: true },
      ] },
      { id: 'derived', label: 'Mesaj onaylanmış politikayı okuyor', short: 'Tek politika kaynağı', states: [
        { caption: 'Mesajın değerlerini nereden aldığını değiştirin; istek ve kural aynı kalsın.', prompt: { question: 'Mesaj, değerini nereden almalı?', options: ['Süre kontrolünün de kullandığı onaylanmış politikadan', 'messages.py içindeki ikinci bir sabitten', 'main dalından kopyalanmış eski mesajdan'] } },
        { caption: 'Mesaj, alt ve üst sınırı policy.py dosyasından alıyor. Böylece süre kontrolüyle aynı onaylanmış değerleri izliyor.' },
        { caption: `Aynı **${CM.request_minutes} dakikalık** istek reddediliyor. Mesaj artık **${CI.min_minutes}–${CI.variant_max} dakika** diyor; bu da kararla uyuşuyor.` },
        { caption: 'Tek politika kaynağı, kullanıcıya gösterilen mesajı açıkladığı davranışa bağlar.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const merge = cue(api, status('İki düzenleme ayrı.'), 'merge-status');
      const policyCode = code(api, CM.policy_code, 'policy-code');
      const messageCode = code(api, trx(CM.copied_code), 'message-code');
      const policy = cue(api, card([el('div', { class: 'w7-title w7-mono', style: 'text-transform:none' }, CM.policy_file), badge('R-02 · geçici varyant', 'w7-variant'), el('div', { style: 'height:8px' }), policyCode]), 'policy-file');
      const message = cue(api, card([el('div', { class: 'w7-title w7-mono', style: 'text-transform:none' }, CM.message_file), messageCode]), 'message-file');
      const userMessage = el('div', { class: 'w7-big' });
      const result = cue(api, rv(card([title(`${C.users[0].name} ${CM.request_minutes} dakika istiyor`), status(trx(CM.outcome), 'bad'), el('div', { class: 'w7-title', style: 'margin-top:15px' }, 'Mesaj ne diyor?'), userMessage])), 'user-result');
      // One promise, two places: the limit validation enforces beside the limit the message announces.
      const sides = [el('span', { class: 'chip chip--accent' }), el('span', { class: 'w7-compare-op', 'aria-hidden': 'true' }), el('span', { class: 'chip chip--warn' }), el('span', { class: 'w7-small' })];
      const compare = cue(api, rv(el('div', { class: 'w7-compare', role: 'group', 'aria-label': 'Uygulanan sınır ile duyurulan sınırın karşılaştırması' }, sides)), 'limit-comparison');
      const conclusion = cue(api, rv(el('div', { class: 'w7-note' })), 'conclusion');
      stage.append(el('div', { class: 'w7-stack' }, [merge, el('div', { class: 'w7-grid w7-two', style: 'height:236px;flex:0 0 auto' }, [policy, message]), compare, result, conclusion]));
      return { merge, policyCode, messageCode, message, userMessage, result, compare, sides, conclusion };
    },
    render(h, v, api) {
      const derived = v.conditionId === 'derived', st = v.state;
      h.merge.set(st > 0 ? trx(CM.merge_result) : 'İki düzenleme ayrı.', st > 0 ? 'ok' : 'warn');
      h.messageCode.setCode(trx(derived && st >= 1 ? CM.derived_code : CM.copied_code));
      h.userMessage.textContent = trx(derived ? CM.derived_message : CM.copied_message);
      h.userMessage.className = `w7-big ${derived ? 'w7-ok' : 'w7-warn'}`;
      show(h.result, st >= 2); show(h.compare, st >= 2); show(h.conclusion, st >= 3);
      const announced = derived ? CM.variant_max : CM.hard_coded_max, agree = announced === CM.variant_max;
      h.sides[0].textContent = `${CM.policy_file} · uygulanan: ${CM.variant_max}`;
      h.sides[1].textContent = agree ? '=' : '≠'; h.sides[1].className = `w7-compare-op ${agree ? 'is-ok' : 'is-bad'}`;
      h.sides[2].textContent = `${CM.message_file} · duyurulan: ${announced}`; h.sides[2].className = `chip ${agree ? 'chip--ok' : 'chip--warn'}`;
      h.sides[3].textContent = agree ? 'tek kaynak, tek vaat' : 'tek vaadin iki kopyası';
      h.conclusion.textContent = derived ? 'Ret kararı ve açıklaması artık aynı politikayı izliyor.' : 'Metinsel birleştirme başarılı oldu; kullanıcıya verilen birleşik vaat ise kendisiyle çelişiyor.';
      focus(h.message, st === 1 && derived);
      h.policyCode.focusLines(st >= 2 ? [CM.policy_code.split('\n').findIndex((ln) => /^MAX_MINUTES\s*=/.test(ln)) + 1] : []);
      h.messageCode.focusLines(st >= 2 ? (derived ? [1, 4] : [2]) : []);
      if (st === 2) { glow(api, h.result, derived ? '111,220,154' : '255,139,123'); glow(api, h.compare, derived ? '111,220,154' : '255,139,123'); }
    },
    print: [
      { title: 'Çakışmasız bir birleştirme ve ardından çelişkili davranış', condition: 'copied', state: 3, principle: true, note: 'İki dosya metinsel çakışma olmadan birleşir. Geçici 90 dakika kuralı 100 dakikalık bir rezervasyonu reddeder; mesaj ise hâlâ 120 dakikaya kadar süre önerir.' },
      { title: 'Değişiklik: mesaj aynı onaylanmış politikayı okuyor', condition: 'derived', state: 3, note: 'İstek ve geçici politika aynı kalır. Politikadan türetilen mesaj “30–90 dakika arası seçin” olur; bu da ret kararıyla uyuşur.' },
    ],
  };

  // 4. A review packet connects purpose, diff, checks, required concerns and a decision.
  const review = {
    id: 'review-with-context', role: 'anchor', heading: 'Bir fark (diff), kontrol edebileceğiniz bir iddia ister.',
    lead: 'Önce değişikliği okuyun; sonra amacı, kısıtları, kontrolleri ve her inceleme yorumunun gerekçesini görün.',
    principle: 'İnceleme, bir değişiklik üzerine kanıta dayalı bir konuşmadır; onu yazan kişinin ne kadar ikna edici konuştuğuna dair bir oylama değildir.',
    principleShort: 'Amacı ve kontrolleri görünür kılın.',
    conditions: [
      { id: 'mixed', baseline: true, label: 'Politika değişikliği, ilgisiz bir ad değişikliğini de içeriyor', short: 'Karma değişiklik', states: reviewStates('mixed') },
      { id: 'focused', label: 'İlgisiz ad değişikliği ayrıca inceleniyor', short: 'Odaklı değişiklik', states: reviewStates('focused') },
      { id: 'automated', label: 'Aynı karma farkın taslağını bir asistan hazırladı', short: 'Asistan taslağı', states: reviewStates('automated') },
    ],
    setup(stage, api) {
      const author = cue(api, el('p', { class: 'w7-small', style: 'margin-bottom:8px' }), 'description');
      const dc = diff(api, LOC.before, LOC.after, 'policy-diff');
      const msg = el('p', { class: 'w7-small w7-mono', style: 'margin-top:8px' });
      const rename = el('p', { class: 'w7-small', style: 'margin-top:6px' });
      const changes = cue(api, card([title('Önerilen değişiklik · − çıkarır, + ekler'), author, dc, msg, rename]), 'diff');
      const packet = cue(api, rv(card([title('İnceleyen neye ihtiyaç duyar?'), ...textRows(api, [['Amaç', trx(RV.packet.requirement)], ['Kısıt', trx(RV.constraint)], ['Alternatifler', RV.alternatives.map(trx).join(' / ')]], 'context')])), 'context');
      const checkLines = [el('p', { class: 'w7-small' }), el('p', { class: 'w7-small' }), el('p', { class: 'w7-small' })];
      const checks = cue(api, rv(card([title('Bu birleşik değişikliğin kontrolleri'), ...checkLines])), 'checks');
      const comments = RV.packet.comments.map((c, i) => cue(api, el('div', { class: 'w7-comment' }, [
        el('div', {}, [el('span', { class: 'w7-comment-category' }, upper1(trx(c.category))), el('span', { class: `w7-comment-level${RV.comment_levels[c.category] === 'Optional' ? ' is-optional' : ''}` }, trx(RV.comment_levels[c.category]))]),
        el('p', { class: 'w7-comment-text' }, trx(c.text)),
      ]), `comment-${i + 1}`));
      const commentsBox = cue(api, rv(card([title('Değişikliği gerekçesiyle inceleyin'), el('div', { style: 'display:flex;flex-direction:column;gap:7px' }, comments)])), 'comments');
      const concernText = el('p', { class: 'w7-small' });
      const concernTitle = title('Esasa ilişkin bir çekince açık');
      const concern = cue(api, rv(card([concernTitle, concernText])), 'remaining-concern');
      const decisionText = el('p', { class: 'w7-small' });
      const decision = cue(api, rv(card([title('Karar ve kalıcı gerekçe'), decisionText])), 'decision');
      stage.append(el('div', { class: 'w7-grid w7-two', style: 'height:100%;gap:16px' }, [
        el('div', { class: 'w7-stack', style: 'gap:12px' }, [changes, packet, checks, cue(api, el('p', { class: 'w7-small' }, 'Rutin stil işini linter ve biçimlendirme araçları yapar. İnsan incelemesi doğruluğa, güvenliğe, tasarıma ve anlama bakar.'), 'automation-boundary')]),
        el('div', { class: 'w7-stack', style: 'gap:12px' }, [commentsBox, concern, decision]),
      ]));
      return { author, msg, rename, changes, packet, checks, checkLines, comments, commentsBox, concern, concernTitle, concernText, decision, decisionText };
    },
    render(h, v, api) {
      const st = v.state, automated = v.conditionId === 'automated', focused = v.conditionId === 'focused';
      h.author.textContent = automated ? (st >= 5 ? `Asistan taslağı · “${trx(HX.title)}”` : `Taslağı hazırlayan: ${trx(RV.ai_beat.drafted_by)}. Açıklama: “${trx(RV.ai_beat.description_shown)}”.`) : `Değişikliği yazan: ${RV.author}; inceleyen: ${RV.reviewer}.`;
      h.msg.textContent = st >= 3 ? 'Mesaj: gösterilen sınırı politikadan türet.' : `Mesaj: “${trx(CM.copied_message)}”.`;
      h.rename.textContent = focused || st >= 5 ? 'Yardımcı fonksiyonun ad değişikliği ayrı bir değişiklikte.' : 'Ayrıca: bir yardımcı fonksiyonda ilgisiz bir ad değişikliği.';
      h.rename.classList.toggle('w7-warn', !focused && st < 5);
      show(h.packet, st >= 1); show(h.checks, st >= 2); show(h.commentsBox, st >= 2); show(h.concern, st >= 2); show(h.decision, st >= 5);
      h.checkLines[0].textContent = `✓ Sınır tablosu: ${trx(RV.packet.checks[0].result)}.`;
      h.checkLines[0].className = 'w7-small w7-ok';
      h.checkLines[1].textContent = st >= 3 ? `✓ Mesaj ile politikanın uyumu: geçti; mesaj ${CI.variant_max} diyor.` : `× Mesaj ile politikanın uyumu: ${trx(RV.packet.checks[1].result)}.`;
      h.checkLines[1].className = `w7-small ${st >= 3 ? 'w7-ok' : 'w7-bad'}`;
      h.checkLines[2].textContent = st >= 4 ? `✓ R-03: ${trx(RV.ownership.evidence)}` : '? R-03: birleşik değişiklikteki iptal sonuçları eksik.';
      h.checkLines[2].className = `w7-small ${st >= 4 ? 'w7-ok' : 'w7-warn'}`;
      h.concernText.textContent = st >= 4 ? `${trx(RV.disagreement.record)} ${trx(RV.disagreement.owner)}` : `İddia: ${trx(RV.disagreement.claim)} Eksik kanıt: ${trx(RV.disagreement.missing)}`;
      h.concernTitle.textContent = st >= 4 ? 'Kanıt, çekinceyi gideriyor' : 'Esasa ilişkin bir çekince açık';
      h.concern.classList.toggle('is-ok', st >= 4); h.concern.classList.toggle('is-focus', st === 3);
      h.commentsBox.querySelector('.w7-title').textContent = st >= 3 ? 'İnceleme yorumları · ilk çekinceler' : 'Değişikliği gerekçesiyle inceleyin';
      h.comments.forEach((node, i) => {
        const category = RV.packet.comments[i].category;
        const resolved = category === 'correctness' ? st >= 3 : category === 'security' ? st >= 4 : category === 'understandability' ? st >= 1 : category === 'design' ? focused || st >= 5 : false;
        const level = node.querySelector('.w7-comment-level');
        level.textContent = resolved ? (category === 'design' ? 'Ayrı değişiklik' : 'Giderildi') : trx(RV.comment_levels[category]);
        level.classList.toggle('w7-ok', resolved);
      });
      h.decisionText.textContent = trx(RV.decision);
      if (st === 3) changePulse(api, h.msg);
      if (st === 4) glow(api, h.concern, '111,220,154');
    },
    print: [
      { title: 'Amacı ve giderilmemiş çekinceleriyle karma fark', condition: 'mixed', state: 2, caption: 'Yalnızca bir farka bakarak neyi anlayabilirsiniz? Düzenlemeleri görebilirsiniz. Onları değerlendirmek için amaçlanan davranışı, kısıtları ve kontrolleri değişikliğin kendisine bağlayın.', note: 'Sınır tablosu geçiyor, ama mesaj politikayla uyuşmuyor ve iptal kanıtı eksik. Zorunlu yorumlar değişikliğe yöneliktir ve gerekçesini belirtir. İsteğe bağlı bir adlandırma tercihi, isteğe bağlı olarak etiketlenir.' },
      { title: 'Değişiklik: ilgisiz ad değişikliğini ayrıca inceleyin', condition: 'focused', state: 4, note: 'Odaklı bir değişiklik, politika iddiasını ve kontrollerini bir arada tutar. Mesaj artık politikayı izliyor. Zorunlu yetkilendirme kanıtı, Ari\'nin B-001 rezervasyonunu iptal edebildiğini ve Bo\'nun isteğinin reddedildiğini gösterir; sahiplik kontrolü yerinde duruyor.' },
      { title: 'İnceleme kararı, konuşma bittikten sonra da kalır', condition: 'focused', state: 5, principle: true, note: 'İddiayı yeniden ifade edin, eksik kanıtı belirleyin, kararı kimin verdiğini kaydedin ve gerekçeyi koruyun. Kısa bir ikili araştırma eksik bağlamı ortaya çıkarabilir; bulguları değişiklikle birlikte saklanıyorsa eşzamansız yorumlar da aynı işi görür.' },
      { title: 'Değişiklik: aynı fark, asistan taslağı olarak etiketleniyor', condition: 'automated', state: 2, note: '“bazı düzeltmeler” açıklaması amaçlanan davranışı ve kısıtları söylemiyor. İnceleyen kişi yine aynı gereksinime, kontrollere ve gerekçeye ihtiyaç duyar. Kimin yazdığı, etiketi değiştirir; inceleme sorularını değiştirmez.' },
    ],
  };
  function reviewStates(kind) {
    const prompts = {
      mixed: { question: 'Yalnızca bu fark size ne söyler?', options: ['Her gereksinimin karşılandığını', 'Yazan kişi eminse değişikliğin doğru olduğunu', 'Neyin düzenlendiğini; amaç ve kanıt hâlâ gerekir'] },
      focused: { question: 'Ad değişikliği artık ayrı bir değişiklikte. Ne kolaylaşır?', options: ['Hiçbir şey: küçük bir fark zaten güvenlidir', 'Politika iddiasını ve kontrollerini izlemek', 'Kısa bir farkın kontrollerini atlamak'] },
      automated: { question: 'Bu farkı bir asistan “bazı düzeltmeler” diye hazırladı. İnceleyen için ne değişir?', options: ['Hiçbir şey: gereksinim, kontrol ve gerekçe yine gerekli', 'İşi azalır: asistan kendini kontrol etti', 'İnsana yalnızca stil için ihtiyaç kalır'] },
    };
    return [
      { caption: kind === 'automated' ? 'Taslağın açıklaması “bazı düzeltmeler”. Amaçlanan davranış yine de belli olmalı.' : kind === 'focused' ? 'Politika düzenlemesi artık tek başına geliyor. Yardımcı fonksiyondaki ilgisiz ad değişikliği kendi değişikliğinde inceleniyor.' : 'Bir politika düzenlemesi ile ilgisiz bir ad değişikliği birlikte geliyor.', prompt: prompts[kind] },
      { caption: kind === 'automated' ? `İnceleyen için hiçbir şey değişmez. İddia hâlâ aynı: **R-02 geçici olarak ${CI.variant_max} dakika**. “${trx(RV.ai_beat.description_shown)}” açıklaması bunun hiçbirini söylemiyor.` : `${kind === 'focused' ? 'Ad değişikliği ayrılınca politika iddiasını ve kontrollerini izlemek kolaylaşır. ' : ''}İddia şu: **R-02 geçici olarak ${CI.variant_max} dakika**. Varyantın neden var olduğunu ve hangi davranışın aynı kalması gerektiğini okuyun.` },
      { caption: 'Yorumları gerekçelerine göre sınıflandırın. Her biri kişiye değil, değişikliğe yöneliktir. **Zorunlu doğruluk ve güvenlik çekinceleri**, **isteğe bağlı bir tercihten** farklıdır.' },
      { caption: 'Mesaj düzeltildi ve kontrol edildi. Eksik kanıtı gelene kadar **R-03 yetkilendirme çekincesi açık kalır**.' },
      { caption: '**Ari, B-001 rezervasyonunu iptal edebilir; Bo\'nun isteği reddedilir.** Birleşik değişiklik sahiplik kuralını korur. Esasa ilişkin görüş ayrılığının artık kanıtı ve karar sahibi var.' },
      { caption: 'Eşzamansız inceleme ya da kısa bir ikili araştırma eksik bağlamı tamamlayabilir. İddiayı, kontrolleri, karar sahibini ve gerekçeyi değişiklikle birlikte saklayın.', principle: true },
    ];
  }

  // 5. The same work meets a changed contract at different integration points.
  const integration = {
    id: 'integration-frequency', role: 'bridge', heading: 'Uyumsuz varsayım ne zaman görünür olacak?',
    lead: 'Yapılmak istenen iş aynı. Yalnızca onu ortak kodla karşılaştırdığınız noktalar farklı.',
    principle: 'Uyumsuz varsayımları, gereğini yapabileceğiniz kadar erken ortaya çıkaran bir iş birliği stratejisi seçin.',
    principleShort: 'Değişen varsayımlarla iş küçükken karşılaşın.',
    conditions: [
      { id: 'contract-changes', baseline: true, label: 'Ortak mesaj sözleşmesi iş sürerken değişiyor', short: 'Sözleşme değişiyor', states: integrationStates(true) },
      { id: 'contract-stable', label: 'Ortak mesaj sözleşmesi aynı kalıyor', short: 'Sözleşme aynı', states: integrationStates(false) },
    ],
    setup(stage, api) {
      const contractText = el('p', { class: 'w7-body' });
      const contract = cue(api, card([title('İki çalışma kolunun da dayandığı sözleşme'), contractText]), 'shared-contract');
      // Two lines of work leave shared work at A. One integrates along the way, one only at the end.
      const svg = window.VC.svg(1264, 372, { label: 'İki zaman çizelgesi aynı ortak kodla farklı noktalarda buluşuyor', uid: api.uid });
      svg.classList.add('w7-tl'); cue(api, svg, 'timelines');
      const X = { A: 300, B: 520, C: 740, D: 960 }, Y = { small: 74, shared: 188, long: 302 };
      const g = (cls, kids, name) => { const n = s('g', { class: cls }, kids); svg.appendChild(n); if (name) cue(api, n, name); return n; };
      const now = g('w7-now', [s('rect', { x: -78, y: 30, width: 156, height: 302, rx: 12, style: 'fill:var(--accent-fill)' })], 'current-point');
      const evLabels = IF.events.map((ev) => {
        const lbl = text(X[ev.id], 360, trx(ev.label), { class: 'w7-tl-evl' });
        g('', [s('line', { x1: X[ev.id], y1: 30, x2: X[ev.id], y2: 334, class: 'w7-tl-guide' }), text(X[ev.id], 22, ev.id, { class: 'w7-tl-ev' }), lbl], `event-${ev.id}`);
        return lbl;
      });
      g('', [s('line', { x1: 262, y1: Y.shared, x2: 1236, y2: Y.shared, class: 'w7-tl-shared' }), text(16, Y.shared + 7, 'Ortak kod', { class: 'w7-tl-name' })], 'shared-work');
      g('', [s('path', { d: `M${X.A},${Y.shared} Q${X.A},${Y.small} ${X.A + 64},${Y.small} H1180`, class: 'w7-tl-lane w7-tl-lane--small' }), text(16, Y.small - 2, 'Küçük entegrasyonlar', { class: 'w7-tl-name' }), text(16, Y.small + 22, 'yol boyunca kontrol', { class: 'w7-tl-sub' })], 'lane-small');
      g('', [s('path', { d: `M${X.A},${Y.shared} Q${X.A},${Y.long} ${X.A + 64},${Y.long} H${X.D}`, class: 'w7-tl-lane w7-tl-lane--long' }), text(16, Y.long - 2, 'Uzun ömürlü dal', { class: 'w7-tl-name' }), text(16, Y.long + 22, 'sonda kontrol', { class: 'w7-tl-sub' })], 'lane-long');
      g('', [s('circle', { cx: X.A, cy: Y.shared, r: 11, class: 'w7-tl-dot', style: 'fill:var(--accent)' })], 'common-start');
      // the changed or unchanged contract on shared work at B
      const contractMarkText = text(X.B, Y.shared + 6, '');
      // an opaque backing keeps the shared-work line from showing through the tinted label
      const contractMark = g('w7-tl-contract rv rv--scale', [s('rect', { x: X.B - 88, y: Y.shared - 18, width: 176, height: 36, rx: 9, style: 'fill:var(--bg);stroke:none' }), s('rect', { x: X.B - 88, y: Y.shared - 18, width: 176, height: 36, rx: 9 }), contractMarkText], 'contract-change');
      // where each line of work is combined with shared work
      const merge = (x, from, to, kind, name) => cue(api, arrow(svg, { from: { x, y: from }, to: { x, y: to }, kind, cls: 'rv rv--draw' }), name);
      const merges = { smallC: merge(X.C, Y.small + 12, Y.shared - 14, 'accent', 'integration-small-C'), smallD: merge(X.D, Y.small + 12, Y.shared - 14, 'accent', 'integration-small-D'), longD: merge(X.D, Y.long - 12, Y.shared + 14, 'violet', 'integration-long-D') };
      // work done on the old assumption before the mismatch became visible
      const rework = {
        small: g('rv', [s('rect', { x: X.B, y: Y.small - 11, width: X.C - X.B, height: 22, rx: 5, fill: `url(#${api.uid('hatch-bad')})`, class: 'w7-tl-rework' }), text((X.B + X.C) / 2, Y.small + 38, 'yeniden çalışma: B–C', { class: 'w7-tl-label is-bad', 'text-anchor': 'middle' })], 'rework-small'),
        long: g('rv', [s('rect', { x: X.B, y: Y.long - 11, width: X.D - X.B, height: 22, rx: 5, fill: `url(#${api.uid('hatch-bad')})`, class: 'w7-tl-rework' }), text((X.B + X.D) / 2, Y.long - 22, 'eski varsayıma dayanan iş: B–D', { class: 'w7-tl-label is-bad', 'text-anchor': 'middle' })], 'rework-long'),
      };
      const dot = (x, y, lx, ly, anchor, name) => {
        const c = s('circle', { cx: x, cy: y, r: 16, class: 'w7-tl-dot' }), m = text(x, y + 6, '', { class: 'w7-tl-mark' }), l = text(lx, ly, '', { class: 'w7-tl-label', 'text-anchor': anchor });
        const n = g('rv rv--scale', [c, m, l], name);
        n.set = (ok, label) => { c.setAttribute('class', `w7-tl-dot ${ok ? 'is-ok' : 'is-bad'}`); m.textContent = ok ? '✓' : '×'; l.textContent = label; l.setAttribute('class', `w7-tl-label ${ok ? 'is-ok' : 'is-bad'}`); };
        return n;
      };
      const dots = { smallC: dot(X.C, Y.small, X.C, Y.small - 26, 'middle', 'check-small-C'), smallD: dot(X.D, Y.small, X.D, Y.small - 26, 'middle', 'check-small-D'), longD: dot(X.D, Y.long, X.D + 24, Y.long - 18, 'start', 'check-long-D') };
      const flag = g('w7-tl-flag rv rv--scale', [s('line', { x1: X.A + 104, y1: Y.small - 4, x2: X.A + 104, y2: Y.small - 44 }), s('path', { d: `M${X.A + 104},${Y.small - 44} L${X.A + 140},${Y.small - 36} L${X.A + 104},${Y.small - 28} Z` }), text(X.A + 148, Y.small - 30, 'bayrak kapalı', { class: 'w7-tl-label is-ok' })], 'feature-flag');
      const found = ['Küçük entegrasyonlar', 'Uzun ömürlü dal'].map((name, k) => cue(api, rv(el('div', { class: 'w7-note' }, [el('b', {}, name), el('span', {})])), `discovery-${k ? 'long' : 'small'}`));
      const flagNote = cue(api, rv(el('div', { class: 'w7-note w7-note--warn' }, trx(IF.unfinished))), 'unfinished-behavior');
      stage.append(el('div', { class: 'w7-stack', style: 'gap:12px' }, [contract, svg, el('div', { class: 'w7-found' }, found), flagNote]));
      return { X, contract, contractText, now, evLabels, contractMark, contractMarkText, merges, rework, dots, flag, found, flagNote };
    },
    render(h, v, api) {
      const changed = v.conditionId === 'contract-changes', st = v.state;
      h.contractText.textContent = trx(changed && st >= 1 ? IF.contract_after : IF.contract_before);
      focus(h.contract, changed && st === 1);
      h.evLabels[1].textContent = changed ? trx(IF.events[1].label) : 'Sözleşme aynı kalır';
      show(h.contractMark, st >= 1); h.contractMark.classList.toggle('is-change', changed);
      h.contractMarkText.textContent = changed ? 'Sözleşme değişir' : 'Sözleşme aynı';
      show(h.merges.smallC, st >= 2); show(h.merges.smallD, st >= 3); show(h.merges.longD, st >= 3);
      h.dots.smallC.set(!changed, changed ? 'C\'de eski varsayım bulundu' : 'C\'de uyuşuyor'); show(h.dots.smallC, st >= 2);
      h.dots.smallD.set(true, 'D\'de kontrol geçti'); show(h.dots.smallD, st >= 3);
      h.dots.longD.set(!changed, changed ? 'D\'de eski varsayım bulundu' : 'D\'de uyuşuyor'); show(h.dots.longD, st >= 3);
      show(h.rework.small, changed && st >= 2); show(h.rework.long, changed && st >= 3);
      show(h.flag, st >= 4); show(h.flagNote, st >= 4);
      h.now.style.transform = `translateX(${h.X['ABCDD'[st]]}px)`;
      h.found.forEach((note, k) => { show(note, st >= (k ? 3 : 2)); note.lastChild.textContent = changed ? (trx(k ? IF.long_discovery : IF.short_discovery)) : 'Mesajın varsayımı bu kontrolde de ortak sözleşmeyle uyuşuyor.'; });
      if (st === 2) glow(api, h.dots.smallC, changed ? '255,139,123' : '111,220,154');
      if (st === 3) glow(api, h.dots.longD, changed ? '255,139,123' : '111,220,154');
      if (st === 1 && changed) glow(api, h.contractMark);
    },
    print: [
      { title: 'Sözleşme, mesaj işi bitmeden değişiyor', condition: 'contract-changes', state: 3, principle: true, note: 'İki zaman çizelgesi de aynı sözleşmeyle başlar ve amaçlanan aynı değişiklikleri yapar. Değişen sözleşme B\'de ortaya çıkar. Küçük entegrasyonlar eski varsayımı C\'de açığa çıkarır; uzun ömürlü dal onu, üzerine daha çok iş yapıldıktan sonra D\'de bulur. Harfler geçen süreyi değil, olayların sırasını gösterir.' },
      { title: 'Küçük entegrasyonlarda da bitmemiş iş güvenli tutulmalıdır', condition: 'contract-changes', state: 4, note: 'Özellik bayrağı (feature flag), değişiklikler entegre edilirken bitmemiş davranışı kullanıma kapalı tutabilir. Bayrağın iki durumu ve birleşik davranış yine de yararlı kontroller gerektirir. Ekibe ve değişikliğe uyan stratejiyi seçin.' },
      { title: 'Değişiklik: sözleşme aynı kalıyor', condition: 'contract-stable', state: 3, note: 'Değişen bir varsayım olmadığında iki zaman çizelgesi de her kontrolde sözleşmeyle uyuşur. Entegrasyon sıklığı, bir uyuşmazlığın var olup olmadığını değil, ne zaman görünür olacağını belirler.' },
    ],
  };
  function integrationStates(changed) {
    const prompt = changed
      ? { question: 'Ortak sözleşme B\'de değişiyor. Hangi çalışma kolu bunu daha erken öğrenir?', options: ['Uzun ömürlü dal: karşılaştıracak daha çok commit\'i var', 'İkisi aynı anda: sözleşme ikisi için de değişti', 'Küçük entegrasyonlar: sıradaki kontrolleri yeni sözleşmeyle karşılaşır'] }
      : { question: 'Sözleşme aynı kalıyor. Çalışma kollarından biri uyuşmazlık bulur mu?', options: ['Hayır: bulunacak değişmiş bir varsayım yok', 'Evet: uzun ömürlü bir dal sonda her zaman bir uyuşmazlık bulur', 'Evet: sık entegrasyon kendi uyuşmazlıklarını yaratır'] };
    return [
      { caption: 'Her çalışma kolunun ortak kodla buluştuğu noktaları karşılaştırın.', prompt },
      { caption: changed ? '**B** noktasında mesaj sözleşmesi değişiyor: onaylanmış sınır artık Politika modülünden okunacak.' : '**B** noktasında sözleşme aynı kalıyor; yeni bir uyuşmazlık doğmadı.' },
      { caption: changed ? '**C** noktasında sıradaki küçük entegrasyon, mesajı yeni sözleşmeye göre kontrol ediyor. Eski varsayım artık görünür.' : '**C** noktasında küçük entegrasyon, değişmeyen sözleşmeyle hâlâ uyuşuyor.' },
      { caption: changed ? '**D** noktasında uzun ömürlü dal, değişen aynı varsayımla sonunda karşılaşıyor. Bu geri bildirim gelene kadar daha çok iş yapıldı.' : '**D** noktasında geç yapılan entegrasyon da uyuşuyor. Entegrasyon sıklığı, bir uyuşmazlığın var olup olmadığını değil, onu ne zaman bulacağınızı etkiler.' },
      { caption: 'Entegre ederken bitmemiş davranışı kullanıma kapalı tutun. **Özellik bayrağı (feature flag)**, entegrasyonu bir özelliği kullanıma açmaktan ayırır.', principle: true },
    ];
  }

  // 6. Source held fixed; dependency resolution or configuration changes one input.
  const reproducibility = {
    id: 'same-code-different-result', role: 'bridge', heading: 'Kaynak kod aynı. Sonuç neden değişti?',
    lead: 'Kaynak revizyonunu ve isteği sabit tutun. Çalıştırmanın gerçekte kullandığı girdilere bakın.',
    principle: 'Tekrarlanabilirlik, yalnızca kaynak dosyalara sahip olmayı değil, sonucu etkileyen girdileri denetim altında tutmayı gerektirir.',
    principleShort: 'Sonucu açıklayan girdileri saklayın.',
    conditions: [
      { id: 'dependency', baseline: true, label: 'Yalnızca çözümlenen bağımlılık değişiyor', short: 'Bağımlılık farklı', states: reproductionStates('dependency') },
      { id: 'configuration', label: 'Yalnızca yapılandırılan üst sınır değişiyor', short: 'Yapılandırma farklı', states: reproductionStates('configuration') },
    ],
    setup(stage, api) {
      const machines = ['Kayıtlı çalıştırma', 'İkinci makine'].map((label, k) => {
        const values = RP.manifest_rows.map((name, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, trx(name)), el('td', { class: 'w7-mono' })]), `machine-${k + 1}-input-${i + 1}`));
        const table = el('table', { class: 'w7-table', 'aria-label': `${label}: çalıştırmanın ilgili girdileri` }, el('tbody', {}, values));
        const manifest = card([title(label), table, el('p', { class: 'w7-small', style: 'margin-top:8px' }, ['İzin verilen sürüm kısıtı: ', el('span', { class: 'w7-mono' }, `${RP.dependency} ${RP.constraint}`)])], 'w7-manifest');
        const src = code(api, RP.baseline_code, `dependency-${k + 1}`, true);
        const implementation = rv(card([title('Bağımlılığın aralık kararı'), src]));
        const result = cue(api, rv(status(`${RP.request_minutes} dakika → ${verdict(true)}`, 'ok')), `machine-${k + 1}-result`);
        return { values, manifest, src, implementation, result, root: el('div', { class: 'w7-stack', style: 'gap:12px' }, [manifest, implementation, result]) };
      });
      const lock = cue(api, rv(el('div', { class: 'w7-note' })), 'record-inputs');
      stage.append(el('div', { class: 'w7-stack', style: 'gap:12px' }, [el('div', { class: 'w7-grid w7-two' }, machines.map((x) => x.root)), lock, cue(api, el('p', { class: 'w7-small' }, `${trx(RP.note)} ${trx(RP.secret_ref)}: referansı yapılandırmayla birlikte saklayın, gizli değerin kendisini deponun dışında tutun.`), 'model-and-secrets')]));
      return { machines, lock };
    },
    render(h, v, api) {
      const dep = v.conditionId === 'dependency', st = v.state, drift = st >= 1 && st < 4;
      h.machines.forEach((machine, k) => {
        const changed = k === 1 && drift;
        const version = changed && dep ? RP.changed_resolved : RP.resolved;
        const max = changed && !dep ? RP.changed_config : RP.config;
        const vals = [RP.source, `${RP.dependency} ${version}`, trx(RP.runtime), `${RP.config_key} = ${max}`, RP.data_fixture, RP.artifact];
        machine.values.forEach((row, i) => { row.children[1].textContent = vals[i]; row.classList.toggle('is-focus', changed && i === (dep ? 1 : 3)); });
        machine.src.setCode(changed && dep ? RP.changed_code : RP.baseline_code);
        machine.src.focusLines(st >= 2 ? [2] : []);
        show(machine.implementation, st >= 2); show(machine.result, st >= 3);
        const expected = RP.snippets[changed && dep ? 1 : 0].cases[changed && !dep ? 1 : 0].expected;
        machine.result.set(`${RP.request_minutes} dakika → ${verdict(expected)}`, expected ? 'ok' : 'bad');
      });
      show(h.lock, st >= 4);
      h.lock.textContent = dep ? `Çözümlenen ${RP.dependency} ${RP.resolved} bağımlılığını geri getirin. Kilit dosyası (lockfile) seçilen sürümleri kaydeder; ${RP.constraint} gibi bir kısıt ise birden çok sürüme izin verir.` : `${RP.config_key} = ${RP.config} değerini geri getirin. Kaynak revizyonu ${RP.source} olarak kaldı; farklı sonuca, yapılandırmada değişen sınır yol açtı.`;
      if (st === 1) glow(api, h.machines[1].values[dep ? 1 : 3]);
      if (st === 4) glow(api, h.machines[1].result, '111,220,154');
    },
    print: [
      { title: 'Aynı kaynak kod; çözümlenen bağımlılık farklı', condition: 'dependency', state: 3, note: 'İkinci makine, üst sınırı aralığın dışında bırakan teaching-range 1.1 sürümünü seçiyor. Kaynak, yapılandırma, çalışma ortamı ve veri sabitken, önce kabul edilen 120 dakikalık istek artık reddediliyor. Bu bağımlılık, karşılaştırma için uydurulmuştur.' },
      { title: 'Değişiklik: yapılandırılan üst sınır farklı', condition: 'configuration', state: 3, note: 'İki makine de teaching-range 1.0 kullanıyor. Yalnızca MAX_MINUTES 120 yerine 90 olduğu için aynı 120 dakikalık istek reddediliyor. Sonucu açıklamak için ilgili girdileri birer birer değiştirin.' },
      { title: 'Kayıtlı girdileri geri getirin ve örnek sonucu tekrarlayın', condition: 'dependency', state: 5, principle: true, note: 'Çözümlenen bağımlılıklar, çalışma ortamı, yapılandırma, sabit test verisi ve derleme kaydı, kaynak revizyonuyla birlikte taşınır. package-lock.json ve uv.lock kilit dosyalarına örnektir. Gizli değerleri bir gizli değer deposunda tutun; yapılandırma kaydına yalnızca onların yerini tutan bir referans yazın.' },
    ],
  };
  function reproductionStates(kind) {
    return [
      { caption: `İki çalıştırma da **${RP.source}** revizyonundan ve aynı istekle başlıyor.`, prompt: kind === 'dependency'
        ? { question: 'İkinci makine farklı bir sonuç veriyor. Bunu hangi girdiler açıklayabilir?', options: ['Yalnızca kaynak revizyonu: aynı kod aynı sonucu verir', 'Çözümlenen bağımlılıklar, çalışma ortamı, yapılandırma ya da veri', 'Hiçbiri: aynı istek aynı sonucu vermek zorundadır'] }
        : { question: `Yalnızca ${RP.config_key} farklı. ${RP.request_minutes} dakikalık isteğe ne olur?`, options: [`Reddedilir: o çalıştırma üst sınırı ${RP.changed_config} olarak okur`, 'Kabul edilir: kaynak ve bağımlılık değişmedi', 'Kabul edilir: yapılandırma, çalıştırmanın parçası değildir'] } },
      { caption: kind === 'dependency' ? `Yalnızca **${RP.dependency}** değişiyor: çözümlenen sürüm **${RP.resolved} yerine ${RP.changed_resolved}**. Sürüm kısıtı ikisine de izin veriyor.` : `Yalnızca **${RP.config_key}** değişiyor: **${RP.config} yerine ${RP.changed_config}**. Kaynak ve bağımlılık sabit.` },
      { caption: kind === 'dependency' ? 'Bağımlılığın karşılaştırmasını okuyun: değişen sürüm, üst sınırı aralığın dışında bırakıyor.' : 'Sınırları dâhil eden aynı karşılaştırma, yapılandırmadan farklı bir üst sınır okuyor.' },
      { caption: `Aynı **${RP.request_minutes} dakikalık** istek, ikinci makinede artık farklı bir sonuç alıyor.` },
      { caption: 'Kayıtlı girdiyi geri getirin. İsteği tekrarlayın: iki çalıştırmanın sonucu yeniden aynı.' },
      { caption: 'Yalnızca izin verilen sürüm aralıklarını değil, çözümlenen girdileri kaydedin. Tekrarlanabilirlik ile bağımlılığa güven ayrı sorulardır.', principle: true },
    ];
  }

  // 7. The reason should survive after the author leaves.
  const history = {
    id: 'history-as-explanation', role: 'bridge', heading: '“bazı düzeltmeler”, bu değişikliği sonradan anlamanıza yeter mi?',
    lead: 'Fark, neyin değiştiğini gösterir. Yararlı bir kayıt ise sorunu, amaçlanan davranışı ve kısıtı açıklar.',
    principle: 'Belgelemeyi değerli kılan, koddan güvenilir biçimde yeniden çıkarılamayan bilgiyi korumasıdır.',
    principleShort: 'Kodun söyleyemediği gerekçeyi saklayın.',
    conditions: [
      { id: 'author-present', baseline: true, label: 'Değişikliği yazan kişi hâlâ soru yanıtlayabiliyor', short: 'Yazana ulaşılıyor', states: historyStates(false) },
      { id: 'author-away', label: trx(HX.author_unavailable), short: 'Yazana ulaşılamıyor', states: historyStates(true) },
    ],
    setup(stage, api) {
      const availability = cue(api, status('Değişikliği yazan kişi soruları yanıtlayabiliyor.'), 'author-availability');
      // What each record points to: the weak one is linked to nothing a maintainer can follow.
      const link = (kind, value, name) => cue(api, el('span', { class: 'w7-link' }, [el('small', {}, kind), el('span', {}, value)]), name);
      const arrowTo = () => el('span', { class: 'w7-link-arrow', 'aria-hidden': 'true' }, '→');
      const weak = cue(api, card([title('Zayıf bir değişiklik açıklaması'), el('p', { class: 'w7-big w7-mono' }, trx(HX.weak)),
        el('div', { class: 'w7-links', style: 'margin:12px 0 0' }, [el('span', { class: 'w7-link w7-link--none' }, [el('small', {}, 'Bağlantı'), el('span', {}, 'yok')])]),
        el('p', { class: 'w7-small', style: 'margin-top:12px' }, 'Hangi sorun? Hangi beklenen davranış? Hangi kısıt?')]), 'weak-description');
      const recordRows = [['Gözlenen sorun', HX.problem], ['Amaçlanan davranış', HX.intended], ['Kısıt', HX.constraint], ['Alternatif ve gerekçesi', HX.alternative], ['Kontroller', HX.checks]].map(([k, val], i) => cue(api, rv(el('div', { class: 'w7-record-row' }, [el('b', {}, k), el('p', {}, trx(val))])), `record-${i + 1}`));
      const links = el('div', { class: 'w7-links' }, [link('Değişiklik', HX.change_id, 'link-change'), arrowTo(), link('Karar', HX.decision_id, 'link-decision'), arrowTo(), link('Gereksinimler', 'R-02 · R-03', 'link-requirements')]);
      const record = cue(api, card([title(`${HX.decision_id} · karar kaydı`), links, el('p', { class: 'w7-body', style: 'font-weight:650;margin-bottom:10px' }, trx(HX.title)), el('div', { style: 'display:flex;flex-direction:column;gap:9px' }, recordRows)]), 'durable-record');
      record.style.alignSelf = 'start';
      const result = cue(api, rv(el('div', { class: 'w7-note' })), 'future-maintainer');
      stage.append(el('div', { class: 'w7-stack' }, [availability, el('div', { class: 'w7-grid', style: 'grid-template-columns:360px minmax(0,1fr);gap:18px;flex:1' }, [el('div', { class: 'w7-stack' }, [weak, result]), record])]));
      return { availability, weak, recordRows, links, result };
    },
    render(h, v, api) {
      const away = v.conditionId === 'author-away', st = v.state;
      h.availability.set(away ? trx(HX.author_unavailable) : 'Değişikliği yazan kişi soruları yanıtlayabiliyor.', away ? 'warn' : 'ok');
      h.recordRows.forEach((row, i) => { show(row, st >= i + 1); focus(row, st === i + 1); });
      show(h.result, st >= 5);
      h.result.textContent = away ? 'Kayıt, seçimi hâlâ açıklıyor. Yazan kişiye ihtiyaç duymadan, ilk kısıtın hâlâ geçerli olup olmadığını sorabilirsiniz.' : 'Bugün bağlamı bir konuşma sağlıyor. Konuşmanın yararlı sonucunu saklamak, aynı bağlamı bir sonraki bakımcıya da sağlar.';
      if (st > 0 && st <= h.recordRows.length) glow(api, h.recordRows[st - 1]);
      if (st === h.recordRows.length) glow(api, h.links, '124,196,255');
    },
    print: [
      { title: 'Yararlı kayıt sorunu, davranışı, kısıtı ve kontrolleri belirtir', condition: 'author-present', state: 5, principle: true, note: 'Başlık ve DR-07, değişikliği gerekçesine bağlar. Sonraki bir karara yardım edecek sonucu ve reddedilen alternatifi koruyun; her konuşmanın dökümünü tutmak gerekmez.' },
      { title: 'Değişiklik: değişikliği yazan kişiye artık ulaşılamıyor', condition: 'author-away', state: 5, note: 'Aynı kalıcı kayıt, mesajın neden politikayı izlediğini ve iptalde sahiplik kuralının neden değişmediğini açıklar. Gelecekteki bir bakımcı, “bazı düzeltmeler” ifadesinden tahmin yürütmek yerine kısıtı yeniden ele alabilir.' },
    ],
  };
  function historyStates(away) {
    return [
      { caption: away ? 'Değişikliği yazan kişiye ulaşılamıyor. Elinizde yalnızca bu iki kayıt var.' : 'Değişikliği yazan kişi bunu bugün bir konuşmada açıklayabilir.', prompt: away
        ? { question: 'Yazan kişiye ulaşılamıyor. Mesajın politikayı neden izlediğini hâlâ nerede bulabilirsiniz?', options: ['messages.py dosyasının farkında', '“bazı düzeltmeler” açıklamasında', `${HX.decision_id} kaydında: sorun, kısıt ve reddedilen alternatif`] }
        : { question: 'Gelecekteki bir bakımcı “bazı düzeltmeler” ifadesinden ne öğrenir?', options: ['Kararın gerekçesini', 'Sorun, sözleşme ya da kısıt hakkında pek az şey', 'Hangi alternatifin reddedildiğini'] } },
      { caption: 'Gözlenen sorunu adlandırın: politika ile mesaj farklı sınırlar bildiriyor.' },
      { caption: 'Amaçlanan davranışı belirtin: ikisi de aynı onaylanmış politikayı kullanır.' },
      { caption: 'Kısıtı yazın: sahiplik kuralı korunacak, deneme bitince geçici sınır geri alınacak.' },
      { caption: 'Akla ilk gelen alternatifin neden reddedildiğini açıklayın: kopyalanan ikinci bir sabit yeniden ayrışabilir.' },
      { caption: 'İlgili kontrollere bağlantı verin. Bakımcı artık amacın izini sürebilir ve kısıtların hâlâ geçerli olup olmadığını yeniden değerlendirebilir.', principle: true },
    ];
  }

  // A readable continuation of scene 7: operate a separate diagnostic history.
  // The linear diagnostic history, its suspect range and each change's observed result after `st` checks.
  // The live page and the reading copy draw the same picture.
  function bisectDiagram(api, uid) {
    const B = HX.bisect;
    const svg = window.VC.svg(1760, 196, { label: 'Bir ucu iyi, bir ucu kötü olan, sekiz commit\'lik doğrusal bir tanılama geçmişi', uid });
    svg.style.height = '214px';
    // The suspect range: every change that could still be the first bad one. Each check halves it.
    const rangeRect = s('rect', { y: 4, height: 186, rx: 18 }), rangeText = text(0, 0, '');
    const range = s('g', { class: 'w7-range' }, [rangeRect, rangeText]);
    svg.appendChild(range); cue(api, range, 'suspect-range');
    const xOf = (i) => 100 + i * 216;
    const nodes = B.commits.map((commit, i) => {
      const x = xOf(i);
      if (i > 0) arrow(svg, { from: { x: x - 184, y: 55 }, to: { x: x - 36, y: 55 }, kind: 'accent' });
      const g = s('g', { class: 'w7-bisect-node', transform: `translate(${x} 55)` }, [s('circle', { r: 33 }), text(0, 7, commit.id), text(0, 70, '', { class: 'w7-bisect-label' })]);
      cue(api, g, `commit-${commit.id}`); svg.appendChild(g); return g;
    });
    const candidatesAt = (st) => (st ? B.probes[st - 1].remaining : B.commits.slice(1).map((c) => c.id));
    const rangeOf = (st) => {   // at least wide enough for its own label, which is longer in Turkish
      const idx = candidatesAt(st).map((id) => B.commits.findIndex((c) => c.id === id)), a = xOf(Math.min(...idx)) - 84, b = xOf(Math.max(...idx)) + 84, pad = Math.max(0, (272 - (b - a)) / 2);
      return [a - pad, b + pad];
    };
    const setRange = ([a, b]) => { rangeRect.setAttribute('x', a); rangeRect.setAttribute('width', b - a); rangeText.setAttribute('x', (a + b) / 2); rangeText.setAttribute('y', 179); };
    const paint = (st) => {
      const observed = Object.fromEntries([[B.known_good, 'Good'], [B.known_bad, 'Bad'], ...B.probes.slice(0, st).map((p) => [p.id, p.result])]);
      const candidates = candidatesAt(st);
      nodes.forEach((node, i) => { const id = B.commits[i].id; node.classList.toggle('is-good', observed[id] === 'Good'); node.classList.toggle('is-bad', observed[id] === 'Bad'); node.classList.toggle('is-out', !candidates.includes(id)); node.classList.toggle('is-probe', st > 0 && id === B.probes[st - 1].id); node.lastChild.textContent = observed[id] ? trx(observed[id]) : 'Denenmedi'; });
      rangeText.textContent = `Şüpheli aralık: ${candidates.length} değişiklik`;
    };
    return { svg, nodes, range, rangeOf, setRange, paint };
  }
  const bisect = {
    kind: 'page', id: 'locate-the-change', heading: 'Sınırı ilk bozan değişiklik hangisi?',
    lead: 'Orta noktayı sınayın, hatayı içeren yarıyı tutun, tekrarlayın. Bu yönteme ikiye bölerek arama (bisection) denir.', printRole: 'Hata ayıklama aracı olarak geçmiş',
    build(body, api) {
      const B = HX.bisect;
      const { svg, nodes, range, rangeOf, setRange, paint } = bisectDiagram(api, (x) => `bisect-${x}`);
      const logRows = B.probes.map((probe, i) => cue(api, rv(el('div', { class: 'w7-probe' }, [el('b', { class: 'w7-mono' }, probe.id), el('b', { class: probe.result === 'Good' ? 'w7-ok' : 'w7-bad' }, trx(probe.result)), el('span', {}, `Kalan adaylar: ${probe.remaining.join(', ')}`)])), `probe-result-${i + 1}`));
      const buttons = B.probes.map((probe, i) => cue(api, el('button', { type: 'button', class: 'preset-btn w7-action' }, `${probe.id} için kontrol et`), `check-${probe.id}`));
      const reset = cue(api, el('button', { type: 'button', class: 'preset-btn w7-action' }, 'Aramayı sıfırla'), 'reset-search');
      const finding = cue(api, rv(el('div', { class: 'w7-note' }, trx(B.finding))), 'finding');
      body.append(el('div', { class: 'w7-stack' }, [
        el('div', { class: 'w7-grid', style: 'grid-template-columns:minmax(0,1fr) 500px' }, [card([title('Tekrarlanabilir kontrol'), el('p', { class: 'w7-body' }, trx(B.predicate))]), card([title('İyi ve Kötü ne demek?'), el('p', { class: 'w7-body' }, `İyi: ${CI.variant_max + 1} reddedilir. Kötü: ${CI.variant_max + 1} kabul edilir.`)])]),
        svg, el('div', { style: 'display:flex;gap:12px' }, [...buttons, reset]), el('div', { class: 'w7-probe-log' }, logRows), finding, el('p', { class: 'w7-small' }, `${trx(B.note)} ${trx(B.assumption)}`),
      ]));
      // The range slides from its previous extent to the new one; its label already states the new size.
      const placeRange = (st, instant) => {
        const to = rangeOf(st), from = range.geo || to;
        range.geo = to;
        if (instant || !api.motion || (from[0] === to[0] && from[1] === to[1])) { setRange(to); return; }
        let t0 = null;
        const frame = (t) => { if (t0 == null) t0 = t; const p = Math.min(1, (t - t0) / 600), e = 1 - (1 - p) ** 3; setRange([from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]); if (p < 1) api.raf(frame); };
        setRange(from); api.raf(frame);
      };
      const render = (st, instant) => {
        body.dataset.state = String(st);
        paint(st); placeRange(st, instant);
        logRows.forEach((row, i) => show(row, st > i)); buttons.forEach((button, i) => { button.disabled = st !== i; }); show(finding, st === B.probes.length);
        if (st) glow(api, nodes[B.commits.findIndex((c) => c.id === B.probes[st - 1].id)]);
      };
      buttons.forEach((button, i) => button.addEventListener('click', () => render(i + 1))); reset.addEventListener('click', () => render(0));
      body.reset = () => render(0, true); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      const B = HX.bisect, final = bisectDiagram(printApi, (x) => `print-bisect-${x}`);
      final.paint(B.probes.length); final.setRange(final.rangeOf(B.probes.length));
      final.svg.style.cssText = 'height:auto;width:100%;margin:10px 0 4px';
      body.append(el('p', {}, `${trx(B.note)} ${trx(B.predicate)}`), el('p', {}, `İyi, ${CI.variant_max + 1} dakikanın reddedildiği; Kötü, kabul edildiği anlamına gelir. Bilinen uçlar: ${B.known_good} iyi, ${B.known_bad} kötü.`),
        el('h3', {}, 'Tekrarlanan kararları izleyin'), list(B.probes.map((probe) => `${probe.id}: ${trx(probe.result)}. Kalan adaylar: ${probe.remaining.join(', ')}.`)),
        el('h3', {}, `${B.probes.length} kontrolden sonra geriye tek bir değişiklik kalıyor`), final.svg, el('div', { class: 'print-note' }, trx(B.finding)), el('p', { style: 'margin-top:12px' }, trx(B.assumption)));
    },
  };

  // 8. Readiness requires each actual concern to be answered. Restore the canonical rule.
  const ready = {
    id: 'ready-to-integrate', role: 'bridge', heading: 'Hangi eksik kanıt bu değişikliği engelliyor?',
    lead: 'Geçen kontroller, insan onayı ve birleşik davranış farklı soruları yanıtlar.',
    principle: 'Entegrasyona hazır olmak tek bir yeşil gösterge değil, değişiklik ve bağlamı hakkında gerekçelendirilmiş bir yargıdır.',
    principleShort: 'Her göstergenin ardındaki çekinceyi giderin.',
    conditions: [
      { id: 'missing-auth', baseline: true, label: 'Kontroller geçiyor; bir yetkilendirme sorusu açık', short: 'Çekince açık', states: readyStates(false) },
      { id: 'failing-integration', label: 'İnceleme onaylandı; entegrasyon kontrolü başarısız', short: 'Entegrasyon başarısız', states: readyStates(true) },
    ],
    setup(stage, api) {
      const rows = RD.rows.map((r, i) => cue(api, el('div', { class: 'w7-ready-row' }, [el('b', {}, trx(r.name)), el('p', {}, trx(r.detail)), el('span', { class: 'w7-ready-tag' })]), `evidence-${i + 1}`));
      const decision = cue(api, status(trx(RD.statuses[0])), 'readiness');
      const restoreText = el('p', { class: 'w7-body' });
      const restored = cue(api, rv(card([title('Sonraki haftalar asıl kuralı kullanır'), restoreText])), 'restored-policy');
      stage.append(el('div', { class: 'w7-stack', style: 'gap:10px' }, [el('div', { class: 'w7-stack', style: 'gap:7px;height:auto' }, rows), decision, restored]));
      return { rows, decision, restored, restoreText };
    },
    render(h, v, api) {
      const failing = v.conditionId === 'failing-integration', st = v.state;
      h.rows.forEach((row, i) => {
        const key = RD.rows[i].key;
        let label = 'Karşılandı', kind = 'ok', detail = trx(RD.rows[i].detail);
        if (st < 2 && key === (failing ? 'integration' : 'ownership')) { label = failing ? 'Başarısız' : 'Cevapsız'; kind = failing ? 'bad' : 'warn'; detail = failing ? 'Birleşik değişikliğin kontrolü başarısız. Onay, davranışı düzeltemez.' : 'İptal sorusunda sahip ve başka bir üye için henüz sonuç yok.'; }
        if (!failing && st < 2 && key === 'review') { label = 'Çekince açık'; kind = 'warn'; detail = 'R-03 yetkilendirme çekincesi, kanıtı incelenene kadar açık kalır.'; }
        if (failing && key === 'review') label = 'Onaylandı';
        if (st >= 4 && key === 'intent') detail = `R-02 geri getirildi: ${RD.canonical.min}–${RD.canonical.max} dakika, sınırlar dâhil.`;
        if (st >= 4 && key === 'boundary') detail = RD.canonical.checks.slice(0, 2).map(trx).join('; ') + '.';
        if (st >= 4 && key === 'message') detail = `“${trx(RD.canonical.message)}”`;
        row.className = `w7-ready-row is-${kind}`; row.children[1].textContent = detail; row.children[2].textContent = label;
      });
      h.decision.set(trx(st >= 4 ? RD.statuses[3] : st >= 3 ? RD.statuses[2] : st >= 2 ? RD.statuses[1] : RD.statuses[0]), st >= 2 ? 'ok' : 'warn');
      show(h.restored, st >= 4);
      h.restoreText.textContent = `R-02: ${RD.canonical.min}–${RD.canonical.max} dakika, sınırlar dâhil. ${RD.canonical.checks.slice(0, 3).map(trx).join('; ')}. R-03 sahiplik kuralı değişmedi.`;
      if (st === 2) glow(api, h.rows[failing ? 5 : 3], '111,220,154');
      if (st === 4) glow(api, h.restored, '111,220,154');
    },
    print: [
      { title: 'Kontroller geçiyor, ama esasa ilişkin bir yetkilendirme çekincesi cevapsız', condition: 'missing-auth', state: 1, note: 'Sınır ve mesaj kontrolleri geçiyor. Değişikliğin, açık kalan R-03 çekincesi için hâlâ kanıta ihtiyacı var. Bu soruyu ilgili iptal kontrolü yanıtlar.' },
      { title: 'Değişiklik: onay var, ama entegrasyon kontrolü başarısız', condition: 'failing-integration', state: 1, note: 'İnceleme onayı, o andaki insan yargısını anlatır. Entegre etmeden önce birleşik davranışı düzeltin ve etkilenen kontrolü yeniden çalıştırın.' },
      { title: 'Çekinceleri giderin, sonra asıl politikaya dönün', condition: 'missing-auth', state: 5, principle: true, note: 'Geçici karşılaştırma bitti. R-02 yeniden 30–120 dakikayı, sınırlar dâhil, kabul eder. Sınır kontrollerinde 120 kabul edilir, 121 reddedilir; mesaj da 120 der. R-03 sahiplik kuralı değişmez. 8. hafta, yararlı kontrollerin nasıl seçildiğini inceler.' },
    ],
  };
  function readyStates(failing) {
    return [
      { caption: failing ? 'İnceleme onaylandı, ama birleşik değişikliğin kontrolü başarısız.' : 'Listelenen kontroller geçiyor, ama bir yetkilendirme sorusunun kanıtı yok.', prompt: failing
        ? { question: 'İnceleme onaylandı. Bu değişikliğin hazır olması için ne yapılmalı?', options: ['Yeşil göstergeleri saymak', 'Başarısız kontrolü onayla kapatmak', 'Entegrasyon hatasını düzeltip kontrolünü yeniden çalıştırmak'] }
        : { question: 'Kontroller geçiyor. Bu değişikliğin hazır olması için ne yapılmalı?', options: ['Açık kalan yetkilendirme davranışını kontrol etmek', 'Yeşil göstergeleri saymak', 'Her soruyu tek bir onayla kapatmak'] } },
      { caption: failing ? 'Onay ile başarısız bir entegrasyon kontrolü farklı şeyler anlatır. Hatalı davranışın yine de düzeltilmesi gerekir.' : 'Açık soru çok belirli: bu değişiklikten sonra Bo, Ari\'nin rezervasyonunu iptal edebilir mi?' },
      { caption: failing ? 'Birleşik davranışı düzeltin ve etkilenen entegrasyon kontrolünü yeniden çalıştırın. Artık geçiyor.' : 'İlgili kontrolü çalıştırın: Ari, B-001 rezervasyonunu iptal edebilir; Bo\'nun isteği R-03 gereği reddedilir. Çekince giderildi.' },
      { caption: 'Niyet, inceleme kararı ve ilgili kontroller artık bu değişikliğin entegre edilmesini destekliyor.' },
      { caption: `Deneme bitiyor. **${C.duration_minutes.min}–${C.duration_minutes.max} dakika** kuralını, sınırlar dâhil, geri getirin; etkilenen sınır ve mesaj kontrollerini yeniden çalıştırın.` },
      { caption: `**Asıl kurala dönüldü.** ${C.duration_minutes.max} kabul edildi; ${RD.canonical.max + 1} reddedildi; mesaj uyuşuyor; sahiplik kuralı aynı.`, principle: true },
    ];
  }

  const SCENES = [commitGraph, conflict, cleanMerge, review, integration, reproducibility, history, ready];
  SCENES.forEach(instantConditionChange);
  const CHECKS = [   // plan Section 8, questions 1 to 5, and the answered transfer question (fixtures transfer_checks.w07)
    { q: 'Dal adını commit\'ten ayıran nedir?', a: 'Dal adı bir commit\'i gösterir ve yer değiştirebilir; kaydedilmiş commit ise belirli bir anlık görüntüyü ve onun atalarını temsil eder.' },
    { q: 'İki değişiklik çakışmadan birleşip yine de çelişebilir mi?', a: 'Evet. Düzenlenen metinler örtüşmese bile davranışları ya da varsayımları çelişebilir.' },
    { q: 'Bir politika değişikliğine hangi bağlam eşlik etmeli?', a: 'Amaçlanan gereksinim, etkilenen davranış, ilgili tasarım kısıtları ve değişikliğin işlediğini gösteren kontroller.' },
    { q: 'Bağımlılık girdileri neden kaydedilmeli?', a: 'Çözümlenen bağımlılıkları ya da yapılandırması farklı olduğunda aynı kaynak kod farklı çalışabilir.' },
    { q: 'İncelemede esasa ilişkin bir görüş ayrılığını ne çözmeli?', a: 'Açık bir iddia, ona karar vermek için gereken kanıt ve sorumlusu belli bir karar; kalıcı gerekçe, tartışma bittikten sonra da korunmalıdır.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const principles = {
    kind: 'page', id: 'principles', heading: 'Sekiz ilke, altı kontrol',
    lead: 'Önce cevabınıza karar verin, sonra kontrolü açın. Son soru aynı akıl yürütmeyi oda rezervasyonunun dışına taşır.', printRole: 'İlkeler ve kontroller',
    build(body, api) {
      const attrs = (sc) => api.record ? { class: 'principle-card', role: 'link', tabindex: '0', onclick: () => { location.hash = `#/${sc.id}`; }, onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; }, style: 'text-decoration:none;color:inherit;padding:10px 16px;cursor:pointer' }
        : { class: 'principle-card', href: `#/${sc.id}`, style: 'text-decoration:none;color:inherit;padding:10px 16px' };
      const cards = el('div', { class: 'principle-grid', style: 'gap:10px' }, SCENES.map((sc, i) => cue(api, el('a', attrs(sc), [el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`), el('span', { class: 'pc-text', style: 'font-size:18px' }, sc.principle), el('span', { class: 'pc-short', style: 'font-size:16px' }, sc.principleShort)]), `principle-${i + 1}`)));
      const qa = el('ol', { class: 'qa-list', style: 'margin-top:8px;grid-template-columns:1fr 1fr 1fr;max-width:1600px' }, CHECKS.map((item, i) => {
        const answer = el('p', { class: 'qa-a', id: `w7-answer-${i + 1}`, hidden: '', style: 'font-size:16px;line-height:1.28' }, item.a);
        const button = cue(api, el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': answer.id, style: 'font-size:18px' }, [el('span', {}, `${i + 1}. ${item.q}`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+')]), `question-${i + 1}`);
        button.addEventListener('click', () => { const open = button.getAttribute('aria-expanded') === 'true'; button.setAttribute('aria-expanded', String(!open)); answer.hidden = open; });
        return el('li', { class: 'qa-item', style: 'padding:5px 12px' }, [button, answer]);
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
    ['Commit', 'Ebeveyn ilişkileriyle birlikte kaydedilmiş bir anlık görüntü.'],
    ['Dal referansı (branch)', 'Bir commit\'i gösteren ad; iş ilerledikçe yer değiştirebilir.'],
    ['Çalışma ağacı (working tree)', 'Makinenizde düzenlediğiniz, kaydedilmiş dosyalar.'],
    ['Hazırlama alanı (staging area)', 'Sonraki Git commit\'i için seçilip hazırlanan içerik.'],
    ['Uzak izleme referansı', 'Uzak bir dalın son görülen konumunun sizdeki yerel kaydı.'],
    ['Fark (diff)', 'İki sürüm arasında çıkarılan ve eklenen içeriğin görünümü.'],
    ['Birleştirme commit\'i (merge)', 'Birden çok ebeveyni olan ve geçmişleri birbirine bağlayan commit.'],
    ['İleri sarma (fast-forward)', 'Bir referansı, gösterdiği commit\'ten türeyen bir commit\'e taşımak.'],
    ['Metinsel çakışma', 'Birleştirme işleminin kendiliğinden uzlaştıramadığı düzenlemeler.'],
    ['Anlamsal çakışma', 'Birleşince birbiriyle çelişen davranışlar ya da varsayımlar.'],
    ['İnceleme paketi', 'Bir değişikliğin amacı, farkı, kısıtları, kontrolleri ve gerekçesi.'],
    ['Sürüm kısıtı', 'Bir bağımlılığın hangi sürümlerine izin verildiğini belirten kural.'],
    ['Kilit dosyası (lockfile)', 'Seçilen bağımlılık sürümlerinin ve çözümleme ayrıntılarının kaydı.'],
    ['Özellik bayrağı (feature flag)', 'Bir davranışın kullanıma açık olup olmadığını belirleyen anahtar.'],
    ['İkiye bölerek arama (bisection)', 'Şüpheli geçmişi, her seferinde orta noktasını sınayarak daraltmak.'],
    ['Karar kaydı', 'Saklanmaya değer karar, bağlam, alternatifler ve gerekçeler.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S06', 'Pro Git · Basic Branching and Merging', 'https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging'],
    ['S07', 'Google Engineering Practices · Code Review', 'https://google.github.io/eng-practices/review/reviewer/looking-for.html'],
    ['S61', 'Git · Bisection', 'https://git-scm.com/docs/git-bisect'],
    ['S62', 'npm · package-lock.json', 'https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json/'],
    ['S63', 'Astral uv · The lockfile', 'https://docs.astral.sh/uv/concepts/projects/layout/#the-lockfile'],
  ];
  const PRACTICE = 'Git geçmişi kaydeder. GitHub ve GitLab, incelenecek değişiklikleri pull request ya da merge request olarak barındırır. package-lock.json ve uv.lock, çözümlenen bağımlılıkları kaydeder. Ruff, ESLint ve Prettier, insan incelemesinden önce rutin kod denetimini ya da biçimlendirmeyi yapar.';
  const CARRIED = ['İnceleme paketi: açık bir iddia, ilgili kontroller, giderilmiş çekinceler ve kalıcı gerekçe.', 'Geçici karşılaştırmadan sonra geri getirilen asıl R-02 aralığı ve R-03 sahiplik kuralı.', '8. hafta için hazır bir soru: kontrollerin niteliği.'];
  const sources = {
    kind: 'page', id: 'sources', heading: 'Değişikliğin bir gerekçesi var. Kontrolleri ne kadar iyi?',
    lead: '8. hafta, bir değişikliğe eşlik eden kanıtı sorguluyor.', printRole: 'Devir, terimler, kaynaklar',
    build(body, api) {
      const left = el('div', { class: 'w7-stack' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:25px;padding:16px 20px' }, [el('span', { class: 'muted', style: 'font-size:17px;display:block;margin-bottom:8px' }, '8. hafta bu soruyla başlıyor:'), trx(RD.handoff)]), 'handoff'),
        cue(api, card([title('8. haftaya taşınanlar'), list(CARRIED, { class: 'w7-small', style: 'display:flex;flex-direction:column;gap:8px' })]), 'carried-forward'),
        cue(api, card([title('Uygulamada · 2026 yılından örnekler'), el('p', { class: 'w7-small' }, PRACTICE)]), 'in-practice'),
      ]);
      const middle = cue(api, card([title('Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:18px;font-size:14.5px;line-height:1.24' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:7px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]), 'terms');
      middle.style.alignSelf = 'start';
      const right = cue(api, card([title('Bu dersin kaynakları'), el('ul', { class: 'source-list', style: 'font-size:15px;gap:9px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el(api.record ? 'span' : 'a', api.record ? { class: 'url', style: 'font-size:12.5px' } : { class: 'url', href: url, style: 'font-size:12.5px' }, url)])])))]), 'sources');
      right.style.alignSelf = 'start';
      body.append(el('div', { class: 'w7-grid', style: 'grid-template-columns:520px minmax(0,1fr) 460px;gap:22px;height:100%' }, [left, middle, right]));
    },
    print(body) { body.append(el('div', { class: 'print-columns' }, [
      el('div', {}, [el('h3', {}, '8. hafta bu soruyla başlıyor'), el('p', { class: 'handoff', style: 'font-size:20px' }, trx(RD.handoff)), el('h3', {}, '8. haftaya taşınanlar'), list(CARRIED), el('h3', {}, 'Uygulamada · 2026 yılından örnekler'), el('p', {}, PRACTICE), el('h3', {}, 'Kaynaklar'), el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)])])))]),
      el('div', {}, [el('h3', {}, 'Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:16px' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:7px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]),
    ])); },
  };
  window.lecture.deck({
    week: 7, file: FILE, shortTitle: 'Hafta 07', wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'İş birliği, sürüm geçmişi ve incelenebilir değişiklik', question: WEEK_Q,
    coverLead: '7. ders için öğrenci notları. Bir değişikliği kaydedilen dosyalardan paylaşılan geçmişe kadar izleyin, bir commit grafiği okuyun, çakışan niyetleri uzlaştırın, davranışı çelişkili çakışmasız bir birleştirmeyi inceleyin, yararlı bir inceleme paketi hazırlayın, entegrasyon noktalarını karşılaştırın, bir sonucu girdilerinden yeniden üretin ve bir kararın gerekçesini koruyun. Ayrı bir geçmiş, ikiye bölerek aramanın bir gerilemeyi (regresyon) nasıl bulduğunu gösterir.',
    coverNote: 'Campus Rooms ve teaching-range bağımlılığı kurgusal öğretim örnekleridir. 90 dakikalık politika geçicidir; asıl 30–120 dakika aralığı (sınırlar dâhil) sonda geri gelir. Kod, Python benzeri sözde koddur.',
    pages: [opening, outcomes, locations, { kind: 'scene', scene: commitGraph }, { kind: 'scene', scene: conflict }, { kind: 'scene', scene: cleanMerge },
      { kind: 'scene', scene: review }, { kind: 'scene', scene: integration }, { kind: 'scene', scene: reproducibility }, { kind: 'scene', scene: history }, bisect,
      { kind: 'scene', scene: ready }, principles, sources],
  });
})();
