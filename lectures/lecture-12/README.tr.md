# Ders 12: Bakım, evrim ve sürdürülebilir değişim

[![İzle: Expand, Migrate, Contract: Safely Rename Stored Data | Software Engineering Full Course, Lecture 12](https://img.youtube.com/vi/ew8_GVxF5pY/maxresdefault.jpg)](https://www.youtube.com/watch?v=ew8_GVxF5pY)

▶️ **YouTube'da izleyin (İngilizce):** [Expand, Migrate, Contract: Safely Rename Stored Data | Software Engineering Full Course, Lecture 12](https://www.youtube.com/watch?v=ew8_GVxF5pY) (33:52)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/expand-migrate-contract-safely-rename-stored-data-software/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Yararlı bir sistem, insanların güvendiği davranışı kaybetmeden nasıl değişebilir?**

## Bu derste neler öğreneceksiniz?

- Gözlemlenen mevcut davranışı, amaçlanan ve gereken davranıştan ayırt etmek.
- Uyumluluğu koruyan bir veri geçişini ve kurtarma koşullarını açıklamak.
- Belirli bir borç kaleminin temsil ettiği gelecekteki değişiklik maliyetini ve riski belirlemek.
- Bakımı; etki, belirsizlik ve geri alınabilirlik kanıtlarına göre önceliklendirmek.
- Başarılı görev başına kaynak kullanımını, çevresel sonuçları abartmadan karşılaştırmak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-12.tr.html) | [PDF](../../site/pdf/week-12.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-12.html) | [PDF](../../site/pdf/week-12.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-12.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Bir test, eski kodun yaptığı her şeyi korumalı mı?
2. Tek bir sorumluluğu ayırmak mı, bütün yolu değiştirmek mi?
3. Eski okuyucular çalışırken saklanan bir alanın adı değiştirilebilir mi?
4. Her dağınık fonksiyon teknik borç mudur?
5. Hangi bakım ihtiyacı önce gelir ve neden?
6. Eski rezervasyon arayüzü ne zaman kapatılabilir?
7. Daha az okuyan bir arama her zaman daha mı iyidir?
8. Değişikliği sürdürecek bakımcının neye ihtiyacı var?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Gösterilen geçişte eski biçim ne zaman güvenle kaldırılabilir?</summary>

İlgili tüketen taraflar ve saklanan veri taşındıktan, uyumluluk kanıtı yeterli olduktan ve kurtarmaya etkileri anlaşıldıktan sonra.

</details>

<details>
<summary>Yanlış bir sınırı düzeltmek saf bir yeniden düzenleme midir?</summary>

Hayır. Kurala uymak için dışarıdan gözlemlenebilen davranışı bilerek değiştirir.

</details>

<details>
<summary>Bir borç kalemini eyleme dönüştürülebilir yapan nedir?</summary>

Belirli bir ertelenmiş maliyet ya da risk, ona yol açan koşullar, olası bir değişiklik ve önceliği için kanıt.

</details>

<details>
<summary>Verilen örnekte kaynak kullanımı ne kadar azalır?</summary>

Başarılı arama başına okuma 10 yerine 2 olur; aynı koşullar altında %80 azalma. Bu bir emisyon ölçümü değildir.

</details>

<details>
<summary>Başarılı bir yedekleme görevi, taşıma sonrası kurtarma konusunu neden çözmez?</summary>

Veri geri yüklenebilir ve tutarlı olmalı, sonraki yazmalar hesaba katılmalı ve geri yükleme kesintisi ilgili gereksinimi karşılamalıdır.

</details>

<details>
<summary>Bir masaüstü uygulamasının güncellemesi belge biçimini değiştiriyor. Eski uygulamayı yeniden kurmak belgeleri kurtarır mı?</summary>

Yalnızca o sürüm, gerçekte kaydedilen veriyi okuyabiliyorsa ya da doğrulanmış bir dönüştürme veya geri yükleme yolu varsa. Son yedekten sonraki düzenlemeleri hesaba katın ve biçimi değiştirmeden önce kurtarmanın sonuçlarını bildirin.

</details>

---

Önceki: [Ders 11: Güvenilirlik, gözlemlenebilirlik ve performans değerlendirmesi](../lecture-11/README.tr.md) · Sonraki: [Ders 13: Yapay zekâ destekli mühendislik ve hesap verebilir otomasyon](../lecture-13/README.tr.md)
