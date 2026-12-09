# Trading archive

> This repo is PUBLIC: account values, deposits, holdings and per-stock calls are kept out of it.
> The full handover (with figures) is in the Job Search project's private files: archive/trading-2026-12-09-FULL-private.md.

### 2026-12-09 — Handover (public-safe version)
**What it is, goal, status**
- Personal research assistant for the owner's own investing account. Scheduled AI briefs turn market data, news and
  research into a short, ordered list of "missions". The owner places every order himself; the app NEVER trades
  (the broker bans algorithmic trading). Every prediction is checked against what really happened.
- Status: **paused since 2026-10-31**, confirmed paused on 2026-12-09. All 7 scheduled tasks are off. App frozen
  (last mission update 2026-10-28).

**Key decisions (methods, no amounts)**
- 2026-10-23: taxes out of decisions (tax note at the end); every prediction verified; "watch" ideas become broker
  price alerts; risk rules (review thresholds on drawdowns, no panic-selling the index core, no rebalance button,
  day trades held ≥30 min to respect the broker's scalping rule).
- 2026-10-23: small day-trading test 26 Oct–6 Nov, scored by a 0–10 "opportunity meter".
- 2026-10-26: long/medium/short horizons and themed buckets (AI & tech, dividends, healthcare, Europe/EM); buy on
  dips via alerts only when the outlook is positive; a cash cushion split across currencies; monthly AutoInvest.
- 2026-10-26: moved from the old dashboard to a new app. 2026-10-31: everything paused until the owner restarts it.

**What was built**
- Private Claude artifact app "Mission Control" with its own database: Home (branch-tree navigation, cash chart),
  Missions, Day trading (live plan, calendar, coach chat), Trade log (impact preview, mission history), Orbit
  (holdings as planets), Cash, Today (news + research), Calendar, Track record, Chat (Claude with
  confirm-before-acting tools), Rules, How it works. Old dashboard kept as a frozen copy.
- 7 scheduled tasks (all off): pre-market brief, hourly update, news/events pulse, price refresh, nightly prediction
  check, Sunday weekly review, monthly plan.
- Worked 23–30 Oct: briefs, missions, alerts, news, dossiers; trade log and mission history save; offline tests on
  desktop and phone clean.
- Not proven: in-app Chat, coach and price-refresh never tested live; scorecard stopped updating after 27 Oct;
  broker API unreachable, so data comes only from exports the owner sends.

**Numbers safe to quote (real)**
- Track record as of 2026-10-27: 19 of 26 finished calls right (73%); news calls 18/20, recommendations 1/5,
  day trades 0/1. Sample is small: quote it as "a prediction-checking loop", not as performance.
- Simulated/estimated: rebuilt cash history, per-holding FX split, every expected/best/worst % on missions,
  day-trade "outcomes" scored from the day's high/low.

**For the CV / portfolio (Find Travail)**
- Describe it as: "AI research-brief app with scheduled agents and a prediction-verification loop; owner decides,
  app never trades". Never "trading bot", never account values or returns.

**Open**
1. Restart, slim down or retire? (paused for now)
2. Broker-entity conflict between statements and memory: owner to confirm (detail in the private file).
3. Delete the empty copy artifact? (owner's call)
- Next: portfolio page + CV/lettre wording (EN + FR) without money figures; later a fresh export, then restart decision.
- Not financial advice.
