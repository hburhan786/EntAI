# Live status: robots light up when they work

Claude Code hooks on the laptop write `~/.dev-sensei/status.json` (employee, working/idle, time, project folder name; never prompts or code).
The Dev Sensei City map, installed as a desktop app from the Claude desktop app, reads that file every 2 seconds and publishes it to the
map's database (`map/status`), so the phone and browser views light up too.

Install (Windows):
1. Copy `status-hook.ps1` to `%USERPROFILE%\.dev-sensei\status-hook.ps1`.
2. Merge `hooks-settings.json` into `%USERPROFILE%\.claude\settings.json` (keep `"agent": "malik"` and any existing hooks). The path in the file is for the user ADMIN; change it for another Windows user.
3. Start a new Claude Code session, send a message, and check that the status file changes.
4. Open the map in the Claude desktop app, choose Install as app, open it, and press "Connect live status".

The main session counts as Malik (the `agent` setting). Subagents count by their name (nova, rex, atlas, forge, serenity, plato).
A "working" state older than 45 minutes is shown as idle, in case a session crashed.
