import { readTasks, writeTasks } from '../storage.js';

const VALID_PRIORITIES = ['low', 'medium', 'high'];

export function addTask(description, priority = 'medium') {
  if (!VALID_PRIORITIES.includes(priority)) {
    throw new Error(`Invalid priority: ${priority}`);
  }
  const tasks = readTasks();
  const maxId = tasks.reduce((max, t) => Math.max(max, t.id), 0);
  const nextId = maxId + 1;
  const newTask = { id: nextId, description, done: false, priority, createdAt: new Date().toISOString() };
  tasks.push(newTask);
  writeTasks(tasks);
  return newTask;
}
