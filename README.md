# BozkırEdu Kod (`kod.bozkiredu.org`)

BozkırEdu ekosistemi için geliştirilmiş **%100 ücretsiz, reklamsız, sunucusuz ve çevrimdışı (PWA)** çalışabilen tarayıcı içi interaktif **Python, SQL, Web/JS kodlama ve algoritma atölyesi**.

- **Geliştirici:** Deniz Çınar Güven (BozkırAI / BozkırEdu)
- **Hedef Alan Adı:** [https://kod.bozkiredu.org/](https://kod.bozkiredu.org/)
- **Kod Lisansı:** MIT
- **Görev / Müfredat İçerik Lisansı:** CC BY-SA 4.0

## Öne Çıkan Özellikler

1. **%100 Çevrimdışı & Sıfır Üyelik (Konuk Modu):**
   - Hesap, sunucu veya takipçi yoktur. İsteğe bağlı ad/okul bilgisi ve tüm görev ilerlemeleri tarayıcı içinde `localStorage` + `IndexedDB` ikilisinde saklanır.
   - Tek `.json` dosyasıyla dışa aktarım ve **Birleştir (Merge)** / **Üzerine Yaz (Overwrite)** içe aktarım desteği bulunur.

2. **3 Gerçek Tarayıcı İçi Çalışma Ortamı (Sandbox):**
   - **Python Atölyesi:** Yerleşik çevrimdışı TypeScript Python yorumlayıcısı (değişken tablosu + standart çıktı + satır numaralı Türkçe hata mesajları) ve çevrimiçiyken isteğe bağlı lazy-loaded **Pyodide WASM** desteği.
   - **SQL Laboratuvarı:** Sıfır ağ bağımlılıklı, deterministik yerleşik SQL motoru (`SELECT`, `DISTINCT`, `WHERE`, `LIKE`, `IN`, `BETWEEN`, `INNER/LEFT JOIN`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`, `INSERT/UPDATE/DELETE`) + **Okul**, **Kütüphane** ve **Satış** örnek tabloları.
   - **Web / JS Laboratuvarı:** `sandbox="allow-scripts"` izole `iframe` (`srcDoc`) canlı önizleme + `postMessage` konsol/hata yakalama.

3. **36 Küratörlü Görev + "Hata Avı" Modu:**
   - MTAL Bilişim Teknolojileri ve lise algoritma müfredatıyla uyumlu **12 Python + 12 SQL + 12 JS/Algoritma** görevi (Kolay / Orta / Zor).
   - Otomatik birim test çalıştırıcı (Beklenen vs Gerçek çıktı), 3 kademeli ipucu açıcı ve her görev için bozuk kod bulup düzeltme (**Hata Avı**) modu.

4. **Algoritma Görselleştirici:**
   - **Bubble Sort**, **Binary Search** ve **Döngü / Değişken Adım İzleyici** (İleri / Geri / Oynat / Duraklat / Hız kontrolü).

5. **Ücretsiz OpenRouter BYOK — "BozkırAI Kod Koçu":**
   - API anahtarı (`sk-or-v1-...`) yalnızca kullanıcının tarayıcısında (`localStorage`) tutulur.
   - Varsayılan ücretsiz modeller (`openrouter/free`, `nvidia/nemotron-3-ultra-550b-a55b:free`, `google/gemma-4-31b-it:free`, `google/gemma-4-26b-a4b-it:free`, `nvidia/nemotron-3.5-lightning:free`), canlı `:free` model yenileme ve özel model ID alanı.
   - **Sokratik Öğretmen:** Doğrudan tam çözüm kodu vermez; hatanın satırını ve mantığını 2–3 kısa Türkçe adımda açıklar.
   - API anahtarı olmadan da tek tıkla **Kopyalanabilir Prompt** üretir.

6. **Tasarım ve Performans Bütçesi:**
   - Saf Beyaz (`#FFFFFF`), OLED Siyah (`#000000`), Kâğıt & Mürekkep, Gece Grafit, Terminal ve Yüksek Kontrast olmak üzere **6 hazır tema** + tek tıkla **Animasyonsuz / Düşük RAM** modu.
   - Sıfır harici UI/chart kütüphanesi, sıfır harici font isteği, başlangıç JS gzip `< 65 kB` ve CSS gzip `< 20 kB`.

## Komutlar

```bash
npm install
npm run dev           # Yerel geliştirme sunucusu
npm run typecheck     # TypeScript tip kontrolü
npm test              # Vitest + React Testing Library testleri
npm run build         # Üretim derlemesi (dist/)
npm run check:budget  # Başlangıç JS/CSS gzip bütçe kontrolü
```

## Lisans

- **Kaynak Kod:** MIT Lisansı © 2026 Deniz Çınar Güven (BozkırAI / BozkırEdu).
- **Görev ve Müfredat İçerikleri (`src/data/tasks*.ts`):** Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0).
