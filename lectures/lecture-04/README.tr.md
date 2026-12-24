# Ders 4: Geliştirme akışı, belirsizlik ve mühendislik kararları

[![İzle: A Meeting Alone Is Not a Feedback Loop: Here Is Why | Software Engineering Full Course, Lecture 4](https://img.youtube.com/vi/SQ6TDGisaC0/maxresdefault.jpg)](https://www.youtube.com/watch?v=SQ6TDGisaC0)

▶️ **YouTube'da izleyin (İngilizce):** [A Meeting Alone Is Not a Feedback Loop: Here Is Why | Software Engineering Full Course, Lecture 4](https://www.youtube.com/watch?v=SQ6TDGisaC0) (53:02)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/bottlenecks-explained-why-faster-coding-is-not-enough-software/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**İş nerede bekliyor ve akışı gerçekten ne iyileştirir?**

## Bu derste neler öğreneceksiniz?

- Yinelemeyi, artımları ve tek bir büyük toplu teslimi ayırt etmek.
- Kuyrukları ve tamamlanma kanıtlarını kullanarak bir darboğazı bulmak.
- Devam eden işi, iş çıkış hızını, döngü süresini ve teslim süresini ayırt etmek.
- Bir tahmini güvence olarak değil, koşullu bir bilgi olarak açıklamak.
- Riske, bağımlılığa, geri bildirimin değerine ve kapasiteye bakarak bir sonraki eylemi seçmek.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-04.tr.html) | [PDF](../../site/pdf/week-04.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-04.html) | [PDF](../../site/pdf/week-04.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-04.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Ekip yanlış şeyi yaptığını ne zaman öğrenirdi?
2. Bir toplantı tek başına bir geri bildirim döngüsü oluşturur mu?
3. Bir aşamayı hızlandırın: iş daha erken biter mi?
4. İşi isteyen kişi için hangi saat işler?
5. “Üç gün”: efor mu, geçen süre mi, yoksa bir söz mü?
6. Ekip daha fazla iş taahhüt etmeden önce neyi öğrenmeli?
7. Kod çalışıyor. İptal değişikliği bitti mi?
8. İnceleme kuyruğu büyümeye devam ediyor. Ne değişmeli?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>İnceleme turda bir öğe işliyor. Geliştirmeyi iki katına çıkarmak tamamlanmayı da mutlaka iki katına çıkarır mı?</summary>

Hayır. Belirtilen modelde sınırlayan aşama inceleme olmaya devam eder.

</details>

<details>
<summary>Yineleme ile artım arasındaki fark nedir?</summary>

Yineleme, anlayışı ya da bir çözümü yeniden ele alır veya iyileştirir; artım ise kullanılabilir bir yetenek ekler.

</details>

<details>
<summary>Riskli bir varsayım neden kolay ve görünür bir özellikten önce ilgiyi hak edebilir?</summary>

Onu çözmek, sonraki işin yanlış bir öncüle dayanmasını önleyebilir.

</details>

<details>
<summary>Bir süreç iyileştirmesi iddiasına ne eşlik etmelidir?</summary>

Bir başlangıç ölçümü, açıkça belirtilmiş bir değişiklik, ilgili bir sonuç ölçüsü ve kaliteye ya da diğer yan etkilere dikkat.

</details>

<details>
<summary>En küçük geliştirme tahmini neden yine de daha pahalı seçim olabilir?</summary>

Bekleme, entegrasyon, süren destek, çıkış maliyeti ve geri plana itilen değerli iş, değişikliğin ömrü boyunca yapılan karşılaştırmayı değiştirebilir.

</details>

<details>
<summary>Bir yazılım kütüphanesinin ekibi değişiklikleri daha hızlı yazıyor, ama bakımcılar eskisinden daha fazlasını inceleyemiyor. Ekip bundan sonra neyi gözden geçirmeli?</summary>

Bekleyen işi, inceleme kapasitesini, kabul edilen değişiklikleri ve yeniden çalışmayı gözden geçirin. Daha hızlı taslak yazmak, tamamlanmayı iyileştirmeden kuyruğu büyütebilir; bir sonraki iyileştirmeyi kısıta ve onun kalite üzerindeki sonuçlarına bakarak seçin.

</details>

---

Önceki: [Ders 3: Davranışı, veriyi ve kullanıcı etkileşimini modelleme](../lecture-03/README.tr.md) · Sonraki: [Ders 5: Modülerlik, arayüzler ve değişikliğin maliyeti](../lecture-05/README.tr.md)
