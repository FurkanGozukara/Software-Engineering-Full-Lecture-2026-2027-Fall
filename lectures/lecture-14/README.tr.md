# Ders 14: Yaşam döngüsünü tek bir mühendislik kararıyla birbirine bağlamak

[![İzle: Hidden Costs of a Microservice: Booking System Design | Software Engineering Full Course, Lecture 14](https://img.youtube.com/vi/-7Y7k_PZxJ4/maxresdefault.jpg)](https://www.youtube.com/watch?v=-7Y7k_PZxJ4)

▶️ **YouTube'da izleyin (İngilizce):** [Hidden Costs of a Microservice: Booking System Design | Software Engineering Full Course, Lecture 14](https://www.youtube.com/watch?v=-7Y7k_PZxJ4) (42:14)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/hidden-costs-of-a-microservice-booking-system-design-software/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Bir değişikliği, insan ihtiyacından işletim kanıtına kadar, baştaki vaadi gözden kaçırmadan açıklayabilir miyiz?**

## Bu derste neler öğreneceksiniz?

- Yeni bir kullanıcı ihtiyacını gereksinim, model, tasarım kararı, doğrulama ve işletim gözlemi boyunca izlemek.
- Yeni bir özelliğe karar verilirken hangi yerleşik değişmez kuralların aynı kaldığını belirlemek.
- İki değişiklik stratejisini aynı kısıtlar ve kanıtlar altında karşılaştırmak.
- Bir yayın ya da kurtarma kararını varsayımları ve sonuçlarıyla açıklamak.
- Genel bir mühendislik ilkesini dersten somut bir karşı örnekle ifade etmek.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-14.tr.html) | [PDF](../../site/pdf/week-14.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-14.html) | [PDF](../../site/pdf/week-14.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-14.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Odayı kapatın: peki ona şimdiden güvenenler ne olacak?
2. Her gösterim bir sonraki soruyu yanıtlar
3. Kapanış kuralı nerede uygulanmalı?
4. Eksik bir R-06'yı hangi kontroller yakalar?
5. A-110 kullanıma açılmaya hazır mı?
6. Aynı kapanış için iki tasarım
7. Senaryoyu hatırladıktan sonra ilkeyi adlandırın
8. Kapanışı Bo'ya nasıl gerekçelendirirsiniz?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Etkilenen mevcut rezervasyon neden sessizce silinmek yerine korunur?</summary>

Sahibi bu vaade zaten güvendi; açık bir etkilendi durumu, geçmiş ve yetkili bir çözüm, sonucu ele almak için gereken bilgiyi korur.

</details>

<details>
<summary>Kapanış ile rezervasyonun sırası nerede uygulatılmalıdır?</summary>

Yetkili karar sınırında, belirtilen eş zamanlı davranışı koruyan bir mekanizmayla.

</details>

<details>
<summary>İşlev kontrolleri geçerken kullanıcılar etkilenen rezervasyonu algılayamıyorsa eksik olan nedir?</summary>

Erişilebilir durum bilgisi dâhil, kullanıcıya dönük gereksinimin tamamının karşılandığını gösteren kanıt.

</details>

<details>
<summary>Bir varsayım değiştiğinde son mühendislik iddiasına ne olmalıdır?</summary>

Etkilenen kararı yeniden ele alın; uygun kanıt elde edilene kadar iddiayı daraltın ya da gözden geçirin.

</details>

<details>
<summary>Etkilenen rezervasyon bilgisinin erişilebilir olmadığı biliniyorsa, sponsorun onayı bu eksiği giderir mi?</summary>

Hayır. Kullanıcı için sonuç aynı kalır. Onayı bir düzeltme saymak yerine kimin etkilendiğini açıklayın, daha güvenli bir seçenek sunun ve çözülmemiş kararı üst kademeye taşıyın.

</details>

<details>
<summary>Bir cihaz yapılandırması güncellenirken bu dersin yayın konusundaki akıl yürütmesinin hangi parçaları taşınır, neyin yeniden öğrenilmesi gerekir?</summary>

Taşınanlar: ihtiyacı davranışa kadar izlemek, arızayı modellemek, adayı doğrulamak, yetkiyi denetlemek ve kurtarmayı planlamak. Yeniden öğrenilecekler: cihazın kesintiye uğrayınca nasıl davrandığı, güvenli çalışma durumu, güncelleme kısıtları ve arızanın sonuçları. Oda rezervasyonu politikaları ve web hizmetlerinin kademeli yayın varsayımları kendiliğinden taşınmaz.

</details>

---

Önceki: [Ders 13: Yapay zekâ destekli mühendislik ve hesap verebilir otomasyon](../lecture-13/README.tr.md)
