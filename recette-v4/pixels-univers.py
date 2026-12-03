"""Compare complete CHR-004 viewport captures and record every non-identical pixel."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops

root = Path(sys.argv[1])
results = {}
for state in ("tiles", "tree", "list", "graph", "rails"):
    with Image.open(root / "reference" / (state + ".png")) as ref, Image.open(root / "paquet" / (state + ".png")) as app:
        if ref.size != app.size:
            raise ValueError(f"{state}: tailles différentes {ref.size} / {app.size}")
        diff = ImageChops.difference(ref.convert("RGB"), app.convert("RGB"))
        red, green, blue = diff.split()
        changed = ImageChops.lighter(ImageChops.lighter(red, green), blue).histogram()
        results[state] = {"dimensions": ref.size, "pixels_differents": sum(changed[1:]), "boite": diff.getbbox()}
print(json.dumps(results, ensure_ascii=False, indent=2))
