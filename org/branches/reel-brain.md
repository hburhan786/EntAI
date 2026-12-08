# Reel Brain (tool built by HQ)

Full history, timeline and decisions: `hburhan786/reel-to-claude` -> `docs/context.md` and `docs/decisions.md`.

## How it's run (owner's decision, 2026-12-08)
Malik and the HQ team manage and run Reel Brain. There is no dedicated staff yet.
- Malik (CEO): watches the bot, the tracker and costs, and decides what needs fixing or improving.
- Forge builds fixes and upgrades. Serenity tests each change end to end on a real reel.
- Nova explores the ideas from reels. Rex checks their cost, legal and hype risks. Atlas plans the ones the owner picks.
- Plato keeps the history (repo docs/context.md and decisions.md) and the lessons.
- The team builds and maintains the bot. It never does the reel analysis itself, which is the bot's job.

Hiring: the owner said Malik should propose the roles himself when he feels the need. Signals Malik watches for:
- more than about 30 reels a week, or the owner asks for daily or weekly reel digests: a curator or analyst role
- Instagram starts blocking downloads, or the bot breaks more than once a month: a dedicated maintainer
- the owner decides to sell Reel Brain to other people: product, support and compliance (RGPD, Instagram terms) roles
Malik brings each proposal to the owner with the role, the reason and the cost. Nothing is hired without the owner's yes.

## 2026-12-08
Status: live on Railway (Telegram bot "reel brain"), Claude Opus 5.5.
Done: 2026-12-07 first version, two fixes (missing sound, speech-to-text crash), frames raised to one per 2.5 s up to 20, /brief hand-off. 2026-12-08 reel records saved to the reel-data branch, Reel Brain Lab 3D tracker artifact (linked from Dev Sensei City), sync every 3 hours, Reel ID on every brief.
Next: owner adds GITHUB_TOKEN on Railway so records start flowing; Malik marks pasted reels "in development" on the tracker.
Needs from HQ: Nova reviews ideas from briefs; Malik updates the tracker when a reel becomes a project.
Lessons for the library: see knowledge/reel-brain.md
