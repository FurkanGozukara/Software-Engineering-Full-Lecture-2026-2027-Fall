# Week 02 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-02.tr.html`, `week-02.tr.js`) and its student PDF (`site/pdf/week-02.tr.pdf`) use these terms. Fixture text is translated in `site/assets/fixtures/tr/week-02.js` (keys are the exact English fixture strings; the English values stay the logic, the cue names and the self-checks). The shared tables carry over unchanged; this file adds only what they lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| register / requirements register | liste / gereksinim listesi | *kayıt* is a stored record in this course |
| statement / need | ifade / ihtiyaç | "ifadeyle uyuşmuyor" |
| match / mismatch | uyuşuyor / uyuşmuyor | noun: *uyuşmazlık* |
| Rule R-02 | Kural R-02 (card label) · R-02 kuralı (in a sentence) | |
| example assumption | örnek varsayım | tag beside a rule |
| simulated observation | kurgusal gözlem | |
| accepted / rejected | kabul / ret in lists and tables · kabul edildi / reddedildi on the screen | |
| 30 through 120 minutes inclusive | sınırlar dâhil 30–120 dakika | the exclusive code: "kodda 120 hariç" |
| vague | muğlak | *anlam belirsizliği* stays for ambiguity |
| confident (wording, reading) | iddialı ifade / kendinden emin okuma | |
| fact · stated / assumption · inferred | olgu · söylendi / varsayım · çıkarım | |
| deferred / omitted | ertelendi / atlandı | a dated decision against an accident |
| guest / external visitor | misafir / dış ziyaretçi | two different people in scene 2 |
| first come, first served | ilk isteyen alır | |
| per-user weekly limit | kişi başına haftalık sınır | |
| draft / candidate | taslak / aday | candidate A → A adayı |
| temporary variant / canonical rule | geçici varyant / asıl kural | |
| malformed interval | biçimi bozuk aralık | |
| solution (not a requirement) | çözüm | |
| nearest rank | en yakın sıra yöntemi | the formula `sorted[ceil(0.95 × n) − 1]` stays |
| tail (of a distribution) | kuyruk ucu | |
| numerical / categorical acceptance | sayısal / kategorik kabul | |
| reachable / understandable | ulaşılabilir / anlaşılır | |
| performance efficiency / interaction capability | performans verimliliği / etkileşim yeteneği | ISO/IEC 25010:2023 names; English in parentheses |
| coverage | kapsama | *kapsam* is scope |
| delegated cancellation | devredilen iptal | |
| needs review / unchanged | gözden geçirilmeli / değişmedi | matrix marks |
| current / stale | güncel / eskimiş | state of a linked example or check |
| rule change / wording correction | kural değişikliği / ifade düzeltmesi | |
| urgency / consequence of waiting | aciliyet / beklemenin sonucu | |
| closure | kapanış | "Yarın kapanış" is the condition name |
| authenticated requester (R-03) | kimliği doğrulanmış kişi | *istekte bulunan* after a participle is misread |

## Decisions

- **The six-word sentence.** "Make room booking fair and easy." is "Oda rezervasyonu adil ve kolay olsun."; it has six words because the deck counts them.
- **Verification and validation** carry their English names in parentheses at the pair of questions and in the terms list, since the Turkish names are easily swapped.
- **Code** stays English; only the docstrings are translated.
- **Numbers.** Thousands take a point (1.100 ms), also in the value table under the chart; the chart axis has none.
- **Case.** Helpers use the Turkish locale (i/İ, ı/I); an English word in an upper-case card title is marked `lang="en"` so that it keeps a dotless I.
- **Fixture separators** that the deck splits on (`;` and `: `) are kept in the Turkish strings.
