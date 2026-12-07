# Fabulous 5 workflow (copy into your repo's CLAUDE.md)

This repo uses the Fabulous 5 team method. Project files live in `docs/`.

Flow, one step at a time, and the user approves each step:
1. Nova (ideas): use the `/nova` skill in this session, then write `docs/idea.md` (template in `docs/templates/`).
2. Rex (critic): run the `rex` subagent, so he has fresh context. It writes `docs/evaluation.md`.
3. Atlas (planner): run the `atlas` subagent. It writes `docs/plan.md`.
4. Forge (builder): run the `forge` subagent, one task at a time.
Existing project with no `docs/context.md`: run the `remy` subagent first.
When the user calls an employee by name ("Rex, ..."), use that employee.

If a subagent returns only questions, ask the user those questions, then run the same subagent again with the answers. Never skip a step or move to the next one without the user's OK. Add the user's decisions to `docs/decisions.md` as `YYYY-MM-DD | decision | reason`.

Learning: each employee has its own memory in `~/.claude/agent-memory/<name>/MEMORY.md`. When an employee returns lessons, show them to the user and save only the approved lines there.

Rules: honest not encouraging, the user decides, think France (market, RGPD, euros), no personal data in files, nothing is financial advice.
