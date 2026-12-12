import React from 'react';
import { IconCheck, IconSpark } from './Icons';
import type {
  ConsoleEntry,
  PythonRunResult,
  SqlRunResult,
  TaskEvaluationResult,
  TrackId
} from '../types';

interface OutputPanelProps {
  track: TrackId;
  mode: 'task' | 'sandbox';
  outputTab: 'output' | 'tests';
  onChangeOutputTab: (tab: 'output' | 'tests') => void;
  pythonResult: PythonRunResult | null;
  sqlResult: SqlRunResult | null;
  jsConsole: ConsoleEntry[];
  webSrcDoc: string;
  taskEval: TaskEvaluationResult | null;
  onAskCoach: () => void;
}

export const OutputPanel: React.FC<OutputPanelProps> = ({
  track,
  mode,
  outputTab,
  onChangeOutputTab,
  pythonResult,
  sqlResult,
  jsConsole,
  webSrcDoc,
  taskEval,
  onAskCoach
}) => {
  const hasError =
    (track === 'python' && pythonResult && !pythonResult.ok) ||
    (track === 'sql' && sqlResult && !sqlResult.ok) ||
    (track === 'js' && jsConsole.some((c) => c.level === 'error')) ||
    (mode === 'task' && taskEval && !taskEval.allPassed);

  return (
    <section className="panel panel-output" aria-label="Çıktı ve Test Sonuçları">
      <div className="panel-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <h2 className="panel-title">
            {mode === 'task' ? 'Çıktı ve Test Sonuçları' : 'Canlı Çalışma Çıktısı'}
          </h2>
          {mode === 'task' && (
            <div className="seg-group" role="tablist" aria-label="Sonuç görünümü">
              <button
                type="button"
                role="tab"
                aria-selected={outputTab === 'output'}
                className={`seg-btn ${outputTab === 'output' ? 'active' : ''}`}
                onClick={() => onChangeOutputTab('output')}
              >
                Çıktı
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={outputTab === 'tests'}
                className={`seg-btn ${outputTab === 'tests' ? 'active' : ''}`}
                onClick={() => onChangeOutputTab('tests')}
              >
                Testler{taskEval ? ` (${taskEval.passedCount}/${taskEval.totalCount})` : ''}
              </button>
            </div>
          )}
        </div>
        {hasError && (
          <button type="button" className="btn btn-sm" onClick={onAskCoach}>
            <IconSpark size={13} />
            AI Koça Sor
          </button>
        )}
      </div>

      <div className="panel-body">
        {mode === 'task' && outputTab === 'tests' ? (
          <div>
            {!taskEval ? (
              <div className="empty-state">
                <strong style={{ fontSize: 'var(--text-sm)' }}>Henüz test çalıştırılmadı</strong>
                <p>
                  Çözümünüzü birim testlerinden geçirmek için <strong>Testleri Çalıştır</strong> (
                  <code translate="no">Ctrl+Shift+Enter</code>) butonunu seçin.
                </p>
              </div>
            ) : (
              <>
                <div className={taskEval.allPassed ? 'ok-box' : 'error-box'} role="status" aria-live="polite">
                  <strong>
                    {taskEval.allPassed
                      ? `Tüm testler geçti (${taskEval.passedCount}/${taskEval.totalCount}).`
                      : `${taskEval.passedCount} / ${taskEval.totalCount} test geçti. Aşağıdaki beklenen ve gerçek çıktıları karşılaştırın.`}
                  </strong>{' '}
                  <span style={{ opacity: 0.8 }}>({taskEval.durationMs}&nbsp;ms)</span>
                </div>

                <div className="test-list">
                  {taskEval.outcomes.map((o) => (
                    <div key={o.id} className={`test-card ${o.passed ? 'pass' : 'fail'}`}>
                      <div className="test-card-head">
                        <span>{o.label}</span>
                        <span className={`badge ${o.passed ? 'badge-ok' : 'badge-err'}`}>
                          {o.passed && <IconCheck size={11} />}
                          {o.passed ? 'Geçti' : 'Kaldı'}
                        </span>
                      </div>
                      <div className="test-diff">
                        <div className="test-diff-col">
                          <span className="test-diff-label">Beklenen Çıktı</span>
                          {o.expected}
                        </div>
                        <div className="test-diff-col">
                          <span className="test-diff-label">Gerçek Çıktı</span>
                          {o.actual}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ) : track === 'python' ? (
          <div>
            {!pythonResult ? (
              <div className="empty-state">
                <strong style={{ fontSize: 'var(--text-sm)' }}>Python çıktısı burada görünür</strong>
                <p>
                  Kodu çalıştırmak için <strong>Çalıştır</strong> (<code translate="no">Ctrl+Enter</code>) butonunu
                  seçin. Standart çıktı ve değişken tablosu anında oluşur.
                </p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  <span className={`badge ${pythonResult.ok ? 'badge-ok' : 'badge-err'}`}>
                    {pythonResult.ok ? 'Başarılı' : 'Hata'}
                  </span>
                  <span className="badge" translate="no">
                    {pythonResult.engine === 'pyodide' ? 'Pyodide WASM' : 'Çevrimdışı Python'}
                  </span>
                  <span className="badge">{pythonResult.durationMs}&nbsp;ms</span>
                </div>

                {pythonResult.error && (
                  <div className="error-box" role="alert">
                    {pythonResult.error}
                  </div>
                )}

                <h3 className="panel-title" style={{ marginBottom: 6 }}>
                  Standart Çıktı (stdout)
                </h3>
                <pre className="output-pre" style={{ marginBottom: 12 }}>
                  {pythonResult.stdout || '(çıktı yok)'}
                </pre>

                <h3 className="panel-title" style={{ marginBottom: 6 }}>
                  Değişken Tablosu ({pythonResult.variables.length})
                </h3>
                {pythonResult.variables.length === 0 ? (
                  <p style={{ fontSize: 'var(--text-xs)', color: 'var(--ink-muted)', margin: 0 }}>
                    Kapsamda kayıtlı değişken bulunmuyor.
                  </p>
                ) : (
                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Değişken</th>
                          <th>Tür</th>
                          <th>Değer</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pythonResult.variables.map((v) => (
                          <tr key={v.name}>
                            <td>{v.name}</td>
                            <td>{v.type}</td>
                            <td>{v.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        ) : track === 'sql' ? (
          <div>
            {!sqlResult ? (
              <div className="empty-state">
                <strong style={{ fontSize: 'var(--text-sm)' }}>SQL sonuç tablosu hazır</strong>
                <p>
                  Sorgunuzu <strong>Çalıştır</strong> (<code translate="no">Ctrl+Enter</code>) ile yürütün. Tablo
                  şemalarını görmek için sol panelden <strong>Tablolar</strong> sekmesine geçebilirsiniz.
                </p>
              </div>
            ) : (
              <>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  <span className={`badge ${sqlResult.ok ? 'badge-ok' : 'badge-err'}`}>
                    {sqlResult.ok ? 'Sorgu Tamamlandı' : 'SQL Hatası'}
                  </span>
                  {sqlResult.ok && <span className="badge">{sqlResult.rows.length} satır</span>}
                  <span className="badge">{sqlResult.durationMs}&nbsp;ms</span>
                </div>

                {sqlResult.error && (
                  <div className="error-box" role="alert">
                    {sqlResult.error}
                  </div>
                )}
                {sqlResult.message && (
                  <div className="ok-box" role="status">
                    {sqlResult.message}
                  </div>
                )}

                {sqlResult.ok && sqlResult.columns.length > 0 && (
                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          {sqlResult.columns.map((col) => (
                            <th key={col}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {sqlResult.rows.length === 0 ? (
                          <tr>
                            <td colSpan={sqlResult.columns.length} style={{ textAlign: 'center', color: 'var(--ink-muted)' }}>
                              Sorgu 0 satır döndürdü.
                            </td>
                          </tr>
                        ) : (
                          sqlResult.rows.map((row, rIdx) => (
                            <tr key={rIdx}>
                              {sqlResult.columns.map((col) => {
                                const cell = row[col];
                                return (
                                  <td key={col}>
                                    {cell === null || cell === undefined ? (
                                      <span style={{ opacity: 0.55 }}>NULL</span>
                                    ) : (
                                      String(cell)
                                    )}
                                  </td>
                                );
                              })}
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div>
            {mode === 'sandbox' && (
              <div style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <h3 className="panel-title">İzole Canlı Önizleme</h3>
                  <span className="badge" translate="no">
                    sandbox=&quot;allow-scripts&quot;
                  </span>
                </div>
                <iframe
                  title="Web ve JS canlı önizleme"
                  className="preview-frame"
                  sandbox="allow-scripts"
                  srcDoc={webSrcDoc}
                />
              </div>
            )}
            <h3 className="panel-title" style={{ marginBottom: 6 }}>
              Konsol Çıktısı ({jsConsole.length})
            </h3>
            {jsConsole.length === 0 ? (
              <div className="empty-state">
                <p>
                  Henüz konsol mesajı yok. Kodunuzda <code translate="no">console.log(…)</code> çağırıp{' '}
                  <strong>Çalıştır</strong> butonunu seçin.
                </p>
              </div>
            ) : (
              <div className="console-list">
                {jsConsole.map((entry, idx) => (
                  <div key={idx} className={`console-line ${entry.level}`}>
                    [{entry.level}] {entry.text}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
