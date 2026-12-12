import type { CurriculumTask, TrackId } from '../types';
import { PYTHON_TASKS } from './tasksPython';
import { SQL_TASKS } from './tasksSql';
import { JS_TASKS } from './tasksJs';

export const ALL_TASKS: CurriculumTask[] = [...PYTHON_TASKS, ...SQL_TASKS, ...JS_TASKS];

export function getTasksByTrack(track: TrackId): CurriculumTask[] {
  return ALL_TASKS.filter((t) => t.track === track);
}

export function getTaskById(id: string): CurriculumTask | undefined {
  return ALL_TASKS.find((t) => t.id === id);
}
