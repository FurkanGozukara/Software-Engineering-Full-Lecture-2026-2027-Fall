# Week 09 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-09.tr.html`, `week-09.tr.js`) and its student PDF (`site/pdf/week-09.tr.pdf`) use the shared table (`notes/tr-terminology.md`) and the tables of Weeks 3 and 4. Fixture text is in `site/assets/fixtures/tr/week-09.js`. This file holds only what those tables lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| control (security) / mitigation of a threat | önlem | *kontrol* stays the word for *check*; see Decisions |
| identity assertion | kimlik beyanı | kept apart from *iddia* (claim) and *bildirim* (notification) |
| identity provider / notification provider | kimlik sağlayıcı / bildirim sağlayıcısı | as in Weeks 1 and 8; the mail provider stays "E-posta hizmeti" |
| authority (what the service relies on) | esas alınan | "Authority comes from" → Esas alınan |
| booking id, request id (in prose) | rezervasyon numarası, istek numarası | short label: rezervasyon no; see Decisions |
| false cancellation / data disclosure / denied service / misleading state | haksız iptal / verilerin ifşası / hizmet dışı kalma / yanıltıcı durum | the four outcomes of scene 1 |
| retry storm / reconciliation | yeniden deneme fırtınası / karşılaştırıp eşitleme | |
| trusted enforcement | güvenilen tarafta uygulatma | |
| denied / allowed (diagram chip) | izin yok / izin var | elsewhere *izin verilmedi / izin verildi* |
| validation (of input) / domain | girdi doğrulama / beklenen küme | *geçerleme* is the V&V sense of Week 2 |
| instruction / joined into / passed as a value | talimat / talimata eklemek / değer olarak aktarmak | |
| parameterized operation | parametreli işlem | |
| support (team, role) / log (verb) | destek ekibi, destek rolü / günlüğe yazmak | |
| stack trace | yığın izi | |
| personal data / pseudonymous / anonymous | kişisel veri / takma adlı / anonim | |
| access control | erişim denetimi | also in A01:2025 *Bozuk erişim denetimi* |
| direct / transitive dependency | doğrudan / dolaylı bağımlılık | |
| inventory / signature / release key | envanter / imza / yayın anahtarı | |
| release (the shipped version) / to ship | (yayınlanan) sürüm / yayınlamak | *yayın* stays the act |
| controlled inputs | denetimli girdiler | |
| advisory / exposure (to a vulnerability) | güvenlik duyurusu / etkilenme | |
| secret / secret store / revoke and rotate | gizli bilgi / gizli bilgi kasası / iptal edip yenilemek | |
| Cyber Resilience Act | Siber Dayanıklılık Yasası | English name in parentheses |
| blanket rule | her duruma tek kural | |
| implementation checks / release integrity / operation | geliştirme kontrolleri / yayın bütünlüğü / işletim | lifecycle stages |
| scanner | tarama aracı | |
| delegation / to act on behalf of | vekâlet / adına işlem yapmak | |

## Decisions

- **Security control → önlem.** The deck uses *check* and *control* side by side; two words keep "Which control stops it?" apart from "Which check ran?".
- **Booking id → rezervasyon numarası.** *Kimlik* means identity throughout this week, so "rezervasyon kimliği" would blur the point of scenes 1 and 2.
- **The made-up storage language of scene 4 is Turkish** ("rezervasyonları bul: oda = ?", "C101 ya da herhangi bir oda"). It is an invented readable language, not code of the course's pseudocode; in English a reader could not see the text turn into an instruction. The Python-like snippets stay English and only their comments are translated.
- **OWASP category names** show a Turkish name with the official English name beside it; the scene says that the Turkish names belong to this lecture. Ids (A01:2025, V8.2.2) are unchanged.
- **Trust boundary label**: `.w9-bound text` starts at the left edge in the Turkish HTML, clear of the dashed line.

## Conventions

- `week-09.tr.js` splits the assistant's note at "Bunu okuyan asistana not" (`NOTE_MARK`) and colours everything after the first space of the search text; both are kept in the fixture translation.
- Suffixes written after template values assume the current fixtures: Ari’nin, Ari’ye, Bo’nun, Bo’ya, Bo’dan, U-01’e, R-03’ün, R-03’e, 09:00’da, 10:00’dan. Ids otherwise take a noun ("B-001 rezervasyonunu", "U-02 kullanıcısının").
- Dates and spans: 13 Kasım 2026, 11 Aralık 2027, `10:00–11:00`.
