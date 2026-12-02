---
sidebar_position: 4
title: Bambu printer control
---

# Bambu printer control

:::caution Planned
This skill is not written yet. The page describes the intent so it can be reviewed; commands and options will be documented when the skill ships.
:::

Read the state of a Bambu Lab printer, and later send it a sliced job. Printing stays a deliberate step: the skill asks before it starts a job.

## Status (read-only)

Reading state works with the printer in LAN Only mode, without Developer Mode:

- Status, progress, temperatures and errors.

## Send, pause and stop

Sending a job, pausing and stopping are commands, and these need more:

- Since Bambu's January 2025 authorization change, third-party commands need **LAN Only mode plus Developer Mode** ([Bambu's guide](https://wiki.bambulab.com/en/knowledge-sharing/enable-developer-mode)).
- **Trade-off:** LAN Only cuts the printer off from Bambu Cloud and the Handy app.
- **Unproven on the H3C.** Nobody has shown a third-party tool starting a print on an H3C. This stays unconfirmed until it is tested on the real machine, and the skill will not claim otherwise before then.
- A job is sent only after an explicit yes.

## Not covered

- Firmware updates and printer settings.
- Anything that runs a printer without a person agreeing to it.
