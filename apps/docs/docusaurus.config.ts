import type * as Preset from '@docusaurus/preset-classic'
import type { Config } from '@docusaurus/types'
import { GITHUB_PROFILE, footerCopyright, projectFamilyItems } from '@rtorcato/shared-docs'
import { themes as prismThemes } from 'prism-react-renderer'

const REPO = 'https://github.com/rtorcato/print3d-ai'

const config: Config = {
	title: 'print3d-ai',
	tagline: 'Agent skills for 3D printing, from a brief to a finished print.',
	favicon: 'img/favicon.svg',

	url: 'https://docs.torcato.dev',
	baseUrl: '/print3d-ai/',

	organizationName: 'rtorcato',
	projectName: 'print3d-ai',

	onBrokenLinks: 'throw',

	markdown: {
		format: 'detect',
		hooks: {
			onBrokenMarkdownLinks: 'warn',
		},
	},

	i18n: {
		defaultLocale: 'en',
		locales: ['en'],
	},

	presets: [
		[
			'classic',
			{
				docs: {
					sidebarPath: './sidebars.ts',
					routeBasePath: '/docs',
					editUrl: `${REPO}/edit/main/apps/docs/`,
				},
				blog: false,
				theme: {
					customCss: './src/css/custom.css',
				},
			} satisfies Preset.Options,
		],
	],

	plugins: [
		'@rtorcato/shared-docs/docusaurus',
		[
			'@easyops-cn/docusaurus-search-local',
			{
				hashed: true,
				indexDocs: true,
				indexBlog: false,
				docsRouteBasePath: '/docs',
				highlightSearchTermsOnTargetPage: true,
				searchBarShortcutHint: false,
			},
		],
	],

	themeConfig: {
		colorMode: {
			defaultMode: 'dark',
			respectPrefersColorScheme: true,
		},
		image: 'img/social-card.png',
		// No npm link: print3d-ai isn't on npm.
		navbar: {
			title: 'print3d-ai',
			logo: {
				alt: 'print3d-ai',
				src: 'img/logo.svg',
				srcDark: 'img/logo-dark.svg',
				width: 26,
				height: 26,
			},
			items: [
				{ to: '/docs', position: 'left', label: 'Docs', activeBaseRegex: '^/print3d-ai/docs/?$' },
				{ to: '/docs/skills/parametric-modelling', position: 'left', label: 'Skills' },
				{
					type: 'dropdown',
					label: 'Projects',
					position: 'left',
					items: [...projectFamilyItems(), { label: 'All on GitHub →', href: GITHUB_PROFILE }],
				},
				{ href: REPO, label: 'GitHub', position: 'right' },
			],
		},
		footer: {
			style: 'dark',
			links: [
				{
					title: 'Documentation',
					items: [
						{ label: 'Introduction', to: '/docs' },
						{ label: 'Getting started', to: '/docs/getting-started' },
						{ label: 'Parametric modelling', to: '/docs/skills/parametric-modelling' },
						{ label: 'Slicing', to: '/docs/skills/slicing' },
					],
				},
				{
					title: 'Resources',
					items: [
						{ label: 'GitHub', href: REPO },
						{ label: 'Issues', href: `${REPO}/issues` },
					],
				},
				{ title: 'Projects', items: projectFamilyItems() },
				{
					title: 'Community',
					items: [
						{ label: '@rtorcato', href: GITHUB_PROFILE },
						{ label: 'License (MIT)', href: `${REPO}/blob/main/LICENSE` },
					],
				},
			],
			copyright: footerCopyright(),
		},
		// `theme` is the LIGHT-mode Prism theme and `darkTheme` the dark one; the
		// shared stylesheet assumes this pairing.
		prism: {
			theme: prismThemes.vsLight,
			darkTheme: prismThemes.vsDark,
			additionalLanguages: ['bash', 'json'],
		},
	} satisfies Preset.ThemeConfig,
}

export default config
