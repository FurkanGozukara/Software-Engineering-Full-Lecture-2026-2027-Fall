# Week 13 · Turkish edition: terminology

Only what `notes/tr-terminology.md` and the Week 3 and Week 4 tables lack. Fixture text: `site/assets/fixtures/tr/week-13.js`.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| candidate (code) | aday, aday kod | terms list: "Aday (candidate)" |
| fluent explanation | akıcı açıklama | |
| shared reading / misreading / premise | ortak yorum / yanlış yorum / öncül | |
| agreement (of code and tests) | uyuşma | *uyum* is Week 5's *cohesion* |
| independent check / basis / derivation | bağımsız kontrol / dayanak / türetme | |
| claims owner U-02 (request) | U-02'yi sahip gösteriyor | |
| task brief / stop condition / non-goals | görev tanımı / durma koşulu / kapsam dışı | terms list: "Görev tanımı (task brief)" |
| policy owner / staff override | politika sorumlusu / personel ayrıcalığı | |
| variant / delegate / delegation | varyant / vekil / vekâlet | |
| boundary cases | sınır değerler | |
| bounded / broad (access) | sınırlı / geniş | "bounded task" → sınırları belli görev |
| production / production data | üretim ortamı / üretim ortamı verisi | |
| release credentials / synthetic fixtures | yayın kimlik bilgileri / yapay veriler | |
| working copy / repository | çalışma kopyası / kod deposu | *depo* alone only where the context is clear |
| sandbox / permission list | korumalı alan (sandbox) / yetki listesi | |
| tool connector / third-party code | araç bağlayıcısı / üçüncü taraf kodu | |
| unattended | insan gözetimi olmadan; başlıkta: gözetimsiz | |
| enforced outside the model | modelin dışında uygulatılan | |
| redirect / goal hijack | yönlendirme / hedef saptırma (goal hijack) | |
| instruction file | talimat dosyası | |
| toy model / constructed | basit model / kurgulanmış | *benzetim* stays *simulation* |
| self-report survey / controlled task study | öz bildirim anketi / kontrollü görev çalışması | |
| change record / reviewer / unresolved | değişiklik kaydı / inceleyen / açık konu | |
| branch (in code) | kod dalı; "vekil dalı" | *dal* alone is the Git branch |
| package registry / inventory check | paket deposu / envanter kontrolü | |
| invented dependency | uydurulmuş bağımlılık | |
| development time / runtime | geliştirme aşaması / çalışma zamanı | |
| shipped (code) | yayına alınan | *yayınlamak* is "to publish a package" |
| evaluation set / baseline (comparison) | değerlendirme kümesi / karşılaştırma temeli | the condition *baseline* stays *Başlangıç* |
| fallback / deterministic / budget | yedek yol / deterministik / bütçe | |
| specification-driven development | belirtime dayalı geliştirme | |

## Decisions

- **allowed / denied → izin var / izin yok** in this week's fixture file (shared: *izin verildi / izin verilmedi*): the ownership matrix has 146 px columns with a mark, and one wording serves table, caption and note.
- **accepted / rejected → kabul edilir / reddedilir**: what R-02 says about a duration, not a booking state.
- **Pseudocode stays English**; the docstring and the `#` comment are shown in Turkish by `commentTr()`. The comment "personel her iptali yapabilir mi?" is shortened to fit its line.
- **True / False** stay: they are the values the code returns. Counts of passing tests are written "5/5 geçiyor", so no suffix hangs on a fixture number.
- **"Most waiting" → En uzun kuyruk, "All verified" → Bitiş turu** in the scenario table (column width); the captions say it in full.
- `lower1()` keeps names only as whole words, so "Boş odaları…" is lower-cased while "Bo" is not.
- Separators the deck splits on are listed in the header of the fixture file.
- Layout changes in `week-13.tr.html` (last style block): tighter control and preset buttons, the scenario table's padding, an 18 px address in the header, and a visible × on the red mark in tables.
- PDF only: tighter check rows and tables in the scene panels, so that the status bar of page 24 is whole (the English page 24 clips it).
