import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
	githubRepos,
	parseLsRemote,
	tagCandidates,
	verifyCompanion,
} from './check-companion-refs.mjs'

const REF = 'a'.repeat(40)
const OTHER = 'b'.repeat(40)
const TAG_OBJ = 'c'.repeat(40)
const c = {
	name: 'demo',
	source: 'Owner/demo-mcp',
	package: 'demo-mcp',
	version: '1.2.3',
	ref: REF,
}

const release = {
	info: { project_urls: { Repository: 'https://github.com/owner/demo-mcp.git' } },
	urls: [{ filename: 'demo_mcp-1.2.3.tar.gz' }],
}
const prov = (repository, kind = 'GitHub') => ({
	attestation_bundles: [{ publisher: { kind, repository } }],
})

/** Fake network: `pages` maps a URL suffix to JSON, `ls` is the ls-remote output. */
const deps = ({ pages = {}, ls = `${REF}\trefs/tags/v1.2.3\n` } = {}) => ({
	fetchJson: async (url) => {
		const hit = Object.entries(pages).find(([k]) => url.endsWith(k))
		return hit ? hit[1] : null
	},
	lsRemote: async () => ls,
})
const withRelease = (extra = {}) => ({ '/pypi/demo-mcp/1.2.3/json': release, ...extra })

test('tagCandidates tries v-prefixed first', () => {
	assert.deepEqual(tagCandidates('1.2.3'), ['v1.2.3', '1.2.3'])
})

test('parseLsRemote prefers the peeled commit of an annotated tag', () => {
	const tags = parseLsRemote(
		`${TAG_OBJ}\trefs/tags/v1.2.3\n${REF}\trefs/tags/v1.2.3^{}\n${OTHER}\trefs/tags/v1.2.30\n`
	)
	assert.equal(tags.get('v1.2.3'), REF)
	assert.equal(tags.get('v1.2.30'), OTHER)
})

test('githubRepos normalises case, .git and trailing paths', () => {
	const repos = githubRepos({
		home_page: 'https://github.com/A/B',
		project_urls: {
			Changelog: 'https://github.com/c/d/blob/main/CHANGELOG.md',
			Docs: 'https://x.dev',
		},
	})
	assert.deepEqual([...repos], ['a/b', 'c/d'])
})

test('a matching release, tag and provenance passes', async () => {
	const r = await verifyCompanion(
		c,
		deps({ pages: withRelease({ '/demo_mcp-1.2.3.tar.gz/provenance': prov('owner/demo-mcp') }) })
	)
	assert.deepEqual(r.problems, [])
	assert.deepEqual(r.notes, ['provenance matches', 'tag v1.2.3 = ref'])
})

test('no provenance is a note, and a bare version tag is accepted', async () => {
	const r = await verifyCompanion(
		c,
		deps({ pages: withRelease(), ls: `${REF}\trefs/tags/1.2.3\n` })
	)
	assert.deepEqual(r.problems, [])
	assert.deepEqual(r.notes, ['no PyPI provenance', 'tag 1.2.3 = ref'])
})

test('a ref that differs from the tag fails', async () => {
	const r = await verifyCompanion(
		c,
		deps({ pages: withRelease(), ls: `${OTHER}\trefs/tags/v1.2.3\n` })
	)
	assert.match(r.problems.join('\n'), /tag v1\.2\.3 is b+, but ref is a+/)
})

test('a missing tag, release or repo link fails', async () => {
	assert.match(
		(await verifyCompanion(c, deps({ pages: withRelease(), ls: '' }))).problems[0],
		/no tag/
	)
	assert.match((await verifyCompanion(c, deps())).problems[0], /PyPI has no demo-mcp 1\.2\.3/)
	const elsewhere = {
		...release,
		info: { project_urls: { Repository: 'https://github.com/evil/demo-mcp' } },
	}
	const r = await verifyCompanion(c, deps({ pages: { '/pypi/demo-mcp/1.2.3/json': elsewhere } }))
	assert.match(r.problems[0], /names evil\/demo-mcp, not Owner\/demo-mcp/)
})

test('provenance from another repo or publisher fails', async () => {
	for (const p of [prov('evil/demo-mcp'), prov('owner/demo-mcp', 'GitLab')]) {
		const r = await verifyCompanion(
			c,
			deps({ pages: withRelease({ '/demo_mcp-1.2.3.tar.gz/provenance': p }) })
		)
		assert.match(r.problems.join('\n'), /was published from/)
	}
})
