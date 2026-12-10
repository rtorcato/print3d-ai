---
sidebar_position: 3
title: Companion MCP servers
---

# Companion MCP servers

Companions are third-party MCP servers that pair with the [parametric modelling](/docs/skills/parametric-modelling) skill. They are installed from PyPI at a pinned version, never copied into print3d-ai. Each one is pinned in [`companions.json`](https://github.com/rtorcato/print3d-ai/blob/main/companions.json) to an exact release and the upstream commit it was tagged from, so a bump is a deliberate change that gets screened again. CI runs `pnpm check:companions`, which fails unless PyPI has that release, its project links (and publish provenance, where the package has it) name the pinned source repo, and the upstream `v<version>` tag points at the pinned commit. Each also carries an `excludeNewer` date, passed as `uvx --exclude-newer`, so the server's own dependencies resolve to what existed when it was screened instead of whatever is newest on PyPI at install time. It is bumped together with the version.

## Install

You need [Claude Code](https://docs.claude.com/en/docs/claude-code) (`claude`) and [uv](https://docs.astral.sh/uv/getting-started/installation/) (`uvx`). The OpenSCAD server also needs [OpenSCAD](https://openscad.org/downloads.html) itself. The script warns about anything missing.

From a clone of the repo:

```bash
node scripts/install-companions.mjs            # this project only (Claude Code "local" scope)
node scripts/install-companions.mjs --global   # every project ("user" scope)
node scripts/install-companions.mjs --dry-run  # print the commands, change nothing
```

The script runs `claude mcp add` once per server, so you can run the same commands by hand:

```bash
claude mcp add openscad -- uvx --exclude-newer 2026-12-03 openscad-mcp@0.6.1
claude mcp add build123d -- uvx --exclude-newer 2026-12-03 --python 3.12 build123d-mcp@0.3.91
```

Re-running is safe: a server already registered under the same name is left alone. To move to a new pin, run `claude mcp remove <name>` first. Check a server with `claude mcp get <name>`.

## The companions

| Server | Source | Licence | Pinned |
|---|---|---|---|
| `openscad` | [RobertCoop/openscad-mcp](https://github.com/RobertCoop/openscad-mcp) | MIT | 0.6.1 |
| `build123d` | [pzfreo/build123d-mcp](https://github.com/pzfreo/build123d-mcp) | Apache-2.0 | 0.3.91 |

### openscad

Renders, measures and exports OpenSCAD models, and judges printability.

- **Runs:** a Python server over stdio, which starts your local OpenSCAD binary with a timeout and a memory limit.
- **Reads:** the `.scad` files and include paths it is given. With `MCP_ALLOWED_PATHS` unset it checks no paths, so set it to your project folders. It caches renders under `~/.cache/openscad-mcp`.
- **Sends:** nothing. The server makes no network calls.

It also ships an `openscad-design` skill, which comes with its Claude Code plugin (`/plugin install openscad-mcp@openscad-mcp`), not with this script.

### build123d

Builds, inspects and exports build123d models in a live session.

- **Runs:** a Python server over stdio that executes the model code your agent writes. That code runs behind an import allowlist, restricted builtins and a timeout (see its [security notes](https://github.com/pzfreo/build123d-mcp/blob/main/security.md)). Never start it with `--no-sandbox` or `--allow-all-imports`.
- **Reads:** the files it is asked to load or export. Its `install_skill` tool writes a skill into the current project, but only when called.
- **Sends:** nothing. It has no HTTP client, and its optional live viewer uses a local Unix socket.

#### Sandbox trust boundary

The build123d server is the one companion that runs code your agent generates, so it is only as safe as its upstream sandbox. Installing it is your opt-in to that trust. print3d-ai does not add isolation of its own.

What the sandbox does, per the upstream [security notes](https://github.com/pzfreo/build123d-mcp/blob/main/security.md):

- Rejects imports outside a short allowlist (`build123d`, `math`, `numpy`, `typing`, `collections`, `itertools`, `functools`, `copy`), plus calls to `eval`, `exec`, `open` and `getattr`, and explicit dunder attribute access.
- Replaces the builtins with a restricted copy, as a second layer.
- Stops a call after a wall-clock timeout (30 seconds by default).

What it does not do:

- It is not an OS-level sandbox. Everything runs in the server's own Python process, as your user, with your file and network access. The checks are filters, and upstream lists known limits.
- It sets no memory limit, and a timed-out call's thread keeps running. Treat the session as dirty and reset it.
- It is built for local development with one trusted user. Upstream says it is not designed for multi-tenant or production use.

Practical advice: don't ask your agent to model from untrusted files or web pages, since prompt injection is the threat the sandbox targets. If you can't avoid that, run the server in a container with no network and a read-only mount. Upstream recommends this.

When the pin in [`companions.json`](https://github.com/rtorcato/print3d-ai/blob/main/companions.json) moves, re-read the upstream security notes first. A weaker sandbox in a new version is a reason not to bump.

## What is not listed

No printer-control MCP is listed. That waits for the hardware spike, and `pnpm check:skills` refuses one in `companions.json`. One that ships a certificate extracted from Bambu Connect will never be listed.
