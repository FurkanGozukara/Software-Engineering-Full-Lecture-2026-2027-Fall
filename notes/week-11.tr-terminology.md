# Week 11 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-11.tr.html`, `week-11.tr.js`) and its student PDF (`site/pdf/week-11.tr.pdf`) follow `notes/tr-terminology.md` and the tables of Weeks 3 and 4. Fixture text is in `site/assets/fixtures/tr/week-11.js`. This file adds only the terms and decisions those tables lack.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| eligible event / eligible (request) | kapsamdaki olay / kapsamda | *uygun* already means "available" |
| excluded | kapsam dışı | |
| good event / bad event | iyi olay / kötü olay | |
| population / denominator / observation window | sayılan olaylar (kapsam) / payda / gözlem penceresi | |
| burn rate | tüketim hızı (burn rate) | "burn rate 2" → tüketim hızı 2 |
| fresh window / displayed (observed) window | yeni pencere / gösterilen (gözlenen) pencere | |
| conflict rejection / overlap confirmation | çakışma reddi / çakışan rezervasyona onay | |
| health check | sağlık kontrolü | |
| dataset A / synthetic | A veri kümesi / yapay | |
| nearest-rank p95 | en yakın sıra yöntemiyle p95 | `sorted[ceil(0.95 × 20) − 1]` is code and keeps its point |
| correlated incident packet | ilişkilendirilmiş gözlem paketi | |
| redacted (log) | (hassas alanlardan) arındırılmış | |
| storage pool / storage wait / storage write | depolama havuzu / depolama beklemesi / depolama yazması | trace spans are translated; field names (`pool_waiting`, `level=warn`) stay |
| profile (execution) | profil | |
| supported / ruled out / narrowed / open | desteklendi / elendi / daraltıldı / açık | verdicts |
| scan / index | tarama / indeks | |
| attempt / original / retry | deneme / ilk deneme / yeniden deneme (yeni deneme) | |
| naive / bounded retries | denetimsiz / sınırlı yeniden deneme | |
| duplicate (effect) | mükerrer (etki, işlem) | |
| circuit open / closed | devre açık / kapalı | as in electrical engineering |
| served / drains / toy model | işlenen / kuyruk boşalır / basitleştirilmiş model | |
| admission control / load shedding | kabul denetimi / yük atma | |
| operation key (Week 6) | işlem anahtarı | as in the Week 6 deck |
| detect, assess, mitigate, verify, communicate, investigate | tespit et, etkiyi değerlendir, etkiyi azalt, düzelmeyi doğrula, bilgilendir, araştır | the six stages |
| mitigation (the chosen measure) | önlem | the activity is *etkiyi azaltma* |
| exposure rollback | yeni özelliği kullanıma kapatma | code rollback → kodu geri alma |
| graceful degradation | kontrollü işlev azaltma | |
| incident coordinator / operator / communicator | müdahale koordinatörü / operatör / iletişim sorumlusu | |
| noisy alert / to page | gürültülü uyarı / nöbetçiyi çağırmak | |
| corroborating windows | birbirini doğrulayan pencereler | |
| causal timeline / safeguard | neden zinciri / koruma önlemi | |
| follow-up / owner role | takip eylemi / sorumlu rol | |
| representative workload | gerçeği temsil eden iş yükü | |

## Decisions

- **Incident → kesinti** in running text (the shared rule), *olay müdahalesi* for the response; *olay* alone is always the counted event (iyi olay, kötü olay) or a log event.
- **Tail → kuyruk ucu**, never *kuyruk*, which is the request queue in Scenes 3 to 5. Scene 2 explains it once as "en yavaş yanıtlar".
- **Failure → arıza** in the central question and the diagnosis scenes, *hata* for an error response or a wrong result.
- The central question is the Week 10 handoff, and the handoff is the Week 12 question, both word for word as in those Turkish decks.
- Seconds are written *sn* in labels, tables and captions; *saniye* where the sentence has room. Thousands take a point (2.400 ms), decimals a comma (3,5 gün); the shared histogram table prints "1,100", so the deck rewrites that cell for display.
- Two layout changes in `week-11.tr.js`: the proportion bar segments are wider for "zaman aşımı" and "sunucu hatası", and stage names of Scene 6 may take two lines.
- **Case suffixes** written after a template value assume the current fixtures: `%99'u`. Recheck it if the objective changes.
