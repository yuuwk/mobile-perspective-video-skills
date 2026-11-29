from pathlib import Path
from subprocess import check_output
from PIL import Image
import json
import math

root = Path(__file__).resolve().parents[1]
photos = root / 'assets/photos'
result = photos / 'verify-motion'
result.mkdir(parents=True, exist_ok=True)
size, columns, rows, fps = 580, 5, 5, 24
data = check_output(['ffmpeg', '-v', 'error', '-xerror', '-i', str(photos/'zhou-selfie.mp4'),
    '-an', '-vf', f'fps={fps},scale={size}:{size}:flags=lanczos', '-f', 'rawvideo',
    '-pix_fmt', 'rgb24', '-threads', '1', '-'])
row_size = size * size * 3
count, remainder = divmod(len(data), row_size)
if remainder or count < 7 * fps:
    raise RuntimeError('Incomplete verification take')
group = rows * columns
files = []
pixels = memoryview(data)
for group_index in range(math.ceil(count / group)):
    sheet = Image.new('RGB',(columns * size,rows * size))
    for tile in range(min(group, count - group_index * group)):
        frame = group_index * group + tile
        tile_image = Image.frombytes('RGB',(size,size),pixels[frame * row_size:(frame+1) * row_size])
        sheet.paste(tile_image, (tile % columns * size,tile // columns * size))
    file = f'sheet-{group_index}.jpg'
    sheet.save(result/file, quality=91, subsampling=0, optimize=True)
    files.append('photos/verify-motion/' + file)
manifest = dict(frameSize=size, columns=columns, rows=rows, fps=fps, count=count, sheets=files)
(result/'atlas.js').write_text('window.phoneVerifyAtlas = ' + json.dumps(manifest) + ';\n', encoding='utf8')
print(f'{count} source frames, {len(files)} atlases')
