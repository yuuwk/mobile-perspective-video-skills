from pathlib import Path
from PIL import Image, ImageOps, ImageDraw, ImageFilter
import numpy as np

root = Path(__file__).resolve().parents[1]
photos = root / 'assets/photos'
marks = root / 'assets/marks'

# Render the two fictional application marks from the existing interface glyphs.
for name, accent, glyph in [
    ('loan', (47, 86, 143), 'card'),
    ('loan-second', (51, 97, 77), 'transfer'),
]:
    icon = Image.new('RGBA', (160, 160))
    draw = ImageDraw.Draw(icon)
    draw.rounded_rectangle((0,0,159,159), radius=33, fill=accent)
    src = Image.open(root / 'assets/ui/bank' / (glyph + '.png')).convert('RGBA')
    src.thumbnail((90,90), Image.Resampling.LANCZOS)
    light = Image.new('RGBA', src.size, (235, 247, 250, 255))
    light.putalpha(src.getchannel('A'))
    icon.alpha_composite(light, ((160-src.width)//2,(160-src.height)//2))
    icon.save(marks / (name+'.png'))

# Remove the original bezel. Extract the brighter fracture details as an alpha map.
source = Image.open(photos / 'glass-288479.jpg').convert('L').crop((634, 80, 1310, 608))
fracture = ImageOps.mirror(source).resize((1080,1920), Image.Resampling.LANCZOS)
sharp = np.asarray(fracture).astype(np.float32)
local = np.asarray(fracture.filter(ImageFilter.GaussianBlur(13))).astype(np.float32)
alpha = np.clip((sharp - local - 3) * 9, 0, 230).astype('uint8')
glass = Image.new('RGBA', fracture.size, (220,234,255,0))
glass.putalpha(Image.fromarray(alpha))
glass.save(photos / 'crack-overlay.png')
