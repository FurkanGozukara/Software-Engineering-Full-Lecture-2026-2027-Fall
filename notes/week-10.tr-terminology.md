# Week 10 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-10.tr.html`, `week-10.tr.js`) and its student PDF (`site/pdf/week-10.tr.pdf`) use these terms. Fixture text is translated in `site/assets/fixtures/tr/week-10.js`; the English values stay the logic, the cue names and the self-checks. `notes/tr-terminology.md` and the Week 3 and Week 4 tables carry over unchanged; this file adds only what they lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| badge | rozet | "All checks passed" → Tüm kontroller geçti |
| gate (after the first mention) / artifact (after the first mention) | kapı / çıktı | full terms once: geçiş kapısı, derleme çıktısı (artifact) |
| scope of a check | kontrolün kapsamı | |
| shared main line | ortak ana hat | |
| revision 1 / one revision | 1. revizyon / tek revizyon | |
| static / focused / broader checks | statik / odaklı / kapsamlı kontroller | |
| artifact recording / release decision | çıktı kaydı / yayın kararı | gate names |
| blocked / not reached / not released | engellendi / ulaşılmadı / yayınlanmadı | gate results |
| nightly run / variant | gece çalıştırması / varyant | "nightly variant" → gece varyantı |
| lane | şerit | |
| production | üretim (ortamı) | |
| promote / promotion | (üretime, bir sonraki ortama) taşımak / ortama taşıma | |
| lock / lock L1 | kilit / L1 kilidi | |
| provenance / producer | köken bilgisi / üreten | |
| verification run / trusted release path | doğrulama çalıştırması / güvenilen yayın yolu | the two build identities |
| secret / secret reference | gizli bilgi / gizli bilgi referansı | "release secrets" → yayına ait gizli bilgiler |
| opt in / opt-in cohort | gönüllü olmak / gönüllü grup | cohort in short labels: grup |
| exposed to nobody | hiç kimseye açık değil | table row *Kullanıma açık*: hiç kimseye, kullanıcıların %5'ine |
| flag record / retirement condition | bayrak kaydı / kaldırma koşulu | |
| rebook / recurring booking | yeniden rezervasyon / yinelenen rezervasyon | |
| prerequisite | önkoşul | |
| compatibility-preserving transition | uyumluluğu koruyan geçiş | |
| reconciliation / correction notice | uzlaştırma / düzeltme bildirimi | |
| deployment frequency | dağıtım sıklığı | |
| change lead time | değişiklik teslim süresi | Week 4: lead time → teslim süresi |
| change fail rate | değişiklik hata oranı | |
| deployment rework rate | dağıtımda yeniden çalışma oranı | Week 4: rework → yeniden çalışma |
| failed deployment recovery time | başarısız dağıtımdan kurtarma süresi | |
| window / record splitting | pencere / kayıtta bölme | |
| representative check / week-view search | temsil edici kontrol / haftalık görünüm araması | |
| request mix | istek karışımı | |
| release record / stop condition | yayın kaydı / durdurma koşulu | |

Kept in English on purpose: ids (CH-01, A-101, D07, L1, r7, v2.1), `AUTHZ_MODE` with its values `enforce` and `log-only`, `quick_rebook`, the field names `start`, `end`, `duration_minutes`, the pseudocode with its return strings, *push*, *commit* and *linter*, product names, source titles and URLs, and the self-check error messages.

## Decisions

- **Incident → olay (incident)**, as in the shared table; Week 4's *destek talebi* names a user's report.
- **log-only** is explained where it acts: "izin verildi, yalnızca günlüğe yazıldı".
- **DORA names**: the original English names appear once, in the source line of scene 6.
- **Matrix of scene 4**: A-101 stands in the card title, not in the row label, so that the table clears the status bar.
- `quick_rebook` in an upper-cased card title sits in a `lang="en"` span; otherwise it would become QUİCK_REBOOK.

## Conventions

- **Percentages**: `%5`, decimal comma. `POSS` in `week-10.tr.js` holds the suffixes %5'ine and %50'sine and throws for an unknown share. Literal suffixes to recheck if those values change: %5'lik, %50'lik, %5'i, %2'sinden, v1'e, v1'in, v2'nin.
- **Separators** that the deck splits on are kept in the fixture strings; the header of `tr/week-10.js` lists them.
