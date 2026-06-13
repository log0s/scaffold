# CLAUDE.md — Scaffold

Constraint-based habit planner for ADHD users. Core loop: Claude proposes
a phased rollout plan → deterministic validator checks hard constraints →
violations fed back for bounded repair → plans that still fail are
reported honestly, never silently shipped.

Work proceeds in phases. Scope for each session comes from the phase file
Ryan points you at (phases/phase-N.md). Out-of-scope lists are binding —
never build ahead of the current phase.

## Immutable: human-authored LLM content
This project doubles as deliberate practice in LLM engineering. Every
token the model sees is authored by Ryan — the learning lives there.
Therefore:

- NEVER create, edit, reword, or reformat anything under prompts/ or
  fixtures/. Read-only data, every session, every phase. Code loads and
  interpolates these files verbatim.
- If Ryan asks you to draft prompt or fixture content, remind him of
  this rule first; proceed only on explicit confirmation.
- If a prompt or fixture looks wrong, broken, or suboptimal: stop and
  report (file, what seems off, why). Do not fix.
- src/planner/validator.test.ts: import paths may be adjusted; test
  cases and assertions may not. Same report-don't-fix rule applies.
- NOTEBOOK.md is Ryan's lab notebook (predictions → results). Never
  write to it.

## API call policy
Do not make live Anthropic API calls — including `pnpm eval` — unless
explicitly asked in the current session. Live eval runs belong to Ryan's
predict-then-run loop and cost money. Use the stub transport and
`pnpm test` for verification; a single-fixture live smoke run is allowed
only with Ryan's go-ahead.

## Stack & conventions
- Node 22+ (LTS), TypeScript strict, ESM ("type": "module"), pnpm
- vitest, zod, @anthropic-ai/sdk; tsx for scripts
- No new dependencies without asking first
- Models, prices, MAX_REPAIRS, temperature live in src/config.ts only —
  never inline these in code

## Commands
- pnpm test — vitest (stub transport; no network)
- pnpm eval — full live eval run: writes runs/<timestamp>/, regenerates
  eval-results.md  [Ryan-initiated; see API call policy]
- pnpm eval --fixture <name> — single-fixture run
- pnpm eval --prompt <vN> — pin a prompt version
- pnpm eval --dry-run — full pipeline against canned responses, no API

## Repo map
- prompts/planner/   versioned prompt files            [HUMAN-OWNED]
- fixtures/          eval scenarios, one JSON each     [HUMAN-OWNED]
- src/planner/       engine: client, schema, validate, repair
- src/eval/          runner, properties, report
- runs/              transcripts per eval run          [gitignored]
- phases/            phase scope files
- NOTEBOOK.md        Ryan's predictions/results        [HUMAN-OWNED]
- DEVELOPMENT.md     work log — append one short dated entry per
                     session: built/changed, observations reported,
                     open questions
- eval-results.md    generated report                  [committed]

## Secrets
ANTHROPIC_API_KEY from env (.env, gitignored). Never log or commit keys.
runs/ stays out of git.

## Done means
pnpm test green, --dry-run pipeline verified, DEVELOPMENT.md entry
appended, git diff clean under prompts/ and fixtures/. When a task is
ambiguous, ask rather than assume.