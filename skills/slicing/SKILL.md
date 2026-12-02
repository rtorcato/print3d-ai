---
name: slicing
description: "Slice a checked STL or 3MF into a .gcode.3mf for the Bambu Lab H3C with the Bambu Studio command line. Use when the user asks to slice a model, get print time or filament use, or prepare a file for the H3C. Never sends anything to a printer."
argument-hint: "<model.stl|model.3mf> [--filament NAME] [--process NAME] [--bed NAME]"
version: 0.1.0
---

# Slicing for the Bambu Lab H3C

Turns a model into a `.gcode.3mf` the user opens in Bambu Studio and sends themselves.

## Hard rules

- **Never send, start, heat or move anything.** This skill only writes a file. Sending is the user's step in Bambu Studio.
- Output goes to `output/` (git-ignored). Never commit `*.gcode`, `*.gcode.3mf` or `*.stl`.
- Run mesh checks first if the model has not been checked.

## Slicer

- **Bambu Studio 2.9.1 or later** (2.9.2 recommended): the first versions with an H3C profile. Default path `/Applications/BambuStudio.app`; override with `--app` or `BAMBU_STUDIO_APP`.
- **Orca Slicer is not supported for the H3C** until [OrcaSlicer#17273](https://github.com/OrcaSlicer/OrcaSlicer/pull/17273) ships. Do not suggest it for this printer.
- Tested on macOS only. Linux (xvfb) is untested.

## Run

```sh
node skills/slicing/scripts/slice.mjs path/to/model.stl
```

Options: `--out DIR` (default `output`), `--machine`, `--process`, `--filament` (preset names from the installed app; defaults are `Bambu Lab H3C 0.4 nozzle`, `0.20mm Standard @BBL H3C`, `Bambu PLA Basic @BBL H3C`), `--bed` (default `Textured PEI Plate`).

The script prints JSON: output file, Bambu Studio version, bed, estimated seconds, filament grams and ids, slicer warnings. Report time, grams and any warning to the user, then give the file path.

## Why the script does what it does

These are traps found in the spike ([#10](https://github.com/rtorcato/print3d-ai/issues/10)); do not bypass them by calling the CLI by hand.

- **Flattened profiles.** The stock `BBL/` presets use `inherits`. Passed raw, the CLI exits 0 but writes wrong output (0 g filament, no filament id). The script merges each chain into one file, keeps `"from": "system"` and sets the `*_settings_id` fields.
- **Textured PEI.** The CLI defaults to Cool Plate, which the H3C does not support (35 °C bed). The script sets the bed type explicitly.
- **JSON settings, not a CLI-written project 3MF.** The latter fails with "no valid nozzle".
- **A throwaway `--datadir`**, so the user's Bambu Studio config is never touched.
- **`result.json` decides success, not the exit code.** The script fails on a non-zero `return_code`, 0 g filament or a missing filament id.

## Not verified yet

- The output opening in Bambu Studio with the H3C selected, and sending it, wait for a real H3C ([#16](https://github.com/rtorcato/print3d-ai/issues/16)). Say so if the user asks.
- `printer_model_id` in `slice_info.config` is empty; the H3C's is `N10`. Do not patch it until that test is done.

## Not covered

Hand-written G-code, new slicer profiles, printer control.
