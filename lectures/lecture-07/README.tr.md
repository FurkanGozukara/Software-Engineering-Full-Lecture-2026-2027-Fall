# Ders 7: İş birliği, sürüm geçmişi ve incelenebilir değişiklik

[![İzle: What a Code Reviewer Actually Needs to See | Software Engineering Full Course, Lecture 7](https://img.youtube.com/vi/6aCc7uEiLO0/maxresdefault.jpg)](https://www.youtube.com/watch?v=6aCc7uEiLO0)

▶️ **YouTube'da izleyin (İngilizce):** [What a Code Reviewer Actually Needs to See | Software Engineering Full Course, Lecture 7](https://www.youtube.com/watch?v=6aCc7uEiLO0) (41:47)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/all-checks-pass-is-the-change-ready-to-merge-software-engineering/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Birkaç kişi, niyeti ya da güveni kaybetmeden tek bir sistemi birlikte nasıl değiştirebilir?**

## Bu derste neler öğreneceksiniz?

- Küçük bir commit grafiğini okumak; commit'leri, dal referanslarını ve birleştirmeleri ayırt etmek.
- Metinsel bir çakışma ile uyumsuz bir davranış değişikliği arasındaki farkı açıklamak.
- Bir değişikliği incelemek için gereken bağlamı ve kanıtı belirlemek.
- Bağımlılık ve yapılandırma seçimlerinin tekrarlanabilirliği nasıl etkilediğini açıklamak.
- Bir değişikliğin neden yapıldığını geçmişe ve karar kayıtlarına dayanarak açıklamak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-07.tr.html) | [PDF](../../site/pdf/week-07.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-07.html) | [PDF](../../site/pdf/week-07.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-07.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Dal adı yer değiştirir. Kaydedilmiş commit yerinde kalır
2. Çakışmayı kaldırmak kuralı da kaldırabilir
3. Farklı dosyalar tek bir vaat konusunda yine de çelişebilir
4. Bir fark (diff), kontrol edebileceğiniz bir iddia ister
5. Uyumsuz varsayım ne zaman görünür olacak?
6. Kaynak kod aynı. Sonuç neden değişti?
7. “bazı düzeltmeler”, bu değişikliği sonradan anlamanıza yeter mi?
8. Hangi eksik kanıt bu değişikliği engelliyor?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Dal adını commit'ten ayıran nedir?</summary>

Dal adı bir commit'i gösterir ve yer değiştirebilir; kaydedilmiş commit ise belirli bir anlık görüntüyü ve onun atalarını temsil eder.

</details>

<details>
<summary>İki değişiklik çakışmadan birleşip yine de çelişebilir mi?</summary>

Evet. Düzenlenen metinler örtüşmese bile davranışları ya da varsayımları çelişebilir.

</details>

<details>
<summary>Bir politika değişikliğine hangi bağlam eşlik etmeli?</summary>

Amaçlanan gereksinim, etkilenen davranış, ilgili tasarım kısıtları ve değişikliğin işlediğini gösteren kontroller.

</details>

<details>
<summary>Bağımlılık girdileri neden kaydedilmeli?</summary>

Çözümlenen bağımlılıkları ya da yapılandırması farklı olduğunda aynı kaynak kod farklı çalışabilir.

</details>

<details>
<summary>İncelemede esasa ilişkin bir görüş ayrılığını ne çözmeli?</summary>

Açık bir iddia, ona karar vermek için gereken kanıt ve sorumlusu belli bir karar; kalıcı gerekçe, tartışma bittikten sonra da korunmalıdır.

</details>

<details>
<summary>Bir yazılım kütüphanesinin kodu ve belgeleri çakışmadan birleşiyor, ama farklı varsayılan davranışlar tanımlıyor. Değişiklik hazır mı?</summary>

Önce amaçlanan sözleşmeyi netleştirin, sonra kodu ve belgeleri ona göre kontrol edin. Metinsel birleştirme, örtüşen bazı düzenlemeleri yakalar; farklı dosyalardaki anlamları uzlaştırmaz.

</details>

---

Önceki: [Ders 6: Mimari, etkileşimler ve dağıtık sistemlerde hatalar](../lecture-06/README.tr.md) · Sonraki: [Ders 8: Davranışı test etmek ve inandırıcı kanıt oluşturmak](../lecture-08/README.tr.md)
