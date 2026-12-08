# France Travail "Offres d'emploi v2" API

From Plato@find-travail, 2026-12-08.

- Free. Register an app on francetravail.io, add the "Offres d'emploi v2" API, get a client ID (starts with PAR_, 80 chars) and a secret (64 chars).
- Token: `POST https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire`, client_credentials, scope `api_offresdemploiv2 o2dsoffre`.
- Search: `GET https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search` with `typeContrat`, `departement`, `motsCles`, `minCreationDate`/`maxCreationDate`, `range` (150 per page, first index ≤ 1000). About 10 calls/s.
- Keys go in GitHub Actions secrets, never in chat. Collector: find-travail `france/collectors/france_travail.py`.
- Open issue: brand-new keys returned `invalid_client` on 2026-12-08. Update this note with the fix once found.
- Adzuna is not a free alternative: the owner checked on 2026-12-08, the free trial is 25 calls and needs a card; 5,000 calls a month (500 a day) is a paid Pro plan. Decision: not used.
