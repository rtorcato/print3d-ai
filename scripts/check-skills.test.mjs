import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { afterEach, describe, it } from 'node:test'
import { checkSkills } from './check-skills.mjs'

const SKILL = '---\nname: demo\ndescription: "A demo skill."\n---\n\n# Demo\n'
let roots = []

// Builds a throwaway repo (not a git checkout, so every file on disk is checked).
function repo(files) {
	const root = mkdtempSync(join(tmpdir(), 'check-skills-'))
	roots.push(root)
	for (const [path, content] of Object.entries(files)) {
		mkdirSync(dirname(join(root, path)), { recursive: true })
		writeFileSync(join(root, path), content)
	}
	return root
}

const errors = (files) => checkSkills(repo(files)).errors

afterEach(() => {
	for (const root of roots) rmSync(root, { recursive: true, force: true })
	roots = []
})

describe('check-skills: layout', () => {
	it('passes a repo with no skills folder', () => {
		assert.deepEqual(checkSkills(repo({ 'README.md': '# x\n' })), { errors: [], skills: 0 })
	})

	it('passes a well-formed skill', () => {
		assert.deepEqual(checkSkills(repo({ 'skills/demo/SKILL.md': SKILL })), {
			errors: [],
			skills: 1,
		})
	})

	it('flags a missing SKILL.md', () => {
		assert.deepEqual(errors({ 'skills/demo/notes.md': 'x' }), ['skills/demo: missing SKILL.md'])
	})

	it('flags missing frontmatter, a name mismatch and a missing description', () => {
		assert.deepEqual(errors({ 'skills/demo/SKILL.md': '# no frontmatter\n' }), [
			'skills/demo/SKILL.md: missing frontmatter',
		])
		assert.deepEqual(errors({ 'skills/demo/SKILL.md': '---\nname: other\n---\n' }), [
			'skills/demo/SKILL.md: frontmatter name "other" does not match folder "demo"',
			'skills/demo/SKILL.md: missing description',
		])
	})

	it('needs a licence and a full commit hash next to PROVENANCE.txt', () => {
		assert.deepEqual(
			errors({ 'skills/demo/SKILL.md': SKILL, 'skills/demo/PROVENANCE.txt': 'Commit: abc123\n' }),
			[
				'skills/demo: PROVENANCE.txt present but no licence file',
				'skills/demo/PROVENANCE.txt: Commit must be a 40-character hash',
			]
		)
		assert.deepEqual(
			errors({
				'skills/demo/SKILL.md': SKILL,
				'skills/demo/LICENSE': 'MIT',
				'skills/demo/PROVENANCE.txt': `Commit: ${'a'.repeat(40)}\n`,
			}),
			[]
		)
	})

	it('flags a file over 1 MiB', () => {
		assert.deepEqual(errors({ 'big.bin': Buffer.alloc(1024 * 1024 + 1) }), [
			'big.bin: over 1024 KiB',
		])
	})
})

describe('check-skills: generated output', () => {
	for (const name of ['part.stl', 'part.STL', 'part.gcode', 'part.gcode.3mf']) {
		it(`flags ${name} under skills/`, () => {
			assert.deepEqual(errors({ 'skills/demo/SKILL.md': SKILL, [`skills/demo/${name}`]: 'x' }), [
				`skills/demo/${name}: generated model or slicer output must not be committed`,
			])
		})
	}

	it('allows a plain .3mf project and output outside skills/', () => {
		assert.deepEqual(
			errors({
				'skills/demo/SKILL.md': SKILL,
				'skills/demo/fixture.3mf': 'x',
				'output/part.gcode.3mf': 'x',
			}),
			[]
		)
	})
})

describe('check-skills: printer secrets', () => {
	const flagged = (line, file = 'skills/demo/notes.md') =>
		errors({ 'skills/demo/SKILL.md': SKILL, [file]: `intro\n${line}\n` })

	it('flags an access code assigned to a key', () => {
		for (const line of [
			'access code: 1a2B3c4D',
			'ACCESS_CODE=12873465',
			'const accessCode = "a1b2c3d4"',
			'{"access_code": "98765432"}',
		])
			assert.deepEqual(flagged(line), ['skills/demo/notes.md:2: looks like a printer access code'])
	})

	it('flags an access code used as the MQTT password', () => {
		assert.deepEqual(flagged('mqtts://bblp:8r3k2m9q@192.168.1.20:8883', 'skills/demo/x.mjs'), [
			'skills/demo/x.mjs:2: looks like a printer access code',
		])
	})

	it('flags a serial number by shape or by key', () => {
		assert.deepEqual(flagged('Printer 01P00A123456789 is ready'), [
			'skills/demo/notes.md:2: looks like a printer serial number',
		])
		assert.deepEqual(flagged('serial_number: 9ABCD1234567890'), [
			'skills/demo/notes.md:2: looks like a printer serial number',
		])
		assert.deepEqual(flagged('dev_id = "01S00C123400001"'), [
			'skills/demo/notes.md:2: looks like a printer serial number',
		])
	})

	it('allows placeholders and reading the code from the environment', () => {
		for (const line of [
			'access code: XXXXXXXX',
			'ACCESS_CODE=00000000',
			'mqtts://bblp:xxxxxxxx@printer:8883',
			'const code = process.env.BAMBU_ACCESS_CODE',
			'serial: 01P00AXXXXXXXXX',
			'serial: 000000000000000',
			'Read the access code from the printer screen.',
		])
			assert.deepEqual(flagged(line), [], line)
	})

	it('does not scan binary files or files outside skills/', () => {
		assert.deepEqual(
			errors({
				'skills/demo/SKILL.md': SKILL,
				'skills/demo/photo.png': 'access_code=1a2B3c4D',
				'docs/notes.md': 'access_code=1a2B3c4D',
			}),
			[]
		)
	})
})

describe('check-skills: companions.json', () => {
	const good = {
		name: 'openscad',
		source: 'a/b',
		licence: 'MIT',
		package: 'openscad-mcp',
		version: '1.2.3',
		ref: 'a'.repeat(40),
		screened: '2026-12-02',
		excludeNewer: '2026-12-03',
		screen: { runs: 'r', reads: 'r', sends: 'nothing' },
	}
	const list = (...companions) => JSON.stringify({ companions })

	it('passes a valid companions.json', () => {
		assert.deepEqual(errors({ 'companions.json': list(good) }), [])
	})

	it('flags an unpinned or unscreened companion', () => {
		assert.match(errors({ 'companions.json': list({ ...good, version: 'latest' }) })[0], /version/)
		assert.match(errors({ 'companions.json': list({ ...good, screen: {} }) })[0], /screen\.runs/)
	})

	it('flags a printer-control MCP', () => {
		const bambu = { ...good, name: 'bambu', package: 'bambu-mcp' }
		assert.match(errors({ 'companions.json': list(bambu) })[0], /printer-control/)
	})

	it('flags invalid JSON', () => {
		assert.match(errors({ 'companions.json': '{' })[0], /^companions\.json: /)
	})
})
