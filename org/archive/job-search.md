# Job Search (Find Travail) — archive

Full detail lives in the find-travail repo: docs/context.md, france/*.md (tiers, scanning-v2, app-spec, courses, projects).

### 2026-12-08 — Build starts
- Find Travail = career-ops + France module, private repo hburhan786/find-travail; €0 hard rule; daily 7:30 Paris in the cloud.
- France Travail Offres d'emploi v2 left self-service: access request drafted; Adzuna dropped (paid).
- First scan: 9,124 offers → 664 new in 12 s (269 companies on WTTJ). job_pipeline.py removed (13.5 min, legacy).
- Gambit (manager) + 9 staff hired.

### 2026-12-09 — Owner specifies the whole app (4 sections)
- Tiers (equal weight, ~3 per tier in the daily 15): T1 work with AI agents, T2 ML finance, T3 consultant/PO/PM,
  T4 everything else (supply chain, sales, PM...), T5 systems engineering. Paris only for the first week.
- Scanning v2: merged Have/Want dial ranges, keyword map, work match, day-at-work, reach, work style (international,
  TT 2-3 days, travel 10-30%, small team, autonomy), Nova curiosity; contacts for every offer; course flags (Jan/Mar, Sept).
- Generation: CV (3-keyword line, XYZ bullets, Claude projects, skills at end), story lettre, emails/LinkedIn messages;
  chat with Malik on every offer and every document.
- Tracking: daily job-Gmail watch (Courier hired), 30-day removal with a permanent trace, follow-ups at 3 days + ~1 week,
  interview prep. Applications use a new dedicated job Gmail.
- Test on 6 tier-1 offers: Sqwad 80, Beamy 77, Ailancy 76, Reej 71, BCG X 63, Yield 62. WTTJ blocks fast page reads →
  slow reads approved.
- Owner rule: Malik keeps one memory across all projects → this archive.
