import fs from 'node:fs';
import path from 'node:path';

export function getTasksPath() {
  return process.env.TASKS_FILE || path.join(process.cwd(), 'tasks.json');
}

export function readTasks() {
  const tasksPath = getTasksPath();

  let fileContents;
  try {
    fileContents = fs.readFileSync(tasksPath, 'utf-8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return [];
    }
    throw error;
  }

  if (fileContents.trim() === '') {
    return [];
  }

  let parsed;
  try {
    parsed = JSON.parse(fileContents);
  } catch {
    return [];
  }

  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed;
}

export function writeTasks(tasks) {
  const tasksPath = getTasksPath();
  const fileContents = JSON.stringify(tasks, null, 2) + '\n';
  fs.writeFileSync(tasksPath, fileContents, 'utf-8');
}
