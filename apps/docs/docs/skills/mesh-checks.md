---
sidebar_position: 2
title: Mesh checks
---

# Mesh checks

:::caution Planned
This skill is not written yet. The page describes the intent so it can be reviewed; commands and options will be documented when the skill ships.
:::

Check an STL or 3MF for problems before it reaches the slicer, so a bad mesh is found at the desk and not 40 minutes into a print.

## Planned scope

- Report non-manifold edges, holes, flipped normals and loose shells.
- Report the model's size against the printer's build volume.
- Suggest a repair, and say what it changed.

## Not covered

- Fixing arbitrary broken models by hand.
- Slicing. See [Slicing](/docs/skills/slicing).
