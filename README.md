<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./public/brand/bozkiredu-white.png" />
    <source media="(prefers-color-scheme: light)" srcset="./public/brand/bozkiredu-black.png" />
    <img alt="BozkırEdu" src="./public/brand/bozkiredu-black.png" width="320" />
  </picture>
</p>

# BozkırEdu Kod

[![Site](https://img.shields.io/badge/Site-kod.bozkiredu.org-000000?style=flat-square)](https://kod.bozkiredu.org/)
[![Lisans](https://img.shields.io/badge/Lisans-MIT%20%2B%20CC%20BY--SA%204.0-000000?style=flat-square)](LICENSE)
[![Çevrimdışı](https://img.shields.io/badge/PWA-%C3%87evrimd%C4%B1%C5%9F%C4%B1%20Haz%C4%B1r-115e2a?style=flat-square)](public/manifest.webmanifest)
[![Başlangıç JS](https://img.shields.io/badge/JS%20Gzip-%3C%2065%20kB-000000?style=flat-square)](scripts/check-budget.mjs)

BozkırEdu Kod, tarayıcı içinde internetsiz çalışabilen ücretsiz, reklamsız ve sunucusuz bir Python, SQL, Web/JS kodlama ve algoritma atölyesidir. Deniz Çınar Güven (BozkırAI / BozkırEdu) tarafından MTAL Bilişim ve lise algoritma öğrencileri için geliştirilmiştir.

![BozkırEdu Kod 960x540 Canlı Demo](docs/assets/demo.gif)

![BozkırEdu Kod Ekran Görüntüsü (1440x900)](docs/assets/preview.png)

## Neler İçerir?

### Sıfır Üyelik ve Yerel Kayıt
Uygulama doğrudan konuk modunda açılır; ad ve okul bilgisi isteğe bağlıdır. Çözülen görevler, Hata Avı kayıtları ve kod taslakları cihazınızda (`localStorage` ve `IndexedDB`) tutulur. Tüm ilerlemeyi tek bir `.json` dosyasına aktarabilir, başka bir bilgisayara **Birleştir** veya **Üzerine Yaz** seçeneğiyle taşıyabilirsiniz.

### Üç Tarayıcı İçi Çalışma Ortamı
- **Python Atölyesi:** Yerleşik çevrimdışı Python yorumlayıcısı standart çıktıyı, değişken tablosunu, `Girdi (stdin)` kutusuyla `input()` çağrılarını ve satır numaralı Türkçe hata mesajlarını üretir. **Adım İzle** özelliği kodunuzu satır satır çalıştırıp `Adımlar` sekmesinde `Geri / Oynat / İleri` kontrolleriyle değişken değişimlerini gösterir. İnternet varken isterseniz lazy yüklenen Pyodide WASM motorunu açabilirsiniz.
- **SQL Laboratuvarı:** Sıfır ağ bağımlılığıyla çalışan yerleşik JS SQL motoru, hazır **Okul**, **Kütüphane** ve **Satış** tabloları üzerinde `SELECT`, `DISTINCT`, `WHERE`, `LIKE`, `IN`, `BETWEEN`, `INNER JOIN`, `LEFT JOIN`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`, `INSERT`, `UPDATE` ve `DELETE` sorgularını çalıştırır. Yan panelde etkileşimli **ER Şeması** (PK/FK ilişkileri), çıktı panelinde ise **Yürütme Planı** (`FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → DISTINCT → LIMIT` aşamaları) bulunur.
- **Web / JS Laboratuvarı:** İzole `iframe` (`sandbox="allow-scripts"`) içinde HTML, CSS ve JavaScript önizlemesini ve konsol çıktılarını birlikte gösterir; **HTML İndir** düğmesiyle çalışmayı tek `.html` dosyası olarak dışa aktarır.

### 36 Küratörlü Görev, Hata Avı, Özel Görev QR ve Görselleştirici
- **36 Görev ve Kapanabilir Yan Panel:** Python (12), SQL (12) ve JS/Algoritma (12) alanlarında Kolay, Orta ve Zor seviyelerde hazırlanmış Türkçe problemler, otomatik birim testleri ve 3 kademeli ipuçları içerir. Görev/şema yan paneli daraltılıp açılabilir ve tercihiniz yerel olarak saklanır.
- **Hata Avı Modu:** Her görevde bilerek bozulmuş bir kod sürümü yer alır; amaç hatanın satırını bulup tüm testleri yeniden geçirmektir.
- **Öğretmen Özel Görev (`#ozel=` + QR Kod) ve Derin Bağlantı:** Herhangi bir sunucuya ihtiyaç duymadan kendi görevinizi hazırlayıp `#ozel=` bağlantısına ve yerel olarak çizilen SVG QR koda dönüştürebilirsiniz. `?ortam=sql&gorev=sql-05&hataAvi=1` gibi bağlantılarla da doğrudan ilgili görev açılır.
- **Algoritma Görselleştirici:** Bubble Sort, Binary Search ve Döngü/Değişken Adım İzleyici üzerinde ileri, geri, oynat ve hız kontrolleriyle her adımı izlemenizi sağlar.

### Ücretsiz OpenRouter BYOK (BozkırAI Kod Koçu)
- OpenRouter API anahtarınız (`sk-or-v1-...`) yalnızca kendi tarayıcınızda (`localStorage`) kalır, hiçbir sunucuya gönderilmez.
- Varsayılan model `openrouter/free` olarak gelir. Listede `nvidia/nemotron-3-ultra-550b-a55b:free`, `google/gemma-4-31b-it:free`, `google/gemma-4-26b-a4b-it:free` ve `nvidia/nemotron-3.5-lightning:free` hazır bulunur; dilerseniz `openrouter.ai/api/v1/models` üzerinden aktif `:free` modelleri canlı yenileyebilir veya özel model kimliği yazabilirsiniz.
- Koç tam çözüm kodu vermez; hatanın hangi satırda ve hangi mantıkta olduğunu 2–3 kısa Türkçe adımda açıklayıp yönlendirir.
- API anahtarı girmeden de **İstemi Kopyala** düğmesiyle kodunuzu ve hata çıktınızı tek tıkla panoya kopyalayabilirsiniz.

### Tasarım, Temalar ve Performans
- **6 Tema ve Düşük RAM Modu:** Saf Beyaz (`#FFFFFF`), OLED Siyah (`#000000`), Kâğıt & Mürekkep, Gece Grafit, Terminal ve Yüksek Kontrast temalarıyla gelir. Tek tıkla Animasyonsuz / Düşük RAM modu animasyonları ve cam efektlerini kapatır.
- **Hafif Mimari:** Harici UI veya grafik kütüphanesi içermez. Yerel `Plus Jakarta Sans Variable` ve `JetBrains Mono Variable` `.woff2` fontlarıyla çevrimdışı çalışır; başlangıç JS gzip boyutu 65 kB, CSS gzip boyutu 20 kB altındadır.

## Kurulum ve Doğrulama Komutları

```bash
npm install
npm run dev           # Yerel geliştirme sunucusu
npm run typecheck     # TypeScript tip kontrolü
npm test              # Vitest + React Testing Library testleri
npm run build         # Üretim derlemesi (dist/)
npm run check:budget  # Başlangıç JS/CSS gzip bütçe kontrolü
```

## Lisans

- **Kaynak Kod:** [MIT Lisansı](LICENSE) © 2026 Deniz Çınar Güven (BozkırAI / BozkırEdu).
- **Görev ve Müfredat İçerikleri (`src/data/tasks*.ts`):** Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0).
