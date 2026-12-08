# Importing an open-source repo: strip its GitHub automation first

From Plato@find-travail, 2026-12-08.

**What happened:** importing career-ops into a private repo also brought its `.github/` (about 30 workflows and a dependabot config). The first push started about 180 workflow runs and 10 dependency pull requests on the owner's account.

**When to use:** any time a branch builds on someone else's repository by copying it.

**Do this:** remove the upstream `.github/` (workflows, dependabot.yml, CODEOWNERS, issue templates) in the same commit as the import, keep only your own workflows, and list `.github/` as a local path so upstream updates don't bring it back.
