---
sidebar_position: 3
title: Slicing
---

# Slicing

Slice a model from the command line with [Bambu Studio](https://github.com/bambulab/BambuStudio), so an agent can go from a model to a print file without the GUI.

## Which slicer

- **Bambu Studio 2.9.1 or later** is the slicer for the Bambu Lab H3C, and the only one with an H3C profile ([release notes](https://github.com/bambulab/BambuStudio/releases/tag/v02.09.01.70)). 2.9.2 is recommended.
- **[Orca Slicer](https://github.com/SoftFever/OrcaSlicer): not yet for the H3C.** No Orca release has an H3C profile ([pull request](https://github.com/OrcaSlicer/OrcaSlicer/pull/17273)).

## What the spike found

A research spike ([issue #10](https://github.com/rtorcato/print3d-ai/issues/10)) tested headless slicing for the H3C on macOS (Apple silicon, Bambu Studio 2.9.1 and 2.9.2). It works, with these conditions:

- The command line needs profiles flattened into one file. With the stock presets it exits cleanly but the output is wrong (0 g filament).
- The bed type must be set by hand to Textured PEI. The default, Cool Plate, is not supported by the H3C.
- Pass settings as JSON, not a CLI-written 3MF project, which fails with "no valid nozzle".

**Not yet tested:** that the output opens in Bambu Studio, and that it can be sent to the printer. Both wait for a test on a real H3C ([issue #16](https://github.com/rtorcato/print3d-ai/issues/16)). The Linux leg is also untested.

## Use it

```sh
node skills/slicing/scripts/slice.mjs path/to/model.stl
```

The script flattens the stock presets, sets the bed type to Textured PEI, runs the slicer with a throwaway settings folder, and checks `result.json`. It writes `<model>.gcode.3mf` to `output/` and prints time, filament use and warnings. Options: `--out`, `--machine`, `--process`, `--filament`, `--bed`, `--app`.

It never sends anything to a printer. Open the file in Bambu Studio and send it yourself.

## Not covered

- Writing custom G-code by hand.
- Writing new slicer profiles.
