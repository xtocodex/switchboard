import { readTasks } from '../storage.js';

export function getStats() {
  const tasks = readTasks();
  const total = tasks.length;
  const done = tasks.filter(t => t.done).length;
  const pending = total - done;
  return { total, done, pending };
}
