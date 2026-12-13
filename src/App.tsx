import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { applyThemeToDocument, THEMES } from './data/themes';
import { buildWebSandboxSrcDoc, runJsCodeIsolated, SANDBOX_MSG_TYPE } from './engines/jsRunner';
import type { SqlDatabase } from './engines/sqlEngine';
import { decodeCustomTask } from './services/customTaskCodec';
import {
  createDefaultProgress,
  hydrateProgressFromIndexedDb,
  loadOpenRouterKey,
  loadProgressSync,
  mergeOrOverwriteProgress,
  saveOpenRouterKey,
  saveProgress
} from './services/storage';
import { IconSliders, IconSpark } from './components/Icons';
import type {
  ActiveView,
  ConsoleEntry,
  CurriculumTask,
  Difficulty,
  ImportMode,
  PythonRunResult,
  SqlRunResult,
  StoredProgress,
  TaskEvaluationResult,
  ThemeId,
  TrackId
} from './types';

const LandingPage = lazy(() => import('./components/LandingPage'));
const AtelierWorkbench = lazy(() => import('./components/AtelierWorkbench'));
const AlgorithmVisualizer = lazy(() => import('./components/AlgorithmVisualizer'));
const AiCoachDrawer = lazy(() => import('./components/AiCoachDrawer'));
const SettingsModal = lazy(() => import('./components/SettingsModal'));
const CustomTaskModal = lazy(() => import('./components/CustomTaskModal'));

const TRACK_LABELS: Record<TrackId, string> = {
  python: 'Python',
  sql: 'SQL',
  js: 'Web / JS'
};

interface InitialRoute {
  view: ActiveView;
  track: TrackId;
  taskId: string | null;
  bugHunt: boolean;
  customTask: CurriculumTask | null;
}

function readInitialRoute(): InitialRoute {
  if (typeof window === 'undefined') {
    return { view: 'landing', track: 'python', taskId: null, bugHunt: false, customTask: null };
  }
  const params = new URLSearchParams(window.location.search);
  const hash = window.location.hash || '';
  const customMatch = /ozel=([^&]+)/.exec(hash) || (params.get('ozel') ? [null, params.get('ozel')!] : null);
  const customTask = customMatch?.[1] ? decodeCustomTask(customMatch[1]) : null;

  if (customTask) {
    return {
      view: 'atelier',
      track: customTask.track,
      taskId: customTask.id,
      bugHunt: params.get('hataAvi') === '1',
      customTask
    };
  }

  const rawView = params.get('sayfa');
  const rawTrack = params.get('ortam');
  const rawTask = params.get('gorev');
  const inferredViewFromTask = rawTask ? 'atelier' : 'landing';
  const view: ActiveView =
    rawView === 'atolye'
      ? 'atelier'
      : rawView === 'gorsellestirici'
        ? 'visualizer'
        : inferredViewFromTask;
  const track: TrackId =
    rawTrack === 'sql' || rawTrack === 'js' || rawTrack === 'python'
      ? rawTrack
      : rawTask?.startsWith('sql-')
        ? 'sql'
        : rawTask?.startsWith('js-')
          ? 'js'
          : 'python';

  return {
    view,
    track,
    taskId: rawTask,
    bugHunt: params.get('hataAvi') === '1',
    customTask: null
  };
}

export const App: React.FC = () => {
  const initialRoute = useMemo(() => readInitialRoute(), []);
  const [progress, setProgress] = useState<StoredProgress>(() => loadProgressSync());
  const [openRouterKey, setOpenRouterKey] = useState<string>(() => loadOpenRouterKey());
  const [allTasks, setAllTasks] = useState<CurriculumTask[]>([]);
  const [customTask, setCustomTask] = useState<CurriculumTask | null>(initialRoute.customTask);

  const [activeView, setActiveView] = useState<ActiveView>(initialRoute.view);
  const [track, setTrack] = useState<TrackId>(initialRoute.track);
  const [workspaceMode, setWorkspaceMode] = useState<'task' | 'sandbox'>('task');
  const [bugHuntMode, setBugHuntMode] = useState<boolean>(initialRoute.bugHunt);
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | Difficulty>('all');
  const [sidebarTab, setSidebarTab] = useState<'tasks' | 'schema'>('tasks');
  const [webTab, setWebTab] = useState<'html' | 'css' | 'js'>('js');
  const [outputTab, setOutputTab] = useState<'output' | 'tests' | 'trace'>('output');

  const [selectedTaskId, setSelectedTaskId] = useState<string>(initialRoute.taskId || 'py-01');
  const [revealedHints, setRevealedHints] = useState<number>(0);

  const [preferPyodide, setPreferPyodide] = useState<boolean>(false);
  const [stdinText, setStdinText] = useState<string>('');
  const [running, setRunning] = useState<boolean>(false);
  const [pythonResult, setPythonResult] = useState<PythonRunResult | null>(null);

  const sqlDbRef = useRef<SqlDatabase | null>(null);
  const [sqlRowCounts, setSqlRowCounts] = useState<Record<string, number>>({});
  const [sqlResult, setSqlResult] = useState<SqlRunResult | null>(null);

  const [jsConsole, setJsConsole] = useState<ConsoleEntry[]>([]);
  const [webRunId, setWebRunId] = useState<string>('init');
  const [webSrcDoc, setWebSrcDoc] = useState<string>('');

  const [taskEval, setTaskEval] = useState<TaskEvaluationResult | null>(null);
  const [coachOpen, setCoachOpen] = useState<boolean>(false);
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);

  // Sync URL query params (sayfa, ortam, gorev, hataAvi) and document.title
  useEffect(() => {
    const viewParam =
      activeView === 'atelier'
        ? 'atolye'
        : activeView === 'visualizer'
          ? 'gorsellestirici'
          : 'tanitim';
    const titleSuffix =
      activeView === 'atelier'
        ? `${TRACK_LABELS[track]} Atölyesi`
        : activeView === 'visualizer'
          ? 'Algoritma Görselleştirici'
          : 'Çevrimdışı Python, SQL ve Algoritma Atölyesi';
    document.title = `BozkırEdu Kod — ${titleSuffix}`;

    try {
      const url = new URL(window.location.href);
      if (activeView === 'landing') {
        url.searchParams.delete('sayfa');
        url.searchParams.delete('ortam');
        url.searchParams.delete('gorev');
        url.searchParams.delete('hataAvi');
      } else {
        url.searchParams.set('sayfa', viewParam);
        if (activeView === 'atelier') {
          url.searchParams.set('ortam', track);
          if (workspaceMode === 'task' && selectedTaskId && !selectedTaskId.startsWith('ozel-')) {
            url.searchParams.set('gorev', selectedTaskId);
          } else {
            url.searchParams.delete('gorev');
          }
          if (bugHuntMode) url.searchParams.set('hataAvi', '1');
          else url.searchParams.delete('hataAvi');
        } else {
          url.searchParams.delete('ortam');
          url.searchParams.delete('gorev');
          url.searchParams.delete('hataAvi');
        }
      }
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch {
      // ignore restricted history environments
    }
  }, [activeView, track, workspaceMode, selectedTaskId, bugHuntMode]);

  // Lazy-load 36 curated curriculum tasks when entering Atelier
  useEffect(() => {
    if (activeView !== 'atelier' || allTasks.length > 0) return;
    let active = true;
    import('./data/tasks').then((mod) => {
      if (!active) return;
      setAllTasks(mod.ALL_TASKS);
    });
    return () => {
      active = false;
    };
  }, [activeView, allTasks.length]);

  const combinedTasks = useMemo(() => {
    if (!customTask) return allTasks;
    return [customTask, ...allTasks];
  }, [customTask, allTasks]);

  const ensureSqlDb = async (): Promise<SqlDatabase> => {
    if (!sqlDbRef.current) {
      const { SqlDatabase: SqlDbCtor } = await import('./engines/sqlEngine');
      sqlDbRef.current = new SqlDbCtor();
      setSqlRowCounts(sqlDbRef.current.getRowCounts());
    }
    return sqlDbRef.current;
  };

  useEffect(() => {
    if (activeView === 'atelier' && track === 'sql' && Object.keys(sqlRowCounts).length === 0) {
      ensureSqlDb();
    }
  }, [activeView, track, sqlRowCounts]);

  useEffect(() => {
    applyThemeToDocument(progress.theme, progress.lowRam);
  }, [progress.theme, progress.lowRam]);

  useEffect(() => {
    let mounted = true;
    hydrateProgressFromIndexedDb().then((idbState) => {
      if (!mounted || !idbState) return;
      setProgress((prev) => {
        if (
          idbState.completedTaskIds.length > prev.completedTaskIds.length &&
          idbState.updatedAt > prev.updatedAt
        ) {
          return idbState;
        }
        return prev;
      });
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      const data = ev.data;
      if (
        !data ||
        typeof data !== 'object' ||
        data.type !== SANDBOX_MSG_TYPE ||
        data.runId !== webRunId
      ) {
        return;
      }
      setJsConsole((prev) => [
        ...prev.slice(-99),
        {
          level: data.level ?? 'log',
          text: String(data.text ?? ''),
          timestamp: Date.now()
        }
      ]);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [webRunId]);

  const filteredTasks = useMemo(() => {
    return combinedTasks.filter(
      (t) => t.track === track && (difficultyFilter === 'all' || t.difficulty === difficultyFilter)
    );
  }, [combinedTasks, track, difficultyFilter]);

  const activeTask: CurriculumTask | null = useMemo(() => {
    if (combinedTasks.length === 0) return null;
    const found = combinedTasks.find((t) => t.id === selectedTaskId);
    if (found && found.track === track) return found;
    return combinedTasks.find((t) => t.track === track) ?? combinedTasks[0];
  }, [combinedTasks, selectedTaskId, track]);

  const draftKey = activeTask ? `${activeTask.id}:${bugHuntMode ? 'bug' : 'std'}` : '';

  const activeCode = useMemo(() => {
    if (workspaceMode === 'task') {
      if (!activeTask) return '';
      return (
        progress.drafts[draftKey] ??
        (bugHuntMode ? activeTask.bugHuntCode : activeTask.starterCode)
      );
    }
    if (track === 'python') return progress.sandboxDrafts.python;
    if (track === 'sql') return progress.sandboxDrafts.sql;
    return progress.sandboxDrafts[webTab];
  }, [workspaceMode, progress.drafts, progress.sandboxDrafts, draftKey, bugHuntMode, activeTask, track, webTab]);

  const updateActiveCode = (nextCode: string) => {
    if (workspaceMode === 'task' && draftKey) {
      setProgress((prev) => ({
        ...prev,
        drafts: { ...prev.drafts, [draftKey]: nextCode }
      }));
      return;
    }
    setProgress((prev) => ({
      ...prev,
      sandboxDrafts: {
        ...prev.sandboxDrafts,
        [track === 'js' ? webTab : track]: nextCode
      }
    }));
  };

  const handleSelectTrack = (nextTrack: TrackId, enableBugHunt?: boolean) => {
    setTrack(nextTrack);
    setActiveView('atelier');
    setWorkspaceMode('task');
    setSidebarTab('tasks');
    if (enableBugHunt !== undefined) setBugHuntMode(enableBugHunt);
    setTaskEval(null);
    setRevealedHints(0);
    setOutputTab('output');
    const firstOfTrack = combinedTasks.find((t) => t.track === nextTrack);
    if (firstOfTrack) setSelectedTaskId(firstOfTrack.id);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleSelectTask = (task: CurriculumTask) => {
    setSelectedTaskId(task.id);
    setWorkspaceMode('task');
    setTaskEval(null);
    setRevealedHints(0);
    setOutputTab('output');
  };

  const handleResetCode = () => {
    if (workspaceMode === 'task' && draftKey) {
      setProgress((prev) => {
        const nextDrafts = { ...prev.drafts };
        delete nextDrafts[draftKey];
        return { ...prev, drafts: nextDrafts };
      });
      setTaskEval(null);
    } else {
      const def = createDefaultProgress().sandboxDrafts;
      setProgress((prev) => ({
        ...prev,
        sandboxDrafts: {
          ...prev.sandboxDrafts,
          ...(track === 'js'
            ? { html: def.html, css: def.css, js: def.js }
            : { [track]: def[track] })
        }
      }));
    }
  };

  const stdinLines = useMemo(
    () => (stdinText ? stdinText.replace(/\r\n/g, '\n').split('\n') : []),
    [stdinText]
  );

  const handleRun = async () => {
    setOutputTab('output');
    if (track === 'python') {
      setRunning(true);
      const { runPythonCode } = await import('./engines/pythonEngine');
      const res = await runPythonCode(activeCode, { preferPyodide, stdinLines });
      setPythonResult(res);
      setRunning(false);
    } else if (track === 'sql') {
      setRunning(true);
      const db = await ensureSqlDb();
      const res = db.execute(activeCode);
      setSqlResult(res);
      setSqlRowCounts(db.getRowCounts());
      setRunning(false);
    } else if (workspaceMode === 'sandbox') {
      const nextId = `run-${Date.now()}`;
      setWebRunId(nextId);
      setJsConsole([]);
      const { html, css, js } = progress.sandboxDrafts;
      setWebSrcDoc(buildWebSandboxSrcDoc(html, css, js, nextId));
    } else {
      const res = runJsCodeIsolated(activeCode);
      const entries: ConsoleEntry[] = res.logs.map((text) => ({ level: 'log', text }));
      if (!res.ok && res.error) {
        entries.push({ level: 'error', text: res.error });
      } else if (entries.length === 0) {
        entries.push({
          level: 'info',
          text: 'Kod hatasız yüklendi. Doğrulama için "Testleri Çalıştır" butonunu seçin.'
        });
      }
      setJsConsole(entries);
    }
  };

  const handleTraceRun = async () => {
    if (track === 'python') {
      setRunning(true);
      const { runPythonOffline } = await import('./engines/pythonEngine');
      const res = runPythonOffline(activeCode, stdinLines, { trace: true });
      setPythonResult(res);
      setOutputTab(res.trace && res.trace.length > 0 ? 'trace' : 'output');
      setRunning(false);
    } else if (track === 'sql') {
      setRunning(true);
      const db = await ensureSqlDb();
      const res = db.execute(activeCode, { trace: true });
      setSqlResult(res);
      setSqlRowCounts(db.getRowCounts());
      setOutputTab(res.trace && res.trace.length > 0 ? 'trace' : 'output');
      setRunning(false);
    }
  };

  const handleRunTests = async () => {
    if (workspaceMode !== 'task' || !activeTask) {
      handleRun();
      return;
    }
    setRunning(true);
    const { evaluateTask } = await import('./engines/taskRunner');
    const result = evaluateTask(activeTask, activeCode);
    setTaskEval(result);
    setOutputTab('tests');
    setRunning(false);

    if (result.allPassed && !activeTask.id.startsWith('ozel-')) {
      setProgress((prev) => {
        const nextCompleted = prev.completedTaskIds.includes(activeTask.id)
          ? prev.completedTaskIds
          : [...prev.completedTaskIds, activeTask.id];
        const nextBugCompleted =
          bugHuntMode && !prev.completedBugHuntIds.includes(activeTask.id)
            ? [...prev.completedBugHuntIds, activeTask.id]
            : prev.completedBugHuntIds;
        return {
          ...prev,
          completedTaskIds: nextCompleted,
          completedBugHuntIds: nextBugCompleted
        };
      });
    }
  };

  const handleDownloadWebHtml = () => {
    const { html, css, js } = progress.sandboxDrafts;
    const doc = `<!doctype html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>BozkırEdu Kod — Web Projesi</title>
  <style>
${css}
  </style>
</head>
<body>
${html}
  <script>
${js.replace(/<\/script>/gi, '<\\/script>')}
  </script>
</body>
</html>`;
    const blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bozkiredu-web-projem.html';
    a.click();
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    if (activeView === 'atelier' && track === 'js' && workspaceMode === 'sandbox' && !webSrcDoc) {
      const nextId = `init-${Date.now()}`;
      setWebRunId(nextId);
      setWebSrcDoc(
        buildWebSandboxSrcDoc(
          progress.sandboxDrafts.html,
          progress.sandboxDrafts.css,
          progress.sandboxDrafts.js,
          nextId
        )
      );
    }
  }, [activeView, track, workspaceMode, webSrcDoc, progress.sandboxDrafts]);

  const latestErrorForCoach = useMemo(() => {
    if (workspaceMode === 'task' && taskEval && !taskEval.allPassed) {
      return taskEval.outcomes
        .filter((o) => !o.passed)
        .map((o) => `Test "${o.label}": Beklenen="${o.expected}", Gerçek="${o.actual}"`)
        .join('\n');
    }
    if (track === 'python' && pythonResult?.error) return pythonResult.error;
    if (track === 'sql' && sqlResult?.error) return sqlResult.error;
    if (track === 'js') {
      const errs = jsConsole.filter((c) => c.level === 'error').map((c) => c.text);
      if (errs.length) return errs.join('\n');
    }
    return '';
  }, [workspaceMode, taskEval, track, pythonResult, sqlResult, jsConsole]);

  const cycleTheme = () => {
    const idx = THEMES.findIndex((t) => t.id === progress.theme);
    const nextTheme = THEMES[(idx + 1) % THEMES.length].id;
    setProgress((prev) => ({ ...prev, theme: nextTheme }));
  };

  const handleImportJson = (jsonText: string, mode: ImportMode) => {
    const res = mergeOrOverwriteProgress(progress, jsonText, mode);
    if (!res.ok) return { ok: false, message: res.error };
    setProgress(res.progress);
    return { ok: true, message: res.summary };
  };

  const openCoach = () => {
    setSettingsOpen(false);
    setCustomModalOpen(false);
    setCoachOpen(true);
  };
  const openSettings = () => {
    setCoachOpen(false);
    setCustomModalOpen(false);
    setSettingsOpen(true);
  };
  const openCustomModal = () => {
    setCoachOpen(false);
    setSettingsOpen(false);
    setCustomModalOpen(true);
  };

  const activeThemeName = THEMES.find((t) => t.id === progress.theme)?.name ?? 'Saf Beyaz';
  const totalTaskCount = allTasks.length || 36;
  const trackTaskCount = combinedTasks.filter((t) => t.track === track).length || 12;

  return (
    <>
      <a href="#ana-icerik" className="skip-link">
        İçeriğe atla
      </a>

      <header className="topbar">
        <div className="topbar-left">
          <a
            href="?sayfa=tanitim"
            className="brand"
            translate="no"
            aria-label="BozkırEdu Kod — Tanıtım sayfası"
            onClick={(e) => {
              e.preventDefault();
              setActiveView('landing');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
          >
            <img
              src="/bozkiredu-wordmark.png"
              alt="BozkırEdu"
              width={115}
              height={26}
              className="brand-logo"
            />
            <span className="brand-product">Kod</span>
            <span className="sr-only">BozkırEdu Kod</span>
          </a>

          <nav className="seg-group" aria-label="Ana gezinme">
            <button
              type="button"
              aria-current={activeView === 'landing' ? 'page' : undefined}
              className={`seg-btn ${activeView === 'landing' ? 'active' : ''}`}
              onClick={() => setActiveView('landing')}
            >
              Tanıtım
            </button>
            <button
              type="button"
              aria-current={activeView === 'atelier' ? 'page' : undefined}
              className={`seg-btn ${activeView === 'atelier' ? 'active' : ''}`}
              onClick={() => setActiveView('atelier')}
            >
              Atölye
            </button>
            <button
              type="button"
              aria-current={activeView === 'visualizer' ? 'page' : undefined}
              className={`seg-btn ${activeView === 'visualizer' ? 'active' : ''}`}
              onClick={() => setActiveView('visualizer')}
            >
              Görselleştirici
            </button>
          </nav>

          {activeView === 'atelier' && (
            <div className="seg-group" role="tablist" aria-label="Çalışma ortamı">
              {(['python', 'sql', 'js'] as TrackId[]).map((tid) => (
                <button
                  key={tid}
                  type="button"
                  role="tab"
                  aria-selected={track === tid}
                  className={`seg-btn ${track === tid ? 'active' : ''}`}
                  onClick={() => handleSelectTrack(tid)}
                >
                  {TRACK_LABELS[tid]}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="topbar-right">
          {progress.profile.name && (
            <span className="badge" title={progress.profile.school || 'Konuk profili'}>
              {progress.profile.name}
            </span>
          )}
          <span className="badge" title="Tamamlanan küratörlü görev sayısı">
            {progress.completedTaskIds.length}/{totalTaskCount} Görev
          </span>
          <button
            type="button"
            className={`btn btn-sm ${progress.lowRam ? 'btn-primary' : ''}`}
            onClick={() => setProgress((p) => ({ ...p, lowRam: !p.lowRam }))}
            aria-pressed={progress.lowRam}
            title="Animasyonları ve gölgeleri kapatarak düşük RAM modunu açar"
          >
            {progress.lowRam ? 'Düşük RAM: Açık' : 'Düşük RAM'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={cycleTheme}
            title="Temalar arasında geçiş yap"
          >
            Tema: {activeThemeName}
          </button>
          <button type="button" className="btn btn-sm" onClick={openCoach}>
            <IconSpark size={13} />
            AI Koç
          </button>
          <button type="button" className="btn btn-sm" onClick={openSettings}>
            <IconSliders size={13} />
            Ayarlar
          </button>
        </div>
      </header>

      <Suspense
        fallback={
          <main id="ana-icerik" tabIndex={-1} style={{ padding: 28, textAlign: 'center', color: 'var(--ink-muted)' }}>
            Görünüm yükleniyor…
          </main>
        }
      >
        {activeView === 'landing' ? (
          <LandingPage
            completedCount={progress.completedTaskIds.length}
            completedBugHuntCount={progress.completedBugHuntIds.length}
            activeTheme={progress.theme}
            lowRam={progress.lowRam}
            onStartAtelier={(nextTrack = 'python', bugHunt = false) =>
              handleSelectTrack(nextTrack, bugHunt)
            }
            onOpenVisualizer={() => {
              setActiveView('visualizer');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }}
            onOpenCoach={openCoach}
            onOpenSettings={openSettings}
            onChangeTheme={(theme: ThemeId) => setProgress((p) => ({ ...p, theme }))}
            onToggleLowRam={(lowRam) => setProgress((p) => ({ ...p, lowRam }))}
          />
        ) : activeView === 'visualizer' ? (
          <AlgorithmVisualizer lowRam={progress.lowRam} />
        ) : (
          <AtelierWorkbench
            track={track}
            sidebarCollapsed={Boolean(progress.sidebarCollapsed)}
            onToggleSidebar={() =>
              setProgress((p) => ({ ...p, sidebarCollapsed: !p.sidebarCollapsed }))
            }
            workspaceMode={workspaceMode}
            onChangeWorkspaceMode={setWorkspaceMode}
            sidebarTab={sidebarTab}
            onChangeSidebarTab={setSidebarTab}
            bugHuntMode={bugHuntMode}
            onToggleBugHunt={(next) => {
              setBugHuntMode(next);
              setWorkspaceMode('task');
              setTaskEval(null);
            }}
            difficultyFilter={difficultyFilter}
            onChangeDifficulty={setDifficultyFilter}
            filteredTasks={filteredTasks}
            trackTaskCount={trackTaskCount}
            activeTask={activeTask}
            onSelectTask={handleSelectTask}
            completedTaskIds={progress.completedTaskIds}
            completedBugHuntIds={progress.completedBugHuntIds}
            revealedHints={revealedHints}
            onRevealNextHint={() => setRevealedHints((h) => Math.min(3, h + 1))}
            webTab={webTab}
            onChangeWebTab={setWebTab}
            preferPyodide={preferPyodide}
            onTogglePyodide={setPreferPyodide}
            stdinText={stdinText}
            onChangeStdinText={setStdinText}
            activeCode={activeCode}
            onChangeCode={updateActiveCode}
            running={running}
            onResetCode={handleResetCode}
            onRun={handleRun}
            onTraceRun={handleTraceRun}
            onRunTests={handleRunTests}
            onDownloadWebHtml={handleDownloadWebHtml}
            onOpenCustomTaskModal={openCustomModal}
            outputTab={outputTab}
            onChangeOutputTab={setOutputTab}
            pythonResult={pythonResult}
            sqlResult={sqlResult}
            sqlRowCounts={sqlRowCounts}
            onInsertSqlSnippet={(snippet) => {
              setWorkspaceMode('sandbox');
              setProgress((prev) => ({
                ...prev,
                sandboxDrafts: { ...prev.sandboxDrafts, sql: snippet }
              }));
            }}
            onResetSqlDb={async () => {
              const db = await ensureSqlDb();
              db.reset();
              setSqlRowCounts(db.getRowCounts());
              setSqlResult({
                ok: true,
                columns: [],
                rows: [],
                message: 'Örnek veritabanı tabloları başlangıç durumuna sıfırlandı.',
                durationMs: 0
              });
            }}
            jsConsole={jsConsole}
            webSrcDoc={webSrcDoc}
            taskEval={taskEval}
            onAskCoach={openCoach}
          />
        )}
      </Suspense>

      <footer className="app-footer">
        <span className="footer-brand">
          <img
            src="/bozkiredu-wordmark.png"
            alt=""
            width={88}
            height={20}
            className="brand-logo brand-logo-sm"
            aria-hidden="true"
            loading="lazy"
          />
          <strong translate="no">BozkırEdu Kod</strong>
          <span>· Geliştirici: Deniz Çınar Güven (<span translate="no">BozkırAI / BozkırEdu</span>)</span>
        </span>
        <span>%100 Ücretsiz · Reklamsız · Çevrimdışı PWA · MIT (Kod) + CC BY-SA 4.0 (Görevler)</span>
      </footer>

      <Suspense fallback={null}>
        {coachOpen && (
          <AiCoachDrawer
            open={coachOpen}
            onClose={() => setCoachOpen(false)}
            apiKey={openRouterKey}
            onSaveApiKey={(k) => {
              setOpenRouterKey(k);
              saveOpenRouterKey(k);
            }}
            selectedModel={progress.aiModel}
            customModel={progress.customAiModel}
            onChangeModel={(aiModel, customAiModel) =>
              setProgress((p) => ({ ...p, aiModel, customAiModel }))
            }
            context={{
              track,
              taskTitle:
                activeView === 'atelier' && workspaceMode === 'task' && activeTask
                  ? `${activeTask.code} — ${activeTask.title}`
                  : undefined,
              taskDescription:
                activeView === 'atelier' && workspaceMode === 'task' && activeTask
                  ? activeTask.description
                  : undefined,
              bugHuntMode: activeView === 'atelier' && workspaceMode === 'task' && bugHuntMode,
              code: activeCode,
              errorOutput: latestErrorForCoach
            }}
          />
        )}

        {settingsOpen && (
          <SettingsModal
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            progress={progress}
            onUpdateProfile={(name, school) =>
              setProgress((p) => ({ ...p, profile: { name, school } }))
            }
            onChangeTheme={(theme: ThemeId) => setProgress((p) => ({ ...p, theme }))}
            onToggleLowRam={(lowRam) => setProgress((p) => ({ ...p, lowRam }))}
            onImportJson={handleImportJson}
            onResetAll={() => {
              setProgress(createDefaultProgress());
              if (sqlDbRef.current) {
                sqlDbRef.current.reset();
                setSqlRowCounts(sqlDbRef.current.getRowCounts());
              }
              setTaskEval(null);
            }}
          />
        )}

        {customModalOpen && (
          <CustomTaskModal
            open={customModalOpen}
            initialTrack={track}
            onClose={() => setCustomModalOpen(false)}
            onLoadCustomTask={(task) => {
              setCustomTask(task);
              setTrack(task.track);
              setActiveView('atelier');
              setWorkspaceMode('task');
              setSelectedTaskId(task.id);
              setBugHuntMode(false);
              setTaskEval(null);
              setOutputTab('output');
            }}
          />
        )}
      </Suspense>
    </>
  );
};

export default App;
