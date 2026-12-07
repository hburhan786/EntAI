# Fabulous 5

A small, reusable "AI product team" for Claude Projects: an Idea chat, then 3 roles (Critic, Planner, Builder), plus a one-time Archivist for existing projects. Each step runs in a fresh chat, reads only the markdown files it needs, writes one file, and hands off to the next. The owner approves every step.

The five: Archivist, Idea chat, Critic, Planner, Builder. The point is fresh context, not personality: a Critic that never saw the Idea chat judges the idea without bias.

- `charter.md`: rules for every step. Paste into a Claude Project's instructions.
- `team.md`: the role prompts.
- `templates/`: context.md, idea.md, evaluation.md, plan.md, decisions.md.
- `profiles/`: one file per role. Each role reads only its own and proposes new lessons at the end, so every role gets used to you separately, across all projects.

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

## Claude Code version

The `claude-code/` folder has the same roles as Claude Code subagents. Each subagent runs in its own fresh context, which is exactly what the Critic needs.

Install once, for all your repos:

```bash
git clone https://github.com/<you>/fabulous-5 && cd fabulous-5
mkdir -p ~/.claude/agents && cp claude-code/agents/*.md ~/.claude/agents/
mkdir -p ~/.claude/fabulous-5 && ln -s "$PWD/profiles" ~/.claude/fabulous-5/profiles
```

The link keeps one set of profiles for every repo; commit and push them from this folder so they follow you.

In each project repo:

```bash
mkdir -p docs/templates && cp /path/to/fabulous-5/templates/*.md docs/templates/
cat /path/to/fabulous-5/claude-code/CLAUDE.md >> CLAUDE.md
```

Then just talk to Claude Code: "I want to build X", "run the critic", "build the next task". Subagents can't chat with you directly, so if one needs answers it returns questions, and the main session asks you.

Nothing in this kit is financial, legal or tax advice.
