import os from 'node:os';
import path from 'node:path';
import fs from 'node:fs';
import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';

const TEST_FILE = path.join(os.tmpdir(), 'tasktracker-test-' + process.pid + '.json');
process.env.TASKS_FILE = TEST_FILE;

import { readTasks, writeTasks, getTasksPath } from '../src/storage.js';
import { addTask } from '../src/commands/add.js';
import { listTasks } from '../src/commands/list.js';
import { completeTask } from '../src/commands/complete.js';
import { deleteTask } from '../src/commands/delete.js';
import { getStats } from '../src/commands/stats.js';

beforeEach(() => {
  try { fs.unlinkSync(TEST_FILE); } catch {}
});

afterEach(() => {
  try { fs.unlinkSync(TEST_FILE); } catch {}
});

test('addTask adds a task with id 1 to an empty store', () => {
  const task = addTask('Test task');
  assert.equal(task.id, 1);
  assert.equal(task.description, 'Test task');
  assert.equal(task.done, false);
  assert.equal(typeof task.createdAt, 'string');
});

test('addTask increments id on second add', () => {
  addTask('First');
  const second = addTask('Second');
  assert.equal(second.id, 2);
});

test('listTasks returns empty array for empty store', () => {
  assert.deepEqual(listTasks(), []);
});

test('listTasks returns all tasks after adds', () => {
  addTask('One');
  addTask('Two');
  const tasks = listTasks();
  assert.equal(tasks.length, 2);
  assert.equal(tasks[0].description, 'One');
  assert.equal(tasks[1].description, 'Two');
});

test('completeTask marks a task done', () => {
  const task = addTask('To complete');
  assert.equal(task.done, false);
  const completed = completeTask(task.id);
  assert.equal(completed.done, true);
  const tasks = readTasks();
  assert.equal(tasks[0].done, true);
});

test('completeTask throws on non-existent id', () => {
  assert.throws(() => completeTask(999), /Task 999 not found/);
});

test('deleteTask removes a task', () => {
  addTask('To delete');
  assert.equal(listTasks().length, 1);
  deleteTask(1);
  assert.equal(listTasks().length, 0);
});

test('deleteTask throws on non-existent id', () => {
  assert.throws(() => deleteTask(999), /Task 999 not found/);
});

test('getStats returns zeros for empty store', () => {
  assert.deepEqual(getStats(), { total: 0, done: 0, pending: 0 });
});

test('getStats returns correct counts after adding and completing', () => {
  addTask('First');
  addTask('Second');
  completeTask(1);
  assert.deepEqual(getStats(), { total: 2, done: 1, pending: 1 });
});

test('readTasks returns empty array when file does not exist', () => {
  assert.deepEqual(readTasks(), []);
});

test('getTasksPath returns the env var path', () => {
  assert.equal(getTasksPath(), TEST_FILE);
});

test('addTask defaults priority to medium', () => {
  const task = addTask('x');
  assert.equal(task.priority, 'medium');
});

test('addTask accepts explicit priority', () => {
  const task = addTask('x', 'high');
  assert.equal(task.priority, 'high');
});

test('addTask throws on invalid priority', () => {
  assert.throws(() => addTask('x', 'urgent'), /Invalid priority/);
});

test('listTasks filter pending returns only not-done', () => {
  addTask('first');
  addTask('second');
  completeTask(1);
  const pending = listTasks({ filter: 'pending' });
  assert.equal(pending.length, 1);
  assert.equal(pending[0].done, false);
  const done = listTasks({ filter: 'done' });
  assert.equal(done.length, 1);
  assert.equal(done[0].done, true);
});

test('listTasks sort priority orders high to low', () => {
  addTask('a', 'low');
  addTask('b', 'high');
  addTask('c', 'medium');
  const sorted = listTasks({ sort: 'priority' });
  assert.equal(sorted[0].priority, 'high');
  assert.equal(sorted[1].priority, 'medium');
  assert.equal(sorted[2].priority, 'low');
});

test('listTasks with no options returns all in insertion order', () => {
  addTask('first');
  addTask('second');
  const tasks = listTasks();
  assert.equal(tasks.length, 2);
  assert.equal(tasks[0].description, 'first');
  assert.equal(tasks[1].description, 'second');
});

test('readTasks backfills missing priority to medium without rewriting the file', () => {
  // Simulate a legacy task file written before the priority field existed.
  const legacy = [
    { id: 1, description: 'legacy task', done: false, createdAt: '2020-01-01T00:00:00.000Z' },
    { id: 2, description: 'has priority', done: false, priority: 'high', createdAt: '2020-01-02T00:00:00.000Z' },
  ];
  fs.writeFileSync(TEST_FILE, JSON.stringify(legacy, null, 2), 'utf-8');

  const tasks = readTasks();
  assert.equal(tasks[0].priority, 'medium'); // backfilled
  assert.equal(tasks[1].priority, 'high');   // existing value preserved

  // The file on disk must be untouched (no priority added to the legacy task).
  const rawOnDisk = fs.readFileSync(TEST_FILE, 'utf-8');
  assert.equal(rawOnDisk, JSON.stringify(legacy, null, 2));
  assert.ok(!JSON.parse(rawOnDisk)[0].hasOwnProperty('priority'));
});
