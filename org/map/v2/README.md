# Dev Sensei City (map v2)

Realistic 3D city of the company: glass HQ with floors of robot employees, branch companies, idea lots, day/night tied to Paris time.

- Live: https://claude.ai/artifact/4etkaPDivDu6UuhgpJZDRH (private to the owner)
- Data: `../../registry.json` (who works where) + `src/facts.json` (what each company built, metrics, growth notes). Only real data; nothing invented.
- Live robot status: see `tools/live-status/` (Claude Code hooks -> status file -> desktop app -> database `map/status`).
- Live updates without republishing: the page reads the artifact database document `map/live` and merges `companies`, `people`, `knowledgeEntries` and `asOf` over the built-in data. Plato or Malik update it with the artifacts `db_write` tool.
- Build: `npm i three@0.170.0 esbuild@0.24.0`, download the robot model (below) to `robot.glb`, run `python3 build.py`, publish `dist/index.html` + `dist/app.js`.
- Robot model: RobotExpressive by Tomás Laulhé (Quaternius), CC0, from the three.js repo `examples/models/gltf/RobotExpressive/`. three.js is MIT.
