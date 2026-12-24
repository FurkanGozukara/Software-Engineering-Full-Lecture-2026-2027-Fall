# Ders 8: Davranışı test etmek ve inandırıcı kanıt oluşturmak

[![İzle: Test-First Development: Write the Failing Check First | Software Engineering Full Course, Lecture 8](https://img.youtube.com/vi/F6rv0ZSmmbs/maxresdefault.jpg)](https://www.youtube.com/watch?v=F6rv0ZSmmbs)

▶️ **YouTube'da izleyin (İngilizce):** [Test-First Development: Write the Failing Check First | Software Engineering Full Course, Lecture 8](https://www.youtube.com/watch?v=F6rv0ZSmmbs) (45:23)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/the-mutant-survived-and-every-check-passed-software-engineering-full/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Hangi kontroller varsayımlarımızı yalnızca tekrarlamak yerine gerçekten sınar?**

## Bu derste neler öğreneceksiniz?

- Belirtilen bir kuraldan olağan, sınır ve geçersiz test durumları türetmek.
- Bir kontrol için uygun kapsamı seçmek ve neyi incelemeden bıraktığını açıklamak.
- Kodu çalıştırmayı, amaçlanan sonucu doğrulamaktan ayırt etmek.
- Bir özelliği ve bir test takımının küçük bir mutasyonla nasıl sınandığını açıklamak.
- Ortak varsayımları, denetlenmeyen girdileri ve kararsız gözlemleri tanımak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-08.tr.html) | [PDF](../../site/pdf/week-08.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-08.html) | [PDF](../../site/pdf/week-08.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-08.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Altmış dakika geçiyor. Kural doğru mu uygulanmış?
2. Her dakikayı test etmek zorunda mısınız?
3. Çakışma fonksiyonu geçiyor. Yine de iki kişi aynı odayı alabilir mi?
4. Beklenen yanıtı kim kontrol etti?
5. Kabul edilen her rezervasyondan sonra ne doğru kalmalı?
6. Satır çalıştı. Yanıtını kontrol eden oldu mu?
7. Aynı kod, aynı kontrol. Neden önce geçiyor, sonra başarısız oluyor?
8. Hatayı düzeltmeden önce ne yapılmalı?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>120 dakikanın dâhil olduğu bir üst sınırı, hiç üst sınır olmamasından hangi iki durum ayırt eder?</summary>

Diğer koşullar geçerliyken 120 kabul edilmeli, 121 reddedilmelidir.

</details>

<details>
<summary>Dersteki kurala göre bitişik aralıklar çakışır mı?</summary>

Hayır. Aralıklar yarı açık olduğu için birinin bitişi bir sonrakinin başlangıcına eşit olabilir.

</details>

<details>
<summary>Çakışma fonksiyonunun yanında depolama sınırı neden test edilir?</summary>

Yerel aritmetiğin doğru olması, değişmez kuralı eş zamanlı işlemlere karşı tek başına korumaz.

</details>

<details>
<summary>Gerçekleştirim ve test, ikisi de yanlışken neden uyuşabilir?</summary>

Aynı yanlış varsayımı paylaşıyor ya da beklenen sonucu hatalı mantıkla hesaplıyor olabilirler.

</details>

<details>
<summary>Denetimli bir test dublörü, gerçek sağlayıcının sözleşmesine uyduğunu kanıtlar mı?</summary>

Hayır. Bir iddiayı yalıtır; gerçek sınırda elde edilen kanıta yine de ihtiyaç vardır.

</details>

<details>
<summary>Bir dosya dönüştürücü, beklenen çıktısı aynı dönüştürme fonksiyonuyla üretilen bir testten geçiyor. Bu testi ne güçlendirirdi?</summary>

Bağımsız olarak türetilmiş küçük bir örnek ve biçimin anlamına dayanan, ilgili bir sınırı da içeren bir özellik kullanın. Gidiş dönüş dönüşümü vaat ediliyorsa onu da kontrol edin; ortak bir hata, iki yönü uyuşturduğu hâlde yanlış sonuç üretebilir.

</details>

---

Önceki: [Ders 7: İş birliği, sürüm geçmişi ve incelenebilir değişiklik](../lecture-07/README.tr.md) · Sonraki: [Ders 9: Güvenlik, gizlilik ve güvenilir bağımlılıklar](../lecture-09/README.tr.md)
