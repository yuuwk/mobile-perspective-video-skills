import { readFile, writeFile } from 'node:fs/promises';
import { story } from './story.mjs';

const frame = (seconds) => Math.round(seconds * story.fps);
const files = (name) => new URL(`../${name}`, import.meta.url);
const states = new Set([0]);
const sound = [...story.sound];
const record = (seconds, ...offsets) => {
  for (const offset of offsets.length ? offsets : [0]) states.add(frame(seconds) + offset);
};

const input = story.drafts.map((draft) => {
  const { start, text, writing, groups, send, erase, end, done, keep, alreadyOpen, pauseAfter, pause = 0 } = draft;
  if (groups.map(([part]) => part).join('') !== text) throw new Error(`Draft mismatch: ${text}`);
  const events = [];
  const pieces = groups.reduce((sum, [part, keys]) => sum + Math.min(keys?.length || 1, 7) + 1.8, 0);
  const typing = writing - pause;
  const openGap = alreadyOpen ? .09 : .22;
  const unit = (typing - openGap) / pieces;
  let cursor = start + openGap;
  let committed = '';
  let lastTap = -1;

  function add(at, content, raw, candidate, key, symbol = false) {
    const onset = frame(at);
    events.push({ frame: onset, text: content, raw, candidate, key, symbol });
    if (key && at - lastTap >= .105) {
      sound.push({ at, type: 'key', strength: key === 'candidate' ? .039 : .028 });
      lastTap = at;
    }
    record(at, 0, 3);
  }

  record(start, 0, 2, 4, 7);
  for (const [index, [part, keys]] of groups.entries()) {
    const direct = !keys;
    const count = direct ? 1 : Math.min(keys.length, 7);
    if (keys) {
      for (let i = 0; i < count; i++) {
        const length = Math.ceil((i + 1) * keys.length / count);
        add(cursor + unit * i, committed, keys.slice(0, length), length === keys.length ? part : '', keys[length - 1]);
      }
      cursor += unit * count + unit * .65;
    } else {
      cursor += unit;
    }
    committed += part;
    add(cursor, committed, '', keys ? part : '', keys ? 'candidate' : part, direct);
    cursor += unit * (direct ? 1.8 : 1.15);
    if (index === pauseAfter) cursor += pause;
  }
  record(start + writing);
  if (erase) {
    for (let length = text.length - 1; length >= 0; length--) {
      const at = erase + (text.length - 1 - length) * .072;
      add(at, text.slice(0, length), '', '', '⌫');
    }
  }
  if (send) {
    record(send - .12);
    record(send, 0, 3, 6, 8, 11);
    sound.push({ at: send - .10, type: 'send' });
  }
  const stop = keep
    ? story.drafts.find((next) => next.room === draft.room && next.start > start)?.start ?? send + .36
    : end ?? (send ? send + .36 : done + .28);
  if (!Number.isFinite(stop)) throw new Error(`Missing end of draft: ${text}`);
  record(stop, -6, -3, 0);
  return { room: draft.room, from: frame(start), full: frame(start + writing), until: frame(stop),
    send: send ? frame(send) : null, done: done ? frame(done) : null, erased: Boolean(erase),
    end: end ? frame(end) : null, kept: Boolean(keep), alreadyOpen: Boolean(alreadyOpen), events };
});

for (const view of story.views) {
  record(view.from);
  if (view.motion) record(view.from, 0, 2, 4, 6, 9);
  if (view.until) for (let i = 1; i < frame(view.until) - frame(view.from); i++) record(view.from, i);
  if (view.minimize) record(view.from, 2, 4, 6, 8, 10, 12);
  if (view.glide) for (let offset = 2; offset <= Math.ceil(view.glide * story.fps); offset += 2) record(view.from, offset);
  if (view.image === 'reveal') record(view.from, 9, 12, 16, 20, 25, 30, 34);
  if (view.refresh) record(view.from, 4, 8, 12, 16, 20);
  if (view.settleAt) for (let i = 2; i < frame(view.settleAt) - frame(view.from); i += 2) record(view.from, i);
  if (view.phase === 'result') record(view.from, 2, 4, 6, 9);
  if (view.entryAt) [...String(view.amount)].forEach((_, i) => record(view.entryAt + i * .20, 0, 3));
  if (view.digitAt) [...String(view.amount)].forEach((_, i) => record(view.digitAt + i * .20, 0, 3));
}
for (const rows of Object.values(story.chats)) for (const row of rows) {
  if (!row.historical) record(row.at, 0, 3, 6);
}
for (const item of story.notices) {
  record(item.at, 0, 2, 4, 6, 9, 12);
  record(item.hide, ...(item.dismiss ? [-11,-8,-6,-4,-2,0] : [-6,-3,0]));
}
for (const tap of story.cues) record(tap.at, 0, 2, 4, 6);
for (const key of story.calc) record(key.at, 0, 3);
for (const shot of story.screenshotCues) record(shot.at, 0, 2, 5, 8, 24, 28, 31);
const { start, expand, pause, collapse } = story.music;
for (let value = frame(start); value < frame(collapse + .3); value += 3) states.add(value);
for (const boundary of [expand, collapse]) {
  for (let offset = 0; offset <= 10; offset++) record(boundary, offset);
}
record(start);
record(pause);

const timeline = { ...story,
  views: story.views.map((item) => ({ ...item, frame: frame(item.from) })),
  chats: Object.fromEntries(Object.entries(story.chats).map(([name, rows]) => [
    name, rows.map((row) => ({ ...row, frame: frame(row.at) })),
  ])),
  input, sound: sound.sort((a, b) => a.at - b.at),
  captures: [...states].filter((value) => value >= 0 && value < frame(story.duration)).sort((a, b) => a - b),
};
delete timeline.drafts;

const base = await readFile(new URL('./template.html', import.meta.url), 'utf8');
await writeFile(files('index.html'), base.replaceAll('%%DURATION%%', String(story.duration))
  .replace('%%TIMELINE%%', JSON.stringify(timeline).replaceAll('<', '\\u003c')));
await writeFile(files('timeline.json'), JSON.stringify(timeline, null, 2) + '\n');
console.log(`${story.views.length} views, ${story.duration}s, ${timeline.captures.length} render states`);
