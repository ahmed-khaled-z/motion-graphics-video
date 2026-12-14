"""Cut a real photo out of its background: transparent PNG, trimmed to the subject, scaled.

usage: cutout.py <in image> <out.png> [width]   (MODEL env picks the rembg model)
"""
import os
import sys

from PIL import Image
from rembg import new_session, remove

src, out = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 900
session = new_session(os.environ.get("MODEL", "isnet-general-use"))
img = remove(Image.open(src).convert("RGB"), session=session, post_process_mask=True)
bbox = img.getchannel("A").point(lambda a: 255 if a > 16 else 0).getbbox()
if bbox is None:
    sys.exit(f"no subject found in {src}")
img = img.crop(bbox)
if img.width > width:
    img = img.resize((width, round(img.height * width / img.width)), Image.LANCZOS)
img.save(out)
print(f"{out} {img.width}x{img.height}")
