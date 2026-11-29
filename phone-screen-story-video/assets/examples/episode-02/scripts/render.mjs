import { mkdir, rename, writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const previewOnly = process.argv.includes('--preview');
const work = path.join(root, '.runtime', previewOnly ? 'preview-final-loan' : 'frames-final-loan');
await mkdir(work, { recursive: true });
const switcherAssets = path.join(root, 'assets', 'switcher');
await mkdir(switcherAssets, { recursive: true });
const evidenceAssets = path.join(root, 'assets', 'evidence');
await mkdir(evidenceAssets, { recursive: true });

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
  for (const [name, time] of Object.entries(film.evidenceShots)) {
    await page.evaluate((value) => window.drawPhoneFrame(value, true), Math.round(time * film.fps));
    if (errors.length) throw new Error(errors.join('\n'));
    await page.screenshot({ type: 'jpeg', quality: 94, path: path.join(evidenceAssets, `${name}.jpg`) });
  }
  await page.evaluate((names) => Promise.all(names.map((name) => {
    const photo = new Image();
    photo.src = `assets/evidence/${name}.jpg`;
    return photo.decode();
  })), Object.keys(film.evidenceShots));
  const previewNames = Object.keys(film.switchShots);
  for (const [name, time] of Object.entries(film.switchShots)) {
    await page.evaluate((value) => window.drawPhoneFrame(value, true), Math.round(time * film.fps));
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
    ? [1, 21, 23.4, 24.16, 25.1, 29.3, 30.56, 32.6, 34.5, 43, 59, 71, 81.2, 84.2, 91, 98.6, 101.8, 115.9, 117.25, 118.45, 119.45,
      122.3, 123.1, 124.5, 127.75, 129, 130.5, 134.8, 137.2, 140.5, 146.7, 153.5, 163.75, 180, 194.8, 211.9, 220.7,
      227.5, 233, 240.3, 242.6, 246, 247.8, 250.5, 254.8, 256.7, 259.9, 269.3, 272.7, 281.55, 286.6, 293, 294.3,
      297.2, 305.6, 307.2, 308.3, 312.9, 319.55, 320.85, 321.86, 325.75, 327.0, 328.5, 333.05, 334.65, 336.1, 338.6,
      343.3, 347.6, 352.4, 358.3, 362.8, 365.9, 369.5, 370.9, 372.3, 373.6, 375.9, 376.8, 378.35, 379.9,
      382.9, 385.4, 387.9, 389.3, 391.8, 394.9, 396.8, 398.8, 401.05, 405.3, 407.7, 409.95, 412.6, 414.75,
      416.7, 421.25, 426.9, 428.6, 430.5, 433.05, 435.7, 438, 443, 446.7, 454.1, 479.5, 486.8, 489].map((time) => Math.round(time * film.fps))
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
  const output = path.join(root, '没到账-第02集-最后一把修订版.mp4');
  const pending = path.join(root, '.runtime', 'pending-episode-02-final-loan.mp4');
  const ffmpeg = spawn('ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-y',
    '-f', 'concat', '-safe', '0', '-i', path.join(work, 'frames.ffconcat'),
    '-i', path.join(root, 'assets', 'sound.wav'), '-map', '0:v:0', '-map', '1:a:0',
    '-vf', `fps=${film.fps}:round=near,scale=in_range=full:out_range=limited,format=yuv420p`,
    '-frames:v', String(film.fps * film.duration),
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '17', '-c:a', 'aac', '-b:a', '112k',
    '-metadata', 'title=没到账｜第二集',
    '-metadata', 'comment=Original fictional screenlife story. Project asset credits accompany the film.',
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
