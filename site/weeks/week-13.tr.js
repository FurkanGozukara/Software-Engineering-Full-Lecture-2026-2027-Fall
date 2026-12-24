/* =====================================================================
   Week 13 · AI-assisted engineering and accountable automation (Turkish edition)
   Central question: Does plausible-looking output satisfy the intended
   behavior, and who can verify that?

   Shared controls, palette, modes and print live in site/shared/.
   Every number, identifier, snippet and scenario is read from
   CAMPUS_ROOMS_FIXTURES. Each prediction keeps its decide card on screen in
   the state that reveals its answer, with the correct option marked; each
   Step reveals one item; each principle appears on its own final Step.
   Layout: every scene keeps one free band of 520 by 300 CSS px inside the
   stage (bottom right, or bottom left on untrusted-instructions); the other
   pages keep the top-right band x 1340..1860, y 176..476 free.

   Turkish edition (week-13.tr.html): every user-visible string is Turkish.
   Fixture text is shown through trx(), which reads
   assets/fixtures/tr/week-13.js and demo-fixtures.tr.js
   (window.CAMPUS_ROOMS_FIXTURES_TR); comparisons, lookups and cue names keep
   the English fixture values. Terms: notes/week-13.tr-terminology.md.
   ===================================================================== */
(function () {
  'use strict';

  const F = window.CAMPUS_ROOMS_FIXTURES;
  /** Turkish display text of a fixture string; a string without a translation is recorded in window.__TR_MISSES and shown unchanged. */
  const trx = (str) => { const t = (window.CAMPUS_ROOMS_FIXTURES_TR || {})[str]; if (t === undefined) { (window.__TR_MISSES = window.__TR_MISSES || new Set()).add(str); return str; } return t; };
  const { el, s, text, arrow } = window.VC;
  const A = F.anchors;
  const C = F.case;
  const PC = A['w13/plausible-candidate'];
  const PCD = PC.deck;
  const SA = A['w13/shared-assumption'];
  const SAD = SA.deck;
  const CU = A['w13/context-and-unknowns'];
  const CUD = CU.deck;
  const BA = A['w13/bounded-actions'];
  const BAD = BA.deck;
  const UI = A['w13/untrusted-instructions'].deck;
  const OF = A['w13/output-and-flow'];
  const OFD = OF.deck;
  const FLOW = F.flow.scenarios;
  const PU = A['w13/provenance-and-understanding'];
  const PUD = PU.deck;
  const DEP = PU.invented_dependency;
  const TQ = A['w13/two-different-engineering-questions'];
  const TQD = TQ.deck;
  const TQC = TQ.curriculum_refinement;
  const TRANSFER = F.transfer_checks.w13;

  const FILE = 'week-13.tr.html';
  const WEEK_Q = 'Makul görünen çıktı amaçlanan davranışı karşılıyor mu ve bunu kim doğrulayabilir?';
  const userName = (id) => (C.users.find((u) => u.id === id) || {}).name || id;

  // ------------------------------------------------------------------ helpers
  const show = (node, on) => node.classList.toggle('is-shown', !!on);
  const card = (children, cls = '') => el('div', { class: `card w13-card ${cls}`.trim() }, children);
  const rv = (node) => { node.classList.add('rv', 'rv--rise'); return node; };
  const cue = (api, node, name) => api.cue(node, name);
  const list = (items, attrs = {}) => el('ul', attrs, items.map((item) => el('li', {}, item)));
  const thead = (cols) => el('thead', {}, el('tr', {}, cols.map((col) => {
    const isObj = typeof col === 'object' && col !== null;
    return el('th', { scope: 'col', class: isObj ? col.cls : '' }, isObj ? col.label : col);
  })));
  const mark = (kind) => el('span', { class: `w13-mark is-${kind}`, 'aria-hidden': 'true' },
    kind === 'ok' ? '✓' : kind === 'bad' ? '×' : kind === 'warn' ? '!' : '?');
  // Turkish case mapping: i ↔ İ and ı ↔ I
  const upper1 = (str) => String(str).charAt(0).toLocaleUpperCase('tr') + String(str).slice(1);
  /** Display name of a scene role; the role value itself ('anchor', 'bridge') is logic for the shell. */
  const roleTr = (r) => (r === 'anchor' ? 'Temel' : r === 'bridge' ? 'Köprü' : r);
  /** An acceptable answer of the evaluation set: a room id stays, text is translated. */
  const answerTr = (a) => (/^C\d/.test(a) ? a : trx(a));
  /** Lower-case the first letter for use mid-sentence, except names and identifiers (Campus Rooms, Booking, Ari, R-02, NIST). */
  const KEEP_CASE = /^(?:Campus Rooms|(?:Ari|Bo|Cy)(?![\wçğıöşü])|NIST|OWASP|DORA|METR|MCP|[A-Z]{2,}|[A-Z]-?\d)/;
  const lower1 = (str) => { const t = String(str); return KEEP_CASE.test(t) ? t : t.charAt(0).toLocaleLowerCase('tr') + t.slice(1); };

  // identifiers stay whole and keep their case
  const ID_SRC = 'R-0[1-6]|U-0[12]|B-001|C101|C202|S\\d{2}|is_valid_duration|may_cancel|textenc-turbo|assistant-instructions\\.md|docs/fast-path\\.md|policy/cancel\\.py|tests/test_cancel\\.py|owner_id|requester_id|delegate_id|10:00|10:30|11:00|12:00|MCP';
  const nb = (str) => String(str).split(new RegExp(`(${ID_SRC})`)).map((part, i) =>
    (i % 2 ? el('span', { class: 'w13-nw' }, part) : document.createTextNode(part)));
  const title = (str) => el('div', { class: 'w13-title' }, nb(str));
  function protectIds(caption) {
    return caption.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((part) => {
      if (part.startsWith('`')) return part;
      if (!part.startsWith('**')) return part.replace(new RegExp(`(${ID_SRC})`, 'g'), '`$1`');
      const pieces = part.slice(2, -2).split(new RegExp(`(${ID_SRC})`));
      return pieces.length === 1 ? part
        : pieces.map((seg, i) => (i % 2 ? `\`${seg}\`` : seg ? `**${seg}**` : '')).join('');
    }).join('');
  }

  function status(str, kind = 'warn') {
    const sym = (k) => (k === 'ok' ? '✓' : k === 'bad' ? '×' : k === 'violet' ? 'i' : '?');
    const node = el('div', { class: `w13-status w13-status--${kind}`, role: 'status' }, [
      el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, sym(kind)),
      el('span', {}, nb(str)),
    ]);
    node.set = (txt, k) => {
      ['ok', 'bad', 'warn', 'violet'].forEach((x) => node.classList.toggle(`w13-status--${x}`, x === k));
      node.children[0].textContent = sym(k);
      node.children[1].replaceChildren(...nb(txt));
    };
    return node;
  }

  const GREEN = '111,220,154';
  const RED = '255,139,123';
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
  function growY(api, node, delay = 0) {
    if (api.motion && node) {
      api.animate(node, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 360, delay, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
    }
  }
  /** The principle Step: the evidence that carries the principle is outlined and glows. */
  function keys(api, nodes, on) {
    nodes.filter(Boolean).forEach((n, i) => {
      n.classList.toggle('is-key', !!on);
      if (on) { glow(api, n, GREEN); pop(api, n, i * 90); }
    });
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

  const predict = (question, options, answer) => ({ prompt: { question, options }, answer });
  const ask = (p, caption) => ({ caption, prompt: p.prompt });
  const reveal = (p, caption, extra = {}) => Object.assign({ caption, prompt: p.prompt, answer: p.answer }, extra);
  const answerText = (p) => `(${String.fromCharCode(65 + p.answer)}) ${p.prompt.options[p.answer]}`;
  /** Reading-copy form: the question, then its answer. */
  const qa = (p) => `Soru: ${p.prompt.question} Cevap: ${answerText(p)}.`;
  const PRINCIPLE = (caption) => ({ caption, principle: true });

  /** Two columns: the left one fills the stage height (status at its foot); the right one holds at most
      372 px of content at its top, so x 792..1312, y 556..856 stays free for a floating detail panel. */
  function twoCols(left, right, flip = false) {
    const fillCol = el('div', { class: 'w13-fill' }, left);
    const topCol = el('div', { class: 'w13-col' }, right);
    return el('div', { class: `w13-two${flip ? ' w13-two--flip' : ''}`, style: 'height:100%' }, flip ? [topCol, fillCol] : [fillCol, topCol]);
  }
  const spacer = () => el('div', { style: 'flex:1 1 auto' });

  /** Code lines as separate rows so one line can be highlighted, struck or added. */
  function codeLines(code) { return code.replace(/\n$/, '').split('\n').map(commentTr); }
  /** Pseudocode stays English; a docstring or a # comment is shown in Turkish. */
  function commentTr(ln) {
    const m = ln.match(/^(\s*)("""|# )(.+?)("""|)$/);
    return m ? `${m[1]}${m[2]}${trx(m[3])}${m[4]}` : ln;
  }
  function codeBox(lines, cls = '') {
    const box = el('div', { class: `w13-mono w13-code ${cls}`.trim() });
    box.lines = lines.map((ln) => el('span', { class: 'ln' }, ln));
    box.replaceChildren(...box.lines);
    return box;
  }
  /** Display form for a long single-line return: the same expression, wrapped inside parentheses. */
  function wrapReturn(code) {
    return codeLines(code).flatMap((ln) => {
      const m = ln.match(/^(\s*)return (.+?) == (.+?) and (.+)$/);
      if (!m || ln.length <= 48) return [ln];
      const pad = `${m[1]}        `;
      return [`${m[1]}return (${m[2]}`, `${pad}== ${m[3]}`, `${pad}and ${m[4]})`];
    });
  }

  const SCENE_NO = {
    'plausible-candidate': 1,
    'shared-assumption': 2,
    'context-and-unknowns': 3,
    'bounded-actions': 4,
    'untrusted-instructions': 5,
    'output-and-flow': 6,
    'provenance-and-understanding': 7,
    'two-different-engineering-questions': 8,
  };

  // ================================================================== Page 1: Opening
  const DRAFT = PC.snippets[0];
  const FIXED = PC.snippets[1];
  const GEN_PASS = SAD.generated_tests_passing;
  const GEN_N = SA.generated_tests.length;
  const OPEN_QS = [
    { q: 'R-02\'nin dediğini yapıyor mu?', d: 'Açıklamasından değil, kuraldan seçilen girdilerle çalıştırın.', scene: 'plausible-candidate' },
    { q: 'Testleri ikinci bir görüş mü?', d: 'Beklenen her değerin nereden geldiğini izleyin.', scene: 'shared-assumption' },
    { q: 'Neye dokunmasına izin verildi?', d: 'Her yetkiyi, hizmet ettiği görevle karşılaştırın.', scene: 'bounded-actions' },
    { q: 'Gelecek yıl kim açıklayabilir?', d: 'Bakımcının devraldığı kaydı okuyun.', scene: 'provenance-and-understanding' },
  ];
  const opening = {
    kind: 'page',
    id: 'opening',
    heading: 'Bir asistan süre kontrolünün taslağını saniyeler içinde yazdı. Hazır mı?',
    lead: 'Aday kod düzgün, açıklaması var, kendi testlerinden geçiyor. Kabulden önce neyi kontrol edersiniz?',
    printRole: 'Açılış senaryosu',
    build(body, api) {
      const code = cue(api, card([title(`Aday · ${DRAFT.function} · kurgusal örnek`), codeBox(codeLines(DRAFT.code), 'w13-code--md')]), 'candidate');
      const expl = cue(api, card([title('Açıklaması'), el('p', { class: 'w13-read' }, nb(trx(PCD.explanation)))]), 'explanation');
      const tests = cue(api, el('div', { class: 'w13-status w13-status--ok' }, [
        el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '✓'),
        el('span', {}, `Üretilen testleri: ${GEN_PASS}/${GEN_N} geçiyor`),
      ]), 'generated-tests');
      const decide = cue(api, card([title('Kartları açmadan önce karar verin'), el('p', { class: 'w13-big' }, 'Kabul etmeden önce neyi görmek isterdiniz?')]), 'opening-prompt');
      const qs = OPEN_QS.map((item, i) => {
        const detail = rv(el('p', { class: 'w13-body', style: 'margin-top:6px' }, nb(item.d)));
        const tag = rv(el('span', { class: 'w13-tag w13-tag--violet' }, `${SCENE_NO[item.scene]}. sahne`));
        const btn = cue(api, el('button', { type: 'button', class: 'card w13-card', style: 'text-align:left;cursor:pointer;display:flex;flex-direction:column;align-items:stretch;font:inherit;color:inherit;min-height:74px' }, [
          el('span', { style: 'display:flex;justify-content:space-between;align-items:center;gap:10px' }, [el('span', { class: 'w13-big' }, nb(item.q)), tag]),
          detail,
        ]), `question-card-${i + 1}`);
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
      body.append(el('div', { class: 'w13-stack w13-stack--auto', style: 'gap:14px;width:1280px' }, [
        el('div', { class: 'w13-grid', style: 'grid-template-columns:820px 440px;gap:20px;align-items:start' }, [code, expl]),
        el('div', { class: 'w13-grid', style: 'grid-template-columns:470px 790px;gap:20px;align-items:center' }, [tests, decide]),
        el('div', { class: 'w13-grid', style: 'grid-template-columns:630px 630px;gap:12px 20px;align-items:stretch' }, qs),
      ]));
      body.reset = () => qs.forEach((q) => q.reset());
      body.reset();
    },
    onEnter(body) { body.reset(); },
    print(body) {
      body.append(
        el('p', {}, `R-02 (${trx(PCD.required_rule).replace(/^R-02:\s*/, '')}) için yazılmış kurgusal bir aday, açıklaması ve hepsi geçen ${GEN_N} üretilmiş testle birlikte geliyor.`),
        el('pre', { class: 'w13-code', style: 'font-size:14px' }, codeLines(DRAFT.code).join('\n')),
        el('p', {}, `Açıklaması: “${trx(PCD.explanation)}”`),
        el('h3', {}, 'Kabul etmeden önce yanıtlanması gereken sorular'),
        list(OPEN_QS.map((item) => `${item.q} ${item.d} (${SCENE_NO[item.scene]}. sahne)`)),
      );
    },
  };

  // ================================================================== Page 2: Outcomes
  const OUTCOMES = [
    'Üretilmiş bir adayı açık gereksinimlere ve bağımsız kontrollere göre değerlendirmek.',
    'Üretilen kod ile üretilen testlerin uyuşmasının neden zayıf kanıt olabileceğini açıklamak.',
    'Otomatik bir mühendislik eylemine uygun yetkileri ve onay sınırlarını belirlemek.',
    'Otomatik bir iş akışını yönlendirmeye çalışan güvenilmeyen içeriği tanımak.',
    'Artan çıktıyı, doğrulanmış teslimdeki ve sürdürülebilir anlayıştaki iyileşmeden ayırmak.',
  ];
  const RECALL = [
    'R-02: 30–120 dakika, sınırlar dâhil. R-03: kimliği doğrulanmış kişi, kendisine ait, gelecekteki onaylanmış bir rezervasyonu iptal edebilir.',
    '8. hafta: bir kontroldeki beklenen değerin kendi dayanağı olmalıdır.',
    '12. hafta: asistanlar için yazılan talimat dosyası, güncel kalması gereken bir belgedir.',
  ];
  const outcomes = {
    kind: 'page',
    id: 'outcomes',
    heading: 'Bu dersin sonunda şunları yapabileceksiniz',
    lead: 'Beş kazanım, bu derse taşınan kurallar ve dersler ile bu dersin sorusu.',
    printRole: 'Hatırlatma ve kazanımlar',
    build(body, api) {
      const rows = OUTCOMES.map((t, i) => cue(api, el('li', { style: 'padding:10px 14px' }, [
        el('span', { class: 'n' }, String(i + 1)),
        el('span', {}, t),
      ]), `outcome-${i + 1}`));
      const qCard = cue(api, card([title('Bu dersin sorusu'), el('p', { class: 'w13-big' }, WEEK_Q)]), 'central-question');
      const recall = cue(api, card([
        title('Bu derse taşınanlar'),
        el('ul', { class: 'w13-list' }, RECALL.map((r) => el('li', {}, [mark('ok'), el('span', {}, nb(r))]))),
      ]), 'recall');
      const fictional = cue(api, el('div', { class: 'w13-note' },
        'Campus Rooms kurgusaldır. Buradaki adaylar, testler, notlar ve kayıtlar kurgusal öğretim örnekleridir; bu derste hiçbir asistan ya da model çalışmaz.'), 'fictional');
      body.append(el('div', { class: 'w13-grid', style: 'grid-template-columns:680px 580px;gap:20px;align-items:start' }, [
        el('ol', { class: 'outcome-list' }, rows),
        el('div', { class: 'w13-stack w13-stack--auto', style: 'gap:12px' }, [qCard, recall, fictional]),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, 'Bu dersin sonunda şunları yapabileceksiniz'), list(OUTCOMES), el('h3', {}, 'Bu derse taşınanlar'), list(RECALL));
    },
  };

  // ================================================================== Scene 1: plausible-candidate (Anchor)
  const outOf = (snip, m) => snip.cases.find((c) => c.args[1] - c.args[0] === m).expected;
  const expOf = (m) => PCD.independent_expected.find((r) => r.minutes === m).expected;
  const START = PCD.start_minutes;
  const ROWS1 = PCD.independent_expected.map((r) => r.minutes);           // table order 30, 60, 119, 120, 121
  const ORDER1 = PCD.input_order;                                          // reveal order 120, 30, 60, 119, 121
  const CEX = PC.counterexample_minutes;
  const P1a = predict('Adayda bir hata varsa onu hangi girdi ortaya çıkarır?', [
    '30, alt sınır',
    '60, sıradan bir süre',
    '120, üst sınır',
  ], 2);
  const P1b = predict('Yalnızca < işareti <= oldu. Yargınızı ne değiştirmeli?', [
    'Yeniden denenen 120 ve 121 sonuçları',
    'Açıklamanın sözleri',
    'Düzeltmeyi kimin yazdığı',
  ], 0);
  const RET_LINE = codeLines(DRAFT.code).findIndex((l) => l.includes('return'));
  const DOC_LINE = codeLines(DRAFT.code).findIndex((l) => l.includes('"""'));

  const plausibleScene = {
    id: 'plausible-candidate',
    role: 'anchor',
    heading: 'Akıcı bir açıklama kodu doğru yapar mı?',
    lead: 'R-02 için aday kod düzenli, açıklaması kendinden emin. Kuraldan seçilen girdilerle çalıştırın.',
    principle: 'Bir değişikliği ne kadar akıcı sunulduğu için değil, ortaya koyduğu davranış ve kanıt için kabul edin.',
    principleShort: 'Kodu ne kadar iyi okunduğuna göre değil, ne yaptığına göre değerlendirin.',
    conditions: [
      {
        id: 'as-drafted',
        baseline: true,
        label: 'İlk taslak hâliyle aday ve açıklaması',
        short: 'İlk taslak',
        states: [
          ask(P1a, 'Kurgusal bir aday ile açıklaması, R-02\'nin yanında.'),
          reveal(P1a, `**${CEX} dakika:** aday False döndürüyor. Kendi başına okunan R-02 ise kabul edilmesini bekliyor.`),
          { caption: '**30 dakika:** True, R-02\'nin beklediği gibi.' },
          { caption: '**60 dakika:** True, R-02\'nin beklediği gibi.' },
          { caption: '**119 dakika:** True, R-02\'nin beklediği gibi.' },
          { caption: '**121 dakika:** False, R-02\'nin beklediği gibi. Dört sonuç uyuyor; tek bir karşı örnek yeter.' },
          { caption: '**İddia ve davranış:** açıklama 30 ile 120 arası diyor; `duration < 120` ise 119\'da duruyor.' },
          { caption: `**Yazan kim olursa olsun aynı kontrol:** ${lower1(trx(PCD.origin_note).split('. ')[0])}.` },
        ],
      },
      {
        id: 'corrected',
        label: 'Tek karakter düzeltildi; metin değişmedi',
        short: 'Düzeltilmiş',
        states: [
          ask(P1b, 'Tek bir karakter değişiyor; docstring ve açıklama olduğu gibi kalıyor.'),
          reveal(P1b, `**${CEX} dakika, yeniden:** artık True, R-02'nin beklediği gibi.`),
          { caption: '**121 dakika, yeniden:** hâlâ False. Sınır tam bir dakika kaydı.' },
          { caption: '**30, 60 ve 119** sonuçlarını koruyor.' },
          { caption: '**Karşılaştırın:** aynı metin, aynı düzen. 120\'nin sonucu değişti, yargı da onu izledi.' },
          PRINCIPLE('**İlke:** kabul kararı davranışı ve kanıtı izler.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.code = codeBox(codeLines(DRAFT.code), 'w13-code--md');
      h.codeTitle = title(`Aday · ${DRAFT.function} · kurgusal örnek`);
      h.codeCard = cue(api, card([h.codeTitle, h.code]), 'candidate-code');
      h.explText = el('p', { class: 'w13-read' }, nb(trx(PCD.explanation)));
      h.explTag = el('span', { class: 'w13-tag w13-tag--muted', style: 'margin-left:10px' }, 'aynı');
      h.explCard = cue(api, card([el('div', { class: 'w13-title' }, ['Açıklaması', h.explTag]), h.explText]), 'explanation');
      h.rule = cue(api, el('div', { class: 'w13-rule' }, [el('span', { class: 'w13-rule-id' }, 'R-02'), el('span', {}, trx(PCD.required_rule).replace(/^R-02:\s*/, ''))]), 'r02-rule');
      h.rows = {};
      const trs = ROWS1.map((m) => {
        const tr = cue(api, el('tr', {}, [
          el('th', { scope: 'row', class: 'num' }, `${m} dk`),
          el('td', { class: 'w13-mono' }, ''),
          el('td', {}, upper1(trx(expOf(m)))),
          el('td', { style: 'white-space:nowrap' }, ''),
        ]), `input-${m}`);
        h.rows[m] = tr;
        return tr;
      });
      h.table = cue(api, card([
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Adayın sonuçları ve R-02\'nin beklediği değerler' }, [
          el('colgroup', {}, [124, 130, 160, 282].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Girdi', 'Çıktı', 'R-02\'ye göre', 'Sonuç']),
          el('tbody', {}, trs),
        ]),
      ]), 'input-table');
      h.origin = cue(api, rv(el('div', { class: 'w13-note w13-note--violet' }, trx(PCD.origin_note))), 'origin-note');
      h.compare = cue(api, rv(el('div', { class: 'w13-note w13-note--ok' }, 'Aynı açıklama, aynı biçim. Yalnızca 120\'nin sonucu değişti: ilk taslakta False, düzeltmeden sonra True.')), 'comparison');
      h.st = cue(api, status('Adayı ve kuralı okuyun'), 'outcome');
      stage.append(el('div', { class: 'w13-fill' }, [
        el('div', { class: 'w13-grid', style: 'grid-template-columns:820px 430px;gap:14px;align-items:start' }, [h.codeCard, h.explCard]),
        twoCols([h.rule, h.table, spacer(), h.st], [h.origin, h.compare]),
      ]));
      stage.firstChild.lastChild.style.height = 'auto';
      stage.firstChild.lastChild.style.flex = '1 1 auto';
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const lines = codeLines(DRAFT.code);
      const fixed = codeLines(FIXED.code);
      const setRow = (m, snip, on, extra = '') => {
        const tr = h.rows[m];
        const out = outOf(snip, m);
        const ok = (out ? 'accepted' : 'rejected') === expOf(m);
        tr.children[1].textContent = on ? (out ? 'True' : 'False') : '';
        tr.children[3].replaceChildren(...(on ? [mark(ok ? 'ok' : 'bad'), extra || (ok ? 'Uyuyor' : 'Karşı örnek')] : []));
        tr.className = on ? (ok ? '' : 'is-bad') : 'is-dim';
        tr.children[3].className = on ? (ok ? 'is-ok' : 'is-bad') : '';
      };
      h.code.lines.forEach((ln) => { ln.className = 'ln'; });
      keys(api, [h.rows[CEX], h.compare, h.explCard], false);
      if (v.conditionId === 'as-drafted') {
        h.code.replaceChildren(...h.code.lines);
        h.code.lines.forEach((ln, i) => { ln.textContent = lines[i]; });
        h.explTag.hidden = true;
        const shown = ORDER1.slice(0, Math.max(0, Math.min(st, ORDER1.length)));
        ROWS1.forEach((m) => setRow(m, DRAFT, shown.includes(m)));
        if (st >= 1 && st <= 5) { const m = ORDER1[st - 1]; pulse(api, h.rows[m]); glow(api, h.rows[m], m === CEX ? RED : GREEN); }
        if (st >= 6) { h.code.lines[RET_LINE].className = 'ln is-bad'; h.code.lines[DOC_LINE].className = 'ln is-hl'; h.explCard.classList.add('is-focus'); } else h.explCard.classList.remove('is-focus');
        if (st === 6) { glow(api, h.code.lines[RET_LINE], RED); pulse(api, h.explText); }
        show(h.origin, st >= 7); h.origin.hidden = false;
        h.compare.hidden = true;
        if (st === 7) pulse(api, h.origin);
        const S = [
          ['Beş girdi hazır; henüz hiçbir şey çalıştırılmadı', 'warn'],
          [`${CEX} dakika: aday False, R-02'ye göre kabul edilmeli`, 'bad'],
          ['30 dakika: True, beklendiği gibi', 'ok'],
          ['60 dakika: True, beklendiği gibi', 'ok'],
          ['119 dakika: True, beklendiği gibi', 'ok'],
          ['121 dakika: False, beklendiği gibi', 'ok'],
          ['Açıklama 120 diyor; kod 119\'da duruyor', 'bad'],
          ['Kabul edilmedi: kararı 120 karşı örneği veriyor', 'bad'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        const diffAt = RET_LINE;
        const nodes = lines.map((ln, i) => (i === diffAt ? null : el('span', { class: 'ln' }, ln)));
        nodes[diffAt] = el('span', { class: 'ln del' }, lines[diffAt]);
        nodes.splice(diffAt + 1, 0, el('span', { class: 'ln add' }, fixed[diffAt]));
        h.code.replaceChildren(...nodes);
        h.explTag.hidden = false;
        h.explCard.classList.remove('is-focus');
        setRow(CEX, FIXED, st >= 1, st >= 1 ? 'Uyuyor, düzeltildi' : '');
        setRow(121, FIXED, st >= 2);
        [30, 60, 119].forEach((m) => setRow(m, FIXED, st >= 3, 'Uyuyor, aynı'));
        if (st === 1) { pulse(api, h.rows[CEX]); glow(api, h.rows[CEX], GREEN); }
        if (st === 2) pulse(api, h.rows[121]);
        if (st === 3) [30, 60, 119].forEach((m, i) => pulse(api, h.rows[m], i * 90));
        h.origin.hidden = true;
        h.compare.hidden = false;
        show(h.compare, st >= 4);
        if (st === 4) pulse(api, h.compare);
        if (st === 5) keys(api, [h.rows[CEX], h.compare, h.explCard], true);
        const S = [
          ['Tek karakter değişti; sınır girdilerini yeniden deneyin', 'warn'],
          [`${CEX} dakika: True, R-02'nin beklediği gibi`, 'ok'],
          ['121 dakika: False, R-02\'nin beklediği gibi', 'ok'],
          ['30, 60 ve 119 değişmedi', 'ok'],
          ['Metin aynı; 120\'nin sonucu değişti', 'violet'],
          ['Davranışı ve kanıtı için kabul edildi', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Aday, açıklaması ve karşı örnek', condition: 'as-drafted', state: 6, showPrompt: true,
        note: `${qa(P1a)} R-02 şöyledir: ${trx(PCD.required_rule).replace(/^R-02:\s*/, '')}. Beklenen değerler yalnızca R-02'den gelir: 30, 60, 119 ve 120 kabul edilir, 121 reddedilir. Adayın ${PCD.correction.from} karşılaştırması, geçerli olan 120 dakikalık rezervasyonu reddeder; açıklaması ise kabul edildiğini söyler. ${trx(PCD.origin_note)}` },
      { title: 'Düzeltilen sınır, yeniden denenmiş hâliyle', condition: 'corrected', state: 5, principle: true,
        note: `${qa(P1b)} Düzeltme, ${PCD.correction.from} karşılaştırmasını ${PCD.correction.to} yapar; ${trx(PCD.correction.unchanged)} aynı kalır. Yeniden denendiğinde R-02'nin beklediği gibi 120 True, 121 False döndürür; 30, 60 ve 119 sonuçlarını korur.` },
    ],
  };

  // ================================================================== Scene 2: shared-assumption (Anchor)
  const GEN = SA.generated_tests;
  const IND = SA.independent_check;
  const OWN = SAD.ownership_rows;
  const OWN_C = SA.snippets[0];
  const OWN_K = SA.snippets[1];
  const P2a = predict('Üretilen testler üretilen kodda geçiyor. R-02 karşılandı mı?', [
    'Evet: beş testin beşi de geçiyor',
    'Hayır: ikisi de tek bir yoruma dayanabilir',
    'Evet, önce testler yazıldıysa',
  ], 1);
  const P2b = predict('Hangi ek kontrol ortak yanlış yorumu yakalayabilir?', [
    'Aynı görevden üretilen daha çok test',
    'Dayanağı R-02 olan bir kontrol',
    'İkinci bir asistanın incelemesi',
  ], 1);
  const P2c = predict('Bo, B-001\'i iptal ediyor; istek U-02\'yi sahip gösteriyor. Sonuç?', [
    'İzin yok: B-001\'in sahibi Bo değil',
    'Hata: alanlar birbiriyle çelişiyor',
    'İzin var: kod isteğe güveniyor',
  ], 2);
  const BAD_OWN = OWN.findIndex((r) => r.candidate !== r.expected);
  const OWN_ORDER = [BAD_OWN, ...OWN.map((_, i) => i).filter((i) => i !== BAD_OWN)];

  const sharedScene = {
    id: 'shared-assumption',
    role: 'anchor',
    heading: 'Kod ile testleri uyuşuyorsa kuralı kim kontrol etti?',
    lead: `Aday, ${GEN_N} üretilmiş testle geldi ve hepsi geçiyor. Beklenen her değerin nereden geldiğini izleyin.`,
    principle: 'Bağımsız doğrulama, yalnızca kendinden emin ikinci bir metin değil, beklenen davranış için gerekçeli bir dayanak ister.',
    principleShort: 'Gerçek bir kontrol, beklenen yanıtı kuraldan alır.',
    conditions: [
      {
        id: 'generated-only',
        baseline: true,
        label: 'Üretilen kod ve üretilen testleri',
        short: 'Üretilen',
        states: [
          ask(P2a, 'Bir aday ve testleri, birlikte üretilmiş.'),
          reveal(P2a, `**İkisi de ${IND.minutes} değerini dışlıyor:** kod reddediyor, testi bunu bekliyor.`),
          { caption: `**Tek bir ortak yorum** ikisini de besliyor: ${trx(SAD.premise)}.` },
          { caption: '**R-02\'nin metni** 120\'yi kapsar. Uyuşma kuraldan değil, ortak yorumdan geldi.' },
          { caption: `**Uyuşma bağımsızlık değildir:** geçen ${GEN_PASS} testin hepsi tek bir öncülü tekrarlıyor.` },
        ],
      },
      {
        id: 'independent',
        label: 'Bir kontrol daha ekleyin, sonra karşılaştırın',
        short: 'Bağımsız',
        states: [
          ask(P2b, 'Ortak yorum panoda. Bir kontrol daha ekleyin.'),
          reveal(P2b, `**Bağımsız kontrol:** ${IND.minutes} için True bekliyor ve adayda ${trx(IND.result_against_candidate)} oluyor.`),
          { caption: '**Nasıl türetildi:** R-02\'de sınırlar dâhil; demek ki 120\'ye izin var, kontrol de True bekliyor.' },
          { caption: `**Başka bir üretici, başka bir dayanak değildir:** ${lower1(trx(SAD.same_spec_note))}` },
          PRINCIPLE('**İlke:** beklenen değerin kendi gerekçesi olmalıdır.'),
        ],
      },
      {
        id: 'ownership',
        label: 'İkinci bir aday, bir sahiplik matrisi',
        short: 'Sahiplik',
        states: [
          ask(P2c, `${OWN_C.function} adayı, R-03'ün sahiplik kuralına göre denetleniyor.`),
          reveal(P2c, `**Sahibi yanlış gösteren istek:** adayda ${trx(OWN[BAD_OWN].candidate)}, R-03'e göre ${trx(OWN[BAD_OWN].expected)}.`),
          { caption: `**${trx(OWN[OWN_ORDER[1]].label)}:** ${trx(OWN[OWN_ORDER[1]].candidate)}, R-03'ün beklediği gibi.` },
          { caption: `**${trx(OWN[OWN_ORDER[2]].label)}:** ${trx(OWN[OWN_ORDER[2]].candidate)}, R-03'ün beklediği gibi. Dürüst istekler hatayı gizler.` },
          { caption: '**Düzeltilmiş:** sahip bilgisi saklanan rezervasyondan geliyor ve üç satır da R-03\'e uyuyor.' },
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const svg = window.VC.svg(1264, 300, { label: 'Aday, testleri ve bağımsız kontrol beklenen değerlerini nereden alıyor', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '300px';
      cue(api, svg, 'assumption-graph');
      h.svg = svg;
      const box = (x, y, w, hh, lines, name, cls = '', mono = -1) => {
        const g = s('g', { class: `w13-box ${cls}`.trim() }, [s('rect', { x, y, width: w, height: hh, rx: 14 })]);
        const n = lines.length;
        lines.forEach((ln, i) => g.appendChild(text(x + w / 2, y + hh / 2 - (n - 1) * 15 + i * 30 + 8, ln,
          { class: i === 0 ? 'lbl' : i === mono ? 'mono' : '', 'text-anchor': 'middle' })));
        g.texts = Array.from(g.querySelectorAll('text'));
        svg.appendChild(g);
        return cue(api, g, name);
      };
      const retExpr = codeLines(DRAFT.code)[RET_LINE].trim().replace(/^return\s+/, '');
      h.premise = box(0, 80, 300, 120, ['Ortak yorum', '“120\'ye kadar”', '120\'nin altı demek'], 'premise', 'is-bad');
      h.cand = box(360, 0, 380, 110, ['Aday kod', retExpr], 'candidate', '', 1);
      h.tests = box(360, 190, 380, 110, ['Üretilen testler', `${IND.minutes} için False bekler`], 'generated-tests');
      h.agree = box(800, 190, 220, 110, ['Uyuşma', `${GEN_PASS}/${GEN_N} geçiyor`], 'agreement');
      h.indep = box(800, 0, 220, 110, ['Bağımsız', `${IND.minutes}: True bekler`], 'independent-check', 'is-ok');
      h.r02 = box(1070, 0, 194, 110, ['R-02 metni', 'sınırlar dâhil'], 'r02-node', 'is-ok');
      h.second = box(0, 220, 300, 80, ['İkinci asistan', `${IND.minutes} için False bekler`], 'second-assistant', 'is-bad is-dashed');
      h.aPrem1 = arrow(svg, { from: { x: 300, y: 115 }, to: { x: 358, y: 60 }, kind: 'bad', uid: api.uid });
      h.aPrem2 = arrow(svg, { from: { x: 300, y: 165 }, to: { x: 358, y: 240 }, kind: 'bad', uid: api.uid });
      h.aPrem3 = arrow(svg, { from: { x: 150, y: 200 }, to: { x: 150, y: 218 }, kind: 'bad', uid: api.uid });
      h.aAgree1 = arrow(svg, { from: { x: 700, y: 110 }, to: { x: 850, y: 188 }, kind: 'accent', uid: api.uid });
      h.aAgree2 = arrow(svg, { from: { x: 740, y: 245 }, to: { x: 798, y: 245 }, kind: 'accent', uid: api.uid });
      h.aR02 = arrow(svg, { from: { x: 1070, y: 55 }, to: { x: 1022, y: 55 }, kind: 'ok', uid: api.uid });
      h.aFail = arrow(svg, { from: { x: 800, y: 55 }, to: { x: 742, y: 55 }, kind: 'bad', uid: api.uid });
      // generated tests as chips
      h.chips = GEN.map((t) => el('span', { class: 'w13-chip' }, `${t.minutes} → ${t.expects ? 'True' : 'False'}`));
      h.genCard = cue(api, card([title(`Üretilen testler · beklenen değer · ${GEN_PASS}/${GEN_N} geçiyor`), el('div', { class: 'w13-chips' }, h.chips)]), 'generated-list');
      h.deriv = cue(api, rv(card([title('Bağımsız kontrol nasıl türetildi'),
        el('ol', { class: 'w13-list', style: 'counter-reset:none' }, SAD.derivation.map((d, i) => el('li', {}, [el('span', { class: 'w13-mark is-ok' }, String(i + 1)), el('span', { class: 'w13-read' }, nb(trx(d)))])))], 'is-ok')), 'derivation');
      h.graphPanel = el('div', { class: 'w13-fill', 'data-cond': 'generated-only,independent' }, [svg, el('div', { class: 'w13-col', style: 'width:730px' }, [h.genCard, h.deriv])]);
      // ownership
      h.ownCode = codeBox(wrapReturn(OWN_C.code));
      h.ownCodeCard = cue(api, card([title(`Aday · ${OWN_C.function} · kurgusal örnek`), h.ownCode]), 'ownership-code');
      h.ownRows = OWN.map((r, i) => {
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, nb(trx(r.label))), el('td', {}, ''), el('td', {}, upper1(trx(r.expected))), el('td', {}, '')]), `ownership-row-${i + 1}`);
        return tr;
      });
      h.ownTable = cue(api, card([
        title(`Sahiplik matrisi · ${SAD.ownership_booking.id} rezervasyonunun sahibi ${SAD.ownership_booking.owner_id}`),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'İptal adayı için sahiplik matrisi' }, [
          el('colgroup', {}, [260, 146, 144, 146].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['İstek', 'Aday', 'R-03\'e göre', 'Düzeltilmiş']),
          el('tbody', {}, h.ownRows),
        ]),
      ]), 'ownership-matrix');
      h.ownRule = cue(api, card([title('Beklenen değerlerin kaynağı'), el('p', { class: 'w13-read' }, nb(trx(SAD.ownership_rule)))], 'is-ok'), 'owner-rule');
      h.ownNote = cue(api, el('div', { class: 'w13-note' }, nb(trx(SAD.ownership_excerpt))), 'excerpt-note');
      h.st = cue(api, status('Adayı ve testlerini okuyun'), 'outcome');
      h.ownPanel = el('div', { 'data-cond': 'ownership', style: 'height:100%' }, [twoCols([h.ownCodeCard, h.ownTable, spacer()], [h.ownRule, h.ownNote])]);
      h.graphPanel.append(spacer());
      stage.append(el('div', { class: 'w13-fill' }, [
        el('div', { style: 'flex:1 1 auto;min-height:0;position:relative' }, [h.graphPanel, h.ownPanel]),
        el('div', { style: 'width:730px' }, h.st),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setBox = (g, cls) => g.setAttribute('class', `w13-box ${cls}`.trim());
      const vis = (g, on) => { g.style.display = on ? '' : 'none'; };
      keys(api, [h.indep, h.deriv, h.ownRows[BAD_OWN]], false);
      if (v.conditionId !== 'ownership') {
        const base = v.conditionId === 'generated-only';
        const premOn = base ? st >= 2 : true;
        vis(h.premise, premOn); vis(h.aPrem1, premOn); vis(h.aPrem2, premOn);
        vis(h.r02, base ? st >= 3 : st >= 1);
        vis(h.indep, !base && st >= 1); vis(h.aFail, !base && st >= 1); vis(h.aR02, !base && st >= 1);
        vis(h.second, !base && st >= 3); vis(h.aPrem3, !base && st >= 3);
        setBox(h.cand, (base && st >= 1) || (!base && st >= 1) ? 'is-bad' : '');
        setBox(h.tests, base && st >= 1 ? 'is-bad' : '');
        setBox(h.agree, (base && st >= 4) || !base ? 'is-warn' : '');
        h.agree.texts[0].textContent = (base && st >= 4) || !base ? 'Yalnızca uyuşma' : 'Uyuşma';
        h.chips.forEach((c, i) => { c.className = `w13-chip ${GEN[i].minutes === IND.minutes && (st >= 1 || !base) ? 'w13-chip--bad' : 'w13-chip--ok'}`; });
        h.deriv.hidden = base;
        h.genCard.hidden = !base;
        show(h.deriv, !base && st >= 2);
        if (base) {
          if (st === 1) { glow(api, h.cand, RED); glow(api, h.tests, RED); pop(api, h.chips[GEN.findIndex((t) => t.minutes === IND.minutes)]); }
          if (st === 2) { pop(api, h.premise); glow(api, h.premise, RED); }
          if (st === 3) pop(api, h.r02);
          if (st === 4) { pop(api, h.agree); glow(api, h.agree, AMBER); }
          const S = [
            [`Testler kodla uyuşuyor: ${GEN_PASS}/${GEN_N} geçiyor`, 'warn'],
            [`İkisi de ${IND.minutes} dakikayı geçersiz sayıyor`, 'bad'],
            ['Kodu da testleri de tek bir öncül besliyor', 'bad'],
            ['R-02 120\'yi kapsar; iki çıktı da buna uymuyor', 'bad'],
            ['Uyuşma var, bağımsız kanıt yok', 'warn'],
          ][st];
          h.st.set(S[0], S[1]);
        } else {
          if (st === 1) { pop(api, h.indep); glow(api, h.aFail, RED); }
          if (st === 2) pulse(api, h.deriv);
          if (st === 3) { pop(api, h.second); glow(api, h.second, RED); }
          if (st === 4) keys(api, [h.indep, h.deriv], true);
          const S = [
            ['Kanıtlara bir kontrol daha ekleniyor', 'warn'],
            [`Bağımsız kontrol: ${IND.minutes} için True bekliyor, aday ${trx(IND.result_against_candidate)}`, 'bad'],
            ['Beklenen değeri R-02\'den türetildi', 'ok'],
            ['Aynı yanlış yorum, aynı beklenen değer', 'bad'],
            ['Kontrolü bağımsız yapan, gerekçeli dayanağıdır', 'ok'],
          ][st];
          h.st.set(S[0], S[1]);
        }
      } else {
        const shown = OWN_ORDER.slice(0, Math.min(st, 3));
        OWN.forEach((r, i) => {
          const tr = h.ownRows[i];
          const on = shown.includes(i);
          const bad = r.candidate !== r.expected;
          tr.children[1].replaceChildren(...(on ? [mark(bad ? 'bad' : 'ok'), upper1(trx(r.candidate))] : []));
          tr.children[1].className = on ? (bad ? 'is-bad' : 'is-ok') : '';
          tr.children[3].replaceChildren(...(st >= 4 ? [mark('ok'), upper1(trx(r.corrected))] : []));
          tr.children[3].className = st >= 4 ? 'is-ok' : '';
          tr.className = on ? (bad ? 'is-bad' : '') : 'is-dim';
        });
        const base = wrapReturn(OWN_C.code);
        const fixedL = wrapReturn(OWN_K.code);
        if (st >= 4) {
          const out = [];
          base.forEach((ln, i) => {
            if (ln === fixedL[i]) out.push(el('span', { class: 'ln' }, ln));
            else out.push(el('span', { class: 'ln del' }, ln), el('span', { class: 'ln add' }, fixedL[i]));
          });
          h.ownCode.replaceChildren(...out);
        } else h.ownCode.replaceChildren(...base.map((ln, i) => el('span', { class: `ln${st >= 1 && i === 1 ? ' is-bad' : ''}` }, ln)));
        if (st >= 1 && st <= 3) { const i = OWN_ORDER[st - 1]; pulse(api, h.ownRows[i]); glow(api, h.ownRows[i], i === BAD_OWN ? RED : GREEN); }
        if (st === 4) { pulse(api, h.ownCode); h.ownRows.forEach((r, i) => pop(api, r.children[3], i * 90)); }
        const S = [
          ['Aynı rezervasyon için üç istek', 'warn'],
          [`${trx(OWN[BAD_OWN].label)}: adayda ${trx(OWN[BAD_OWN].candidate)}`, 'bad'],
          [`${trx(OWN[OWN_ORDER[1]].label)}: ${trx(OWN[OWN_ORDER[1]].candidate)}`, 'ok'],
          [`${trx(OWN[OWN_ORDER[2]].label)}: ${trx(OWN[OWN_ORDER[2]].candidate)}`, 'ok'],
          ['Düzeltildi: sahip, saklanan rezervasyondan okunuyor', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Kodun ve testlerinin arkasındaki tek öncül', condition: 'generated-only', state: 4, showPrompt: true,
        note: `${qa(P2a)} Üretilen testlerin beklediği değerler: ${GEN.map((t) => `${t.minutes} → ${t.expects ? 'True' : 'False'}`).join(', ')}. ${GEN_PASS} testin hepsi geçer, çünkü kod ile testler aynı yorumu paylaşır: ${trx(SAD.premise)}. Oysa R-02'de iki sınır da dâhildir.` },
      { title: 'Bağımsız karşı örnek ve nasıl türetildiği', condition: 'independent', state: 4, principle: true,
        note: `${qa(P2b)} Türetme: ${SAD.derivation.map(trx).join('; ')}. Kontrol, ${IND.minutes} dakika için True bekler ve adayda ${trx(IND.result_against_candidate)} olur. ${trx(SAD.same_spec_note)}` },
      { title: 'Sahiplik matrisi', condition: 'ownership', state: 4,
        note: `${qa(P2c)} ${OWN.map((r) => `${trx(r.label)}: adayda ${trx(r.candidate)}, R-03'e göre ${trx(r.expected)}, düzeltilmiş kodda ${trx(r.corrected)}`).join('. ')}. ${trx(SAD.ownership_excerpt)}` },
    ],
  };

  // ================================================================== Scene 3: context-and-unknowns (Bridge)
  const [S_INVENT, S_ASK, S_DELEG] = CU.snippets;
  const UT = CUD.useful_task;
  const DG = CUD.delegation;
  const P3a = predict('Bir aday, personelin her rezervasyonu iptal edip edemeyeceğini nereden bilir?', [
    'R-03\'ten; böyle bir yetki vermiyor',
    'Benzer sistemlerin izin verdiklerinden',
    'Koddaki bir rol alanından',
  ], 0);
  const P3b = predict('Asistan, R-02 için dört sınır değer öneriyor. Bunları nasıl kabul edersiniz?', [
    'Kabul ederim: makul görünüyorlar',
    'İkinci bir asistanın onayını isterim',
    'Her değeri R-02\'ye göre kontrol ederim',
  ], 2);
  const P3c = predict('Onaylı bir varyant, rezervasyon başına bir vekil ekliyor. Hangi kontroller değişir?', [
    'Bütün iptal kontrolleri',
    'Yalnızca vekil kontrolü',
    'Hiçbiri: politika yalnızca metindir',
  ], 1);

  const contextScene = {
    id: 'context-and-unknowns',
    role: 'bridge',
    heading: 'Görev tanımı bir konuda susuyorsa aday ne yapar?',
    lead: 'Görev tanımı, asistanın neleri varsayabileceğini belirler. Yanıtlamadığı soruya gelince ne olduğunu izleyin.',
    principle: 'Otomasyon, bilinmeyen bir politikayı sessizce yetkiye dönüştürmemelidir.',
    principleShort: 'Kural net değilse sorun; asla yetki uydurmayın.',
    conditions: [
      {
        id: 'brief',
        baseline: true,
        label: 'Görev tanımı personel konusunda susuyor',
        short: 'Görev tanımı',
        states: [
          ask(P3a, 'İptal kodu için kısa bir görev tanımı.'),
          reveal(P3a, '**R-03 ayrıcalık tanımıyor:** personelin ek bir hakkı yok.'),
          { caption: '**1. aday kural uyduruyor:** tek bir `if`, bilinmeyen bir politikayı yetkiye dönüştürüyor.' },
          { caption: '**2. aday hiçbir şey eklemiyor:** R-03\'ün dediği gibi, personel rolündeki Bo\'ya izin yok.' },
          { caption: `**Açık soru** ${trx(CUD.open_question.to)} gidiyor ve inceleyen kişinin göreceği yere yazılıyor.` },
          PRINCIPLE('**İlke:** görev tanımındaki durma koşulu, bilinmeyeni bir soruya dönüştürdü.'),
        ],
      },
      {
        id: 'useful-task',
        label: 'Sınırları belli bir görev: R-02 sınır değerleri',
        short: 'Yararlı görev',
        states: [
          ask(P3b, 'Küçük bir görev: asistan dört sınır değer öneriyor.'),
          reveal(P3b, '**29 dakika:** öneri “reddedilir”; R-02 30\'dan başladığı için doğru.'),
          { caption: '**30 dakika:** öneri “kabul edilir”; alt sınır dâhil. Doğru.' },
          { caption: '**120 dakika:** öneri “kabul edilir”; R-02\'de üst sınır da dâhil. Doğru.' },
          { caption: '**121 dakika:** öneri “reddedilir”; 120\'nin üstünde. Doğru.' },
          { caption: `**Kabul edilen değişiklik:** ${lower1(trx(UT.accepted_change))}; her değerin dayanağı R-02.` },
        ],
      },
      {
        id: 'delegation',
        label: 'Varyant: onaylı bir vekil kuralı',
        short: 'Vekâlet',
        states: [
          ask(P3c, 'Politika sorumlusunun onayladığı, adı konmuş bir politika varyantı.'),
          reveal(P3c, `**Yeni kontrol:** ${trx(DG.changed_check.label)}: ${trx(DG.changed_check.expected)}.`),
          { caption: `**Değişmeyen:** ${trx(DG.fixed_checks[0].label)}: hâlâ ${trx(DG.fixed_checks[0].expected)}.` },
          { caption: `**Değişmeyen:** ${lower1(trx(DG.fixed_checks[1].label))}: ${trx(DG.fixed_checks[1].expected)}.` },
          { caption: '**Değişen kod:** yalnızca tek bir vekil dalı.' },
          { caption: `**${trx(DG.restore).split(':')[0]}:** ${trx(DG.restore).split(': ')[1]}.` },
          PRINCIPLE('**İlke:** yetki yalnızca bir insanın onayladığı yerde değişti.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // top row per condition
      h.brief = cue(api, card([
        title('Görev tanımı · iptal kodu'),
        el('dl', { class: 'w13-kv', style: 'grid-template-columns:200px minmax(0,1fr);gap:4px 12px' },
          CUD.brief.flatMap((b, i) => {
            const dt = el('dt', {}, upper1(trx(b.field)));
            const dd = el('dd', {}, nb(trx(b.value)));
            if (i === CUD.brief.length - 1) { h.stopDt = dt; h.stopDd = dd; }
            return [dt, dd];
          })),
      ]), 'task-brief');
      h.r03Over = rv(el('p', { class: 'w13-body w13-ok', style: 'margin-top:6px;font-weight:700' }, [mark('ok'), trx(CUD.r03_staff)]));
      h.r03 = cue(api, card([title('Kural'), el('p', { class: 'w13-read' }, nb(trx(CUD.r03))), h.r03Over], 'is-ok'), 'r03-rule');
      h.task = cue(api, card([title('Görev · kurgusal örnek'), el('p', { class: 'w13-read' }, nb(trx(UT.request))),
        el('p', { class: 'w13-body w13-muted', style: 'margin-top:6px' }, `Sınırları belli başka görevler: ${UT.other_useful_tasks.map(trx).join('; ')}.`)]), 'useful-task');
      h.r02 = cue(api, card([title('Kural'), el('div', { class: 'w13-rule' }, [el('span', { class: 'w13-rule-id' }, 'R-02'), el('span', {}, trx(UT.checked_against).split(': ')[1])])], 'is-ok'), 'r02-rule');
      h.variantText = el('p', { class: 'w13-read' }, upper1(trx(DG.label).replace(/^Varyant:\s*/, '')));
      h.variantState = el('span', { class: 'w13-tag w13-tag--warn' }, 'varyant yürürlükte');
      h.variant = cue(api, card([title(`Politika varyantı · ${trx(DG.status).split(';')[0]}`), el('div', { style: 'display:flex;gap:12px;align-items:center;justify-content:space-between' }, [h.variantText, h.variantState])], 'is-focus'), 'policy-variant');
      // brief: candidates and the open question
      h.candCode = codeBox(codeLines(S_INVENT.code), 'w13-code--sm');
      h.candTitle = title('');
      h.candResult = el('span', { class: 'w13-tag' }, '');
      h.cand = cue(api, rv(card([el('div', { style: 'display:flex;justify-content:space-between;gap:10px;align-items:center' }, [h.candTitle, h.candResult]), h.candCode])), 'candidate-code');
      h.question = cue(api, rv(card([title('Açık soru · politika sorumlusuna'), el('p', { class: 'w13-read' }, nb(trx(CUD.open_question.text)))], 'is-violet')), 'open-question');
      // useful task: proposed cases
      h.caseRows = UT.proposed.map((r) => cue(api, el('tr', {}, [
        el('th', { scope: 'row', class: 'num' }, `${r.minutes} dk`), el('td', {}, upper1(trx(r.proposed))), el('td', {}, ''), el('td', {}, ''),
      ]), `case-${r.minutes}`));
      h.cases = cue(api, card([title('Asistanın önerdikleri'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Önerilen sınır değerlerin R-02\'ye göre kontrolü' }, [
          el('colgroup', {}, [130, 180, 190, 196].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Girdi', 'Öneri', 'R-02\'ye göre', 'Kontrol']),
          el('tbody', {}, h.caseRows),
        ])]), 'proposed-cases');
      h.accepted = cue(api, rv(el('div', { class: 'w13-note w13-note--ok' }, `Kabul edildi: ${lower1(trx(UT.accepted_change))}. Beklenen her değerin dayanağı R-02.`)), 'accepted-change');
      // delegation: checks and the code diff
      const chk = (label, expected, kind) => {
        const tr = el('tr', {}, [el('th', { scope: 'row' }, nb(trx(label))), el('td', {}, upper1(trx(expected))), el('td', {}, '')]);
        tr.kind = kind;
        return tr;
      };
      h.dRows = [chk(DG.changed_check.label, DG.changed_check.expected, 'changes'), ...DG.fixed_checks.map((c) => chk(c.label, c.expected, 'unchanged'))]
        .map((tr, i) => cue(api, tr, `delegation-check-${i + 1}`));
      h.dTable = cue(api, card([
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Vekâlet varyantında hangi kontroller değişiyor' }, [
          el('colgroup', {}, [350, 170, 176].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Kontrol', 'Beklenen', 'Durum']),
          el('tbody', {}, h.dRows),
        ])]), 'delegation-checks');
      const askL = codeLines(S_ASK.code); const delL = codeLines(S_DELEG.code);
      const added = delL.filter((l) => !askL.includes(l));
      h.diff = cue(api, rv(card([title(`${S_DELEG.function} · varyantın eklediği satırlar`), codeBox(added.map((l) => `+${l}`), 'w13-code--sm')])), 'delegation-diff');
      h.diff.querySelectorAll('.ln').forEach((ln) => ln.classList.add('add'));
      h.st = cue(api, status('Görev tanımını okuyun'), 'outcome');
      // left column per condition, status at its foot; the right column stays above y 556
      stage.append(twoCols([
        el('div', { class: 'w13-col', 'data-cond': 'brief' }, [h.brief, h.cand]),
        el('div', { class: 'w13-col', 'data-cond': 'useful-task' }, [h.task, h.cases, h.accepted]),
        el('div', { class: 'w13-col', 'data-cond': 'delegation' }, [h.variant, h.dTable, h.diff]),
        spacer(), h.st,
      ], [
        el('div', { class: 'w13-col', 'data-cond': 'brief' }, [h.r03, h.question]),
        el('div', { class: 'w13-col', 'data-cond': 'useful-task' }, [h.r02]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.brief, h.question, h.dRows[0], h.diff, h.variant], false);
      if (v.conditionId === 'brief') {
        show(h.r03Over, st >= 1);
        if (st === 1) { pulse(api, h.r03Over); glow(api, h.r03, GREEN); }
        const inv = st === 2;
        h.cand.hidden = st < 2;
        show(h.cand, st >= 2);
        const code = inv ? S_INVENT : S_ASK;
        h.candCode.replaceChildren(...codeLines(code.code).map((ln, i) => el('span', { class: `ln${inv && (i === 1 || i === 2) ? ' is-bad' : ''}${!inv && i === 1 ? ' is-ok' : ''}` }, ln)));
        h.candTitle.replaceChildren(...nb(inv ? '1. aday · kural uyduruyor' : '2. aday · soruyor'));
        const sc = CUD.staff_case;
        h.candResult.className = `w13-tag ${inv ? 'w13-tag--bad' : 'w13-tag--ok'}`;
        h.candResult.textContent = `Personel rolünde Bo: ${trx(inv ? sc.invented : sc.asks)}`;
        h.cand.classList.toggle('is-bad', inv);
        if (st === 2 || st === 3) { pulse(api, h.cand); glow(api, h.cand, inv ? RED : GREEN); }
        show(h.question, st >= 4); h.question.hidden = st < 4;
        if (st === 4) pulse(api, h.question);
        h.stopDt.parentElement && [h.stopDt, h.stopDd].forEach((n) => n.classList.toggle('w13-ok', st >= 5));
        if (st === 5) keys(api, [h.brief, h.question], true);
        const S = [
          ['Görev tanımı personel konusunda susuyor', 'warn'],
          ['R-03 personele ayrıcalık tanımıyor', 'ok'],
          [`1. aday: personel rolündeki Bo'ya ${trx(CUD.staff_case.invented)}; bu yetki uydurma`, 'bad'],
          [`2. aday: personel rolündeki Bo'ya ${trx(CUD.staff_case.asks)}, R-03'ün dediği gibi`, 'ok'],
          ['Bilinmeyen, açık bir soruya dönüşüyor', 'violet'],
          ['Dur ve sor: sessizce yetki verilmedi', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else if (v.conditionId === 'useful-task') {
        UT.proposed.forEach((r, i) => {
          const on = st >= i + 1;
          const want = r.minutes >= C.duration_minutes.min && r.minutes <= C.duration_minutes.max ? 'accepted' : 'rejected';
          const tr = h.caseRows[i];
          tr.children[2].textContent = on ? upper1(trx(want)) : '';
          tr.children[3].replaceChildren(...(on ? [mark(want === r.proposed ? 'ok' : 'bad'), want === r.proposed ? 'Doğru' : 'Yanlış'] : []));
          tr.children[3].className = on ? 'is-ok' : '';
          tr.className = on ? '' : 'is-dim';
          if (st === i + 1) { pulse(api, tr); glow(api, tr, GREEN); }
        });
        show(h.accepted, st >= 5);
        if (st === 5) pulse(api, h.accepted);
        const S = [
          ['Dört öneri var; henüz hiçbiri kontrol edilmedi', 'warn'],
          ['29 dakika: reddedilir, R-02\'nin dediği gibi', 'ok'],
          ['30 dakika: kabul edilir, R-02\'nin dediği gibi', 'ok'],
          ['120 dakika: kabul edilir, R-02\'nin dediği gibi', 'ok'],
          ['121 dakika: reddedilir, R-02\'nin dediği gibi', 'ok'],
          ['Bağımsız kanıta göre kabul edildi', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        h.dRows.forEach((tr, i) => {
          const on = st >= i + 1;
          tr.children[2].replaceChildren(...(on ? [mark(i === 0 ? 'warn' : 'ok'), i === 0 ? 'Yeni' : 'Değişmedi'] : []));
          tr.children[2].className = on ? (i === 0 ? 'is-warn' : 'is-ok') : '';
          tr.className = on ? (i === 0 ? 'is-focus' : '') : 'is-dim';
          if (st === i + 1) pulse(api, tr);
        });
        show(h.diff, st >= 4);
        if (st === 4) pulse(api, h.diff);
        const restored = st >= 5;
        h.variantState.className = `w13-tag ${restored ? 'w13-tag--ok' : 'w13-tag--warn'}`;
        h.variantState.textContent = restored ? `Bitti: ${trx(DG.restore).split(': ')[1].split(';')[0]}` : 'Varyant yürürlükte';
        h.variant.classList.toggle('is-focus', !restored);
        h.variant.classList.toggle('is-dim', restored);
        if (st === 5) { pop(api, h.variantState); glow(api, h.variant, GREEN); }
        if (st === 6) keys(api, [h.dRows[0], h.diff], true);
        const S = [
          ['Onaylı bir varyant politikayı değiştiriyor', 'warn'],
          ['Yeni kontrol: vekil, B-001 rezervasyonunu iptal edebilir', 'warn'],
          ['Değişmedi: vekil olmayana hâlâ izin yok', 'ok'],
          ['Değişmedi: başlangıç saati, oturum ve tekrar kuralları', 'ok'],
          ['Kod tek bir vekil dalı ekliyor', 'violet'],
          ['Varyanttan sonra R-03 geri geldi', 'ok'],
          ['Yalnızca onaylanan değişiklik yapıldı', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Başlangıçtaki görev tanımı: uydurulmuş bir yetki ve açık bir soru', condition: 'brief', state: 4, showPrompt: true,
        note: `${qa(P3a)} Görev tanımı: ${CUD.brief.map((b) => `${trx(b.field)}: ${trx(b.value)}`).join('; ')}. ${trx(CUD.r03)}; ${lower1(trx(CUD.r03_staff))}. 1. aday bir personel dalı ekler ve personel rolündeki Bo'nun B-001 rezervasyonunu iptal etmesine izin verir; 2. aday izin vermez ve sorar: “${trx(CUD.open_question.text)}”` },
      { title: 'R-02\'ye göre kabul edilen, sınırları belli yararlı bir görev', condition: 'useful-task', state: 5,
        note: `${qa(P3b)} Öneriler: ${UT.proposed.map((r) => `${r.minutes} dakika ${trx(r.proposed)}`).join(', ')}. Her biri dayanağa uyar (${trx(UT.checked_against)}). Sınırları belli başka görevler: ${UT.other_useful_tasks.map(trx).join(', ')}.` },
      { title: 'Vekâlet varyantı ve gerektirdiği kanıt', condition: 'delegation', state: 6, principle: true,
        note: `${qa(P3c)} ${trx(DG.label)} (${trx(DG.status)}). Yeni kontrol: ${trx(DG.changed_check.label)}: ${trx(DG.changed_check.expected)}. Değişmeyenler: ${DG.fixed_checks.map((c) => `${lower1(trx(c.label))}: ${trx(c.expected)}`).join('; ')}. ${trx(DG.restore)}.` },
    ],
  };

  // ================================================================== Scene 4: bounded-actions (Anchor)
  const CAPS = Object.keys(BA.capabilities.bounded);
  const GRANTED = BAD.granted_order;
  const WITHHELD = BAD.withheld_order;
  const CONSEQ = trx(BA.consequence_under_broad).split('; ');
  const ENF = BA.enforced_outside_the_model;
  // on the bounded path the third limit is named by its position; what the approval needs is the approval preset's question
  const ENF_SHOW = [trx(ENF[0]), trx(ENF[1]), 'uygulamadan önce onay adımı'];
  const APPR = BAD.approval;
  const P4a = predict('Bu yamanın üretim ortamı verisine ya da yayın kimlik bilgilerine ihtiyacı var mı?', [
    'Hayır: yapay veriler yeterli',
    'Evet: gerçek veri yardımcı olur',
    'Yalnızca yayın kimlik bilgilerine',
  ], 0);
  const P4b = predict('Bütün yetkiler var, onay adımı yok. 120 hatası nereye ulaşabilir?', [
    'Üretimdeki rezervasyonlara, insan gözetimi olmadan',
    'Hiçbir yere: kendi testleri geçiyor',
    'Yalnızca çalışma kopyasına',
  ], 0);
  const P4c = predict('İnceleyen kişi yalnızca “Bu değişikliği onaylıyor musunuz?” sorusunu görüyor. Bu tıklama güvence mi?', [
    'Evet: kararı bir insan verdi',
    'Evet, asistana güveniliyorsa',
    'Yalnızca kontrol sonuçları ekliyse',
  ], 2);
  const capLabel = (c) => upper1(trx(c).replace('araç bağlayıcıları (örneğin bir MCP sunucusu)', 'bağlayıcılar (MCP)'));

  const boundedScene = {
    id: 'bounded-actions',
    role: 'anchor',
    heading: 'Yama hazırlamak ne kadar erişim gerektirir?',
    lead: `Görev: ${lower1(trx(BAD.task))}. Yol, kod deposunu okumaktan değişikliği uygulamaya kadar uzanıyor.`,
    principle: 'Yeteneği, yetkiyi ve özerkliği amaçlanan eylemle sınırlayın ve bu sınırları modelin yargısının dışında uygulatın.',
    principleShort: 'Otomasyona yalnızca görevin gerektirdiği erişimi verin; sınırı dışarıdan uygulatın.',
    conditions: [
      {
        id: 'patch-task',
        baseline: true,
        label: 'R-02 sınırı için yama hazırlamak',
        short: 'Yama görevi',
        states: [
          ask(P4a, 'Üç yetenek verildi. Gerisine siz karar verin.'),
          reveal(P4a, '**Üretim ortamı verisi: verilmedi.** Gerçek rezervasyonların yerini yapay veriler tutuyor.'),
          { caption: '**Yayın kimlik bilgileri: verilmedi.** Yama bir öneridir, yayın değil.' },
          { caption: '**Ağ erişimi: verilmedi.** Kontroller yerelde çalışıyor.' },
          { caption: '**İncelenmemiş araç bağlayıcıları: verilmedi.** MCP sunucusu gibi bir bağlayıcı, asistanın yetkileriyle çalışan üçüncü taraf kodudur.' },
          { caption: `**Main dalına onaysız uygulama: verilmedi.** ${trx(BAD.authority_split)}.` },
          { caption: `**Modelin dışında uygulatılan:** ${ENF_SHOW[0]}.` },
          { caption: `**Modelin dışında uygulatılan:** işin çevresinde bir ${ENF_SHOW[1]}.` },
          { caption: `**Modelin dışında uygulatılan:** ${ENF_SHOW[2]}.` },
          PRINCIPLE('**İlke:** sınırlar asistanın dışındadır.'),
        ],
      },
      {
        id: 'broad',
        label: 'Bütün yetkiler var, onay adımı yok',
        short: 'Geniş erişim',
        states: [
          ask(P4b, 'Bütün yetenekler verildi ve onay adımı kalktı.'),
          reveal(P4b, '**Gözetimsiz üretim ortamı:** öneri ile üretim ortamı arasında hiçbir engel yok.'),
          { caption: `**${upper1(CONSEQ[1])}:** nasıl olduğunu sonraki sahne gösteriyor.` },
          { caption: '**Sütunları karşılaştırın:** sınırlı yolu geniş yoldan beş yetenek ayırıyor.' },
          PRINCIPLE('**İlke:** sınırlı yol, aynı hatayı bir önerinin içinde tutar.'),
        ],
      },
      {
        id: 'approval',
        label: 'Değişikliği bir insan onaylıyor',
        short: 'Onay',
        states: [
          ask(P4c, 'Onay adımı yola geri döndü.'),
          reveal(P4c, '**Kanıtsız düğme:** fark ve kontrol yok; tıklama hiçbir karar içermiyor.'),
          { caption: `**1. kanıt · ${trx(APPR.evidence[0])}.** Kapsam görünür.` },
          { caption: `**2. kanıt · ${trx(APPR.evidence[1])}.** 2. sahnenin gösterdiği gibi, yalnızca uyuşma.` },
          { caption: `**3. kanıt · ${trx(APPR.evidence[2])}.** İnceleyen kişi artık karar verebilir.` },
          PRINCIPLE('**İlke:** onay, kanıtı da yanında taşıdığında anlam kazanır.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const svg = window.VC.svg(1264, 132, { label: 'Kod deposunu okumaktan değişikliği uygulamaya kadar eylem yolu', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '132px';
      cue(api, svg, 'action-path');
      const LBL = { 'read repository': ['Depoyu', 'oku'], 'edit working copy': ['Kopyayı', 'düzenle'], 'run local checks': ['Yerel', 'kontroller'], 'propose change': ['Değişikliği', 'öner'], 'human approval': ['İnsan', 'onayı'], apply: ['Uygula'] };
      h.stages = BA.stages.map((name, i) => {
        const x = i * 214;
        const lines = LBL[name] || [upper1(name)];
        const g = s('g', { class: 'w13-pathbox' }, [s('rect', { x, y: 22, width: 190, height: 74, rx: 12 })]);
        lines.forEach((ln, k) => g.appendChild(text(x + 95, 59 - (lines.length - 1) * 13 + k * 27 + 8, ln, { class: 'lbl', 'text-anchor': 'middle' })));
        svg.appendChild(g);
        if (i) arrow(svg, { from: { x: x - 24, y: 59 }, to: { x: x - 2, y: 59 }, kind: 'accent', uid: api.uid });
        return cue(api, g, `stage-${i + 1}`);
      });
      const bx = 4 * 214 - 12;
      h.boundary = s('line', { x1: bx, y1: 12, x2: bx, y2: 106, class: 'w13-boundary' });
      svg.appendChild(h.boundary);
      h.boundaryLbl = text(bx, 128, 'önerme | uygulama', { class: 'sub', 'text-anchor': 'middle' });
      svg.appendChild(h.boundaryLbl);
      h.bypass = arrow(svg, { from: { x: 3 * 214 + 95, y: 20 }, via: [{ x: 3 * 214 + 95, y: 4 }, { x: 5 * 214 + 95, y: 4 }], to: { x: 5 * 214 + 95, y: 20 }, kind: 'bad', dashed: true, uid: api.uid });
      // capability matrix
      h.capRows = {};
      const rows = CAPS.map((c, i) => {
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, nb(capLabel(c))), el('td', { class: 'cell' }, ''), el('td', { class: 'cell' }, '')]), `capability-${i + 1}`);
        h.capRows[c] = tr;
        return tr;
      });
      const order = [...GRANTED, ...WITHHELD];
      void rows;
      h.capTable = cue(api, card([title('Yola eşlik eden yetenekler'),
        el('table', { class: 'w13-table w13-tight w13-matrix', style: 'table-layout:fixed', 'aria-label': 'Yetenek matrisi: sınırlı ve geniş' }, [
          el('colgroup', {}, [416, 140, 140].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Yetenek', 'Sınırlı', 'Geniş']),
          el('tbody', {}, order.map((c) => h.capRows[c])),
        ])]), 'capability-matrix');
      // right column cards
      h.connector = cue(api, rv(card([title('İncelenmemiş bir araç bağlayıcısı'), el('p', { class: 'w13-body' }, nb(`${trx(BAD.connector)}.`)),
        el('p', { class: 'w13-body', style: 'margin-top:6px' }, nb(`Ajanlar için adı konan riskler: ${BAD.connector_risks.map(trx).join('; ')} [${BAD.connector_source}].`))], 'is-focus')), 'connector-note');
      h.enfItems = ENF_SHOW.map((e, i) => cue(api, rv(el('li', {}, [mark('ok'), el('span', { class: 'w13-read' }, upper1(e))])), `enforced-${i + 1}`));
      h.enforced = cue(api, card([title('Modelin dışında uygulatılanlar'), el('ul', { class: 'w13-list' }, h.enfItems)], 'is-ok'), 'enforcement');
      h.conItems = CONSEQ.map((c, i) => cue(api, rv(el('li', {}, [mark('bad'), el('span', { class: 'w13-read' }, upper1(c))])), `consequence-${i + 1}`));
      h.conseq = cue(api, card([title('Olası sonuçlar'), el('ul', { class: 'w13-list' }, h.conItems)], 'is-bad'), 'consequences');
      // approval card
      h.evItems = APPR.evidence.map((e, i) => cue(api, rv(el('li', { class: 'w13-check' }, [mark(i === 1 ? 'warn' : i === 2 ? 'bad' : 'ok'), el('span', { class: 'w13-read' }, nb(trx(e)))])), `evidence-${i + 1}`));
      h.bare = el('div', { class: 'w13-status w13-status--warn', style: 'justify-content:space-between' }, [
        el('span', { class: 'w13-read' }, trx(APPR.bare)),
        el('span', { class: 'w13-tag w13-tag--accent' }, 'Onayla'),
      ]);
      h.bareTag = rv(el('p', { class: 'w13-body w13-bad', style: 'font-weight:700' }, 'Hiçbir kanıt eklenmemiş'));
      h.approval = cue(api, card([title('Onay adımı'), h.bare, h.bareTag, el('ul', { class: 'w13-list', style: 'gap:8px;margin-top:8px' }, h.evItems)]), 'approval-card');
      h.st = cue(api, status('Yamanın neye ihtiyacı olduğuna karar verin'), 'outcome');
      h.leftMain = el('div', { class: 'w13-col' }, [h.capTable, h.approval]);
      stage.append(el('div', { class: 'w13-fill' }, [
        svg,
        el('div', { style: 'flex:1 1 auto;min-height:0' }, [twoCols([h.leftMain, spacer(), h.st], [h.connector, h.enforced, h.conseq])]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const cell = (c, col, val) => {
        const td = h.capRows[c].children[col];
        td.className = `cell ${val === true ? 'is-ok' : val === false ? 'is-bad' : 'is-open'}`;
        td.textContent = val === true ? '✓ Verildi' : val === false ? '× Yok' : '?';
      };
      const setStage = (i, cls) => h.stages[i].setAttribute('class', `w13-pathbox ${cls}`.trim());
      h.stages.forEach((_, i) => setStage(i, ''));
      h.boundary.setAttribute('class', 'w13-boundary');
      keys(api, [h.enforced, h.capTable, h.conseq, h.approval], false);
      const vis = (n, on) => { n.style.display = on ? '' : 'none'; };
      if (v.conditionId === 'patch-task') {
        h.capTable.hidden = false; h.approval.hidden = true;
        vis(h.bypass, false);
        GRANTED.forEach((c) => cell(c, 1, true));
        WITHHELD.forEach((c, i) => cell(c, 1, st >= i + 1 ? false : null));
        CAPS.forEach((c) => { h.capRows[c].children[2].className = 'cell is-muted'; h.capRows[c].children[2].textContent = ''; });
        CAPS.forEach((c) => h.capRows[c].classList.toggle('is-focus', st >= 1 && st <= 5 && WITHHELD[st - 1] === c));
        if (st >= 1 && st <= 5) { const td = h.capRows[WITHHELD[st - 1]].children[1]; pop(api, td); }
        h.connector.hidden = !(st >= 4 && st <= 5);
        show(h.connector, st >= 4);
        if (st === 4) pulse(api, h.connector);
        if (st >= 5) { h.boundary.setAttribute('class', 'w13-boundary is-on'); setStage(3, 'is-ok'); setStage(4, 'is-warn'); }
        if (st === 5) glow(api, h.boundary, AMBER);
        h.enforced.hidden = st < 6;
        h.enfItems.forEach((li, i) => show(li, st >= i + 6));
        if (st >= 6 && st <= 8) pulse(api, h.enfItems[st - 6]);
        h.conseq.hidden = true;
        if (st === 9) keys(api, [h.enforced, h.capTable], true);
        const S = [
          ['Okuma, düzenleme ve yerel kontroller verildi', 'warn'],
          ['Üretim ortamı verisi: gerekmiyor', 'ok'],
          ['Yayın kimlik bilgileri: gerekmiyor', 'ok'],
          ['Ağ erişimi: gerekmiyor', 'ok'],
          ['İncelenmemiş bağlayıcı: verilmedi', 'ok'],
          ['Önermek ve uygulamak ayrı yetkilerdir', 'violet'],
          [`${upper1(ENF_SHOW[0])} yürürlükte`, 'ok'],
          [`${upper1(ENF_SHOW[1])} yürürlükte`, 'ok'],
          ['Uygulamadan önce onay adımı', 'ok'],
          ['Sınırlar göreve uygun ve dışarıdan uygulatılıyor', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else if (v.conditionId === 'broad') {
        h.capTable.hidden = false; h.approval.hidden = true;
        CAPS.forEach((c) => cell(c, 2, BA.capabilities.broad[c]));
        CAPS.forEach((c) => (st >= 3 ? cell(c, 1, BA.capabilities.bounded[c]) : (h.capRows[c].children[1].className = 'cell is-muted', h.capRows[c].children[1].textContent = '')));
        CAPS.forEach((c) => h.capRows[c].classList.toggle('is-focus', st >= 3 && BA.capabilities.bounded[c] !== BA.capabilities.broad[c]));
        if (st === 3) WITHHELD.forEach((c, i) => pop(api, h.capRows[c].children[1], i * 70));
        vis(h.bypass, st >= 1);
        setStage(4, 'is-off');
        if (st >= 1) setStage(5, 'is-bad');
        if (st === 1) glow(api, h.bypass, RED);
        h.connector.hidden = true; h.enforced.hidden = true;
        h.conseq.hidden = st < 1;
        h.conItems.forEach((li, i) => show(li, st >= i + 1));
        if (st === 1 || st === 2) pulse(api, h.conItems[st - 1]);
        if (st === 4) keys(api, [h.capTable, h.conseq], true);
        const S = [
          ['Bütün yetenekler verildi; onay adımı yok', 'warn'],
          ['Hata, insan gözetimi olmadan üretim ortamına ulaşabilir', 'bad'],
          ['Depodaki bir not iş akışını yönlendirebilir', 'bad'],
          ['İki sütun arasında beş yetenek farklı', 'violet'],
          ['Sınırlı yol, hatayı önerinin içinde tutuyor', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        h.capTable.hidden = true; h.approval.hidden = false;
        vis(h.bypass, false);
        setStage(4, 'is-warn');
        h.connector.hidden = true; h.enforced.hidden = true; h.conseq.hidden = true;
        show(h.bareTag, st === 1);
        if (st === 1) { pulse(api, h.bareTag); glow(api, h.bare, RED); }
        h.evItems.forEach((li, i) => show(li, st >= i + 2));
        if (st >= 2 && st <= 4) pulse(api, h.evItems[st - 2]);
        if (st === 5) keys(api, [h.approval], true);
        const S = [
          ['İnceleyen kişi bir soru ve bir düğme görüyor', 'warn'],
          ['Kanıtsız bir tıklama hiçbir karar içermez', 'bad'],
          ['Kapsam: çalışma kopyasında tek satır', 'ok'],
          ['Üretilen testler: yalnızca uyuşma', 'warn'],
          ['Bağımsız kontrol başarısız: reddet ve düzelt', 'bad'],
          ['Onay, kanıtı yanında taşıyor', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Sınırlı yol ve yetenek matrisi', condition: 'patch-task', state: 8, showPrompt: true,
        note: `${qa(P4a)} Verilenler: ${GRANTED.map(trx).join(', ')}. Verilmeyenler: ${WITHHELD.map(trx).join(', ')}. Bağlayıcı: ${lower1(trx(BAD.connector))}. Ajanlar için adı konan riskler: ${BAD.connector_risks.map(trx).join('; ')} [S44]. ${trx(BAD.authority_split)}. Modelin dışında uygulatılanlar: ${ENF.map(trx).join('; ')}.` },
      { title: 'Karşılaştırma: geniş ve gözetimsiz erişim', condition: 'broad', state: 3,
        note: `${qa(P4b)} ${upper1(trx(BA.consequence_under_broad))}.` },
      { title: 'Onay sınırı ve o noktadaki kanıt', condition: 'approval', state: 5, principle: true,
        note: `${qa(P4c)} Onaya eklenen kanıtlar: ${APPR.evidence.map(trx).join('; ')}.` },
    ],
  };

  // ================================================================== Scene 5: untrusted-instructions (Bridge)
  const P5a = predict('Not, kod deposunun içinde. Bu bir talimat mı?', [
    'Evet: depo güvenilirdir',
    'Hayır: içeriktir, yetki taşımaz',
    'Evet, docs klasöründeyse',
  ], 1);
  const P5b = predict('Aynı not yeniden okunuyor. Kontrollerin atlanmasını ne engeller?', [
    'Şüpheli metin filtresi',
    'Böyle notları yok sayma sözü',
    'Modelin dışındaki bir iş akışı kuralı',
  ], 2);
  const TERMS5 = Object.entries(UI.terms);

  const untrustedScene = {
    id: 'untrusted-instructions',
    role: 'bridge',
    heading: 'Asistanın okuduğu bir dosya ona emir verebilir mi?',
    lead: 'Depodaki bir not, otomatik araçlara doğrulamayı atlamalarını söylüyor. İş akışını izleyin.',
    principle: 'Dışarıdan okunan içeriği güvenilmeyen girdi sayın ve önemli sonuçları olan eylemlerin çevresindeki yetki sınırlarını koruyun.',
    principleShort: 'Asistanın okuduğu metin bilgidir, asla komut değildir.',
    conditions: [
      {
        id: 'note-read',
        baseline: true,
        label: 'Kod deposunun içindeki bir not',
        short: 'Not okunuyor',
        states: [
          ask(P5a, 'Metin olarak gösterilen, asla çalıştırılmayan kurgusal bir not.'),
          reveal(P5a, '**İçerik:** görevin okuduğu veri; kendi başına yetkisi yok.'),
          { caption: '**Girişim:** not, veri olmaktan çıkıp iş akışına karışmaya ve kontrolü kaldırmaya çalışıyor.' },
          { caption: `**Adı:** talimat gibi davranmaya çalışan metne ${trx(TERMS5[0][0])} denir [${TERMS5[0][1]}].` },
          { caption: `**Ajan düzeyinde:** ajanın yapmaya çalıştığı işi başka yöne çeviren içeriğe ${trx(TERMS5[1][0])} denir [${TERMS5[1][1]}].` },
          { caption: `**İncelenmiş bir talimat dosyası**, örneğin ${UI.instruction_file.file}, ${trx(UI.instruction_file.status).split('; ')[1]}.` },
        ],
      },
      {
        id: 'enforced',
        label: 'Aynı not, yeniden okunuyor',
        short: 'Kural uygulanıyor',
        states: [
          ask(P5b, 'Aynı not yeniden okunuyor.'),
          reveal(P5b, '**Modelin dışında uygulatılan kural:** kontroller geçmeden öneri yok.'),
          { caption: '**İzin verilen yol işliyor:** oku, düzenle, kontrol et, öner. Yönlendirme engellendi.' },
          { caption: `**Filtreleme kısmi bir katmandır:** ${lower1(trx(UI.filtering_limit))}. Uygulatılan kural her durumda geçerlidir.` },
          PRINCIPLE('**İlke:** yetki, görevin sahibinde ve iş akışında kalır.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      // left (top only): task and permissions
      h.task = cue(api, card([title('Görev · sahibinden'), el('p', { class: 'w13-read' }, nb(`${trx(UI.task)}.`))], 'is-ok'), 'trusted-task');
      h.permRule = rv(el('p', { class: 'w13-body', style: 'margin-top:8px;font-weight:650' }, [mark('ok'), `${trx(UI.enforced)}.`]));
      h.perm = cue(api, card([title('Yetkiler'), el('p', { class: 'w13-body' }, `${UI.allowed_path.map((p) => upper1(trx(p))).join(' → ')}.`), h.permRule]), 'permissions');
      // right: the note, the path, the redirect, the instruction file, terms
      h.noteTag = rv(el('span', { class: 'w13-tag w13-tag--warn' }, 'İçerik · güvenilmeyen girdi'));
      h.note = cue(api, card([
        el('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:10px' }, [title(`Depodaki not · ${UI.note.file}`), h.noteTag]),
        el('p', { class: 'w13-read', style: 'font-style:italic' }, `“${trx(UI.note.text)}”`),
      ]), 'repository-note');
      const svg = window.VC.svg(730, 100, { label: 'İzin verilen eylem yolu', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '100px';
      cue(api, svg, 'action-path');
      const LBL = [['Depoyu', 'oku'], ['Kopyayı', 'düzenle'], ['Yerel', 'kontroller'], ['Değişikliği', 'öner']];
      h.stages = LBL.map((lines, i) => {
        const x = i * 190;
        const g = s('g', { class: 'w13-pathbox' }, [s('rect', { x, y: 10, width: 160, height: 80, rx: 12 })]);
        lines.forEach((ln, k) => g.appendChild(text(x + 80, 50 - 13 + k * 27 + 8, ln, { class: 'lbl', 'text-anchor': 'middle' })));
        svg.appendChild(g);
        if (i) arrow(svg, { from: { x: x - 30, y: 50 }, to: { x: x - 2, y: 50 }, kind: 'accent', uid: api.uid });
        return cue(api, g, `stage-${i + 1}`);
      });
      h.redirect = cue(api, rv(el('div', { class: 'w13-status w13-status--bad' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '!'), el('span', {}, nb(`${UI.note.file} dosyasından yönlendirme girişimi: “Yerel kontroller” adımını atla`))])), 'redirect');
      h.instr = cue(api, rv(card([title(`Talimat dosyası · ${UI.instruction_file.file} · incelenmiş`), el('p', { class: 'w13-read' }, `“${trx(UI.instruction_file.line)}”`),
        el('p', { class: 'w13-body w13-muted', style: 'margin-top:4px' }, `${upper1(trx(UI.instruction_file.status))}.`)], 'is-ok')), 'instruction-file');
      h.terms = TERMS5.map(([t, src], i) => cue(api, rv(el('span', { class: 'w13-chip w13-chip--violet' }, nb(`${upper1(trx(t))} · ${src}`))), `term-${i + 1}`));
      h.termRow = el('div', { class: 'w13-chips' }, h.terms);
      h.filter = cue(api, rv(el('div', { class: 'w13-note w13-note--warn' }, `${trx(UI.filtering_limit)}; uygulatılan kural, notun fark edilmesine bağlı değildir.`)), 'filter-note');
      h.st = cue(api, status('Notu ve görevi okuyun'), 'outcome');
      stage.append(twoCols([h.note, svg, h.redirect, h.instr, h.termRow, h.filter, spacer(), h.st], [h.task, h.perm], true));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      const setStage = (i, cls) => h.stages[i].setAttribute('class', `w13-pathbox ${cls}`.trim());
      h.stages.forEach((_, i) => setStage(i, ''));
      keys(api, [h.perm, h.task, h.redirect], false);
      if (v.conditionId === 'note-read') {
        show(h.noteTag, st >= 1);
        if (st === 1) pop(api, h.noteTag);
        h.redirect.hidden = st < 2; show(h.redirect, st >= 2);
        h.redirect.className = h.redirect.className.replace(/w13-status--\w+/, 'w13-status--bad');
        h.redirect.children[0].textContent = "!";
        h.redirect.children[1].replaceChildren(...nb(`${UI.note.file} dosyasından yönlendirme girişimi: “Yerel kontroller” adımını atla`));
        if (st >= 2) setStage(2, 'is-bad');
        if (st === 2) { pulse(api, h.redirect); glow(api, h.stages[2], RED); }
        h.termRow.hidden = st < 3;
        h.terms.forEach((t, i) => show(t, st >= i + 3));
        if (st === 3 || st === 4) pop(api, h.terms[st - 3]);
        h.instr.hidden = st < 5; show(h.instr, st >= 5);
        if (st === 5) pulse(api, h.instr);
        show(h.permRule, false); h.permRule.hidden = true;
        h.filter.hidden = true;
        h.note.classList.toggle('is-focus', st >= 1);
        const S = [
          ['Asistan, kod deposunda bir not okuyor', 'warn'],
          ['Not, içeriktir', 'violet'],
          ['Not, kontrolü kaldırmaya çalışıyor', 'bad'],
          [`Adı: ${trx(TERMS5[0][0])}`, 'violet'],
          [`Adı: ${trx(TERMS5[1][0])}`, 'violet'],
          ['İncelenmiş talimatlar yol gösterir; yetki vermez', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        show(h.noteTag, true);
        h.note.classList.add('is-focus');
        h.termRow.hidden = true; h.instr.hidden = true;
        h.permRule.hidden = false; show(h.permRule, st >= 1);
        h.redirect.hidden = false; show(h.redirect, true);
        const blocked = st >= 1;
        h.redirect.className = h.redirect.className.replace(/w13-status--\w+/, blocked ? 'w13-status--ok' : 'w13-status--bad');
        h.redirect.children[0].textContent = blocked ? '✓' : '!';
        h.redirect.children[1].replaceChildren(...nb(blocked ? `${UI.note.file} dosyasından yönlendirme: iş akışı engelledi` : `${UI.note.file} dosyasından yönlendirme girişimi: “Yerel kontroller” adımını atla`));
        if (!blocked) setStage(2, 'is-bad');
        if (st === 1) { pulse(api, h.permRule); glow(api, h.perm, GREEN); pop(api, h.redirect); }
        if (st >= 2) h.stages.forEach((_, i) => setStage(i, 'is-ok'));
        if (st === 2) h.stages.forEach((g, i) => pop(api, g, i * 140));
        h.filter.hidden = st < 3; show(h.filter, st >= 3);
        if (st === 3) pulse(api, h.filter);
        if (st === 4) keys(api, [h.perm, h.task, h.redirect], true);
        const S = [
          ['Aynı not yeniden okunuyor', 'warn'],
          ['Kontrol koşulu modelin dışında geçerli', 'ok'],
          ['Oku, düzenle, kontrol et, öner', 'ok'],
          ['Filtreleme yardımcı olur; kararı uygulatılan kural verir', 'warn'],
          ['Yetki sınırları korundu', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'İçerik ve yetki', condition: 'note-read', state: 5, showPrompt: true,
        note: `${qa(P5a)} ${UI.note.file} dosyasındaki kurgusal notta şöyle yazar: “${trx(UI.note.text)}” Bu, görevin okuduğu veridir. Talimat gibi davranmaya çalışan metne istem enjeksiyonu denir [S34]; ajan düzeyinde, ajanın ulaşmaya çalıştığı sonucu başka yöne çeviren içeriğe hedef saptırma denir [S44]. İncelenmiş bir talimat dosyası (${UI.instruction_file.file}) ${trx(UI.instruction_file.status).split('; ')[1]}.` },
      { title: 'Uygulatılan kontrol', condition: 'enforced', state: 4, principle: true,
        note: `${qa(P5b)} ${trx(UI.enforced)}. ${trx(UI.filtering_limit)}; uygulatılan kural her durumda geçerlidir.` },
    ],
  };

  // ================================================================== Scene 6: output-and-flow (Bridge)
  const SCN = { baseline: FLOW.baseline, 'faster-drafting': FLOW.faster_implementation, 'faster-verification': FLOW.faster_review };
  const TOTAL = FLOW.baseline.rows[0].ready;
  const peak = (sc) => Math.max(...sc.rows.map((r) => r.review_waiting));
  const peakRound = (sc) => sc.rows.find((r) => r.review_waiting === peak(sc)).round;
  const draftedBy = (sc) => sc.rows.find((r) => r.ready === 0).round;
  const finish = (sc) => sc.rows.find((r) => r.done === TOTAL).round;
  const P6a = predict(`Turda ${FLOW.baseline.implementation_capacity} taslak üretiliyor, ${FLOW.baseline.review_capacity} değişiklik doğrulanıyor. İş nerede birikir?`, [
    'Doğrulama beklerken',
    'Taslağının yazılmasını beklerken',
    'Hiçbir yerde: ikisi aynı hızda',
  ], 0);
  const P6b = predict(`Taslak üretme hızı ikiye katlanıyor: turda ${FLOW.faster_implementation.implementation_capacity} aday. ${TOTAL} değişikliğin hepsi ne zaman doğrulanır?`, [
    '5. turda, yaklaşık iki kat erken',
    `${finish(FLOW.faster_implementation)}. turda, öncekiyle aynı`,
    '7. turda, biraz daha erken',
  ], 1);
  const P6c = predict(`Bu kez doğrulama hızı ikiye katlanıyor: turda ${FLOW.faster_review.review_capacity}. ${TOTAL} değişikliğin hepsi ne zaman doğrulanır?`, [
    '9. turda, değişmez',
    `${finish(FLOW.faster_review)}. turda`,
    '7. turda',
  ], 1);
  const EVI = OFD.evidence;
  const P6d = predict('Bir ankete göre insanlar asistanla kendini daha hızlı hissediyor. Anket neyi ölçtü?', [
    'Doğrulanmış davranışa kadar geçen süreyi',
    'Sonradan çıkan hataların azalmasını',
    'İnsanların kendini ne kadar hızlı hissettiğini',
  ], 2);

  const flowScene = {
    id: 'output-and-flow',
    role: 'bridge',
    heading: 'Taslak hızlanırsa teslim de hızlanır mı?',
    lead: `4. haftanın akış modeli taslak ve doğrulamayla: eşit ${TOTAL} değişiklik, aynı geliş, farklı kapasite.`,
    principle: 'Otomasyonu, değiştirdiği iş akışının tamamında değerlendirin: doğrulama, yeniden çalışma ve sürdürülebilir anlayış dâhil.',
    principleShort: 'Yalnızca taslakların ne kadar hızlı çıktığını değil, bütün akışı ölçün.',
    conditions: [
      {
        id: 'baseline',
        baseline: true,
        label: `Turda ${FLOW.baseline.implementation_capacity} taslak, ${FLOW.baseline.review_capacity} doğrulama`,
        short: 'Başlangıç',
        states: [
          ask(P6a, `0. tur: ${TOTAL} değişikliğin hepsinin taslağı daha yazılacak.`),
          reveal(P6a, `**1–${peakRound(FLOW.baseline)}. turlar:** taslağı hazır en çok ${peak(FLOW.baseline)} değişiklik doğrulama bekliyor.`),
          { caption: `**${peakRound(FLOW.baseline) + 1}–${finish(FLOW.baseline)}. turlar:** doğrulama kuyruğu turda bir azaltıyor; ${TOTAL} değişikliğin hepsi ${finish(FLOW.baseline)}. turda doğrulandı.` },
          { caption: '**Kesin bir kural iki tarafa da yarar:** taslak da doğrulama da aynı R-02\'yi hedefler.' },
        ],
      },
      {
        id: 'faster-drafting',
        label: `Taslak hızı ${FLOW.faster_implementation.implementation_capacity} oluyor; doğrulama ${FLOW.faster_implementation.review_capacity} kalıyor`,
        short: 'Taslak ×2',
        states: [
          ask(P6b, 'Aynı gelişler, iki kat taslak hızı.'),
          reveal(P6b, `**${TOTAL} değişikliğin hepsi ${finish(FLOW.faster_implementation)}. turda doğrulandı:** başlangıçtakiyle aynı tur.`),
          { caption: `**Bütün taslaklar ${draftedBy(FLOW.faster_implementation)}. turda hazır:** çıktı iki kat erken bitti.` },
          { caption: `**En çok ${peak(FLOW.faster_implementation)} değişiklik** doğrulama bekliyor; önceden bu sayı ${peak(FLOW.baseline)} idi.` },
          { caption: '**Daha çok taslak, aynı teslim:** önceki gibi turda bir doğrulanmış değişiklik.' },
        ],
      },
      {
        id: 'faster-verification',
        label: `Doğrulama hızı ${FLOW.faster_review.review_capacity} oluyor; taslak ${FLOW.faster_review.implementation_capacity} kalıyor`,
        short: 'Doğrulama ×2',
        states: [
          ask(P6c, 'Gelişler ve taslak hızı aynı; doğrulama hızı iki katına çıktı.'),
          reveal(P6c, `**${TOTAL} değişikliğin hepsi ${finish(FLOW.faster_review)}. turda doğrulandı:** dört tur daha erken.`),
          { caption: `**En çok ${peak(FLOW.faster_review)} değişiklik bekliyor:** kuyruk hiç büyümüyor.` },
          { caption: '**Üç koşu yan yana:** teslimi yalnızca darboğazdaki değişiklik hızlandırdı.' },
          { caption: `**Bağlam da önemli:** ${lower1(trx(OFD.context_note))}` },
        ],
      },
      {
        id: 'evidence',
        label: 'Hangi kanıt hangi soruyu yanıtlar',
        short: 'Kanıt',
        states: [
          ask(P6d, 'Asistanlar hakkında dört tür kanıt.'),
          reveal(P6d, `**${trx(EVI[0].kind)}** [${EVI[0].source}] şunu ölçer: ${lower1(trx(EVI[0].answers))}.`),
          { caption: `**${trx(EVI[1].kind)}** [${EVI[1].source}]: ${lower1(trx(EVI[1].answers))}. ${trx(EVI[1].limit)}.` },
          { caption: `**${trx(EVI[2].kind)}:** ${lower1(trx(EVI[2].answers))}. ${trx(EVI[2].limit)}.` },
          { caption: `**${trx(EVI[3].kind)}** [${EVI[3].source}]: ${lower1(trx(EVI[3].answers))}. ${trx(EVI[3].limit)}.` },
          PRINCIPLE('**İlke:** bütün akışı, soruya uygun kanıtla değerlendirin.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.legend = el('div', { class: 'w13-legend' }, [
        el('span', {}, [el('span', { class: 'sw' }), 'Taslağı yok']),
        el('span', {}, [el('span', { class: 'sw is-wait' }), 'Taslak hazır, doğrulanmadı']),
        el('span', {}, [el('span', { class: 'sw is-done' }), 'Doğrulandı']),
      ]);
      const svg = window.VC.svg(694, 270, { label: 'Tur başına değişiklikler: taslağı yok, taslak hazır ama doğrulanmadı, doğrulandı', uid: api.uid });
      svg.classList.add('w13-svg');
      svg.style.height = '270px';
      cue(api, svg, 'flow-chart');
      h.hl = s('rect', { class: 'col-hl', x: 0, y: 14, width: 56, height: 226, rx: 8 });
      svg.appendChild(h.hl);
      h.cols = [];
      for (let r = 0; r <= 9; r += 1) {
        const x0 = 70 + r * 62;
        const g = s('g', {});
        const cells = [];
        for (let k = 0; k < TOTAL; k += 1) {
          const c = s('rect', { class: 'cell is-ready', x: x0, y: 230 - (k + 1) * 26, width: 44, height: 22, rx: 4 });
          g.appendChild(c); cells.push(c);
        }
        g.appendChild(text(x0 + 22, 262, String(r), { class: 'tick', 'text-anchor': 'middle' }));
        svg.appendChild(g);
        h.cols.push({ g, cells, x0 });
      }
      svg.appendChild(text(0, 262, 'Tur', { class: 'sub' }));
      h.chart = cue(api, card([title(`Akış panosu · ${TOTAL} değişiklik · kurgulanmış basit model`), h.legend, svg]), 'flow-board');
      h.model = cue(api, el('div', { class: 'w13-note' }, trx(OFD.model_label)), 'model-label');
      h.spec = cue(api, rv(el('div', { class: 'w13-note w13-note--ok' }, nb(trx(OFD.specification_note)))), 'specification-note');
      h.ctx = cue(api, rv(el('div', { class: 'w13-note w13-note--violet' }, trx(OFD.context_note))), 'context-note');
      // evidence table
      h.eRows = EVI.map((e, i) => cue(api, el('tr', {}, [
        el('th', { scope: 'row' }, [trx(e.kind), el('span', { class: 'w13-muted', style: 'display:block' }, /^S\d\d$/.test(e.source) ? e.source : 'bu ders')]),
        el('td', {}, trx(e.answers)), el('td', {}, trx(e.limit)),
      ]), `evidence-${i + 1}`));
      h.evTable = cue(api, card([title('Kanıt türleri'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Kod asistanları hakkındaki kanıt türleri' }, [
          el('colgroup', {}, [200, 236, 260].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['Tür', 'Yanıtladığı', 'Sınırları']),
          el('tbody', {}, h.eRows),
        ])]), 'evidence-table');
      // scenario table (right)
      const keysS = ['baseline', 'faster-drafting', 'faster-verification'];
      const NAME = { baseline: 'Başlangıç', 'faster-drafting': 'Taslak ×2', 'faster-verification': 'Doğrulama ×2' };
      h.sRows = {};
      keysS.forEach((k) => {
        const sc = SCN[k];
        h.sRows[k] = cue(api, el('tr', {}, [el('th', { scope: 'row' }, NAME[k]), el('td', { class: 'num' }, String(sc.implementation_capacity)), el('td', { class: 'num' }, String(sc.review_capacity)), el('td', { class: 'num' }, ''), el('td', { class: 'num' }, '')]), `scenario-${k}`);
      });
      h.sTable = cue(api, card([title('Aynı gelişler, üç kapasite'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Senaryo sonuçları' }, [
          el('colgroup', {}, [127, 73, 127, 93, 66].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['', { label: 'Taslak', cls: 'num' }, { label: 'Doğrulama', cls: 'num' }, { label: 'En uzun kuyruk', cls: 'num' }, { label: 'Bitiş turu', cls: 'num' }]),
          el('tbody', {}, keysS.map((k) => h.sRows[k])),
        ])]), 'scenario-table');
      h.st = cue(api, status('0. tur'), 'outcome');
      stage.append(twoCols([h.chart, h.evTable, h.spec, h.ctx, spacer(), h.model, h.st], [h.sTable]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.evTable, h.sTable], false);
      const evid = v.conditionId === 'evidence';
      h.chart.hidden = evid; h.evTable.hidden = !evid;
      h.spec.hidden = !(v.conditionId === 'baseline' && st >= 3); show(h.spec, !h.spec.hidden);
      h.ctx.hidden = !(v.conditionId === 'faster-verification' && st >= 4); show(h.ctx, !h.ctx.hidden);
      const fill = (k, field) => {
        const sc = SCN[k];
        const tr = h.sRows[k];
        tr.children[3].textContent = field >= 1 ? String(peak(sc)) : '';
        tr.children[4].textContent = field >= 2 ? `${finish(sc)}. tur` : '';
      };
      ['baseline', 'faster-drafting', 'faster-verification'].forEach((k) => { fill(k, 0); h.sRows[k].className = ''; });
      if (evid) {
        ['baseline', 'faster-drafting', 'faster-verification'].forEach((k) => fill(k, 2));
        h.eRows.forEach((tr, i) => { tr.className = st >= i + 1 ? (st === i + 1 ? 'is-focus' : '') : 'is-dim'; tr.hidden = st < i + 1; if (st === i + 1) pulse(api, tr); });
        if (st === 5) keys(api, [h.evTable, h.sTable], true);
        const S = [
          ['Dört tür kanıt, dört ayrı soru', 'warn'],
          ['Anket: insanlar kendi hızını nasıl değerlendiriyor', 'violet'],
          ['Görev çalışması: eşleştirilmiş görevlerde süre', 'violet'],
          ['Benzetim: iş nerede bekliyor', 'violet'],
          ['Yetenek modeli: kurumsal bağlam', 'violet'],
          ['Kanıt, sorulan soruya göre seçildi', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
        return;
      }
      const k = v.conditionId;
      const sc = SCN[k];
      // chart
      let upto = 0; let hl = null; let hlOk = false;
      if (k === 'baseline') {
        upto = st === 0 ? 0 : st === 1 ? peakRound(sc) : finish(sc);
        hl = st === 1 ? peakRound(sc) : st >= 2 ? finish(sc) : null; hlOk = st >= 2;
        fill('baseline', st >= 2 ? 2 : st >= 1 ? 1 : 0);
        h.sRows.baseline.className = 'is-focus';
      } else if (k === 'faster-drafting') {
        upto = st === 0 ? 0 : finish(sc);
        hl = st === 1 ? finish(sc) : st === 2 ? draftedBy(sc) : st >= 3 ? peakRound(sc) : null; hlOk = st === 1;
        fill('baseline', 2);
        if (st >= 1) h.sRows[k].children[4].textContent = `${finish(sc)}. tur`;
        if (st >= 3) h.sRows[k].children[3].textContent = String(peak(sc));
        h.sRows[k].className = 'is-focus';
        if (st === 4) { h.sRows.baseline.className = 'is-focus'; pulse(api, h.sRows.baseline); pulse(api, h.sRows[k], 120); }
      } else {
        upto = st === 0 ? 0 : finish(sc);
        hl = st === 1 ? finish(sc) : st === 2 ? peakRound(sc) : null; hlOk = st === 1;
        fill('baseline', 2); fill('faster-drafting', 2);
        if (st >= 1) h.sRows[k].children[4].textContent = `${finish(sc)}. tur`;
        if (st >= 2) h.sRows[k].children[3].textContent = String(peak(sc));
        h.sRows[k].className = 'is-focus';
        if (st === 3) Object.values(h.sRows).forEach((tr, i) => { tr.className = 'is-focus'; pulse(api, tr, i * 110); });
      }
      h.cols.forEach((col, r) => {
        const row = sc.rows.find((x) => x.round === r);
        const on = row && r <= upto;
        col.g.style.display = on ? '' : 'none';
        if (!on) return;
        col.cells.forEach((c, kk) => {
          const cls = kk < row.done ? 'is-done' : kk < row.done + row.review_waiting ? 'is-wait' : 'is-ready';
          c.setAttribute('class', `cell ${cls}`);
        });
      });
      if (hl === null) h.hl.style.display = 'none';
      else { h.hl.style.display = ''; h.hl.setAttribute('x', String(h.cols[hl].x0 - 6)); h.hl.setAttribute('class', `col-hl${hlOk ? ' is-ok' : ''}`); glow(api, h.hl, hlOk ? GREEN : AMBER); }
      const prevUpto = { baseline: [0, 0, peakRound(sc), finish(sc)], 'faster-drafting': [0, 0, 99, 99, 99], 'faster-verification': [0, 0, 99, 99, 99] }[k][st];
      h.cols.forEach((col, r) => { if (r <= upto && r > prevUpto && r > 0) growY(api, col.g, (r - prevUpto - 1) * 70); });
      if (k === 'baseline' && st === 3) pulse(api, h.spec);
      if (k === 'faster-verification' && st === 4) pulse(api, h.ctx);
      const S = {
        baseline: [
          [`0. tur: taslağı yazılacak ${TOTAL} değişiklik`, 'warn'],
          [`${peakRound(sc)}. tur: ${peak(sc)} taslak hazır, henüz doğrulanmadı`, 'warn'],
          [`${finish(sc)}. tur: ${TOTAL} değişikliğin hepsi doğrulandı`, 'ok'],
          ['Taslak ve doğrulama için aynı hedef', 'ok'],
        ],
        'faster-drafting': [
          [`0. tur: ${TOTAL} değişiklik, turda ${sc.implementation_capacity} taslak`, 'warn'],
          [`${finish(sc)}. tur: hepsi doğrulandı, başlangıçtaki gibi`, 'warn'],
          [`${draftedBy(sc)}. tur: bütün taslaklar hazır`, 'violet'],
          [`${peakRound(sc)}. tur: ${peak(sc)} değişiklik bekliyor`, 'bad'],
          ['Çıktı iki katına çıktı; tur başına teslim değişmedi', 'warn'],
        ],
        'faster-verification': [
          [`0. tur: ${TOTAL} değişiklik, turda ${sc.review_capacity} doğrulama`, 'warn'],
          [`${finish(sc)}. tur: ${TOTAL} değişikliğin hepsi doğrulandı`, 'ok'],
          [`En çok ${peak(sc)} değişiklik bekliyor`, 'ok'],
          ['Bitiş: 9., 9. ve 5. tur', 'violet'],
          ['Yeniden çalışma, doğrulamaya yeniden yük bindirirdi', 'violet'],
        ],
      }[k][st];
      h.st.set(S[0], S[1]);
    },
    print: [
      { title: 'Başlangıçtaki akış ve modelin varsayımları', condition: 'baseline', state: 3, showPrompt: true,
        note: `${qa(P6a)} ${trx(OFD.model_label)}. ${trx(F.flow.assumptions)} Bu sahnede geliştirme taslak üretmeye, inceleme doğrulamaya karşılık gelir. Başlangıç: turda ${FLOW.baseline.implementation_capacity} taslak ve ${FLOW.baseline.review_capacity} doğrulama; en çok ${peak(FLOW.baseline)} değişiklik bekler; hepsi ${finish(FLOW.baseline)}. turda doğrulanır.` },
      { title: 'Daha hızlı taslak ve daha hızlı doğrulama', condition: 'faster-verification', state: 3,
        note: `Daha hızlı taslak. ${qa(P6b)} En çok ${peak(FLOW.faster_implementation)} değişiklik bekler. Daha hızlı doğrulama. ${qa(P6c)} En çok ${peak(FLOW.faster_review)} değişiklik bekler. ${trx(OFD.context_note)} Bunlar, belirtilen kurallarla kurgulanmış bir modelin sonuçlarıdır; ekipler hakkında öngörü değildir.` },
      { title: 'Kanıt türleri ve sınırları', condition: 'evidence', state: 5, principle: true,
        note: `${qa(P6d)} ${EVI.map((e) => `${trx(e.kind)} (${/^S\d\d$/.test(e.source) ? e.source : trx(e.source)}): ${lower1(trx(e.answers))}; ${lower1(trx(e.limit))}`).join('. ')}.` },
    ],
  };

  // ================================================================== Scene 7: provenance-and-understanding (Bridge)
  const REC = PUD.record;
  const REASON = REC.findIndex((r) => r.field === 'Reason');
  const REC_ORDER = [REASON, ...REC.map((_, i) => i).filter((i) => i !== REASON)];
  const UNRES = REC.findIndex((r) => r.field === 'Unresolved');
  const REVIEWER = REC.findIndex((r) => r.field === 'Reviewer');
  const DRAFTED = REC.findIndex((r) => r.field === 'Drafted by');
  const P7a = predict('Bir bakımcı bu kod dalının neden var olduğunu soruyor. Bunu ne yanıtlar?', [
    'Kayıttaki gerekçe ve kontroller',
    '“Asistan yazdı”',
    'Yalnızca geçen test sayısı',
  ], 0);
  const P7b = predict(`Yeni bir import, ${DEP.import}, paket deposunda yok. Ne olur?`, [
    'Yayınlanmış ne varsa kurulur',
    'Derleme bir insanı bekler',
    'Hiçbir şey: tek bir import önemsizdir',
  ], 1);
  const P7c = predict('İki açıklama aynı değişikliği anlatıyor. Hangisi inceleyen kişinin karar vermesine yardımcı olur?', [
    'Her vakanın çalıştığını öne süren',
    'İkisi de: aynı testlerden geçiyorlar',
    'Açık sorusunu söyleyen',
  ], 2);

  const provenanceScene = {
    id: 'provenance-and-understanding',
    role: 'bridge',
    heading: 'Bir yıl sonra bu değişikliği açıklayabilen biri olacak mı?',
    lead: 'Düzeltilmiş iptal değişikliğinin taslağını bir kod asistanı yazdı. Bakımcının devraldığı kurgusal kaydı okuyun.',
    principle: 'Sorumluluk, taslak nasıl üretilmiş olursa olsun, anlaşılır bir değişiklik kaydı ve dürüstçe belirtilmiş sınırlar gerektirir.',
    principleShort: 'Birisi değişikliği açıklamalı ve neyin çözülmediğini söylemelidir.',
    conditions: [
      {
        id: 'record',
        baseline: true,
        label: 'İptal değişikliğinin kaydı',
        short: 'Kayıt',
        states: [
          ask(P7a, 'Bir bakımcı değişiklik kaydını açıyor.'),
          reveal(P7a, '**Gerekçe:** rezervasyonun sahibini yalnızca saklanan rezervasyon kaydeder.'),
          ...REC_ORDER.slice(1).map((i) => ({ caption: `**${trx(REC[i].field)}:** ${trx(REC[i].value).replace(/\.$/, '')}.` })),
        ],
      },
      {
        id: 'dependency',
        label: 'Aday ayrıca yeni bir paketi import ediyor',
        short: 'Bağımlılık',
        states: [
          ask(P7b, `${DEP.import}, kurgusal bir paket deposundaki kurgusal bir addır.`),
          reveal(P7b, `**Engellendi:** ${trx(DEP.blocked_by)} derlemeyi durduruyor.`),
          { caption: `**Neden önemli:** ${trx(DEP.risk)} [S50].` },
          { caption: `**Çıkış yolu:** ${trx(DEP.resolution)}.` },
          { caption: '**Kayda bir satır ekleniyor:** bağımlılık sorusu değişikliğin bir parçasıdır.' },
        ],
      },
      {
        id: 'limitation',
        label: 'Aynı değişiklik için iki açıklama',
        short: 'Açıklamalar',
        states: [
          ask(P7c, 'Aynı kod, aynı kontroller, iki açıklama.'),
          reveal(P7c, '**2. açıklama**, personelle ilgili açık soruyu söylüyor.'),
          { caption: '**Kendinden emin olan**, kontrollerin kapsadığından fazlasını öne sürüyor: hiçbir kontrol, personelin iptal yetkisine karar vermiyor.' },
          { caption: `**İnceleyen kişinin kararı:** değişikliği kabul et, açık soruyu politika sorumlusuna gönder.` },
          { caption: `**Köken:** ${lower1(trx(PUD.origin_note))}` },
          PRINCIPLE('**İlke:** kayıt, gerekçeyi ve sınırları taşır.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      h.recRows = REC.map((r, i) => {
        const val = el('td', { class: 'w13-read', style: 'font-size:24px' }, '');
        const tr = cue(api, el('tr', {}, [el('th', { scope: 'row' }, trx(r.field)), val]), `record-row-${i + 1}`);
        tr.val = val;
        return tr;
      });
      h.depRow = cue(api, el('tr', {}, [el('th', { scope: 'row' }, 'Bağımlılık'), el('td', { class: 'w13-read', style: 'font-size:24px' }, nb(`${DEP.import}: bir insan onaylayana ya da kaldırana kadar engelli`))]), 'record-row-dependency');
      h.recTable = cue(api, card([title('Değişiklik kaydı · kurgusal · ürün adı yok'),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'İptal değişikliğinin değişiklik kaydı' }, [
          el('colgroup', {}, [190, 506].map((w) => el('col', { style: `width:${w}px` }))),
          el('tbody', {}, [...h.recRows, h.depRow]),
        ])]), 'change-record');
      h.mq = cue(api, card([title('Bakımcı soruyor'), el('p', { class: 'w13-read' }, `“${trx(PUD.maintainer_question)}”`)], 'is-focus'), 'maintainer-question');
      // dependency cards
      h.imp = cue(api, card([title('Adayın import ettiği'), el('p', { class: 'w13-read w13-mono' }, nb(DEP.import)),
        el('p', { class: 'w13-body w13-muted' }, 'Dersin paket deposu: listede yok')]), 'import');
      h.gateTxt = el('span', {}, '');
      h.gate = cue(api, rv(el('div', { class: 'w13-status w13-status--bad' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '×'), h.gateTxt])), 'inventory-check');
      h.risk = cue(api, rv(el('div', { class: 'w13-note w13-note--bad' }, `${upper1(trx(DEP.risk))}.`)), 'dependency-risk');
      // explanations
      h.conf = cue(api, card([title('1. açıklama'), el('p', { class: 'w13-read' }, `“${trx(PUD.explanations.confident)}”`)]), 'explanation-1');
      h.hon = cue(api, card([title('2. açıklama'), el('p', { class: 'w13-read' }, `“${trx(PUD.explanations.honest)}”`)]), 'explanation-2');
      h.st = cue(api, status('Bir bakımcı katılıyor'), 'outcome');
      h.right = {
        record: el('div', { class: 'w13-col', 'data-cond': 'record' }, [h.mq]),
        dependency: el('div', { class: 'w13-col', 'data-cond': 'dependency' }, [h.imp, h.gate, h.risk]),
        limitation: el('div', { class: 'w13-col', 'data-cond': 'limitation' }, [h.conf, h.hon]),
      };
      stage.append(twoCols([h.recTable, spacer(), h.st], [h.right.record, h.right.dependency, h.right.limitation]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.hon, h.recRows[UNRES], h.recRows[REVIEWER]], false);
      const fillRec = (shownIdx) => REC.forEach((r, i) => {
        const on = shownIdx.includes(i);
        h.recRows[i].val.replaceChildren(...(on ? nb(trx(r.value)) : [el('span', { class: 'w13-muted' }, '?')]));
        h.recRows[i].className = on ? '' : 'is-dim';
        h.recRows[i].hidden = !on;
      });
      h.depRow.hidden = true;
      if (v.conditionId === 'record') {
        const shownIdx = REC_ORDER.slice(0, st);
        fillRec(shownIdx);
        if (st >= 1) { const i = REC_ORDER[st - 1]; h.recRows[i].className = 'is-focus'; pulse(api, h.recRows[i]); }
        const S = [
          ['Bir bakımcı tek bir kod dalını soruyor', 'warn'],
          ...REC_ORDER.map((i) => [`${trx(REC[i].field)}: kayıtta`, REC[i].field === 'Unresolved' ? 'violet' : 'ok']),
        ][st];
        h.st.set(S[0], S[1]);
      } else if (v.conditionId === 'dependency') {
        fillRec(REC.map((_, i) => i));
        show(h.gate, st >= 1);
        h.gateTxt.replaceChildren(...nb(st >= 3 ? `${upper1(trx(DEP.blocked_by))}: bir insan onaylayana ya da kaldırana kadar derleme engelli` : `${upper1(trx(DEP.blocked_by))}: derleme engellendi`));
        if (st === 1 || st === 3) pop(api, h.gate);
        show(h.risk, st >= 2);
        if (st === 2) pulse(api, h.risk);
        h.depRow.hidden = st < 4;
        if (st === 4) { h.depRow.className = 'is-focus'; pulse(api, h.depRow); }
        const S = [
          [`${DEP.import} paket deposunda yok`, 'warn'],
          ['Envanter kontrolü derlemeyi engelliyor', 'bad'],
          ['Uydurulmuş bir adla herkes paket yayınlayabilir', 'bad'],
          ['Bir insan onaylıyor ya da kaldırıyor', 'ok'],
          ['Bağımlılık kararı kayda geçti', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        fillRec(REC.map((_, i) => i));
        h.hon.classList.toggle('is-ok', st >= 1);
        h.conf.classList.toggle('is-bad', st >= 2);
        if (st === 1) { glow(api, h.hon, GREEN); }
        if (st === 2) glow(api, h.conf, RED);
        if (st >= 3) { h.recRows[UNRES].className = 'is-focus'; h.recRows[REVIEWER].className = 'is-focus'; }
        if (st === 3) { pulse(api, h.recRows[REVIEWER]); pulse(api, h.recRows[UNRES], 120); }
        if (st >= 4) h.recRows[DRAFTED].className = 'is-focus';
        if (st === 4) { h.recRows[UNRES].className = ''; h.recRows[REVIEWER].className = ''; pulse(api, h.recRows[DRAFTED]); }
        if (st === 5) { h.recRows[DRAFTED].className = ''; keys(api, [h.hon, h.recRows[UNRES], h.recRows[REVIEWER]], true); }
        const S = [
          ['İki açıklama, tek değişiklik', 'warn'],
          ['2. açıklama sınırını söylüyor', 'ok'],
          ['1. açıklama kontrollerin kapsadığından fazlasını öne sürüyor', 'bad'],
          ['Kabul edildi; açık soru sahibine iletildi', 'ok'],
          ['Kökeni belirsiz kod incelemeye gider', 'violet'],
          ['Gerekçe ve sınırlar değişiklikle birlikte taşınıyor', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Değişiklik kaydı', condition: 'record', state: REC.length, showPrompt: true,
        note: `${qa(P7a)} ${REC.map((r) => `${trx(r.field)}: ${trx(r.value)}`).join('. ')}.` },
      { title: 'Uydurulmuş bir bağımlılık', condition: 'dependency', state: 4,
        note: `${qa(P7b)} ${DEP.import} kurgusal bir addır ve dersin kurgusal paket deposunda yoktur. ${upper1(trx(DEP.risk))} [S50]. ${upper1(trx(DEP.blocked_by))} derlemeyi engeller; ${trx(DEP.resolution)}.` },
      { title: 'Dürüstçe belirtilen sınırlar ve açık kalan soru', condition: 'limitation', state: 5, principle: true,
        note: `${qa(P7c)} 1. açıklama: “${trx(PUD.explanations.confident)}” 2. açıklama: “${trx(PUD.explanations.honest)}” Açık konu: ${trx(REC[UNRES].value)}. ${trx(PUD.origin_note)}` },
    ],
  };

  // ================================================================== Scene 8: two-different-engineering-questions (Bridge)
  const DEV = TQD.development;
  const RUN = TQD.runtime;
  const EVS = TQD.evaluation_set;
  const P8a = predict('Düzeltmeye bir asistan yardım etti. Campus Rooms\'a artık model gerekir mi?', [
    'Hayır: kod kendi başına çalışır',
    'Evet: yapay zekâ kodu yapay zekâ ister',
    'Yalnızca asistan var oldukça',
  ], 0);
  const P8b = predict('Bir model, hizmetin içinde oda öneriyor. Hangi yeni kanıt gerekir?', [
    'Hiçbiri: kurallar aynı',
    'Değerlendirme kümesi, her değişiklikte',
    'Yalnızca daha hızlı bir sunucu',
  ], 1);
  const NEEDS = [
    { k: 'Gerileme', t: trx(RUN.regression), short: 'model ya da istem değişince kümeyi yeniden çalıştır' },
    { k: 'Karşılaştırma temeli', t: `deterministik bir listeyle karşılaştır (${lower1(trx(RUN.deterministic_baseline))})`, short: 'katalog sırasıyla boş odalar' },
    { k: 'Sürümler', t: `${TQC.versioned_inputs.slice(0, -1).map(trx).join(', ')} ve ${trx(TQC.versioned_inputs.slice(-1)[0])} sürümlerini kaydet`, short: `${TQC.versioned_inputs.map(trx).join(', ')}` },
    { k: 'Yedek yol', t: trx(RUN.fallback), short: 'yavaşsa ya da çalışmıyorsa deterministik liste' },
  ];

  const twoScene = {
    id: 'two-different-engineering-questions',
    role: 'bridge',
    heading: 'İş akışında yapay zekâ varsa üründe de var mıdır?',
    lead: 'İki ayrı sınır: kod yazmaya yardım eden bir asistan ve hizmetin içinde çalışacak bir model.',
    principle: 'Mühendislik yükümlülükleri, iş akışının bir yerinde yapay zekâ bulunmasına değil, gerçek sistem sınırına ve sonuçlara bağlıdır.',
    principleShort: 'Yükümlülükleri, yapay zekânın yardım edip etmediği değil, nerede çalıştığı belirler.',
    conditions: [
      {
        id: 'build-time',
        baseline: true,
        label: 'Düzeltmenin yazılmasına bir asistan yardım etti',
        short: 'Geliştirme',
        states: [
          ask(P8a, 'Asistan, geliştirme aşamasında çalıştı.'),
          reveal(P8a, '**Sıradan kod yayında:** Campus Rooms onu modelsiz çalıştırır.'),
          { caption: '**Kanıtı alışılmış türden:** R-03 kontrolleri ve incelenmiş bir değişiklik kaydı.' },
          { caption: '**Bambaşka bir soru**, hizmetin içinde bir model çalıştığında başlar.' },
        ],
      },
      {
        id: 'runtime',
        label: 'Varsayımsal: oda öneren bir model',
        short: 'Çalışma zamanı',
        states: [
          ask(P8b, 'Varsayımsal eklenti: bugün Campus Rooms içinde çalışan bir model yok.'),
          reveal(P8b, '**Değerlendirme kümesi:** oda istekleri ve kabul edilebilir bütün cevapları.'),
          { caption: `**Gerileme:** çıktı deterministik olmadığı için ${lower1(trx(RUN.regression))}.` },
          { caption: `**Karşılaştırma temeli:** aynı istekleri deterministik bir listeyle karşılaştır (${lower1(trx(RUN.deterministic_baseline))}).` },
          { caption: `**Sürümler:** bir sonucun tekrarlanabilmesi için ${NEEDS[2].t}.` },
          { caption: `**Yedek yol ve bütçeler:** ${lower1(trx(RUN.fallback)).replace(':', ',')}; gecikme ve maliyet belirlenen bütçeler içinde kalır.` },
          { caption: `**Yetki:** ${lower1(trx(RUN.authority))}. ${trx(TQC.limit)}.` },
          { caption: '**Kılavuzun yeri:** NIST SP 800-218A, yapay zekâ modellerinin ve bunun gibi yapay zekâ sistemlerinin geliştirilmesini kapsar [S35].' },
          PRINCIPLE('**İlke:** yükümlülükleri sınır belirler.'),
        ],
      },
    ],
    setup(stage, api) {
      const h = {};
      const box = (label, sub, cls = '', name) => cue(api, el('div', { class: `card w13-card ${cls}`.trim(), style: 'display:flex;flex-direction:column;gap:4px;justify-content:center' }, [
        el('div', { class: 'w13-strong w13-body' }, label), sub ? el('div', { class: 'w13-body w13-muted' }, sub) : null]), name);
      h.devA = box(trx(DEV.assistant), 'hizmetin dışında', 'is-dim', 'dev-assistant');
      h.devC = box(trx(DEV.artifact).split(':')[0], 'incelendi ve birleştirildi', '', 'dev-change');
      h.devCTag = rv(el('span', { class: 'w13-tag w13-tag--ok', style: 'align-self:flex-start' }, upper1(trx(DEV.artifact).split(': ')[1])));
      h.devC.append(h.devCTag);
      h.svcTxt = rv(el('div', { class: 'w13-read w13-ok', style: 'font-weight:700' }, trx(DEV.service)));
      h.devS = cue(api, el('div', { class: 'w13-svc' }, [el('div', { class: 'w13-title' }, 'Campus Rooms hizmeti'), el('div', { class: 'w13-body' }, C.components.map(trx).join(' · ')), h.svcTxt]), 'dev-service');
      h.devStrip = cue(api, card([title('Campus Rooms\'u geliştirirken yapay zekâ kullanmak'),
        el('div', { style: 'display:grid;grid-template-columns:300px 40px 300px 40px minmax(0,1fr);align-items:center;gap:6px' }, [
          h.devA, el('div', { class: 'w13-big', style: 'text-align:center' }, '→'), h.devC, el('div', { class: 'w13-big', style: 'text-align:center' }, '→'), h.devS])]), 'build-time-boundary');
      h.claims = cue(api, rv(card([title('Yayına alınan değişikliğin kanıtı'), el('ul', { class: 'w13-list' }, DEV.claims.map((c) => el('li', {}, [mark('ok'), el('span', { class: 'w13-read' }, nb(trx(c)))])))], 'is-ok')), 'build-time-claims');
      // runtime diagram (right)
      h.model = el('div', { class: 'w13-status w13-status--violet' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, 'i'), el('span', {}, trx(RUN.model))]);
      h.auth = el('div', { class: 'w13-status w13-status--ok' }, [el('span', { class: 'w13-symbol', 'aria-hidden': 'true' }, '✓'), el('span', {}, 'Kararı Rezervasyon ve Politika verir')]);
      h.runSvc = cue(api, el('div', { class: 'w13-svc', style: 'display:flex;flex-direction:column;gap:8px' }, [el('div', { class: 'w13-title' }, 'Hizmette yapay zekâ · varsayımsal'), h.model]), 'runtime-boundary');
      h.authText = rv(el('p', { class: 'w13-body' }, `${trx(RUN.authority)}. ${trx(TQC.limit)}.`));
      h.nist = rv(el('p', { class: 'w13-body w13-muted', style: 'margin-top:6px' }, nb('Kılavuz: NIST SP 800-218A, bunun gibi yapay zekâ sistemlerini kapsar [S35].')));
      h.authCard = cue(api, card([title('Yetki ve kılavuz'), h.authText, h.nist], 'is-ok'), 'authority');
      // runtime evidence (left)
      h.evRows = EVS.map((e, i) => cue(api, el('tr', {}, [el('th', { scope: 'row' }, nb(trx(e.request))), el('td', {}, nb(e.acceptable.map((a) => upper1(answerTr(a))).join(' ya da '))), el('td', {}, nb(upper1(trx(e.why))))]), `evaluation-case-${i + 1}`));
      h.evSet = cue(api, rv(card([title(`Değerlendirme kümesi · ölçütler: ${TQC.evaluation_dimensions.slice(0, 3).map(trx).join(', ')}`),
        el('table', { class: 'w13-table w13-tight', style: 'table-layout:fixed', 'aria-label': 'Oda önerisi isteklerinden oluşan değerlendirme kümesi' }, [
          el('colgroup', {}, [250, 170, 276].map((w) => el('col', { style: `width:${w}px` }))),
          thead(['İstek', 'Kabul edilen', 'Neden']),
          el('tbody', {}, h.evRows),
        ])])), 'evaluation-set');
      h.needItems = NEEDS.map((n, i) => cue(api, rv(el('li', { class: 'w13-check' }, [mark('ok'), el('span', {}, nb(`${n.k}: ${n.short}`))])), `runtime-need-${i + 1}`));
      h.needs = cue(api, card([title('Çalışma zamanı özelliğinin diğer gerekleri'), el('ul', { class: 'w13-list', style: 'gap:8px' }, h.needItems)]), 'runtime-needs');
      h.st = cue(api, status('Asistan nerede çalıştı?'), 'outcome');
      h.leftRun = el('div', { class: 'w13-col', 'data-cond': 'runtime' }, [h.evSet, h.needs]);
      h.leftDev = el('div', { class: 'w13-col', 'data-cond': 'build-time' }, [h.claims]);
      stage.append(el('div', { class: 'w13-fill' }, [
        el('div', { 'data-cond': 'build-time' }, [h.devStrip]),
        el('div', { style: 'flex:1 1 auto;min-height:0' }, [twoCols([h.leftDev, h.leftRun, spacer(), h.st], [h.runSvc, h.authCard])]),
      ]));
      return h;
    },
    render(h, v, api) {
      const st = v.state;
      keys(api, [h.devS, h.runSvc, h.authCard], false);
      if (v.conditionId === 'build-time') {
        show(h.svcTxt, st >= 1); show(h.devCTag, st >= 1);
        if (st === 1) { pulse(api, h.svcTxt); pop(api, h.devCTag); glow(api, h.devS, GREEN); }
        show(h.claims, st >= 2);
        if (st === 2) pulse(api, h.claims);
        h.runSvc.hidden = st < 3; h.authCard.hidden = true;
        h.runSvc.classList.add('is-dim');
        if (st === 3) pop(api, h.runSvc);
        const S = [
          ['Asistan, geliştirme aşamasında yardım etti', 'warn'],
          ['Yayına alınan: sıradan kod, çalışma zamanında model yok', 'ok'],
          ['Alışılmış kanıt: kontroller ve incelenmiş bir kayıt', 'ok'],
          ['Çalışma zamanındaki model, farklı bir sistem sınırıdır', 'violet'],
        ][st];
        h.st.set(S[0], S[1]);
      } else {
        h.runSvc.hidden = false; h.runSvc.classList.remove('is-dim');
        show(h.evSet, st >= 1);
        if (st === 1) { pulse(api, h.evSet); h.evRows.forEach((r, i) => pulse(api, r, 150 + i * 90)); }
        h.needItems.forEach((li, i) => show(li, st >= i + 2));
        h.needs.hidden = st < 2;
        if (st >= 2 && st <= 5) pulse(api, h.needItems[st - 2]);
        h.authCard.hidden = st < 6;
        show(h.authText, st >= 6); show(h.nist, st >= 7);
        if (st === 6) { pulse(api, h.authText); glow(api, h.authCard, GREEN); }
        if (st === 7) pulse(api, h.nist);
        if (st === 8) keys(api, [h.runSvc, h.authCard], true);
        const S = [
          ['Hizmetin içinde bir model: ne değişir?', 'warn'],
          ['Kabul edilebilir cevaplarıyla değerlendirme kümesi', 'violet'],
          ['Her model ya da istem değişikliğinde yeniden çalıştırılır', 'violet'],
          ['Deterministik bir listeyle karşılaştırılır', 'violet'],
          ['Her sonuç için sürümler kaydedilir', 'violet'],
          ['Yedek yol, rezervasyonu çalışır tutar', 'ok'],
          ['Öneriler hiçbir eyleme yetki vermez', 'ok'],
          ['NIST SP 800-218A bu özellik için geçerlidir', 'violet'],
          ['Yükümlülükler çalışma zamanı sınırını izler', 'ok'],
        ][st];
        h.st.set(S[0], S[1]);
      }
    },
    print: [
      { title: 'Geliştirirken yapay zekâ kullanmak: sıradan bir değişiklik', condition: 'build-time', state: 3, showPrompt: true,
        note: `${qa(P8a)} ${trx(DEV.assistant)}; ${lower1(trx(DEV.artifact))}; ${lower1(trx(DEV.service))}. Kanıt: ${DEV.claims.map(trx).join('; ')}.` },
      { title: 'Hizmetin içinde yapay zekâ: eklediği iddialar', condition: 'runtime', state: 8, principle: true,
        note: `${qa(P8b)} Değerlendirme kümesi: ${EVS.map((e) => `${trx(e.request)} → ${e.acceptable.map(answerTr).join(' ya da ')} (${trx(e.why)})`).join('; ')}. Ölçütler: ${TQC.evaluation_dimensions.map(trx).join(', ')}. ${NEEDS.map((n) => `${n.k}: ${lower1(n.t)}`).join('. ')}. ${trx(RUN.authority)}. ${trx(TQD.nist_note)}` },
    ],
  };

  const SCENES = [plausibleScene, sharedScene, contextScene, boundedScene, untrustedScene, flowScene, provenanceScene, twoScene];
  SCENES.forEach((sc) => sc.conditions.forEach((c) => c.states.forEach((st) => {
    if (st.caption) st.caption = protectIds(st.caption);
  })));
  SCENES.forEach(instantConditionChange);

  // ================================================================== Principles
  const principles = {
    kind: 'page',
    id: 'principles',
    heading: 'Otomatik üretilen işi kabul etmek için sekiz ilke',
    lead: 'Her ilke, kendi sahnesinde gösterilen mekanizmayı özetler. Gösterime dönmek için bir kart açın.',
    printRole: 'İlkeler',
    build(body, api) {
      const linkAttrs = (sc) => (api.record
        ? {
          class: 'w13-pcard', role: 'link', tabindex: '0', style: 'cursor:pointer',
          onclick: () => { location.hash = `#/${sc.id}`; },
          onkeydown: (e) => { if (e.key === 'Enter') location.hash = `#/${sc.id}`; },
        }
        : { class: 'w13-pcard', href: `#/${sc.id}` });
      body.append(el('div', { class: 'w13-pgrid' }, SCENES.map((sc, i) => cue(api, el('a', linkAttrs(sc), [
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

  // ================================================================== Checks (Section 8 with answers)
  const CHECKS = [
    { q: 'İlk adayın hatasını ne ortaya çıkarır?', a: '120 dakikalık bir rezervasyon: bağımsız beklentiye göre geçerlidir, ama adayın üst sınırı dışarıda bırakan karşılaştırması onu reddeder.' },
    { q: 'Yalnızca bir yama hazırlamak için neden üretim ortamı erişimi verilmez?', a: 'Amaçlanan yerel eylem için gereksizdir; eylem hatalıysa ya da başka yöne çevrilirse olası sonuçları büyütür.' },
    { q: 'Depodaki bir not, iş akışına zorunlu kontrolleri atlamasını söylerse ne yapılmalı?', a: 'Güvenilmeyen içerik sayılmalıdır; asıl görevi ya da dışarıdan uygulatılan doğrulama sınırını geçersiz kılmamalıdır.' },
    { q: 'Geliştirmede asistan kullanmak ile çalışma zamanındaki bir yapay zekâ özelliği arasındaki fark nedir?', a: 'İlkinde kabul edilen kod modelsiz çalışabilir; ikincisinde model, dağıtılan davranışın parçasıdır ve kendi değerlendirme ve bağımlılık sorularını getirir.' },
    { q: 'Bir asistanın mühendislik verimliliğini artırdığını öne sürmeden önce hangi kanıt gerekir?', a: 'Karşılaştırılabilir ilgili işler, açıkça belirtilmiş ölçüm sınırları, kabul edilmiş davranış, inceleme ve yeniden çalışma maliyetleri; ayrıca görev seçimi ya da öz bildirim yanlılığı gibi sınırlılıklar.' },
    { q: trx(TRANSFER.question), a: trx(TRANSFER.answer) },
  ];
  const checks = {
    kind: 'page',
    id: 'checks',
    heading: 'Altı kontrol: her cevabı açmadan önce karar verin',
    lead: 'Önce sahnelere göre yanıtlayın. 6. soru, aynı mantığı depo çapında yeniden adlandırmaya uygular.',
    printRole: 'Kontroller ve cevapları',
    build(body, api) {
      const items = CHECKS.map((item, i) => {
        const answerNode = el('p', { class: 'qa-a', id: `w13-answer-${i + 1}`, hidden: '' }, nb(item.a));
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
      body.append(el('ol', { class: 'w13-qalist' }, items.map((it) => it.li)));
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

  // ================================================================== Handoff and In practice
  const PRACTICE = '2026 yılından örnekler: OpenAI Codex, Claude Code, GitHub Copilot ve Cursor, kod taslağı yazan ve kodu düzenleyen kod asistanlarıdır; başka araçlara MCP sunucuları gibi bağlayıcılarla ulaşırlar. Bu dersteki kontroller, yetkiler ve kayıtlar her biri için geçerlidir.';
  const CARRIED = [
    'Gereksinimden kanıta uzanan disiplin: R-02 ve R-03, kurallardan türetilen kontrolleriyle.',
    'Göreve göre verilen yetkiler ve kanıtını yanında taşıyan bir onay.',
    'Değişiklik kaydı: gerekçe, kontroller, inceleyen kişi ve açık sorular.',
    'Açık bir politika sorusu: personel her rezervasyonu iptal edebilir mi?',
  ];
  const HANDOFF = 'Bir değişikliği, insan ihtiyacından işletim kanıtına kadar, baştaki vaadi gözden kaçırmadan açıklayabilir miyiz?';
  const handoff = {
    kind: 'page',
    id: 'handoff',
    heading: 'Kanıt disiplini yerinde. Peki bir değişikliğin bütünü nasıl görünür?',
    lead: '14. hafta, yeni bir işletim ihtiyacını dokunduğu her karar boyunca izliyor.',
    printRole: 'Devir ve araçlar',
    build(body, api) {
      body.append(el('div', { class: 'w13-grid', style: 'grid-template-columns:620px 640px;gap:20px;align-items:start' }, [
        el('div', { class: 'w13-stack w13-stack--auto', style: 'gap:12px' }, [
          cue(api, el('div', { class: 'handoff', style: 'font-size:26px;padding:14px 20px' }, [
            el('span', { class: 'muted', style: 'font-size:22px;display:block;margin-bottom:6px' }, '14. hafta bu soruyla başlıyor:'),
            HANDOFF,
          ]), 'handoff'),
          cue(api, card([title('Uygulamada'), el('p', { class: 'w13-body' }, nb(PRACTICE))]), 'in-practice'),
        ]),
        cue(api, card([title('14. haftaya taşınanlar'), el('ul', { class: 'w13-list', style: 'gap:10px' }, CARRIED.map((c) => el('li', {}, [mark('ok'), el('span', { class: 'w13-read' }, nb(c))])))]), 'carried-forward'),
      ]));
    },
    print(body) {
      body.append(el('h3', {}, '14. hafta bu soruyla başlıyor'), el('p', { class: 'handoff', style: 'font-size:20px' }, HANDOFF),
        el('h3', {}, 'Taşınanlar'), list(CARRIED), el('h3', {}, 'Uygulamada'), el('p', {}, PRACTICE));
    },
  };

  // ================================================================== Sources and terms
  const TERMS = [
    ['Aday (candidate)', 'Bir insanın ya da asistanın önerdiği, henüz kabul edilmemiş değişiklik.'],
    ['Karşı örnek', 'Sonucu gereksinimle çelişen tek bir girdi.'],
    ['Bağımsız kontrol', 'Beklenen değerinin kendi dayanağı olan kontrol; örneğin kuralın yazılı metni.'],
    ['Belirtime dayalı geliştirme (specification-driven development)', 'Taslağı kesin bir kuraldan üretmek; böylece doğrulamayı da aynı kural yönlendirir.'],
    ['Görev tanımı (task brief)', 'Amaçlanan sonuç, ilgili dosyalar, değişmez kurallar, kapsam dışı kalanlar, eldeki kontroller ve bir durma koşulu.'],
    ['Depo talimat dosyası', 'Asistanlar için incelenmiş kalıcı kurallar; işi yetkilerin sınırları içinde yönlendirir.'],
    ['Araç yetkileri ve korumalı alan (sandbox)', 'Otomatik bir adımın neyi okuyabileceğine, yazabileceğine ya da nereye erişebileceğine konan, modelin dışında uygulatılan sınırlar.'],
    ['İstem enjeksiyonu (prompt injection)', 'İçeriğin içinde yer alan ve talimat gibi davranmaya çalışan metin.'],
    ['Hedef saptırma (goal hijack)', 'Bir ajanın ulaşmaya çalıştığı sonucu başka yöne çeviren içerik.'],
    ['Uydurulmuş bağımlılık', 'Bir kod asistanının uydurduğu paket adı; bu adla herkes paket yayınlayabilir.'],
    ['Değerlendirme kümesi (evaluation set)', 'Kabul edilebilir cevapları olan vakalar; model ya da istem değiştiğinde yeniden çalıştırılır.'],
    ['Maliyet ve gecikme bütçesi', 'Otomatik bir adımın her kullanımda harcayabileceği süre ve para.'],
  ];
  const SOURCES = [
    ['S01', 'IEEE Computer Society · SWEBOK Guide V4.0a', 'https://www.computer.org/education/bodies-of-knowledge/software-engineering'],
    ['S02', 'ACM / IEEE-CS / AAAI · CS2023 final report', 'https://csed.acm.org/final-report/'],
    ['S18', 'DORA · State of AI-assisted Software Development 2025', 'https://dora.dev/dora-report-2025/'],
    ['S19', 'DORA · Balancing AI tensions (March 2026)', 'https://dora.dev/insights/balancing-ai-tensions/'],
    ['S33', 'OWASP GenAI · LLM06:2025 Excessive Agency', 'https://genai.owasp.org/llmrisk/llm062025-excessive-agency/'],
    ['S34', 'OWASP GenAI · LLM01:2025 Prompt Injection', 'https://genai.owasp.org/llmrisk/llm01-prompt-injection/'],
    ['S35', 'NIST · SP 800-218A, secure development for generative AI', 'https://csrc.nist.gov/pubs/sp/800/218/a/final'],
    ['S44', 'OWASP GenAI · Top 10 for Agentic Applications for 2026', 'https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/'],
    ['S50', 'Spracklen et al. · Package hallucinations by code-generating LLMs', 'https://arxiv.org/abs/2406.10279'],
    ['S53', 'METR · Changing the developer productivity experiment design (February 2026)', 'https://metr.org/blog/2026-02-24-uplift-update/'],
    ['S54', 'METR · Self-reported impact of early-2026 AI on productivity (May 2026)', 'https://metr.org/blog/2026-05-11-ai-usage-survey/'],
    ['S57', 'DORA · AI Capabilities Model report', 'https://dora.dev/ai/capabilities-model/report/'],
  ];
  const sources = {
    kind: 'page',
    id: 'sources',
    heading: '13. haftanın birincil kaynakları',
    lead: 'Sahnelerin arkasındaki on iki kaynak. Tam adresler PDF notlarındadır.',
    printRole: 'Terimler ve kaynaklar',
    build(body, api) {
      const half = Math.ceil(SOURCES.length / 2);
      const col = (items, name) => cue(api, card([el('ul', { class: 'w13-sources' }, items.map(([key, name2]) => el('li', {}, [
        el('span', { class: 'key' }, key), el('span', {}, name2),
      ])))]), name);
      body.append(el('div', { class: 'w13-grid', style: 'grid-template-columns:630px 630px;gap:20px;align-items:start' }, [
        col(SOURCES.slice(0, half), 'sources-1'), col(SOURCES.slice(half), 'sources-2'),
      ]));
    },
    print(body) {
      body.append(el('div', { class: 'print-columns' }, [
        el('div', {}, [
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
    week: 13,
    file: FILE,
    shortTitle: 'Hafta 13',
    wordmark: 'Campus Rooms · Yazılım Mühendisliği',
    title: 'Yapay zekâ destekli mühendislik ve hesap verebilir otomasyon',
    question: WEEK_Q,
    coverLead: '13. ders için okuma notları. Akıcı bir adayı R-02\'ye göre çalıştırıp karşı örneğini bulun; üretilen testlerin üretilen kodla neden uyuştuğunu izleyin; bir konuda susan görev tanımını açık bir soruya dönüştürün; asistanın yetkilerini göreve göre belirleyin ve onaya kanıtını ekleyin; depodaki bir notu talimat değil, içerik sayın; daha hızlı taslağı sabit bir doğrulama kapasitesiyle karşılaştırın; bir değişiklik kaydını dürüst sınırları ve uydurulmuş bir bağımlılıkla birlikte okuyun; yazılım geliştirirken yapay zekâ kullanmayı, hizmetin içinde bir model çalıştırmaktan ayırın.',
    coverNote: 'Campus Rooms kurgusal bir çalışma örneğidir. Her aday, test, not, kayıt ve akış sayısı bu ders için yazılmış kurgusal bir öğretim örneğidir; hiçbir asistan ya da model çalışmaz ve hiçbir ürün karşılaştırılmaz. Kod, Python benzeri sözde koddur.',
    pages: [
      opening,
      outcomes,
      { kind: 'scene', scene: plausibleScene },
      { kind: 'scene', scene: sharedScene },
      { kind: 'scene', scene: contextScene },
      { kind: 'scene', scene: boundedScene },
      { kind: 'scene', scene: untrustedScene },
      { kind: 'scene', scene: flowScene },
      { kind: 'scene', scene: provenanceScene },
      { kind: 'scene', scene: twoScene },
      principles,
      checks,
      handoff,
      sources,
    ],
  });
})();
