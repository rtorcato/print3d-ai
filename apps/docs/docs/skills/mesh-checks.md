---
sidebar_position: 2
title: Mesh checks
---

# Mesh checks

Check an STL or 3MF for problems before it reaches the slicer, so a bad mesh is found at the desk and not 40 minutes into a print.

## What it checks

- Watertight and manifold: holes and non-manifold edges.
- Flipped or inconsistent normals, including a mesh that is inside-out.
- Degenerate (zero-area) faces.
- Disconnected shells.
- Units sanity: a longest side under 5 mm or over 2 m usually means the wrong unit.
- Fit: the bounding box against the printer's build volume, per axis.

## Build volume

The Bambu Lab H3C build volume is **330 × 320 × 325 mm** (X × Y × Z), from [Bambu Lab's H3C store page](https://us.store.bambulab.com/products/h3c) (checked 2026-12-02). That page's spec table still shows H2D numbers; the text and FAQ say 330. The value lives in `skills/mesh-checks/printers.json`, one entry per printer.

The check is axis-aligned. It is the hard limit, not a promise the slicer will place the part: a purge tower or mixed tools can take space.

## Use

```sh
python3 -m venv .venv && .venv/bin/pip install -r skills/mesh-checks/requirements.txt
.venv/bin/python skills/mesh-checks/scripts/check_mesh.py model.stl
```

It prints a JSON report and exits 1 if anything is wrong. The skill reports in plain words and repairs only when asked. With `--repair`, normals are fixed and simple holes filled, and the result is written to the ignored `output/` folder as `<name>.repaired.<ext>`; your original is never changed. Shells, missing geometry and self-intersections need your CAD tool.

Uses trimesh, manifold3d and lib3mf. Run `make_fixtures.py` to generate a good, a broken, an inverted and an oversized test mesh.

## Not covered

- Fixing arbitrary broken models by hand.
- Searching rotations to make a part fit.
- Slicing. See [Slicing](/docs/skills/slicing).
