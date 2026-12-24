# Ders 9: Güvenlik, gizlilik ve güvenilir bağımlılıklar

[![İzle: 8 Security Principles Every Developer Should Know | Software Engineering Full Course, Lecture 9](https://img.youtube.com/vi/yEG1HoJPsN4/maxresdefault.jpg)](https://www.youtube.com/watch?v=yEG1HoJPsN4)

▶️ **YouTube'da izleyin (İngilizce):** [8 Security Principles Every Developer Should Know | Software Engineering Full Course, Lecture 9](https://www.youtube.com/watch?v=yEG1HoJPsN4) (33:49)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/hiding-the-cancel-button-doesn-t-protect-the-booking-software/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Bir isteğe, bağımlılığa ya da varsayıma güvenilemediğinde ne doğru kalmalıdır?**

## Bu derste neler öğreneceksiniz?

- Basit bir sistemde bir varlığı, güven sınırını, tehdidi ve önerilen önlemi belirlemek.
- Kimlik doğrulamayı yetkilendirmeden ayırt etmek ve sahiplik kurallarını uygulamak.
- Girdi doğrulamanın ve kuralı kesin olarak uygulatmanın neden güvenilen sınırlara ait olduğunu açıklamak.
- Yararlı tanılama bilgisini, kişisel verilerin gereksiz yere açığa çıkarılmasıyla karşılaştırmak.
- Bağımlılık envanterinin ve köken kanıtının neyi ortaya koyduğunu, neyi koymadığını açıklamak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-09.tr.html) | [PDF](../../site/pdf/week-09.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-09.html) | [PDF](../../site/pdf/week-09.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-09.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Neyi, kimden korumaya çalışıyoruz?
2. B-001 rezervasyonunu kim, ne zaman iptal edebilir?
3. Sayfa İptal düğmesini gizliyor. Kural nerede uygulatılıyor?
4. Bir metin parçası servisin yaptığı işi değiştirebilir mi?
5. Destek ekibi neyi bilmeli, günlüğe ne yazılmamalı?
6. Tek bir kütüphane seçtiniz. Onunla birlikte başka neler yayınladınız?
7. Bir işlem yarı yolda başarısız oluyor. Hangi vaat yine de tutulmalı?
8. Güvenlik kanıtı yaşam döngüsünün neresinden gelir?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Başlangıç koşulunda U-02, U-01'e ait gelecekteki bir rezervasyonu iptal edebilir mi?</summary>

Hayır. Kimlik doğrulama tek başına sahiplik koşulunu karşılamaz.

</details>

<details>
<summary>Bu tanılama örneğinde bir istek numarası neden özel bir mesajın tamamına tercih edilir?</summary>

Belirtilen destek sorusu için gereksiz olan içeriği dışarıda bırakırken ilgili gözlemleri birbirine bağlayabilir.

</details>

<details>
<summary>Bir bileşen envanteri neyi ortaya koyar?</summary>

Tanımlı kapsamı içinde hangi kayıtlı bileşenlerin bulunduğunu ya da beklendiğini; bunların güvenli olduğunu tek başına ortaya koymaz.

</details>

<details>
<summary>Bildirim hatası, zaten onaylanmış bir rezervasyonu kendiliğinden iptal etmeli mi?</summary>

Hayır. R-04'e göre rezervasyon onaylı kalır; bildirim işi ise açıkça bekliyor ya da başarısız olarak görünür ve kurtarılabilir.

</details>

<details>
<summary>Bir Top 10 riski, bir ASVS gereksinimi ve bir SSDF pratiği nasıl ayrılır?</summary>

Sırasıyla farkında olunacak bir konuyu, uygulamadan beklenen doğrulanabilir bir önlemi ve bir geliştirme pratiğini anlatırlar; her biri farklı bir karara yardımcı olur.

</details>

<details>
<summary>Bir masaüstü uygulaması dışa aktarma düğmesini gizliyor, ama dışa aktarma giriş noktası hâlâ çağrılabiliyor. Yetki kararı nerede verilmelidir?</summary>

Dışa aktarmayı yapan güvenilen sınırda, korunan kimlik ve veri erişim kuralları kullanılarak. Arayüzde neyin göründüğü etkileşime yol gösterir; işleme başka bir yoldan ulaşıldığında bir kısıtı uygulatamaz.

</details>

---

Önceki: [Ders 8: Davranışı test etmek ve inandırıcı kanıt oluşturmak](../lecture-08/README.tr.md) · Sonraki: [Ders 10: Otomatik teslim ve kanıta dayalı yayın](../lecture-10/README.tr.md)
