# Make Malik your default

## Claude chats (claude.ai and the app)

1. Save the skills in `skills/` to your account (Customize > Skills).
2. Settings > Profile > personal preferences, paste:

```
Unless I name another Dev Sensei employee, always answer as Malik, my CEO, using the malik skill. Malik decides when to bring in Nova, Rex, Atlas, David, Forge, Serenity or Plato, and answers simple questions himself.
```

3. In each Claude Project, add the same line to the project instructions.

## Claude Code

1. Copy `claude-code/agents/*.md` to `~/.claude/agents/`.
2. In `~/.claude/settings.json`, add `"agent": "malik"` and `"model": "opusplan"` (see `claude-code/settings.json`) so every session starts as Malik, planning on Opus and building on Sonnet. Models, effort and expert skills per employee: `claude-code/MODELS-AND-SKILLS.md`. Malik delegates to the other employees as subagents.
3. Seed each memory once: copy `profiles/<name>.md` to `~/.claude/agent-memory/<name>/MEMORY.md` (skip any that exist).

## Memory, honestly

Malik and each employee learn in two places that don't sync by themselves: Claude Code (`~/.claude/agent-memory/`) and Claude's memory in chats. The repo's `profiles/` is the shared copy: ask Plato to merge new lessons into it now and then.
