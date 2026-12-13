import React, { Suspense, lazy, useState } from 'react';
import { CodeEditor } from './CodeEditor';
import { IconCheck, IconDownload, IconPlay, IconQr, IconReset, IconSidebar, IconStep } from './Icons';
import { OutputPanel } from './OutputPanel';
import type {
  ConsoleEntry,
  CurriculumTask,
  Difficulty,
  PythonRunResult,
  SqlRunResult,
  TaskEvaluationResult,
  TrackId
} from '../types';

const SqlSchemaSidebar = lazy(() => import('./SqlSchemaSidebar'));

const DIFF_LABELS: Record<Difficulty, string> = {
  kolay: 'Kolay',
  orta: 'Orta',
  zor: 'Zor'
};

const TRACK_LABELS: Record<TrackId, string> = {
  python: 'Python',
  sql: 'SQL',
  js: 'Web / JS'
};

interface AtelierWorkbenchProps {
  track: TrackId;
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  workspaceMode: 'task' | 'sandbox';
  onChangeWorkspaceMode: (mode: 'task' | 'sandbox') => void;
  sidebarTab: 'tasks' | 'schema';
  onChangeSidebarTab: (tab: 'tasks' | 'schema') => void;
  bugHuntMode: boolean;
  onToggleBugHunt: (next: boolean) => void;
  difficultyFilter: 'all' | Difficulty;
  onChangeDifficulty: (lvl: 'all' | Difficulty) => void;
  filteredTasks: CurriculumTask[];
  trackTaskCount: number;
  activeTask: CurriculumTask | null;
  onSelectTask: (task: CurriculumTask) => void;
  completedTaskIds: string[];
  completedBugHuntIds: string[];
  revealedHints: number;
  onRevealNextHint: () => void;
  webTab: 'html' | 'css' | 'js';
  onChangeWebTab: (wt: 'html' | 'css' | 'js') => void;
  preferPyodide: boolean;
  onTogglePyodide: (next: boolean) => void;
  stdinText: string;
  onChangeStdinText: (next: string) => void;
  activeCode: string;
  onChangeCode: (next: string) => void;
  running: boolean;
  onResetCode: () => void;
  onRun: () => void;
  onTraceRun: () => void;
  onRunTests: () => void;
  onDownloadWebHtml: () => void;
  onOpenCustomTaskModal: () => void;
  outputTab: 'output' | 'tests' | 'trace';
  onChangeOutputTab: (tab: 'output' | 'tests' | 'trace') => void;
  pythonResult: PythonRunResult | null;
  sqlResult: SqlRunResult | null;
  sqlRowCounts: Record<string, number>;
  onInsertSqlSnippet: (snippet: string) => void;
  onResetSqlDb: () => void;
  jsConsole: ConsoleEntry[];
  webSrcDoc: string;
  taskEval: TaskEvaluationResult | null;
  onAskCoach: () => void;
}

export const AtelierWorkbench: React.FC<AtelierWorkbenchProps> = ({
  track,
  sidebarCollapsed,
  onToggleSidebar,
  workspaceMode,
  onChangeWorkspaceMode,
  sidebarTab,
  onChangeSidebarTab,
  bugHuntMode,
  onToggleBugHunt,
  difficultyFilter,
  onChangeDifficulty,
  filteredTasks,
  trackTaskCount,
  activeTask,
  onSelectTask,
  completedTaskIds,
  completedBugHuntIds,
  revealedHints,
  onRevealNextHint,
  webTab,
  onChangeWebTab,
  preferPyodide,
  onTogglePyodide,
  stdinText,
  onChangeStdinText,
  activeCode,
  onChangeCode,
  running,
  onResetCode,
  onRun,
  onTraceRun,
  onRunTests,
  onDownloadWebHtml,
  onOpenCustomTaskModal,
  outputTab,
  onChangeOutputTab,
  pythonResult,
  sqlResult,
  sqlRowCounts,
  onInsertSqlSnippet,
  onResetSqlDb,
  jsConsole,
  webSrcDoc,
  taskEval,
  onAskCoach
}) => {
  const [stdinOpen, setStdinOpen] = useState(false);

  return (
    <main
      id="ana-icerik"
      tabIndex={-1}
      className={`workbench ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}
    >
      {/* LEFT PANEL: Tasks / SQL Schema */}
      {!sidebarCollapsed && (
        <aside id="gorev-yan-paneli" className="panel panel-tasks" aria-label="Görevler ve Tablo Şeması">
          <div className="panel-header">
            <div className="seg-group" role="tablist" aria-label="Sol panel görünümü">
              <button
                type="button"
                role="tab"
                aria-selected={workspaceMode === 'task' && sidebarTab === 'tasks'}
                className={`seg-btn ${workspaceMode === 'task' && sidebarTab === 'tasks' ? 'active' : ''}`}
                onClick={() => {
                  onChangeWorkspaceMode('task');
                  onChangeSidebarTab('tasks');
                }}
              >
                Görevler ({trackTaskCount})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={workspaceMode === 'sandbox' && sidebarTab === 'tasks'}
                className={`seg-btn ${workspaceMode === 'sandbox' && sidebarTab === 'tasks' ? 'active' : ''}`}
                onClick={() => {
                  onChangeWorkspaceMode('sandbox');
                  onChangeSidebarTab('tasks');
                }}
              >
                Serbest
              </button>
              {track === 'sql' && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={sidebarTab === 'schema'}
                  className={`seg-btn ${sidebarTab === 'schema' ? 'active' : ''}`}
                  onClick={() => onChangeSidebarTab('schema')}
                >
                  Tablolar
                </button>
              )}
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onToggleSidebar}
              aria-expanded={!sidebarCollapsed}
              aria-controls="gorev-yan-paneli"
              aria-label="Yan paneli daralt"
              title="Yan paneli daralt"
            >
              <IconSidebar size={13} />
            </button>
          </div>

          {track === 'sql' && sidebarTab === 'schema' ? (
            <div className="panel-body">
              <Suspense fallback={<p style={{ fontSize: 'var(--text-xs)' }}>Tablo şeması yükleniyor…</p>}>
                <SqlSchemaSidebar
                  rowCounts={sqlRowCounts}
                  onInsertSnippet={onInsertSqlSnippet}
                  onResetDb={onResetSqlDb}
                />
              </Suspense>
            </div>
          ) : (
            <>
              <div className="task-filters">
                <div className="filter-row" role="group" aria-label="Zorluk filtresi">
                  {(['all', 'kolay', 'orta', 'zor'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      aria-pressed={difficultyFilter === lvl}
                      className={`btn btn-sm ${difficultyFilter === lvl ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => onChangeDifficulty(lvl)}
                    >
                      {lvl === 'all' ? 'Tümü' : DIFF_LABELS[lvl]}
                    </button>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' }}>
                  <label className="check-label">
                    <input
                      type="checkbox"
                      checked={bugHuntMode}
                      onChange={(e) => onToggleBugHunt(e.target.checked)}
                    />
                    <span>
                      <strong>Hata Avı</strong>
                    </span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={onOpenCustomTaskModal}
                    title="Öğretmenler için QR / link ile paylaşılabilir özel görev oluştur"
                  >
                    <IconQr size={12} />
                    Özel Görev
                  </button>
                </div>
              </div>

              <ul className="task-list">
                {filteredTasks.length === 0 ? (
                  <li style={{ padding: 14, fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                    Görevler yükleniyor…
                  </li>
                ) : (
                  filteredTasks.map((t) => {
                    const isSelected = workspaceMode === 'task' && activeTask?.id === t.id;
                    const isDone = bugHuntMode
                      ? completedBugHuntIds.includes(t.id)
                      : completedTaskIds.includes(t.id);
                    return (
                      <li key={t.id} className="task-item">
                        <button
                          type="button"
                          className={`task-item-btn ${isSelected ? 'active' : ''}`}
                          aria-current={isSelected ? 'true' : undefined}
                          onClick={() => onSelectTask(t)}
                        >
                          <div className="task-item-top">
                            <span className="task-code">
                              {t.code}
                              {isDone && <IconCheck size={12} />}
                            </span>
                            <span className="badge">{DIFF_LABELS[t.difficulty]}</span>
                          </div>
                          <span className="task-name">{t.title}</span>
                          <span className="task-meta">{t.curriculum}</span>
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            </>
          )}
        </aside>
      )}

      {/* CENTER PANEL: Task Statement + Editor */}
      <section className="panel" aria-label="Kod Editörü">
        {workspaceMode === 'task' ? (
          <div className="task-brief">
            {!activeTask ? (
              <p style={{ margin: 0, color: 'var(--ink-muted)' }}>Görev içeriği hazırlanıyor…</p>
            ) : (
              <>
                <div className="task-brief-head">
                  <div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 6, alignItems: 'center' }}>
                      {sidebarCollapsed && (
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={onToggleSidebar}
                          aria-expanded={!sidebarCollapsed}
                          aria-controls="gorev-yan-paneli"
                        >
                          <IconSidebar size={12} />
                          Görev Paneli
                        </button>
                      )}
                      <span className="badge badge-solid">{activeTask.code}</span>
                      <span className="badge">{DIFF_LABELS[activeTask.difficulty]}</span>
                      <span className="badge">{activeTask.curriculum}</span>
                      {bugHuntMode && <span className="badge badge-warn">Hata Avı</span>}
                    </div>
                    <h1>{activeTask.title}</h1>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={onRevealNextHint}
                      disabled={revealedHints >= 3}
                    >
                      İpucu Göster ({revealedHints}/3)
                    </button>
                  </div>
                </div>
                <p>{activeTask.description}</p>
                {bugHuntMode && (
                  <div className="bughunt-banner">
                    <strong>Hata Avı Görevi:</strong> {activeTask.bugHuntPrompt}
                  </div>
                )}
                {revealedHints > 0 && (
                  <div className="hints-box" aria-live="polite">
                    {activeTask.hints.slice(0, revealedHints).map((hint, idx) => (
                      <div key={idx} className="hint-item">
                        <strong>İpucu {idx + 1}:</strong> {hint}
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        ) : (
          <div className="task-brief">
            <div className="task-brief-head">
              <div>
                {sidebarCollapsed && (
                  <button
                    type="button"
                    className="btn btn-sm"
                    style={{ marginBottom: 6 }}
                    onClick={onToggleSidebar}
                    aria-expanded={!sidebarCollapsed}
                    aria-controls="gorev-yan-paneli"
                  >
                    <IconSidebar size={12} />
                    Görev Paneli
                  </button>
                )}
                <h1>Serbest {TRACK_LABELS[track]} Laboratuvarı</h1>
                <p style={{ margin: '4px 0 0', fontSize: 'var(--text-sm)', color: 'var(--ink-muted)' }}>
                  {track === 'python'
                    ? 'İnternetsiz yerleşik Python motoruyla deneyin veya isteğe bağlı Pyodide WASM etkinleştirin.'
                    : track === 'sql'
                      ? 'Okul, Kütüphane ve Satış tabloları üzerinde gerçek SELECT, JOIN, GROUP BY ve DML sorguları çalıştırın.'
                      : 'İzole iframe (sandbox="allow-scripts") içinde HTML, CSS ve JS canlı önizleme ile geliştirin.'}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="editor-shell">
          <div className="editor-toolbar">
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
              {track === 'js' && workspaceMode === 'sandbox' ? (
                <div className="seg-group" role="tablist" aria-label="Web dosyaları">
                  {(['html', 'css', 'js'] as const).map((wt) => (
                    <button
                      key={wt}
                      type="button"
                      role="tab"
                      aria-selected={webTab === wt}
                      className={`seg-btn ${webTab === wt ? 'active' : ''}`}
                      onClick={() => onChangeWebTab(wt)}
                    >
                      {wt.toUpperCase()}
                    </button>
                  ))}
                </div>
              ) : (
                <span className="badge" style={{ fontFamily: 'var(--font-mono)' }} translate="no">
                  {track === 'python' ? 'main.py' : track === 'sql' ? 'sorgu.sql' : 'cozum.js'}
                </span>
              )}

              {track === 'python' && (
                <>
                  <label
                    className="check-label"
                    title="Çevrimiçiyken tam CPython için Pyodide WASM kullanır; çevrimdışıysa yerleşik motora düşer"
                  >
                    <input
                      type="checkbox"
                      checked={preferPyodide}
                      onChange={(e) => onTogglePyodide(e.target.checked)}
                    />
                    <span translate="no">Pyodide WASM</span>
                  </label>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setStdinOpen((s) => !s)}
                    aria-expanded={stdinOpen}
                  >
                    Girdi (stdin){stdinText.trim() ? ' •' : ''}
                  </button>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" onClick={onResetCode}>
                <IconReset size={12} />
                Kodu Sıfırla
              </button>
              {track === 'js' && workspaceMode === 'sandbox' && (
                <button type="button" className="btn btn-sm" onClick={onDownloadWebHtml}>
                  <IconDownload size={12} />
                  HTML İndir
                </button>
              )}
              {(track === 'python' || track === 'sql') && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={onTraceRun}
                  disabled={running}
                  title={
                    track === 'python'
                      ? 'Kodu satır satır çalıştırıp değişken değişimlerini izle'
                      : 'Sorgu aşamalarını (FROM, JOIN, WHERE, GROUP BY…) adım adım incele'
                  }
                >
                  <IconStep size={12} />
                  {track === 'python' ? 'Adım İzle' : 'Yürütme Planı'}
                </button>
              )}
              <button
                type="button"
                className={`btn btn-sm ${workspaceMode === 'sandbox' ? 'btn-primary' : ''}`}
                onClick={onRun}
                disabled={running}
              >
                <IconPlay size={12} />
                {running ? 'Çalışıyor…' : 'Çalıştır'}
              </button>
              {workspaceMode === 'task' && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={onRunTests}
                  disabled={running || !activeTask}
                >
                  <IconCheck size={12} />
                  Testleri Çalıştır
                </button>
              )}
            </div>
          </div>

          {track === 'python' && stdinOpen && (
            <div className="stdin-drawer">
              <label htmlFor="py-stdin" style={{ fontSize: 'var(--text-xs)', fontWeight: 600 }}>
                Program Girdisi (<code>input()</code> çağrıları için her satıra bir değer yazın):
              </label>
              <textarea
                id="py-stdin"
                className="input"
                rows={2}
                placeholder="Örn. Ayşe&#10;16"
                value={stdinText}
                onChange={(e) => onChangeStdinText(e.target.value)}
                spellCheck={false}
              />
            </div>
          )}

          <CodeEditor
            value={activeCode}
            onChange={onChangeCode}
            languageLabel={TRACK_LABELS[track]}
            ariaLabel={`${TRACK_LABELS[track]} kod editörü`}
            onRun={onRun}
            onRunTests={workspaceMode === 'task' ? onRunTests : onRun}
            errorLine={track === 'python' ? pythonResult?.errorLine : undefined}
          />

          <div className="editor-footer">
            <span>Kısayollar: Ctrl+Enter Çalıştır · Ctrl+Shift+Enter Testleri Çalıştır · Tab Girinti</span>
            <span>Yerel kayıt etkin</span>
          </div>
        </div>
      </section>

      {/* RIGHT PANEL: Output & Tests */}
      <OutputPanel
        track={track}
        mode={workspaceMode}
        outputTab={outputTab}
        onChangeOutputTab={onChangeOutputTab}
        activeCode={activeCode}
        pythonResult={pythonResult}
        sqlResult={sqlResult}
        jsConsole={jsConsole}
        webSrcDoc={webSrcDoc}
        taskEval={taskEval}
        onAskCoach={onAskCoach}
      />
    </main>
  );
};

export default AtelierWorkbench;
