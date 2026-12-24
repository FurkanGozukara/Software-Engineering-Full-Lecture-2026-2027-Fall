# Week 14 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-14.tr.html`, `week-14.tr.js`) and its student PDF (`site/pdf/week-14.tr.pdf`) follow `notes/tr-terminology.md` and the Week 3 and Week 4 tables. Fixture text is translated in `site/assets/fixtures/tr/week-14.js`; the English values stay the logic (the loss marks of scene 1, the Yes/No marks of scene 2, expected against candidate in scene 4, the check results of scene 5). This file holds only what those tables lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| affected / marked affected | etkilendi / etkilendi olarak işaretli | the state name stays *etkilendi*; the people and bookings are *etkilenen* |
| affected cue | etkilendi uyarısı | the on-screen notice of B-002; *bildirim* is the e-mail (R-04) |
| owner message / notice | sahibe bildirim / bildirim | |
| to record / withdraw a closure | kapanışı kaydetmek / geri çekmek | *geri almak* is rollback and undo |
| closure variant | kapanışın değişik hâli | the comparison-only [13:00,15:00) |
| policy owner / release owner / architecture lead | politika sorumlusu / yayın sorumlusu / mimari sorumlusu | *sahip* is the owner of a booking |
| Booking (component) | Rezervasyon Servisi; in the part lists *Rezervasyon* | with Politika, Arayüz, Bildirim, Oda Kataloğu, Depolama |
| friendly case | olağan örnek | as *olağan akış* in Week 4; the matrix column "Case" is *Örnek* |
| in flight (matrix row, preset) | İşlenmekte | |
| pass / fail (a check) | geçti / başarısız | *kaldı* also means "remained" |
| function check | işlev kontrolü | |
| small cohort / cohort owners | küçük (kullanıcı) grubu / gruptaki sahipler | |
| independent result / observation after exposure | bağımsız sonuç / açıldıktan sonra gözlem | items of the decision record |
| to escalate | üst kademeye taşımak | tag: *Üste taşı* |
| who bears the consequence | sonucun bedelini kim öder | |
| change surface / operational boundary / authority | değişiklik yüzeyi / işletim sınırı / karar yetkisi | criteria of scene 6 |
| one deployable / network hop / failure modes | tek dağıtım birimi / ağ geçişi / arıza türleri | |
| revisit trigger | yeniden ele alma koşulu | as in Weeks 5 and 6 |
| displaced work / exit cost / continuing support | geri plana itilen iş / çıkış maliyeti / süren destek | Week 4 |
| decision narrative / account | karar anlatısı / anlatı | |
| the claim narrows, widens | iddia daralır, genişler | |
| carries over / asked again | taşınır / yeniden sorulur | headings: *Taşınanlar*, *Yeniden sorulanlar* |
| reasoning pattern / move | akıl yürütme düzeni / adım | |
| reading copy | PDF notları | |

## Decisions

- **Quoted principles.** The six course principles of scene 7 use the wording of the Turkish decks of Weeks 1, 2, 7, 10 and 13; when one of those decks changes, change the entry in `tr/week-14.js` too. The two revisit triggers use the wording of DR-001 and DR-002 in Weeks 5 and 6.
- **Promise.** *Vaat* for the general concept; *söz* where someone gives or keeps it ("yeni söz vermeyi durdur", "Bo'ya verilen söz").
- **Enforcement point.** Written out as *kuralın uygulandığı nokta*; *uygulama noktası* would read as "application point".
- **Interval convention.** *Aralık gösterimi*, written `[başlangıç,bitiş)`; the values stay `[13:00,17:00)`.
- **Scene references** are ordinals everywhere, in tags too: "4. sahne", "1–5. ve 8. sahneler". Quoted scene ids of other weeks (`two-confirmations`, ...) stay.

## Conventions

- Literal suffixes assume the current fixture values: Ari'nin; Bo'nun, Bo'ya; S-01'in; B-002'ye; C101'in; A-111'i. Elsewhere a noun carries the suffix ("B-002 rezervasyonuna", "A-110 kontrolleri").
- Separators the deck splits on are kept: the first `:` of `compatibility` and of the adjacent-case outcome, `: ` and the ending " görünüyor" in the notice-failure rows, the lead-in "Duyulan: " in the keyboard journey, "Bo: " in the closing line, and the `;` of the matrix note.
- `lc()` and `upper1()` use the Turkish locale; the id pattern also protects "14. hafta" and "4. sahne" from a line break.
- Column widths changed in the Turkish deck only: the treatment table (scene 1) and the option table (scene 6).
