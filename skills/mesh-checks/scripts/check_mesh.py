#!/usr/bin/env python3
"""Check an STL or 3MF for printability and fit. Prints one JSON report.

Needs trimesh (5.2.2), manifold3d (3.5.5), lib3mf (2.5.0), numpy. Never touches a printer.
Repairs only with --repair, and writes the result under --out (default output/).
"""
import argparse
import json
import sys
from pathlib import Path

import numpy as np
import trimesh

HERE = Path(__file__).resolve().parent
PRINTERS = json.loads((HERE.parent / "printers.json").read_text())


def load(path):
    loaded = trimesh.load(path, force="mesh") if path.suffix.lower() == ".stl" else trimesh.load(path)
    if isinstance(loaded, trimesh.Scene):
        meshes = [g for g in loaded.dump() if isinstance(g, trimesh.Trimesh)]
        if not meshes:
            sys.exit("no mesh geometry found in file")
        return trimesh.util.concatenate(meshes)
    return loaded


def units_note(extents):
    longest = float(max(extents))
    if longest < 1:
        return "longest side under 1 mm: likely metres or inches exported as millimetres"
    if longest < 5:
        return "longest side under 5 mm: check the units (inches or metres?)"
    if longest > 2000:
        return "longest side over 2 m: likely micrometres or a wrong unit"
    return None


def analyse(mesh, printer):
    findings = []
    # Merge duplicate vertices first; STL stores each triangle separately.
    mesh = mesh.copy()
    mesh.merge_vertices()
    ok_area = mesh.nondegenerate_faces()
    degenerate = int((~ok_area).sum())
    mesh.update_faces(ok_area)
    mesh.remove_unreferenced_vertices()
    if degenerate:
        findings.append(f"{degenerate} degenerate (zero-area) faces")

    edges = trimesh.grouping.group_rows(mesh.edges_sorted, require_count=1)
    open_edges = len(edges)
    if open_edges:
        findings.append(f"{open_edges} open edges: holes or non-manifold (not watertight)")
    if not mesh.is_winding_consistent:
        findings.append("inconsistent face winding (some normals flipped)")
    elif mesh.is_watertight and mesh.volume < 0:
        findings.append("normals point inward (negative volume): whole mesh inverted")

    shells = mesh.split(only_watertight=False)
    if len(shells) > 1:
        findings.append(f"{len(shells)} disconnected shells")

    extents = [round(float(e), 3) for e in mesh.extents]
    note = units_note(extents)
    if note:
        findings.append(f"units: {note}")

    vol = printer["build_volume_mm"]
    fits = all(e <= v for e, v in zip(extents, vol))
    # Flat-on-the-plate rotation about Z is free; report the best tilt-free fit by axis swap.
    fits_reoriented = sorted(extents) <= sorted(vol) and all(
        e <= v for e, v in zip(sorted(extents), sorted(vol))
    )
    if not fits:
        over = [f"{a} {e} > {v} mm" for a, e, v in zip("XYZ", extents, vol) if e > v]
        msg = "does not fit " + printer["name"] + " as oriented (" + ", ".join(over) + ")"
        if fits_reoriented:
            msg += "; would fit if re-oriented"
        findings.append(msg)

    return mesh, {
        "watertight": bool(mesh.is_watertight),
        "winding_consistent": bool(mesh.is_winding_consistent),
        "volume_mm3": round(float(mesh.volume), 2),
        "faces": int(len(mesh.faces)),
        "open_edges": open_edges,
        "degenerate_faces": degenerate,
        "shells": len(shells),
        "extents_mm": extents,
        "build_volume_mm": vol,
        "fits_as_oriented": fits,
        "fits_if_reoriented": fits_reoriented,
        "findings": findings,
        "verdict": "pass" if not findings else "fail",
    }


def repair(mesh):
    m = mesh.copy()
    trimesh.repair.fix_inversion(m)
    trimesh.repair.fix_normals(m)
    trimesh.repair.fill_holes(m)
    m.remove_unreferenced_vertices()
    return m


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("model")
    ap.add_argument("--printer", default="h3c", choices=sorted(PRINTERS))
    ap.add_argument("--repair", action="store_true", help="write a repaired copy to --out")
    ap.add_argument("--out", default="output")
    a = ap.parse_args()

    path = Path(a.model)
    printer = PRINTERS[a.printer]
    mesh, report = analyse(load(path), printer)
    report = {"file": str(path), "printer": printer["name"], **report}

    if a.repair:
        fixed = repair(mesh)
        _, after = analyse(fixed, printer)
        out = Path(a.out)
        out.mkdir(parents=True, exist_ok=True)
        dest = out / f"{path.stem}.repaired{path.suffix.lower()}"
        fixed.export(dest)
        report["repair"] = {
            "output": str(dest),
            "steps": ["fix_inversion", "fix_normals", "fill_holes"],
            "watertight_after": after["watertight"],
            "remaining_findings": after["findings"],
        }
    print(json.dumps(report, indent=2))
    sys.exit(0 if report["verdict"] == "pass" else 1)


if __name__ == "__main__":
    main()
