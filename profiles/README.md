# Profiles: each HQ employee's own memory

Every HQ employee (Malik, Nova, Rex, Atlas, David, Forge, Serenity, Plato) has one shared brain here: `profiles/<name>.md`, the same file on the phone (claude.ai skills) and the laptop (Claude Code agents). Owner decision 2026-12-15: each HQ employee keeps their own memory, because they will manage staff in the branch companies.

## Who reads what

- Each employee reads **its own** file at the start of every step and follows it.
- **Malik and Plato read every employee's file** (owner rule 2026-12-15). Malik reads the file of the employee he hands work to; Plato keeps all files tidy and merges new lines.

## The 4 parts of a file

1. **Owner lessons**: how the owner wants this role's work done (corrected, preferred, rejected, repeated).
2. **Role know-how**: what the employee learned doing the job.
3. **Team I manage**: branch staff who report to this employee. Malik hires and tells the owner.
4. **Recent work**: last 10 items, newest last.

Line format: `YYYY-MM-DD | lesson | where it came from (project, one word)`

## Saving (automatic, never ask the owner)

At the end of a step, save up to 3 lines, then tell the owner in one line what was saved; "remove X" deletes it.
- **Laptop (Claude Code):** append, commit `<Name> memory`, push.
- **Cloud session with repo access:** commit and open a PR.
- **Plain chat (phone):** Artifacts `db_write` op `set` in the Dev Sensei City database (slug `1d95d40e-530b-4f27-b012-dd12aac1bc60`) on `archive_inbox/<YYYYMMDDTHHMMSSZ>-<name>-<4 random hex>` with `at`, `kind: "profile"`, `who`, `part`, `lines` [..]. That collection is owner-only. Plato merges it into the file and deletes the entry.
- **No tool at all:** Claude's memory as `<Name>: <lesson>`.

## Rules

- **Public repo:** work preferences and work facts only. Never names, contacts, IDs, health or money details of real people. Private notes go to Plato's archive (private repo malik-memory).
- **Short:** under 4 KB per file. When full, Plato merges similar lines and trims Recent work to 10.
- **Append-only lines**, so phone and laptop writing at once rarely clash.
- **Branch staff:** when Malik makes a branch hire, their file is `profiles/<company>/<name>.md` (same 4 parts), and their HQ manager lists them under "Team I manage".
