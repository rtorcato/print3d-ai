#!/usr/bin/env node
// Enforces the skill rules in CLAUDE.md. Node built-ins only.
// Ported from design-ai's scripts/check-skills.mjs, plus print3d-ai's hardware rules:
// no committed model or slicer output under skills/, and no printer access code or
// serial number in a skill file.
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { validateCompanions } from './install-companions.mjs'

const MAX_BYTES = 1024 * 1024
const LICENCE = ['LICENSE', 'LICENSE.md', 'LICENSE.txt', 'LICENCE', 'LICENCE.md', 'LICENCE.txt']
// Generated models and slicer output (CLAUDE.md "Hardware safety rules").
const BANNED = [/\.gcode$/i, /\.gcode\.3mf$/i, /\.stl$/i]
// Text files scanned for printer secrets; anything else under skills/ is skipped.
const TEXT = /\.(md|mdx|txt|mjs|cjs|js|ts|mts|json|jsonc|ya?ml|toml|ini|cfg|conf|env|sh|py|scad)$/i

// A Bambu access code is 8 alphanumerics. Flag one assigned to an access-code key, or
// one used as the MQTT password (`bblp:<code>@`). Placeholders are allowed.
const ACCESS_CODE = [
	/access[_ -]?code["']?\s*[:=]\s*["'`]?([A-Za-z0-9]{8})\b/gi,
	/\bbblp:([A-Za-z0-9]{8})@/gi,
]
// A Bambu serial is 15 uppercase characters shaped like 01P00A123456789. Flag that
// shape anywhere, and any 15-character value assigned to a serial or device-id key.
const SERIAL_SHAPE = /\b0\d[A-Z]\d\d[A-Z][0-9A-Z]{9}\b/g
const SERIAL_EXACT = /^0\d[A-Z]\d\d[A-Z][0-9A-Z]{9}$/
const SERIAL_KEY =
	/\b(?:serial(?:[_ -]?(?:no|number))?|dev(?:ice)?[_ -]?id)["']?\s*[:=]\s*["'`]?([0-9A-Z]{15})\b/gi

function placeholder(value) {
	return /^(.)\1+$/.test(value) || /x{3,}/i.test(value) || /^(?:12345678|abcdefgh)$/i.test(value)
}

function frontmatter(text) {
	const m = text.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---/)
	if (!m) return null
	const out = {}
	for (const line of m[1].split(/\r?\n/)) {
		const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/)
		if (kv) out[kv[1]] = kv[2].trim().replace(/^(["'])(.*)\1$/, '$2')
	}
	return out
}

function* walk(dir) {
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		if (entry.name === 'node_modules' || entry.name === '.git') continue
		const p = join(dir, entry.name)
		if (entry.isDirectory()) yield* walk(p)
		else if (entry.isFile()) yield p
	}
}

// Tracked files when root is a git checkout (so git-ignored local output is not
// flagged), otherwise every file on disk.
function files(root) {
	try {
		const out = execFileSync('git', ['ls-files', '-z'], {
			cwd: root,
			encoding: 'utf8',
			stdio: ['ignore', 'pipe', 'ignore'],
		})
		return out
			.split('\0')
			.filter(Boolean)
			.map((f) => join(root, f))
			.filter((f) => existsSync(f))
	} catch {
		return [...walk(root)]
	}
}

/** Returns the list of problems found under `root`; empty means it passed. */
export function checkSkills(root) {
	const errors = []
	const fail = (msg) => errors.push(msg)
	const skills = join(root, 'skills')

	const dirs = existsSync(skills)
		? readdirSync(skills, { withFileTypes: true }).filter((d) => d.isDirectory())
		: []

	for (const d of dirs) {
		const dir = join(skills, d.name)
		const rel = `skills/${d.name}`
		const skillMd = join(dir, 'SKILL.md')
		if (!existsSync(skillMd)) {
			fail(`${rel}: missing SKILL.md`)
		} else {
			const fm = frontmatter(readFileSync(skillMd, 'utf8'))
			if (!fm) fail(`${rel}/SKILL.md: missing frontmatter`)
			else {
				if (fm.name !== d.name)
					fail(
						`${rel}/SKILL.md: frontmatter name "${fm.name ?? ''}" does not match folder "${d.name}"`
					)
				if (!fm.description) fail(`${rel}/SKILL.md: missing description`)
			}
		}
		const prov = join(dir, 'PROVENANCE.txt')
		if (existsSync(prov)) {
			if (!LICENCE.some((f) => existsSync(join(dir, f))))
				fail(`${rel}: PROVENANCE.txt present but no licence file`)
			const commit = readFileSync(prov, 'utf8').match(/^Commit:\s*(\S+)/im)
			if (!commit || !/^[0-9a-f]{40}$/i.test(commit[1]))
				fail(`${rel}/PROVENANCE.txt: Commit must be a 40-character hash`)
		}
	}

	for (const file of files(root)) {
		const rel = relative(root, file).split(sep).join('/')
		const size = statSync(file).size
		if (size > MAX_BYTES) fail(`${rel}: over ${MAX_BYTES / 1024} KiB`)
		if (!rel.startsWith('skills/')) continue
		if (BANNED.some((re) => re.test(rel))) {
			fail(`${rel}: generated model or slicer output must not be committed`)
			continue
		}
		if (!TEXT.test(rel) || size > MAX_BYTES) continue
		const lines = readFileSync(file, 'utf8').split(/\r?\n/)
		lines.forEach((line, i) => {
			const at = `${rel}:${i + 1}`
			for (const re of ACCESS_CODE)
				for (const m of line.matchAll(re))
					if (!placeholder(m[1])) fail(`${at}: looks like a printer access code`)
			for (const m of line.matchAll(SERIAL_SHAPE))
				if (!placeholder(m[0])) fail(`${at}: looks like a printer serial number`)
			for (const m of line.matchAll(SERIAL_KEY))
				if (!placeholder(m[1]) && /\d/.test(m[1]) && !SERIAL_EXACT.test(m[1]))
					fail(`${at}: looks like a printer serial number`)
		})
	}

	// companions.json (issue #20): pinned, screened, and no printer-control MCP.
	const companions = join(root, 'companions.json')
	if (existsSync(companions)) {
		try {
			validateCompanions(JSON.parse(readFileSync(companions, 'utf8')))
		} catch (e) {
			fail(`companions.json: ${e.message}`)
		}
	}

	return { errors, skills: dirs.length }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
	const root = process.argv[2] ?? join(fileURLToPath(new URL('.', import.meta.url)), '..')
	const { errors, skills } = checkSkills(root)
	if (errors.length) {
		console.error(
			`check-skills: ${errors.length} problem(s)\n${errors.map((e) => `  - ${e}`).join('\n')}`
		)
		process.exit(1)
	}
	console.log(`check-skills: ok (${skills} skill${skills === 1 ? '' : 's'})`)
}
