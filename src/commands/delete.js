import { readTasks, writeTasks } from '../storage.js';

export function deleteTask(id) {
  const tasks = readTasks();
  const index = tasks.findIndex(t => t.id === Number(id));
  if (index === -1) {
    throw new Error(`Task ${id} not found`);
  }
  const [deleted] = tasks.splice(index, 1);
  writeTasks(tasks);
  return deleted;
}
