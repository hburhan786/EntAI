# Branch companies

A project that grows becomes a branch company of Dev Sensei. Malik stays CEO of every branch.

## Opening a branch

1. Malik proposes it to the owner; the owner approves.
2. Plato adds the company to `org/registry.json`.
3. Malik proposes a company manager (name, persona). The manager proposes the employees it needs; Malik brings each hire to the owner.
4. The branch gets its own repo or Claude project with a `COMPANY.md` (its registry entry plus a link to this HQ repo), and installs its employees as skills and subagents.

## Keeping HQ informed

The branch manager keeps `org/branches/<company-id>.md` up to date (at least weekly when active):

```
## YYYY-MM-DD
Status: ...
Done: ...
Next: ...
Needs from HQ: ...
Lessons for the library: ...
```

Employees can't talk live across companies: they share through this file, the registry and `org/knowledge/`.
