# Week 07 · Turkish edition: terminology

The Turkish deck (`site/weeks/week-07.tr.html`, `week-07.tr.js`) and its student PDF (`site/pdf/week-07.tr.pdf`) use these terms. Fixture text is translated in `site/assets/fixtures/tr/week-07.js` (keys are the exact English fixture strings; the English values stay the logic, the cue names and the comparisons). The shared tables carry over unchanged; this file adds the version-history, review and reproducibility terms.

## Terminology (English → Turkish)

| English | Turkish | Note |
|---|---|---|
| commit | commit | suffixes take an apostrophe: commit'in, commit'e, commit'ten, commit'leri |
| parent / child / ancestor / common ancestor | ebeveyn / çocuk / ata / ortak ata | first use: "Ebeveyn (parent) bağlantıları" |
| descendant commit | ondan türeyen commit | |
| branch name / branch tip / branch reference | dal adı / dalın ucu / dal referansı | "movable reference" → yer değiştirebilen referans |
| merge / merge commit | birleştirme / birleştirme commit'i | |
| fast-forward | ileri sarma (fast-forward) | |
| diverge / nothing diverged | ayrışmak / ayrışma yok | also for two copies that drift apart |
| working tree / staging area | çalışma ağacı / hazırlama alanı | English in brackets at first use |
| remote / remote-tracking reference / push | uzak depo / uzak izleme referansı / push | |
| shared history / shared work (lane) | paylaşılan geçmiş / ortak kod | |
| line of work | çalışma kolu | *dal* stays the Git branch |
| clean merge / text merged cleanly | çakışmasız birleştirme / metin çakışmadan birleşti | *temiz* is used only for a file that looks clean |
| textual / semantic conflict | metinsel / anlamsal çakışma | |
| conflict markers / resolution / reconcile | çakışma işaretleri / çözüm / uzlaştırmak | |
| intent | niyet | "intended behavior" → amaçlanan davranış |
| temporary variant / trial | geçici varyant / geçici deneme | the 90-minute R-02 |
| canonical (rule, limit) / restored | asıl / asıl kurala dönüldü | |
| duration predicate | süre kontrolü | |
| review packet | inceleme paketi | |
| substantive concern / resolved | esasa ilişkin çekince / giderildi | |
| required / optional / optional preference | zorunlu / isteğe bağlı / kişisel tercih | |
| rename | ad değişikliği | |
| mixed / focused change | karma / odaklı değişiklik | |
| durable rationale | kalıcı gerekçe | |
| paired investigation | ikili araştırma | |
| "fix stuff" | "bazı düzeltmeler" | lower case, as a commit title would be typed |
| small integrations / long-lived branch | küçük entegrasyonlar / uzun ömürlü dal | |
| feature flag | özellik bayrağı (feature flag) | "flag off" → bayrak kapalı |
| resolved dependency / version constraint / lockfile | çözümlenen bağımlılık / sürüm kısıtı / kilit dosyası | |
| runtime / data fixture / build artifact | çalışma ortamı / sabit test verisi / derleme çıktısı | |
| declared run | kayıtlı çalıştırma | |
| secret / secret store | gizli değer / gizli değer deposu | |
| bisection / good / bad / suspect range | ikiye bölerek arama / İyi / Kötü / şüpheli aralık | |
| regression | gerileme (regresyon) | |

## Kept in English

File names, branch names, code identifiers, `linter`, `pull request`, `merge request`, tool names, source titles and URLs.

## Decisions

- **Message strings inside code are Turkish** (`return "30–120 dakika arası seçin"`), so the code panel and the screen Ari sees show the same words. The rest of the pseudocode stays English.
- **Policy the component, politika the rule.** "Politika modülü" is used where the text means the module a message reads from.
- **Kabul / Ret** in the boundary table; **Kabul edildi / Reddedildi** everywhere else.
- **File names in upper-cased titles** sit in `<span lang="en">`, so that the page shows POLICY.PY and not POLİCY.PY.
- **The week question** repeats the Week 6 handoff word for word.
