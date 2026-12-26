# Models, effort and expert skills per employee

Decided by the owner 2026-12-08 (thread "Claude optimisations"). Main session: `"model": "opusplan"` in `~/.claude/settings.json` (Opus while planning, Sonnet while building). Each subagent sets its own `model`, `effort` and preloaded `skills` in its frontmatter.

| Employee | Model | Effort | Expert skills (from addyosmani/agent-skills, MIT) | Why |
|---|---|---|---|---|
| Malik | opusplan (main session) | default | none | Routes work; picks the employee, so the model follows the task |
| Nova | sonnet | high | idea-refine | Turns a vague idea into concrete options |
| Rex | opus | high | doubt-driven-development | Adversarial review of decisions: his core job |
| Atlas | opus | high | spec-driven-development, planning-and-task-breakdown | Spec first, then small verifiable tasks |
| David | sonnet | high | none preloaded; loads visual-first-artifacts when designing | Owns the design phase (hired 2026-12-26) |
| Forge | sonnet | high | incremental-implementation, source-driven-development | Thin slices with test and commit; decisions from official docs |
| Serenity | sonnet | medium | test-driven-development, debugging-and-error-recovery | Tests and five-step bug triage |
| Plato | haiku | low | documentation-and-adrs | Records decisions in a standard format |
| Relay (intern) | haiku | low | none | Runs simple tasks on free Gemini via `claude-cheap` (OmniRoute); see the routing rules in Malik |

Rules (Rex): preloaded skills load in full on every run, so max 2 per employee. Personality and memory stay theirs; skills only add method. Add or swap one skill at a time and keep it only if the work gets better. Not installed: the whole plugin (26 skills + 10 commands would fill context and clash with the team).

## Install on the laptop (once)

In Git Bash:
1. `cd /c/Users/ADMIN/OneDrive/CLAUDE`
2. `git clone https://github.com/addyosmani/agent-skills.git`
3. `mkdir -p /c/Users/ADMIN/.claude/skills`
4. For each skill in the table: `cp -r agent-skills/skills/<name> /c/Users/ADMIN/.claude/skills/`
5. Copy `claude-code/agents/*.md` to `/c/Users/ADMIN/.claude/agents/` and merge `claude-code/settings.json` into `/c/Users/ADMIN/.claude/settings.json`.

## Autocompact (owner decision 2026-12-20)

Verified in the official docs (code.claude.com/docs/en/env-vars and model-config):
- `autoCompactWindow: 400000` + `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40` in `~/.claude/settings.json` = compact at about 160K tokens (40% of 400K). Without the window, the % alone would apply to a 1M window on Opus 5.5 (= 400K, no saving).
- Big task: Malik starts that session with `claude --autocompact 600k` (one launch only, not saved) = compact at about 240K (60% of 400K).
- Check on the laptop: `/status` shows "User settings"; `/autocompact` shows the window.

## Plugins

| Plugin | Where | Status | Why |
|---|---|---|---|
| claude-code-setup (Anthropic, official) | user, all projects | installed 2026-12-08 | Atlas runs it on each new repo and reviews the suggestions |
| Ponytail (MIT) | job search repo only (project level) | trial when the repo exists | Writes less code; independent test ~10% cheaper, similar quality |
| Unslop (heydamir/unslop, MIT) | job search repo, design phase | later, test on one screen | Polishes AI-looking UI |
| Rejected | | | Elephant Goldfish (duplicate of our flow), Agent Reach (scrapes with your cookies: bans, RGPD), OmniRoute (decision parked) |
