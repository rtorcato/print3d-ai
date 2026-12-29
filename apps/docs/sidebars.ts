import type { SidebarsConfig } from '@docusaurus/plugin-content-docs'

// Section titles use the shared `jt-sidebar-section` class (shared-docs theme.css): a
// non-collapsible category whose label is styled by the theme, not by local CSS.
type Section = {
	type: 'category'
	label: string
	className: string
	collapsible: false
	collapsed: false
	items: string[]
}
const section = (label: string, items: string[]): Section => ({
	type: 'category',
	label,
	className: 'jt-sidebar-section',
	collapsible: false,
	collapsed: false,
	items,
})

const sidebars: SidebarsConfig = {
	docs: [
		section('Get started', ['intro', 'getting-started']),
		section('Skills', [
			'skills/parametric-modelling',
			'skills/mesh-checks',
			'skills/slicing',
			'skills/bambu-printer-control',
			'skills/print-troubleshooting',
		]),
		section('Companions', ['companions']),
	],
}

export default sidebars
