<!-- brand-kit:banner:start -->
<picture>
  <source media="(max-width: 640px) and (prefers-color-scheme: light)" srcset="./brand/banner-mobile-light.png">
  <source media="(max-width: 640px)" srcset="./brand/banner-mobile.png">
  <source media="(prefers-color-scheme: light)" srcset="./brand/banner-light.png">
  <img src="./brand/banner.png" alt="print3d-ai banner" width="1600">
</picture>
<!-- brand-kit:banner:end -->

# print3d-ai

Agent skills for 3D printing: parametric modelling, mesh checks, slicing and Bambu printer control. Built for Claude, and meant to work with any agent that reads `SKILL.md` skills. Sibling repos: [design-ai](https://github.com/rtorcato/design-ai) and [video-ai](https://github.com/rtorcato/video-ai).

> **Early days.** No skill has shipped yet. This README and the [docs site](https://docs.torcato.dev/print3d-ai/) describe the plan.

## Planned skills

| Skill | What it will do |
|---|---|
| Parametric modelling | Turn a brief into a parametric model with [OpenSCAD](https://openscad.org/) or [build123d](https://github.com/gumyr/build123d). |
| Mesh checks | Check an STL or 3MF for holes, flipped normals and size against the H3C build volume before slicing. Shipped. |
| Slicing | Slice from the command line with [Bambu Studio](https://github.com/bambulab/BambuStudio) 2.9.1 or later, the only slicer with a Bambu Lab H3C profile. [Orca Slicer](https://github.com/SoftFever/OrcaSlicer) has none yet ([PR #17273](https://github.com/OrcaSlicer/OrcaSlicer/pull/17273)). |
| Bambu printer control | Read a Bambu Lab printer's state. Sending, pausing and stopping jobs needs LAN Only plus Developer Mode and is unproven on the H3C. |
| Print troubleshooting | Work from a symptom to the likely cause and the setting to change. |

## Install

As a Claude Code plugin:

```
/plugin marketplace add rtorcato/print3d-ai
/plugin install print3d-ai@print3d-ai
```

Or with the skills CLI, for any agent that reads `SKILL.md`:

```
npx skills add https://github.com/rtorcato/print3d-ai
```

The plugin is unversioned and follows `main`.

## Documentation

<https://docs.torcato.dev/print3d-ai/>

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
