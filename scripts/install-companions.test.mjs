import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
	buildArgs,
	loadCompanions,
	missingTools,
	PRINTER_CONTROL,
	validateCompanions,
} from './install-companions.mjs'

const good = {
	name: 'demo',
	source: 'a/b',
	licence: 'MIT',
	package: 'demo-mcp',
	version: '1.2.3',
	ref: 'a'.repeat(40),
	screened: '2026-12-02',
	screen: { runs: 'r', reads: 'r', sends: 'nothing' },
}
const check = (c) => validateCompanions({ companions: [c] })

test('companions.json is valid, pinned and screened', () => {
	const list = loadCompanions()
	assert.deepEqual(
		list.map((c) => c.name),
		['openscad', 'build123d']
	)
	assert.ok(list.every((c) => !PRINTER_CONTROL.test(`${c.name} ${c.source} ${c.package}`)))
})

test('buildArgs pins the version and maps --global to user scope', () => {
	assert.deepEqual(buildArgs(good), [
		'mcp',
		'add',
		'--scope',
		'local',
		'demo',
		'--',
		'uvx',
		'demo-mcp@1.2.3',
	])
	assert.deepEqual(buildArgs({ ...good, python: '3.12' }, { global: true }).slice(2), [
		'--scope',
		'user',
		'demo',
		'--',
		'uvx',
		'--python',
		'3.12',
		'demo-mcp@1.2.3',
	])
})

test('validateCompanions rejects values that could become flags', () => {
	for (const [k, v] of [
		['name', '-g'],
		['package', '--from'],
		['version', '>=1.0'],
		['python', '--x'],
		['ref', 'main'],
		['source', '../x'],
	])
		assert.throws(() => check({ ...good, [k]: v }), Error, `${k}=${v}`)
	assert.throws(() => check({ ...good, needs: ['-x'] }), /bad tool/)
})

test('validateCompanions requires a licence, a screen date and all three screen notes', () => {
	assert.throws(() => check({ ...good, licence: '' }), /licence/)
	assert.throws(() => check({ ...good, screened: 'today' }), /screened/)
	for (const k of ['runs', 'reads', 'sends'])
		assert.throws(() => check({ ...good, screen: { ...good.screen, [k]: '' } }), /screen\./)
})

test('validateCompanions refuses printer-control MCPs and duplicates', () => {
	for (const v of ['bambu-mcp', 'octoprint-mcp', 'moonraker', 'prusalink-mcp', 'printer-mcp'])
		assert.throws(() => check({ ...good, package: v }), /printer-control/, v)
	assert.throws(() => validateCompanions({ companions: [good, good] }), /duplicate/)
	assert.throws(() => validateCompanions({ companions: [] }), /no companions/)
})

test('missingTools always wants claude and uvx, plus each companion’s needs', () => {
	const none = missingTools([{ ...good, needs: ['openscad'] }], () => false)
	assert.deepEqual(
		none.map((t) => t.name),
		['claude', 'uvx', 'openscad']
	)
	assert.deepEqual(
		missingTools([good], () => true),
		[]
	)
})
