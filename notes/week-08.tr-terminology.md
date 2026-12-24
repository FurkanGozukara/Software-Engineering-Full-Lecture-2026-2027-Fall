# Week 08 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-08.tr.html`, `week-08.tr.js`), its fixture strings (`site/assets/fixtures/tr/week-08.js`) and its student PDF (`site/pdf/week-08.tr.pdf`) follow `notes/tr-terminology.md` and the Week 3 and Week 4 tables. Only the terms and decisions those tables lack are listed here.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| Accepted / Rejected (what a comparison answers) | Kabul / Ret | the state of a booking stays *Reddedildi* |
| passes / fails (a check) | geçiyor / başarısız | |
| holds / fails (a property) | sağlanıyor / ihlal ediliyor | |
| run (of a check) / five passes | koşum / beş geçiş | "Run 3" → 3. koşum; the button Run is *çalıştır* |
| comparison / predicate / operator | karşılaştırma / koşul / işleç | |
| boundary, edge, limit / endpoint | sınır / uç değer | the value itself is the *uç değer* |
| test scope / component check / journey check | test kapsamı / bileşen kontrolü / yolculuk kontrolü | |
| contract check / contract mismatch | sözleşme kontrolü / sözleşme uyuşmazlığı | |
| test double / controlled double | test dublörü / denetimli dublör | *sahte nesne* only for "a mock that returns the desired value" |
| handler / Policy / Storage / Notification provider | rezervasyon işleyicisi / Politika / Depolama / Bildirim sağlayıcısı | boxes of the scope map |
| scripted check / exploration / exploratory testing | betikli kontrol / keşif / keşif testi | |
| usability study | kullanılabilirlik çalışması | |
| helper / shared helper | yardımcı fonksiyon / ortak yardımcı | |
| self-confirming check / independent check | kendini doğrulayan kontrol / bağımsız kontrol | |
| misreading / reading (of a rule) | yanlış okuma / okuma | |
| assertion | assert ifadesi | the keyword of the code on screen |
| strict overlap / touch / adjacent | kesin çakışma / değmek / bitişik | |
| replay / sequence / candidate booking | yeniden oynatmak / dizi / aday | |
| shrink, shrinking | küçültmek, küçültme (shrinking) | also the second debugging move |
| fuzzer / fuzzing / malformed text | fuzz aracı / fuzzing / biçimi bozuk metin | |
| equivalent change / mutation score | eşdeğer değişiklik / puan | |
| wall clock / fixed clock | sistem saati / sabit saat | |
| injected failure | kasıtlı hata | not *enjeksiyon*, which is Week 9's injection |
| Denied (cancellation) | İzin yok | |
| reproduce / one hypothesis / confirm / recheck | yeniden üret / tek hipotez / doğrula / yeniden kontrol | |
| static analysis / dynamic check | statik analiz / dinamik kontrol | |
| precondition / postcondition | ön koşul / son koşul | |

Kept in English on purpose: all code and its values (`True`, `False`, `"Confirmed"`, `"ninety"`, `FakeProvider`), *fuzzing* and *mutant*, tool names, the source titles S01 to S64, URLs, scene ids in links, and the self-check errors. Comments inside the code are translated.

## Decisions

- **Kabul / Ret** are nouns, so one word fits the result bins, the tables and sentences ("R-02 ise kabul diyor").
- **Test oracle → test kâhini (test oracle)**, explained where it first appears as *beklenen sonucun dayanağı*.
- **Check → kontrol, test → test**, as in the English deck; *test takımı* is the suite and *test durumu* the case.
- **Failure → hata** for a provider or notification, **başarısızlık** for a check or a generated run.
- The prediction text of the rail is set slightly smaller in `week-08.tr.html` (question 23 px, options 20 px), because the Turkish questions are longer.

## Conventions

- Counts are written as fractions: "2 of 2" → 2/2, "1 of 1 checks passed" → 1/1 kontrol geçti.
- Delays use the decimal comma (1,2 sn); the raw input `45.5` keeps its point, because it is what the user typed.
- Suffixes on rule ids and values are fixed text (R-02’ye, R-03’ün, R-04’ü, 120’nin, 10:00’da). Recheck them if those values change.
