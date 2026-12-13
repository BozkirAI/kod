import { describe, expect, it } from 'vitest';
import { runSqlQuery, SqlDatabase } from '../src/engines/sqlEngine';

describe('Offline SQL Motoru', () => {
  it('SELECT, WHERE, ORDER BY ve LIMIT sorgularını doğru çalıştırır', () => {
    const res = runSqlQuery(
      "SELECT ad, sinif FROM ogrenciler WHERE sehir = 'Ankara' ORDER BY ad ASC LIMIT 2;"
    );
    expect(res.ok).toBe(true);
    expect(res.columns).toEqual(['ad', 'sinif']);
    expect(res.rows).toEqual([
      { ad: 'Ayşe Yılmaz', sinif: '10-A' },
      { ad: 'Selin Aydın', sinif: '11-A' }
    ]);
  });

  it('INNER JOIN, GROUP BY, HAVING ve AVG destekler', () => {
    const res = runSqlQuery(`
      SELECT d.ad AS ders, COUNT(n.id) AS adet, AVG(n.puan) AS ort
      FROM dersler d
      INNER JOIN notlar n ON d.id = n.ders_id
      GROUP BY d.ad
      HAVING COUNT(n.id) >= 4
      ORDER BY ort DESC;
    `);
    expect(res.ok).toBe(true);
    expect(res.rows).toEqual([
      { ders: 'Programlama Temelleri', adet: 4, ort: 85.75 },
      { ders: 'Veritabanı Organizasyonu', adet: 4, ort: 77.25 }
    ]);
  });

  it('LEFT JOIN + IS NULL ile eşleşmeyen satırları bulur', () => {
    const res = runSqlQuery(`
      SELECT u.ad
      FROM uyeler u
      LEFT JOIN odunc o ON u.id = o.uye_id
      WHERE o.id IS NULL;
    `);
    expect(res.ok).toBe(true);
    expect(res.rows).toEqual([{ ad: 'Ali Çelik' }]);
  });

  it('LIKE, IN ve BETWEEN operatörlerini çalıştırır', () => {
    const res = runSqlQuery(`
      SELECT ad, fiyat FROM urunler
      WHERE kategori IN ('Donanım', 'Aksesuar')
        AND fiyat BETWEEN 300 AND 1200
        AND ad LIKE '%a%'
      ORDER BY fiyat ASC;
    `);
    expect(res.ok).toBe(true);
    expect(res.rows.map((r) => r.ad)).toEqual(['Laptop Standı', 'Optik Fare', 'Mekanik Klavye']);
  });

  it('INSERT, UPDATE, DELETE ve DB sıfırlama işlemlerini yönetir', () => {
    const db = new SqlDatabase();
    const ins = db.execute("INSERT INTO uyeler (id, ad, rol, aktif) VALUES (99, 'Test Üye', 'Ogrenci', 1);");
    expect(ins.ok).toBe(true);
    expect(db.execute('SELECT * FROM uyeler WHERE id = 99;').rows).toHaveLength(1);

    const upd = db.execute("UPDATE uyeler SET aktif = 0 WHERE id = 99;");
    expect(upd.ok).toBe(true);
    expect(db.execute('SELECT aktif FROM uyeler WHERE id = 99;').rows[0].aktif).toBe(0);

    const del = db.execute('DELETE FROM uyeler WHERE id = 99;');
    expect(del.ok).toBe(true);
    expect(db.execute('SELECT * FROM uyeler WHERE id = 99;').rows).toHaveLength(0);

    db.reset();
    expect(db.getRowCounts().uyeler).toBe(4);
  });

  it('olmayan tablo için anlaşılır Türkçe hata döndürür', () => {
    const res = runSqlQuery('SELECT * FROM olmayan_tablo;');
    expect(res.ok).toBe(false);
    expect(res.error).toContain('bulunamadı');
  });

  it('trace: true ile SQL yürütme planı aşamalarını kaydeder', () => {
    const db = new SqlDatabase();
    const res = db.execute(
      "SELECT o.ad, n.puan FROM notlar n INNER JOIN ogrenciler o ON n.ogrenci_id = o.id WHERE n.puan >= 90 ORDER BY n.puan DESC LIMIT 2;",
      { trace: true }
    );
    expect(res.ok).toBe(true);
    expect(res.trace?.map((s) => s.stage)).toEqual([
      'FROM',
      'INNER JOIN',
      'WHERE',
      'SELECT',
      'ORDER BY',
      'LIMIT'
    ]);
    expect(res.trace?.[0].rowCount).toBe(12);
    expect(res.trace?.[2].rowCount).toBe(4);
    expect(res.trace?.[5].rowCount).toBe(2);
  });
});
