# Phase 0 — Planner Spike + Eval Harness

CLAUDE.md governs throughout; §Immutable and §API call policy are
load-bearing for this phase.

## Goal
Prove the planner + eval loop end-to-end from the CLI against fixture
data. No web app, no database, filesystem only.

## Already in repo (human-authored — build around, never modify)
- prompts/planner/v1.md            system prompt
- prompts/planner/user_template.md user message w/ {{placeholders}}
- prompts/planner/repair_feedback.md violation-report template
- fixtures/*.json                  12–15 scenarios
- src/planner/validator.test.ts    spec for validate()

## Build
1. **Schemas — src/planner/schema.ts.** zod schemas + Anthropic tool
   definition for plan output. Mirror exactly:
   - Feasible: { feasible: true, phases: [{ index, start_week,
     duration_weeks, entries: [{ habit_id, days: string[], time, dose,
     anchor?: string }], rationale }], overall_reasoning }
   - Infeasible: { feasible: false, blocking_constraints: string[],
     closest_achievable: { target_date, summary } | null,
     what_would_need_to_change: string[] }

2. **Engine — src/planner/client.ts.** Injectable transport interface:
   live (Anthropic SDK) and stub (canned responses) implementations.
   Load prompt by version, interpolate fixture data into user_template
   verbatim, force tool_choice to the plan tool, zod-validate the
   result. MODEL from src/config.ts ("claude-sonnet-4-6").

3. **Validator — src/planner/validate.ts.** Make validator.test.ts
   pass. Pure functions, no I/O.

4. **Property checks — src/eval/properties.ts.** Deterministic checks
   beyond hard violations: every habit reaches target frequency by its
   target date; doses monotonically non-decreasing per habit; every
   entry's habit_id exists in the fixture.

5. **Repair loop — src/planner/repair.ts.** propose → validate → if
   hard violations, interpolate them into repair_feedback.md and send
   as a follow-up turn → re-validate. MAX_REPAIRS = 2 (config). Final
   statuses: ok | repaired_1 | repaired_2 | failed | infeasible_flagged.
   Never silently return an invalid plan. Unit-test the loop with stub
   transport: canned invalid→valid sequence, canned never-valid
   sequence, canned infeasible response.

6. **Eval runner — src/eval/runner.ts.** Implements the pnpm eval
   commands in CLAUDE.md. Per fixture: full request/response transcript
   to runs/<timestamp>/<fixture>.json. Regenerate eval-results.md: one
   row per fixture — status, hard violations (initial → final),
   property failures, tokens in/out, latency, estimated cost computed
   from pricing constants in config (placeholder values, TODO current
   prices). --dry-run exercises the entire pipeline on stubs.

7. **DX.** README section: how to add a fixture, how to bump a prompt
   version, how to read eval-results.md.

## Acceptance
- pnpm test green, including repair-loop unit tests on stub transport
- pnpm eval --dry-run runs all fixtures through the full pipeline,
  writes transcripts, regenerates eval-results.md
- One single-fixture live smoke run (simplest fixture) after explicit
  go-ahead, verifying SDK wiring end-to-end
- git diff clean under prompts/ and fixtures/; no semantic changes to
  validator.test.ts
- A never-repairable stub sequence lands as failed with the final
  violation set visible in its transcript

## Explicitly out of scope
LLM-as-judge grading, prompt caching, database, web UI, CI wiring,
NL schedule parsing. The first full live eval run is Ryan's, not yours.