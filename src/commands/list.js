import { readTasks } from '../storage.js';

export function listTasks(options = {}) {
  const { filter, sort } = options;
  let tasks = readTasks();

  if (filter === 'pending') {
    tasks = tasks.filter(t => t.done === false);
  } else if (filter === 'done') {
    tasks = tasks.filter(t => t.done === true);
  }

  if (sort === 'priority') {
    const rank = { high: 3, medium: 2, low: 1 };
    tasks.sort((a, b) => {
      const ra = rank[a.priority] ?? 2;
      const rb = rank[b.priority] ?? 2;
      return rb - ra;
    });
  }

  return tasks;
}
