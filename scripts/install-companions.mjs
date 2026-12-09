#!/usr/bin/env node
// Registers every companion MCP server in companions.json with Claude Code
// (`claude mcp add`), each run through `uvx` at its pinned PyPI version, with `--exclude-newer`
// so transitive dependencies are frozen to a date too.
// Ported from design-ai's install-companions.mjs, which installs skills instead.
// Never edits .claude/settings.json. Node built-ins only.
//
//   node scripts/install-companions.mjs [--global] [--dry-run]
//
// Re-running is safe: a server already registered under the same name is left
// alone (remove it with `claude mcp remove <name>` to pick up a new pin).
import { spawnSync } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const LIST = fileURLToPath(new URL('../companions.json', import.meta.url))

// Every value below ends up in an argv, so none may start with `-`.
const NAME = /^[a-z0-9][a-z0-9-]*$/
const SOURCE = /^[\w-][\w.-]*\/[\w-][\w.-]*$/
const PACKAGE = /^[A-Za-z0-9][A-Za-z0-9._-]*$/
const VERSION = /^\d+\.\d+\.\d+$/
const PYTHON = /^3\.\d+$/
const SHA = /^[0-9a-f]{40}$/
const DATE = /^\d{4}-\d{2}-\d{2}$/
const TOOL = /^[a-z0-9][a-z0-9-]*$/
// Printer control waits for the hardware spike (issue #20). Refuse anything that
// looks like it talks to a printer, so one can't be listed by accident.
export const PRINTER_CONTROL =
	/bambu|printer|octoprint|moonraker|klipper|prusa-?link|mainsail|fluidd|mqtt|bblp/i

/** Validates a parsed companions.json and returns its list; throws on the first problem. */
export function validateCompanions(data) {
	const companions = data?.companions
	if (!Array.isArray(companions) || companions.length === 0)
		throw new Error('companions.json has no companions')
	const seen = new Set()
	for (const c of companions) {
		const id = c?.source ?? c?.name ?? '?'
		if (!NAME.test(c?.name ?? '')) throw new Error(`${id}: bad name: ${c?.name}`)
		if (seen.has(c.name)) throw new Error(`${id}: duplicate name: ${c.name}`)
		seen.add(c.name)
		if (!SOURCE.test(c.source ?? '')) throw new Error(`bad source: ${c.source}`)
		if (typeof c.licence !== 'string' || !c.licence.trim())
			throw new Error(`${id}: licence is required`)
		if (!PACKAGE.test(c.package ?? '')) throw new Error(`${id}: bad package: ${c.package}`)
		if (!VERSION.test(c.version ?? ''))
			throw new Error(`${id}: version must be an exact x.y.z release`)
		if (!SHA.test(c.ref ?? '')) throw new Error(`${id}: ref must be a full commit SHA`)
		if (!DATE.test(c.excludeNewer ?? ''))
			throw new Error(`${id}: excludeNewer must be a YYYY-MM-DD date (uvx --exclude-newer)`)
		if (c.excludeNewer < (c.screened ?? ''))
			throw new Error(`${id}: excludeNewer must not be before screened`)
		if (c.python !== undefined && !PYTHON.test(c.python))
			throw new Error(`${id}: bad python: ${c.python}`)
		if (c.needs !== undefined) {
			if (!Array.isArray(c.needs)) throw new Error(`${id}: needs must be a list`)
			for (const t of c.needs)
				if (typeof t !== 'string' || !TOOL.test(t)) throw new Error(`${id}: bad tool: ${t}`)
		}
		if (!DATE.test(c.screened ?? '')) throw new Error(`${id}: screened must be a YYYY-MM-DD date`)
		for (const k of ['runs', 'reads', 'sends'])
			if (typeof c.screen?.[k] !== 'string' || !c.screen[k].trim())
				throw new Error(`${id}: screen.${k} is required`)
		for (const v of [c.name, c.source, c.package])
			if (PRINTER_CONTROL.test(v))
				throw new Error(`${id}: printer-control MCPs are not listed yet (${v})`)
	}
	return companions
}

export function loadCompanions(path = LIST) {
	return validateCompanions(JSON.parse(readFileSync(path, 'utf8')))
}

/** argv for `uvx` that runs the pinned server. */
export function serverArgs(c) {
	return [
		'--exclude-newer',
		c.excludeNewer,
		...(c.python ? ['--python', c.python] : []),
		`${c.package}@${c.version}`,
	]
}

/** argv for `claude` that registers the server. */
export function buildArgs(c, { global = false } = {}) {
	return ['mcp', 'add', '--scope', global ? 'user' : 'local', c.name, '--', 'uvx', ...serverArgs(c)]
}

/** Required tools that are missing: always claude and uvx, plus each companion's `needs`. */
export function missingTools(companions, which) {
	const want = new Map([
		['claude', 'registering the servers'],
		['uvx', 'running every server (install uv)'],
	])
	for (const c of companions) for (const t of c.needs ?? []) want.set(t, `the ${c.name} server`)
	return [...want].filter(([t]) => !which(t)).map(([name, needed]) => ({ name, needed }))
}

const INSTALL = {
	claude: 'npm i -g @anthropic-ai/claude-code',
	uvx: 'macOS: brew install uv | Linux: curl -LsSf https://astral.sh/uv/install.sh | sh',
	openscad: 'macOS: brew install --cask openscad | Linux: apt install openscad',
}

function which(cmd) {
	return spawnSync('which', [cmd], { stdio: 'ignore' }).status === 0
}

function main(argv) {
	const global = argv.includes('--global')
	const dry = argv.includes('--dry-run')
	const companions = loadCompanions()
	const missing = missingTools(companions, which)
	for (const t of missing)
		console.warn(
			`warning: ${t.name} not found (needed by ${t.needed}).${INSTALL[t.name] ? ` Install: ${INSTALL[t.name]}` : ''}`
		)
	if (!dry && missing.some((t) => t.name === 'claude')) return 1
	const done = []
	const skipped = []
	const failed = []
	for (const c of companions) {
		const label = `${c.name}: ${c.package}@${c.version} (${c.source})`
		if (dry) {
			console.log(`would run: claude ${buildArgs(c, { global }).join(' ')}`)
			continue
		}
		if (spawnSync('claude', ['mcp', 'get', c.name], { stdio: 'ignore' }).status === 0) {
			skipped.push(label)
			continue
		}
		const r = spawnSync('claude', buildArgs(c, { global }), { stdio: 'inherit' })
		;(r.status === 0 ? done : failed).push(label)
	}
	for (const l of done) console.log(`installed ${l}`)
	for (const l of skipped)
		console.log(`already   ${l} (claude mcp remove ${l.split(':')[0]} to re-pin)`)
	for (const l of failed) console.error(`FAILED    ${l}`)
	return failed.length ? 1 : 0
}

if (
	process.argv[1] &&
	realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
	process.exitCode = main(process.argv.slice(2))
}
