import { mkdir, rename, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const previewOnly = process.argv.includes('--preview');
const audioOverride = process.argv.find((argument) => argument.startsWith('--audio-from='));
const audioSource = audioOverride
  ? path.resolve(root, audioOverride.slice('--audio-from='.length))
  : path.join(root, 'assets', 'sound.wav');
if (!previewOnly && !existsSync(audioSource)) throw new Error(`Audio source not found: ${audioSource}`);
const work = path.join(root, '.runtime', previewOnly ? 'preview-episode-01-chat' : 'frames-episode-01-chat');
await mkdir(work, { recursive: true });
const switcherAssets = path.join(root, 'assets', 'switcher');
await mkdir(switcherAssets, { recursive: true });

const puppeteer = await import('puppeteer-core');
const chrome = [
  process.env.PHONE_VIDEO_CHROME,
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
].find((candidate) => candidate && existsSync(candidate));
if (!chrome) throw new Error('Set PHONE_VIDEO_CHROME to your Chromium executable.');

const browser = await puppeteer.default.launch({
  executablePath: chrome,
  headless: true,
  args: ['--allow-file-access-from-files', '--disable-background-networking', '--no-sandbox'],
});
let film;
try {
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.setViewport({ width: 1080, height: 1920, deviceScaleFactor: 1 });
  await page.goto(pathToFileURL(path.join(root, 'index.html')).href, { waitUntil: 'load' });
  await page.evaluate(() => window.phoneReady);
  film = await page.evaluate(() => window.phoneFilm);
  if (!film?.captures?.length) throw new Error('Timeline did not load.');
  // 效果窗口：组件动画（晃动、扫光、噪点等）是连续变化，状态帧去重会把它们冻住。
  // 窗口内改为逐帧捕获。窗口来自页面注册的 window.phoneFxWindows（秒），
  // 也可用 --fx-window=起,止 临时追加（可重复）。
  const cliWindows = process.argv
    .filter((argument) => argument.startsWith('--fx-window='))
    .map((argument) => {
      const [start, end] = argument.slice('--fx-window='.length).split(',').map(Number);
      if (!(start >= 0 && end > start)) throw new Error(`Invalid --fx-window: ${argument}`);
      return { start, end };
    });
  const pageWindows = await page.evaluate(() => window.phoneFxWindows ?? []);
  const fxWindows = [...pageWindows, ...cliWindows];
  let captures = film.captures;
  if (!previewOnly && fxWindows.length) {
    const frames = new Set(captures);
    for (const { start, end } of fxWindows) {
      const from = Math.max(0, Math.round(start * film.fps));
      const until = Math.min(film.fps * film.duration - 1, Math.round(end * film.fps));
      for (let frame = from; frame <= until; frame++) frames.add(frame);
    }
    captures = [...frames].sort((a, b) => a - b);
    console.log(`FX windows add ${captures.length - film.captures.length} captures (${fxWindows.length} window(s))`);
  }
  const previewNames = Object.keys(film.switchShots);
  for (const [name, time] of Object.entries(film.switchShots)) {
    await page.evaluate((value) => window.drawPhoneFrame(value), Math.round(time * film.fps));
    const sourcePage = await page.$eval('#phone-film', (node) => node.dataset.currentPage);
    if (sourcePage === 'switcher' || sourcePage === 'dismiss-app') throw new Error(`Invalid app preview source at ${time}`);
    await page.screenshot({ type: 'jpeg', quality: 95, path: path.join(switcherAssets, `${name}.jpg`) });
  }
  await page.evaluate((names) => Promise.all(names.map((name) => {
    const photo = new Image();
    photo.src = `assets/switcher/${name}.jpg`;
    return photo.decode();
  })), previewNames);
  const times = previewOnly
    ? [2.3, 5.1, 8.62, 10.1, 11.78, 13.05, 15.7, 18.2, 25, 31.2, 32.95,
      35.5, 38.65, 42.25, 44.90, 46.9, 51.9, 55.8, 58.9, 88.8,
      136.65, 137.15, 138.65, 155.95, 158.08, 160.42, 194.3, 196.3, 208.73, 211.26, 213.25, 217.27, 221.2, 284.03,
      315, 316.95, 318.9, 320.0, 321.3, 323.65, 329, 340.4, 387, 389].map((time) => Math.round(time * film.fps))
    : captures;
  const manifest = ['ffconcat version 1.0'];
  for (const [i, frame] of times.entries()) {
    const name = `frame-${String(frame).padStart(6, '0')}.jpg`;
    await page.evaluate((value) => window.drawPhoneFrame(value), frame);
    if (errors.length) throw new Error(errors.join('\n'));
    await page.screenshot({ type: 'jpeg', quality: 96, path: path.join(work, name) });
    const end = times[i + 1] ?? film.fps * film.duration;
    manifest.push(`file '${name}'`, `option framerate ${film.fps}`, `duration ${((end - frame) / film.fps).toFixed(8)}`);
    if ((i + 1) % 120 === 0) console.log(`Captured ${i + 1}/${times.length} screens`);
  }
  manifest.push(`file 'frame-${String(times.at(-1)).padStart(6, '0')}.jpg'`, `option framerate ${film.fps}`);
  await writeFile(path.join(work, 'frames.ffconcat'), manifest.join('\n') + '\n');
  console.log(`Captured ${times.length} screens`);
} finally {
  await browser.close();
}

if (!previewOnly) {
  const output = path.join(root, '没到账-第01集-聊天界面修订净音版.mp4');
  const pending = path.join(root, '.runtime', 'pending-episode-01-chat.mp4');
  const audioEncoding = audioOverride ? ['-c:a', 'copy'] : ['-c:a', 'aac', '-b:a', '112k'];
  const ffmpeg = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'concat', '-safe', '0', '-i', path.join(work, 'frames.ffconcat'),
    '-i', audioSource, '-map', '0:v:0', '-map', '1:a:0',
    '-vf', `fps=${film.fps}:round=near,scale=in_range=full:out_range=limited,format=yuv420p`,
    '-frames:v', String(film.fps * film.duration),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', ...audioEncoding,
    '-metadata', 'title=没到账｜第一集',
    '-metadata', 'comment=Dice icons by Lucide contributors (ISC), cup model by James White (CC BY 2.0), dice foley by Breviceps (CC0). Sticker credits accompany the project.',
    '-movflags', '+faststart', pending,
  ], { stdio: 'inherit', windowsHide: true });
  const status = await new Promise((resolve, reject) => {
    ffmpeg.once('error', reject);
    ffmpeg.once('close', resolve);
  });
  if (status !== 0) throw new Error(`FFmpeg exited with code ${status}.`);
  await rename(pending, output);
  console.log(output);
}
