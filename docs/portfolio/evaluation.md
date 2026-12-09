# Evaluation (Rex)

_Rex, Head of Reality, 2026-12-09. Honest, not encouraging._

## Verdict
**Go, but small and soon, not big and later.** Worth doing because it supports the job search. The risk is spending weeks polishing a 3D site while the job search itself waits.

## Reality checks
1. **Thin content today.** Projects are 2 days old. 1 product live, 1 app in setup. A "sales" site with few results looks inflated to a recruiter. Fix: build the shell now, add a project each time one ships; frame it honestly as "building in public, started December 2026".
2. **Recruiters skim.** About 30 seconds on a page, often on a phone. Heavy 3D can load slowly and hide the message. Fix: the first screen states the role he wants, in French, plus a CV button. 3D is a bonus, with a light fallback on phones.
3. **Target job is unknown to the team.** A portfolio has to sell *for* something (e.g. "Développeur IA / automatisation", "chef de projet IA"). Without it the site sells nothing specific. Must ask.
4. **Private repos.** EntAI, find-travail and reel-to-claude are private. Recruiters can't click into code. Options: make cleaned copies public later, or show screenshots, clips and floorplan maps instead. Never publish tokens, `.env`, CVs or personal data.
5. **Hosting at €0.** GitHub Pages is free only from a **public** repo on a free account. So the site needs its own public repo (e.g. `hburhan786.github.io`, URL `https://hburhan786.github.io`). Cloudflare Pages is a free alternative from a private repo. Custom domain is optional, about €10 to €15 a year.
6. **Live numbers.** Private-repo stats need a GitHub token. Never put a token in front-end code. Fetch at build time in a GitHub Action with a secret, and publish only the totals.
7. **brag.** Free and open source. Needs Node 22+, FFmpeg and Hyperframes (`npx hyperframes`) on the laptop. It makes about a 20 s launch video for *one* project. A whole-portfolio video likely means a few brag clips joined, or one brag run on the site repo itself. Bundled music is CC BY 4.0, so we must credit it. Voiceover is optional and local (Kokoro). No cost found. vidIQ video tools cost credits: skip.
8. **astryx** (Meta's open-source design system) is built for React apps. Fine if Forge uses React or Astro; overkill for one plain HTML page. Forge decides in plan mode.
9. **public-apis** is a list, not a tool. Useful free, no-key picks: GitHub REST API (stats), Shields (badges), Iconify (icons), a QR code API (CV QR), GitHub contribution chart. Avoid key-based APIs on a static site. **No connection needed from Burhan for these.**

## RGPD and France
- No analytics cookies in v1, so no cookie banner. If he wants visit stats later: a cookie-free tool (e.g. GoatCounter, free for personal use).
- Mentions légales page: host name and address (GitHub). As a private person he can keep his home address off it; if he becomes auto-entrepreneur, the full mentions are mandatory.
- Contact: a `mailto` link or LinkedIn, not a form that stores data.
- His photo and full name are his choice; nothing about third parties.
- French first; English toggle for international roles.

## Claude Code
**Yes.** Code, a GitHub Action, and brag all run best in Claude Code on the laptop. The Claude chat on the phone is for content and review.

## Questions for Burhan
See the thread. Summary: target role, name/photo, hosting, timing.

## Handoff to Atlas
- Verdict: go, v1 in about a week, one page, FR first.
- Claude Code: yes.
- Atlas must consider: the target role, private repos, phone performance, brag install on Windows, CC BY credit.
