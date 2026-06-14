# Plan: Task Tracker CLI

| # | Step | Route | Status |
|---|------|-------|--------|
| 1 | Scaffold package.json + project structure | opus | done |
| 2 | src/storage.js — read/write tasks.json | sonnet | done |
| 3 | src/commands/add.js — addTask(description) | command-code | done |
| 4 | src/commands/list.js — listTasks() | command-code | done |
| 5 | src/commands/complete.js — completeTask(id) | command-code | done |
| 6 | src/commands/delete.js — deleteTask(id) | command-code | done |
| 7 | src/commands/stats.js — getStats() | command-code | done |
| 8 | src/index.js — CLI arg parsing + dispatch | sonnet | done |
| 9 | tests/ — unit tests for storage + commands | command-code | done |
| 10 | Run test suite, fix issues, final report | opus | done |

## Extension: priority field + list --filter / --sort

| #  | Step | Route | Status |
|----|------|-------|--------|
| E1 | Design contracts (priority semantics, listTasks(options), CLI flag syntax) | opus | done |
| E2 | Multi-file edit: add.js (priority+validation) + list.js (filter/sort) + tests | command-code | done |
| E3 | src/index.js — parse --priority / --filter / --sort, show priority, usage | sonnet | done |
| E4 | Run suite, end-to-end smoke, fix, final report | opus | done |
| E5 | storage.js readTasks() backfill missing priority -> 'medium' on read (no rewrite) + test | opus | done |

Note: E5 routed to opus (shared storage contract, CLAUDE.md rule 1). cc-executor agent
type was retired this session, so the suggested single-file-edit confirmation of the
FILES_CHANGED patch could not be exercised.
