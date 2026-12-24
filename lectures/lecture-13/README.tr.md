# Ders 13: Yapay zekâ destekli mühendislik ve hesap verebilir otomasyon

[![İzle: AI Code and AI Tests Agree. Both Can Still Be Wrong | Software Engineering Full Course, Lecture 13](https://img.youtube.com/vi/s4N9ArqM_iI/maxresdefault.jpg)](https://www.youtube.com/watch?v=s4N9ArqM_iI)

▶️ **YouTube'da izleyin (İngilizce):** [AI Code and AI Tests Agree. Both Can Still Be Wrong | Software Engineering Full Course, Lecture 13](https://www.youtube.com/watch?v=s4N9ArqM_iI) (37:34)

📘 **[Yazılı ders notları, bölümler ve tam döküm (İngilizce)](https://furkangozukara.com/videos/ai-code-and-ai-tests-agree-both-can-still-be-wrong-software/)** · 🎓 **[Dersin tam sayfası](https://furkangozukara.com/playlists/software-engineering-full-course-requirements-design-testing-delivery/)** · 📺 **[Oynatma listesi](https://www.youtube.com/playlist?list=PLS3U3BEQ-9C0)** · 📦 **[14 dersin tamamı](../../README.tr.md)**

🌐 [This page in English](README.md)

## Bu dersin sorusu

**Makul görünen çıktı amaçlanan davranışı karşılıyor mu ve bunu kim doğrulayabilir?**

## Bu derste neler öğreneceksiniz?

- Üretilmiş bir adayı açık gereksinimlere ve bağımsız kontrollere göre değerlendirmek.
- Üretilen kod ile üretilen testlerin uyuşmasının neden zayıf kanıt olabileceğini açıklamak.
- Otomatik bir mühendislik eylemine uygun yetkileri ve onay sınırlarını belirlemek.
- Otomatik bir iş akışını yönlendirmeye çalışan güvenilmeyen içeriği tanımak.
- Artan çıktıyı, doğrulanmış teslimdeki ve sürdürülebilir anlayıştaki iyileşmeden ayırmak.

## Ders sunumu ve PDF

| | Etkileşimli sunum | PDF |
|---|---|---|
| Türkçe | [sunum dosyası](../../site/weeks/week-13.tr.html) | [PDF](../../site/pdf/week-13.tr.pdf) |
| İngilizce | [sunum dosyası](../../site/weeks/week-13.html) | [PDF](../../site/pdf/week-13.pdf) |

PDF doğrudan GitHub üzerinde açılır.

**Sunum nasıl açılır?** Depoyu indirin (yeşil **Code** düğmesi, **Download ZIP**) ya da klonlayın, sonra `site/weeks/week-13.tr.html` dosyasını Chrome veya Edge ile açın. Sunumlar düz HTML, CSS ve JavaScript ile yazıldı: kurulum ve internet bağlantısı gerekmez. Sağ ve Sol ok sayfayı değiştirir, Aşağı ve Yukarı ok gösterimi adım adım ilerletir.

## Sekiz etkileşimli sahne

Her sahne bir durumu gösterir, sonucu tahmin etmenizi ister, tek bir koşulu değiştirir ve arkasındaki ilkeyi adlandırır.

1. Akıcı bir açıklama kodu doğru yapar mı?
2. Kod ile testleri uyuşuyorsa kuralı kim kontrol etti?
3. Görev tanımı bir konuda susuyorsa aday ne yapar?
4. Yama hazırlamak ne kadar erişim gerektirir?
5. Asistanın okuduğu bir dosya ona emir verebilir mi?
6. Taslak hızlanırsa teslim de hızlanır mı?
7. Bir yıl sonra bu değişikliği açıklayabilen biri olacak mı?
8. İş akışında yapay zekâ varsa üründe de var mıdır?

## Kendinizi sınayın

Önce kendiniz yanıtlayın, sonra yanıtı açın.

<details>
<summary>İlk adayın hatasını ne ortaya çıkarır?</summary>

120 dakikalık bir rezervasyon: bağımsız beklentiye göre geçerlidir, ama adayın üst sınırı dışarıda bırakan karşılaştırması onu reddeder.

</details>

<details>
<summary>Yalnızca bir yama hazırlamak için neden üretim ortamı erişimi verilmez?</summary>

Amaçlanan yerel eylem için gereksizdir; eylem hatalıysa ya da başka yöne çevrilirse olası sonuçları büyütür.

</details>

<details>
<summary>Depodaki bir not, iş akışına zorunlu kontrolleri atlamasını söylerse ne yapılmalı?</summary>

Güvenilmeyen içerik sayılmalıdır; asıl görevi ya da dışarıdan uygulatılan doğrulama sınırını geçersiz kılmamalıdır.

</details>

<details>
<summary>Geliştirmede asistan kullanmak ile çalışma zamanındaki bir yapay zekâ özelliği arasındaki fark nedir?</summary>

İlkinde kabul edilen kod modelsiz çalışabilir; ikincisinde model, dağıtılan davranışın parçasıdır ve kendi değerlendirme ve bağımlılık sorularını getirir.

</details>

<details>
<summary>Bir asistanın mühendislik verimliliğini artırdığını öne sürmeden önce hangi kanıt gerekir?</summary>

Karşılaştırılabilir ilgili işler, açıkça belirtilmiş ölçüm sınırları, kabul edilmiş davranış, inceleme ve yeniden çalışma maliyetleri; ayrıca görev seçimi ya da öz bildirim yanlılığı gibi sınırlılıklar.

</details>

<details>
<summary>Bir asistan, diskin her yerine yazabilen bir betikle bütün kod deposunda yeniden adlandırma öneriyor. Bu görev hangi yetkiyi gerektirir?</summary>

Yazmayı ilgili çalışma kopyasıyla sınırlayın; kabul etmeden önce önerilen değişiklikleri gözden geçirin ve ilgili kontrolleri çalıştırın. Depodaki metinler bu yetkiyi genişletmemelidir; bağımsız olarak uygulatılan kapsam ve geri dönülebilen geçmiş, yararlı bir otomatik değişikliği sınırlar içinde tutar.

</details>

---

Önceki: [Ders 12: Bakım, evrim ve sürdürülebilir değişim](../lecture-12/README.tr.md) · Sonraki: [Ders 14: Yaşam döngüsünü tek bir mühendislik kararıyla birbirine bağlamak](../lecture-14/README.tr.md)
