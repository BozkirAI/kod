export type TrackId = 'python' | 'sql' | 'js';
export type Difficulty = 'kolay' | 'orta' | 'zor';
export type ActiveView = 'landing' | 'atelier' | 'visualizer';
export type ThemeId =
  | 'saf-beyaz'
  | 'oled-siyah'
  | 'kagit-murekkep'
  | 'gece-grafit'
  | 'terminal-yesil'
  | 'yuksek-kontrast';

export interface ThemeMeta {
  id: ThemeId;
  name: string;
  description: string;
  swatches: [string, string, string];
  isDark: boolean;
}

export interface GuestProfile {
  name: string;
  school: string;
}

export interface PythonVariable {
  name: string;
  type: string;
  value: string;
}

export interface PythonTraceFrame {
  step: number;
  line: number;
  scope: string;
  variables: PythonVariable[];
  stdout: string;
  note: string;
}

export interface PythonRunResult {
  ok: boolean;
  stdout: string;
  error?: string;
  errorLine?: number;
  variables: PythonVariable[];
  trace?: PythonTraceFrame[];
  engine: 'offline' | 'pyodide';
  durationMs: number;
}

export type SqlValue = string | number | boolean | null;
export type SqlRow = Record<string, SqlValue>;

export interface SqlTableSchema {
  name: string;
  domain: 'Okul' | 'Kütüphane' | 'Satış';
  description: string;
  columns: { name: string; type: string; pk?: boolean; fk?: string }[];
}

export interface SqlTraceStage {
  stage: string;
  detail: string;
  rowCount: number;
  columns: string[];
  sampleRows: SqlRow[];
}

export interface SqlRunResult {
  ok: boolean;
  columns: string[];
  rows: SqlRow[];
  affectedRows?: number;
  message?: string;
  error?: string;
  trace?: SqlTraceStage[];
  durationMs: number;
}

export interface ConsoleEntry {
  level: 'log' | 'warn' | 'error' | 'info';
  text: string;
  timestamp?: number;
}

export interface JsTestRunResult {
  ok: boolean;
  logs: string[];
  returnValue?: unknown;
  error?: string;
  durationMs: number;
}

export interface TaskTestCase {
  id: string;
  label: string;
  /** For python/js: snippet appended after user code to call function or assert output */
  runnerCode?: string;
  /** Expected trimmed stdout or JSON-serialized value */
  expectedOutput?: string;
  /** For SQL: expected rows as array of arrays or expected row count/columns */
  expectedColumns?: string[];
  expectedRows?: SqlValue[][];
  /** Optional unordered row comparison for SQL */
  unordered?: boolean;
}

export interface CurriculumTask {
  id: string;
  code: string;
  track: TrackId;
  difficulty: Difficulty;
  title: string;
  curriculum: string;
  description: string;
  starterCode: string;
  bugHuntCode: string;
  bugHuntPrompt: string;
  solutionCode: string;
  hints: [string, string, string];
  tests: TaskTestCase[];
}

export interface TestCaseOutcome {
  id: string;
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
  error?: string;
}

export interface TaskEvaluationResult {
  taskId: string;
  allPassed: boolean;
  passedCount: number;
  totalCount: number;
  outcomes: TestCaseOutcome[];
  durationMs: number;
}

export interface OpenRouterModel {
  id: string;
  name: string;
  contextLength?: number;
  isDefault?: boolean;
}

export interface CoachMessage {
  id: string;
  role: 'user' | 'assistant' | 'system-error';
  content: string;
  model?: string;
  canSwitchToFreeRouter?: boolean;
  createdAt: number;
}

export interface StoredProgress {
  version: 1;
  updatedAt: string;
  profile: GuestProfile;
  theme: ThemeId;
  lowRam: boolean;
  sidebarCollapsed?: boolean;
  completedTaskIds: string[];
  completedBugHuntIds: string[];
  drafts: Record<string, string>;
  sandboxDrafts: {
    python: string;
    sql: string;
    html: string;
    css: string;
    js: string;
  };
  aiModel: string;
  customAiModel: string;
}

export type ImportMode = 'merge' | 'overwrite';
