import type { CurriculumTask } from '../types';

export const SQL_TASKS: CurriculumTask[] = [
  // KOLAY (4)
  {
    id: 'sql-01',
    code: 'SQL-01',
    track: 'sql',
    difficulty: 'kolay',
    title: 'Ankaralı Öğrencileri Listele',
    curriculum: 'MTAL 10. Sınıf · SELECT ve WHERE',
    description:
      '`ogrenciler` tablosundan şehri `"Ankara"` olan öğrencilerin `ad` ve `sinif` sütunlarını `ad` sütununa göre artan (ASC) sırada getirin.',
    starterCode: `-- Ankara sehrindeki ogrencilerin ad ve sinif bilgilerini listeleyin\nSELECT \nFROM ogrenciler\n`,
    bugHuntCode: `SELECT ad, sinif\nFROM ogrenciler\nWHERE sehir = 'Konya'\nORDER BY ad ASC;`,
    bugHuntPrompt: 'Filtrelenen şehir adı yanlış yazılmış. Koşulu kontrol edin.',
    solutionCode: `SELECT ad, sinif\nFROM ogrenciler\nWHERE sehir = 'Ankara'\nORDER BY ad ASC;`,
    hints: [
      '`SELECT ad, sinif FROM ogrenciler` ile yalnızca istenen iki sütunu seçin.',
      'Metin karşılaştırmasında tek tırnak kullanın: `WHERE sehir = \'Ankara\'`.',
      'Sonuna `ORDER BY ad ASC` ekleyin.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Ankaralı öğrenciler (sıralı)',
        expectedColumns: ['ad', 'sinif'],
        expectedRows: [
          ['Ayşe Yılmaz', '10-A'],
          ['Selin Aydın', '11-A'],
          ['Zeynep Demir', '11-B']
        ]
      }
    ]
  },
  {
    id: 'sql-02',
    code: 'SQL-02',
    track: 'sql',
    difficulty: 'kolay',
    title: 'En Kalın 3 Kitap',
    curriculum: 'MTAL 10. Sınıf · ORDER BY ve LIMIT',
    description:
      '`kitaplar` tablosundan sayfa sayısı en yüksek olan ilk 3 kitabın `baslik` ve `sayfa` sütunlarını azalan sırada getirin.',
    starterCode: `-- En fazla sayfaya sahip ilk 3 kitabi listeleyin\nSELECT baslik, sayfa\nFROM kitaplar\n`,
    bugHuntCode: `SELECT baslik, sayfa\nFROM kitaplar\nORDER BY sayfa ASC\nLIMIT 3;`,
    bugHuntPrompt: 'Sıralama yönü en az sayfadan en çoğa doğru ayarlanmış.',
    solutionCode: `SELECT baslik, sayfa\nFROM kitaplar\nORDER BY sayfa DESC\nLIMIT 3;`,
    hints: [
      'Büyükten küçüğe sıralamak için `ORDER BY sayfa DESC` kullanın.',
      'İlk 3 satırla sınırlamak için `LIMIT 3` ekleyin.',
      'Sütun sırası `baslik, sayfa` olmalıdır.'
    ],
    tests: [
      {
        id: 't1',
        label: 'En kalın 3 kitap',
        expectedColumns: ['baslik', 'sayfa'],
        expectedRows: [
          ['Anadolu Tarihi', 420],
          ['Python ile İlk Adım', 310],
          ['Veritabanı Tasarımı', 280]
        ]
      }
    ]
  },
  {
    id: 'sql-03',
    code: 'SQL-03',
    track: 'sql',
    difficulty: 'kolay',
    title: 'Ekonomik Aksesuarlar',
    curriculum: 'MTAL 10. Sınıf · AND / Karşılaştırma',
    description:
      '`urunler` tablosundan kategorisi `"Aksesuar"` ve fiyatı `500` TL’den küçük olan ürünlerin `ad` ve `fiyat` bilgilerini fiyata göre artan sırada getirin.',
    starterCode: `-- Kategorisi Aksesuar ve fiyati < 500 olan urunler\nSELECT ad, fiyat\nFROM urunler\n`,
    bugHuntCode: `SELECT ad, fiyat\nFROM urunler\nWHERE kategori = 'Aksesuar' OR fiyat < 500\nORDER BY fiyat ASC;`,
    bugHuntPrompt: 'İki koşulun AYNI ANDA sağlanması gerekirken `OR` bağlacı kullanılmış.',
    solutionCode: `SELECT ad, fiyat\nFROM urunler\nWHERE kategori = 'Aksesuar' AND fiyat < 500\nORDER BY fiyat ASC;`,
    hints: [
      'Her iki şartın birlikte sağlanması için `AND` kullanın.',
      'Koşul: `WHERE kategori = \'Aksesuar\' AND fiyat < 500`.',
      'Fiyata göre artan sıralama: `ORDER BY fiyat ASC`.'
    ],
    tests: [
      {
        id: 't1',
        label: '500 TL altı aksesuarlar',
        expectedColumns: ['ad', 'fiyat'],
        expectedRows: [
          ['HDMI Kablo', 180],
          ['Laptop Standı', 350]
        ]
      }
    ]
  },
  {
    id: 'sql-04',
    code: 'SQL-04',
    track: 'sql',
    difficulty: 'kolay',
    title: 'Benzersiz Şehir Listesi',
    curriculum: 'MTAL 10. Sınıf · DISTINCT',
    description:
      '`ogrenciler` tablosundaki tüm benzersiz `sehir` değerlerini alfabetik (ASC) sırada listeleyin.',
    starterCode: `-- Tekrarsiz sehir listesini alfabetik getirin\nSELECT \nFROM ogrenciler\n`,
    bugHuntCode: `SELECT sehir\nFROM ogrenciler\nORDER BY sehir ASC;`,
    bugHuntPrompt: 'Aynı şehirler birden fazla kez tekrarlanıyor; benzersizleştirme anahtar kelimesi eksik.',
    solutionCode: `SELECT DISTINCT sehir\nFROM ogrenciler\nORDER BY sehir ASC;`,
    hints: [
      'Tekrarlanan satırları kaldırmak için `SELECT DISTINCT sehir` kullanın.',
      'Alfabetik sıralama için `ORDER BY sehir ASC` ekleyin.',
      'Ankara ve Konya yalnızca birer kez görünmelidir.'
    ],
    tests: [
      {
        id: 't1',
        label: '5 benzersiz şehir',
        expectedColumns: ['sehir'],
        expectedRows: [['Ankara'], ['Eskişehir'], ['Kayseri'], ['Konya'], ['Sivas']]
      }
    ]
  },

  // ORTA (4)
  {
    id: 'sql-05',
    code: 'SQL-05',
    track: 'sql',
    difficulty: 'orta',
    title: 'Sınıflara Göre Öğrenci Sayısı',
    curriculum: 'MTAL 11. Sınıf · GROUP BY ve COUNT',
    description:
      '`ogrenciler` tablosunda her `sinif` için öğrenci sayısını `sayi` takma adıyla hesaplayın. Sonucu `sinif` sütununa göre artan sırada getirin.',
    starterCode: `-- Her siniftaki ogrenci sayisini (sinif, sayi) olarak listeleyin\nSELECT sinif, COUNT(*) AS sayi\nFROM ogrenciler\n`,
    bugHuntCode: `SELECT sinif, COUNT(*) AS sayi\nFROM ogrenciler\nORDER BY sinif ASC;`,
    bugHuntPrompt: 'Sınıf bazında gruplama yapılmadığı için tüm öğrenciler tek satırda toplanmış.',
    solutionCode: `SELECT sinif, COUNT(*) AS sayi\nFROM ogrenciler\nGROUP BY sinif\nORDER BY sinif ASC;`,
    hints: [
      'Toplama fonksiyonuyla birlikte gruplamak istediğiniz sütunu `GROUP BY sinif` içine yazın.',
      'Sütun takma adını tam olarak `AS sayi` verin.',
      'Sonuçları `ORDER BY sinif ASC` ile sıralayın.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Sınıf bazlı sayım',
        expectedColumns: ['sinif', 'sayi'],
        expectedRows: [
          ['10-A', 2],
          ['10-B', 1],
          ['11-A', 1],
          ['11-B', 2],
          ['12-A', 2]
        ]
      }
    ]
  },
  {
    id: 'sql-06',
    code: 'SQL-06',
    track: 'sql',
    difficulty: 'orta',
    title: 'Kategorilere Göre Stok Toplamı',
    curriculum: 'MTAL 11. Sınıf · SUM, GROUP BY ve HAVING',
    description:
      '`kitaplar` tablosunda toplam stoku `4` veya daha fazla olan kategorileri `kategori` ve `toplam_stok` sütunlarıyla, `toplam_stok` azalan sırada getirin.',
    starterCode: `-- Toplam stoku >= 4 olan kitap kategorilerini listeleyin\nSELECT kategori, SUM(stok) AS toplam_stok\nFROM kitaplar\n`,
    bugHuntCode: `SELECT kategori, SUM(stok) AS toplam_stok\nFROM kitaplar\nWHERE stok >= 4\nGROUP BY kategori\nORDER BY toplam_stok DESC;`,
    bugHuntPrompt: 'Grup toplamı filtrelenmesi gerekirken satır bazlı `WHERE` kullanıldığı için 3 stoklu kitaplar dışarıda kalmış.',
    solutionCode: `SELECT kategori, SUM(stok) AS toplam_stok\nFROM kitaplar\nGROUP BY kategori\nHAVING SUM(stok) >= 4\nORDER BY toplam_stok DESC;`,
    hints: [
      'Grup sonuçlarını filtrelemek için `WHERE` yerine `HAVING` kullanılır.',
      '`GROUP BY kategori HAVING SUM(stok) >= 4` yazın.',
      'Azalan sıra için `ORDER BY toplam_stok DESC` ekleyin.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Yüksek stoklu kategoriler',
        expectedColumns: ['kategori', 'toplam_stok'],
        expectedRows: [
          ['Bilişim', 12],
          ['Bilim', 6]
        ]
      }
    ]
  },
  {
    id: 'sql-07',
    code: 'SQL-07',
    track: 'sql',
    difficulty: 'orta',
    title: 'Öğrenci Sınav Puanları (INNER JOIN)',
    curriculum: 'MTAL 11. Sınıf · İlişkisel Tablo Birleştirme',
    description:
      '`notlar` ile `ogrenciler` tablolarını birleştirerek puanı `90` ve üzeri olan kayıtların `ogrenciler.ad` (sütun adı `ad`) ve `notlar.puan` (`puan`) bilgilerini puana göre azalan sırada getirin.',
    starterCode: `-- Puan >= 90 olan ogrenci adlarini ve puanlarini JOIN ile getirin\nSELECT o.ad, n.puan\nFROM notlar n\n`,
    bugHuntCode: `SELECT o.ad, n.puan\nFROM notlar n\nINNER JOIN ogrenciler o ON n.id = o.id\nWHERE n.puan >= 90\nORDER BY n.puan DESC;`,
    bugHuntPrompt: 'JOIN bağlantısı `n.ogrenci_id = o.id` yerine yanlışlıkla `n.id = o.id` üzerinden kurulmuş.',
    solutionCode: `SELECT o.ad, n.puan\nFROM notlar n\nINNER JOIN ogrenciler o ON n.ogrenci_id = o.id\nWHERE n.puan >= 90\nORDER BY n.puan DESC;`,
    hints: [
      'Yabancı anahtar `notlar.ogrenci_id`, birincil anahtar `ogrenciler.id` ile eşleştirilmelidir.',
      '90 ve üzeri puanlar için `WHERE n.puan >= 90` ekleyin.',
      'Büyükten küçüğe sıralamak için `ORDER BY n.puan DESC` yazın.'
    ],
    tests: [
      {
        id: 't1',
        label: '90 ve üzeri notlar',
        expectedColumns: ['ad', 'puan'],
        expectedRows: [
          ['Zeynep Demir', 95],
          ['Ayşe Yılmaz', 92],
          ['Zeynep Demir', 91],
          ['Burak Öztürk', 90]
        ]
      }
    ]
  },
  {
    id: 'sql-08',
    code: 'SQL-08',
    track: 'sql',
    difficulty: 'orta',
    title: 'Teslim Edilmemiş Kitaplar',
    curriculum: 'MTAL 11. Sınıf · Çoklu Tablo JOIN',
    description:
      '`odunc`, `kitaplar` ve `uyeler` tablolarını birleştirerek `teslim = 0` olan kayıtların kitap başlığını (`baslik`) ve üye adını (`ad`) başlığa göre artan sırada getirin.',
    starterCode: `-- Teslim edilmemis (teslim = 0) odunc kayitlarinda kitap basligi ve uye adi\nSELECT k.baslik, u.ad\nFROM odunc od\n`,
    bugHuntCode: `SELECT k.baslik, u.ad\nFROM odunc od\nINNER JOIN kitaplar k ON od.kitap_id = k.id\nINNER JOIN uyeler u ON od.uye_id = u.id\nWHERE od.teslim = 1\nORDER BY k.baslik ASC;`,
    bugHuntPrompt: 'Koşul teslim edilmeyenler (`0`) yerine teslim edilenleri (`1`) filtreliyor.',
    solutionCode: `SELECT k.baslik, u.ad\nFROM odunc od\nINNER JOIN kitaplar k ON od.kitap_id = k.id\nINNER JOIN uyeler u ON od.uye_id = u.id\nWHERE od.teslim = 0\nORDER BY k.baslik ASC;`,
    hints: [
      '`odunc` tablosunu `kitaplar` (`od.kitap_id = k.id`) ve `uyeler` (`od.uye_id = u.id`) ile birleştirin.',
      'Teslim edilmemiş kayıtlar `WHERE od.teslim = 0` ile seçilir.',
      '`ORDER BY k.baslik ASC` ile alfabetik sıralayın.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Teslim edilmeyen 2 kitap',
        expectedColumns: ['baslik', 'ad'],
        expectedRows: [
          ['Python ile İlk Adım', 'Ayşe Yılmaz'],
          ['Veritabanı Tasarımı', 'Fatma Hoca']
        ]
      }
    ]
  },

  // ZOR (4)
  {
    id: 'sql-09',
    code: 'SQL-09',
    track: 'sql',
    difficulty: 'zor',
    title: 'Ders Bazlı Ortalama Puan',
    curriculum: 'MTAL 11. Sınıf · JOIN + GROUP BY + AVG',
    description:
      '`dersler` ve `notlar` tablolarını birleştirerek her dersin adını (`ders`) ve ortalama puanını (`ortalama`) hesaplayın. Ortalamaya göre azalan sırada listeleyin.',
    starterCode: `-- Her dersin adini ve ortalama puanini (ders, ortalama) olarak listeleyin\nSELECT d.ad AS ders, AVG(n.puan) AS ortalama\nFROM dersler d\n`,
    bugHuntCode: `SELECT d.ad AS ders, SUM(n.puan) AS ortalama\nFROM dersler d\nINNER JOIN notlar n ON d.id = n.ders_id\nGROUP BY d.ad\nORDER BY ortalama DESC;`,
    bugHuntPrompt: 'Ortalama yerine toplam (`SUM`) fonksiyonu çağrılmış.',
    solutionCode: `SELECT d.ad AS ders, AVG(n.puan) AS ortalama\nFROM dersler d\nINNER JOIN notlar n ON d.id = n.ders_id\nGROUP BY d.ad\nORDER BY ortalama DESC;`,
    hints: [
      '`dersler d INNER JOIN notlar n ON d.id = n.ders_id` bağlantısını kurun.',
      'Ortalama almak için `AVG(n.puan) AS ortalama` ve `GROUP BY d.ad` kullanın.',
      'Sonucu `ORDER BY ortalama DESC` ile sıralayın.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Ders ortalamaları',
        expectedColumns: ['ders', 'ortalama'],
        expectedRows: [
          ['Web Tasarımı', 87.5],
          ['Programlama Temelleri', 85.75],
          ['Matematik', 78],
          ['Veritabanı Organizasyonu', 77.25]
        ]
      }
    ]
  },
  {
    id: 'sql-10',
    code: 'SQL-10',
    track: 'sql',
    difficulty: 'zor',
    title: 'Tamamlanan Sipariş Cirosu',
    curriculum: 'MTAL 11. Sınıf · Hesaplanan Sütun ve JOIN',
    description:
      '`siparisler`, `musteriler` ve `urunler` tablolarını birleştirerek yalnızca `durum = \'Tamamlandı\'` olan siparişlerde müşteri bazında toplam ciroyu (`musteri`, `ciro`) hesaplayın. Ciroya göre azalan sırada getirin.',
    starterCode: `-- Tamamlanan siparislerde musteri bazli toplam ciro (musteri, ciro)\nSELECT m.ad AS musteri, SUM(s.adet * u.fiyat) AS ciro\nFROM siparisler s\n`,
    bugHuntCode: `SELECT m.ad AS musteri, SUM(s.adet * u.fiyat) AS ciro\nFROM siparisler s\nINNER JOIN musteriler m ON s.musteri_id = m.id\nINNER JOIN urunler u ON s.urun_id = u.id\nGROUP BY m.ad\nORDER BY ciro DESC;`,
    bugHuntPrompt: '`Beklemede` ve `İptal` siparişleri filtrelenmediği için ciroya dahil ediliyor.',
    solutionCode: `SELECT m.ad AS musteri, SUM(s.adet * u.fiyat) AS ciro\nFROM siparisler s\nINNER JOIN musteriler m ON s.musteri_id = m.id\nINNER JOIN urunler u ON s.urun_id = u.id\nWHERE s.durum = 'Tamamlandı'\nGROUP BY m.ad\nORDER BY ciro DESC;`,
    hints: [
      'Ciro formülü: `SUM(s.adet * u.fiyat) AS ciro`.',
      'Sadece tamamlananları almak için `WHERE s.durum = \'Tamamlandı\'` koşulunu `GROUP BY` öncesine yazın.',
      '`GROUP BY m.ad ORDER BY ciro DESC` ile sıralayın.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Müşteri bazlı tamamlanan ciro',
        expectedColumns: ['musteri', 'ciro'],
        expectedRows: [
          ['Anadolu Lisesi Lab', 14100],
          ['Bozkır Teknoloji', 4800],
          ['Genç Kodlama Kulübü', 2100]
        ]
      }
    ]
  },
  {
    id: 'sql-11',
    code: 'SQL-11',
    track: 'sql',
    difficulty: 'zor',
    title: 'Hiç Ödünç Almayan Üyeler (LEFT JOIN)',
    curriculum: 'MTAL 11. Sınıf · LEFT JOIN ve IS NULL',
    description:
      '`uyeler` tablosunu `odunc` tablosuyla `LEFT JOIN` yaparak hiç kitap ödünç almamış üyelerin `ad` bilgisini getirin.',
    starterCode: `-- Hic odunc kaydi olmayan uyelerin adlarini bulun\nSELECT u.ad\nFROM uyeler u\n`,
    bugHuntCode: `SELECT u.ad\nFROM uyeler u\nINNER JOIN odunc o ON u.id = o.uye_id\nWHERE o.id IS NULL;`,
    bugHuntPrompt: '`INNER JOIN` eşleşmeyen satırları baştan attığı için sonuç boş dönüyor.',
    solutionCode: `SELECT u.ad\nFROM uyeler u\nLEFT JOIN odunc o ON u.id = o.uye_id\nWHERE o.id IS NULL;`,
    hints: [
      'Eşleşmeyen sol tablo kayıtlarını korumak için `LEFT JOIN` kullanın.',
      'Ödünç kaydı olmayan satırlarda sağ tablo sütunları `NULL` olur.',
      'Filtre olarak `WHERE o.id IS NULL` yazın.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Ödünç kaydı olmayan üye',
        expectedColumns: ['ad'],
        expectedRows: [['Ali Çelik']]
      }
    ]
  },
  {
    id: 'sql-12',
    code: 'SQL-12',
    track: 'sql',
    difficulty: 'zor',
    title: 'İki veya Daha Fazla Sınavı Olan Öğrenciler',
    curriculum: 'MTAL 11. Sınıf · JOIN + GROUP BY + HAVING + COUNT',
    description:
      'En az 2 sınav notu bulunan öğrencilerin adını (`ad`), sınav sayısını (`sinav_sayisi`) ve not ortalamasını (`ortalama`) ortalamaya göre azalan sırada listeleyin.',
    starterCode: `-- En az 2 sinavi olan ogrenciler: ad, sinav_sayisi, ortalama\nSELECT o.ad, COUNT(n.id) AS sinav_sayisi, AVG(n.puan) AS ortalama\nFROM ogrenciler o\n`,
    bugHuntCode: `SELECT o.ad, COUNT(n.id) AS sinav_sayisi, AVG(n.puan) AS ortalama\nFROM ogrenciler o\nINNER JOIN notlar n ON o.id = n.ogrenci_id\nGROUP BY o.ad\nHAVING COUNT(n.id) > 2\nORDER BY ortalama DESC;`,
    bugHuntPrompt: '`> 2` koşulu tam olarak 2 sınavı olan öğrencileri dışarıda bırakıyor.',
    solutionCode: `SELECT o.ad, COUNT(n.id) AS sinav_sayisi, AVG(n.puan) AS ortalama\nFROM ogrenciler o\nINNER JOIN notlar n ON o.id = n.ogrenci_id\nGROUP BY o.ad\nHAVING COUNT(n.id) >= 2\nORDER BY ortalama DESC;`,
    hints: [
      '`ogrenciler o INNER JOIN notlar n ON o.id = n.ogrenci_id` ile birleştirin.',
      'En az 2 sınav için `HAVING COUNT(n.id) >= 2` kullanın.',
      '`ORDER BY ortalama DESC` ile en yüksek ortalamadan başlayarak sıralayın.'
    ],
    tests: [
      {
        id: 't1',
        label: 'Çoklu sınava giren öğrenciler',
        expectedColumns: ['ad', 'sinav_sayisi', 'ortalama'],
        expectedRows: [
          ['Zeynep Demir', 2, 93],
          ['Ayşe Yılmaz', 2, 90],
          ['Mehmet Kaya', 2, 77],
          ['Ali Çelik', 2, 76.5]
        ]
      }
    ]
  }
];
