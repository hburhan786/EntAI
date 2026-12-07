# Fabulous 5

A small, reusable "AI product team" for Claude Projects: an Idea chat, then 3 roles (Critic, Planner, Builder), plus a one-time Archivist for existing projects. Each step runs in a fresh chat, reads only the markdown files it needs, writes one file, and hands off to the next. The owner approves every step.

The point is fresh context, not personality: a Critic that never saw the Idea chat judges the idea without bias.

- `charter.md`: rules for every step. Paste into a Claude Project's instructions.
- `team.md`: the role prompts.
- `templates/`: context.md, idea.md, evaluation.md, plan.md, decisions.md.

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

Nothing in this kit is financial, legal or tax advice.
