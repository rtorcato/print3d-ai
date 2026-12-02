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
| Mesh checks | Check an STL or 3MF for holes, flipped normals and size problems before slicing. |
| Slicing | Slice from the command line with [Orca Slicer](https://github.com/SoftFever/OrcaSlicer) or [Bambu Studio](https://github.com/bambulab/BambuStudio). |
| Bambu printer control | Send a job to a Bambu Lab printer and read its state. |
| Print troubleshooting | Work from a symptom to the likely cause and the setting to change. |

## Install

Install instructions will be added here when the first skill ships.

## Documentation

<https://docs.torcato.dev/print3d-ai/>

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).

## License

[MIT](./LICENSE)
