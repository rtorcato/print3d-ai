# print3d-ai

Agent skills for 3D printing: parametric modelling, mesh checks, slicing, print troubleshooting, and Bambu Lab printer control. Sibling of [design-ai](https://github.com/rtorcato/design-ai) and [video-ai](https://github.com/rtorcato/video-ai).

## Where things live

- `skills/<name>/`: one folder per skill, each with its own `SKILL.md`. Keep it flat (no category subfolders) so `npx skills add` finds every skill
- `apps/docs/`: the Docusaurus docs site; one page per skill under `apps/docs/docs/skills/`
- A vendored skill keeps its upstream `LICENSE` and a `PROVENANCE.txt` (source URL, path, commit, date). Copy the skill folder only, never upstream install hooks, and update `PROVENANCE.txt` when re-syncing
- Only vendor a skill whose licence allows redistribution; this repo is public

## Hardware safety rules

These skills can heat a nozzle to 350 °C and move a gantry. They are not optional.

- Never start, heat, move, pause or cancel a print without an explicit yes from the user in the same turn. An earlier yes does not carry over to a new job or a new action
- The printer access code comes from the Keychain or an environment variable, never from a file in the repo. Never print, log or commit it
- No generated model or slicer output is committed (`*.stl`, `*.gcode`, `*.gcode.3mf`, `output/`)

## Rules

- Branch from `main`, one issue per branch and PR. Squash merges only; the PR title is the commit subject
- Run `pnpm check` (Biome) before opening a PR
