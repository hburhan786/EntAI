# AI Learning (branch company)

The owner's own AI education: how AI and Claude work, better prompting, and how his AI team (skills and subagents) works, so he can run it well and talk about it in French job interviews (AI automation, chef de projet IA, AI Ops).

- **App:** AI Learning Academy artifact, slug `06ce17bc-d5de-4bca-a42d-f67febaa9596`, https://claude.ai/artifact/1qjpqsT1YGqfKExss8LGbX (private to the owner). Linked from the AI Learning building in Dev Sensei City.
- **Source:** AI Dev Sensei project files `learning/academy-artifact/index.html`; first plan in `learning/learning-plan.md`.
- **Courses:** free, at academy.claude.com (Claude Academy, formerly Anthropic Academy on skilljar). Sign in with the Claude account for badges.
- **The owner interacts with the artifact only.** Missions, notes and questions live there.

## How it's run (owner's decision, 2026-12-08)
Malik runs AI Learning with the HQ team; no dedicated staff yet.
- Atlas: the mission plan and schedule (36 missions, 4 phases, about 4 weeks: 1 hour (one mission) on weekdays, 2 hours (two missions) on weekends, owner decision 2026-12-08; target end 2027-01-04).
- Nova: the practice and game side (boss missions on the owner's real projects, belts, XP, streak).
- Malik: the Ask Malik coach inside the artifact, and weekly check of progress.
- Plato: reads the artifact database and keeps this file and the lessons up to date.
- Rex: reality checks when a lesson claim or a hype reel needs it.

Hiring signals Malik watches for:
- the owner asks for quizzes, flashcards or spaced review every day: a tutor intern on a fast, cheap model
- the owner finishes the black belt and wants a new track (for example certifications or a job-specific track): a curriculum planner
- the owner wants to teach or sell the method: product and content roles
Nothing is hired without the owner's yes.

## The plan (Atlas, with Nova)
| Phase | Belt | Missions | Courses and boss missions |
|---|---|---|---|
| 1 Foundations | White | m1 to m13 | AI Fluency: Framework & Foundations (4 h, 5 sittings), AI Capabilities and Limitations (3.5 h, 4), Claude 101 (2.5 h, 3). Boss: rewrite the Reel Brain analysis prompt with the 4 Ds and compare on 2 reels. |
| 2 Your AI team | Green | m14 to m18 | Claude Code 101 (1.5 h, 2), Introduction to Subagents (45 min), Introduction to Agent Skills (1 h). Boss: improve Nova's or Atlas's skill, Forge opens the PR. |
| 3 Long work | Brown | m19 to m24 | Claude Code in Action (1 h), Introduction to Claude Cowork (2.5 h, 3). Boss: run one idea through the whole team in Claude Code and keep the log. Boss: 2-minute interview pitch in French on the team and EU AI Act human oversight (Article 14). |
| 4 Builder | Black | m25 to m36 | AI Fluency for Builders (3 h, 3), Introduction to MCP (1 h), Building with the Claude API (9 h, 7). Boss: upgrade Reel Brain with an API feature (e.g. prompt caching) with a real before/after number. |

Course times are Claude Academy's own estimates (source: pasqualepillitteri.it course guide, checked 2026-12-08); sittings are Atlas's split. XP: 100 a mission, 250 a boss mission. Missed days shift the rest to the next study day; study days are set in the artifact (default every day).

## Artifact database (for Plato and Malik)
Read with the Artifacts connector (`db_list` / `db_get`, slug above):
- `progress/<missionId>`: `done` (bool), `day` (YYYY-MM-DD), `note`, `at`
- `questions/<id>`: `q`, `a` (Ask Malik's answer), `mission`, `at`
- `settings/main`: `studyDays` (0 = Sunday)
Mission ids m1 to m36 follow the table above in order.

## 2026-12-08
Status: active. Plan and artifact live; owner starts mission 1 (AI Fluency, part 1 of 5).
Done: learning plan (2026-12-07); AI Learning Academy artifact with 36 missions, 3D mountain path, weekly plan, belts, Ask Malik; building added to Dev Sensei City.
Next: owner does mission 1. Malik checks progress weekly from the artifact database.
Needs from HQ: Forge for the phase 2 and 4 boss missions.
Lessons for the library: see knowledge/claude-academy.md
