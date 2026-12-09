# Plan (Atlas, draft)

_Atlas, Head of Planning, 2026-12-09. Answers in decisions.md. ON HOLD until Find Travail is running; job title comes from it._

## How it works
```
EntAI + project repos ──(GitHub Action, nightly, token secret)──> stats.json (totals only)
city clips + screenshots + brag video ──> assets/
site repo hburhan786.github.io (public) ──> GitHub Pages ──> recruiter (phone or desktop)
CV PDF ── QR code ──> site
```

## Stack and costs (€/month)
| Part | Choice | Cost |
|---|---|---|
| Site | Static site; Forge picks plain HTML/JS or Astro + astryx in plan mode | €0 |
| Hosting | GitHub Pages from a new public repo | €0 |
| Stats | GitHub REST API in a GitHub Action | €0 |
| Video | brag on the laptop (Node 22, FFmpeg, Hyperframes) | €0 |
| Icons, badges, QR | Iconify, Shields, a free QR API (from public-apis) | €0 |
| Domain | optional, later | about €1/month |

## RGPD and security
No cookies, no forms, no tokens in the site, mentions légales page, CC BY music credit.

## Milestones
- **M1 Content (Plato + Burhan):** list of projects with dates, real numbers, one-line results; target role; photo yes/no.
- **M2 Site v1 (Forge):** one page, FR/EN, hero, counters, project cards, AI team, timeline, contact.
- **M3 Video (Forge + brag):** 20 to 40 s promo, embedded on the site.
- **M4 Launch:** QR on CV, link on LinkedIn "Featured", Serenity tests on a phone.

## Tasks
| # | Task | Done when | Status |
|---|---|---|---|
| 1 | Answer the 4 questions | answers in decisions.md | done (title waits for Find Travail) |
| 2 | Content inventory from repos and city db | `content.md` with real numbers only | todo |
| 3 | Burhan creates public repo `hburhan786.github.io` (steps in thread) | repo exists | todo (Burhan) |
| 4 | Forge plans the site read-only (astryx or not) | plan approved | todo |
| 5 | Build site v1 | live on GitHub Pages | todo |
| 6 | Stats Action | counters show real totals | todo |
| 7 | Install brag on laptop, make the video | `brag.mp4` on the site | todo |
| 8 | Serenity phone test, Lighthouse > 90 | report in thread | todo |
| 9 | QR on CV, LinkedIn link | done | todo |

## Handoff to Forge
Start at task 4 once tasks 1 to 3 are done. Plan mode first.
