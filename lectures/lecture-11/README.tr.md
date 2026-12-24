# Ders 11: Güvenilirlik, gözlemlenebilirlik ve performans değerlendirmesi

[![İzle: Restore Service First, Explain Root Cause Later | Software Engineering Full Course, Lecture 11](https://img.youtube.com/vi/L2aL8b6fGvg/maxresdefault.jpg)](https://www.youtube.com/watch?v=L2aL8b6fGvg)

▶️ **YouTube'da izleyin (İngilizce):** [Restore Service First, Explain Root Cause Later | Software Engineering Full Course, Lecture 11](https://www.youtube.com/watch?v=L2aL8b6fGvg) (30:08)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/the-user-waited-9s-yet-the-api-took-125ms-why-software-engineering/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Bir arızanın olası nedenlerini birbirinden ayırmaya hangi gözlem yardım eder?**

## Bu derste neler öğreneceksiniz?

- Belirli bir hizmet vaadi için kapsamdaki olayı, iyi olayı, göstergeyi ve hedefi tanımlamak.
- Bir gecikme dağılımını yalnızca ortalamasına dayanmadan yorumlamak.
- İlişkilendirilmiş gözlemlerle bir kesintinin olası nedenlerini birbirinden ayırmak.
- Yeniden denemelerin yükü nasıl artırabildiğini ve kurtarma denetimlerinin neden koşullara bağlı olması gerektiğini açıklamak.
- Etkiyi hemen azaltmayı, nedenleri sonradan öğrenmekten ayırmak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-11.tr.html) | [PDF](../../site/pdf/week-11.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-11.html) | [PDF](../../site/pdf/week-11.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-11.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Başarılı bir durum kodu, vaadin tamamı değildir
2. Ortalama, iyileştirmemiz gereken deneyimi gizleyebilir
3. Her sinyal, sorunun farklı bir parçasını yanıtlar
4. Makul görünen bir açıklama, ayırt edici bir gözlem ister
5. Daha çok denemek, aksayan bağımlılığı daha da zorlayabilir
6. Yararlı bir hizmeti geri getirmek ile nedeni açıklamak farklı işlerdir
7. Bir uyarı, birinin ne yapacağına karar vermesine yardım etmelidir
8. Açıklama bir günah keçisi bulmamalı, sistemi iyileştirmelidir

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Verilen kayıtta gözlenen iyi olay oranı nedir?</summary>

980 bölü 1.000, yani %98.

</details>

<details>
<summary>Örnekteki %99 hedefi, o pencerede kaç kötü olaya izin verir?</summary>

1.000 olaydan 10'una; hata bütçesi budur. Gözlenen kötü olay sayısı 20, yani tüketim hızı 2'dir.

</details>

<details>
<summary>Tek bir isteğin zamanı nerede harcadığını bulmaya hangi sinyal yardım eder?</summary>

İlişkilendirilmiş bir iz, örneklemenin ve koda eklenen ölçümlerin izin verdiği ölçüde, sürenin gözlenen istek yolunun neresinde geçtiğini gösterebilir.

</details>

<details>
<summary>Yüksek bir CPU değeri neden tek başına acil bir uyarıyı haklı çıkarmayabilir?</summary>

Önemi yalnızca sayıya değil, kullanıcı etkisine, kapasite riskine ve yapılabilecek bir müdahaleye bağlıdır.

</details>

<details>
<summary>Geçmiş kayıttaki tüketim hızı örneği, şu anda ne kadar bütçe kaldığını söyler mi?</summary>

Hayır. Kalan bütçe, güncel pencereye ve gözlemlere bağlıdır; 3,5 günlük hesap yeni bir pencere ve sabit bir hız varsayar.

</details>

<details>
<summary>Toplu çalışan bir rapor hızla bitiyor, ama geçerli girdi kayıtlarını haber vermeden atlıyor. Çalışmayı başarılı saymak için geçen süre yeterli mi?</summary>

Hayır. Başarıyı doğru ve yeterince eksiksiz bir çıktıyla, ilgili son tarih ya da gecikme koşuluyla tanımlayın. Reddedilen girdilerin nedenlerini saklayın ve eksik kayıtların izini sürün; hızlı bitmek tek başına kullanıcıya verilen vaadi karşılamaz.

</details>

---

Önceki: [Ders 10: Otomatik teslim ve kanıta dayalı yayın](../lecture-10/README.tr.md) · Sonraki: [Ders 12: Bakım, evrim ve sürdürülebilir değişim](../lecture-12/README.tr.md)
