# Week 12 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-12.tr.html`, `week-12.tr.js`) and its student PDF (`site/pdf/week-12.tr.pdf`) use these terms. Fixture text is translated in `site/assets/fixtures/tr/week-12.js` (keys are the exact English fixture strings; the English values stay the logic, the lookups and the cue names). The shared tables (`tr-terminology.md`, Weeks 3 and 4) carry over; only new terms are listed.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| Handler / Booking handler | İşleyici / Rezervasyon işleyicisi | suffixes with an apostrophe: "İşleyici'deki" |
| Policy interface / Storage adapter | Politika arayüzü / Depolama uyarlayıcısı | component names with a capital |
| UI messages / notification handoff | Arayüz mesajları / Bildirim devri | |
| accepted / rejected (a length) | kabul / ret | table cells; in sentences *kabul ediliyor / reddediliyor* |
| defect / bug fix | kusur / hata düzeltmesi | |
| characterization test | mevcut davranışı belirleyen test | English in the terms list only |
| extraction / rewrite | ayırma / baştan yazma | |
| change surface | değişiklik yüzeyi | |
| to re-establish | yeniden kanıtlanacak | |
| promise | vaat | "her vaadin", "vaadi bozan" |
| reader / writer / consumer | okuyucu / yazan taraf / tüketen taraf | *yazıcı* would read as printer |
| expand / migrate / contract | genişlet / taşı / daralt | nouns: genişletme, taşıma, daraltma |
| data transition / backfill | veri geçişi / geriye dönük doldurma | |
| record forms old / both / new only | Eski / İkisi / Salt yeni | see Decisions |
| ok / fails / ok if derived | okur / okuyamaz / türeterek okur | matrix cells |
| destructive step | geri dönüşsüz adım | |
| backup job / restore / test restore | yedekleme görevi / geri yükleme / deneme geri yüklemesi | |
| recovery point / later writes | kurtarma noktası / sonraki yazmalar | |
| rollback | geri alma | |
| shortcut / debt item | kestirme çözüm / borç kalemi | |
| interest / trigger / repayment / revisit | faiz / tetikleyen / geri ödeme / yeniden ele alma | |
| exposure / authorization flaw | maruz kalma / yetkilendirme kusuru | |
| reversibility | geri alınabilirlik | |
| retirement / deprecation | kullanımdan kaldırma / kullanımdan kaldırma duyurusu | |
| observation window | gözlem penceresi | |
| fallback / fallback period | geri dönüş yolu / geri dönüş süresi | |
| room door display | oda kapı ekranı | |
| availability | uygunluk | |
| freshness contract / stale | güncellik sözleşmesi / bayat | |
| resource proxy | kaynak vekil göstergesi | short: vekil gösterge |
| embodied emissions | gömülü emisyonlar | |
| evolution record | evrim kaydı | |
| Completed / Pending / Uncertain | Tamamlandı / Bekliyor / Belirsiz | |

## Decisions

- **"New only" is *salt yeni*.** *Yalnızca yeni* can be read as "only the new one"; the full form is "salt yeni biçimli kayıt".
- **Test and kontrol.** Scene 1 is about one characterization *test*; the four behavior checks of Scene 2 are *kontrol*.
- **Kept in English:** field names (`id`, `room`, `owner`, `start`, `end`, `durationMinutes`), code, `assistant-instructions.md`, source titles.
- **Chips are inline-flex.** An apostrophe suffix straight after a rule id shows a gap, so a noun follows the id: "R-02 ve R-01 kurallarının".
- **Sentences do not start with a field name** where the code capitalizes the first letter ("artık durationMinutes yazma").
- **The stale instruction line** is written as `end = start + durationMinutes`, so that it stays on two lines.
- **One layout change in the week file:** the first column of the restore evidence grid is 740px instead of 680px.
