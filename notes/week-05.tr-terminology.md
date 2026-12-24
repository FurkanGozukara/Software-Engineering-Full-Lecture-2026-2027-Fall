# Week 05 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-05.tr.html`, `week-05.tr.js`) and its student PDF (`site/pdf/week-05.tr.pdf`) use these terms. Fixture text is translated in `site/assets/fixtures/tr/week-05.js` (keys are the exact English fixture strings; the English values stay the logic, the cue names and the self-checks). The shared tables (`notes/tr-terminology.md` and the Week 3 and Week 4 files) carry over unchanged; this file lists only what they lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| Browser UI / Booking Handler / Reminder | Tarayıcı Arayüzü / Rezervasyon İşleyicisi / Hatırlatıcı | component names of this week, capitalized, apostrophe before suffixes: Rezervasyon İşleyicisi'nin |
| Design A / Design B | Tasarım A / Tasarım B | |
| rule holder / copy of a rule | kuralı tutan bileşen / kural kopyası | |
| must edit / recheck / unaffected | düzenlenmeli / yeniden kontrol / dokunulmayan | the three groups of change impact |
| edit site | düzenleme yeri | |
| change impact | değişikliğin etkisi | |
| inconsistent decisions / disagreement | tutarsız kararlar / tutarsızlık | |
| email provider | e-posta hizmeti | *sağlayıcı* is kept for the vendor of a managed service (scene 7) |
| reason to change | değişme nedeni | |
| over-split | fazla ayrılmış; fazla bölmek | |
| at the edges (effects) | kenarlarda | storage, clock and email around the pure decision |
| plugged in (an implementation) | takılı; takılmak | picture of a socket |
| failure behavior | hata davranışı; hata durumunda ne olacağı | |
| raise an exception | istisna fırlatmak | |
| at least once / one attempt | en az bir kez / bir deneme | |
| replacement (Mail B) | yerine geçen (parça) | |
| shape (of a value, of a row) | biçim | "Shape is one claim" → Biçim yalnızca bir iddiadır |
| permission (as evidence) / domain rules | yetki / alan kuralları | |
| source view / runtime view | kaynak kod görünümü / çalışma zamanı görünümü | solid arrows → düz oklar, dashed → kesikli oklar |
| depends on / implements / calls (arrow labels) | bağımlı / gerçekleştirir / çağırır | |
| database client | veritabanı istemcisi | |
| encapsulation | kapsülleme | |
| extract a function | fonksiyon çıkarmak | |
| replay (the examples) | yeniden çalıştırmak | |
| slip | küçük hata | |
| boundary example | sınır değer örneği | |
| general rules framework / rules engine | genel bir kural çatısı / kural motoru | |
| rule registry | kural kayıt mekanizması | |
| indirection | dolaylılık | |
| build, reuse, buy | geliştirmek, yeniden kullanmak, satın almak | chip: Geliştir, kullan, al |
| managed service / maintained library | yönetilen hizmet / bakımı süren kütüphane | |
| data portability / exit cost | veri taşınabilirliği / çıkış maliyeti | |
| maintainer | bakımcı | |
| alternatives considered / consequences | düşünülen alternatifler / sonuçlar | record sections, with Bağlam and Karar |
| revisit when / revisit trigger | ne zaman yeniden ele alınır / yeniden ele alma koşulu | status: Yeniden ele alınmalı |

## Decisions

- **Return values stay English in code and contracts** (Confirmed, Rejected, Unavailable, Queued, Failed, None). The three result kinds show both names once: "Confirmed · Onaylandı". What a person sees on a screen is Turkish.
- **Searched English names appear once in parentheses**, at the first definition and in the terms list: bağlaşım (coupling), uyum (cohesion), yeniden düzenleme (refactoring), kapsülleme (encapsulation), uyarlayıcı (adapter).
- **`utilities.py` and Utilities stay English**, being a file and a module name. In headings that the style sheet sets in capitals the text says *ortak modül*, and the column head *Mail A* keeps its own case: Turkish capitals would write UTİLİTİES and MAİL.
- **No component count in scene 2.** The English caption says seven components for Design A, whose graph draws six; the Turkish says "Campus Rooms bileşenleri".
- **Week 6 question** is word for word the one of `week-06.tr.js`; the item carried from Week 4 is word for word the one of `week-04.tr.js`.
- **e‑posta** has a non-breaking hyphen in the delivery promise and in the screen message, so that it never breaks after "e-".
