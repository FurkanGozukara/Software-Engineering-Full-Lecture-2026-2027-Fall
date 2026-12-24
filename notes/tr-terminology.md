# Turkish edition: shared terminology for all weeks

The Turkish decks (`site/weeks/week-NN.tr.html` and `.tr.js`) and PDFs use one vocabulary. The tables of [Week 3](week-03.tr-terminology.md) and [Week 4](week-04.tr-terminology.md) hold first; this file adds the terms of the other weeks. A week's own additions and decisions are in `notes/week-NN.tr-terminology.md`. The same concept keeps one Turkish name in every week; a widely searched English term follows in parentheses once per deck, in the terms list or at its first use: "gözlemlenebilirlik (observability)".

## Course and general

| English | Turkish |
|---|---|
| software engineering / engineered system | yazılım mühendisliği / mühendislik ürünü sistem |
| depend on, rely on / dependable | güvenmek / güvenilir |
| intended outcome / intended behavior | amaçlanan sonuç / amaçlanan davranış |
| observable (behavior) | gözlemlenebilir (davranış) |
| evidence / claim / bounded claim | kanıt / iddia / sınırları belli iddia |
| confidence | güven |
| assumption / constraint / trade-off | varsayım / kısıt / ödünleşim |
| consequence / impact | sonuç / etki |
| stakeholder / requester / staff | paydaş / istekte bulunan / personel |
| lifecycle / feedback loop | yaşam döngüsü / geri bildirim döngüsü |
| system boundary / responsibility | sistem sınırı / sorumluluk |
| counterexample | karşı örnek |
| misconception | yaygın yanılgı |
| prediction / decide before the reveal | tahmin / cevabı görmeden karar ver |
| promise (user promise) | vaat (kullanıcıya verilen söz) |
| accessibility / keyboard journey | erişilebilirlik / klavyeyle kullanım |

## Requirements (Week 2)

| English | Turkish |
|---|---|
| requirement / quality requirement / business rule | gereksinim / kalite gereksinimi / iş kuralı |
| ambiguous / ambiguity | belirsiz anlamlı / anlam belirsizliği |
| elicitation / scope / open-question register | gereksinim toplama / kapsam / açık soru listesi |
| verifiable / acceptance criteria / acceptance example | doğrulanabilir / kabul ölçütleri / kabul örneği |
| verification / validation | doğrulama / geçerleme |
| traceability / traceability matrix | izlenebilirlik / izlenebilirlik matrisi |
| rationale / priority | gerekçe / öncelik |
| workload / measurement boundary | iş yükü / ölçüm sınırı |
| percentile / median / p95 | yüzdelik / medyan / p95 |

## Design and architecture (Weeks 5 and 6)

| English | Turkish |
|---|---|
| module / modularity / interface / contract | modül / modülerlik / arayüz / sözleşme |
| coupling / cohesion | bağlaşım (coupling) / uyum (cohesion) |
| dependency / dependency direction / dependent | bağımlılık / bağımlılık yönü / bağımlı olan |
| refactoring / behavior-preserving | yeniden düzenleme (refactoring) / davranışı koruyan |
| abstraction / replacement / adapter | soyutlama / yerine geçen parça / uyarlayıcı |
| decision record / design rationale | karar kaydı / tasarım gerekçesi |
| architecture / view / zoom level | mimari / görünüm / yakınlık düzeyi |
| component / process / container (C4) | bileşen / süreç / kapsayıcı |
| monolith / modular monolith / microservice | monolit / modüler monolit / mikroservis |
| deployment boundary / network boundary | dağıtım sınırı / ağ sınırı |
| concurrent / interleaving / race condition | eş zamanlı / iç içe geçme sırası / yarış durumu |
| invariant / enforce / enforcement point | değişmez kural / uygulatmak / kuralın uygulandığı nokta |
| idempotent / idempotency key | eş etkili (idempotent) / eş etkililik anahtarı |
| retry / timeout / unknown outcome | yeniden deneme / zaman aşımı / bilinmeyen sonuç |
| asynchronous / queue / eventual consistency | eşzamansız / kuyruk / nihai tutarlılık |
| backward compatible / producer / consumer | geriye dönük uyumlu / üreten taraf / tüketen taraf |

## Collaboration and testing (Weeks 7 and 8)

| English | Turkish |
|---|---|
| commit / branch / merge / merge conflict | commit / dal / birleştirme / birleştirme çakışması |
| diff / patch / history / snapshot | fark (diff) / yama / geçmiş / anlık görüntü |
| code review / reviewer / author | kod incelemesi / inceleyen kişi / değişikliği yazan |
| intent / semantic conflict / textual | niyet / anlamsal çakışma / metinsel |
| continuous integration | sürekli entegrasyon |
| reproducible / build / lock file | tekrarlanabilir / derleme / kilit dosyası |
| test / check / test case / test suite | test / kontrol / test durumu / test takımı |
| partition / boundary value | denklik sınıfı / sınır değer |
| unit / integration / end-to-end test | birim / entegrasyon / uçtan uca test |
| test oracle / expected result | test kâhini (oracle) / beklenen sonuç |
| property / property-based | özellik / özellik tabanlı |
| coverage / mutation / mutant (survived, killed) | kapsama / mutasyon / mutant (hayatta kaldı, yakalandı) |
| flaky / clock (test) / fake | kararsız / saat / sahte nesne |
| regression / test-first | gerileme (regresyon) / önce test |

## Security and delivery (Weeks 9 and 10)

| English | Turkish |
|---|---|
| asset / threat model / attacker / entry point | varlık (korunan değer) / tehdit modeli / saldırgan / giriş noktası |
| authentication / authorization / permission | kimlik doğrulama / yetkilendirme / yetki |
| trusted / untrusted / trust boundary | güvenilen / güvenilmeyen / güven sınırı |
| injection / parameterized query | enjeksiyon / parametreli sorgu |
| privacy / retention / disclosure / diagnostics | gizlilik / saklama süresi / ifşa / tanılama |
| supply chain / vulnerability / SBOM | tedarik zinciri / güvenlik açığı / yazılım malzeme listesi (SBOM) |
| fail closed / fail open | güvenli tarafta kalarak hata vermek / açık kalarak hata vermek |
| least privilege | en az yetki |
| pipeline / gate / artifact | işlem hattı / geçiş kapısı / derleme çıktısı (artifact) |
| continuous delivery / continuous deployment | sürekli teslim / sürekli dağıtım |
| deployment / release / exposure | dağıtım / yayın (sürüm yayınlama) / kullanıma açma |
| feature flag / cohort / canary / rollout | özellik bayrağı / kullanıcı grubu / kanarya yayını / kademeli yayın |
| rollback / roll forward / recovery | geri alma / ileri düzeltme / kurtarma |
| configuration / environment / digest | yapılandırma / ortam / özet değeri (digest) |
| lead time for changes / change failure rate | değişiklik teslim süresi / değişiklik hata oranı |

## Operation and maintenance (Weeks 11 and 12)

| English | Turkish |
|---|---|
| reliability / observability / telemetry | güvenilirlik / gözlemlenebilirlik / telemetri |
| service level indicator, objective (SLI, SLO) / error budget | hizmet düzeyi göstergesi, hedefi (SLI, SLO) / hata bütçesi |
| log / metric / trace / span / correlation id | günlük / metrik / iz / aralık (span) / ilişkilendirme kimliği |
| latency / distribution / tail | gecikme / dağılım / kuyruk ucu |
| hypothesis / distinguishing observation / root cause | hipotez / ayırt edici gözlem / kök neden |
| retry amplification / backoff / jitter | yeniden denemenin yükü katlaması / bekleme aralığını artırma / rastgele sapma |
| circuit breaker / shared capacity | devre kesici / ortak kapasite |
| mitigation / incident / incident response | etkiyi azaltma / olay (incident) / olay müdahalesi |
| alert / actionable / on-call | uyarı / eyleme dönüştürülebilir / nöbetçi |
| blameless / scapegoat / contributing condition | suçlamasız / günah keçisi / katkıda bulunan koşul |
| maintenance / evolution / legacy | bakım / evrim / eski sistem |
| rewrite / characterization test | baştan yazma / mevcut davranışı belirleyen test |
| expand, migrate, contract | genişlet, taşı, daralt |
| schema / migration / backfill / coexist | şema / taşıma / geriye dönük doldurma / bir arada bulunmak |
| technical debt / interest / principal | teknik borç / faiz / anapara |
| deprecation / retirement | kullanımdan kaldırma duyurusu / kullanımdan kaldırma |
| resource per useful outcome / proxy | yararlı sonuç başına kaynak / vekil gösterge |

In Week 4 *incident* is a user's support report (destek talebi); in Weeks 11 and 12 it is a service disruption: *hizmet kesintisi* where that is meant, *olay müdahalesi* for the response.

## AI-assisted engineering and the finale (Weeks 13 and 14)

| English | Turkish |
|---|---|
| AI-assisted / assistant / agent | yapay zekâ destekli / asistan / ajan |
| plausible / candidate (change) | makul görünen / aday (değişiklik) |
| prompt / context / generated output | istem / bağlam / üretilen çıktı |
| autonomy / capability / permission | özerklik / yetenek / yetki |
| prompt injection / untrusted instructions | istem enjeksiyonu / güvenilmeyen talimatlar |
| human accountability / provenance | insan sorumluluğu / köken bilgisi |
| drafting / verification effort / rework | taslak üretme / doğrulama emeği / yeniden çalışma |
| room closure / affected booking | oda kapanışı / etkilenen rezervasyon |
| in flight (request) / stale tab | işlenmekte olan (istek) / eski kalmış sekme |
| to pause (a release) / ready to expose | duraklatmak / kullanıma açmaya hazır |
| defensible / reconsider | savunulabilir / yeniden ele almak |

## Always the same

- The viewer is addressed politely in full sentences (*siz*: "düşünün", "bakın"); action labels and buttons use the bare imperative ("yeniden dene").
- *yapay zekâ* and *hâlâ* carry the circumflex. Write the sentence a Turkish lecturer would say, not the English word order.
- Rules R-01 to R-06, ids, names (Ari, Bo, Campus Rooms), file names, code, URLs and source titles stay as they are. Pseudocode stays English; its comments are translated.
- Decimal comma, en dash in ranges, `10:00–11:00`, quotes “…”, percent sign before the number (%95).
