---
sidebar_position: 3
title: Slicing
---

# Slicing

:::caution Planned
This skill is not written yet. The page describes the intent so it can be reviewed; commands and options will be documented when the skill ships.
:::

Slice a model from the command line with [Bambu Studio](https://github.com/bambulab/BambuStudio), so an agent can go from a model to a print file without the GUI.

## Which slicer

- **Bambu Studio 2.9.1 or later** is the slicer for the Bambu Lab H3C, and the only one with an H3C profile ([release notes](https://github.com/bambulab/BambuStudio/releases/tag/v02.09.01.70)). 2.9.2 is recommended.
- **[Orca Slicer](https://github.com/SoftFever/OrcaSlicer): not yet for the H3C.** No Orca release has an H3C profile ([pull request](https://github.com/OrcaSlicer/OrcaSlicer/pull/17273)).

## What the spike found

A research spike ([issue #10](https://github.com/rtorcato/print3d-ai/issues/10)) tested headless slicing for the H3C on macOS (Apple silicon, Bambu Studio 2.9.1 and 2.9.2). It works, with these conditions:

- The command line needs profiles flattened into one file. With the stock presets it exits cleanly but the output is wrong (0 g filament).
- The bed type must be set by hand to Textured PEI. The default, Cool Plate, is not supported by the H3C.
- Pass settings as JSON, not a CLI-written 3MF project, which fails with "no valid nozzle".

**Not yet tested:** that the output opens in Bambu Studio, and that it can be sent to the printer. Both wait for a test on a real H3C. The Linux leg is also untested.

## Planned scope

- Run the slicer's command-line mode with a named printer, filament and process profile.
- Report print time, filament use and any slicer warnings.
- Leave the sliced file ready for [Bambu printer control](/docs/skills/bambu-printer-control).

## Not covered

- Writing custom G-code by hand.
- Writing new slicer profiles.
