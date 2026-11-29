import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const photos = fileURLToPath(new URL('../assets/photos/', import.meta.url));
const source = path.join(photos, 'new-sneakers.jpg');
const target = path.join(photos, 'new-sneakers-redacted.jpg');
const geometry = spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'stream=width,height',
  '-of', 'csv=p=0', source], { encoding: 'utf8', windowsHide: true });
if (geometry.status || geometry.stdout?.trim() !== '1300,1950') {
  throw new Error('The mosaic regions require the original 1300×1950 photo.');
}

// Regions are measured against a half-size inspection frame of the source.
const regions = [
  [203, 195, 375, 273], // large shoe mark
  [411, 258, 488, 297], // small toe mark
  [307, 142, 354, 186], // tongue mark
  [157, 339, 411, 479], // top box front
  [156, 485, 421, 620], // second box front
  [124, 623, 368, 766], // third box front
  [195, 831, 343, 916], // bottom box front
  [472, 314, 575, 394], // top box flap and printed label
  [460, 390, 575, 493], // top box end panel
  [477, 475, 551, 628], // second box end panel
  [431, 601, 577, 814], // third box end panel
  [469, 804, 522, 915], // bottom box side mark
];

const filter = [`[0:v]split=${regions.length + 1}[base0]${regions.map((_, i) => `[crop${i}]`).join('')}`];
for (const [index, region] of regions.entries()) {
  const [x, y, right, bottom] = region.map(value => value * 2);
  const width = right - x;
  const height = bottom - y;
  const columns = Math.max(2, Math.round(width / 80));
  const rows = Math.max(2, Math.round(height / 80));
  filter.push(`[crop${index}]crop=${width}:${height}:${x}:${y},scale=${columns}:${rows}:flags=area,scale=${width}:${height}:flags=neighbor[mask${index}]`);
  filter.push(`[base${index}][mask${index}]overlay=${x}:${y}:format=yuv444[base${index + 1}]`);
}

const render = spawnSync('ffmpeg', ['-hide_banner','-v','error','-y','-i',source,
  '-filter_complex_threads','1','-filter_complex',filter.join(';'),'-map',`[base${regions.length}]`,
  '-frames:v','1','-q:v','2','-update','1',target], { stdio:'inherit', windowsHide:true });
if (render.error) throw render.error;
if (render.status !== 0) throw new Error(`Could not export shoe mosaic (FFmpeg status ${render.status}).`);
