import { readTasks, writeTasks } from '../storage.js';

export function completeTask(id) {
  const tasks = readTasks();
  const task = tasks.find(t => t.id === Number(id));
  if (!task) {
    throw new Error(`Task ${id} not found`);
  }
  task.done = true;
  writeTasks(tasks);
  return task;
}
