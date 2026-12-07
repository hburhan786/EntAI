# Fabulous 5 workflow (copy into your repo's CLAUDE.md)

This repo uses the Fabulous 5 team method. Project files live in `docs/`.

Flow, one step at a time, and the user approves each step:
1. Idea: discuss with the user, then write `docs/idea.md` (template in `docs/templates/`). Say whether Claude Code fits the idea.
2. Critic: run the `critic` subagent. It writes `docs/evaluation.md`.
3. Planner: run the `planner` subagent. It writes `docs/plan.md`.
4. Builder: run the `builder` subagent, one task at a time.
Existing project with no `docs/context.md`: run the `archivist` subagent first.

If a subagent returns only questions, ask the user those questions, then run the same subagent again with the answers. Never skip a step or move to the next one without the user's OK. Add the user's decisions to `docs/decisions.md` as `YYYY-MM-DD | decision | reason`.

Learning: each role has its own profile in `profiles/<role>.md` of the fabulous-5 repo (or `~/.claude/fabulous-5/profiles/`). Before the Idea step, read `idea-chat.md`. When a subagent returns "Profile lessons", show them to the user and append only the approved lines to that role's profile.

Rules: honest not encouraging, the user decides, think France (market, RGPD, euros), no personal data in files, nothing is financial advice.
