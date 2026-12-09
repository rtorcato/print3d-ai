#!/usr/bin/env node
// Checks every companion in companions.json against what is actually published,
// so `ref` can't drift from `version` unnoticed (issue #36):
//
//   1. PyPI has the pinned release, and the project's URLs name `source`.
//   2. If PyPI has publish provenance (PEP 740), its publisher repository is `source`.
//   3. The upstream tag `v<version>` (or `<version>`) points at `ref`.
//
// Needs the network (pypi.org, github.com); `pnpm test` doesn't, it runs the
// logic below against fakes. Node built-ins and git only.
//
//   node scripts/check-companion-refs.mjs
import { spawnSync } from 'node:child_process'
import { realpathSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { loadCompanions } from './install-companions.mjs'

const PYPI = 'https://pypi.org'

/** Tags an upstream release may use, in the order they are tried. */
export function tagCandidates(version) {
	return [`v${version}`, version]
}

/**
 * Parses `git ls-remote` output into tag name → commit SHA. An annotated tag's
 * peeled line (`refs/tags/x^{}`) wins over the tag object it follows.
 */
export function parseLsRemote(text) {
	const tags = new Map()
	for (const line of text.split('\n')) {
		const m = /^([0-9a-f]{40})\trefs\/tags\/(.+?)(\^\{\})?$/.exec(line.trim())
		if (!m) continue
		if (m[3] || !tags.has(m[2])) tags.set(m[2], m[1])
	}
	return tags
}

/** `owner/repo`, lower-cased, for every github.com URL in a PyPI release's metadata. */
export function githubRepos(info) {
	const urls = [info?.home_page, info?.download_url, ...Object.values(info?.project_urls ?? {})]
	const repos = new Set()
	for (const u of urls) {
		const m =
			/^https?:\/\/(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/#?].*)?$/i.exec(
				u ?? ''
			)
		if (m) repos.add(`${m[1]}/${m[2]}`.toLowerCase())
	}
	return repos
}

/**
 * Returns the problems found for one companion (empty when it checks out) and
 * notes worth printing. `fetchJson(url)` resolves to parsed JSON or null on a
 * 404; `lsRemote(repo, tags)` resolves to `git ls-remote` output.
 */
export async function verifyCompanion(c, { fetchJson, lsRemote }) {
	const problems = []
	const notes = []
	const source = c.source.toLowerCase()

	const release = await fetchJson(`${PYPI}/pypi/${c.package}/${c.version}/json`)
	if (!release) {
		problems.push(`PyPI has no ${c.package} ${c.version}`)
	} else {
		const repos = githubRepos(release.info)
		if (!repos.has(source))
			problems.push(
				`PyPI ${c.package} names ${repos.size ? [...repos].join(', ') : 'no GitHub repo'}, not ${c.source}`
			)
		let attested = 0
		for (const file of release.urls ?? []) {
			const prov = await fetchJson(
				`${PYPI}/integrity/${c.package}/${c.version}/${file.filename}/provenance`
			)
			for (const b of prov?.attestation_bundles ?? []) {
				attested++
				const repo = b.publisher?.repository
				if (b.publisher?.kind !== 'GitHub' || repo?.toLowerCase() !== source)
					problems.push(
						`${file.filename} was published from ${b.publisher?.kind ?? '?'} ${repo ?? '?'}, not ${c.source}`
					)
			}
		}
		notes.push(attested ? 'provenance matches' : 'no PyPI provenance')
	}

	const wanted = tagCandidates(c.version)
	const tags = parseLsRemote(await lsRemote(c.source, wanted))
	const tag = wanted.find((t) => tags.has(t))
	if (!tag) problems.push(`${c.source} has no tag ${wanted.join(' or ')}`)
	else if (tags.get(tag) !== c.ref)
		problems.push(`${c.source} tag ${tag} is ${tags.get(tag)}, but ref is ${c.ref}`)
	else notes.push(`tag ${tag} = ref`)

	return { problems, notes }
}

async function fetchJson(url) {
	const res = await fetch(url, {
		headers: { accept: 'application/vnd.pypi.integrity.v1+json, application/json' },
	})
	if (res.status === 404) return null
	if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`)
	return res.json()
}

async function lsRemote(repo, tags) {
	// repo is validated by install-companions.mjs (owner/name, no leading dash).
	const r = spawnSync(
		'git',
		[
			'ls-remote',
			'--tags',
			`https://github.com/${repo}.git`,
			...tags.map((t) => `refs/tags/${t}*`),
		],
		{ encoding: 'utf8', env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } }
	)
	if (r.status !== 0) throw new Error(`git ls-remote ${repo}: ${r.stderr.trim()}`)
	return r.stdout
}

async function main() {
	let failed = 0
	for (const c of loadCompanions()) {
		const label = `${c.name}: ${c.package}@${c.version} (${c.source} ${c.ref.slice(0, 12)})`
		const { problems, notes } = await verifyCompanion(c, { fetchJson, lsRemote })
		if (problems.length) {
			failed++
			console.error(`FAIL ${label}`)
			for (const p of problems) console.error(`  - ${p}`)
		} else console.log(`ok   ${label}: ${notes.join(', ')}`)
	}
	return failed ? 1 : 0
}

if (
	process.argv[1] &&
	realpathSync(process.argv[1]) === realpathSync(fileURLToPath(import.meta.url))
) {
	process.exitCode = await main()
}
