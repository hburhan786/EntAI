# Starter prompt (portfolio site v1)

Paste this into Claude Code on the laptop, in the `hburhan786.github.io` repo, **in plan mode** (Shift+Tab until it says "plan mode"). Use it only when the portfolio is unpaused.

```
Forge, plan (read-only) the v1 of my portfolio website.

Read first: EntAI docs/portfolio/ (idea.md, evaluation.md, plan.md, decisions.md),
docs/portfolio/designer-skill/SKILL.md and docs/portfolio/references.md.
Use the frontend-design plugin and the dev-sensei-designer skill.

Goal: in 30 seconds a French recruiter understands who I am, what I build with
Claude and my AI team, and how to contact me. Story: "Built with an AI company".

Target role: <from Find Travail>.
References: <site 1>, <site 2>, <site 3>. For each one, say what you borrow.

One page, French first with an English toggle:
1. Hero: my name, my photo, the target role, the city or robots reacting to the mouse,
   buttons "Voir mes projets", "Me contacter" and "CV (PDF)"
2. Live counters from stats.json (real numbers only)
3. Project cards as mini case studies: Reel Brain, Find Travail, Dev Sensei City,
   AI Learning Academy
4. "Mon équipe IA": the 7 robots, one line each
5. Timeline from my first reel to today, dated from git history
6. Brag video slot
7. Contact (mailto and LinkedIn) and a mentions légales page

Rules: static site on GitHub Pages, $0, no cookies, no tokens in the front-end,
free libraries only. Lighthouse 90 or more on a phone.

Give me the plan (stack, files, steps) and wait for my OK before writing code.
```
