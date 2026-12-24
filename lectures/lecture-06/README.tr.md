# Ders 6: Mimari, etkileşimler ve dağıtık sistemlerde hatalar

[![İzle: Monolith or Microservices? Follow One Lost Answer | Software Engineering Full Course, Lecture 6](https://img.youtube.com/vi/r3lQevA-vtY/maxresdefault.jpg)](https://www.youtube.com/watch?v=r3lQevA-vtY)

▶️ **YouTube'da izleyin (İngilizce):** [Monolith or Microservices? Follow One Lost Answer | Software Engineering Full Course, Lecture 6](https://www.youtube.com/watch?v=r3lQevA-vtY) (53:06)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/monolith-or-microservices-follow-one-lost-answer-software-engineering/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Bir bağımlılık yavaşladığında, kullanılamadığında ya da sonucu belirsiz kaldığında ne değişir?**

## Bu derste neler öğreneceksiniz?

- Modül sınırını süreç ya da dağıtım sınırından ayırt etmek.
- Bağlam, bileşen ve çalışma zamanı görünümlerini uygun düzeyde okumak.
- Eş zamanlı “kontrol et, sonra yaz” adımlarının ortak bir değişmez kuralı nasıl bozabildiğini açıklamak.
- Zaman aşımını, hatayı ve bilinmeyen sonucu birbirinden ayırt etmek.
- Senkron ve eşzamansız (asenkron) etkileşimleri maliyetleriyle birlikte karşılaştırmak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-06.tr.html) | [PDF](../../site/pdf/week-06.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-06.html) | [PDF](../../site/pdf/week-06.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-06.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. “Rezervasyon” yazan bir kutu neyi temsil eder?
2. Tek bir isteği gerçek sınırlardan geçerken izleyin
3. Ayrı servisler küçük bir ekibe ne kazandırır?
4. Makul iki istek, bozulan bir kural
5. Zaman aşımı, yazmanın gerçekleşip gerçekleşmediğini söylemez
6. Rezervasyon onaylı, e-posta bekliyor: ikisi de doğru
7. Alan eklemek ile anlam değiştirmek aynı şey değildir
8. Hangi yapı vaatleri korur?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>İki uygunluk kontrolü neden aynı anda “uygun” sonucu verebilir?</summary>

Çünkü herhangi bir yazma için kural uygulatılmadan önce ikisi de aynı eski durumu görebilir.

</details>

<details>
<summary>Onay neden her bildirim denemesini beklememeli?</summary>

Çünkü bu, R-04'e göre rezervasyon vaadini gereksiz yere bir dış bağımlılığa bağlar; ayrılan işin de güvenilir biçimde izlenmesi gerekir.

</details>

<details>
<summary>Bir işlem anahtarı farklı bir içerikle yeniden kullanılırsa ne olmalı?</summary>

Tanımlı bir çakışma ya da ret yanıtı verilmeli; değişen istek sessizce ilk işlem sayılmamalıdır.

</details>

<details>
<summary>C4 kapsayıcısı her zaman bir Docker kapsayıcısı mıdır?</summary>

Hayır. C4 modelinde bir uygulama ya da veri deposu sınırını belirtir, belirli bir paketleme teknolojisini değil.

</details>

<details>
<summary>Rezervasyon ve bekleyen bildirim atomik olarak commit edildikten sonraki bir çökmeden geriye ne kalır?</summary>

Rezervasyon ve bekleyen iş kayıtlı kalır; teslim yine de kurtarma gerektirir ve sonraki bir yeniden deneme, teslim denemesini tekrarlayabilir.

</details>

<details>
<summary>Bir toplu içe aktarma programı, bir kaydı sakladıktan sonra ama girdisini tamamlandı olarak işaretlemeden önce çöküyor. Yeniden başlatmayı güvenli kılan nedir?</summary>

Amaçlanan işlem için kararlı bir kimlik tanımlayın ve işlemin etkisini kalıcı bir tamamlanma kanıtıyla eşleştirin; ya da tekrar çalıştırmanın amaçlanan sonucu korumasını sağlayın. Bir çökme, hiçbir yazma olmadığını göstermez; bir kimliğin değişen girdiyle yeniden kullanılması açık bir politika ister.

</details>

---

Önceki: [Ders 5: Modülerlik, arayüzler ve değişikliğin maliyeti](../lecture-05/README.tr.md) · Sonraki: [Ders 7: İş birliği, sürüm geçmişi ve incelenebilir değişiklik](../lecture-07/README.tr.md)
