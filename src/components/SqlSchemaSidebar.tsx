import React from 'react';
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
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
          Tablo adına tıklayarak örnek sorgu yükleyin.
        </span>
        <button type="button" className="btn btn-sm" onClick={onResetDb}>
          DB Sıfırla
        </button>
      </div>
      {DOMAINS.map((domain) => (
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
      ))}
    </div>
  );
};
export default SqlSchemaSidebar;
