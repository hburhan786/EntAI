# Dev Sensei City: live data (database schema)

The 3D company map (artifact slug `1d95d40e-530b-4f27-b012-dd12aac1bc60`, https://claude.ai/artifact/4etkaPDivDu6UuhgpJZDRH) reads a live database, so any chat or project can update it. When the owner decides something about a company or employee (new branch or idea, status change, something built, a real metric, an approved hire), say in one line what you will change, then update it in the same turn:
- **Tool:** the Artifacts connector: `db_get` the document, then `db_write` with op `merge` (pass `ifVersion` when it already exists). If no Artifacts tool is available here, give the owner the change as one copyable JSON block and say the next session with the tool will apply it.
- **`companies/<id>`** (id: lowercase letters, digits, hyphens): `name`, `type` (hq, branch, tool, idea), `status` (idea, setting up, active, live, paused), `tagline`, `does` [text], `built` [{`what`, `when`, `status`}], `metrics` [{`label`, `value`, `note`}], `floors` [text], `repo`, `next`, `link` (https URL that opens from the panel, e.g. another artifact), `linkLabel`. Each `built` item may also have a `link`.
- **`people/<id>`**: `name`, `role`, `level` (ceo, manager, employee, intern), `company`, `persona`, `worksOn`, `call`, `color` (#hex), `proposed` (true until the owner approves), `memory`, `done` [text], `talks_to` [ids].
- **`map/live`**: `asOf` (date), `knowledgeEntries` (number).
- A new company gets a building on a free plot: "setting up" shows a construction site, "active" or "live" a tower; an idea is an empty lot. Proposed hires appear as holograms.
- Only real data, never invented numbers. No private personal details: the map can be shared. Keep separate brands off the map unless the owner says so.
