---
name: parametric-modelling
description: Turn a one-line brief for a printable part ("a 40 mm cable clip for a 6 mm cable") into a parametric OpenSCAD or build123d model with named, editable dimensions, and export it as STL or 3MF into an ignored output/ folder. Use when the user asks to model, design, CAD or generate a functional part for 3D printing.
---

# Parametric modelling

Turn a brief into source code whose dimensions are named parameters, then export a mesh for the slicer. Two tools are supported: **OpenSCAD** and **build123d**.

## Pick the tool

| Pick | When |
|---|---|
| OpenSCAD | Simple brackets, clips, spacers, boxes: unions and differences of primitives. The user already has OpenSCAD, or wants one `.scad` file they can open in its GUI and tweak with the Customizer. |
| build123d | Fillets and chamfers on edges, shells, lofts, sweeps, threads, or anything that needs to select a face or edge. Parts that will grow into assemblies. Headless runs with no GUI install, since it is a pip package. |

If the brief doesn't settle it and neither tool is installed, use build123d: it installs with `pip` and runs headless. Say which you picked and why in one line.

Organic or sculpted shapes are out of scope; say so and suggest a mesh editor.

## Check the tools

Run the check for the tool you picked before writing any code.

**OpenSCAD: minimum 2021.01** (the last stable release). 2026.11 is at RC1 with the Manifold backend built in; it works too, but don't rely on it.

```sh
openscad --version 2>&1   # prints "OpenSCAD version 2021.01" (to stderr)
```

- Not found: on macOS `brew install --cask openscad`; on Debian or Ubuntu `sudo apt install openscad`. Ask before installing anything.
- Older than 2021.01: stop and ask the user to upgrade.
- Write only language features that 2021.01 has, so the same file works on both versions. If you reach for something newer (for example `object()` from the 2026 release line), pick another way or switch to build123d. Don't pass `--backend=manifold`; 2021.01 rejects it.

**build123d: 0.13.0 or later**, Python 3.10 to 3.13 (OCP wheels lag new Python releases). Install into a virtualenv, never the system Python:

```sh
python3 -m venv .venv && .venv/bin/pip install "build123d>=0.13"
.venv/bin/python -c "import build123d; print(build123d.__version__)"   # 0.13.0
```

With `uv`: `uv venv -p 3.13 .venv && uv pip install -p .venv/bin/python "build123d>=0.13"`. Install failing on a newer Python is the usual cause; pin `-p 3.13`.

## Write the model

Start from the matching template in [`templates/`](templates/) (`cable_clip.scad`, `cable_clip.py`), copied into the user's working folder, not edited in place.

Rules for every model:

1. **Parameters at the top**, one per line, named for what they mean (`cable_d`, `wall`, `hole_d`), with units (mm) and a short comment. The geometry below reads only from them. No magic numbers in the geometry.
2. **Derived values after the parameters** (`r_in = (cable_d + clearance) / 2`), so a change to one parameter carries through.
3. **Clearance is a parameter.** A hole for a 6 mm cable is not 6 mm. Start at 0.2 to 0.4 mm for FDM fits and tell the user it's the knob to turn after a test print.
4. **Assert the constraints** that would make the part nonsense (an opening wider than the bore, a hole that cuts a wall). Fail with a message, not a broken mesh.
5. **Printable as modelled.** Put the largest flat face on Z=0, avoid overhangs past 45° where you can, and keep walls at least two line widths (0.8 mm on a 0.4 mm nozzle).
6. In OpenSCAD, extend cutting solids a small `eps` past the faces they cut, so differences don't leave zero-thickness skins.

## Export

Write the mesh to `output/` next to the source. **Never commit a mesh.** Check that `output/` is git-ignored in the user's repo (`git check-ignore -q output/x.stl`); if it isn't, say so and offer to add it to `.gitignore` rather than writing it there yourself.

```sh
# OpenSCAD: format comes from the extension; -D overrides a parameter
mkdir -p output
openscad -o output/cable_clip.stl cable_clip.scad
openscad -D cable_d=8 -o output/cable_clip_8mm.3mf cable_clip.scad

# build123d: the template takes --out and --format
.venv/bin/python cable_clip.py --format stl
.venv/bin/python cable_clip.py --format 3mf
```

Prefer 3MF when the slicer is Bambu Studio or OrcaSlicer (it keeps units); STL is fine for everything else. 3MF export in OpenSCAD 2021.01 depends on the build including lib3mf; if it errors, export STL.

Report back: the file path, the bounding box in mm, and the parameters the user is most likely to change. The build123d template prints the bounding box; for OpenSCAD, read it from the mesh in the mesh-checks step.

## Hand-off

The exported mesh goes to mesh checks next (manifold, build volume), then slicing. Keep the source next to the export so the model stays editable.

## Don't

- Hard-code dimensions in the geometry.
- Write meshes into a tracked folder, or commit `*.stl` / `*.3mf` output.
- Start, heat or send anything to a printer. This skill only produces files.
