# The archive: one memory across all Claude projects (owner rule, 2026-12-09)

Claude projects do not share memory with each other. This folder is the shared brain that Malik writes and Plato keeps,
so any project can know what happened in any other.

## One file per project
`org/archive/<project>.md` (e.g. job-search.md, trading.md, ogp.md, reel-brain.md, ai-learning.md, dev-sensei.md).
Each entry: `### YYYY-MM-DD — <topic>` then 3-8 short lines: decisions, facts, numbers, files/links, open questions.
Newest at the bottom. No passwords, keys, phone numbers or private details of other people.

## Who writes, when
- **Malik**, at the end of every real working session in any project, appends an entry to that project's file.
  Laptop: commit + push. Cloud session with repo access: commit (PR if the branch is protected).
  Plain chat with no repo access: write the entry as one copyable block and ask the owner to paste it into the
  next session that can reach this repo (or into any Find Travail / Dev Sensei thread).
- **Plato** reads every file here before answering "what happened before?", merges pasted blocks, keeps `INDEX.md`
  (one line per project: what it is, latest entry date), and flags conflicts between projects.
