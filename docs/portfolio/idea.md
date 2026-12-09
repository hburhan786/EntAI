# Idea (Nova)

_Nova, Head of Innovation, 2026-12-09._

## The idea in one sentence
"Built with an AI company": a cinematic portfolio where a recruiter flies through Dev Sensei City and sees, in 60 seconds, what Burhan shipped, how fast, and how he runs AI agents like a team.

## Where it came from
Burhan's own idea (2026-12-09): a website, a promo video, or both together, visual and sales-style, with real numbers.

## Problem it solves, and for whom
French recruiters see hundreds of CVs that all say "AI". Burhan can *prove* it: live products, a working AI team, dated commits. The site turns that proof into a 1-minute story.

## What the first version does
1. **Hero:** a short looping clip of the 3D city (or the live city itself on desktop) with one line: what he does and for whom. Buttons: "Voir mes projets", "Me contacter", "CV (PDF)".
2. **Live counters** pulled from the free GitHub API at build time: projects, commits, days since first project, products live. Animated count-up.
3. **Project cards** (Reel Brain, Find Travail, Dev Sensei City, AI Learning Academy, the AI team): each is a mini case study. Problem, what he built, result in numbers, a 5-second clip, the stack.
4. **"Meet my AI team":** the 7 robots (Malik, Nova, Rex, Atlas, Forge, Serenity, Plato) with one line each. This is the unique hook.
5. **Timeline:** "from first reel to an AI company in N days", dated from git history.
6. **Promo video** (brag, 20 to 40 s, with music) at the top and on LinkedIn.
7. **FR first, EN toggle.**
8. **QR code** on the CV that points to the site (free QR API from public-apis).

Wild extras for later: "Ask Malik about me" chat (needs an API key, so not v1); floorplan maps of each repo as "how it's built" visuals.

## Claude Code?
Yes. The site is code (HTML/JS or Astro), the stats script and the GitHub Action are code, and brag runs inside Claude Code on the laptop. Forge builds it there.

## Out of scope for now
Paid domain, paid hosting, AI chat on the site, a blog, client-sales pages.

## Handoff to Rex
- Decided: website + video, visual and sales-style, brag for video, astryx for design.
- Still open: target job title, real name and photo, timing, hosting.
- Rex should look hard at: is there enough to show yet, private repos, recruiter reality, RGPD, brag limits.
