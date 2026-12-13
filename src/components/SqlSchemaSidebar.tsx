import React, { useState } from 'react';
import { SQL_SCHEMAS } from '../engines/sqlDataset';

interface SqlSchemaSidebarProps {
  rowCounts: Record<string, number>;
  onInsertSnippet: (snippet: string) => void;
  onResetDb: () => void;
}

const DOMAINS: ('Okul' | 'Kütüphane' | 'Satış')[] = ['Okul', 'Kütüphane', 'Satış'];

export const SqlSchemaSidebar: React.FC<SqlSchemaSidebarProps> = ({
  rowCounts,
  onInsertSnippet,
  onResetDb
}) => {
  const [view, setView] = useState<'list' | 'er'>('list');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 6, flexWrap: 'wrap' }}>
        <div className="seg-group" role="tablist" aria-label="Şema görünümü">
          <button
            type="button"
            role="tab"
            aria-selected={view === 'list'}
            className={`seg-btn ${view === 'list' ? 'active' : ''}`}
            onClick={() => setView('list')}
          >
            Tablolar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={view === 'er'}
            className={`seg-btn ${view === 'er' ? 'active' : ''}`}
            onClick={() => setView('er')}
          >
            ER Şeması
          </button>
        </div>
        <button type="button" className="btn btn-sm" onClick={onResetDb}>
          DB Sıfırla
        </button>
      </div>

      {view === 'er' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--ink-muted)' }}>
            Birincil (PK) ve yabancı anahtar (FK) bağlantıları. Tablo adına tıklayıp önizleyin.
          </p>

          <svg
            viewBox="0 0 248 336"
            className="er-svg"
            role="img"
            aria-label="Okul, Kütüphane ve Satış veritabanı ER ilişki diyagramı"
          >
            {/* Domain 1: Okul */}
            <text x="6" y="14" className="er-domain">OKUL (1:N)</text>
            <line x1="68" y1="44" x2="88" y2="44" className="er-line" />
            <line x1="160" y1="44" x2="180" y2="44" className="er-line" />
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM ogrenciler LIMIT 10;')}>
              <rect x="6" y="22" width="62" height="44" rx="5" />
              <text x="12" y="37" className="er-title">ogrenciler</text>
              <text x="12" y="51" className="er-col">PK id · ad</text>
            </g>
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM notlar LIMIT 10;')}>
              <rect x="88" y="22" width="72" height="54" rx="5" />
              <text x="94" y="37" className="er-title">notlar</text>
              <text x="94" y="51" className="er-col">FK ogrenci_id</text>
              <text x="94" y="64" className="er-col">FK ders_id</text>
            </g>
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM dersler LIMIT 10;')}>
              <rect x="180" y="22" width="62" height="44" rx="5" />
              <text x="186" y="37" className="er-title">dersler</text>
              <text x="186" y="51" className="er-col">PK id · ad</text>
            </g>

            {/* Domain 2: Kütüphane */}
            <text x="6" y="120" className="er-domain">KÜTÜPHANE (1:N)</text>
            <line x1="68" y1="150" x2="88" y2="150" className="er-line" />
            <line x1="160" y1="150" x2="180" y2="150" className="er-line" />
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM kitaplar LIMIT 10;')}>
              <rect x="6" y="128" width="62" height="44" rx="5" />
              <text x="12" y="143" className="er-title">kitaplar</text>
              <text x="12" y="157" className="er-col">PK id · stok</text>
            </g>
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM odunc LIMIT 10;')}>
              <rect x="88" y="128" width="72" height="54" rx="5" />
              <text x="94" y="143" className="er-title">odunc</text>
              <text x="94" y="157" className="er-col">FK kitap_id</text>
              <text x="94" y="170" className="er-col">FK uye_id</text>
            </g>
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM uyeler LIMIT 10;')}>
              <rect x="180" y="128" width="62" height="44" rx="5" />
              <text x="186" y="143" className="er-title">uyeler</text>
              <text x="186" y="157" className="er-col">PK id · rol</text>
            </g>

            {/* Domain 3: Satış */}
            <text x="6" y="226" className="er-domain">SATIŞ (1:N)</text>
            <line x1="68" y1="256" x2="88" y2="256" className="er-line" />
            <line x1="160" y1="256" x2="180" y2="256" className="er-line" />
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM musteriler LIMIT 10;')}>
              <rect x="6" y="234" width="62" height="44" rx="5" />
              <text x="12" y="249" className="er-title">musteriler</text>
              <text x="12" y="263" className="er-col">PK id · ad</text>
            </g>
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM siparisler LIMIT 10;')}>
              <rect x="88" y="234" width="72" height="54" rx="5" />
              <text x="94" y="249" className="er-title">siparisler</text>
              <text x="94" y="263" className="er-col">FK musteri_id</text>
              <text x="94" y="276" className="er-col">FK urun_id</text>
            </g>
            <g className="er-node" onClick={() => onInsertSnippet('SELECT * FROM urunler LIMIT 10;')}>
              <rect x="180" y="234" width="62" height="44" rx="5" />
              <text x="186" y="249" className="er-title">urunler</text>
              <text x="186" y="263" className="er-col">PK id · fiyat</text>
            </g>
          </svg>
        </div>
      ) : (
        DOMAINS.map((domain) => (
          <div key={domain} className="schema-group">
            <h3 className="schema-domain">{domain} Veritabanı</h3>
            {SQL_SCHEMAS.filter((t) => t.domain === domain).map((table) => (
              <div key={table.name} className="schema-table-card">
                <div className="schema-table-head">
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, padding: '2px 6px' }}
                    onClick={() => onInsertSnippet(`SELECT * FROM ${table.name} LIMIT 10;`)}
                    title={`${table.name} tablosunu önizle`}
                  >
                    {table.name}
                  </button>
                  <span className="badge">{rowCounts[table.name] ?? 0} satır</span>
                </div>
                <div className="schema-cols">
                  {table.columns.map((col) => (
                    <span key={col.name} className="schema-chip" title={col.fk ? `FK -> ${col.fk}` : col.type}>
                      {col.pk ? 'PK ' : col.fk ? 'FK ' : ''}
                      {col.name}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
};
export default SqlSchemaSidebar;
