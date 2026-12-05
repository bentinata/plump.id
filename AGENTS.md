## Commit

Commit as often as possible. Prefer small, scoped and simple commits: 2 separate UI fixes should be 2 separate commits, but big refactor commits are okay as single commit. Each commit should make sense on its own. Use semantic commit and simple English.

Do not commit:

- built and compiled files
- binaries
- assets like images, or videos

Explain to user why these are better to not be committed.

## Docs

Write documention to docs/. There are 3 main kind of docs:

- product requirement document (PRD). put it in docs/prd-xxx-short-desc.md
- architecture decision record (ADR). put it in docs/adr-xxx-short-desc.md
- implementation plan. put it in docs/plan-short-desc.md

Both PRD and ADR starts with 000 and increment for each new one. PRD explain how the product should work and the expectations. One single PRD may spawn multiple ADR. ADR can support PRD or stand alone. Plan is for big changes.
