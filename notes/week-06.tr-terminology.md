# Week 06 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-06.tr.html`, `week-06.tr.js`), its fixture text (`site/assets/fixtures/tr/week-06.js`) and its student PDF (`site/pdf/week-06.tr.pdf`) follow `notes/tr-terminology.md` and the Week 3 and Week 4 tables. This file adds only the architecture and distributed-failure terms those tables lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| Booking (component) | Rezervasyon bileşeni; label: Rezervasyon | the bare word in a sentence would read as one booking |
| Identity service / mail provider | Kimlik servisi / e-posta hizmeti | |
| container (C4) / Docker container | kapsayıcı / Docker kapsayıcısı | terms list: "Kapsayıcı (C4 container)" |
| level (of a view) / system context | düzey / sistem bağlamı | "level 2" → 2. düzey |
| worker, handler | işleyici | Notification worker → Bildirim işleyicisi |
| function call / network connection | fonksiyon çağrısı / ağ bağlantısı | |
| deployable / deployment boundary | dağıtım birimi / dağıtım sınırı | |
| release | yayın | "in one release" → tek yayında |
| modular application / service per component | modüler uygulama / her bileşen bir servis | |
| handoff (between processes) | devir | |
| transaction | veritabanı işlemi (transaction) | plain *işlem* is "operation" |
| read committed / serializable | read committed / serileştirilebilir (serializable) | the first is kept as a level name |
| isolation level | yalıtım düzeyi | |
| exclusion constraint / unique key | dışlama kısıtı / benzersiz anahtar | |
| interleaving | iç içe geçme sırası | |
| invariant holds / is broken | korunuyor / bozuldu | |
| operation key | işlem anahtarı (idempotency key) | field name `operation_key` stays |
| idempotent | eş etkili (idempotent) | |
| payload / original result | içerik / ilk sonuç | |
| unknown outcome | bilinmeyen sonuç; screen message: Sonuç bilinmiyor | concept and message differ on purpose |
| requester | istekte bulunan; table head: İsteyen | |
| synchronous / asynchronous | senkron / eşzamansız (asenkron) | see Decisions |
| pending work | bekleyen iş | |
| transactional outbox | işlemsel giden kutusu; short: giden kutusu | |
| Pending / Delivered / Failed (delivery) | Bekliyor / Teslim edildi / Teslim edilemedi | |
| producer / consumer | üreten taraf / tüketen taraf | |
| web app / door display / nightly export | web uygulaması / oda kapı ekranı / gece aktarımı | the three consumers; captions shorten it to "kapı ekranı" |
| works / fails / silently wrong | çalışır / hata verir / sessizce yanlış | |
| revisit when / reconsider | yeniden ele alma koşulları / yeniden ele alınacaklar | |
| network partition | ağ bölünmesi | |

## Decisions

- **Senkron, not eşzamanlı.** *Eş zamanlı* is "concurrent" in this course; one letter space must not separate two concepts.
- **Unavailable.** A provider or database that is down: *çalışmıyor*; the answer "service unavailable": *hizmet kullanılamıyor*; the condition buttons: *Kapalı*.
- **Commit** stays as a verb phrase (*commit edildi*); the terms list explains it as *tek seferde kalıcı olması*.
- **English on purpose.** JSON names and values, field names, code and its strings, `POST /bookings`, OpenAPI, source titles. Code comments are translated.
- **Heading of scene 6** is shortened to "Rezervasyon onaylı, e-posta bekliyor: ikisi de doğru" so that it keeps one line.

## Conventions

- Suffixes are literal in the templates (Ari'nin, Ari'ye, Bo'nun, Bo'ya, N-001'i, R-04'e); a changed name or number needs them checked.
- Cue names come from the English labels: `archBox` takes the English label as `en` and stores it in `data-en`.
- Two-line database labels start 8 px lower than in English so that they clear the rim of the cylinder.
