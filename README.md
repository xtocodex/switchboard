# Switchboard

Opus-orchestrated coding pipeline: Claude Code (Opus/Sonnet) plans and reviews,
delegates well-specified, mechanical work to Command Code's cheaper models
(DeepSeek, MiniMax) via a custom subagent, with built-in verification and
routing rules to minimize Claude token usage.

## How it works

You talk to **Opus** (in Claude Code, terminal or VS Code extension) as the
single entry point. Opus plans the task, then routes each step:

| Step type | Routed to |
|---|---|
| Architecture, schema/contract design, ambiguous decisions | **Opus** (itself) |
| Well-specified, mechanical, boilerplate, repetitive | **`cc-executor` subagent** → Command Code CLI → `deepseek-v4-flash` (escalates to `MiniMax-M2.5` if needed) |
| Moderate reasoning (arg parsing, dispatch logic, etc.) | **Sonnet** (Claude Code default) |

Opus reads each delegated step's result immediately (real-time monitoring),
retries or escalates on failure, tracks progress in `plan.md`, and produces a
final report covering what was built, the routing breakdown, and where the
token savings came from.

## Repo layout

```
.claude/
  agents/
    cc-executor.md   — subagent that runs command-code headlessly and reports back
  settings.json       — PostToolUse hook flagging command-code failures
CLAUDE.md             — routing policy & orchestration rules (read by Claude Code)
plan.md               — running step-by-step plan & status tracker
```

## One-time setup (per machine, per project)

1. Make sure both CLIs are installed and authenticated:
   - Claude Code (Pro/Max plan)
   - `command-code` (`npm i -g command-code`, then `command-code login`)

2. Trust the project for Command Code so headless runs don't hit permission prompts:
   ```bash
   command-code -t
   ```

3. (Optional) Inside an interactive `command-code` session:
   - `/configure-models` and `/effort` to tune defaults/credit usage
   - `/init` to generate Command Code's own `AGENTS.md`
   - `command-code taste learn .` to match this repo's code style

4. Open the project in Claude Code (terminal and/or VS Code extension). `CLAUDE.md`
   and `.claude/agents/cc-executor.md` are picked up automatically.

## Using on a new machine

```bash
git clone <this-repo-url>
cd <repo>
command-code login   # if not already
command-code -t
```

Then open in Claude Code — no further setup needed.

## Using on a new/real project

Copy `.claude/` and adapt `CLAUDE.md`'s "Code conventions" section to the
target codebase. For larger codebases, ask Opus to analyze the repo first and
generate a `.claude/routing-rules.md` identifying which file patterns are safe
to batch-delegate (see routing policy in `CLAUDE.md` for the template prompt
approach).

## Key lessons from the test run

- **Batch related mechanical files into a single `cc-executor` delegation.**
  Each delegation carries fixed Opus-side orchestration overhead (~2-3% of a
  5hr session in testing); batching 5 similar files into one call amortizes
  that cost across all of them. Delegating one tiny file at a time can cost
  *more* tokens than just having Sonnet write it directly.
- `cc-executor` uses `git add -A -N` before/after each run to reliably detect
  changes even in previously-untracked directories (`src/`, `tests/`).
- Exit code `8` from `command-code -p` means it hit `--max-turns` — treat as
  `STATUS: partial`, not a hard failure.
- Confirmed working models on a Command Code $1 Pro plan:
  `deepseek/deepseek-v4-flash` (default, cheap) and `MiniMaxAI/MiniMax-M2.5`
  (escalation for full-stack/agentic tasks). Use full IDs with org prefix.

## Status

Validated end-to-end on a small Node.js CLI test project (CRUD + filtering/
sorting + tests, 12/12 then 18/18 passing, including a multi-file edit
delegation). Not yet validated for net token savings on a real-world task —
see `ab-test/` (if present) for the A/B comparison methodology before
migrating production projects.
