import type { SqlRow, SqlTableSchema } from '../types';

export const SQL_SCHEMAS: SqlTableSchema[] = [
  {
    name: 'ogrenciler',
    domain: 'Okul',
    description: 'MTAL ve lise öğrenci kayıtları',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'ad', type: 'TEXT' },
      { name: 'sinif', type: 'TEXT' },
      { name: 'sehir', type: 'TEXT' },
      { name: 'yas', type: 'INT' }
    ]
  },
  {
    name: 'dersler',
    domain: 'Okul',
    description: 'Okul ders kataloğu ve haftalık saatleri',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'ad', type: 'TEXT' },
      { name: 'alan', type: 'TEXT' },
      { name: 'saat', type: 'INT' }
    ]
  },
  {
    name: 'notlar',
    domain: 'Okul',
    description: 'Öğrencilerin ders bazlı sınav puanları',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'ogrenci_id', type: 'INT', fk: 'ogrenciler.id' },
      { name: 'ders_id', type: 'INT', fk: 'dersler.id' },
      { name: 'puan', type: 'INT' },
      { name: 'donem', type: 'INT' }
    ]
  },
  {
    name: 'kitaplar',
    domain: 'Kütüphane',
    description: 'Okul kütüphanesi kitap arşivi',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'baslik', type: 'TEXT' },
      { name: 'yazar', type: 'TEXT' },
      { name: 'kategori', type: 'TEXT' },
      { name: 'sayfa', type: 'INT' },
      { name: 'stok', type: 'INT' }
    ]
  },
  {
    name: 'uyeler',
    domain: 'Kütüphane',
    description: 'Kütüphane üyeleri',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'ad', type: 'TEXT' },
      { name: 'rol', type: 'TEXT' },
      { name: 'aktif', type: 'INT' }
    ]
  },
  {
    name: 'odunc',
    domain: 'Kütüphane',
    description: 'Ödünç alınan kitap hareketleri',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'kitap_id', type: 'INT', fk: 'kitaplar.id' },
      { name: 'uye_id', type: 'INT', fk: 'uyeler.id' },
      { name: 'gun', type: 'INT' },
      { name: 'teslim', type: 'INT' }
    ]
  },
  {
    name: 'urunler',
    domain: 'Satış',
    description: 'Kantin / teknoloji mağazası ürünleri',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'ad', type: 'TEXT' },
      { name: 'kategori', type: 'TEXT' },
      { name: 'fiyat', type: 'REAL' },
      { name: 'stok', type: 'INT' }
    ]
  },
  {
    name: 'musteriler',
    domain: 'Satış',
    description: 'Kayıtlı müşteri listesi',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'ad', type: 'TEXT' },
      { name: 'sehir', type: 'TEXT' },
      { name: 'segment', type: 'TEXT' }
    ]
  },
  {
    name: 'siparisler',
    domain: 'Satış',
    description: 'Ürün satış siparişleri',
    columns: [
      { name: 'id', type: 'INT', pk: true },
      { name: 'musteri_id', type: 'INT', fk: 'musteriler.id' },
      { name: 'urun_id', type: 'INT', fk: 'urunler.id' },
      { name: 'adet', type: 'INT' },
      { name: 'durum', type: 'TEXT' }
    ]
  }
];

export function createInitialSqlTables(): Record<string, SqlRow[]> {
  return {
    ogrenciler: [
      { id: 1, ad: 'Ayşe Yılmaz', sinif: '10-A', sehir: 'Ankara', yas: 16 },
      { id: 2, ad: 'Mehmet Kaya', sinif: '10-A', sehir: 'Konya', yas: 16 },
      { id: 3, ad: 'Zeynep Demir', sinif: '11-B', sehir: 'Ankara', yas: 17 },
      { id: 4, ad: 'Ali Çelik', sinif: '11-B', sehir: 'Eskişehir', yas: 17 },
      { id: 5, ad: 'Elif Şahin', sinif: '10-B', sehir: 'Kayseri', yas: 15 },
      { id: 6, ad: 'Burak Öztürk', sinif: '12-A', sehir: 'Konya', yas: 18 },
      { id: 7, ad: 'Selin Aydın', sinif: '11-A', sehir: 'Ankara', yas: 17 },
      { id: 8, ad: 'Emre Yıldız', sinif: '12-A', sehir: 'Sivas', yas: 18 }
    ],
    dersler: [
      { id: 1, ad: 'Programlama Temelleri', alan: 'Bilişim', saat: 6 },
      { id: 2, ad: 'Veritabanı Organizasyonu', alan: 'Bilişim', saat: 4 },
      { id: 3, ad: 'Matematik', alan: 'Kültür', saat: 5 },
      { id: 4, ad: 'Web Tasarımı', alan: 'Bilişim', saat: 4 }
    ],
    notlar: [
      { id: 1, ogrenci_id: 1, ders_id: 1, puan: 92, donem: 1 },
      { id: 2, ogrenci_id: 1, ders_id: 2, puan: 88, donem: 1 },
      { id: 3, ogrenci_id: 2, ders_id: 1, puan: 74, donem: 1 },
      { id: 4, ogrenci_id: 2, ders_id: 3, puan: 80, donem: 1 },
      { id: 5, ogrenci_id: 3, ders_id: 1, puan: 95, donem: 1 },
      { id: 6, ogrenci_id: 3, ders_id: 2, puan: 91, donem: 1 },
      { id: 7, ogrenci_id: 4, ders_id: 2, puan: 68, donem: 1 },
      { id: 8, ogrenci_id: 4, ders_id: 4, puan: 85, donem: 1 },
      { id: 9, ogrenci_id: 5, ders_id: 1, puan: 82, donem: 1 },
      { id: 10, ogrenci_id: 6, ders_id: 4, puan: 90, donem: 1 },
      { id: 11, ogrenci_id: 7, ders_id: 3, puan: 76, donem: 1 },
      { id: 12, ogrenci_id: 8, ders_id: 2, puan: 62, donem: 1 }
    ],
    kitaplar: [
      { id: 1, baslik: 'Algoritmaların Mantığı', yazar: 'Kemal Arslan', kategori: 'Bilişim', sayfa: 240, stok: 5 },
      { id: 2, baslik: 'Python ile İlk Adım', yazar: 'Deniz Aksoy', kategori: 'Bilişim', sayfa: 310, stok: 3 },
      { id: 3, baslik: 'Veritabanı Tasarımı', yazar: 'Kemal Arslan', kategori: 'Bilişim', sayfa: 280, stok: 4 },
      { id: 4, baslik: 'Bozkırda Yıldızlar', yazar: 'Orhan Karaca', kategori: 'Roman', sayfa: 190, stok: 2 },
      { id: 5, baslik: 'Anadolu Tarihi', yazar: 'Nalan Erdem', kategori: 'Tarih', sayfa: 420, stok: 1 },
      { id: 6, baslik: 'Sayılar ve Mantık', yazar: 'Murat Tekin', kategori: 'Bilim', sayfa: 215, stok: 6 }
    ],
    uyeler: [
      { id: 1, ad: 'Ayşe Yılmaz', rol: 'Ogrenci', aktif: 1 },
      { id: 2, ad: 'Mehmet Kaya', rol: 'Ogrenci', aktif: 1 },
      { id: 3, ad: 'Fatma Hoca', rol: 'Ogretmen', aktif: 1 },
      { id: 4, ad: 'Ali Çelik', rol: 'Ogrenci', aktif: 0 }
    ],
    odunc: [
      { id: 1, kitap_id: 1, uye_id: 1, gun: 14, teslim: 1 },
      { id: 2, kitap_id: 2, uye_id: 1, gun: 21, teslim: 0 },
      { id: 3, kitap_id: 4, uye_id: 2, gun: 10, teslim: 1 },
      { id: 4, kitap_id: 3, uye_id: 3, gun: 30, teslim: 0 },
      { id: 5, kitap_id: 1, uye_id: 2, gun: 7, teslim: 1 }
    ],
    urunler: [
      { id: 1, ad: 'Mekanik Klavye', kategori: 'Donanım', fiyat: 1200, stok: 15 },
      { id: 2, ad: 'Optik Fare', kategori: 'Donanım', fiyat: 450, stok: 30 },
      { id: 3, ad: 'USB-C Hub', kategori: 'Aksesuar', fiyat: 650, stok: 20 },
      { id: 4, ad: '24 inç Monitör', kategori: 'Donanım', fiyat: 4800, stok: 8 },
      { id: 5, ad: 'Laptop Standı', kategori: 'Aksesuar', fiyat: 350, stok: 25 },
      { id: 6, ad: 'HDMI Kablo', kategori: 'Aksesuar', fiyat: 180, stok: 50 }
    ],
    musteriler: [
      { id: 1, ad: 'Bozkır Teknoloji', sehir: 'Ankara', segment: 'Kurumsal' },
      { id: 2, ad: 'Anadolu Lisesi Lab', sehir: 'Konya', segment: 'Eğitim' },
      { id: 3, ad: 'Selçuk Bilişim', sehir: 'Eskişehir', segment: 'Kurumsal' },
      { id: 4, ad: 'Genç Kodlama Kulübü', sehir: 'Ankara', segment: 'Eğitim' }
    ],
    siparisler: [
      { id: 1, musteri_id: 1, urun_id: 1, adet: 4, durum: 'Tamamlandı' },
      { id: 2, musteri_id: 2, urun_id: 2, adet: 10, durum: 'Tamamlandı' },
      { id: 3, musteri_id: 2, urun_id: 4, adet: 2, durum: 'Tamamlandı' },
      { id: 4, musteri_id: 3, urun_id: 3, adet: 5, durum: 'Beklemede' },
      { id: 5, musteri_id: 4, urun_id: 5, adet: 6, durum: 'Tamamlandı' },
      { id: 6, musteri_id: 1, urun_id: 6, adet: 12, durum: 'İptal' }
    ]
  };
}
