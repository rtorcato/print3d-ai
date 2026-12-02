#!/usr/bin/env node
// Slice a model for the Bambu Lab H3C with the Bambu Studio command line.
// Flattens the stock presets (resolves `inherits`), runs --slice, and checks
// result.json. Never talks to a printer.
import { spawnSync } from 'node:child_process'
import {
	existsSync,
	mkdirSync,
	mkdtempSync,
	readdirSync,
	readFileSync,
	writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, extname, join, resolve } from 'node:path'

const MIN_VERSION = [2, 9, 1]
const DEFAULTS = {
	app: process.env.BAMBU_STUDIO_APP ?? '/Applications/BambuStudio.app',
	machine: 'Bambu Lab H3C 0.4 nozzle',
	process: '0.20mm Standard @BBL H3C',
	filament: 'Bambu PLA Basic @BBL H3C',
	bed: 'Textured PEI Plate',
	out: 'output',
}

function usage(code) {
	console.error(
		'usage: slice.mjs <model.stl|.3mf> [--out DIR] [--machine NAME] [--process NAME]\n' +
			"                 [--filament NAME] [--bed 'Textured PEI Plate'] [--app PATH]"
	)
	process.exit(code)
}

function parseArgs(argv) {
	const opts = { ...DEFAULTS, model: undefined }
	for (let i = 0; i < argv.length; i++) {
		const a = argv[i]
		if (a === '-h' || a === '--help') usage(0)
		if (a.startsWith('--')) {
			const key = a.slice(2)
			if (!(key in DEFAULTS) || argv[i + 1] === undefined) usage(2)
			opts[key] = argv[++i]
		} else if (opts.model === undefined) {
			opts.model = a
		} else usage(2)
	}
	if (!opts.model) usage(2)
	return opts
}

function walk(dir) {
	const files = []
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name)
		if (e.isDirectory()) files.push(...walk(p))
		else if (e.name.endsWith('.json')) files.push(p)
	}
	return files
}

function indexPresets(dir) {
	const idx = new Map()
	for (const f of walk(dir)) {
		try {
			const d = JSON.parse(readFileSync(f, 'utf8'))
			if (d.name) idx.set(d.name, d)
		} catch {}
	}
	return idx
}

export function flatten(idx, name) {
	const chain = []
	const resolveOne = (n) => {
		const d = idx.get(n)
		if (!d) throw new Error(`preset not found: ${n}`)
		if (chain.includes(n)) throw new Error(`inherits cycle at: ${n}`)
		chain.push(n)
		return { ...(d.inherits ? resolveOne(d.inherits) : {}), ...d }
	}
	const merged = resolveOne(name)
	delete merged.inherits
	merged.name = name
	merged.from = 'system'
	return merged
}

function version(bin) {
	const r = spawnSync(bin, ['--help'], { encoding: 'utf8', cwd: tmpdir() })
	const m = /BambuStudio-(\d+)\.(\d+)\.(\d+)/.exec(`${r.stdout}${r.stderr}`)
	if (!m) throw new Error('could not read the Bambu Studio version from --help')
	return m.slice(1, 4).map(Number)
}

function olderThan(v, min) {
	for (let i = 0; i < 3; i++) if (v[i] !== min[i]) return v[i] < min[i]
	return false
}

function main() {
	const o = parseArgs(process.argv.slice(2))
	const model = resolve(o.model)
	if (!existsSync(model)) throw new Error(`model not found: ${model}`)
	const bin = join(o.app, 'Contents/MacOS/BambuStudio')
	if (!existsSync(bin))
		throw new Error(`Bambu Studio not found at ${o.app} (set --app or BAMBU_STUDIO_APP)`)
	const v = version(bin)
	if (olderThan(v, MIN_VERSION)) {
		throw new Error(
			`Bambu Studio ${v.join('.')} has no H3C profile; need 2.9.1 or later (2.9.2 recommended)`
		)
	}

	const profiles = join(o.app, 'Contents/Resources/profiles/BBL')
	const work = mkdtempSync(join(tmpdir(), 'print3d-slice-'))
	const flat = join(work, 'flat')
	mkdirSync(flat)
	const bundle = {}
	for (const [kind, name] of [
		['machine', o.machine],
		['process', o.process],
		['filament', o.filament],
	]) {
		const p = flatten(indexPresets(join(profiles, kind)), name)
		if (kind === 'machine') p.printer_settings_id = name
		if (kind === 'process') {
			p.print_settings_id = name
			p.curr_bed_type = o.bed
		}
		if (kind === 'filament') p.filament_settings_id = [name]
		bundle[kind] = join(flat, `${kind}.json`)
		writeFileSync(bundle[kind], JSON.stringify(p, null, 1))
	}

	const outDir = resolve(o.out)
	mkdirSync(outDir, { recursive: true })
	const target = `${basename(model, extname(model))}.gcode.3mf`
	const r = spawnSync(
		bin,
		[
			'--datadir',
			join(work, 'bs-data'),
			'--slice',
			'0',
			'--arrange',
			'1',
			'--orient',
			'1',
			'--load-settings',
			`${bundle.machine};${bundle.process}`,
			'--load-filaments',
			bundle.filament,
			'--outputdir',
			outDir,
			'--export-3mf',
			target,
			model,
		],
		{ encoding: 'utf8', cwd: work }
	)

	// result.json is the source of truth; the exit code alone is not enough.
	const resultPath = join(outDir, 'result.json')
	if (!existsSync(resultPath))
		throw new Error(`no result.json (exit ${r.status}):\n${r.stderr || r.stdout}`)
	const result = JSON.parse(readFileSync(resultPath, 'utf8'))
	if (result.return_code !== 0)
		throw new Error(
			`slicer failed, return_code ${result.return_code}: ${result.error_string ?? ''}`
		)
	const plate = result.sliced_plates?.[0]
	const filaments = plate?.filaments ?? []
	const grams = filaments.reduce((sum, f) => sum + Number(f.total_used_g ?? 0), 0)
	if (!(grams > 0) || filaments.some((f) => !f.filament_id)) {
		throw new Error(
			'slice reports 0 g filament or no filament id: profiles were not flattened correctly'
		)
	}
	const file = join(outDir, target)
	if (!existsSync(file)) throw new Error(`expected output missing: ${file}`)
	console.log(
		JSON.stringify(
			{
				file,
				bambuStudio: v.join('.'),
				bed: o.bed,
				estimated_seconds: Math.round(plate.total_predication),
				filament_g: Math.round(grams * 100) / 100,
				filament_ids: filaments.map((f) => f.filament_id),
				warnings: plate.warning_message,
			},
			null,
			2
		)
	)
}

try {
	main()
} catch (e) {
	console.error(`slice: ${e.message}`)
	process.exit(1)
}
