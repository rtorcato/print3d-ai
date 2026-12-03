import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'

type Html = { type: 'html'; value: string; defaultStyle?: boolean }
const label = (text: string): Html => ({
	type: 'html',
	value: `<span class="jt-nav-label jt-nav-label--section">${text}</span>`,
})

const sidebars: SidebarsConfig = {
	docs: [
		label('Get started'),
		'intro',
		'getting-started',
		label('Skills'),
		'skills/parametric-modelling',
		'skills/mesh-checks',
		'skills/slicing',
		'skills/bambu-printer-control',
		'skills/print-troubleshooting',
		label('Companions'),
		'companions',
	],
}

export default sidebars
