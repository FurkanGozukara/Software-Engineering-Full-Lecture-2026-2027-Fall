# Ders 2: Anlamı belirsiz isteklerden doğrulanabilir gereksinimlere

[![İzle: Behavior, Quality or Business Rule? 4 Statement Kinds | Software Engineering Full Course, Lecture 2](https://img.youtube.com/vi/wJibevFLxqg/maxresdefault.jpg)](https://www.youtube.com/watch?v=wJibevFLxqg)

▶️ **YouTube'da izleyin (İngilizce):** [Behavior, Quality or Business Rule? 4 Statement Kinds | Software Engineering Full Course, Lecture 2](https://www.youtube.com/watch?v=wJibevFLxqg) (1:00:10)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/turn-stakeholder-requests-into-verifiable-requirements-full-course/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Bir gereksinimin karşılandığını nasıl anlarız?**

## Bu derste neler öğreneceksiniz?

- Bir istekteki anlam belirsizliğini, eksik paydaşları ve gizli varsayımları bulmak.
- Bir isteği, sınır ve hata durumlarıyla birlikte gözlemlenebilir davranışa dönüştürmek.
- Bir gereksinimi, bir çözüm kararından ve onu destekleyen bir varsayımdan ayırt etmek.
- Bir gereksinimi bir tasarım kararına ve bağımsız bir doğrulama kontrolüne bağlamak.
- Değişen bir gereksinimin, bağlı kanıtları nasıl etkilediğini açıklamak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-02.tr.html) | [PDF](../../site/pdf/week-02.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-02.html) | [PDF](../../site/pdf/week-02.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-02.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Tek cümle, üç sistem
2. Kullanıcı bir e-posta istedi. Gereksinim bu mu?
3. “Kısa rezervasyon” sözünü sınanabilir bir kurala çevirin
4. “Hızlı” demek için bir iş yükü ve bir ölçüm sınırı gerekir
5. Kesin bir gereksinim yine de yanlış şeyi tarif edebilir
6. Bir gereksinim bir yere bağlanmalıdır
7. Sesi en çok çıkan istek, kendiliğinden sıradaki iş değildir
8. Kural değiştiğinde kanıtlarına ne olur?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>“Rezervasyonu hızlandırmak için Framework X kullan” açık bir davranış gereksinimi mi?</summary>

Bir çözüm seçimini, yeterince tanımlanmamış bir kalite hedefiyle karıştırıyor; gereken sonucu ve koşulları ayrıca tanımlayın.

</details>

<details>
<summary>120 dakikalık bir rezervasyon R-02'yi karşılar mı?</summary>

Evet. Üst sınır dâhildir; diğer geçerlilik ve uygunluk kontrolleri yine de uygulanır.

</details>

<details>
<summary>“Arama 500 milisaniyede bitmeli” ifadesinde ne eksik?</summary>

En azından ölçüm sınırı, iş yükü, oran ya da yüzdelik ve koşullar.

</details>

<details>
<summary>Matriste R-03'ü seçmek bize ne söyler?</summary>

Hangi kararların ve kontrollerin iptal yetkilendirmesine bağlı olduğunu; kural değiştiğinde bu bağlantıların gözden geçirilmesi gerekir.

</details>

<details>
<summary>Bir asistana R-02'yi vermek, ürettiği adayın doğru olmasını garanti eder mi?</summary>

Hayır. Açık kural bağımsız bir değerlendirmeyi mümkün kılar; üst sınırın dâhil olduğu yine de kontrol edilmelidir.

</details>

<details>
<summary>Masaüstü düzenleyici için bir istek geliyor: “çalışmamı güvenle kaydet.” Otomatik kaydetmeyi seçmeden önce ne netleştirilmeli?</summary>

Neyin kaydedilmiş sayıldığını, kesintiden sonra kabul edilebilir kaybı, kurtarma geri bildirimini ve üzerine yazma davranışını netleştirin. Kullanıcıyla birlikte gözlemlenebilir bir kurtarma örneği seçin; otomatik kaydetme olası bir tasarımdır, gereksinimin kendisi değil.

</details>

---

Önceki: [Ders 1: İnsanların güvenebileceği yazılımlar geliştirmek](../lecture-01/README.tr.md) · Sonraki: [Ders 3: Davranışı, veriyi ve kullanıcı etkileşimini modelleme](../lecture-03/README.tr.md)
