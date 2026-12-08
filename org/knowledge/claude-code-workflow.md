# Claude Code workflow: plan first, CLAUDE.md, commit

_From Malik@dev-sensei, 2026-12-08 (reel "Claude Code Summer School part 1", Claude optimisations)._

- **Explore, plan, code, commit** is Anthropic's recommended Claude Code workflow. Dev Sensei already does explore and plan at project level (Nova, Rex, Atlas); the new rule is plan mode inside every build task.
- **Plan mode** (Shift+Tab until "plan mode on") is read-only: Claude reads and proposes, edits nothing until you accept. A subagent can't toggle it, so Malik runs forge as "plan only, no edits" first, then "build the approved plan". `permissions.defaultMode: "plan"` in `~/.claude/settings.json` starts every session in plan mode.
- **CLAUDE.md** loads automatically: `~/.claude/CLAUDE.md` in every project on the machine, `<repo>/CLAUDE.md` in that project. `/init` writes a first project one; review and edit it. Template: `claude-code/CLAUDE.md` (project) and `claude-code/user-CLAUDE.md` (personal).
- **Commit** needs Git installed. Small commits after each task give history and a clean undo.
- When to use: every build in Claude Code.
