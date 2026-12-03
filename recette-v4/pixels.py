"""Compare the complete unscaled viewport captures from comparer.mjs."""
import sys
from pathlib import Path
from PIL import Image, ImageChops

root = Path(sys.argv[1])
for state in ("initial", "rails", "tree", "list", "tiles", "graph"):
    with Image.open(root / "reference" / (state + ".png")) as ref, Image.open(root / "paquet" / (state + ".png")) as app:
        if ref.size != app.size:
            raise ValueError(f"{state}: {ref.size} / {app.size}")
        diff = ImageChops.difference(ref.convert("RGB"), app.convert("RGB"))
        bounds = diff.getbbox()
        print(state, ref.size, "identique" if bounds is None else bounds)
        if bounds is not None:
            raise ValueError(f"{state}: pixels distincts dans {bounds}")
