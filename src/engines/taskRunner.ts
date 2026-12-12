import type {
  CurriculumTask,
  SqlValue,
  TaskEvaluationResult,
  TestCaseOutcome
} from '../types';
import { runPythonOffline } from './pythonEngine';
import { SqlDatabase } from './sqlEngine';
import { runJsCodeIsolated } from './jsRunner';

function normalizeOutput(text: string): string {
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trimEnd())
    .join('\n')
    .trim();
}

function serializeSqlRows(rows: SqlValue[][], unordered = false): string {
  const formatted = rows.map((row) =>
    row.map((cell) => {
      if (cell === null || cell === undefined) return 'NULL';
      if (typeof cell === 'number') return String(Math.round(cell * 100) / 100);
      return String(cell);
    })
  );
  if (unordered) {
    formatted.sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b), 'tr-TR'));
  }
  return formatted.map((r) => r.join(' | ')).join('\n');
}

export function evaluateTask(task: CurriculumTask, userCode: string): TaskEvaluationResult {
  const start = performance.now();
  const outcomes: TestCaseOutcome[] = [];

  for (const tc of task.tests) {
    if (task.track === 'python') {
      const combined = tc.runnerCode ? `${userCode}\n\n${tc.runnerCode}` : userCode;
      const res = runPythonOffline(combined);
      const expected = normalizeOutput(tc.expectedOutput ?? '');
      const actual = normalizeOutput(res.stdout);
      const passed = res.ok && actual === expected;
      outcomes.push({
        id: tc.id,
        label: tc.label,
        passed,
        expected,
        actual: res.ok ? actual || '(çıktı yok)' : `Hata: ${res.error}`,
        error: res.error
      });
    } else if (task.track === 'sql') {
      const db = new SqlDatabase();
      const res = db.execute(userCode);
      if (!res.ok) {
        outcomes.push({
          id: tc.id,
          label: tc.label,
          passed: false,
          expected: tc.expectedRows
            ? serializeSqlRows(tc.expectedRows, tc.unordered)
            : '(geçerli sorgu sonucu)',
          actual: `SQL Hatası: ${res.error}`,
          error: res.error
        });
        continue;
      }

      const actualRowsMatrix: SqlValue[][] = res.rows.map((row) =>
        res.columns.map((col) => row[col] ?? null)
      );

      let colsOk = true;
      if (tc.expectedColumns && tc.expectedColumns.length > 0) {
        colsOk =
          res.columns.length === tc.expectedColumns.length &&
          tc.expectedColumns.every(
            (ec, i) => res.columns[i]?.toLowerCase() === ec.toLowerCase()
          );
      }

      const expectedStr = tc.expectedRows
        ? serializeSqlRows(tc.expectedRows, tc.unordered)
        : '';
      const actualStr = serializeSqlRows(actualRowsMatrix, tc.unordered);
      const rowsOk = tc.expectedRows ? actualStr === expectedStr : true;
      const passed = colsOk && rowsOk;

      outcomes.push({
        id: tc.id,
        label: tc.label,
        passed,
        expected:
          tc.expectedColumns && !colsOk
            ? `Sütunlar: [${tc.expectedColumns.join(', ')}]\n${expectedStr}`
            : expectedStr || '(boş tablo)',
        actual:
          !colsOk
            ? `Sütunlar: [${res.columns.join(', ')}]\n${actualStr || '(boş tablo)'}`
            : actualStr || '(boş tablo)'
      });
    } else {
      // JS / Algorithm track
      const res = runJsCodeIsolated(userCode, tc.runnerCode ?? '');
      const expected = normalizeOutput(tc.expectedOutput ?? '');
      const actual = normalizeOutput(res.logs.join('\n'));
      const passed = res.ok && actual === expected;
      outcomes.push({
        id: tc.id,
        label: tc.label,
        passed,
        expected,
        actual: res.ok ? actual || '(çıktı yok)' : `Hata: ${res.error}`,
        error: res.error
      });
    }
  }

  const passedCount = outcomes.filter((o) => o.passed).length;
  return {
    taskId: task.id,
    allPassed: outcomes.length > 0 && passedCount === outcomes.length,
    passedCount,
    totalCount: outcomes.length,
    outcomes,
    durationMs: Math.round((performance.now() - start) * 100) / 100
  };
}
