# Changelog

## [Unreleased]

### Added
- `companions.json` and `scripts/install-companions.mjs`: registers the openscad-mcp (0.6.1) and build123d-mcp (0.3.91) servers with Claude Code at pinned versions, each screened for what it runs, reads and sends. `check:skills` validates the file and refuses a printer-control MCP. Docs page: Companion MCP servers
- `pnpm check:companions` (`scripts/check-companion-refs.mjs`, run in CI): checks each companion's pinned release on PyPI, its source repo and publish provenance, and that the upstream `v<version>` tag is the pinned `ref`
- `mesh-checks` skill: watertight, normals, degenerate faces, shells, units and fit against the Bambu Lab H3C build volume (330 x 320 x 325 mm, per-printer in `printers.json`), with opt-in repair into `output/`
- Docs site at [docs.torcato.dev/print3d-ai](https://docs.torcato.dev/print3d-ai/) (Docusaurus in `apps/docs`), with getting-started, intro and one page per planned skill, deployed to Cloudflare by `docs.yml`
- README rewritten around the skills and the docs site
- Brand assets in `brand/`: banner (light, dark, mobile), social card and favicon from brand-kit, with `brand/render.sh` to regenerate them
- repo-tooling and repo-ai dev dependencies, Biome, and CI (`ci.yml`) with a single `ci` gate job

### Changed
- Companions pin transitive dependencies too: each entry in `companions.json` has an `excludeNewer` date passed to `uvx --exclude-newer`, and `check:skills` requires it (issue #35)
- Node 24 everywhere: `.nvmrc`, `engines` (root and `apps/docs`), `ci.yml` and the docs deploy in `docs.yml` (Node 22 reaches end of life in April 2027)
