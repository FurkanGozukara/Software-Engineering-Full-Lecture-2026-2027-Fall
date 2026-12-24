# Ders 3: Davranışı, veriyi ve kullanıcı etkileşimini modelleme

[![İzle: User Journey to Sequence Diagram: 5 Models Explained | Software Engineering Full Course, Lecture 3](https://img.youtube.com/vi/0zo0d3tKydU/maxresdefault.jpg)](https://www.youtube.com/watch?v=0zo0d3tKydU)

▶️ **YouTube'da izleyin (İngilizce):** [User Journey to Sequence Diagram: 5 Models Explained | Software Engineering Full Course, Lecture 3](https://www.youtube.com/watch?v=0zo0d3tKydU) (57:45)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/pick-the-right-diagram-before-you-draw-software-engineering-full/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Gerçekte sorduğumuz soruyu hangi model yanıtlar?**

## Bu derste neler öğreneceksiniz?

- Davranış, yapı ya da etkileşim sorusuna uygun bir model seçmek.
- Bir durum geçişini olayı, koşulu ve sonucuyla okumak.
- Saklanan bir rezervasyonu geçici bir arayüz ya da istek durumundan ayırt etmek.
- Varlık kimliğini ve ilişkileri, paylaşılan olguları çoğaltmadan açıklamak.
- Bir gereksinim, bir diyagram ve bir arayüz mesajı arasındaki çelişkiyi bulmak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-03.tr.html) | [PDF](../../site/pdf/week-03.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-03.html) | [PDF](../../site/pdf/week-03.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-03.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Ari, Rezerve et düğmesine bastıktan sonra neyi bilmeli?
2. Ekran “Sonuç bilinmiyor” diyor. Rezervasyon da mı bilinmiyor?
3. Bir oda değiştiğinde, olgularının hangi kopyası doğrudur?
4. Oturum açmış her üye, her rezervasyonu iptal edebilir mi?
5. Ekran “Onaylandı” diyebilmeden önce ne olmalı?
6. Sayfada “Oda yok” yazıyor. Arama bitti mi?
7. Derli toplu bir diyagram “Onaylandı” diyor. R-01 ile çelişki nerede?
8. “B-001'in sahibi kim?” sorusunu hangi görünüm yanıtlar?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Bir yanıt, kalıcı kayıttan sonra zaman aşımına uğruyor. Rezervasyon mutlaka yok mudur?</summary>

Hayır. Rezervasyon var olsa bile istekte bulunan sonucu bilmiyor olabilir.

</details>

<details>
<summary>Odanın güncel adını her yere kopyalamak yerine neden oda tanımlayıcısına referans verilir?</summary>

Görünen ad değiştiğinde kimlik sabit kalır; tarihsel anlık görüntüler ise bilinçli olarak modellenmelidir.

</details>

<details>
<summary>Sahiplik ve durum kombinasyonlarını en iyi hangi model ortaya koyar?</summary>

Bir karar tablosu.

</details>

<details>
<summary>Bir diyagram, henüz kod yokken nasıl sınanabilir?</summary>

Somut örnekleri diyagramdan geçirin ve sonuçları gereksinimlerle ve tamamlayıcı modellerle karşılaştırın.

</details>

<details>
<summary>Geçerli bir durum diyagramı, bekleyen bildirim işinin sonunda tamamlanacağını garanti edebilir mi?</summary>

Hayır. İzin verilen durumlar ve geçişler, ilerleme için gereken zamanlama ve kurtarma varsayımlarını sağlamaz.

</details>

<details>
<summary>Mobil bir notta, senkronizasyon beklerken “bu cihaza kaydedildi” yazıyor. Bu, buluttaki kopyanın daha eski olmasıyla çelişir mi?</summary>

Hayır. Yerel kalıcılık ve uzak senkronizasyon ayrı durumlardır. İkisini de modelleyin ve mesajın hangi vaadin yerine getirildiğini belirtmesini sağlayın; bekleyen senkronizasyon için yine de tanımlı bir tamamlanma ya da kurtarma yolu gerekir.

</details>

---

Önceki: [Ders 2: Anlamı belirsiz isteklerden doğrulanabilir gereksinimlere](../lecture-02/README.tr.md) · Sonraki: [Ders 4: Geliştirme akışı, belirsizlik ve mühendislik kararları](../lecture-04/README.tr.md)
