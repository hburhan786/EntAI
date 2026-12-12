# Site plan v1 (Atlas + Forge), 2026-12-12

Site: **https://hburhan786.github.io** (public repo, GitHub Pages, €0). For recruiters, from the CV. FR by default, EN toggle.

## Two views
1. **Store view (`/`)**: Apple-store style. A hero, then one "product" block per project, each at a stable link (`/#find-travail` etc.). Someone with no context understands each project in 10 seconds. Inspired by labs.griflan.com and 100yearsmonet.com.
2. **Guided tour (`/tour/`)**: one continuous scroll-driven animation through every project: where it started, what was built, what's next, the end goal. Inspired by continuance.ai and 100yearsmonet.com. No sound. Each chapter also has a stable link (`/tour/#find-travail`).

## Hero
"Burhanuddin HOZEFA". Official photo as a **particle portrait** that morphs into the event photo and back. Line: AI agents and automation, jeune diplômé. Buttons: Voir les projets · Visite guidée · CV · LinkedIn · Email.

## Products (order = recruiter targets: AI agents and FDE first)
| # | Product | Anchor | Proof (only owner-approved figures) |
|---|---|---|---|
| 1 | Find Travail: multi-agent job search | `#find-travail` | 11 agents; night shift (GitHub Actions + Claude) 3 updates a day; first full run 1,045 collected, 583 in scope, 23 listed. Screens with demo data only |
| 2 | Anti-Gaspi Poulet (OGP): waste-forecast agent | `#anti-gaspi` | "-73% waste cost at a pilot branch (backtest)"; prototype accepted by the client; 12-branch chain |
| 3 | Dev Sensei: an AI company of agents + 3D city | `#dev-sensei` | 7 HQ agents, branch companies, shared memory, live 3D city |
| 4 | Teams digest automation | `#teams-digest` | 5 h to 2 h a week reading (-60%). Person never named |
| 5 | Mission Control: AI research agents (trading) | `#mission-control` | 7 scheduled agents, prediction-check loop. No returns or account values |
| 6 | Reel Brain: Instagram reel analyst | `#reel-brain` | live Telegram bot; reels to build briefs |
| 7 | Local business lead finder | `#lead-finder` | 730 leads, 116 high confidence; outreach not started |
| 8 | AI Learning Academy | `#academy` | 36 missions, belts |

Each product block: tagline · the problem · what it does · how it's built (stack chips) · **gains** (money / time / non-financial) · status and next step · **"Build it yourself"** (steps + tools; links only to public repos such as EntAI) · why you'll like it.

## Design and motion
- Rules from our designer skill + Taste Skill + Emil Kowalski's skills (ease-out entries, short durations, choreography, no layout shift) + Apple design notes.
- Effects: particle portrait and photo morph (hero), exploded Dev Sensei tower, spiral or accordion project gallery, before/after slider, count-up numbers, scroll text reveals. Max 3 WebGL scenes, loaded when visible.
- Stack: static HTML/CSS/JS, GSAP + ScrollTrigger, Lenis smooth scroll, three.js; all **self-hosted** (fonts too: no Google CDN, RGPD).
- Phone first, `prefers-reduced-motion` still versions, Lighthouse 90+ target.

## France and RGPD
No cookies, no trackers, no forms. Mentions légales page (host: GitHub). Contact = mailto + LinkedIn only.

## Steps
1. Store view v1 (hero, 8 products, FR/EN) → Playwright check → owner review.
2. Find Travail screenshots with demo data.
3. Guided tour.
4. Send the URL + anchors to Find Travail Malik.
5. Later: brag promo video for the hero and LinkedIn.
