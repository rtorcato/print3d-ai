---
name: mesh-checks
description: "Check an STL or 3MF before slicing: watertight and manifold, flipped normals, degenerate faces, loose shells, units sanity, and whether it fits the Bambu Lab H3C build volume. Use when the user is about to slice or print a model, reports a slicer error about the mesh, or asks if a model fits. Reports plainly; repairs only when asked, into output/. Never touches the printer."
argument-hint: "<model.stl|model.3mf> [--printer h3c] [--repair]"
version: 0.1.0
---

# Mesh checks

Finds a bad or oversized mesh at the desk, before the slicer. Run this before the `slicing` skill.

## Hard rules

- **Report first, repair only when asked.** Run without `--repair` and say what is wrong in plain words. Offer a repair; do not apply it unprompted.
- A repair is written to `output/` (git-ignored) as `<name>.repaired.<ext>`. Never overwrite the user's file, never commit a model (`*.stl`, `*.gcode`).
- Never start, send or move anything on a printer.
- Do not guess units. If the units check fires, ask the user what unit the model was drawn in before scaling anything.

## Setup

```sh
python3 -m venv .venv && .venv/bin/pip install -r skills/mesh-checks/requirements.txt
```

trimesh 5.2.2, manifold3d 3.5.5 and lib3mf 2.5.0 are pinned. scipy, networkx and lxml are needed too: shell splitting uses networkx, and 3MF loading uses lxml. Headless, no GUI. Do not use admesh; it is unmaintained.

## Run

```sh
.venv/bin/python skills/mesh-checks/scripts/check_mesh.py path/to/model.stl
.venv/bin/python skills/mesh-checks/scripts/check_mesh.py path/to/model.3mf --repair
```

Prints one JSON report. Exit code 0 means no findings, 1 means at least one. Fields: `watertight`, `winding_consistent`, `open_edges`, `degenerate_faces`, `shells`, `extents_mm`, `build_volume_mm`, `fits_as_oriented`, `fits_if_reoriented`, `findings` (plain-language list), `verdict` (`pass` or `fail`).

## What it checks

| Check | Finding means |
| --- | --- |
| Watertight / manifold | Holes or edges shared by other than two faces. Slicers may drop or misread these regions. |
| Winding and normals | Some faces point inward, or the whole mesh is inside-out (negative volume). |
| Degenerate faces | Zero-area triangles. Removed before the other checks and counted. |
| Disconnected shells | More than one separate body. Fine for a multi-part plate, a problem if unintended. |
| Units sanity | Longest side under 5 mm or over 2 m. Usually metres, inches or micrometres exported as millimetres. |
| Build volume | Bounding box against the printer, per axis. Says if it would fit re-oriented. |

The fit check is axis-aligned and does not search rotations about Z or tilts; say so when a part is close to the limit.

## Build volume

Per-printer values live in `skills/mesh-checks/printers.json`, not in this prose. Add a printer there and pass `--printer <key>`.

- **h3c**: 330 × 320 × 325 mm (X × Y × Z). Source: Bambu Lab's own H3C store page, [us.store.bambulab.com/products/h3c](https://us.store.bambulab.com/products/h3c), which states "Mega Build Volume: 330 × 320 × 325 mm" and, in its FAQ, "The maximum build volume is 330 × 320 × 325 mm". Checked 2026-12-02. The same page's spec table still lists the H2D figures (325 × 320 × 325 single nozzle); it is a template leftover and disagrees with the page's text. Re-check if Bambu publishes a spec sheet or wiki page for the H3C.

The H3C's usable volume with mixed tools or a purge tower may be smaller than the bounding box limit. The check is the hard limit only; the slicer has the final say.

## Repair

`--repair` fixes inverted and inconsistent normals and fills simple holes (trimesh), then re-checks and reports what remains. It does not merge shells, rebuild missing geometry or fix self-intersections; say so and send the user back to their CAD tool for those.

## Test it

```sh
.venv/bin/python skills/mesh-checks/scripts/make_fixtures.py          # writes output/mesh-fixtures/
.venv/bin/python skills/mesh-checks/scripts/check_mesh.py output/mesh-fixtures/good.stl       # pass, exit 0
.venv/bin/python skills/mesh-checks/scripts/check_mesh.py output/mesh-fixtures/broken.stl     # holes, flipped faces, 2 shells
.venv/bin/python skills/mesh-checks/scripts/check_mesh.py output/mesh-fixtures/oversized.stl  # X 400 > 330 mm
```

## Report format

1. Verdict in one line (pass, or fail with the count of findings).
2. Each finding in plain words, worst first, with the number and where it matters for the print.
3. Size against the build volume, with the numbers.
4. What you would do next, and an offer to repair. Nothing repaired until the user says yes.
