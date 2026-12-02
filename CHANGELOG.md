# Changelog

## [Unreleased]

### Added
- Docs site at [docs.torcato.dev/print3d-ai](https://docs.torcato.dev/print3d-ai/) (Docusaurus in `apps/docs`), with getting-started, intro and one page per planned skill, deployed to Cloudflare by `docs.yml`
- README rewritten around the skills and the docs site
- Brand assets in `brand/`: banner (light, dark, mobile), social card and favicon from brand-kit, with `brand/render.sh` to regenerate them
- repo-tooling and repo-ai dev dependencies, Biome, and CI (`ci.yml`) with a single `ci` gate job

### Changed
- Node 24 everywhere: `.nvmrc`, `engines` (root and `apps/docs`), `ci.yml` and the docs deploy in `docs.yml` (Node 22 reaches end of life in April 2027)
