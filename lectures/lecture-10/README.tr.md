# Ders 10: Otomatik teslim ve kanıta dayalı yayın

[![İzle: 8 Principles of Safe Software Delivery (CI/CD) | Software Engineering Full Course, Lecture 10](https://img.youtube.com/vi/JY5ktB31Evo/maxresdefault.jpg)](https://www.youtube.com/watch?v=JY5ktB31Evo)

▶️ **YouTube'da izleyin (İngilizce):** [8 Principles of Safe Software Delivery (CI/CD) | Software Engineering Full Course, Lecture 10](https://www.youtube.com/watch?v=JY5ktB31Evo) (42:29)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/roll-back-to-v1-it-can-t-read-the-300-new-records-software/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Bir değişiklik kullanıcılara ulaşmadan önce yanında hangi kanıtları taşımalı?**

## Bu derste neler öğreneceksiniz?

- Sürekli entegrasyonu, sürekli teslimi ve sürekli dağıtımı bir ürüne ya da firmaya bağlamadan açıklamak.
- Bir geçiş kapısının hangi kanıtı sağladığını ve bu kanıtın sınırlarını belirlemek.
- Test edilen çıktı ile üretimdeki çıktının neden kuşkuya yer bırakmadan ilişkilendirilmesi gerektiğini açıklamak.
- Dağıtımı, kullanıma açmayı, geri almayı ve ileri düzeltmeyi karşılaştırmak.
- Az sayıda ve dengeli teslim ölçüsünü, paydaları açıkça belirtilmiş hâlde yorumlamak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-10.tr.html) | [PDF](../../site/pdf/week-10.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-10.html) | [PDF](../../site/pdf/week-10.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-10.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Yanlış bir değişikliği hangi kapı durdurur?
2. “Sürekli” denince aslında ne otomatikleşir?
3. Üretimdeki çıktı, kontrol ettiğiniz çıktı mı?
4. Kodu dağıtmak, onu herkese göstermek midir?
5. v1'e geri dönmek, v2'nin yaptıklarını geri alır mı?
6. Daha çok dağıtım, daha iyi teslim demek mi?
7. Gerçek trafik test iş yükünden farklıysa ne olur?
8. Bir yayın kararı yeşil kontrollerden başka neye ihtiyaç duyar?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>Burada sürekli teslim ile sürekli dağıtım arasındaki fark nedir?</summary>

Sürekli teslimde yazılım yayına hazır tutulur ve üretime çıkış için açık bir karar verilir; sürekli dağıtımda ise tanımlı kapılardan geçen değişiklikler üretime otomatik olarak dağıtılır.

</details>

<details>
<summary>Aynı çıktı ortamdan ortama taşınırken yapılandırma neden görünür tutulmalıdır?</summary>

Yapılandırma, çıktının kimliğinden bağımsız olarak davranışı değiştirebilir.

</details>

<details>
<summary>On dağıtımlık örnekte değişiklik hata oranı nedir?</summary>

On dağıtımdan ikisi acil müdahale gerektirdi; oran %20.

</details>

<details>
<summary>Kod geri alınınca, kullanıcıya ulaşmış bir bildirim ortadan kalkar mı?</summary>

Hayır. Dış etkiler ayrıca uzlaştırma ya da telafi edici bir davranış gerektirir.

</details>

<details>
<summary>Aynı çıktı, farklı ayarlarla neden yeni yayın kanıtı gerektirebilir?</summary>

Çıktının özet değeri aynı kalsa bile yapılandırma, kimlik, yetkiler ve bağımlılıklar davranışı değiştirebilir.

</details>

<details>
<summary>Bir komut satırı aracının yayını kaynak koddan test edildi, ama kullanıcılar ayrıca yeniden derlenmiş bir paket indiriyor. Kullandıkları paketi o kontrollere ne bağlar?</summary>

Dağıtılan çıktıyı ve çözümlenmiş derleme girdilerini belirleyin. Mümkünse doğrulanmış paketi yayına taşıyın; değilse yeniden derlenen çıktıyı ve ilgili ortamı doğrulayın. Yalnızca kaynağın aynı olması öteki girdileri belirsiz bırakır.

</details>

---

Önceki: [Ders 9: Güvenlik, gizlilik ve güvenilir bağımlılıklar](../lecture-09/README.tr.md) · Sonraki: [Ders 11: Güvenilirlik, gözlemlenebilirlik ve performans değerlendirmesi](../lecture-11/README.tr.md)
