/* Week 10 · Automated delivery and evidence-based release.
   The frozen shared shell owns navigation, state, recording mode and print.
   Each motion follows an operated step and leaves a readable, deterministic state.
   Turkish edition (week-10.tr.html): every user-visible string is Turkish. Fixture text is shown through trx(), which reads
   assets/fixtures/demo-fixtures.tr.js and assets/fixtures/tr/week-10.js; comparisons, lookups, cue names and identifiers
   keep the English fixture values. Terms: notes/week-10.tr-terminology.md. */
(function () {
  'use strict';
  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  const lowerTr = (str) => String(str).toLocaleLowerCase('tr');
  const lowerFirst = (str) => String(str).charAt(0).toLocaleLowerCase('tr') + String(str).slice(1);
  const dec = (x) => String(x).replace('.', ',');   // display only: Turkish writes the decimal comma
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  const { el, s, text, arrow } = window.VC;
  const A = F.anchors, C = F.case;
  const G = A['w10/change-through-gates'], LN = A['w10/continuous-does-not-mean-uncontrolled'], AC = A['w10/artifact-and-configuration'];
  const EX = A['w10/deployment-and-exposure'], RC = A['w10/recover-after-release'], DM = A['w10/delivery-measures'];
  const FB = A['w10/feedback-after-release'], RR = A['w10/release-rationale'], DL = F.delivery;
  const IP9 = A['w09/identity-is-not-permission'];
  const FILE = 'week-10.tr.html', WEEK_Q = 'Bir değişiklik kullanıcılara ulaşmadan önce yanında hangi kanıtları taşımalı?';
  const TRANSFER = F.transfer_checks.w10, BK = C.booking;
  const ARI = C.users[0], BO = C.users[1];
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const title = (str) => el('div', { class: 'w10-title' }, str);
  const card = (children, cls = '') => el('div', { class: `card w10-card ${cls}` }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((t) => el('li', {}, t)));
  const thead = (cols) => el('thead', {}, el('tr', {}, cols.map((t) => el('th', {}, t))));
  const mark = (kind) => el('span', { class: `w10-mark is-${kind}`, 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'part' ? '~' : '–');
  const fmtInt = (n) => Number(n).toLocaleString('tr-TR');
  const fmtPct = (x) => { const p = x * 100; return `%${Math.abs(p - Math.round(p)) < 1e-9 ? Math.round(p) : dec(p.toFixed(1))}`; };
  // Case helpers never touch identifiers (A-101, CH-02, AUTHZ_MODE, B-001, U-02, D03, r7, L1, quick_rebook, v2.1).
  const isId = (word) => /[0-9_]/.test(word) || /^[A-Z]{2,}/.test(word) || /^[A-Z]-/.test(word);
  const cap = (str) => { const w = String(str).split(/\s/)[0]; return isId(w) ? String(str) : String(str).charAt(0).toLocaleUpperCase('tr') + String(str).slice(1); };
  function wrapLines(str, max) {
    const out = [];
    String(str).split(' ').forEach((w) => { if (out.length && (out[out.length - 1] + ' ' + w).length <= max) out[out.length - 1] += ` ${w}`; else out.push(w); });
    return out;
  }
  // Identifiers (A-101, CH-02, U-02, B-001, R-02, AUTHZ_MODE) never break at their hyphen: stage text wraps them in a
  // no-wrap span; captions mark them as inline code, which the caption renderer keeps on one line.
  const ID_SRC = '[A-Z]{1,2}-\\d{2,3}[a-z]?|[A-Z]+_[A-Z_]+';
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) => (i % 2 ? el('span', { class: 'w10-nw' }, part) : document.createTextNode(part)));
  function protectIds(caption) {
    return caption.split(/(\*\*[^*]+\*\*)/).map((part) => {
      if (!part.startsWith('**')) return part.replace(new RegExp(`(${ID_SRC})`, 'g'), '`$1`');
      const pieces = part.slice(2, -2).split(new RegExp(`(${ID_SRC})`));
      return pieces.length === 1 ? part : pieces.map((seg, i) => (i % 2 ? `\`${seg}\`` : seg ? `**${seg}**` : '')).join('');
    }).join('');
  }
  function status(str, kind = 'warn') {
    const node = el('div', { class: `w10-status w10-status--${kind}`, role: 'status' }, [el('span', { class: 'w10-symbol', 'aria-hidden': 'true' }, kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'violet' ? 'i' : '?'), el('span', {}, nb(str))]);
    // Only the kind changes: reveal classes (rv, is-shown) stay on the node.
    node.set = (txt, k) => { ['ok', 'bad', 'warn', 'violet'].forEach((x) => node.classList.toggle(`w10-status--${x}`, x === k)); node.children[0].textContent = k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'violet' ? 'i' : '?'; node.children[1].replaceChildren(...nb(txt)); };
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
    const root = el('div', { class: `w10-code${small ? ' w10-code--small' : ''}`, role: 'group', 'aria-label': 'Değişikliğin kodu' });
    root.setCode = (source) => {
      if (root.source === source) return;
      root.source = source;
      root.replaceChildren(...source.replace(/\n$/, '').split('\n').map((ln, i) => cue(api, el('div', { class: 'w10-line' }, [el('span', { class: 'w10-ln', 'aria-hidden': 'true' }, String(i + 1)), el('span', { class: 'w10-src' }, ln ? colored(ln) : ' ')]), `${name}-line-${i + 1}`)));
    };
    root.setCode(src);
    root.lines = (focusL = [], ran = [], bad = []) => [...root.children].forEach((row, i) => {
      row.classList.toggle('is-focus', focusL.includes(i + 1)); row.classList.toggle('is-ran', ran.includes(i + 1)); row.classList.toggle('is-bad', bad.includes(i + 1));
    });
    return root;
  }
  const GREEN = '111,220,154', RED = '255,139,123', VIOLET = '199,166,255', AMBER = '255,209,102';
  function glow(api, node, color = AMBER) {
    if (api.motion) api.animate(node, [{ filter: `drop-shadow(0 0 0 rgba(${color},0))` }, { filter: `drop-shadow(0 0 16px rgba(${color},.8))` }, { filter: `drop-shadow(0 0 0 rgba(${color},0))` }], { duration: 900, easing: 'ease-out' });
  }
  function changePulse(api, node, delay = 0) {
    if (api.motion) api.animate(node, [{ opacity: 0.3, transform: 'translateY(9px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 460, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
  }
  // Move an SVG group between two positions; the final position is already applied, so a cancelled motion loses nothing.
  function slide(api, g, from, to, duration = 820) {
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
  const pillW = (label) => label.length * 9.3 + 28;
  // An SVG pill with its own class (tokens, chips); x is its centre unless anchor says otherwise.
  function pill(x, y, label, cls, anchor = 'middle', h = 30) {
    const w = pillW(label);
    const bx = anchor === 'start' ? x : anchor === 'end' ? x - w : x - w / 2;
    const r = s('rect', { x: bx, y: y - h / 2, width: w, height: h, rx: 8 }), t = text(bx + w / 2, y + 5.5, label);
    const g = s('g', { class: cls }, [r, t]);
    g.setLabel = (str) => { const nw = pillW(str); t.textContent = str; r.setAttribute('width', nw); const nx = anchor === 'start' ? x : anchor === 'end' ? x - nw : x - nw / 2; r.setAttribute('x', nx); t.setAttribute('x', nx + nw / 2); };
    return g;
  }
  function svgMark(x, y) {
    const t = text(x, y + 6.5, '');
    const g = s('g', { class: 'w10-mark-svg' }, [s('circle', { cx: x, cy: y, r: 14 }), t]);
    g.set = (k) => { ['ok', 'bad', 'skip'].forEach((c) => g.classList.toggle(`is-${c}`, c === k)); t.textContent = k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'skip' ? '–' : ''; g.style.opacity = k ? '1' : '0'; };
    g.set(null);
    return g;
  }
  const ruleBar = (api, name, id, txt, cls = '') => cue(api, el('div', { class: `w10-rule ${cls}` }, [el('span', { class: 'w10-rule-id' }, id), el('span', {}, txt)]), name);
  const SCENE_NO = { 'change-through-gates': 1, 'continuous-does-not-mean-uncontrolled': 2, 'artifact-and-configuration': 3, 'deployment-and-exposure': 4, 'recover-after-release': 5, 'delivery-measures': 6, 'feedback-after-release': 7, 'release-rationale': 8 };

  // ------------------------------------------------------------------ shared values
  const GATES = G.gates, CH1 = G.changes[0], CH2 = G.changes[1], PV = G.placement_variant;
  const REV1 = G.revisions[CH1.id][0], REV2 = G.revisions[CH1.id][1];
  const gsnip = (name) => G.snippets.find((x) => x.name === name);
  const DUR1 = gsnip(REV1.code_snippet), DUR2 = gsnip(REV2.code_snippet), CANCEL2 = gsnip('R-03 check as changed by CH-02');
  const R03 = IP9.snippets[0];
  const exprOf = (snip) => snip.code.split('return ')[1].trim();
  const resKind = (r) => (/^(pass|recorded|ready)/.test(r) ? 'ok' : r === 'not reached' ? 'skip' : 'bad');
  const resShort = (r) => trx(r).split(':')[0];
  const resDetail = (r) => { const t = trx(r); return t.includes(': ') ? t.slice(t.indexOf(': ') + 2) : t; };
  const gateLines = (g) => g.split(' ').map((w, i) => (i === 0 ? cap(w) : w));
  const CASE_NAMES = { 'own-future': 'Sahip, başlamadan önce', 'other-user': 'Başka bir kullanıcı', 'already-started': 'Sahip, başlangıç anında', unauthenticated: 'Oturum açmamış', 'already-cancelled': 'Zaten iptal edilmiş' };
  const A1 = AC.chain[0].artifact, A3 = AC.chain[1].artifact, CFG = AC.configuration, DIG = AC.digests;

  // ------------------------------------------------------------------ Opening
  const OP = G.opening;
  const opening = {
    kind: 'page', id: 'opening', heading: `Tüm kontroller geçti. ${OP.change} değişikliği kullanıcılara hazır mı?`,
    lead: `${OP.change} değişikliği: R-02 kuralı için ${trx(CH1.description)}. İşlem hattı tamamlandı ve rozet yeşil.`,
    printRole: 'Açılış senaryosu',
    build(body, api) {
      const badge = cue(api, el('div', { class: 'w10-badge' }, [el('span', { class: 'w10-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, trx(OP.badge))]), 'badge');
      const request = cue(api, card([title(trx(OP.request)), el('p', { class: 'w10-body', style: 'margin-bottom:12px' }, [el('b', { class: 'w10-mono' }, CH1.id), ` · ${trx(CH1.description)}`]), badge]), 'release-request');
      const openBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w10-action' }, 'Rozeti aç'), 'open-badge');
      const askBtn = cue(api, el('button', { type: 'button', class: 'btn-reserve w10-action', disabled: true }, 'Kullanıcılara ne ulaşıyor?'), 'ask-users');
      const rows = GATES.map((g, i) => {
        const r = CH1.results[g];
        return cue(api, rv(el('div', { class: 'w10-check is-ok', style: 'font-size:20.5px;min-height:52px' }, [mark('ok'), el('span', {}, cap(trx(g))), el('span', { class: 'k', style: 'font-size:16px' }, r === 'recorded' ? `${REV2.artifact} kaydedildi` : trx(r))])), `gate-${i + 1}`);
      });
      const answers = cue(api, rv(el('div', { class: 'w10-note w10-note--ok' }, trx(OP.badge_answers))), 'badge-answers');
      const opens = OP.open_questions.map((q, i) => cue(api, rv(el('div', { class: 'w10-open', style: 'font-size:21px;padding:12px 16px' }, [el('span', {}, trx(q.question)), el('span', { class: 'w10-tag w10-tag--warn' }, `${SCENE_NO[q.scene]}. sahne`)])), `open-question-${i + 1}`));
      const question = card([title('Cevabı görmeden karar ver'), el('p', { class: 'w10-big' }, `Tüm kontroller geçti. ${OP.change} kullanıcılara ulaşmadan önce hâlâ neyi bilmeniz gerekiyor?`)]);
      body.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:540px 480px 500px;gap:28px;height:100%' }, [
        el('div', { class: 'w10-stack' }, [request, el('div', { style: 'display:flex;gap:14px;flex-wrap:wrap;margin-top:6px' }, [openBtn, askBtn])]),
        el('div', { class: 'w10-stack', style: 'gap:9px' }, [title('Rozetin arkasında'), ...rows, answers]),
        el('div', { class: 'w10-stack', style: 'gap:10px' }, [question, ...opens]),
      ]));
      const render = (st) => {
        body.dataset.state = String(st);
        rows.forEach((r) => show(r, st >= 1)); show(answers, st >= 2); opens.forEach((o) => show(o, st >= 2));
        openBtn.disabled = st >= 1; askBtn.disabled = st !== 1;
        if (st === 1) rows.forEach((r, i) => changePulse(api, r, i * 110));
        if (st === 2) opens.forEach((o, i) => changePulse(api, o, i * 160));
      };
      openBtn.addEventListener('click', () => render(1)); askBtn.addEventListener('click', () => render(2));
      body.reset = () => render(0); body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(el('p', {}, `Her kapı kendi sonucunu gösteriyor: ${GATES.map((g) => `${trx(g)}: ${trx(CH1.results[g])}`).join(', ')}. Rozette “${trx(OP.badge)}” yazıyor.`),
        el('p', { style: 'margin:10px 0' }, `Tahmin: tüm kontroller geçti; peki ${CH1.id} kullanıcılara ulaşmadan önce hâlâ neyi bilmeniz gerekiyor? ${trx(OP.badge_answers)}`),
        el('h3', {}, 'Üç soru açık kalıyor'), list(OP.open_questions.map((q) => `${trx(q.question)} (${SCENE_NO[q.scene]}. sahne)`)),
        el('div', { class: 'print-note' }, 'Bu dersin devamı, bir değişikliğin kullanıcılara ulaşmadan önce yanında taşıdığı kanıtları izler.'));
    },
  };

  const OUTCOMES = [   // plan Section 2
    'Sürekli entegrasyonu, sürekli teslimi ve sürekli dağıtımı bir ürüne ya da firmaya bağlamadan açıklamak.',
    'Bir geçiş kapısının hangi kanıtı sağladığını ve bu kanıtın sınırlarını belirlemek.',
    'Test edilen çıktı ile üretimdeki çıktının neden kuşkuya yer bırakmadan ilişkilendirilmesi gerektiğini açıklamak.',
    'Dağıtımı, kullanıma açmayı, geri almayı ve ileri düzeltmeyi karşılaştırmak.',
    'Az sayıda ve dengeli teslim ölçüsünü, paydaları açıkça belirtilmiş hâlde yorumlamak.',
  ];
  const RULES = [['R-02', `Bir rezervasyon ${C.duration_minutes.min} ile ${C.duration_minutes.max} dakika arasında sürer; iki sınır da dâhildir.`], ['R-03', trx(IP9.rule_text)]];
  const RECALL = ['Her eylem için yetki kararı ve vaka matrisi.', 'Her değerin nereden geldiğine dair sorular.', 'Yayınlanan sürümün envanteri, köken bilgisi ve imzası.'];
  const outcomes = {
    kind: 'page', id: 'outcomes', heading: 'Kurallar korunuyor. Peki bir değişiklik kullanıcılara nasıl ulaşır?',
    lead: '9. hafta kuralları güvenilmeyen isteklere ve bağımlılıklara karşı korudu. Şimdi bir değişikliği ve kanıtlarını kullanıcılara kadar izleyin.', printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', {}, [el('span', { class: 'n' }, String(i + 1)), el('span', {}, t)]), `outcome-${i + 1}`));
      const people = el('div', { class: 'w10-grid w10-two', style: 'gap:10px' }, [ARI, BO].map((u) => cue(api, el('div', { class: 'w10-check' }, [el('span', { class: 'w10-mark is-ok', 'aria-hidden': 'true' }, u.name[0]), el('span', {}, u.name), el('span', { class: 'k' }, u.id)]), `user-${u.id}`)));
      const booking = cue(api, el('div', { class: 'w10-note w10-note--violet', style: 'font-size:18px' }, [el('b', { class: 'w10-mono' }, BK.id), ` · ${BK.room_id} · ${BK.start}–${BK.end} · sahibi ${BK.owner_id} (${ARI.name}) · ${trx(BK.state)}`]), 'booking');
      body.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:660px 520px 380px;gap:24px;height:100%' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w10-stack' }, [
          cue(api, card([title('Kişiler, rezervasyon, kurallar'), people, el('div', { style: 'height:10px' }), booking, el('div', { style: 'height:8px' }), ...RULES.map(([k, v], i) => cue(api, el('p', { class: 'w10-small', style: 'margin-bottom:6px' }, [el('b', { class: 'w10-mono', style: 'color:var(--accent-strong)' }, `${k}  `), v]), `rule-${i + 1}`))]), 'case'),
          cue(api, card([title('9. haftadan taşınanlar'), list(RECALL, { class: 'w10-small', style: 'display:flex;flex-direction:column;gap:6px' })]), 'recall'),
        ]),
        el('div', { class: 'w10-stack' }, [
          card([title('Bu dersin sorusu'), el('p', { class: 'w10-big' }, WEEK_Q)]),
          cue(api, el('div', { class: 'w10-note' }, 'Buradaki her değişiklik, çıktı, ayar ve teslim kaydı kurgusaldır. Gerçek bir teslim platformu ya da ekip söz konusu değildir.'), 'fictional'),
        ]),
      ]));
    },
    print(body) { body.append(el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), list(OUTCOMES), el('h3', {}, 'Örnek'), el('p', {}, `${ARI.name} (${ARI.id}) ve ${BO.name} (${BO.id}). ${BK.id}: ${BK.room_id}, ${BK.start}–${BK.end}, sahibi ${BK.owner_id}, ${trx(BK.state)}.`), el('h3', {}, 'Geçerli kurallar'), list(RULES.map(([k, v]) => `${k}: ${v}`)), el('h3', {}, '9. haftadan taşınanlar'), list(RECALL)); },
  };

  // ------------------------------------------------------------------ 1. A change through the gates
  const GC = {
    boundary: { order: GATES, cur: (st) => (st >= 4 ? CH1.results : REV1.results), colA: () => REV1.results, colB: CH1.results, bFrom: 4, shown: [0, 2, 3, 7, 7, 7], at: [0, 1, 2, 3, 6, 6], heads: [trx(REV1.revision), trx(REV2.revision)] },
    regression: { order: GATES, cur: () => CH2.results, colA: () => CH2.results, colB: CH1.results, bFrom: 4, shown: [0, 3, 4, 7, 7], at: [0, 2, 3, 4, 4], heads: [CH2.id, `${CH1.id}, ${trx(REV2.revision)}`] },
    placement: { order: PV.order, cur: () => PV.results, colA: () => PV.results, colB: null, bFrom: 99, shown: [0, 6, 7, 7], at: [0, 5, 6, 6], heads: [`${CH2.id}, gece varyantı`, ''] },
  };
  const SX = (i) => 8 + i * 183, GY = 50, GW = 150, GH = 80;
  const resText = (r, art) => (r === 'recorded' ? `${art} kaydedildi` : resShort(r));
  const gatesScene = {
    id: 'change-through-gates', role: 'anchor', heading: 'Yanlış bir değişikliği hangi kapı durdurur?',
    lead: 'Tek bir değişikliği yedi geçiş kapısı boyunca izleyin ve her sonucu, ait olduğu değişikliğe bağlı tutun.',
    principle: 'Otomasyon; bir iddia, onun kontrolü, kontrolün sonucu ve yayınlanan değişiklik arasındaki bağı korumalıdır.',
    principleShort: 'Her sonucu kendi kontrolüne ve yayınlanan değişikliğe bağlı tutun.',
    conditions: [
      { id: 'boundary', baseline: true, label: `${CH1.id}: R-02 sınır düzeltmesi, ilk hâliyle ${exprOf(DUR1)}`, short: CH1.id, states: [
        { caption: `${CH1.id} değişikliği R-02 sınırını düzeltiyor. İlk revizyonu kapılara giriyor.`, prompt: { question: `${cap(trx(REV1.revision))} minutes < 120 diyor. Onu hangi kapı durdurur?`, options: ['Statik kontroller: linter yakalar', 'Odaklı kontroller: 120 dakika testi geçemez', 'Yayın kararı: inceleyen kişi yakalar'] } },
        { caption: '**Entegrasyon** ve **derleme** geçiyor: değişiklik ortak ana hatta birleşiyor ve kilitlenmiş girdilerden paketleniyor.' },
        { caption: `**Statik kontroller** geçiyor. Kapsamları ${trx(G.static_scope_short)}: kullanılmayan kod, tür uyuşmazlıkları, bilinen güvensiz kalıplar. Onlara R-02 kuralını kimse vermedi.` },
        { caption: `**Odaklı kontroller başarısız:** ${resDetail(REV1.results['focused checks'])}. Değişiklik burada duruyor; sonraki kapıların hiçbiri çalışmıyor.` },
        { caption: `**${cap(trx(REV2.revision))}** ${exprOf(DUR2)} yazıyor. Aynı kapılar yeniden çalışıyor: tüm kontroller geçiyor ve **${REV2.artifact}** çıktısı yayın için kaydediliyor.` },
        { caption: `Her sonuç bağlı kalıyor: R-02 iddiası, altı süre testi, bunların geçmesi ve ${REV2.artifact} çıktısı. Sırada ${CH2.id} var: ${CH2.artifact} çıktısını aynı kapılardan geçirecek.`, principle: true },
      ] },
      { id: 'regression', label: `${CH2.id}, öneren: ${trx(CH2.proposed_by)}; ${trx(CH2.description)}`, short: CH2.id, states: [
        { caption: `${CH2.id} düzeltmeyi koruyor, iptal denetimini de değiştiriyor. Onu bir asistan önerdi.`, prompt: { question: `${CH2.id}, ${BO.id} kullanıcısının ${BK.id} rezervasyonunu iptal etmesine izin veriyor. Onu hangi kapı durdurur?`, options: ['Yine odaklı kontroller', 'Statik kontroller: asistanın kodunu tarar', 'Kapsamlı kontroller: iptal matrisi'] } },
        { caption: 'Asistanın değişikliği de aynı yoldan geçiyor: **entegrasyon, derleme ve statik kontroller tamam**. Değişikliği kimin önerdiği kapıları değiştirmez.' },
        { caption: '**Odaklı kontroller geçiyor**: sınır düzeltildi. Kapsamları R-02; bu yüzden bu sonuç kimin iptal edebileceği hakkında hiçbir şey söylemez.' },
        { caption: `**Kapsamlı kontroller başarısız:** ${resDetail(CH2.results['broader checks'])}. **${CH2.artifact}** ${trx(CH2.results['artifact recording'])}; yayın kararı: **${trx(CH2.results['release decision'])}**.` },
        { caption: `İki değişikliğin izini karşılaştırın: yolları kapsamlı kontrollerde ayrılıyor, sonrasındaki her şey bu duruşun sonucu. ${trx(G.assistant_beat.authority)}`, principle: true },
      ] },
      { id: 'placement', label: trx(PV.label), short: 'Gece kontrolleri', states: [
        { caption: `Bir varyant: yine ${CH2.id}, ama bu kez kapsamlı kontroller gece çalıştırmasına taşınmış.`, prompt: { question: `Kapsamlı kontroller yayından sonra çalışıyor. ${CH2.id} değişikliğine ne olur?`, options: ['Yine kapsamlı kontrollerde durur', 'Odaklı kontrollerde durur', `${CH2.artifact} önce kullanıcılara ulaşır`] } },
        { caption: `Yayın kararına kadarki her kapı geçiliyor: **${CH2.artifact} kaydediliyor ve yayınlanıyor.** Kapsamlı kontroller henüz çalışmadı.` },
        { caption: `Gece çalıştırması başarısız: ${resDetail(PV.results['broader checks'])}. **${trx(PV.outcome)}.**` },
        { caption: `${trx(PV.placement_rule)} Varyant bitti: kapsamlı kontroller yine karardan önce.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 238, { label: 'Entegrasyondan yayın kararına yedi kapı, her birinin neyi gözlemlediği ve üzerlerinde ilerleyen değişiklik işaretçisi', uid: api.uid });
      svg.classList.add('w10-pipe'); cue(api, svg, 'pipeline');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      for (let i = 0; i < 6; i += 1) arrow(svg, { from: { x: SX(i) + GW, y: GY + GH / 2 }, to: { x: SX(i + 1) - 2, y: GY + GH / 2 }, uid: api.uid });
      const gates = {};
      GATES.forEach((g) => {
        const node = window.VC.node({ x: 0, y: GY, w: GW, h: GH, label: gateLines(trx(g)) });
        const m = svgMark(GW - 12, 4); node.appendChild(m);
        // what the gate observes stays under the gate and moves with it
        const scoped = g === 'static checks';
        node.appendChild(text(GW / 2, GH + 22, wrapLines(`${scoped ? 'kapsam: ' : ''}${trx(G.gate_observes[g])}`, 21), { class: `w10-obs${scoped ? ' is-scope' : ''}`, lineHeight: 18 }));
        add(node, `gate-${g.replace(/ /g, '-')}`);
        gates[g] = { node, mark: m };
      });
      const after = add(s('g', { class: 'w10-after rv' }, [s('line', { x1: SX(6) - 17, y1: 40, x2: SX(6) - 17, y2: 214 }), text(SX(6) - 17, 232, 'GECE, YAYINDAN SONRA', { 'text-anchor': 'middle' })]), 'after-release');
      // the moving token keeps its transform; its reveal class sits on an untransformed wrapper (print resets .rv transforms)
      const tokenWrap = add(s('g', {}));
      const token = pill(0, 0, `${CH1.id} · ${trx(REV1.revision)}`, 'w10-token'); tokenWrap.appendChild(token); cue(api, token, 'change-token');
      // the change
      const chId = el('span', { class: 'w10-mono', style: 'font-size:23px;font-weight:800;color:var(--warn)' }, '');
      const chRev = el('span', { class: 'w10-tag' }, '');
      const chBy = el('span', { class: 'w10-tag w10-tag--violet' }, `öneren: ${trx(CH2.proposed_by)}`);
      const chDesc = el('p', { class: 'w10-small', style: 'margin:4px 0 8px' }, '');
      const codeBox = code(api, DUR1.code, 'change-code', true);
      const scopeNote = cue(api, rv(el('div', { class: 'w10-note', style: 'font-size:16.5px;margin-top:8px' }, [el('b', {}, 'Statik kontrollerin kapsamı: '), trx(G.static_checks_scope)])), 'static-scope');
      const mxRows = R03.cases.map((c) => {
        const got = CANCEL2.cases.find((x) => x.label === c.label).expected, ok = got === c.expected;
        return cue(api, el('tr', { class: ok ? '' : 'is-bad' }, [el('th', { scope: 'row' }, CASE_NAMES[c.label]), el('td', { class: 'w10-mono' }, resShort(c.expected)), el('td', { class: `w10-mono${ok ? '' : ' is-bad'}` }, resShort(got)), el('td', {}, mark(ok ? 'ok' : 'bad'))]), `matrix-${c.label}`);
      });
      const matrix = cue(api, el('div', {}, [el('div', { class: 'w10-title', style: 'margin-top:4px' }, `R-03 matrisi ${CH2.id} üzerinde`), el('table', { class: 'w10-table w10-mx', 'aria-label': 'İptal matrisi: beklenen karar ve CH-02 değişikliğinin verdiği karar' }, [thead(['Vaka', 'Matriste beklenen', `${CH2.id} sonucu`, '']), el('tbody', {}, mxRows)])]), 'matrix-run');
      const changeCard = cue(api, card([title('Değişiklik'), el('div', { style: 'display:flex;gap:10px;align-items:center;flex-wrap:wrap' }, [chId, chRev, chBy]), chDesc, codeBox, matrix, scopeNote]), 'change-card');
      // the evidence table
      const head3 = el('th', {}, ''), head4 = el('th', {}, '');
      const rows = {};
      GATES.forEach((g) => {
        const a = el('td', { class: 'res' }), b = el('td', { class: 'res' });
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row', class: 'w10-nw' }, cap(trx(g))), a, b]), `evidence-${g.replace(/ /g, '-')}`);
        rows[g] = { tr, a, b };
      });
      const tbody = el('tbody', {}, GATES.map((g) => rows[g].tr));
      const evCard = cue(api, card([title('Değişikliğe bağlı kanıtlar'), el('table', { class: 'w10-table w10-table--tight w10-ev', 'aria-label': 'Her kapı ve sonucu' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Kapı'), head3, head4])), tbody])]), 'evidence-table');
      const st_ = cue(api, status('Entegrasyonda bekliyor'), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, el('div', { class: 'w10-grid', style: 'grid-template-columns:600px minmax(0,1fr);gap:14px' }, [changeCard, evCard]), st_]));
      return { gates, after, token, tokenWrap, chId, chRev, chBy, chDesc, codeBox, scopeNote, matrix, head3, head4, rows, tbody, st_, pos: {}, tpos: null };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state, cfg = GC[id];
      const cur = cfg.cur(st), shown = cfg.shown[st], at = cfg.at[st], colA = cfg.colA(st);
      const art = id === 'boundary' ? REV2.artifact : CH2.artifact;
      cfg.order.forEach((g, i) => {
        const to = [SX(i), GY]; slide(api, h.gates[g].node, h.pos[g] || to, to); h.pos[g] = to;
        const { node, mark: m } = h.gates[g];
        node.classList.remove('is-ok', 'is-bad', 'is-skip');
        if (i < shown) { const k = resKind(cur[g]); node.classList.add(`is-${k}`); m.set(k); } else m.set(null);
      });
      // the token
      const label = id === 'boundary' ? `${CH1.id} · ${trx((st >= 4 ? REV2 : REV1).revision)}` : `${CH2.id} · asistandan`;
      h.token.setLabel(label);
      const gAt = cfg.order[at], kAt = st === 0 ? null : resKind(cur[gAt]);
      h.token.setAttribute('class', `w10-token${kAt === 'bad' ? ' is-bad' : gAt === 'release decision' && kAt === 'ok' ? ' is-ok' : ''}`);
      const half = pillW(label) / 2, tx = Math.max(half + 4, Math.min(1260 - half, SX(at) + GW / 2));
      slide(api, h.token, h.tpos, [tx, 22]); h.tpos = [tx, 22];
      show(h.after, id === 'placement');
      // the change card
      const ch = id === 'boundary' ? CH1 : CH2;
      h.chId.textContent = ch.id;
      h.chRev.textContent = id === 'boundary' ? trx((st >= 4 ? REV2 : REV1).revision) : id === 'placement' ? 'gece varyantı' : 'tek revizyon';
      h.chBy.hidden = id === 'boundary';
      h.chDesc.textContent = cap(trx(ch.description));
      const showMatrix = (id === 'regression' && st >= 3) || (id === 'placement' && st >= 2);
      h.codeBox.hidden = showMatrix; h.matrix.hidden = !showMatrix;
      if (id === 'boundary') {
        h.codeBox.setCode(st >= 4 ? DUR2.code : DUR1.code);
        h.codeBox.lines(st === 0 ? [2] : [], st >= 4 ? [2] : [], st === 3 ? [2] : []);
      } else { h.codeBox.setCode(CANCEL2.code); h.codeBox.lines([], [], []); }
      h.scopeNote.hidden = id !== 'boundary'; show(h.scopeNote, id === 'boundary' && st >= 2);
      // the evidence table, in pipeline order
      h.tbody.replaceChildren(...cfg.order.map((g) => h.rows[g].tr));
      const showB = st >= cfg.bFrom;
      h.head3.textContent = cap(cfg.heads[0]); h.head4.textContent = showB ? cap(cfg.heads[1]) : '';
      const cell = (td, r, artId) => { const k = resKind(r); td.replaceChildren(mark(k), resText(r, artId)); td.className = `res${k === 'bad' ? ' is-bad' : ''}`; };
      cfg.order.forEach((g, i) => {
        const row = h.rows[g];
        if (i < shown) cell(row.a, colA[g], id === 'boundary' ? '' : CH2.artifact); else { row.a.replaceChildren(); row.a.className = 'res'; }
        if (showB) cell(row.b, cfg.colB[g], REV2.artifact); else { row.b.replaceChildren(); row.b.className = 'res'; }
        const failing = i < shown && resKind(cur[g]) === 'bad';
        const differs = showB && colA[g] !== cfg.colB[g];
        row.tr.className = failing && !showB ? 'is-bad' : differs ? 'is-focus' : '';
      });
      // status
      const S = {
        boundary: [['Entegrasyonda bekliyor', 'warn'], ['Entegrasyon ve derleme geçti', 'warn'], [`Statik kontroller kendi kapsamlarında geçti: ${trx(G.static_scope_short)}`, 'warn'],
          [`Odaklı kontrollerde durdu: ${resDetail(REV1.results['focused checks'])}`, 'bad'], [`${cap(trx(REV2.revision))}: her kapı geçildi. ${REV2.artifact} kaydedildi; yayın kararı: ${trx(CH1.results['release decision'])}.`, 'ok'],
          [`${cap(trx(REV2.revision))}: her kapı geçildi. ${REV2.artifact} kaydedildi; yayın kararı: ${trx(CH1.results['release decision'])}.`, 'ok']],
        regression: [['Entegrasyonda bekliyor', 'warn'], ['Entegrasyon, derleme ve statik kontroller geçti', 'warn'], ['Odaklı kontroller geçti: sınır düzeltildi', 'warn'],
          [`Kapsamlı kontrollerde durdu: ${resDetail(CH2.results['broader checks'])}. ${CH2.artifact} ${trx(CH2.results['artifact recording'])}.`, 'bad'],
          [`Kapsamlı kontrollerde durdu: ${resDetail(CH2.results['broader checks'])}. ${CH2.artifact} ${trx(CH2.results['artifact recording'])}.`, 'bad']],
        placement: [['Entegrasyonda bekliyor', 'warn'], [`${CH2.artifact} kaydedildi ve yayınlandı; kapsamlı kontroller henüz çalışmadı`, 'warn'],
          [`${cap(resDetail(PV.results['broader checks']))}. ${trx(PV.outcome)}.`, 'bad'], [`${cap(resDetail(PV.results['broader checks']))}. ${trx(PV.outcome)}.`, 'bad']],
      }[id][st];
      h.st_.set(S[0], S[1]);
      if (kAt === 'bad' && (st === 3 || (id === 'placement' && st === 2))) glow(api, h.gates[gAt].node, RED);
      if (id === 'boundary' && st === 4) glow(api, h.gates['release decision'].node, GREEN);
      if (showMatrix && (st === 3 || (id === 'placement' && st === 2))) changePulse(api, h.matrix);
    },
    print: [
      { title: `${cap(trx(REV1.revision))} odaklı kontrollerde duruyor`, condition: 'boundary', state: 3, note: `${cap(trx(REV1.revision))} ${exprOf(DUR1)} yazıyor. Entegrasyon, derleme ve statik kontroller geçiyor. ${trx(G.static_checks_scope)} 120 dakikanın odaklı kontrolü başarısız: ${resDetail(REV1.results['focused checks'])}. Sonraki kapılara ulaşılmıyor.` },
      { title: `Başarılı yol: ${trx(REV2.revision)} ve ${REV2.artifact}`, condition: 'boundary', state: 5, principle: true, note: `${cap(trx(REV2.revision))} ${exprOf(DUR2)} yazıyor. Her kapı geçiliyor, ${REV2.artifact} kimliğiyle birlikte kaydediliyor ve yayın kararı: ${trx(CH1.results['release decision'])}. Her sonuç kendi iddiasına (R-02), kontrolüne (altı süre testi) ve değişikliğe bağlı kalıyor.` },
      { title: `Engellenen yol: ${CH2.id}, öneren: ${trx(CH2.proposed_by)}`, condition: 'regression', state: 4, note: `${CH2.id} sınır düzeltmesini koruyor ama sahiplik denetimini kaldırıyor. Entegrasyon, derleme, statik ve odaklı kontroller geçiyor; kapsamlı kontroller R-03 matrisini çalıştırıyor ve başarısız oluyor: ${resDetail(CH2.results['broader checks'])}. ${CH2.artifact} ${trx(CH2.results['artifact recording'])}; yayın kararı: ${trx(CH2.results['release decision'])}. ${trx(G.assistant_beat.authority)} ${trx(G.assistant_beat.week13)}` },
      { title: 'Varyant: kapsamlı kontroller yayından sonra', condition: 'placement', state: 3, note: `${trx(PV.label)}. ${trx(PV.outcome)}. ${trx(PV.placement_rule)} Varyant sonra geri alınır.` },
    ],
  };

  // ------------------------------------------------------------------ 2. Integration, delivery, deployment
  const lanesScene = {
    id: 'continuous-does-not-mean-uncontrolled', role: 'bridge', heading: '“Sürekli” denince aslında ne otomatikleşir?',
    lead: 'Üç pratik aynı derlemeyi ve aynı kontrolleri paylaşıyor. Her birinde üretime yayın kararını bulun.',
    principle: '“Sürekli” sözcüğünü hızlı ya da güvenli anlamında kullanmayın; hangi kararın otomatikleştiğini belirtin.',
    principleShort: 'Hangi kararın otomatik verildiğini söyleyin; “sürekli” tek başına ne hızlı ne de güvenli demektir.',
    conditions: [
      { id: 'lanes', baseline: true, label: 'Aynı derleme ve kontrollerle üç pratik', short: 'Üç şerit', states: [
        { caption: `Sık duyulan kısa bir cevap: “${trx(LN.misconception)}.” Fikrin tamamı bu mu? Karar verin.`, prompt: { question: 'Sürekli entegrasyon yalnızca testleri otomatik çalıştırmak mıdır?', options: ['Hayır: küçük değişiklikler sık birleşir', 'Evet: her push için test yeterli', 'Evet, testler hızlı olduğu sürece'] } },
        { caption: '**Sürekli entegrasyon:** küçük değişiklikler ortak çalışmayla sık sık birleşir; her birleştirme derlenir ve kontrol edilir. Sık birleştirmek, fikrin yarısıdır.' },
        { caption: '**Sürekli teslim** bir vaat ekler: kontrollerden geçen her değişiklik yayına hazır kalır. Üretime ne zaman çıkacağına bir kişi karar verir.' },
        { caption: '**Sürekli dağıtım** bir adım daha atar: tanımlı kapılardan geçen her değişiklik üretime otomatik olarak çıkar.' },
        { caption: 'Son sütunu okuyun: derleme ve kontroller aynı, üretime yayın kararı üçünde de farklı.', principle: true },
      ] },
      { id: 'human-decision', label: 'Sürekli dağıtıma bir kişinin yayın kararı ekleniyor; derleme ve kontroller otomatik kalıyor', short: 'Bir kişi ekle', states: [
        { caption: 'Yalnızca bir şey değişiyor: artık üretime her yayına bir kişi karar veriyor.', prompt: { question: 'Derleme ve kontroller otomatik kalıyor, yayına artık bir kişi karar veriyor. Bu artık nedir?', options: ['Hâlâ sürekli dağıtım', 'Sürekli teslim', 'Artık sürekli değil'] } },
        { caption: `Üçüncü şerit artık ikinciyle aynı: **${trx(LN.changed.becomes)}**. Üretime yayın kararını bir kişi veriyor.` },
        { caption: `${trx(LN.sufficiency)} Burada değişmeyenler: ${trx(LN.changed.unchanged)}.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const mythTag = el('span', { class: 'k' }, '?');
      const myth = cue(api, el('div', { class: 'w10-check is-open' }, [mark('part'), el('span', {}, `“${trx(LN.misconception)}”`), mythTag]), 'misconception');
      const lanes = LN.lanes.map((ln, i) => {
        const steps = [...LN.shared_steps.map((t) => el('span', { class: 'w10-step is-shared' }, trx(t))), ...(ln.own_step ? [el('span', { class: 'w10-step is-own' }, trx(ln.own_step))] : [])];
        const withArrows = steps.flatMap((n, k) => (k ? [el('span', { class: 'arrowtxt', 'aria-hidden': 'true' }, '→'), n] : [n]));
        const nameSmall = el('small', {}, '');
        const label = el('span', {}, trx(ln.name));
        const decide = el('div', { class: 'w10-decide' }, trx(ln.decision));
        const stepsBox = rv(el('div', { class: 'steps' }, withArrows)), decideBox = rv(el('div', {}, decide));
        const row = cue(api, el('div', { class: 'w10-lane' }, [el('div', { class: 'name' }, [label, nameSmall]), stepsBox, decideBox]), `lane-${i + 1}`);
        cue(api, decide, `decision-${i + 1}`);
        return { row, decide, label, nameSmall, steps, stepsBox, decideBox, own: ln.own_step ? steps[steps.length - 1] : null };
      });
      const suff = cue(api, rv(el('div', { class: 'w10-note w10-note--warn' }, `${trx(LN.sufficiency)} Her kapının neyi kontrol ettiğini 1. sahne gösterdi.`)), 'sufficiency');
      const practice = cue(api, el('p', { class: 'w10-small' }, 'Uygulamada, 2026: GitHub Actions ve GitLab CI, bunlara benzer kapıları çalıştıran iki araçtır. Pratik, adını araçtan değil, otomatikleştirdiği kararlardan alır.'), 'in-practice');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:12px' }, [myth, ...lanes.map((l) => l.row), suff, practice]));
      return { myth, mythTag, lanes, suff };
    },
    render(h, v, api) {
      const st = v.state, base = v.conditionId === 'lanes';
      h.lanes.forEach((l, i) => {
        show(l.stepsBox, base ? st >= i + 1 : true); show(l.decideBox, base ? st >= i + 1 : true);
        l.decide.classList.toggle('is-focus', base ? st >= 4 : (i === 2 || (i === 1 && st >= 1)));
        l.row.classList.remove('is-changed');
        l.steps.forEach((n) => n.classList.remove('is-ok'));
      });
      const third = h.lanes[2], changed = !base && st >= 1;
      third.label.textContent = trx(changed ? LN.changed.becomes : LN.lanes[2].name);
      third.nameSmall.textContent = changed ? `şimdiye kadar: ${lowerTr(trx(LN.lanes[2].name))}` : '';
      third.own.textContent = trx(changed ? LN.lanes[1].own_step : LN.lanes[2].own_step);
      third.decide.textContent = trx(changed ? LN.changed.decision : LN.lanes[2].decision);
      third.decide.classList.toggle('is-person', changed);
      third.row.classList.toggle('is-changed', changed);
      if (!base && st >= 2) h.lanes.forEach((l) => l.steps.slice(0, 2).forEach((n) => n.classList.add('is-ok')));
      h.mythTag.textContent = !base || st >= 1 ? 'fikrin bir parçası' : '?';
      show(h.suff, !base && st >= 2);
      if (base && st >= 1 && st <= 3) changePulse(api, h.lanes[st - 1].row);
      if (changed && st === 1) glow(api, third.row, VIOLET);
    },
    print: [
      { title: 'Üç şerit ve üretime yayın kararları', condition: 'lanes', state: 4, principle: true, note: `${LN.lanes.map((l) => `${trx(l.name)}: ${[...LN.shared_steps, ...(l.own_step ? [l.own_step] : [])].map((x) => lowerFirst(trx(x))).join(', ')}; ${lowerFirst(trx(l.decision))}.`).join(' ')}` },
      { title: 'Değişiklik: üretime her yayına bir kişi karar veriyor', condition: 'human-decision', state: 2, note: `Yayın kararı açıkça bir kişiye verildiğinde, derleme ve doğrulama otomasyonu değişmese de üçüncü şeridin adı değişir: ${lowerTr(trx(LN.changed.becomes))}. ${trx(LN.sufficiency)}` },
    ],
  };

  // ------------------------------------------------------------------ 3. The checked artifact and its settings
  const lockText = (k) => `${k} kilidi ·  ${AC.locks[k].resolves.join(', ')}`;
  const ROWS3 = [['source', 'Kaynak revizyonu'], ['deps', 'Bağımlılık girdileri'], ['tests', 'Test sonuçları'], ['identity', 'Çıktı kimliği'], ['config', 'Yapılandırma'], ['secrets', 'Gizli bilgiler']];
  const TESTCOL = { source: AC.chain[0].source_revision, deps: lockText('L1'), tests: AC.test_outcomes[A1], identity: `${A1} · ${DIG[A1]}`, config: `${CFG.key} = ${CFG.test}`, secrets: AC.secret_reference.test };
  const PRODCOL = {
    unknown: { source: '?', deps: '?', tests: '?', identity: '?', config: '?', secrets: '?' },
    rebuild: { source: AC.chain[1].source_revision, deps: lockText('L2'), tests: AC.test_outcomes[A3], identity: `${A3} · ${DIG[A3]}`, config: `${CFG.key} = ${CFG.test}`, secrets: AC.secret_reference.production },
    promote: { source: AC.chain[0].source_revision, deps: lockText('L1'), tests: AC.test_outcomes[A1], identity: `${A1} · ${DIG[A1]}`, config: `${CFG.key} = ${CFG.test}`, secrets: AC.secret_reference.production },
  };
  PRODCOL.settings = { ...PRODCOL.promote, config: `${CFG.key} = ${CFG.production_misconfigured}` };
  const ID1 = AC.identities[0], ID2 = AC.identities[1], SIG = AC.signature_limits;
  // the test outcomes and secret references are fixture sentences: compared in English, shown in Turkish
  const shown3 = (k, val) => ((k === 'tests' || k === 'secrets') && val !== '?' ? trx(val) : val);
  const artifactScene = {
    id: 'artifact-and-configuration', role: 'anchor', heading: 'Üretimdeki çıktı, kontrol ettiğiniz çıktı mı?',
    lead: `${AC.chain[0].source_revision} kaynak revizyonunu bir çıktıya, oradan test ve üretim ortamlarına kadar izleyin. Her kanıt türü kendi satırında kalır.`,
    principle: 'Çıktı kimliği belirsizliğin tek bir kaynağını denetler; yapılandırma ve ortam davranışı için hâlâ kanıt gerekir.',
    principleShort: 'Kontrol ettiğiniz çıktıyı yayınlayın, sonra ayarlarını da kontrol edin.',
    conditions: [
      { id: 'promote', baseline: true, label: `${A1} testte geçti; üretime bir çıktı gerekiyor`, short: 'Hangi çıktı', states: [
        { caption: `${AC.chain[0].source_revision} revizyonu L1 kilidiyle derlenip ${A1} çıktısını verdi; ${A1} test ortamındaki kontrollerinden geçti.`, prompt: { question: `Üretim için ${AC.chain[0].source_revision} yeniden derleniyor. Bu, kontrol ettiğiniz çıktı mı?`, options: ['Evet: aynı kaynak, aynı çıktı', 'Evet, o derleme de geçerse', 'Ancak tüm derleme girdileri aynıysa'] } },
        { caption: `Yeniden derleme sonradan yapılıyor. L2 kilidinde ${AC.locks.L1.resolves[1]} yerine ${AC.locks.L2.resolves[1]} var: ${trx(AC.locks.L2.when).split('; ')[1]}.` },
        { caption: `Kaynak revizyonu aynı, baytlar farklı: **${A3}, kontrollerin incelediği çıktı değil.** Test satırında hiçbir sonuç yok.` },
        { caption: `**Kayıtlı çıktıyı bir sonraki ortama taşıyın.** ${A1} testten üretime geçiyor; özet değeri, kontrol edilenle aynı.` },
        { caption: `**Köken bilgisi** ${A1} çıktısını ${AC.provenance.source} revizyonuna, L1 kilidine ve onu üreten derlemeye bağlar. **Test sonuçları** nasıl davrandığını söyler. Bunlar iki ayrı kanıt satırıdır.`, principle: true },
      ] },
      { id: 'settings', label: `Aynı ${A1}; üretimde ${CFG.key} = ${CFG.production_misconfigured}`, short: 'Ayarlar', states: [
        { caption: `${A1} üretime değişmeden gidiyor. Üretimde ${CFG.key} değeri ${CFG.production_misconfigured}.`, prompt: { question: `${BO.name}, üretimde ${BK.id} rezervasyonunu iptal etmek istiyor. Ne olur?`, options: ['İzin verilir, yalnızca günlüğe yazılır', `İzin verilmez: ${A1} matristen geçti`, 'İzin verilmez: özet değeri eşleşiyor'] } },
        { caption: `**Kimlik eşleşiyor:** iki sütunda da ${A1}. **Yapılandırma satırı farklı:** testte ${CFG.test}, üretimde ${CFG.production_misconfigured}.` },
        { caption: `**${cap(trx(CFG.effect))}.** Denetim çalıştı, ret kararını günlüğe yazdı ama isteği geçirdi.` },
        { caption: `Ayarlar, kullanıma açmadan önce ayrıca kontrol edilmelidir. Gizli bilgiler için ${trx(AC.secrets)}.`, principle: true },
      ] },
      { id: 'identity', label: `${CH2.id} kontrolleri onaydan önce çalışıyor; kim yayınlayabilir, yayına ait gizli bilgileri kim okuyabilir?`, short: 'Kim yayınlayabilir', states: [
        { caption: `${CH2.id} bir asistandan geldi. Kontrolleri, kimse onu onaylamadan çalışıyor.`, prompt: { question: 'Bu kontrol çalıştırması çıktı yayınlayabilir ya da yayına ait gizli bilgileri okuyabilir mi?', options: ['Evet: bitirmek için bunlar gerekli', 'Hayır: bunlar olmadan, yalıtılmış çalışır', 'Evet, kontrolleri geçince'] } },
        { caption: `**İki kimlik.** Doğrulama çalıştırması derleyebilir ve kontrol edebilir. ${cap(trx(ID2.may[0]))} yetkisi yalnızca güvenilen yayın yolundadır.` },
        { caption: '**Köken bilgisini özet değerine ve beklenen üreten tarafa bağlayın.** Aynı ad bir doğrulama çalıştırmasından gelirse reddedilir.' },
        { caption: `Geçerli bir imza şunu gösterir: ${trx(SIG.shows)}. Davranış ve bağımlılıkların uygunluğu ayrıca kanıt ister.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 262, { label: `${AC.chain[0].source_revision} kaynağı ${A1} çıktısına derleniyor, testte kontrol ediliyor ve üretime çıkıyor; altta sonradan yapılan derlemenin ${A3} çıktısı`, uid: api.uid });
      svg.classList.add('w10-flow'); cue(api, svg, 'artifact-flow');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const Y1 = 6, Y2 = 164, H = 92, M1 = Y1 + H / 2, M2 = Y2 + H / 2;
      add(window.VC.node({ x: 0, y: Y1, w: 170, h: H, label: 'Kaynak', sub: AC.chain[0].source_revision }), 'node-source');
      add(window.VC.node({ x: 236, y: Y1, w: 220, h: H, label: 'Derleme', sub: 'L1 kilidi' }), 'node-build');
      const art = add(window.VC.node({ x: 522, y: Y1, w: 240, h: H, label: A1, sub: DIG[A1] }), 'node-artifact');
      const test = add(window.VC.node({ x: 830, y: Y1, w: 180, h: H, label: 'Test', sub: 'kontroller geçti' }), 'node-test');
      const prod = add(window.VC.node({ x: 1076, y: Y1, w: 186, h: H, label: 'Üretim', sub: '?' }), 'node-production');
      const prodSub = prod.querySelector('.n-sub');
      arrow(svg, { from: { x: 170, y: M1 }, to: { x: 234, y: M1 }, kind: 'accent', uid: api.uid });
      arrow(svg, { from: { x: 456, y: M1 }, to: { x: 520, y: M1 }, kind: 'accent', uid: api.uid });
      arrow(svg, { from: { x: 762, y: M1 }, to: { x: 828, y: M1 }, kind: 'accent', uid: api.uid });
      const promote = arrow(svg, { from: { x: 1010, y: M1 }, to: { x: 1074, y: M1 }, kind: 'ok', uid: api.uid }); promote.classList.add('rv', 'rv--draw'); cue(api, promote, 'arrow-promote');
      const rebuild = add(s('g', { class: 'rv w10-fade' }), 'rebuild-path');
      const build2 = window.VC.node({ x: 236, y: Y2, w: 220, h: H, label: 'Sonraki derleme', sub: 'L2 kilidi' });
      const art2 = window.VC.node({ x: 522, y: Y2, w: 240, h: H, label: A3, sub: DIG[A3] });
      rebuild.append(build2, art2);
      [arrow(svg, { from: { x: 85, y: Y1 + H }, via: [{ x: 85, y: M2 }], to: { x: 234, y: M2 }, kind: 'warn', dashed: true, uid: api.uid }),
        arrow(svg, { from: { x: 456, y: M2 }, to: { x: 520, y: M2 }, kind: 'warn', dashed: true, uid: api.uid }),
        arrow(svg, { from: { x: 762, y: M2 }, via: [{ x: 1169, y: M2 }], to: { x: 1169, y: Y1 + H + 3 }, kind: 'bad', dashed: true, label: 'sonradan derlendi, hiç kontrol edilmedi', uid: api.uid })].forEach((a) => rebuild.appendChild(a));
      const cross = add(s('g', { class: 'rv' }, [window.VC.markX(1169, M2, 15)]), 'rebuild-crossed');
      const cfgTest = add(pill(920, 132, `${CFG.key} = ${CFG.test}`, 'w10-chipg is-ok is-mono rv'), 'config-test');
      const cfgProd = add(pill(1262, 132, `${CFG.key} = ${CFG.production_misconfigured}`, 'w10-chipg is-mono rv', 'end'), 'config-production');
      const reqWrap = add(s('g', { class: 'rv' }), 'settings-request');
      reqWrap.appendChild(pill(1262, 226, `${AC.settings_request.requester} → ${AC.settings_request.booking} iptali: izin verildi, yalnızca günlüğe yazıldı`, 'w10-chipg is-bad', 'end', 34));
      reqWrap.appendChild(arrow(svg, { from: { x: 1150, y: 207 }, to: { x: 1150, y: 150 }, kind: 'bad', uid: api.uid }));
      // evidence panel
      const cells = {};
      const tRows = ROWS3.map(([k, lab]) => {
        const mono = k === 'identity' || k === 'config' || k === 'source';
        const pcell = el('td', { class: mono ? 'w10-mono' : '' }, '?'), mcell = el('td', { class: 'match' }, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, lab), el('td', { class: mono ? 'w10-mono' : '' }, shown3(k, TESTCOL[k])), pcell, mcell]), `evidence-${k}`);
        cells[k] = { tr, pcell, mcell, mono };
        return tr;
      });
      const evTable = cue(api, card([el('table', { class: 'w10-table w10-evidence', 'aria-label': 'Kanıt satırları: testte kontrol edilen ile üretime ulaşanın karşılaştırması' }, [thead(['Kanıt', 'Testte kontrol edilen', 'Üretime ulaşan', 'Eşleşme']), el('tbody', {}, tRows)])]), 'evidence-panel');
      const st_ = cue(api, status('Üretim bir çıktı bekliyor'), 'outcome');
      const mainPanel = el('div', { class: 'w10-stack', 'data-cond': 'promote,settings', style: 'gap:10px' }, [svg, evTable, st_]);
      // identity panel
      const idSvg = window.VC.svg(1264, 272, { label: `İki derleme kimliği: ${CH2.id} için doğrulama çalıştırması ve ${A1} için güvenilen yayın yolu`, uid: api.uid });
      idSvg.classList.add('w10-ids'); cue(api, idSvg, 'identities');
      const addI = (node, name) => { idSvg.appendChild(node); if (name) cue(api, node, name); return node; };
      addI(window.VC.node({ x: 0, y: 8, w: 250, h: 92, label: CH2.id, sub: 'bir asistandan' }), 'id-change');
      addI(window.VC.node({ x: 320, y: 8, w: 360, h: 92, label: trx(ID1.name), sub: ID1.may.map(trx).join(', ') }), 'id-verification');
      arrow(idSvg, { from: { x: 250, y: 54 }, to: { x: 318, y: 54 }, kind: 'warn', uid: api.uid });
      const idPills = ID1.may_not.map((t, i) => { arrow(idSvg, { from: { x: 680, y: 54 }, to: { x: 776, y: 30 + i * 48 }, kind: 'bad', dashed: true, uid: api.uid }); return addI(pill(780, 30 + i * 48, `? ${trx(t)}`, 'w10-chipg is-warn', 'start', 34), `id-may-not-${i + 1}`); });
      const idRowB = addI(s('g', { class: 'rv' }), 'id-release-row');
      [window.VC.node({ x: 0, y: 140, w: 250, h: 92, label: A1, sub: 'onaylı çıktı' }), window.VC.node({ x: 320, y: 140, w: 360, h: 92, label: trx(ID2.name), sub: trx(ID2.may[0]) }), window.VC.node({ x: 780, y: 140, w: 400, h: 92, label: 'Üretim', sub: trx(ID2.may[1]) })].forEach((n) => idRowB.appendChild(n));
      [arrow(idSvg, { from: { x: 250, y: 186 }, to: { x: 318, y: 186 }, kind: 'ok', uid: api.uid }), arrow(idSvg, { from: { x: 680, y: 186 }, to: { x: 778, y: 186 }, kind: 'ok', uid: api.uid })].forEach((a) => idRowB.appendChild(a));
      const idNever = addI(pill(500, 254, `asla: ${trx(ID2.may_not[0])}`, 'w10-chipg is-bad rv'), 'id-never');
      const idProv = addI(pill(980, 254, `kontrol: ${AC.provenance_check.candidates[0].digest} ve üreten`, 'w10-chipg is-ok is-mono rv'), 'id-provenance');
      const pcRows = AC.provenance_check.candidates.map((c, i) => cue(api, el('tr', { class: c.accepted ? 'is-ok' : 'is-bad' }, [el('th', { scope: 'row', class: 'w10-mono' }, c.artifact), el('td', { class: 'w10-mono' }, c.digest), el('td', {}, trx(c.producer)), el('td', { class: c.accepted ? 'is-ok' : 'is-bad' }, [mark(c.accepted ? 'ok' : 'bad'), c.accepted ? 'kabul edildi' : 'reddedildi'])]), `candidate-${i + 1}`));
      const pcCard = cue(api, rv(card([title(trx(AC.provenance_check.rule)), el('table', { class: 'w10-table', 'aria-label': 'İki adayın köken kontrolü' }, [thead(['Çıktı', 'Özet değeri', 'Üreten', 'Karar']), el('tbody', {}, pcRows)])])), 'provenance-check');
      const sigNote = cue(api, rv(el('div', { class: 'w10-note w10-note--violet' }, `Geçerli bir imza şunu gösterir: ${trx(SIG.shows)}. Doğru davranışı ${trx(SIG.behavior_from)}, bağımlılıkların uygunluğunu ise ${trx(SIG.dependencies_from)} ortaya koyar.`)), 'signature-limits');
      const idStatus = cue(api, status(''), 'identity-outcome');
      const idPanel = el('div', { class: 'w10-stack', 'data-cond': 'identity', style: 'gap:12px' }, [idSvg, pcCard, sigNote, idStatus]);
      stage.append(el('div', { class: 'w10-stack' }, [mainPanel, idPanel]));
      return { art, test, prod, prodSub, promote, rebuild, cross, cfgTest, cfgProd, reqWrap, cells, st_, idPills, idRowB, idNever, idProv, pcCard, sigNote, idStatus };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      if (id === 'identity') {
        h.idPills.forEach((pl, i) => { pl.setLabel(`${st >= 1 ? '× ' : '? '}${trx(ID1.may_not[i])}`); pl.setAttribute('class', `w10-chipg${st >= 1 ? ' is-bad' : ' is-warn'}`); });
        show(h.idRowB, st >= 1); show(h.idNever, st >= 1); show(h.idProv, st >= 2); show(h.pcCard, st >= 2); show(h.sigNote, st >= 3);
        const S = [[`${CH2.id} için doğrulama çalıştırması başlamak üzere`, 'warn'], [`Doğrulama çalıştırmasının yapamayacakları: ${ID1.may_not.map(trx).join(', ')}`, 'ok'], [`${trx(AC.provenance_check.rule)}: ${DIG[A1]}, ${trx(AC.provenance_check.candidates[0].producer)}`, 'ok'], [`İmzanın gösterdiği: ${trx(SIG.shows)}`, 'violet']][st];
        h.idStatus.set(S[0], S[1]);
        if (st === 1) glow(api, h.idRowB, GREEN);
        return;
      }
      const prodKey = id === 'settings' ? 'settings' : st === 0 ? 'unknown' : st <= 2 ? 'rebuild' : 'promote';
      const P = PRODCOL[prodKey];
      ROWS3.forEach(([k]) => {
        const c = h.cells[k];
        c.pcell.textContent = shown3(k, P[k]);
        let m = null;
        if (prodKey !== 'unknown') m = k === 'secrets' ? 'skip' : P[k] === TESTCOL[k] ? 'ok' : 'bad';
        if (id === 'settings' && st === 0 && k === 'config') m = null;
        c.mcell.replaceChildren(...(m ? [mark(m)] : []));
        c.pcell.className = `${c.mono ? 'w10-mono' : ''}${m === 'bad' ? ' is-bad' : ''}`;
        let rowCls = '';
        if (id === 'promote' && st === 2 && m === 'bad') rowCls = 'is-bad';
        if (id === 'promote' && st === 4) rowCls = k === 'tests' ? 'is-ok' : ['source', 'deps', 'identity'].includes(k) ? 'is-violet' : '';
        if (id === 'settings' && st >= 1 && k === 'config') rowCls = 'is-bad';
        if (id === 'settings' && st >= 1 && st <= 2 && k === 'identity') rowCls = 'is-ok';
        if (id === 'settings' && st === 3 && k === 'secrets') rowCls = 'is-focus';
        c.tr.className = rowCls;
      });
      const promoted = id === 'settings' || st >= 3;
      show(h.rebuild, id === 'promote' && st >= 1);
      h.rebuild.classList.toggle('w10-dim', id === 'promote' && st >= 3);
      show(h.cross, id === 'promote' && st >= 3);
      show(h.promote, promoted);
      show(h.cfgTest, id === 'settings'); show(h.cfgProd, id === 'settings');
      h.cfgProd.classList.toggle('is-bad', id === 'settings' && st >= 1);
      show(h.reqWrap, id === 'settings' && st === 2);
      h.prodSub.textContent = prodKey === 'unknown' ? '?' : prodKey === 'rebuild' ? `${A3}, kontrolsüz` : A1;
      h.prod.classList.remove('is-ok', 'is-bad');
      if (prodKey === 'rebuild') h.prod.classList.add('is-bad');
      else if (id === 'promote' && promoted) h.prod.classList.add('is-ok');
      else if (id === 'settings' && st >= 2 && st <= 2) h.prod.classList.add('is-bad');
      else if (id === 'settings' && st >= 3) h.prod.classList.add('is-ok');
      const S = id === 'promote'
        ? [['Üretim bir çıktı bekliyor', 'warn'], [`${A3} üretime ulaşıyor: ${AC.chain[1].source_revision} revizyonu L2 kilidiyle derlendi`, 'bad'], [`${A3} ile ${A1} farklı; ${A3} hiçbir kontrolden geçmedi`, 'bad'], [`Taşınan çıktı ${A1}: özet değeri testte de üretimde de ${DIG[A1]}`, 'ok'], [trx(AC.provenance_vs_behavior), 'violet']][st]
        : [[`${BO.name} (${BO.id}), üretimde ${BK.id} rezervasyonu için iptal isteği göndermek üzere`, 'warn'], [`Özet değeri aynı, ayar farklı: testte ${CFG.test}, üretimde ${CFG.production_misconfigured}`, 'warn'], [`İzin verildi: ${BO.id}, ${BK.id} rezervasyonunu iptal ediyor. Günlükteki satır: “${trx(AC.log_only_line)}”`, 'bad'], [trx(AC.config_check), 'ok']][st];
      h.st_.set(S[0], S[1]);
      if (id === 'promote' && st === 1) glow(api, h.rebuild, RED);
      if (id === 'promote' && st === 3) glow(api, h.prod, GREEN);
      if (id === 'settings' && st === 1) glow(api, h.cfgProd, RED);
    },
    print: [
      { title: `Değişen girdi: yeniden derlenen ${A3} ile kontrol edilen ${A1}`, condition: 'promote', state: 2, note: `${cap(trx(AC.rebuild))}. Kaynak revizyonu aynı: ${AC.chain[0].source_revision}. L1 kilidi: ${AC.locks.L1.resolves.join(', ')}. L2 kilidi: ${AC.locks.L2.resolves.join(', ')} (${trx(AC.locks.L2.when)}). Özet değerleri ${trx(DIG.label)}.` },
      { title: `Kayıtlı ${A1} çıktısını üretime taşımak`, condition: 'promote', state: 4, principle: true, note: `${trx(AC.promote)}. ${trx(AC.provenance_vs_behavior)} Gizli bilgiler için ${trx(AC.secrets)}.` },
      { title: `Değişiklik: aynı ${A1}, ${CFG.key} değeri ${CFG.production_misconfigured}`, condition: 'settings', state: 3, note: `Testte ${CFG.key} = ${CFG.test}; üretimde ${CFG.key} = ${CFG.production_misconfigured}. ${cap(trx(CFG.effect))}; günlükteki satır: “${trx(AC.log_only_line)}”. ${trx(AC.config_check)}.` },
      { title: 'Derleme kimliği, yetkiler ve köken bilgisi', condition: 'identity', state: 3, note: `${trx(ID1.name)} (${trx(ID1.for)}); yapabilecekleri: ${ID1.may.map(trx).join(', ')}; yapamayacakları: ${ID1.may_not.map(trx).join(', ')}. ${trx(ID2.name)}; yapabilecekleri: ${ID2.may.map(trx).join(', ')}. ${trx(AC.provenance_check.rule)}: aynı çıktı adı bir doğrulama çalıştırmasından gelirse reddedilir. Geçerli bir imza şunu gösterir: ${trx(SIG.shows)}. Doğru davranışı ${trx(SIG.behavior_from)}, bağımlılıkların uygunluğunu ise ${trx(SIG.dependencies_from)} ortaya koyar.` },
    ],
  };

  // ------------------------------------------------------------------ 4. Deployment and exposure
  const CO = EX.cohorts, OB = EX.observations, FR = EX.flag_record, LIM = EX.limit_percent;
  const WIDE = [0, 2, 4, 5, 7, 9, 11, 13, 14, 16].slice(0, CO.wide.units);   // a fixed spread of ten of the twenty groups
  const BO_DOT = 0, ARI_DOT = 7;
  const flagState = { off: 'kapalı', small: `${trx(CO.small.share)} için açık`, wide: `${trx(CO.wide.share)} için açık` };
  const POSS = { '5%': "'ine", '50%': "'sine" };   // suffix of a spoken percentage: %5'ine, %50'sine
  const shareOf = (c) => { if (!POSS[CO[c].share]) throw new Error(`no Turkish suffix for the share ${CO[c].share}`); return `kullanıcıların\u00a0${trx(CO[c].share)}${POSS[CO[c].share]}`; };
  const MATRIX_ROWS = [
    ['Dağıtım', () => `${EX.servers.length}/${EX.servers.length}\u00a0sunucu`],
    ['Kullanıma\u00a0açık', (c) => (c === 'off' ? trx(CO.off.who) : shareOf(c))],
    ['Kim', (c) => (c === 'off' ? '–' : trx(CO[c].who).split(',')[0])],
    [`Başarısız (sınır\u00a0%${LIM})`, (c) => (c === 'off' ? '–' : `${fmtInt(OB[c].attempts)} denemede ${OB[c].failed} (%${dec(OB[c].percent)})`)],
    ['Hiç gözlenmeyen', (c) => (c === 'small' ? EX.unseen_by_small.map(trx).join(', ') : '–')],
  ];
  const exposureScene = {
    id: 'deployment-and-exposure', role: 'bridge', heading: 'Kodu dağıtmak, onu herkese göstermek midir?',
    lead: `${EX.artifact} her sunucuda çalışıyor. İçindeki yeni yolu kimin gördüğünü bulun.`,
    principle: 'Dağıtımı kullanıma açmadan ayırmak, denetimler ve gözlemler güvenilir olduğu sürece ek karar noktaları oluşturabilir.',
    principleShort: 'Kurmak ve göstermek iki ayrı adımdır; her birinin kararı ayrıdır.',
    conditions: [
      { id: 'dark', baseline: true, label: `${EX.artifact} her sunucuya dağıtıldı; içinde yeni bir yol var`, short: 'Dağıtıldı', states: [
        { caption: `${EX.artifact} her sunucuda çalışıyor. İçindeki yeni yol: ${trx(EX.behavior)}.`, prompt: { question: `${EX.artifact} her sunucuda. Artık her kullanıcı yeni yolu görüyor mu?`, options: ['Evet: dağıtıldıysa görünür', 'Evet, sonraki yeniden başlatmadan sonra', 'Hayır: kimin göreceğine bir anahtar karar verir'] } },
        { caption: `**Dağıtıldı:** ${EX.artifact} şu sunucularda çalışıyor: ${EX.servers.join(', ')}. **Kullanıma açık değil:** ${EX.flag} bayrağı kapalı, yeni yolu kimse görmüyor.` },
        { caption: `**Gizli olan da dağıtılmıştır.** ${trx(EX.hidden_code)}` },
        { caption: `Bayrak, yolu **tanımlı ${trx(CO.small.share)}'lik bir kullanıcı grubuna** açıyor: ${trx(CO.small.who)}. ${BO.name} gönüllü oldu, ${ARI.name} olmadı.` },
        { caption: 'Bayrağın bir kaydı var: **sahibi**, kullanıma açma ve kurtarma koşulları, izlenecek sonuç ve **kaldırma koşulu**.', principle: true },
      ] },
      { id: 'wider', label: `Aynı ${EX.artifact}; kullanıcı grubu ${trx(CO.small.share)} iken ${trx(CO.wide.share)} oluyor`, short: `${trx(CO.wide.share)}'lik grup`, states: [
        { caption: `${trx(CO.small.share)}'lik grup sınırın altında kaldı. Sırada kullanıcıların yarısı var: ${trx(CO.wide.share)}.`, prompt: { question: `Gönüllü grupta sorun görülmedi. ${trx(CO.wide.share)} artık güvenli mi?`, options: ['Yeniden izleyin: ötekiler hiç gözlenmedi', `Evet: ${trx(CO.small.share)} çalıştığını gösterdi`, 'Evet: çıktı aynı'] } },
        { caption: `Gönüllüler kendilerini kendileri seçti. **Hiç gözlenmeyenler:** ${EX.unseen_by_small.map(trx).join(', ')}.` },
        { caption: `**${trx(CO.wide.share)}'lik grupta başarısızlık oranı %${dec(OB.wide.percent)}**; sınır %${LIM}. ${cap(trx(EX.wide_failure))}.`, principle: true },
      ] },
      { id: 'limit', label: `${trx(CO.wide.share)}'lik grup, %${LIM} olan kullanıcı sonucu sınırını aşıyor`, short: 'Sınır aşıldı', states: [
        { caption: `Yeniden rezervasyon denemelerinde başarısızlık oranı %${dec(OB.wide.percent)}. Bayrak kaydındaki sınır %${LIM}.`, prompt: { question: 'Grup sınırın üzerinde. Şimdi ne olur?', options: ['Önceki çıktıyı yeniden dağıtın', 'Daha çok veri için bir hafta bekleyin', 'Bayrağın kurtarma koşulunu uygulayın'] } },
        { caption: `**Karar kayıtta hazır:** ${trx(EX.response.action)}. Kullanıma açma biter, dağıtım yerinde kalır.` },
        { caption: `${cap(trx(EX.response.next))}. Tek başına bir yüzde, ne yapılacağını söylemezdi.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 228, { label: `Üç sunucuda ${EX.artifact}, ${EX.flag} bayrağı ve yirmi kullanıcı grubu`, uid: api.uid });
      svg.classList.add('w10-map'); cue(api, svg, 'runtime-map');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const servers = EX.servers.map((name, i) => add(window.VC.node({ x: 0, y: 6 + i * 82, w: 240, h: 68, label: name, sub: `${EX.artifact} kurulu` }), `server-${name}`));
      const flagWrap = add(s('g', { class: 'rv' }));
      const flag = window.VC.node({ x: 380, y: 68, w: 320, h: 108, label: EX.flag, sub: 'kapalı', cls: 'w10-flag' }); flagWrap.appendChild(flag); cue(api, flag, 'flag');
      const flagSub = flag.querySelector('.n-sub');
      EX.servers.forEach((_, i) => arrow(svg, { from: { x: 240, y: 40 + i * 82 }, to: { x: 376, y: 122 }, uid: api.uid }));
      const out = arrow(svg, { from: { x: 700, y: 122 }, to: { x: 834, y: 122 }, kind: 'violet', label: 'yeni yol', uid: api.uid }); out.classList.add('rv', 'rv--draw'); cue(api, out, 'exposure-arrow');
      const dots = [];
      for (let i = 0; i < 20; i += 1) {
        const cx = 880 + (i % 5) * 80, cy = 28 + Math.floor(i / 5) * 54;
        const lab = i === BO_DOT ? BO.name : i === ARI_DOT ? ARI.name : '';
        const g = add(s('g', { class: 'w10-dot' }, [s('circle', { cx, cy, r: 21 }), text(cx, cy + 6, lab)]), lab ? `user-${lab}` : null);
        dots.push(g);
      }
      add(text(1040, 246, 'her daire kullanıcıların %5\'i', { class: 'legend-t' }), 'dot-legend');
      // the matrix and the flag record
      const COLS = ['off', 'small', 'wide'];
      const heads = ['', 'Kapalı', `${trx(CO.small.share)}, gönüllü`, `${trx(CO.wide.share)}, rastgele`];
      const cellsBy = { off: [], small: [], wide: [] };
      const mRows = MATRIX_ROWS.map(([lab, fn], r) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, lab), ...COLS.map((c) => { const td = el('td', {}, fn(c)); cellsBy[c].push(td); return td; })]), `matrix-row-${r + 1}`));
      const headCells = heads.map((t) => el('th', {}, t));
      const matrix = cue(api, rv(card([title(nb(`Dağıtım, kullanıma açma, kullanıcı grubu · ${EX.artifact}`)), el('table', { class: 'w10-table w10-table--tight', style: 'font-size:18px', 'aria-label': 'Dağıtım durumu, kullanıma açma durumu ve kullanıcı grubu varsayımları' }, [el('thead', {}, el('tr', {}, headCells)), el('tbody', {}, mRows)])])), 'matrix');
      const recDd = {};
      const record = cue(api, rv(card([title(['Bayrak kaydı · ', el('span', { lang: 'en' }, EX.flag)]), el('dl', { class: 'w10-kv', style: 'grid-template-columns:150px minmax(0,1fr);font-size:17.5px' }, Object.entries(FR).flatMap(([k, val]) => { const dd = el('dd', {}, trx(val)); recDd[k] = dd; return [el('dt', { style: 'font-size:14.5px' }, trx(k)), dd]; }))])), 'flag-record');
      const st_ = cue(api, status(''), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, el('div', { class: 'w10-grid', style: 'grid-template-columns:minmax(0,1fr) 470px;gap:14px' }, [matrix, record]), st_]));
      return { servers, flagWrap, flag, flagSub, out, dots, cellsBy, headCells, matrix, record, recDd, st_, unseen: cellsBy.small[4], failSmall: cellsBy.small[3], failWide: cellsBy.wide[3] };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      // exposure level and visible columns
      let level = 'off', cols = [];
      if (id === 'dark') { level = st >= 3 ? 'small' : 'off'; cols = st >= 3 ? ['off', 'small'] : st >= 1 ? ['off'] : []; }
      if (id === 'wider') { level = st >= 2 ? 'wide' : 'small'; cols = st >= 2 ? ['off', 'small', 'wide'] : ['off', 'small']; }
      if (id === 'limit') { level = st >= 1 ? 'off' : 'wide'; cols = ['off', 'small', 'wide']; }
      show(h.flagWrap, id !== 'dark' || st >= 1);
      h.flagSub.textContent = flagState[level];
      h.flag.classList.toggle('is-violet', level !== 'off');
      show(h.out, level !== 'off');
      h.dots.forEach((d, i) => { const on = level === 'small' ? i === BO_DOT : level === 'wide' ? WIDE.includes(i) : false; d.classList.toggle('is-on', on); });
      h.servers.forEach((n) => n.classList.toggle('is-ok', id !== 'dark' || st >= 1));
      show(h.matrix, cols.length > 0);
      ['off', 'small', 'wide'].forEach((c, k) => {
        const on = cols.includes(c);
        h.headCells[k + 1].style.visibility = on ? 'visible' : 'hidden';
        h.cellsBy[c].forEach((td) => { td.style.visibility = on ? 'visible' : 'hidden'; td.classList.remove('is-bad', 'is-ok'); });
      });
      h.unseen.style.visibility = cols.includes('small') && (id !== 'dark') && (id !== 'wider' || st >= 1) ? 'visible' : 'hidden';
      h.unseen.classList.toggle('is-bad', id === 'wider' && st >= 1);
      h.failSmall.classList.add('is-ok');
      if (cols.includes('wide')) h.failWide.classList.add('is-bad');
      show(h.record, id !== 'dark' || st >= 4);
      Object.values(h.recDd).forEach((dd) => dd.classList.remove('is-focus', 'is-bad'));
      if (id === 'limit') h.recDd['recovery condition'].classList.add(st >= 1 ? 'is-focus' : 'is-bad');
      if (id === 'dark' && st === 4) h.recDd['retirement condition'].classList.add('is-focus');
      const n = EX.servers.length;
      const S = {
        dark: [[`${EX.artifact}, ${n} sunucunun hepsinde kurulu`, 'warn'], [`${n} sunucunun hepsine dağıtıldı. Kimseye açık değil: ${EX.flag} bayrağı kapalı.`, 'ok'], [trx(EX.hidden_code), 'warn'],
          [`${trx(CO.small.share)}'lik grup: ${OB.small.attempts} yeniden rezervasyon denemesinin ${OB.small.failed} tanesi başarısız (%${dec(OB.small.percent)}); sınır %${LIM}.`, 'ok'],
          [`Sahip: ${trx(FR.owner)}. Kaldırma: ${trx(FR['retirement condition'])}.`, 'violet']],
        wider: [[`${trx(CO.small.share)}'lik grup: denemelerde başarısızlık oranı %${dec(OB.small.percent)}, %${LIM} sınırının altında`, 'ok'], [`Gönüllü grupta hiç gözlenmeyenler: ${EX.unseen_by_small.map(trx).join(', ')}`, 'warn'],
          [`${trx(CO.wide.share)}'lik grup: ${fmtInt(OB.wide.attempts)} yeniden rezervasyon denemesinin ${OB.wide.failed} tanesi başarısız (%${dec(OB.wide.percent)}); sınır %${LIM}`, 'bad']],
        limit: [[`${trx(CO.wide.share)}'lik grup: başarısızlık oranı %${dec(OB.wide.percent)}, %${LIM} sınırının üzerinde`, 'bad'], [`${cap(trx(EX.response.action))}`, 'ok'], [`Yeniden dağıtım gerekmiyor: ${trx(EX.response.not_needed).split(': ')[1]}`, 'ok']],
      }[id][st];
      h.st_.set(S[0], S[1]);
      if (id === 'dark' && st === 3) glow(api, h.dots[BO_DOT], VIOLET);
      if (id === 'wider' && st === 2) WIDE.forEach((i, k) => changePulse(api, h.dots[i], k * 40));
      if (id === 'limit' && st === 1) glow(api, h.flag, GREEN);
    },
    print: [
      { title: 'Her sunucuya dağıtıldı, tanımlı bir kullanıcı grubuna açıldı', condition: 'dark', state: 4, principle: true, note: `${EX.artifact} şu sunucularda çalışıyor: ${EX.servers.join(', ')}. ${EX.flag} bayrağı kapalıyken yeni yolu kimse görmez. Yine de unutmayın: ${lowerFirst(trx(EX.hidden_code))} ${trx(CO.small.share)}'lik grup: ${trx(CO.small.who)}. Bayrak kaydı: ${Object.entries(FR).map(([k, val]) => `${trx(k)}: ${trx(val)}`).join('; ')}.` },
      { title: `Değişiklik: kullanıcı grubu ${trx(CO.wide.share)} oluyor`, condition: 'wider', state: 2, note: `Gönüllü grupta hiç bulunmayanlar: ${EX.unseen_by_small.map(trx).join(', ')}. ${trx(CO.wide.share)}'lik grup: ${trx(CO.wide.who)}. ${fmtInt(OB.wide.attempts)} yeniden rezervasyon denemesinin ${OB.wide.failed} tanesi başarısız (%${dec(OB.wide.percent)}); sınır %${LIM}. ${cap(trx(EX.wide_failure))}. Sayılar ${trx(OB.label)}.` },
      { title: 'Değişiklik: kullanıcı grubu sınırı aşıyor', condition: 'limit', state: 2, note: `Kurtarma koşulu: ${trx(FR['recovery condition'])}. Yanıt: ${trx(EX.response.action)}; ${trx(EX.response.next)}. Yeniden dağıtım gerekmiyor: ${trx(EX.response.not_needed).split(': ')[1]}.` },
    ],
  };

  // ------------------------------------------------------------------ 5. Recovery after release
  const TL = RC.timeline, RCH = RC.recovery_choices, FM = RC.formats, NN = RC.counts;
  const XS = [330, 590, 850, 1110];
  const recoverScene = {
    id: 'recover-after-release', role: 'anchor', heading: 'v1\'e geri dönmek, v2\'nin yaptıklarını geri alır mı?',
    lead: 'v2, bir olaydan (incident) önce bir süre çalıştı. Nasıl kurtaracağınızı seçmeden önce geride ne bıraktığına bakın.',
    principle: 'Kurtarma yalnızca uygulama sürümünü değil; saklanan durumu, uyumluluğu ve dış etkileri de hesaba katmalıdır.',
    principleShort: 'Eski koda dönmek, verileri ve gönderilmiş mesajları geri almaz.',
    conditions: [
      { id: 'rollback', baseline: true, label: `v2 kendi biçiminde ${NN.records} kayıt yazdı ve ${NN.notifications} e-posta gönderdi; ardından bir olay`, short: 'Geri al', states: [
        { caption: `v2 bir süre çalıştı, sonra bir olay yaşandı: ${trx(RC.incident)}.`, prompt: { question: 'v1\'e geri dönmek her şeyi v2 öncesine döndürür mü?', options: ['Evet: v1 önceki çıktıdır', 'Hayır: kayıtlar ve giden e-postalar kalır', 'Evet, yeniden başlatınca'] } },
        { caption: `**Saklanan durum:** v1 şu alanları okuyor: ${FM.v1.fields}. ${NN.records} yeni kayıtta ise ${FM.v2.fields} var; ${trx(RC.rollback_plain.records).split(': ')[1]}.` },
        { caption: `**Dış etkiler:** ${trx(RC.rollback_plain.notifications)}. Sürümü değiştirmek hiçbir gelen kutusuna ulaşmaz.` },
        { caption: `Kurtarma tablosu önkoşulu belirtiyor: **${trx(RCH[0].prerequisite)}**. Burada bu koşul sağlanmıyor.`, principle: true },
      ] },
      { id: 'compatible', label: `Uyumluluğu koruyan geçiş: v2, ${trx(RC.compatible.v2_writes)} alanlarını yazıyor`, short: 'Uyumlu', states: [
        { caption: 'Aynı yayın, farklı bir hazırlıkla: v2, v1\'in okuduğu alanı da yazıyor.', prompt: { question: 'v2 artık duration_minutes alanını da yazıyor. v1 işi güvenle devralabilir mi?', options: ['Kayıtlar için evet, e-postalar için hayır', 'Tamamen: geri alma her şeyi düzeltir', 'Hayır: geri alma hiçbir zaman güvenli değil'] } },
        { caption: `v1, ${trx(RC.compatible.v1_reads)}: **${trx(RC.compatible.records)}**. Önkoşul artık sağlanıyor.` },
        { caption: `Kod ve kayıtlar için geri alma artık mümkün. **${cap(trx(RC.compatible.notifications))}.**`, principle: true },
      ] },
      { id: 'forward', label: `Geçiş hazırlanmadı: v1, ${NN.records} yeni kaydı okuyamıyor`, short: 'Güvenli geri alma yok', states: [
        { caption: `Bir geçiş hazırlanmamıştı; bu yüzden v1, ${NN.records} yeni kaydı okuyamıyor.`, prompt: { question: 'Burada geri alma güvenli değil. Doğru davranışı ne geri getirir?', options: [`${NN.records} yeni kaydı silmek`, 'Yine de geri almak, sonra onarmak', 'Kontrol edilmiş bir düzeltme ve bildirimler'] } },
        { caption: `**İleri düzeltme:** ${trx(RC.forward.fix)}; ${trx(RC.forward.checked)}. ${cap(trx(RC.forward.records))}.` },
        { caption: `**Uzlaştırma:** ${trx(RC.forward.reconcile)}. Böylece kurtarma sürümü, kayıtları ve gelen kutularını kapsadı.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 262, { label: 'v2 zaman çizelgesi: dört anda çalışan sürüm, saklanan kayıtlar ve gönderilen e-postalar', uid: api.uid });
      svg.classList.add('w10-time'); cue(api, svg, 'timeline');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      add(s('line', { x1: 220, y1: 80, x2: 1250, y2: 80, class: 'axis' }));
      TL.forEach((ev, i) => {
        add(text(XS[i], 20, wrapLines(trx(ev.event), 28), { class: 'ev-t', lineHeight: 21 }), `event-${i}`);
        add(s('circle', { cx: XS[i], cy: 80, r: 8, fill: i === 2 ? 'var(--bad)' : 'var(--accent)' }));
      });
      [['Çalışan sürüm', 130], ['Saklanan kayıtlar', 186], ['Giden e-postalar', 242]].forEach(([t, y]) => add(text(0, y + 6, t, { class: 'lane-t' })));
      const cellAt = (i, y, label, cls) => add(pill(XS[i], y, label, `w10-chipg ${cls}`, 'middle', 34), null);
      const V = [cellAt(0, 130, 'v2', 'is-warn'), cellAt(1, 130, 'v2', 'is-warn'), cellAt(2, 130, 'v2', 'is-bad'), cellAt(3, 130, '?', '')];
      const R = [cellAt(0, 186, '0 yeni', ''), cellAt(1, 186, `${NN.records} yeni biçimde`, 'is-warn'), cellAt(2, 186, `${NN.records} yeni biçimde`, 'is-warn'), cellAt(3, 186, '?', '')];
      const E = [cellAt(0, 242, '0', ''), cellAt(1, 242, `${NN.notifications} gönderildi`, 'is-warn'), cellAt(2, 242, `${NN.notifications} gönderildi`, 'is-warn'), cellAt(3, 242, '?', '')];
      cue(api, V[3], 'version-after'); cue(api, R[3], 'records-after'); cue(api, E[3], 'emails-after');
      // records and emails
      const fmtRow = (k, val, tagNode) => [el('span', { class: 'k' }, k), el('span', { class: 'w10-mono', style: 'font-size:18px' }, val), tagNode || el('span')];
      const v2Val = el('span', { class: 'w10-mono', style: 'font-size:18px' }, FM.v2.fields);
      const readTag = el('span', { class: 'w10-tag' }, '');
      const recCard = cue(api, card([title(`Saklanan kayıtlar · v2 ile yazılan ${NN.records} kayıt`), el('div', { class: 'w10-fmt' }, [...fmtRow('v1 okur', FM.v1.fields), el('span', { class: 'k' }, 'v2 yazar'), v2Val, readTag])]), 'records-card');
      const actTag = el('span', { class: 'w10-tag' }, '');
      const mailCard = cue(api, card([title(`Gönderilmiş e-postalar · ${NN.notifications}`), el('div', { class: 'w10-fmt' }, [...fmtRow('Giden', trx(RC.email.sent)), ...fmtRow('Amaçlanan', trx(RC.email.intended), actTag)])]), 'emails-card');
      // the recovery table
      const metCells = RCH.map(() => el('td', {}, ''));
      const rRows = RCH.map((c, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, cap(trx(c.choice))), el('td', {}, cap(trx(c.prerequisite))), metCells[i], el('td', {}, cap(trx(c.external_effects)))]), `choice-${i + 1}`));
      const table = cue(api, rv(card([el('table', { class: 'w10-table w10-table--tight', style: 'font-size:19px', 'aria-label': 'Önkoşulları ve dış etkileriyle kurtarma seçenekleri' }, [thead(['Kurtarma seçeneği', 'Önkoşul', 'Burada sağlanıyor mu?', 'Dış etkiler']), el('tbody', {}, rRows)])])), 'recovery-table');
      const st_ = cue(api, status(''), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, el('div', { class: 'w10-grid w10-two' }, [recCard, mailCard]), table, st_]));
      return { V, R, E, v2Val, readTag, actTag, metCells, rRows, table, st_, recCard, mailCard };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      const setCell = (g, label, kind) => { g.setLabel(label); g.setAttribute('class', `w10-chipg${kind ? ` is-${kind}` : ''}`); };
      const after = {
        rollback: [['?', ''], ['v1', 'bad'], ['v1', 'bad'], ['v1', 'bad']][st],
        compatible: [['?', ''], ['v1', 'ok'], ['v1', 'ok']][st],
        forward: [['?', ''], ['v2.1', 'ok'], ['v2.1', 'ok']][st],
      }[id];
      setCell(h.V[3], after[0], after[1]);
      const rec = id === 'rollback' ? (st >= 1 ? [`${NN.records} okunamıyor`, 'bad'] : ['?', '']) : id === 'compatible' ? (st >= 1 ? [`${NN.records} okunabiliyor`, 'ok'] : ['?', '']) : (st >= 1 ? [`${NN.records} yazıldığı gibi`, 'ok'] : ['?', '']);
      setCell(h.R[3], rec[0], rec[1]);
      const mail = id === 'rollback' ? (st >= 2 ? [`${NN.notifications} geri alınamaz`, 'bad'] : ['?', '']) : id === 'compatible' ? (st >= 2 ? [`${NN.notifications} bildirim gerekli`, 'warn'] : ['?', '']) : (st >= 2 ? [`${NN.notifications} düzeltildi`, 'ok'] : ['?', '']);
      setCell(h.E[3], mail[0], mail[1]);
      h.v2Val.textContent = id === 'compatible' ? FM.v2_compatible.fields : FM.v2.fields;
      const readable = id === 'compatible';
      h.readTag.textContent = st >= 1 ? (readable ? 'v1 okuyabiliyor' : 'v1 okuyamıyor') : '';
      h.readTag.className = `w10-tag${st >= 1 ? (readable ? ' w10-tag--ok' : ' w10-tag--bad') : ''}`;
      h.readTag.hidden = st < 1 || id === 'forward' && st < 1;
      if (id === 'forward' && st >= 1) { h.readTag.textContent = 'v2.1 okuyor'; h.readTag.className = 'w10-tag w10-tag--ok'; }
      h.actTag.hidden = st < 2;
      h.actTag.textContent = id === 'rollback' ? 'geri alınamaz' : id === 'compatible' ? 'düzeltme gerekli' : `${NN.notifications} bildirim gitti`;
      h.actTag.className = `w10-tag ${id === 'rollback' ? 'w10-tag--bad' : id === 'compatible' ? 'w10-tag--warn' : 'w10-tag--ok'}`;
      const tableAt = { rollback: 3, compatible: 2, forward: 2 }[id];
      show(h.table, st >= tableAt);
      const MET = { rollback: [false, null], compatible: [true, null], forward: [false, true] }[id];
      h.metCells.forEach((td, i) => { const m = MET[i]; td.replaceChildren(...(m === null ? [mark('skip'), 'burada gerekmiyor'] : [mark(m ? 'ok' : 'bad'), m ? 'evet' : 'hayır'])); td.className = m === false ? 'is-bad' : m ? 'is-ok' : ''; });
      h.rRows.forEach((tr, i) => { tr.className = st >= tableAt && ((id === 'forward' && i === 1) || (id !== 'forward' && i === 0)) ? 'is-focus' : ''; });
      h.recCard.classList.toggle('is-bad', id === 'rollback' && st >= 1); h.recCard.classList.toggle('is-ok', id !== 'rollback' && st >= 1);
      h.mailCard.classList.toggle('is-bad', id === 'rollback' && st >= 2); h.mailCard.classList.toggle('is-ok', id === 'forward' && st >= 2);
      const S = {
        rollback: [[`Olay: ${trx(RC.incident)}`, 'bad'], [cap(trx(RC.rollback_plain.records)), 'bad'], [cap(trx(RC.rollback_plain.notifications)), 'bad'], [`v1'e geri dönmenin önkoşulu: ${trx(RCH[0].prerequisite)}. Sağlanmıyor.`, 'bad']],
        compatible: [[`v2, ${trx(RC.compatible.v2_writes)} alanlarını yazıyor`, 'warn'], [cap(trx(RC.compatible.records)), 'ok'], [cap(trx(RC.compatible.notifications)), 'warn']],
        forward: [[`v1, ${NN.records} yeni kaydı okuyamıyor`, 'bad'], [`${cap(trx(RC.forward.fix))}; ${trx(RC.forward.checked)}`, 'ok'], [cap(trx(RC.forward.reconcile)), 'ok']],
      }[id][st];
      h.st_.set(S[0], S[1]);
      if (st === 1) glow(api, h.R[3], id === 'rollback' ? RED : GREEN);
      if (st === 2) glow(api, h.E[3], id === 'forward' ? GREEN : RED);
    },
    print: [
      { title: 'Öncesi ve sonrası: v1\'e geri dönmek', condition: 'rollback', state: 3, principle: true, note: `${TL.map((e) => `t${e.t}: ${trx(e.event)}`).join('; ')}. Olay: ${trx(RC.incident)} (giden: “${trx(RC.email.sent)}”, amaçlanan: “${trx(RC.email.intended)}”). Geri dönüldükten sonra ${trx(RC.rollback_plain.records)}; ${trx(RC.rollback_plain.notifications)}.` },
      { title: 'Değişiklik: uyumluluğu koruyan bir geçiş', condition: 'compatible', state: 2, note: `${cap(trx(RC.changed_condition))}: v2, ${trx(RC.compatible.v2_writes)} alanlarını yazar; v1, ${trx(RC.compatible.v1_reads)}. ${cap(trx(RC.compatible.records))}; ${trx(RC.compatible.notifications)}.` },
      { title: 'Geri almanın güvenli olmadığı yerde: ileri düzeltme ve uzlaştırma', condition: 'forward', state: 2, note: `${cap(trx(RC.forward.fix))}; ${trx(RC.forward.checked)}. ${cap(trx(RC.forward.records))}. Uzlaştırma: ${trx(RC.forward.reconcile)}. Kurtarma seçenekleri: ${RCH.map((c) => `${trx(c.choice)} (önkoşul: ${trx(c.prerequisite)}; dış etkiler: ${trx(c.external_effects)})`).join('; ')}.` },
    ],
  };

  // ------------------------------------------------------------------ 6. Delivery measures
  const EV = DL.events, EXP = DL.expected, SPL = DM.bookkeeping_split, MS = DM.snippets[0];
  const SPLIT_EXP = MS.cases.find((c) => c.args[0].length !== EV.length).expected;
  const DEF = Object.fromEntries(DM.definitions.rows.map((r) => [r.name, r.counts]));
  const FAILED = EV.filter((e) => e.failed_requires_intervention), REWORK = EV.filter((e) => e.unplanned_incident_rework);
  const RECOV = FAILED.map((e) => e.failed_deployment_recovery_minutes);
  const sortedLeads = (evs) => evs.map((e) => e.change_lead_time_hours).sort((a, b) => a - b);
  const SPLIT_EVENTS = EV.flatMap((e) => (e.id === SPL.split ? SPL.into.map((sid) => ({ ...e, id: sid, change_lead_time_hours: SPL.lead_time_hours })) : [e]));
  function measureValues(split) {
    const evs = split ? SPLIT_EVENTS : EV, n = evs.length, days = DL.window_days, ld = sortedLeads(evs), mid = [ld[n / 2 - 1], ld[n / 2]];
    const ex = split ? SPLIT_EXP : { deployments: EXP.deployment_frequency_per_7_days, per_day: EXP.deployment_frequency_per_day, median_lead_time_hours: EXP.median_change_lead_time_hours, change_fail_rate: EXP.change_fail_rate, deployment_rework_rate: EXP.deployment_rework_rate, median_recovery_minutes: EXP.median_failed_deployment_recovery_minutes };
    return [
      { name: 'Deployment frequency', val: `${days} günde ${ex.deployments}`, calc: `${ex.deployments} ÷ ${days} ≈ günde ${dec(ex.per_day.toFixed(2))}` },
      { name: 'Change lead time', val: `${dec(ex.median_lead_time_hours)} sa`, calc: `${n} değerin medyanı: (${mid[0]}\u00a0+\u00a0${mid[1]})\u00a0÷\u00a02` },
      { name: 'Change fail rate', val: fmtPct(ex.change_fail_rate), calc: `${FAILED.map((e) => e.id).join(', ')}: ${FAILED.length} ÷ ${n}`, cls: 'is-fail' },
      { name: 'Deployment rework rate', val: fmtPct(ex.deployment_rework_rate), calc: `${REWORK.map((e) => e.id).join(', ')}: ${REWORK.length} ÷ ${n}`, cls: 'is-rework' },
      { name: 'Failed deployment recovery time', val: `${dec(ex.median_recovery_minutes)} dk`, calc: `medyan: ${RECOV.join(' ile ')}` },
    ];
  }
  const BASE_M = measureValues(false), SPLIT_M = measureValues(true);
  const measuresScene = {
    id: 'delivery-measures', role: 'bridge', heading: 'Daha çok dağıtım, daha iyi teslim demek mi?',
    lead: `Ölçüm penceresi ve her payda göz önündeyken ${EV.length} dağıtım kaydından beş ölçü hesaplayın.`,
    principle: 'Ölçüler, tanımları ve sonuçları görünür kaldıkça iyileştirmeye yardımcı olur.',
    principleShort: 'Açık tanımlarla sayın ve hiçbir zaman tek bir sayının peşine düşmeyin.',
    conditions: [
      { id: 'measures', baseline: true, label: `${DL.window_days} günlük pencerede ${DL.service_count} hizmetin ${EV.length} dağıtımı`, short: 'On kayıt', states: [
        { caption: `Tek bir hizmet, ${DL.window_days} günlük bir pencere, ${EV.length} dağıtım. Beş ölçü, hesabı göz önünde.`, prompt: { question: 'Başka bir ekip iki kat dağıtım bildiriyor. Onun teslimi daha mı iyi?', options: ['Evet: çok dağıtım, hızlı teslim', 'Beşini de tanımlarıyla karşılaştırın', 'Evet, hata oranı da düşükse'] } },
        { caption: 'Her satır bir dağıtım kaydıdır: teslim süresi, başarısız olup müdahale gerektirip gerektirmediği, plansız yeniden çalışma olup olmadığı ve kurtarma süresi.' },
        { caption: `**Dağıtım sıklığı:** ${BASE_M[0].val}. **Değişiklik teslim süresi:** ${EV.length} teslim süresinin medyanı, ${BASE_M[1].val}.` },
        { caption: `**Paylar farklı:** ${FAILED.map((e) => e.id).join(' ve ')} başarısız oldu ve müdahale gerektirdi; ${REWORK.map((e) => e.id).join(' ve ')} bir olaydan sonraki plansız onarımlardı. İki oran da ${EV.length} dağıtımda ${FAILED.length}.` },
        { caption: `**Başarısız dağıtımdan kurtarma süresi** yalnızca başarısız dağıtımları kullanır: ${RECOV.join(' ve ')} dakika, medyan ${BASE_M[4].val}. Beş sonuç yan yana.`, principle: true },
      ] },
      { id: 'split', label: `Bir varyant: ${SPL.split}, aynı değişiklik için kayıtta ${SPL.into.length} ayrı dağıtım olarak görünüyor`, short: 'Kayıtta bölme', states: [
        { caption: `Bir varyant: ${SPL.split} dağıtımı, aynı değişiklik için ${SPL.into.length} dağıtım olarak kaydediliyor.`, prompt: { question: `${SPL.split} yerine ${SPL.into.join(', ')} yazılıyor. Ne iyileşir?`, options: ['Yalnızca sayılar: kullanıcı için fark yok', 'Teslim: daha sık, daha az hata', 'Sayılarda hiçbir şey değişmez'] } },
        { caption: `${trx(SPL.note)} Dağıtım sayısı ${SPLIT_EXP.deployments} oluyor.` },
        { caption: `Sıklık artıyor, iki oran da ${fmtPct(SPLIT_EXP.change_fail_rate)} oluyor; oysa kullanıcılara ulaşan değişiklik tamamen aynı. **Sayılar değişti, teslim değişmedi.**`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const win = el('span', {}, '');
      const bar = ruleBar(api, 'window', 'PENCERE', '');
      bar.replaceChild(win, bar.lastChild);
      const rowOf = (e, extra) => {
        const tr = el('tr', { class: `${e.failed_requires_intervention ? 'is-fail' : ''}${e.unplanned_incident_rework ? ' is-rework' : ''}` }, [
          el('th', { scope: 'row', class: 'w10-mono' }, e.id), el('td', { class: 'num lead' }, String(e.change_lead_time_hours)),
          el('td', { class: 'f' }, e.failed_requires_intervention ? 'evet' : ''), el('td', { class: 'r' }, e.unplanned_incident_rework ? 'evet' : ''),
          el('td', { class: 'num' }, e.failed_deployment_recovery_minutes == null ? '' : String(e.failed_deployment_recovery_minutes))]);
        tr.dataset.kind = extra;
        return cue(api, tr, `record-${e.id}`);
      };
      const baseRows = EV.map((e) => rowOf(e, 'base'));
      const splitRows = SPLIT_EVENTS.filter((e) => SPL.into.includes(e.id)).map((e) => rowOf(e, 'split'));
      const at = EV.findIndex((e) => e.id === SPL.split);
      const allRows = [...baseRows.slice(0, at + 1), ...splitRows, ...baseRows.slice(at + 1)];
      const table = cue(api, card([el('table', { class: 'w10-table w10-events', 'aria-label': 'Penceredeki dağıtım kayıtları' }, [el('thead', {}, el('tr', {}, [el('th', {}, 'Dağıtım'), el('th', { class: 'num' }, 'Teslim süresi (sa)'), el('th', {}, 'Başarısız, müdahale gerekti'), el('th', {}, 'Plansız yeniden çalışma'), el('th', { class: 'num' }, 'Kurtarma (dk)')])), el('tbody', {}, allRows)])]), 'records');
      const limits = cue(api, rv(el('div', { class: 'w10-note w10-note--violet', style: 'font-size:18px' }, DM.limits.map(trx).join(' '))), 'limits');
      const splitNote = cue(api, rv(el('div', { class: 'w10-note w10-note--warn', style: 'font-size:18px' }, `${trx(SPL.note)} Kullanıcıya sağlanan değer değişmedi.`)), 'split-note');
      const cards = BASE_M.map((m, i) => {
        const val = el('div', { class: 'val' }, '?'), was = el('span', { class: 'w10-was' }, ''), calc = el('div', { class: 'calc' }, '');
        const node = cue(api, el('div', { class: `w10-measure ${m.cls || ''}` }, [el('div', { class: 'nm' }, trx(m.name)), el('div', { class: 'res' }, [el('div', {}, [val, was]), calc]), el('div', { class: 'df' }, cap(trx(DEF[m.name])))]), `measure-${i + 1}`);
        return { node, val, was, calc };
      });
      const src = el('p', { class: 'w10-small', style: 'font-size:15.5px' }, `Ölçü adları ve anlamları: DORA (S17, kendi sözlerimizle); özgün adlar: ${BASE_M.map((m) => m.name.toLowerCase()).join(', ')}. Dağıtım kayıtları kurgusal öğretim değerleridir.`);
      stage.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:580px minmax(0,1fr);gap:16px;height:100%' }, [
        el('div', { class: 'w10-stack', style: 'gap:10px' }, [bar, table, limits, splitNote]),
        el('div', { class: 'w10-stack', style: 'gap:8px' }, [...cards.map((c) => c.node), src]),
      ]));
      return { win, baseRows, splitRows, table, limits, splitNote, cards };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state, split = id === 'split' && st >= 1;
      const n = split ? SPLIT_EVENTS.length : EV.length;
      h.win.textContent = `${DL.window_days} gün · ${DL.service_count} hizmet · ${n} dağıtım`;
      const rowsOn = id === 'split' || st >= 1;
      h.baseRows.forEach((tr) => { tr.hidden = !rowsOn || (split && tr.querySelector('th').textContent === SPL.split); });
      h.splitRows.forEach((tr) => { tr.hidden = !split; tr.classList.toggle('is-focus', split); });
      const focusLead = id === 'measures' && st === 2;
      [...h.baseRows, ...h.splitRows].forEach((tr) => {
        tr.querySelector('.lead').classList.toggle('hl', focusLead);
        const fail = tr.classList.contains('is-fail'), rew = tr.classList.contains('is-rework');
        tr.classList.toggle('is-bad', id === 'measures' && st === 3 && fail);
        tr.classList.toggle('is-violet', id === 'measures' && st === 3 && rew);
        if (id === 'measures' && st === 4) tr.classList.toggle('is-bad', fail);
      });
      const shownUpTo = id === 'split' ? 5 : [0, 0, 2, 4, 5][st];
      const M = id === 'split' && st >= 2 ? SPLIT_M : BASE_M;
      h.cards.forEach((c, i) => {
        const on = i < shownUpTo;
        c.val.textContent = on ? M[i].val : '?';
        c.calc.textContent = on ? M[i].calc : '';
        const changed = id === 'split' && st >= 2 && SPLIT_M[i].val !== BASE_M[i].val;
        c.was.textContent = changed ? BASE_M[i].val : '';
        c.node.classList.toggle('is-changed', changed);
        c.node.classList.toggle('is-focus', id === 'measures' && ((st === 2 && i < 2) || (st === 3 && (i === 2 || i === 3)) || (st === 4 && i === 4)));
      });
      show(h.limits, id === 'measures' && st >= 4); h.limits.hidden = id !== 'measures';
      show(h.splitNote, split); h.splitNote.hidden = id !== 'split';
      if (id === 'measures' && st >= 2 && st <= 4) { const from = [0, 0, 0, 2, 4][st], to = [0, 0, 2, 4, 5][st]; for (let i = from; i < to; i += 1) changePulse(api, h.cards[i].node, (i - from) * 140); }
      if (id === 'split' && st === 2) h.cards.forEach((c, i) => { if (SPLIT_M[i].val !== BASE_M[i].val) glow(api, c.node, VIOLET); });
    },
    print: [
      { title: `${EV.length} dağıtım kaydı ve beş sonuç`, condition: 'measures', state: 4, principle: true, note: `Pencere: ${DL.window_days} gün, ${DL.service_count} hizmet, ${EV.length} dağıtım. ${BASE_M.map((m) => `${trx(m.name)}: ${m.val} (${m.calc})`).join('; ')}. ${DM.limits.map(trx).join(' ')}` },
      { title: `Varyant: ${SPL.split} kayıtta ${SPL.into.length} dağıtıma bölündü`, condition: 'split', state: 2, note: `${trx(SPL.note)} ${SPLIT_M.map((m, i) => `${trx(m.name)}: ${m.val}${m.val !== BASE_M[i].val ? ` (önceki: ${BASE_M[i].val})` : ''}`).join('; ')}. Kullanıcıya sağlanan değer değişmedi: aynı değişiklik kullanıcılara bir kez ulaştı.` },
    ],
  };

  // ------------------------------------------------------------------ 7. Feedback after release
  const SINGLE = FB.requests.single, WEEKV = FB.requests.week, PM = FB.production_mix, TM = FB.test_mix, RS = FB.response_seconds;
  const feedbackScene = {
    id: 'feedback-after-release', role: 'bridge', heading: 'Gerçek trafik test iş yükünden farklıysa ne olur?',
    lead: `${FB.release} kontrollerinden geçti. Üretim ortamı ona, kontrollerin hiç çalıştırmadığı istekler gönderiyor.`,
    principle: 'Üretimden gelen geri bildirim, önceki kontrolleri anlamsız kılmadan kanıt modelini geliştirebilir.',
    principleShort: 'Gerçek kullanım yeni kontroller öğretir; eskileri geçerliliğini korur.',
    conditions: [
      { id: 'observe', baseline: true, label: `${FB.release} üretimde; gerçek trafikte haftalık görünüm aramaları da var`, short: 'Gerçek trafik', states: [
        { caption: `${FB.release} kontrollerinden geçti ve üretimde. Gerçek trafik geliyor.`, prompt: { question: 'Üretimden, testlerin hiç çalıştırmadığı bir arama geliyor ve yavaş. Şimdi ne yapmalı?', options: ['Önceki kontrolleri bırakın: kaçırdılar', 'İşlem hattını bozuk sayın', 'Yeni kontrol, güncellenen varsayım'] } },
        { caption: `**Test iş yükü:** %${TM[SINGLE]} tek günlük arama. **Üretim:** %${PM[SINGLE]} tek günlük arama, %${PM[WEEKV]} haftalık görünüm araması.` },
        { caption: `**Yavaş yol:** ${trx(FB.slow_path)}. Haftalık görünüm yaklaşık ${dec(RS[WEEKV])} sn, tek gün yaklaşık ${dec(RS[SINGLE])} sn sürüyor (benzetim).` },
        { caption: `Gözlem geriye akıyor. Yeni kontrol: **${trx(FB.new_check)}**. “${cap(trx(FB.assumption.before))}” varsayımının yerini şu alıyor: “${cap(trx(FB.assumption.after))}”.`, principle: true },
      ] },
      { id: 'mix', label: `Aynı ${FB.release} çıktısı, aynı ayarlar; yalnızca iş yükü karışımı değişiyor`, short: 'Yalnızca karışım', states: [
        { caption: 'Aynı çıktı, aynı ayarlar. Yalnızca isteklerin karışımı değişiyor.', prompt: { question: 'Kodu, yapılandırmayı ve talebi birbirinden hangi kanıt ayırır?', options: ['Yalnızca çıktının özet değeri', 'Tek bir etkeni değiştiren çalıştırmalar', 'Aynı testleri yeniden çalıştırmak'] } },
        { caption: `Değiştirilen: **${trx(FB.distinguish[0].vary)}**; sabit tutulan: ${trx(FB.distinguish[0].keep)}. Sonuç: ${trx(FB.distinguish[0].shows)}.` },
        { caption: 'Her çalıştırma tek bir etkeni değiştirir. Birlikte ele alındıklarında kodun, yapılandırmanın ve talebin etkisini birbirinden ayırırlar.', principle: true },
      ] },
    ],
    setup(stage, api) {
      const svg = window.VC.svg(1264, 200, { label: 'Yayın döngüsü: gereksinimler ve varsayımlar, kontroller, yayın, üretim gözlemleri ve geri dönüş', uid: api.uid });
      svg.classList.add('w10-loop'); cue(api, svg, 'loop');
      const add = (node, name) => { svg.appendChild(node); if (name) cue(api, node, name); return node; };
      const boxes = FB.loop.map((t, i) => add(window.VC.node({ x: i * 330, y: 6, w: 274, h: 96, label: wrapLines(trx(t), 21) }), `stage-${i + 1}`));
      for (let i = 0; i < 3; i += 1) arrow(svg, { from: { x: i * 330 + 274, y: 54 }, to: { x: i * 330 + 328, y: 54 }, uid: api.uid });
      const back1 = arrow(svg, { from: { x: 1127, y: 102 }, via: [{ x: 1127, y: 154 }, { x: 467, y: 154 }], to: { x: 467, y: 105 }, kind: 'violet', label: 'yeni temsil edici kontrol', uid: api.uid });
      const back2 = arrow(svg, { from: { x: 1060, y: 102 }, via: [{ x: 1060, y: 190 }, { x: 137, y: 190 }], to: { x: 137, y: 105 }, kind: 'violet', label: 'güncellenen varsayım', uid: api.uid });
      [back1, back2].forEach((a, i) => { a.classList.add('rv', 'rv--draw'); cue(api, a, `feedback-${i + 1}`); });
      // the mix and the response times
      const barRow = (lab, mix) => el('div', { class: 'w10-bar' }, [el('span', { class: 'lbl' }, lab), el('div', { class: 'track' }, [
        el('div', { class: 'seg single', style: `width:${mix[SINGLE]}%` }, `%${mix[SINGLE]} tek günlük`), ...(mix[WEEKV] ? [el('div', { class: 'seg week', style: `width:${mix[WEEKV]}%` }, `%${mix[WEEKV]} haftalık`)] : [])])]);
      const prodBar = rv(barRow('Üretim', PM));
      const mixCard = cue(api, card([title('İstek karışımı'), el('div', { class: 'w10-stack', style: 'gap:8px;height:auto' }, [barRow('Test iş yükü', TM), prodBar])]), 'mix');
      const rtRow = (lab, sec, slow) => el('div', { class: 'w10-bar' }, [el('span', { class: 'lbl' }, lab), el('div', { style: 'display:flex;align-items:center;gap:10px' }, [el('div', { class: `w10-time-bar${slow ? ' is-slow' : ''}`, style: `width:${Math.round((sec / RS[WEEKV]) * 220)}px` }), el('b', { class: 'w10-nw' }, `${dec(sec)} sn`)])]);
      const rtCard = cue(api, rv(card([title(`Yanıt süresi · ${trx(RS.label)}`), el('div', { class: 'w10-stack', style: 'gap:8px;height:auto' }, [rtRow('Tek günlük', RS[SINGLE], false), rtRow('Haftalık', RS[WEEKV], true)])])), 'response-times');
      const assume = cue(api, rv(card([title('Geriye ne akıyor'), el('dl', { class: 'w10-kv', style: 'grid-template-columns:200px minmax(0,1fr);font-size:19px' }, [
        el('dt', {}, 'Yeni kontrol'), el('dd', {}, cap(trx(FB.new_check))), el('dt', {}, 'Eski varsayım'), el('dd', { style: 'text-decoration:line-through;color:var(--text-soft)' }, cap(trx(FB.assumption.before))),
        el('dt', {}, 'Yeni varsayım'), el('dd', { class: 'is-focus' }, cap(trx(FB.assumption.after))), el('dt', {}, 'Önceki kontroller'), el('dd', {}, trx(FB.earlier_checks))])])), 'flows-back');
      const obsPanel = el('div', { class: 'w10-stack', 'data-cond': 'observe', style: 'gap:10px;height:auto' }, [el('div', { class: 'w10-grid', style: 'grid-template-columns:minmax(0,1fr) 520px;gap:14px' }, [mixCard, rtCard]), assume]);
      // the one-factor comparison (an artifact id needs no translation)
      const val7 = (x) => (x === FB.release ? x : trx(x));
      const fRows = FB.factors.map((f, i) => cue(api, el('tr', { class: f.before === f.after ? '' : 'is-focus' }, [el('th', { scope: 'row' }, trx(f.factor)), el('td', {}, val7(f.before)), el('td', {}, val7(f.after)), el('td', {}, f.before === f.after ? [mark('ok'), 'aynı'] : [mark('part'), 'değişti'])]), `factor-${i + 1}`));
      const fCard = cue(api, card([title('Test çalıştırması ile üretim arasında ne değişti'), el('table', { class: 'w10-table', style: 'font-size:19.5px' }, [thead(['Etken', 'Test çalıştırması', 'Üretim', '']), el('tbody', {}, fRows)])]), 'factors');
      const dRows = FB.distinguish.map((d, i) => cue(api, rv(el('tr', {}, [el('th', { scope: 'row' }, cap(trx(d.vary))), el('td', {}, cap(trx(d.keep))), el('td', {}, cap(trx(d.shows)))])), `run-${i + 1}`));
      const dCard = cue(api, card([title('Tek bir etkeni değiştiren çalıştırmalar'), el('table', { class: 'w10-table', style: 'font-size:19.5px' }, [thead(['Değiştirilen', 'Sabit tutulan', 'Ne gösterir']), el('tbody', {}, dRows)])]), 'one-factor-runs');
      const mixPanel = el('div', { class: 'w10-stack', 'data-cond': 'mix', style: 'gap:10px;height:auto' }, [fCard, dCard]);
      const st_ = cue(api, status(''), 'outcome');
      stage.append(el('div', { class: 'w10-stack', style: 'gap:10px' }, [svg, obsPanel, mixPanel, st_]));
      return { boxes, back1, back2, prodBar, rtCard, assume, dRows, st_ };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state;
      h.boxes.forEach((b, i) => { b.classList.remove('is-ok', 'is-now', 'is-violet'); if (i < 3) b.classList.add('is-ok'); });
      if (id === 'observe') {
        if (st >= 1) h.boxes[3].classList.add('is-now');
        show(h.prodBar, st >= 1); show(h.rtCard, st >= 2); show(h.assume, st >= 3);
        show(h.back1, st >= 3); show(h.back2, st >= 3);
        if (st >= 3) { h.boxes[0].classList.add('is-violet'); h.boxes[1].classList.add('is-violet'); }
        const S = [[`${FB.release} üretimde`, 'warn'], [`Haftalık görünüm aramalarının payı: üretimde %${PM[WEEKV]}, test iş yükünde %${TM[WEEKV]}`, 'warn'], [`Haftalık görünüm aramaları yaklaşık ${dec(RS[WEEKV])} sn sürüyor (benzetim)`, 'bad'], [trx(FB.earlier_checks), 'ok']][st];
        h.st_.set(S[0], S[1]);
        if (st === 2) glow(api, h.rtCard, AMBER);
        if (st === 3) glow(api, h.assume, VIOLET);
      } else {
        h.boxes[3].classList.add('is-now');
        show(h.back1, false); show(h.back2, false);
        h.dRows.forEach((r, i) => show(r, st >= (i === 0 ? 1 : 2)));
        const S = [['Aynı çıktı, aynı ayarlar, farklı karışım', 'warn'], [cap(trx(FB.distinguish[0].shows)), 'ok'], ['Üç çalıştırma, her birinde değişen tek bir etken', 'ok']][st];
        h.st_.set(S[0], S[1]);
        if (st === 2) h.dRows.slice(1).forEach((r, i) => changePulse(api, r, i * 140));
      }
    },
    print: [
      { title: 'Yayın, gözlem, geliştirilmiş kontrol', condition: 'observe', state: 3, principle: true, note: `Test iş yükü: %${TM[SINGLE]} ${trx(SINGLE)}. Üretim: %${PM[SINGLE]} ${trx(SINGLE)}, %${PM[WEEKV]} ${trx(WEEKV)}. Yavaş yol: ${trx(FB.slow_path)}; ${trx(RS.label)}: yaklaşık ${dec(RS[WEEKV])} sn ve ${dec(RS[SINGLE])} sn. Döngüye geri dönenler: yeni kontrol, yani ${trx(FB.new_check)}; “${cap(trx(FB.assumption.before))}” varsayımının yerine “${cap(trx(FB.assumption.after))}”. ${trx(FB.earlier_checks)}` },
      { title: 'Değişiklik: yalnızca iş yükü karışımı', condition: 'mix', state: 2, note: `${FB.distinguish.map((d) => `Değiştirilen: ${trx(d.vary)}; sabit tutulan: ${trx(d.keep)}. Gösterdiği: ${trx(d.shows)}.`).join(' ')}` },
    ],
  };

  // ------------------------------------------------------------------ 8. Release rationale
  const REC = RR.record, VAR = RR.variant;
  const GROUPS = [[0, 1], [2, 3, 4], [5, 6, 7]];
  const rationaleScene = {
    id: 'release-rationale', role: 'bridge', heading: 'Bir yayın kararı yeşil kontrollerden başka neye ihtiyaç duyar?',
    lead: `${A1} için tek bir kısa kayıt: neyi değiştiriyor, ne kontrol edildi, kimler etkileniyor, nasıl kurtarılır.`,
    principle: 'Yayına hazır olmak, süs amaçlı bir durum rozeti değil, riski açıkça belirtilmiş ve kanıta dayanan bir karardır.',
    principleShort: 'Hazır olmak, riskleri ve nasıl kurtaracağınızı bilmektir.',
    conditions: [
      { id: 'record', baseline: true, label: `${A1} için yayın kaydı`, short: 'Kayıt', states: [
        { caption: `${A1} tüm kontrollerden geçti. Yayına karar veren kişi önce bu kaydı okuyor.`, prompt: { question: `${A1} üzerindeki tüm kontroller geçti. Yayın kararı için başka ne gerekir?`, options: ['Etkilenenler, riskler, kurtarma yolu', 'Hiçbir şey: yeşil, hazır demektir', 'Aynı kontrolleri bir kez daha çalıştırmak'] } },
        { caption: '**Ne değişiyor, ne kontrol edildi:** amaçlanan davranış; kaynağı ve kilidiyle birlikte kontrol edilen çıktının kendisi.' },
        { caption: '**Kimler etkileniyor, ne bozulabilir:** etkilenen kullanıcılar, saklanan verilerle uyumluluk ve bilinen sınırlamalar.' },
        { caption: `**Nasıl izlenir, nasıl kurtarılır:** kullanıma açma planı, izleme sorusu ve kurtarma planı. Karar: **${trx(RR.decision)}**.`, principle: true },
      ] },
      { id: 'no-recovery', label: 'Aynı kontroller; yayın saklama biçimini de değiştiriyor, bu yüzden geri alma güvenli değil', short: 'Güvenli geri alma yok', states: [
        { caption: 'Aynı çıktı, aynı kontroller. Yalnızca kurtarma koşulları değişiyor.', prompt: { question: 'Geri alma artık güvenli değil. Kararda ne değişir?', options: ['Hiçbir şey: testler aynı', 'Daha çok kanıt, daha küçük bir ilk grup', 'Herkese yayın, gerekirse ileri düzeltme'] } },
        { caption: `**${Object.keys(VAR.changes).length} satır değişiyor:** ${Object.keys(VAR.changes).map((k) => lowerTr(trx(k))).join(', ')}. Kontrol edilen çıktı ve testleri olduğu gibi kalıyor.` },
        { caption: `**Kullanıma açmadan önce daha çok kanıt:** ${VAR.added_evidence.length} ek madde. Karar: **${trx(VAR.decision)}**.`, principle: true },
      ] },
    ],
    setup(stage, api) {
      const vals = {};
      const cells = REC.flatMap((r, i) => {
        const f = el('div', { class: 'f' }, trx(r.field)), val = el('div', { class: 'v' }, cap(trx(r.value)));
        vals[r.field] = { val, f, i };
        cue(api, val, `field-${i + 1}`);
        return [f, val];
      });
      const recordCard = cue(api, card([title(`Yayın kaydı · ${A1}`), el('div', { class: 'w10-record' }, cells)]), 'record');
      const badge = cue(api, el('div', { class: 'w10-badge', style: 'font-size:23px' }, [el('span', { class: 'w10-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, `${A1} · ${trx(G.opening.badge)}`)]), 'green-badge');
      const decision = cue(api, rv(status('', 'ok')), 'decision');
      const same = cue(api, rv(el('div', { class: 'w10-note w10-note--ok' }, `Değişmedi: ${trx(REC[1].value)}.`)), 'checks-unchanged');
      const added = cue(api, rv(card([title('Kullanıma açmadan önce eklenen kanıtlar'), el('ul', { class: 'w10-list' }, VAR.added_evidence.map((t) => el('li', {}, [mark('part'), cap(trx(t))])))])), 'added-evidence');
      stage.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:minmax(0,1fr) 440px;gap:16px;height:100%' }, [
        el('div', { class: 'w10-stack' }, [recordCard]),
        el('div', { class: 'w10-stack', style: 'gap:12px' }, [badge, same, added, decision]),
      ]));
      return { vals, decision, same, added };
    },
    render(h, v, api) {
      const id = v.conditionId, st = v.state, base = id === 'record';
      REC.forEach((r, i) => {
        const { val, f } = h.vals[r.field];
        const group = GROUPS.findIndex((g) => g.includes(i));
        const on = base ? st >= group + 1 : true;
        [val, f].forEach((n) => { n.style.visibility = on ? 'visible' : 'hidden'; });
        const changed = !base && st >= 1 && VAR.changes[r.field];
        val.textContent = cap(trx(changed ? VAR.changes[r.field] : r.value));
        val.className = `v${changed ? (r.field === 'Exposure plan' ? ' is-warn' : ' is-bad') : ''}`;
      });
      show(h.same, !base && st >= 1);
      show(h.added, !base && st >= 2);
      const decided = base ? st >= 3 : st >= 2;
      show(h.decision, decided);
      if (decided) h.decision.set(base ? `Karar: ${trx(RR.decision)}` : `Karar: ${trx(VAR.decision)}`, base ? 'ok' : 'warn');
      if (base && st >= 1 && st <= 3) GROUPS[st - 1].forEach((i, k) => changePulse(api, h.vals[REC[i].field].val, k * 120));
      if (!base && st === 1) Object.keys(VAR.changes).forEach((k) => glow(api, h.vals[k].val, RED));
    },
    print: [
      { title: `${A1} için yayın kaydı`, condition: 'record', state: 3, principle: true, note: `${REC.map((r) => `${trx(r.field)}: ${trx(r.value)}${/[?.]$/.test(trx(r.value)) ? '' : '.'}`).join(' ')} Karar: ${trx(RR.decision)}.` },
      { title: 'Değişiklik: güvenli geri alma yok', condition: 'no-recovery', state: 2, note: `${Object.entries(VAR.changes).map(([k, val]) => `${trx(k)}: ${trx(val)}`).join('. ')}. Eklenen kanıtlar: ${VAR.added_evidence.map((x, i) => `(${i + 1}) ${trx(x)}`).join('; ').replace('?;', '?')}. Karar: ${trx(VAR.decision)}. Testler değişmedi, risk değişti.` },
    ],
  };

  const SCENES = [gatesScene, lanesScene, artifactScene, exposureScene, recoverScene, measuresScene, feedbackScene, rationaleScene];
  SCENES.forEach((sc) => sc.conditions.forEach((c) => c.states.forEach((st) => { if (st.caption) st.caption = protectIds(st.caption); })));
  SCENES.forEach(instantConditionChange);
  const CHECKS = [   // plan Section 8, questions 1 to 5, and the answered transfer question (fixtures transfer_checks.w10)
    { q: 'Burada sürekli teslim ile sürekli dağıtım arasındaki fark nedir?', a: 'Sürekli teslimde yazılım yayına hazır tutulur ve üretime çıkış için açık bir karar verilir; sürekli dağıtımda ise tanımlı kapılardan geçen değişiklikler üretime otomatik olarak dağıtılır.' },
    { q: 'Aynı çıktı ortamdan ortama taşınırken yapılandırma neden görünür tutulmalıdır?', a: 'Yapılandırma, çıktının kimliğinden bağımsız olarak davranışı değiştirebilir.' },
    { q: 'On dağıtımlık örnekte değişiklik hata oranı nedir?', a: 'On dağıtımdan ikisi acil müdahale gerektirdi; oran %20.' },
    { q: 'Kod geri alınınca, kullanıcıya ulaşmış bir bildirim ortadan kalkar mı?', a: 'Hayır. Dış etkiler ayrıca uzlaştırma ya da telafi edici bir davranış gerektirir.' },
    { q: 'Aynı çıktı, farklı ayarlarla neden yeni yayın kanıtı gerektirebilir?', a: 'Çıktının özet değeri aynı kalsa bile yapılandırma, kimlik, yetkiler ve bağımlılıklar davranışı değiştirebilir.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const principles = {
    kind: 'page', id: 'principles', heading: 'Sekiz ilke, altı kontrol',
    lead: 'Önce cevabınıza karar verin, sonra kontrolü açın. Son soru aynı akıl yürütmeyi oda rezervasyonunun dışına taşır.', printRole: 'İlkeler ve kontroller',
    build(body, api) {
      const attrs = (sc) => (api.record ? { class: 'principle-card', role: 'link', tabindex: '0', onclick: () => { location.hash = `#/${sc.id}`; }, onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; }, style: 'text-decoration:none;color:inherit;padding:9px 15px;cursor:pointer' }
        : { class: 'principle-card', href: `#/${sc.id}`, style: 'text-decoration:none;color:inherit;padding:9px 15px' });
      const cards = el('div', { class: 'principle-grid', style: 'gap:9px' }, SCENES.map((sc, i) => cue(api, el('a', attrs(sc), [el('span', { class: 'pc-num' }, `${i + 1} · ${roleTr(sc.role)}`), el('span', { class: 'pc-text', style: 'font-size:17px' }, sc.principle), el('span', { class: 'pc-short', style: 'font-size:15.5px' }, sc.principleShort)]), `principle-${i + 1}`)));
      const qa = el('ol', { class: 'qa-list', style: 'margin-top:8px;grid-template-columns:1fr 1fr;max-width:1560px' }, CHECKS.map((item, i) => {
        const answerNode = el('p', { class: 'qa-a', id: `w10-answer-${i + 1}`, hidden: '', style: 'font-size:15.5px;line-height:1.26' }, item.a);
        const button = cue(api, el('button', { type: 'button', class: 'qa-q', 'aria-expanded': 'false', 'aria-controls': answerNode.id, style: 'font-size:17px' }, [el('span', {}, `${i + 1}. ${item.q}`), el('span', { class: 'tw', 'aria-hidden': 'true' }, '+')]), `question-${i + 1}`);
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
    ['Sürekli entegrasyon (continuous integration, CI)', 'Küçük değişiklikleri ortak çalışmayla sık sık birleştirmek; her birleştirme derlenir ve kontrol edilir.'],
    ['Sürekli teslim (continuous delivery)', 'Kontrollerden geçen her değişikliği yayına hazır tutmak; ne zaman çıkacağına bir kişi karar verir.'],
    ['Sürekli dağıtım (continuous deployment)', 'Tanımlı kapılardan geçen her değişikliği üretime otomatik olarak çıkarmak.'],
    ['Geçiş kapısı', 'Bir değişikliğin ilerlemeden önce geçmesi gereken kontrol.'],
    ['Kontrolün kapsamı', 'Kontrolün neye baktığı; dolayısıyla geçmesinin size ne söyleyebileceği.'],
    ['Derleme çıktısı (artifact)', 'Derlenip paketlenen, kontrol edilen ve yayınlanan sonuç; kısaca çıktı.'],
    ['Özet değeri (digest)', 'Bir çıktının baytlarının parmak izi.'],
    ['Kilit', 'Bir derlemede kullanılan bağımlılıkların kesin sürümleri.'],
    ['Ortama taşıma (promotion)', 'Kontrol edilmiş aynı çıktıyı bir sonraki ortama geçirmek.'],
    ['Yapılandırma', 'Çıktının dışında duran ve davranışını değiştiren ayarlar.'],
    ['Gizli bilgi referansı', 'Bir kimlik bilgisinin kendisi değil, yalnızca yerini gösteren işaret.'],
    ['Dağıtım (deployment)', 'Bir çıktıyı çalışacağı yere kurmak.'],
    ['Kullanıma açma', 'Kullanıcıların bir davranışa ulaşmasını sağlamak; örneğin bir bayrakla.'],
    ['Özellik bayrağı (feature flag)', 'Bir kod yolunu kimin göreceğini denetleyen, sahibi belli anahtar.'],
    ['Kullanıcı grubu (cohort)', 'Bir değişikliğin açıldığı kullanıcılar.'],
    ['Geri alma (rollback)', 'Önceki çıktıya dönmek.'],
    ['İleri düzeltme (roll forward)', 'Geri dönmek yerine kontrol edilmiş bir düzeltme yayınlamak.'],
    ['Uzlaştırma (reconciliation)', 'Gönderilmiş e-postalar gibi, sistemden çoktan çıkmış etkileri düzeltmek.'],
    ['Değişiklik hata oranı', 'Acil müdahale gerektiren dağıtımların tüm dağıtımlara oranı.'],
    ['Dağıtımda yeniden çalışma oranı', 'Bir olay yüzünden yapılan plansız dağıtımların tüm dağıtımlara oranı.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK v4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S16', 'SLSA specification v1.2', 'https://slsa.dev/spec/v1.2/'],
    ['S17', 'DORA · software delivery performance metrics (guide updated 5 January 2026)', 'https://dora.dev/guides/dora-metrics/'],
  ];
  const PRACTICE = 'GitHub Actions ve GitLab CI geçiş kapılarını çalıştırır. Docker ile oluşturulan kapsayıcı imajları yaygın yayın çıktılarıdır. Terraform ya da OpenTofu ortamları kod olarak tanımlar. OpenFeature ya da Unleash özellik bayraklarını yönetir.';
  const CARRIED = [`Üretimdeki ${A1} ve yayın kaydı.`, `${EX.flag} bayrağı ve kullanıcı sonucu sınırı.`, 'Haftalık görünüm aramaları ve yeni temsil edici kontrol.'];
  const HANDOFF = 'Bir arızanın olası nedenlerini birbirinden ayırmaya hangi gözlem yardım eder?';
  const sources = {
    kind: 'page', id: 'sources', heading: 'Değişiklik kullanımda. Bir arızayı ne açıklar?',
    lead: '11. hafta, kullanımdaki hizmetle başlıyor ve kullanıcıların gördüğü belirtiyi, onu açıklayan kanıttan ayırıyor.', printRole: 'Devir, terimler, kaynaklar',
    build(body, api) {
      const left = el('div', { class: 'w10-stack' }, [
        cue(api, el('div', { class: 'handoff', style: 'font-size:25px;padding:15px 20px' }, [el('span', { class: 'muted', style: 'font-size:17px;display:block;margin-bottom:8px' }, '11. hafta bu soruyla başlıyor:'), HANDOFF]), 'handoff'),
        cue(api, card([title('11. haftaya taşınanlar'), list(CARRIED, { class: 'w10-small', style: 'display:flex;flex-direction:column;gap:7px' })]), 'carried-forward'),
        cue(api, card([title('Uygulamada · 2026 yılından örnekler'), el('p', { class: 'w10-small' }, PRACTICE)]), 'in-practice'),
      ]);
      const middle = cue(api, card([title('Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:18px;font-size:14.5px;line-height:1.22' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:6px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]), 'terms');
      middle.style.alignSelf = 'start';
      const right = cue(api, card([title('Bu dersin kaynakları'), el('ul', { class: 'source-list', style: 'font-size:15px;gap:8px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el(api.record ? 'span' : 'a', api.record ? { class: 'url', style: 'font-size:12.5px' } : { class: 'url', href: url, style: 'font-size:12.5px' }, url)])])))]), 'sources');
      right.style.alignSelf = 'start';
      body.append(el('div', { class: 'w10-grid', style: 'grid-template-columns:470px 560px 500px;gap:20px;height:100%' }, [left, middle, right]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [el('h3', {}, '11. hafta bu soruyla başlıyor'), el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF), el('h3', {}, '11. haftaya taşınanlar'), list(CARRIED), el('h3', {}, 'Uygulamada · 2026 yılından örnekler'), el('p', {}, PRACTICE), el('h3', {}, 'Kaynaklar'), el('ul', { class: 'source-list', style: 'font-size:12px;gap:5px' }, SOURCES.map(([key, name, url]) => el('li', {}, [el('span', { class: 'key' }, key), el('span', {}, [name, ' ', el('span', { class: 'url', style: 'font-size:10.5px' }, url)])])))]),
        el('div', {}, [el('h3', {}, 'Bu hafta kullanılan terimler'), el('dl', { class: 'term-list', style: 'display:block;column-count:2;column-gap:16px' }, TERMS.map(([term, meaning]) => el('div', { style: 'break-inside:avoid;margin-bottom:7px' }, [el('dt', {}, term), el('dd', {}, meaning)])))]),
      ]));
    },
  };
  window.lecture.deck({
    week: 10, file: FILE, title: 'Otomatik teslim ve kanıta dayalı yayın', question: WEEK_Q,
    coverLead: '10. ders için öğrenci notları. Bir değişikliği geçiş kapıları boyunca izleyin; entegrasyonu, teslimi ve dağıtımı birbirinden ayırın; kontrol ettiğiniz çıktıyı amaçladığınız ayarlarla yayınlayın; dağıtımı kullanıma açmadan ayırın; saklanan kayıtları ve gönderilmiş mesajları hesaba katarak kurtarın; beş teslim ölçüsünü paydalarıyla hesaplayın; üretimden gelen geri bildirimden öğrenin ve risklerini açıkça belirten bir yayın kaydını okuyun.',
    coverNote: 'Campus Rooms kurgusal bir öğretim örneğidir. Değişiklikleri, çıktıları, özet değerleri, ayarları, kullanıcı grupları, dağıtımları ve teslim kayıtları kurgusaldır; gerçek bir teslim platformu, ekip ya da ölçüm anlatılmaz. Kontrollerin geceye alınması ve bir dağıtımın kayıtta bölünmesi, varyant olarak belirtilmiştir. Kod, Python benzeri sözde koddur.',
    pages: [opening, outcomes, { kind: 'scene', scene: gatesScene }, { kind: 'scene', scene: lanesScene }, { kind: 'scene', scene: artifactScene }, { kind: 'scene', scene: exposureScene },
      { kind: 'scene', scene: recoverScene }, { kind: 'scene', scene: measuresScene }, { kind: 'scene', scene: feedbackScene }, { kind: 'scene', scene: rationaleScene },
      principles, sources],
  });
})();
