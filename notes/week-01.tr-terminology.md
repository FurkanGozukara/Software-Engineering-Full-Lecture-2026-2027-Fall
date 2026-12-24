# Week 01 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-01.tr.html`, `week-01.tr.js`) and its student PDF (`site/pdf/week-01.tr.pdf`) use these terms. Fixture text is translated in `site/assets/fixtures/tr/week-01.js` (keys are the exact English fixture strings; the English values stay the logic, the cue names and the self-checks). The terms of `notes/tr-terminology.md` and of the Week 3 and Week 4 tables carry over unchanged; this file adds only what they lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| false promise / honest rejection | asılsız vaat / dürüst ret | scene 1 cards |
| double booking | çifte rezervasyon | |
| shared booking decision | ortak rezervasyon kararı; card title: ortak karar | |
| rule broken / rule kept | ihlal / korundu | "R-01 ihlali", "R-01 korundu" |
| context map / stakeholder map | bağlam haritası / paydaş haritası | |
| identity assertion | kimlik beyanı | |
| asks / vouches / reports | ister / kefil olur / bildirir | arrow chips in scene 2 |
| campus identity / sign-in provider | kampüs kimliği / oturum açma sağlayıcısı | |
| room facts / reference data | oda bilgileri / referans verisi | |
| facilities registry | tesis envanteri | *kayıt sistemi* would repeat "oda kayıtları" |
| notification delivery | bildirim teslimi | |
| step-free access | basamaksız erişim | |
| polished screen / corrected screen | şık ekran / düzeltilmiş ekran | |
| focus ring / screen reader / live region | odak halkası / ekran okuyucu / canlı bölge | |
| condition of acceptance / example assumption | kabul koşulu / örnek varsayım | |
| quality attribute / product quality characteristic | kalite özelliği / ürün kalitesi karakteristiği | |
| functional suitability / performance efficiency / interaction capability | işlevsel uygunluk / performans verimliliği / etkileşim yeteneği | ISO/IEC 25010:2023 names |
| reliability / security / maintainability | güvenilirlik / güvenlik / bakım yapılabilirlik | ISO/IEC 25010:2023 names |
| recoverability / change effort | kurtarılabilirlik / değişiklik eforu | |
| Need, Model, Implementation, Checks, Release, Operation, Revision | İhtiyaç, Model, Geliştirme, Kontroller, Yayın, İşletim, Revizyon | the seven stages; see Decisions |
| defect / failure | kusur / hata | |
| incident / incident handling / incident timeline | olay / olayın ele alınması / olay zaman çizelgesi | see Decisions |
| requirements conversation / integration check | gereksinim görüşmesi / entegrasyon kontrolü | |
| conveyor | taşıma bandı | |
| workload / counterexample | iş yükü / karşı örnek | |
| engineering shortcut | mühendislik kestirmesi | |
| minimal diagnostic record | en az bilgi içeren tanılama kaydı; card title: en az bilgili tanılama kaydı | |
| data exposure | verilerin ifşası | |
| representation | gösterim | |
| requirement card / dependency graph / test table / release path | gereksinim kartı / bağımlılık grafiği / test tablosu / yayın yolu | course map tiles |
| automated assistant | otomatik asistan | |

## Decisions

- **Revizyon.** The seventh stage is *Revizyon*, because *Gözden geçirme* touches the edges of its node and is Week 4's word for *inspect*.
- **Olay.** The scene 5 card is an operational incident, so it is *olay*. Week 4's *destek talebi* names an incoming support item, which is another thing.
- **Sonraki değişim.** *Future change* in scene 7 is *Sonraki değişim*; *Gelecekteki değişim* runs over its box.
- **Handoff sentence.** "Make room booking fair and easy." is "Oda rezervasyonu adil ve kolay olsun.", word for word as in Week 2.
- **Log fields.** `request_id` and `room_id` stay as identifiers; the other field names are translated.
- **Label position.** "onay mesajı" in scene 2 sits 80 units to the right of the arrow's middle, beside the X mark of the unavailable state.
- **Suffixes.** Suffixes on names and values are written out (Ari'nin, Ari'ye, C101'i, 10:00'da, R-01'i, R-04'e). Check them again when a fixture value changes.
