#!/usr/bin/env node

import { addTask } from './commands/add.js';
import { listTasks } from './commands/list.js';
import { completeTask } from './commands/complete.js';
import { deleteTask } from './commands/delete.js';
import { getStats } from './commands/stats.js';

const USAGE = `Usage: task-tracker <command> [arguments]

Commands:
  add <description...> [--priority=low|medium|high]  Add a new task with the given description
  list [--filter=pending|done] [--sort=priority]      List tasks
  complete <id>          Mark the task with the given id as done
  delete <id>            Delete the task with the given id
  stats                  Show task statistics
  help                   Show this help message
`;

function main(argv) {
  const [command, ...args] = argv;

  switch (command) {
    case undefined:
    case 'help':
    case '--help':
    case '-h':
      process.stdout.write(USAGE);
      process.exit(0);
      break;

    case 'add': {
      const flags = args.filter((arg) => arg.startsWith('--'));
      const description = args.filter((arg) => !arg.startsWith('--')).join(' ').trim();
      if (!description) {
        console.error('Error: please provide a task description');
        process.exit(1);
      }
      const priorityFlag = flags.find((flag) => flag.startsWith('--priority='));
      const task = priorityFlag
        ? addTask(description, priorityFlag.slice('--priority='.length))
        : addTask(description);
      console.log(`Added task #${task.id} (${task.priority}): ${task.description}`);
      break;
    }

    case 'list': {
      const flags = args.filter((arg) => arg.startsWith('--'));
      const filterFlag = flags.find((flag) => flag.startsWith('--filter='));
      const sortFlag = flags.find((flag) => flag.startsWith('--sort='));

      const options = {};

      if (filterFlag) {
        const filter = filterFlag.slice('--filter='.length);
        if (filter !== 'pending' && filter !== 'done') {
          console.error(`Error: invalid filter: ${filter} (expected pending|done)`);
          process.exit(1);
        }
        options.filter = filter;
      }

      if (sortFlag) {
        const sort = sortFlag.slice('--sort='.length);
        if (sort !== 'priority') {
          console.error(`Error: invalid sort: ${sort} (expected priority)`);
          process.exit(1);
        }
        options.sort = sort;
      }

      const tasks = listTasks(options);
      if (tasks.length === 0) {
        console.log('No tasks yet.');
        break;
      }
      for (const task of tasks) {
        const marker = task.done ? '[x]' : '[ ]';
        console.log(`${marker} #${task.id} (${task.priority}) ${task.description}`);
      }
      break;
    }

    case 'complete': {
      const [id] = args;
      if (!id) {
        console.error('Error: please provide a task id');
        process.exit(1);
      }
      const task = completeTask(id);
      console.log(`Completed task #${task.id}`);
      break;
    }

    case 'delete': {
      const [id] = args;
      if (!id) {
        console.error('Error: please provide a task id');
        process.exit(1);
      }
      const task = deleteTask(id);
      console.log(`Deleted task #${task.id}`);
      break;
    }

    case 'stats': {
      const { total, done, pending } = getStats();
      console.log(`Total: ${total}  Done: ${done}  Pending: ${pending}`);
      break;
    }

    default:
      console.error(`Unknown command: ${command}`);
      process.stdout.write(USAGE);
      process.exit(1);
  }
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exit(1);
}
