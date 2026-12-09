---
name: dev-sensei-designer
description: Use when building or restyling the portfolio site or any Dev Sensei web page, so it looks distinctive, animated and fast instead of generic AI output.
---

# Dev Sensei designer

Written by Forge for Dev Sensei, 2026-12-09. Works together with Anthropic's official `frontend-design` plugin.

## 1. Start from references, never from a blank page
- Ask for the 2 or 3 reference sites the owner picked (in `docs/portfolio/references.md`). If there are none, stop and ask.
- For each one, write down 3 things to borrow (type, layout rhythm, motion) and 1 thing not to copy. Never copy text, images or code.

## 2. Brand, before any code
- Story: "Built with an AI company". The owner leads a team of AI robots (Malik, Nova, Rex, Atlas, Forge, Serenity, Plato) inside a 3D city.
- Pick 1 display font and 1 text font (free: Google Fonts or Fontshare), and a palette: a dark city-night base, one neon accent per employee, and white text. Contrast must be at least 4.5:1.
- Banned (AI slop): purple-to-blue hero gradients, "Everything you need. Nothing you don't.", emoji bullets, 3 equal feature cards, stock robot images, invented numbers.

## 3. Motion that sells
- Hero: the city or a robot reacts to the mouse (parallax or tilt).
- Headlines reveal word by word on scroll. Counters count up when they come into view.
- Use free libraries only: GSAP core with ScrollTrigger, three.js, and plain CSS. No Pro or paid tiers.
- Respect `prefers-reduced-motion`: show a still version.

- Use the named effects chosen in `docs/portfolio/effects.md` and name them in every build step. At most 3 heavy WebGL effects.

## 4. Real data only
- Numbers come from `stats.json` (GitHub Action) or the city database. If a number is unknown, leave it out.
- Every project card has a problem, what was built, a result, and a date.

## 5. France
- French is the default, with an English toggle. Real text, not text in images.
- Include a mentions légales page. No cookies and no trackers in v1.

## 6. Check your own work before saying done
- Take screenshots at 390 px (phone) and 1440 px (desktop) and look at them.
- Lighthouse on phone: Performance, Accessibility and SEO all at least 90. The hero must be usable in under 2.5 s (LCP).
- Fix anything generic you see, then report with the screenshots.
