# OGP Automation archive
### 2026-12-09 — Handover
- **What it is:** Anti-Gaspi Poulet, a demo that cuts chicken waste for Original Grill Poulet (OGP), a chicken chain with about a dozen branches in Île-de-France. It's the first pitch in a plan to sell IT and automation services to local businesses.
- **Goal:** show a branch manager how much chicken they waste in euros, and that ordering from a same-weekday forecast would waste less.
- **Status:** the demo was built on 2026-09-19 and nothing has changed since. It hasn't been shown to OGP and no real sales data has been collected. A later task on an AI agent (last active 2026-10-05) couldn't be read.

**Key decisions**
- Before 2026-09-19 | Pitch the branch manager first and the owners only after the manager sees value | the owners are hard to reach (societe.com shows a law firm has run the group since March 2026)
- Before 2026-09-19 | No customer website for OGP; a Google Business Profile matters more | low value for this kind of business
- Before 2026-09-19 | Look for local multi-branch businesses instead of Malt or Upwork | a first pilot, even unpaid, becomes portfolio proof
- 2026-09-19 | Forecast = average of the same weekday over recent weeks, plus a manual override, plus a ~10% safety margin | demand changes a lot by day of week
- 2026-09-19 | No chicken carries over: waste = received − sold, every day | business rule confirmed by the owner
- 2026-09-19 | Cover all 12 branches, each with its own page, plus a network-wide overview | OGP is a chain
- 2026-09-19 | Grouped delivery: one WhatsApp message per zone lists every nearby branch (✅ ordered / ⏳ waiting) and is updated as each branch orders | one driver delivers several branches
- 2026-09-19 | Use the green version of the logo for now | it's unclear why some branches use orange and others green

**What was built**
- Artifact "Anti-Gaspi Poulet — Réseau OGP": https://claude.ai/artifact/11kgD2E4B9enpSQijkdPJh (one HTML page with Chart.js; data is saved in the browser only)
- Each branch page has 4 tabs: sales log, forecast and order, supplier message, dashboard. There's also a global view with a network chart, a branch filter, and real vs model waste cost.
- **Works:** forecast and margin, the 10-week demo-data button, grouped zone messages, the opens-in-WhatsApp link with a copy-message backup, the real logo and colours, and bigger charts for phones.
- **Doesn't work / limits:** the link is private to the owner, so others can't open it yet. Data doesn't sync between devices (demo from one browser). WhatsApp doesn't send by itself (the WhatsApp Business API isn't connected). Branch names guessed from map coordinates are marked "à confirmer". There's no own domain and no installable app. The WhatsApp button didn't open the app from the Claude app's built-in browser; the suggested fix is to open the link in Safari or Chrome, but that wasn't confirmed.

**Numbers**
- Real: 12 branches found on Google Maps; chicken delivered nightly around 11 pm; closing from 11 pm to midnight.
- **SIMULATED:** all sales, delivery, waste and € figures in the demo (10 weeks per branch, sold 60–80, received 80–150). None of it comes from OGP.

**Open questions**
1. Does OGP track daily sales (a till export or by hand)?
2. Why are some logos orange and others green?
3. What are the real branch addresses and delivery zones?
4. What does one chicken cost OGP? This is needed for real € figures.
5. What came out of the AI agent task (2026-10-05)?

**Next step:** share the demo link and replace the test WhatsApp number. Then ask the Pontault-Combault manager for 2 weeks of real sold and received numbers and run the comparison of what the model would have ordered.

**Not read for this handover**
1. The Cowork task "Waste reduction AI agent development" (2026-10-05): only its title could be seen.
2. The logo image in the old chat: known only from the chat text and the artifact.
3. The chat from before 2026-09-19 where the idea started: only the recap file and the imported memory were available.
4. The archive repo (hburhan786/EntAI), including `org/archive/INDEX.md` and `profiles/malik.md`: not connected, so this entry was not checked for conflicts with what's already there.
5. There were no project instructions, and the project's files only held the upgrade note.
