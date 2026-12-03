---
sidebar_position: 1
title: Parametric modelling
---

# Parametric modelling

Turn a brief ("a 40 mm cable clip for a 6 mm cable") into a parametric model whose dimensions are named parameters you can change, using [OpenSCAD](https://openscad.org/) or [build123d](https://github.com/gumyr/build123d), then export an STL or 3MF for the slicer.

Source: [`skills/parametric-modelling/SKILL.md`](https://github.com/rtorcato/print3d-ai/blob/main/skills/parametric-modelling/SKILL.md).

## Which tool

- **OpenSCAD** for simple brackets, clips, spacers and boxes built from unions and differences, or when you want one `.scad` file to open in its GUI.
- **build123d** for fillets, chamfers, shells, lofts, sweeps and threads, or for a headless run with nothing but `pip`. It's the default when neither is installed.

## Supported versions

| Tool | Minimum | Check |
|---|---|---|
| OpenSCAD | 2021.01 (last stable; 2026.11 RC1 also works) | `openscad --version` |
| build123d | 0.13.0, Python 3.10 to 3.13 | `python -c "import build123d; print(build123d.__version__)"` |

## What the skill does

- Puts every dimension in a named parameter at the top of the source, with clearance as its own parameter.
- Asserts the constraints that would make the part nonsense.
- Exports STL or 3MF to an `output/` folder that must be git-ignored. It never commits a mesh.
- Starts from the cable-clip templates in [`skills/parametric-modelling/templates/`](https://github.com/rtorcato/print3d-ai/tree/main/skills/parametric-modelling/templates).

```sh
# OpenSCAD
openscad -D cable_d=8 -o output/cable_clip.stl cable_clip.scad

# build123d
python cable_clip.py --format 3mf
```

## Not covered

- Organic or sculpted shapes. Those belong in a mesh editor, not a parametric tool.
- Checking the mesh. See [Mesh checks](/docs/skills/mesh-checks).
- Choosing print settings. See [Slicing](/docs/skills/slicing).
