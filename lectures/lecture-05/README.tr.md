# Ders 5: Modülerlik, arayüzler ve değişikliğin maliyeti

[![İzle: Coupling Explained: One Copied Rule Ties 3 Parts | Software Engineering Full Course, Lecture 5](https://img.youtube.com/vi/V26mbmrSUCk/maxresdefault.jpg)](https://www.youtube.com/watch?v=V26mbmrSUCk)

▶️ **YouTube'da izleyin (İngilizce):** [Coupling Explained: One Copied Rule Ties 3 Parts | Software Engineering Full Course, Lecture 5](https://www.youtube.com/watch?v=V26mbmrSUCk) (48:20)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/why-did-we-build-it-this-way-decision-records-software-engineering/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Bir gereksinim değiştiğinde hangi parçalar değişmek zorunda kalmalı?**

## Bu derste neler öğreneceksiniz?

- Bir gereksinim değişikliğinin etkisini birbirine bağımlı bileşenler boyunca izlemek.
- Uyumlu bir sorumluluğu, tek bir modülde toplanmış ilgisiz işlerden ayırt etmek.
- Bir arayüzün, değişebilecek gerçekleştirim ayrıntılarını nasıl gizleyebildiğini açıklamak.
- Daha az satırın ya da daha çok soyutlamanın neden kendiliğinden daha iyi tasarım demek olmadığını görmek.
- Yeniden düzenlemeyi, amaçlanan davranışı koruyan bir yapı değişikliği olarak açıklamak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-05.tr.html) | [PDF](../../site/pdf/week-05.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-05.html) | [PDF](../../site/pdf/week-05.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-05.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Birbirinin aynısı iki ekran. Hangi tasarımı değiştirmek daha kolay?
2. Tek bir politika değişikliğinin nasıl yayıldığını izleyin
3. Utilities adlı bir modül. İçindekiler birbirine ait mi?
4. Aynı ad, aynı parametreler. Yerine geçen parça uyuyor mu?
5. Rezervasyon kuralı, veritabanının satırları nasıl sakladığını bilmeli mi?
6. Vaadi sessizce değiştirmeden yapıyı değiştirin
7. Esnek bir tasarım yine de ölçüsü yanlış bir tasarım olabilir
8. Gelecekteki bakımcıya diyagram yetmez, gerekçe de gerekir

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Çoğaltılmış bir süre kuralı neden risklidir?</summary>

Kopyalar tutarsız biçimde değişebilir ve çelişen kararlara yol açabilir.

</details>

<details>
<summary>Bir kuralın tek yerde toplanması, tek bir kontrolün yeteceği anlamına gelir mi?</summary>

Hayır. Farklı kontroller, kuralın önemli davranışını ve entegrasyonunu yine de ayrı ayrı incelemelidir.

</details>

<details>
<summary>Yerine geçen bildirim parçası, parametreleri eşleştiği hâlde tasarımı neden bozdu?</summary>

Beklenen hata davranışına uymadı ve rezervasyon onayını etkiledi.

</details>

<details>
<summary>Bir mimari ya da tasarım kararı kaydı neyi korumalıdır?</summary>

Bağlamı, alternatifleri, seçimi, sonuçları ve kararı yeniden ele almayı gerektiren varsayımları ya da koşulları.

</details>

<details>
<summary>Türü doğru bir sonuç, iptalin yetkili olduğunu kanıtlar mı?</summary>

Hayır. Biçim, alan kurallarına uygunluk ve yetki, ayrı kanıtlar gerektiren ayrı iddialardır.

</details>

<details>
<summary>Bir görüntü kütüphanesi, fonksiyon adını koruyarak dosya çözücüsünü değiştiriyor. Çağıran kod yine de neyi kontrol etmelidir?</summary>

Kabul edilen girdileri, piksellerin ve renklerin anlamını, hata sonuçlarını ve arayüzün vaat ettiği yan etkileri kontrol edin. Adın ya da tür biçiminin eşleşmesi, davranış uyumluluğunu göstermeye yetmez.

</details>

---

Önceki: [Ders 4: Geliştirme akışı, belirsizlik ve mühendislik kararları](../lecture-04/README.tr.md) · Sonraki: [Ders 6: Mimari, etkileşimler ve dağıtık sistemlerde hatalar](../lecture-06/README.tr.md)
