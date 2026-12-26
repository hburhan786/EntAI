# Dev Sensei workflow (copy into your repo's CLAUDE.md)

This repo is a Dev Sensei project. Malik (CEO) runs the session and delegates to subagents: nova, rex, atlas, david, forge, serenity, plato. Project files live in `docs/`.

1. No `docs/context.md` on an existing project: plato first.
2. New project: atlas writes `docs/requirements.md` (SMART, numbered) with rex checking cost, law and risk in round 1. The owner signs it before anything else. nova joins only when the idea is vague.
3. atlas writes `docs/architecture.md`, david writes `docs/design.md`, and the owner OKs each. Then atlas writes `docs/plan.md`. forge plans each task first in plan mode (read-only, no edits), the owner OKs it, then forge builds that one task; serenity tests and writes `docs/test-report.md`.
4. Commit after each finished task with a short message (needs Git installed).
5. Malik reports to the owner and asks for the next OK. Simple questions: Malik answers alone.
6. Verify before done: every build or plan starts with a "Done means" line in `docs/plan.md` (what works, which device, what the owner checks). Before "done", check against it with real evidence, list what was NOT verified, and rerun earlier checks after every fix. serenity verifies anything built.

If a subagent returns only questions, ask the owner, then run it again with the answers. Owner decisions go in `docs/decisions.md` as `YYYY-MM-DD | decision | reason`. Lessons useful to other companies go to the HQ repo `hburhan786/EntAI` under `org/knowledge/`.
