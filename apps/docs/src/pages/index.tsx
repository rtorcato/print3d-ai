import Link from '@docusaurus/Link'
import useBaseUrl from '@docusaurus/useBaseUrl'
import Siblings from '@rtorcato/shared-docs/components/Siblings'
import Layout from '@theme/Layout'
import ThemedImage from '@theme/ThemedImage'
import type { ReactElement } from 'react'
import styles from './index.module.css'

const SKILLS = [
	{
		name: 'Parametric modelling',
		to: '/docs/skills/parametric-modelling',
		desc: 'A brief to a parametric model, in OpenSCAD or build123d.',
	},
	{
		name: 'Mesh checks',
		to: '/docs/skills/mesh-checks',
		desc: 'Find holes, flipped normals and size problems before slicing.',
	},
	{
		name: 'Slicing',
		to: '/docs/skills/slicing',
		desc: 'Slice from the command line with Orca Slicer or Bambu Studio.',
	},
	{
		name: 'Bambu printer control',
		to: '/docs/skills/bambu-printer-control',
		desc: 'Send a job to a Bambu Lab printer and read its state.',
	},
	{
		name: 'Print troubleshooting',
		to: '/docs/skills/print-troubleshooting',
		desc: 'From a symptom to the likely cause and the setting to change.',
	},
]

export default function Home(): ReactElement {
	const mark = { light: useBaseUrl('/img/logo.svg'), dark: useBaseUrl('/img/logo-dark.svg') }
	return (
		<Layout
			title="print3d-ai"
			description="Agent skills for 3D printing: parametric modelling, mesh checks, slicing, Bambu printer control."
		>
			<header className={styles.hero}>
				<div className={styles.heroInner}>
					<ThemedImage className={styles.mark} alt="" sources={mark} />
					<h1 className={styles.wordmark}>
						print3d-<span>ai</span>
					</h1>
					<p className={styles.tagline}>Agent skills for 3D printing.</p>
					<p className={styles.tagline2}>
						Parametric modelling, mesh checks, slicing and Bambu printer control, for Claude and any
						agent that reads SKILL.md.
					</p>
					<div className={styles.buttons}>
						<Link className="button button--primary button--lg" to="/docs">
							Get started →
						</Link>
						<a
							className="button button--secondary button--outline button--lg"
							href="https://github.com/rtorcato/print3d-ai"
						>
							GitHub
						</a>
					</div>
				</div>
			</header>
			<main>
				<section className={styles.section}>
					<div className={styles.head}>
						<h2 className={styles.h2}>Planned skills</h2>
						<p className={styles.sub}>None have shipped yet. Each page says what is planned.</p>
					</div>
					<div className={styles.grid}>
						{SKILLS.map((s) => (
							<Link key={s.name} className={styles.card} to={s.to}>
								<div className={styles.top}>
									<span className={styles.name}>{s.name}</span>
									<span className={styles.chip}>Planned</span>
								</div>
								<p>{s.desc}</p>
							</Link>
						))}
					</div>
				</section>
			</main>
			<Siblings self="@rtorcato/print3d-ai" />
		</Layout>
	)
}
