"""Cable clip: a base tab with two screw holes and a snap-in ring.

Run: python cable_clip.py [--out output] [--format stl|3mf]
Every dimension is a named parameter below; change them, not the geometry code.
"""

import argparse
from pathlib import Path

from build123d import Align, Box, BuildPart, Cylinder, Locations, Mesher, Mode, export_stl

# --- Parameters (mm) ---------------------------------------------------------
cable_d = 6.0  # cable diameter
clearance = 0.4  # added to the cable diameter so it fits after printing
wall = 2.0  # ring wall thickness
width = 10.0  # clip width along the cable
length = 40.0  # base tab length, end to end
base_t = 3.0  # base tab thickness
hole_d = 4.0  # screw hole diameter
hole_inset = 6.0  # screw hole centre from each end of the tab
opening = 0.8 * cable_d  # gap at the top of the ring the cable snaps through
# ------------------------------------------------------------------------------

r_in = (cable_d + clearance) / 2
r_out = r_in + wall
axis_z = base_t + r_in  # ring centre height
assert opening < 2 * r_in, "opening must be narrower than the bore"
assert length / 2 - hole_inset - hole_d / 2 > r_out, "screw holes would cut the ring"

BOTTOM = (Align.CENTER, Align.CENTER, Align.MIN)

with BuildPart() as clip:
    Box(length, width, base_t, align=BOTTOM)
    with Locations((0, 0, axis_z)):
        Cylinder(r_out, width, rotation=(90, 0, 0))
        Cylinder(r_in, width, rotation=(90, 0, 0), mode=Mode.SUBTRACT)
    with Locations((0, 0, axis_z)):
        Box(opening, width, r_out + 1, align=BOTTOM, mode=Mode.SUBTRACT)
    with Locations((-(length / 2 - hole_inset), 0, 0), (length / 2 - hole_inset, 0, 0)):
        Cylinder(hole_d / 2, base_t, align=BOTTOM, mode=Mode.SUBTRACT)

if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="output")
    ap.add_argument("--format", choices=["stl", "3mf"], default="stl")
    args = ap.parse_args()
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    path = out / f"cable_clip.{args.format}"
    if args.format == "stl":
        export_stl(clip.part, str(path))
    else:
        mesher = Mesher()
        mesher.add_shape(clip.part)
        mesher.write(str(path))
    bb = clip.part.bounding_box()
    print(f"wrote {path} ({bb.size.X:.1f} x {bb.size.Y:.1f} x {bb.size.Z:.1f} mm)")
