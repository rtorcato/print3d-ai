#!/usr/bin/env python3
"""Write test meshes to a directory (default output/mesh-fixtures): good, broken, inverted, oversized."""
import sys
from pathlib import Path

import numpy as np
import trimesh

out = Path(sys.argv[1] if len(sys.argv) > 1 else "output/mesh-fixtures")
out.mkdir(parents=True, exist_ok=True)

trimesh.creation.box((20, 20, 20)).export(out / "good.stl")
trimesh.creation.box((400, 50, 50)).export(out / "oversized.stl")

inverted = trimesh.creation.box((20, 20, 20))
inverted.invert()
inverted.export(out / "inverted.stl")

# One face removed (a hole), one flipped, plus a second loose cube.
box = trimesh.creation.box((20, 20, 20))
faces = np.delete(box.faces.copy(), 0, axis=0)
faces[3] = faces[3][::-1]
loose = trimesh.creation.box((20, 20, 20))
loose.apply_translation([50, 0, 0])
trimesh.util.concatenate([trimesh.Trimesh(box.vertices, faces, process=False), loose]).export(
    out / "broken.stl"
)
print(f"wrote fixtures to {out}")
