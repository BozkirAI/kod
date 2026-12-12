import { describe, expect, it } from 'vitest';
import { ALL_TASKS, getTasksByTrack } from '../src/data/tasks';
import { evaluateTask } from '../src/engines/taskRunner';

describe('36 Küratörlü Görev ve Hata Avı Doğrulaması', () => {
  it('toplam 36 görev (Python 12, SQL 12, JS 12) içerir', () => {
    expect(ALL_TASKS).toHaveLength(36);
    expect(getTasksByTrack('python')).toHaveLength(12);
    expect(getTasksByTrack('sql')).toHaveLength(12);
    expect(getTasksByTrack('js')).toHaveLength(12);
  });

  it('her görevde 3 ipucu ve Hata Avı kodu bulunur', () => {
    for (const task of ALL_TASKS) {
      expect(task.hints).toHaveLength(3);
      expect(task.bugHuntCode.trim().length).toBeGreaterThan(5);
      expect(task.bugHuntPrompt.trim().length).toBeGreaterThan(5);
      expect(task.tests.length).toBeGreaterThan(0);
    }
  });

  it('36 görevin tamamında referans çözüm tüm birim testlerinden geçer', () => {
    for (const task of ALL_TASKS) {
      const res = evaluateTask(task, task.solutionCode);
      expect(res.allPassed, `${task.code} (${task.title}) referans çözümü başarısız: ${JSON.stringify(res.outcomes)}`).toBe(
        true
      );
    }
  });

  it('36 görevin tamamında Hata Avı başlangıç kodu en az bir testte kalır', () => {
    for (const task of ALL_TASKS) {
      const res = evaluateTask(task, task.bugHuntCode);
      expect(
        res.allPassed,
        `${task.code} (${task.title}) Hata Avı kodu bozuk olmalı ama tüm testleri geçti!`
      ).toBe(false);
    }
  });
});
