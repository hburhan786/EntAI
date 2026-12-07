# Fabulous 5

Five AI employees with names, personalities and their own memory: **Nova** (ideas), **Rex** (critic), **Atlas** (planner), **Forge** (builder) and **Remy** (archivist). Each step runs in a fresh chat, reads only the markdown files it needs, writes one file, and hands off to the next. The owner approves every step.

The personalities make them easy to work with; the real value is still fresh context: Rex never saw Nova's brainstorm, so he judges without bias.

- `charter.md`: rules for every step. Paste into a Claude Project's instructions.
- `team.md`: plain copy-paste prompts, for chats where skills aren't available.
- `templates/`: context.md, idea.md, evaluation.md, plan.md, decisions.md.
- `skills/`: one skill per employee (`/nova`, `/rex`, `/atlas`, `/forge`, `/remy`).
- `profiles/`: what each employee has learned about how you work.

## Flow

```
(existing project) Archivist -> context.md
Idea chat   -> idea.md        paste a reel analysis or describe the idea
Critic      -> evaluation.md  fresh chat, honest verdict, kill criteria
Planner     -> plan.md        how it works, costs in €, small tasks
Builder     -> code           one task per chat, self-review
```

## Setup: new project

1. Create a Claude Project.
2. Paste `charter.md` (below the line) into the Project instructions.
3. Start a chat and describe your idea. Claude acts as the Idea chat.
4. Save each file it produces into the Project knowledge (or your repo), then start the next role in a new chat.

## Setup: existing project

1. Do steps 1 and 2 above.
2. In each important old chat, ask for a 10-bullet summary with no personal data.
3. New chat: paste the Archivist prompt from `team.md`, plus the summaries and key files.
4. Save context.md and decisions.md to the Project knowledge, then continue with the Idea chat or the Critic.

## The employees as skills (Claude chat and Claude Code)

`skills/` has one skill per employee: Nova, Rex, Atlas, Forge, Remy. Save them to your Claude account (Customize > Skills). Then in any chat, type `/rex` or just write "Rex, is this worth it?".

## Claude Code version

`claude-code/agents/` has Remy, Rex, Atlas and Forge as subagents with their own memory (`memory: user`), so each one remembers you across all your repos in `~/.claude/agent-memory/<name>/`.

Install once. On Windows (PowerShell), from the cloned repo folder:

```powershell
New-Item -ItemType Directory -Force "$HOME\.claude\agents" | Out-Null
Copy-Item claude-code\agents\*.md "$HOME\.claude\agents\"
foreach ($n in "remy","rex","atlas","forge","nova") {
  $d = "$HOME\.claude\agent-memory\$n"; New-Item -ItemType Directory -Force $d | Out-Null
  if (-not (Test-Path "$d\MEMORY.md")) { Copy-Item "profiles\$n.md" "$d\MEMORY.md" }
}
```

On Mac or Linux:

```bash
mkdir -p ~/.claude/agents && cp claude-code/agents/*.md ~/.claude/agents/
for n in remy rex atlas forge nova; do mkdir -p ~/.claude/agent-memory/$n; [ -f ~/.claude/agent-memory/$n/MEMORY.md ] || cp profiles/$n.md ~/.claude/agent-memory/$n/MEMORY.md; done
```

In each project repo, copy `templates/` to `docs/templates/` and add `claude-code/CLAUDE.md` to the repo's CLAUDE.md.

Subagents can't chat with you directly: if one needs answers it returns questions, and the main session asks you.

Nothing in this kit is financial, legal or tax advice.
