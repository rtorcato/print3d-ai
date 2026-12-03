---
name: print-troubleshooting
description: "Diagnose a failed or poor 3D print from a description or photo and give the likely causes in order, with the Bambu Studio setting to change for each. Use when the user reports stringing, warping, a first layer that will not stick, under- or over-extrusion, layer shifts, clogs, wet filament, bad supports, or purge and tool-change artefacts. Advice only; never touches the printer."
argument-hint: "<symptom, material, printer, where in the print it shows>"
version: 0.1.0
---

# Print troubleshooting

Turns a symptom into ranked causes, one check and one fix each. General FDM advice comes first; H3C-specific notes come last.

## Hard rules

- **Advice only.** Never start, heat, move, pause or cancel a print, and never change printer state. Name the Bambu Studio setting; the user changes it and sends the job.
- Change **one thing at a time**, then say what to look for in the next print. Several changes at once hide which one worked.
- Do not diagnose a hardware fault (worn nozzle, loose belt, failing heater) from a photo alone. Say what to inspect and defer to Bambu support.
- Do not invent setting values. Give a direction (raise, lower) and a small step; the user's filament profile sets the real number.

## Ask first

If any is missing, ask before diagnosing: the symptom, the material and brand, the printer and nozzle, and **where** it shows (first layer, one side, a layer height, only after a tool change). Ask whether it is new or has always happened, and whether the filament has been dried or is fresh from a sealed bag.

## Symptoms

Causes are ordered most likely first. Check the cheap ones before the expensive ones.

### First layer will not stick, or lifts mid-print

1. Dirty plate: wash with dish soap and water, then no bare-finger contact. Most common cause.
2. Z offset or bed levelling off: lines look rounded and loose (too high) or glassy and ridged (too low). Rerun the first-layer calibration.
3. Wrong plate for the material (for example PETG on a smooth plate fuses to it; use glue stick as a release layer on the plate that suits it).
4. First layer too fast or too cold: lower first-layer speed, raise first-layer nozzle and bed temperature a few degrees.
5. Draught or a cold enclosure for materials that need warmth.

### Warping, corners curling up

1. Bed temperature too low or plate dirty (see above).
2. Cold chamber with ABS, ASA, PC, nylon: close the enclosure, do not open the door mid-print, preheat the chamber.
3. Small contact area on tall parts: add a brim (Bambu Studio: Others → Brim type, Brim width).
4. Part cooling too high on warp-prone materials: lower the fan for the first layers.
5. Sharp corners: add rounded corners or mouse ears to the model.

### Stringing and oozing

1. Wet filament: the most common cause. Dry it first (see Wet filament).
2. Nozzle too hot: lower the nozzle temperature 5 °C at a time.
3. Retraction too short or off: raise retraction length slightly; check retraction is enabled for the filament.
4. Travel moves too slow or too long: enable "Avoid crossing walls", raise travel speed.
5. Wrong filament profile for the material.

### Under-extrusion (gaps, thin or weak walls, missing top surface)

1. Partial clog or heat creep (see Clogs).
2. Wet or poor-quality filament, or a tangled spool.
3. Nozzle too cold or print too fast for the material: lower speed, or raise temperature a few degrees. Check the filament's max volumetric speed.
4. Wrong flow ratio or wrong filament profile.
5. Worn or wrong-size nozzle.

### Over-extrusion (blobs, rough or bulging walls, dimensions too large)

1. Flow ratio too high: lower it in small steps (for example 0.02) using the slicer's flow calibration.
2. Nozzle too hot for the material.
3. Wrong filament diameter or profile.
4. Z offset too low on the first layer only: elephant foot. Add a small first-layer compensation.

### Layer shifts

1. A collision: curled edge or a tall part knocked by the nozzle. Fix the warp, lower travel speed, or enable Z hop.
2. Speed or acceleration too high for the part: lower acceleration.
3. Loose belt, pulley or a mechanical fault: inspect only, do not diagnose from a photo. A shift at the same height every time points at the model or a slicer feature; a shift at random heights points at hardware.
4. Printer moved or bumped.

### Clogs

1. Moisture or debris in the filament: dry it, check the path.
2. Heat creep: print too slow at too high a temperature, or a hot chamber with a low-temp material such as PLA. Open the lid or lower the chamber target.
3. Wrong nozzle for abrasive filament (carbon or glass fibre): use a hardened nozzle.
4. Mixed materials left in the nozzle: purge at the right temperature of the hotter material.
5. Persistent clog: follow Bambu's own cold-pull and nozzle-replacement guide; do not improvise.

### Wet filament

Signs: popping or hissing, bubbles, stringing, rough matte surface, weak parts. Dry the spool (a filament dryer, or the printer's dryer if it has one) at the temperature and time for the material, then store it sealed with desiccant. Nylon, PVA, TPU and PETG are the usual offenders; a sealed bag does not guarantee dry.

### Supports

1. Hard to remove: raise top Z distance, use a larger interface gap, or switch to tree supports.
2. Rough underside: lower interface layer speed; use a dedicated interface material when the printer can.
3. Supports fail or fall over: widen the base, raise support density, or add a brim to the supports.
4. Supports fuse with the part: raise Z distance; check the materials are not the same unless a release interface is intended.

### Multi-material: purge and tool-change artefacts

1. Colour bleed or streaks: raise purge (flush) volume for that colour pair, especially dark to light.
2. Blobs or strings at the change: lower the nozzle temperature for the incoming material, check retraction, and enable the prime tower.
3. Weak layers at the change: raise the prime tower flow, or check the two materials bond (some pairs do not).
4. Waste too high: lower flush multiplier only after a clean print, one step at a time.

## Bambu Lab H3C notes

These are not confirmed on a real machine; the repo has not had hardware yet ([#16](https://github.com/rtorcato/print3d-ai/issues/16)). Say so when you give them. Printer specs below come from retailers and reviews, not Bambu's own pages (their wiki and product page could not be read); the user should check [Bambu's wiki](https://wiki.bambulab.com/) before relying on any number.

- **Nine tools, mixed nozzle sizes.** Retailers describe nine tools in a docked rack ([MatterHackers](https://www.matterhackers.com/store/l/bambu-lab-h3c-tool-changer-3d-printer/sk/M60X6EL9), [Goodprints](https://www.goodprints3d.com/pages/3d-printer-bambu-lab-h3c)); an example print uses 0.2 mm and 0.4 mm together ([MatterHackers](https://www.matterhackers.com/store/l/bambu-lab-h3c-tool-changer-3d-printer/sk/MF69AFLM)). With mixed sizes, check which tool the model's parts are assigned to before blaming flow: a 0.2 mm tool at a 0.4 mm flow setting under-extrudes, and the reverse over-extrudes. Per-tool artefacts mean checking that tool's nozzle and filament profile first.
- **Tool changes.** A change is quoted at about 6 seconds ([MatterHackers](https://www.matterhackers.com/store/l/bambu-lab-h3c-tool-changer-3d-printer/sk/M60X6EL9)). Blobs or a missed pickup at a change are a hardware or calibration matter: describe the symptom, then point the user to Bambu support rather than guessing.
- **Heated chamber.** A 65 °C chamber is listed ([MatterHackers](https://www.matterhackers.com/store/l/bambu-lab-h3c-tool-changer-3d-printer/sk/MQRVEDKJ)). It helps ABS, ASA, PC and nylon warp; it risks heat creep and clogs with PLA, so for PLA lower or switch off the chamber target and open the lid.
- **AMS 3H dryer.** Listed as drying two spools at up to 85 °C ([MatterHackers](https://www.matterhackers.com/store/l/bambu-lab-h3c-tool-changer-3d-printer/sk/MQVMTWYM)). Only those slots dry; a spool in any other slot is not being dried. Check which slot a wet-looking spool is in.
- **Slicer.** Bambu Studio 2.9.1 or later has the H3C profile; Orca Slicer is not supported for it yet (see the `slicing` skill). Setting names above are Bambu Studio's.

## Reply format

1. Restate the symptom and where it shows, in one line.
2. The top two or three causes, each with the one check and the one change.
3. Which single change to try first, and what to look for in the next print.
4. Anything H3C-specific, marked unconfirmed where it is.

## Not covered

- Diagnosing hardware faults from a photo alone.
- Replacing the printer maker's own support.
- Sending, starting, pausing or cancelling a print (see the Bambu printer control skill, which asks for a yes each time).
