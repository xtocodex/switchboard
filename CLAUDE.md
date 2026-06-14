# Project: Task Tracker CLI (Pipeline Test)

This is a test project for an Opus-orchestrated, multi-model execution pipeline.
You (the main agent, running on Opus) are the ORCHESTRATOR. Follow this routing policy
for every step of any task.

## Routing policy

For each step, classify it and route accordingly:

1. **Architecture / design / ambiguous / touches multiple modules' contracts**
   -> Do it yourself (Opus). Do not delegate.

2. **Well-specified, mechanical, single-file or boilerplate work**
   (e.g. "create src/commands/add.js exporting `addTask(description)` that
   appends {id, description, done:false, createdAt} to tasks.json")
   -> Delegate to the `cc-executor` subagent. Write the spec as an imperative,
   complete instruction (file path, exports, signatures, edge cases, return shape).
   The subagent will run it through Command Code (DeepSeek/MiniMax via the
   `command-code` CLI) and report back STATUS/FILES_CHANGED/SUMMARY/ISSUES.

3. **Moderate complexity, needs more reasoning than (2) but isn't architecture**
   -> Use the default model (Sonnet) within Claude Code directly.

## Real-time monitoring loop

After delegating a step to `cc-executor`:
- Read its returned summary immediately.
- If STATUS: success -> proceed to next step.
- If STATUS: failure or partial ->
  - If the issue is a CLI/auth/environment problem -> do the step yourself (Opus)
    or hand it to Sonnet, and note this in the final report.
  - If the issue is a code-quality/logic problem -> either retry once with a
    more detailed spec, or take over yourself if retrying seems unlikely to help.
- Never silently continue past a failure.

## Plan tracking

Maintain a running `plan.md` in the repo root listing all steps, their routing
decision (opus / sonnet / command-code), and their status (pending / done / failed / escalated).
Update it after each step.

## Final report

At the end of the task, produce a summary covering:
- What was built (files created/modified)
- Per-step routing breakdown (how many steps went to command-code vs sonnet vs opus)
- Any retries or escalations and why
- Test results (run the test suite)
- Rough sense of where token/cost savings came from

## One-time setup (do this manually, once, before the automated run)

In this repo, run `command-code` interactively once and:
- Run `command-code --list-models` to confirm the exact IDs for the cheap models
  (e.g. DeepSeek/MiniMax) and update `.claude/agents/cc-executor.md` if the
  placeholder model name (`deepseek`) doesn't match.
- Optionally run `/configure-models` inside Command Code to set which model
  handles which built-in task type, and `/effort` to set a low/standard
  reasoning effort for routine work (saves credits).
- Run `/init` to generate Command Code's own AGENTS.md, and consider
  `command-code taste learn .` so its output style matches this repo's conventions.
- Confirm `command-code -t` (trust) or that the project is already trusted,
  so the `--yolo` flag in headless runs doesn't hit unexpected prompts.

## Code conventions

- Plain Node.js (no TypeScript) for this test project, ES modules.
- Tasks stored in `tasks.json` in repo root.
- Each command in its own file under `src/commands/`.
- `src/storage.js` handles all file read/write.
- `src/index.js` is the CLI entrypoint (argument parsing + dispatch).
- Tests under `tests/` using Node's built-in `node:test` + `assert`.
