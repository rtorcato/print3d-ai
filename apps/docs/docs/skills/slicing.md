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

- **Bambu Studio 2.9.1 or later** is the slicer for the Bambu Lab H3C. It is the only one with an H3C profile ([release notes](https://github.com/bambulab/BambuStudio/releases/tag/v02.09.01.70)).
- **[Orca Slicer](https://github.com/SoftFever/OrcaSlicer): not yet for the H3C.** No Orca release has an H3C profile ([pull request](https://github.com/OrcaSlicer/OrcaSlicer/pull/17273)). It may work for other Bambu printers; this page does not cover them.

Whether Bambu Studio's command-line mode can slice for the H3C on macOS is still being checked ([issue #10](https://github.com/rtorcato/print3d-ai/issues/10)), so the scope below is a plan, not a promise.

## Planned scope

- Run the slicer's command-line mode with a named printer, filament and process profile.
- Report print time, filament use and any slicer warnings.
- Leave the sliced file ready for [Bambu printer control](/docs/skills/bambu-printer-control).

## Not covered

- Writing custom G-code by hand.
- Writing new slicer profiles.
