(() => {
  const film = JSON.parse(document.getElementById('story').textContent);
  const { views, chatRow, banner, discoverAssets, attachmentItems, musicIsland, musicAssets } = window.phoneScreens;
  const root = document.getElementById('phone-film');
  const device = document.getElementById('device');
  const scene = document.getElementById('scene');
  const status = document.getElementById('status-bar');
  const clock = document.getElementById('clock');
  const topBanners = document.getElementById('banners');
  const touch = document.getElementById('touch');
  const gesture = document.querySelector('.gesture');
  const island = document.getElementById('island');
  const musicLayer = document.getElementById('music-island');
  musicLayer.innerHTML = musicIsland();
  const captureLayer = document.getElementById('capture-preview');
  const fps = film.fps;
  const verification = window.phoneVerifyAtlas;
  const faceSheets = [];
  async function loadImage(file) {
    const asset = new Image();
    asset.src = `assets/${file}`;
    try {
      await asset.decode();
    } catch {
      throw new Error(`Cannot decode ${asset.src}`);
    }
    return asset;
  }
  const secondsToFrame = (time) => Math.round(time * fps);
  const clamp = (value) => Math.max(0, Math.min(1, value));
  const ease = (value) => { const x = clamp(value); return x * x * (3 - 2 * x); };
  const select = (query) => scene.querySelector(query);
  const setText = (node, content) => {
    if (node && node.textContent !== content) node.textContent = content;
  };
  let shown;
  let threadState;
  let bannerState;
  let captureState;

  function readDraft(page, frame) {
    const input = film.input.findLast((item) => item.room === page && frame >= item.from && frame < item.until);
    if (!input) return null;
    const sent = input.send !== null && frame >= input.send;
    const step = sent ? null : input.events.findLast((event) => event.frame <= frame);
    const intro = input.alreadyOpen ? 1 : ease((frame - input.from + 1) / 8);
    const out = input.kept ? 1 : ease((input.until - frame) / 9);
    const closing = input.done !== null && frame >= input.done;
    return {
      ...step, sent, closing, lift: Math.round(intro * out * 540),
      sendPressed: input.send !== null && !sent && frame >= input.send - 4,
    };
  }

  function drawKeys(input, frame) {
    const keyboard = select('#keyboard');
    if (!keyboard) return;
    keyboard.hidden = !input?.lift;
    if (keyboard.hidden) return;
    for (const layout of keyboard.querySelectorAll('.key-layout')) {
      layout.hidden = layout.dataset.layout !== (input.symbol ? 'symbols' : 'alpha');
    }
    const tap = input.frame !== undefined && frame - input.frame < 3;
    setText(select('#candidate'), (tap || input.raw) ? input.candidate ?? '' : '');
    setText(select('#composition'), input.raw ?? '');
    select('#candidate')?.classList.toggle('pressed', tap && input.key === 'candidate');
    for (const key of keyboard.querySelectorAll('.key.pressed, .key[data-key]')) {
      key.classList.toggle('pressed', tap && key.dataset.key === input.key);
    }
  }

  function composer(view, frame) {
    const input = readDraft(view.page, frame);
    const text = input?.text ?? '';
    const raw = input?.raw ?? '';
    const expanded = view.attachments ? 515 : view.sticker ? (view.sticker === 'favorites' ? 768 : 603) : input?.lift ?? 0;
    const screen = select('.screen');
    screen.style.setProperty('--rise', `${expanded}px`);
    setText(select('#draft-text'), text);
    setText(select('#draft-pinyin'), raw);
    select('.caret').hidden = !input?.lift || input.sendPressed;
    select('.composer-send').hidden = !text && !raw;
    select('.composer-send').style.opacity = text ? '' : '.58';
    select('.composer-send').classList.toggle('pressed', Boolean(input?.sendPressed));
    select('.composer-add').hidden = Boolean(text || raw);
    select('.field-mic').hidden = Boolean(input?.lift || view.sticker || view.attachments);
    const contentHeight = select('#field-content').offsetHeight;
    screen.style.setProperty('--composer', `${Math.max(113, contentHeight + 52)}px`);
    drawKeys(input, frame);
  }

  function drawChat(view, frame) {
    const messages = film.chats[view.page].filter((entry) => entry.frame <= frame);
    const received = row => row.settled || row.settledAt != null && frame >= secondsToFrame(row.settledAt);
    const state = messages.length + '/' + messages.filter(row=>row.type === 'transfer' && received(row)).length;
    if (threadState !== state) {
      select('#messages').innerHTML = messages.map((row, index) => {
        let stamp = row.stamp ?? (index === 0 ? view.clock : '');
        if (view.yesterday && stamp === '21:34') stamp = '昨天 21:34';
        if (view.yesterday && stamp === '周四 18:47') stamp = '昨天 18:47';
        return (stamp ? `<div class="chat-time">${stamp}</div>` : '') + chatRow(row, view.page === 'dorm' || view.group, received(row));
      }).join('');
      threadState = state;
    }
    composer(view, frame);
    const thread = select('#thread');
    const card = thread.querySelector('.chat-row:last-child');
    const age = frame - (messages.at(-1)?.frame ?? -100);
    const maxScroll = Math.max(0, thread.scrollHeight - thread.clientHeight);
    if (card) {
      card.style.opacity = String(.77 + .23 * ease((age + 1) / 7));
      thread.scrollTop = Math.max(0, maxScroll - Math.min(card.offsetHeight, maxScroll) * (1 - ease((age + 1) / 7)));
    }
  }

  function drawBet(view, frame) {
    if (view.phase === 'sealed') {
      const remaining = Math.max(0, view.settleAt - frame / fps);
      const age = (frame - view.frame) / fps;
      const shake = Math.max(0, 1 - age / .93) + Math.max(0, 1 - remaining / .96) * .50;
      const wobble = Math.sin(age * 39) * shake;
      setText(select('#draw-state'), view.countdown ? `00:${String(Math.ceil(remaining)).padStart(2, '0')}` : '摇骰中');
      select('.dice-cup').style.transform = `translateX(${16 * wobble}px) rotate(${13 * wobble}deg)`;
    } else if (view.phase === 'result') {
      const flip = 1 - ease((frame - view.frame + 1) / 10);
      const face = select('.dice-face');
      face.style.transform = `translateY(${-22 * flip}px) rotate(${-22 * flip}deg) scale(${1 + .12 * flip})`;
      face.style.opacity = String(1 - .24 * flip);
      const cup = select('.reveal-cup');
      cup.hidden = flip === 0;
      cup.style.transform = `translateY(${-132 * (1 - flip)}px) rotate(${-12 * (1 - flip)}deg)`;
      cup.style.opacity = String(flip);
    } else if (view.entryAt) {
      const digits = String(view.amount);
      const age = frame - secondsToFrame(view.entryAt);
      const index = Math.floor(age / 6);
      const partial = digits.slice(0, Math.max(0, index + 1));
      setText(select('#bet-amount'), partial ? `¥ ${Number(partial).toLocaleString('en-US')}` : '¥ —');
      for (const key of scene.querySelectorAll('.game-digits [data-digit]')) {
        key.classList.toggle('pressed', age >= 0 && age % 6 < 3 && key.dataset.digit === digits[index]);
      }
    }
  }

  function drawOther(view, frame) {
    const age = frame - view.frame;
    if (view.page === 'feed' || view.page === 'camera-menu') {
      const initial = view.fromScroll ?? 0;
      const offset = initial + ((view.scroll ?? 0) - initial) * (view.glide ? ease(age / (view.glide * fps)) : 1);
      select('#feed-scroll').style.transform = `translateY(-${offset}px)`;
    } else if (view.page === 'bank' && view.ledger === 'earlier') {
      select('#ledger-scroll').style.transform = `translateY(-${315 * ease(age / (view.glide * fps))}px)`;
    } else if (view.page === 'notes') {
      const input = readDraft(view.page, frame);
      select('.screen').style.setProperty('--rise', `${input?.lift ?? 0}px`);
      if (!view.note) {
        const recent = film.input.findLast((item) => item.room === 'notes' && frame >= item.full && frame >= item.until);
        const content = input ? (input.text ?? '') + (input.raw ?? '') : recent?.events.at(-1)?.text ?? '';
        setText(select('#note-text'), content.replace('。', '。\n'));
      }
      drawKeys(input, frame);
    } else if (view.page === 'image' && view.image === 'reveal') {
      const fraction = ease((age - 12) / 18);
      const stage = select('#receipt-stage');
      stage.style.height = `${(548 + 242 * fraction) * stage.clientWidth / 900}px`;
    } else if (view.page === 'verify' && view.cameraStart !== undefined) {
      drawVerification(view, frame, age);
    } else if (view.page === 'clock-transition') {
      drawClockTransition(view, age);
    } else if (view.page === 'post-exclusions' && view.contactScroll) {
      select('.exclusions-list').scrollTop = view.contactScroll * ease(age / (view.glide * fps));
    } else if (view.page === 'camera' && view.stage !== 'review') {
      const elapsed = age / fps;
      const settle = view.stage === 'preview' ? 1 - ease(elapsed / 1.25) : 0;
      select('.camera-live-image').style.transform = `translate(${24 * settle}px,${-17 * settle}px) scale(${1 + .035 * settle})`;
      select('.camera-focus').style.opacity = view.stage === 'preview'
        ? String(ease((elapsed - .25) / .4) * (1 - ease((elapsed - 1.1) / .4))) : '0';
      select('.camera-flash').style.opacity = view.stage === 'flash' ? String(.74 * (1 - ease(age / 7))) : '0';
    } else if (view.page === 'call' && view.cracked) {
      const shake = Math.max(0, 1 - age / 10);
      select('.crack-overlay').style.transform = `translateX(${Math.sin(age * 1.9) * 33 * shake}px) scale(${1.08 + .09 * shake})`;
    } else if (view.page === 'support' || view.page === 'post-draft') {
      const input = readDraft(view.page, frame);
      select('.screen').style.setProperty('--rise', `${input?.lift ?? 0}px`);
      const post = view.page === 'post-draft';
      const draftStart = secondsToFrame(view.draftFrom ?? 0);
      const finalCaption = film.input.findLast(item => item.room === view.page && item.from >= draftStart && frame >= item.until)?.events.at(-1)?.text;
      setText(select(post ? '#post-text' : '#support-input'), input?.text ?? (post ? finalCaption ?? '' : ''));
      setText(select('#post-pinyin'), input?.raw ?? '');
      if (!post && input?.raw) setText(select('#support-input'), (input.text ?? '') + input.raw);
      const caret = select('.publication-field .caret');
      if (caret) caret.hidden = !input?.lift;
      drawKeys(input, frame);
    } else if (view.page === 'game') {
      drawBet(view, frame);
    } else if (view.page === 'record' && view.refresh) {
      select('.refresh-status').style.transform = `rotate(${age * 20}deg)`;
    } else if (view.page === 'switcher' || view.page === 'dismiss-app') {
      drawSwitcher(view, age);
    } else if (view.page === 'home' && view.minimize) {
      const asset = select('.minimize-preview');
      const scale = 1 - .855 * ease(age / 12);
      const icon = select(`[data-app="${view.launchIcon}"] img`);
      const shrink = ease(age / 12);
      const rect = icon.getBoundingClientRect();
      asset.style.transform = `translate(${(rect.x + rect.width / 2 - 540) * shrink}px, ${(rect.y + rect.height / 2 - 960) * shrink}px) scale(${scale})`;
      asset.style.opacity = String(1 - ease((age - 8) / 4));
      asset.hidden = age >= 12;
    } else if (view.page === 'calc') {
      const keys = film.calc.filter((entry) => frame >= secondsToFrame(entry.at));
      const expr = keys.map((entry) => entry.key).join('');
      const complete = expr.endsWith('=');
      const text = expr.replace(/(.)/g, (part) => ('+−='.includes(part) ? ` ${part} ` : part)).trim();
      setText(select('#formula'), complete ? text : text.replace(/\s*[^+−]*$/, ''));
      const lastEntry = expr.replace(/[+−]$/, '').match(/\d+$/)?.[0];
      setText(select('#number'), complete ? String(film.calcResult) : lastEntry ?? '0');
      const active = keys.at(-1);
      for (const key of scene.querySelectorAll('.calc-key')) {
        key.classList.toggle('pressed', Boolean(active && active.key === key.dataset.calc && frame - secondsToFrame(active.at) < 3));
      }
    } else if (view.page === 'loan' && view.digitAt) {
      const enteredFrames = frame - secondsToFrame(view.digitAt);
      const digitIndex = Math.floor(enteredFrames / 6);
      const amount = String(view.amount);
      const digits = amount.slice(0, Math.max(0, digitIndex + 1));
      setText(select('#loan-number'), digits ? '¥'+Number(digits).toLocaleString('en-US') : '¥');
      for (const key of scene.querySelectorAll('.loan-keys [data-key]')) {
        key.classList.toggle('pressed', enteredFrames >= 0 && enteredFrames % 6 < 3 && key.dataset.key === amount[digitIndex]);
      }
    } else if (view.page === 'payment' && view.phase === 'entry') {
      const consumed = Math.floor((frame - secondsToFrame(view.digitAt)) / 6) + 1;
      const digits = String(view.amount).slice(0, Math.max(0, consumed));
      setText(select('#pay-number'), '¥' + digits);
      const pressedAt = frame - secondsToFrame(view.digitAt) - (consumed - 1) * 6;
      for (const key of scene.querySelectorAll('.payment-keys .key')) {
        key.classList.toggle('pressed', consumed > 0 && consumed <= String(view.amount).length &&
          pressedAt >= 0 && pressedAt <= 2 && key.dataset.key === digits.at(-1));
      }
    }
  }

  function drawClockTransition(view, age) {
    const elapsed = age / fps;
    const fraction = ease((elapsed - .3) / 7.15);
    const date = new Date(Date.UTC(2026, 10, 13 + Math.round(30 * fraction)));
    const minutes = 21 * 60 + 18 + 1428 * fraction;
    const minuteOfDay = Math.floor(minutes) % 1440;
    const deviceTime = [Math.floor(minuteOfDay / 60), minuteOfDay % 60].map(value => String(value).padStart(2,'0')).join(':');
    setText(select('#clock-date'), `${date.getUTCMonth() + 1}月${date.getUTCDate()}日`);
    setText(clock, deviceTime);
    select('.dial-hour').style.transform = `rotate(${minutes / 2}deg)`;
    select('.dial-minute').style.transform = `rotate(${minutes * 6}deg)`;
    select('.dial-second').style.transform = `rotate(${3600 * fraction}deg)`;
    select('#clock-month-later').hidden = elapsed < 7.52;
  }

  function drawVerification(view, frame, age) {
    const { columns, rows, frameSize, count } = verification;
    const perSheet = columns * rows;
    const offset = (frame - secondsToFrame(view.cameraStart)) / fps;
    const index = Math.min(count - 1, Math.max(0, Math.round(offset * verification.fps)));
    const sheet = faceSheets[Math.floor(index / perSheet)];
    const tile = index % perSheet;
    const canvas = select('.verify-person');
    if (canvas.width !== frameSize) canvas.width = canvas.height = frameSize;
    if (sheet) {
      const x = tile % columns * frameSize;
      const y = Math.floor(tile / columns) * frameSize;
      canvas.getContext('2d', { alpha: false }).drawImage(sheet, x, y, frameSize, frameSize, 0, 0, frameSize, frameSize);
    }
    if (view.stage === 'scan') {
      const progress = clamp(age / ((view.until - view.from) * fps));
      select('.scan-pass').style.transform = `translateY(${42 + progress * 438}px)`;
    }
  }

  function drawSwitcher(view, age) {
    const fraction = clamp(age / Math.max(1, secondsToFrame(view.until) - view.frame));
    const lift = ease(fraction / .38);
    const source = select('[data-card="0"]');
    if (view.page === 'dismiss-app') {
      const dismiss = ease((fraction - .48) / .49);
      source.style.transform = `translateY(${-97 * lift - 1460 * dismiss}px) scale(${1.657 - .679 * lift})`;
      source.style.opacity = String(1 - .96 * dismiss);
      source.querySelector('div').style.opacity = String(lift * (1 - dismiss));
      return;
    }
    const slide = ease((fraction - .30) / .39);
    const zoom = ease((fraction - .74) / .25);
    source.style.transform = `translate(${-120 * lift - 540 * slide}px, ${-58 * lift}px) scale(${1.657 - .67 * lift})`;
    source.querySelector('div').style.opacity = String(lift);
    const target = select('[data-card="1"]');
    target.style.transform = `translate(${1070 - 1070 * slide}px, ${-58 * lift * (1 - zoom)}px) scale(${.987 + .67 * zoom})`;
    target.querySelector('div').style.opacity = String((1 - zoom) * lift);
  }

  function drawNotices(view, frame) {
    const layer = view.page === 'lock' ? select('#lock-banners') : topBanners;
    const placement = view.page === 'lock' ? 'lock' : 'banner';
    const messages = view.page === 'black' ? [] : film.notices.filter((entry) =>
      entry.placement === placement && frame >= secondsToFrame(entry.at) && frame < secondsToFrame(entry.hide));
    const key = `${view.frame}/${messages.map((row) => row.at).join('/')}`;
    if (bannerState !== key) {
      topBanners.innerHTML = '';
      layer.innerHTML = messages.map(banner).join('');
      bannerState = key;
    }
    [...layer.children].forEach((node, index) => {
      const message = messages[index];
      const age = frame - secondsToFrame(message.at);
      const entering = ease((age + 1) / 10);
      const staying = message.dismiss ? ease((secondsToFrame(message.hide) - frame) / 11) : 1;
      const offset = (placement === 'lock' ? 115 : -130) * (1 - entering * staying);
      node.style.opacity = String(entering * staying);
      node.style.transform = `translateY(${offset}px)`;
    });
  }

  function drawMusic(view, frame, snapshot) {
    const { start, pause, expand, collapse, length } = film.music;
    const now = frame / fps;
    const elapsed = Math.max(0, Math.min(now, pause) - start);
    const playing = now >= start && now < pause;
    const expansion = Math.min(ease((now - expand) / .32), 1 - ease((now - collapse) / .29));
    const expanded = now >= expand && now < collapse + .29;
    musicLayer.hidden = snapshot || !(playing || expanded);
    if (!musicLayer.hidden) {
      const width = 340 + (916 - 340) * expansion;
      musicLayer.style.setProperty('--island-width', `${width}px`);
      musicLayer.style.setProperty('--island-height', `${85 + 310 * expansion}px`);
      musicLayer.querySelector('.island-compact').style.opacity = String(1 - ease(expansion * 2.4));
      const panel = musicLayer.querySelector('.island-expanded');
      panel.hidden = !expanded;
      panel.style.opacity = String(ease((expansion - .28) / .72));
      [...musicLayer.querySelectorAll('.island-wave i')].forEach((bar, index) => {
        const amplitude = Math.abs(Math.sin(elapsed * (9 + index * 1.4) + index * 1.86));
        bar.style.height = `${4 + (playing ? amplitude * (index % 2 ? 31 : 22) : 0)}px`;
      });
    }
    const player = view.page === 'music' ? select('.music-player') : null;
    for (const surface of [musicLayer, player].filter(Boolean)) {
      surface.classList.toggle('playing', playing);
      surface.style.setProperty('--song-progress', `${elapsed / length * 100}%`);
      const format = (time) => `${Math.floor(time / 60)}:${String(Math.floor(time) % 60).padStart(2, '0')}`;
      setText(surface.querySelector('.song-elapsed'), format(elapsed));
      setText(surface.querySelector('.song-duration'), format(length));
      surface.querySelector('.play-control').ariaLabel = playing ? '暂停' : '播放';
    }
    if (player) {
      const needleAngle = -9 + 29 * ease(elapsed / .46);
      select('.music-disc').style.transform = `translateX(-50%) rotate(${elapsed * 14}deg)`;
      select('.music-needle').style.transform = `rotate(${needleAngle}deg)`;
    }
    return !musicLayer.hidden;
  }

  function drawFrame(frame, snapshot = false) {
    const view = film.views.findLast((item) => item.frame <= frame) ?? film.views[0];
    if (shown?.frame !== view.frame) {
      scene.innerHTML = views[view.page](view, film);
      shown = view;
      threadState = null;
      bannerState = null;
    }
    const dark = view.page === 'black';
    status.hidden = dark;
    gesture.hidden = dark;
    island.hidden = drawMusic(view, frame, snapshot) || dark || Boolean(film.chats[view.page])
      || view.page === 'switcher' || view.page === 'dismiss-app';
    status.style.setProperty('--charge', `${Math.round(42 - 14 * frame / (fps * film.duration))}px`);
    setText(clock, view.page === 'lock' ? '中国移动' : view.clock);
    const section = select('.screen');
    const phase = view.motion ? 1 - ease((frame - view.frame + 1) / 9) : 0;
    if (view.motion === 'launch') {
      const [x, y] = view.origin;
      section.style.transform = `translate(${(x - 540) * phase * .49}px, ${(y - 960) * phase * .49}px) scale(${1 - .46 * phase})`;
      section.style.borderRadius = `${phase * 56}px`;
    } else {
      section.style.transform = view.motion === 'push' || view.motion === 'back'
        ? `translateX(${(view.motion === 'push' ? 45 : -45) * phase}px)` : `scale(${1 + .021 * phase})`;
    }
    if (film.chats[view.page]) drawChat(view, frame);
    else drawOther(view, frame);
    drawNotices(view, frame);
    const shot = film.screenshotCues.find(event => {
      const age = frame - secondsToFrame(event.at);
      return age >= 0 && age < 31;
    });
    if (captureState !== shot?.item) {
      captureState = shot?.item;
      captureLayer.innerHTML = shot ? `<img src="assets/evidence/${shot.item}.jpg" alt="已截屏">` : '';
    }
    captureLayer.hidden = !shot;
    if (shot) {
      const age = frame - secondsToFrame(shot.at);
      captureLayer.style.setProperty('--flash', String(Math.max(0, 1 - age / 5) * .78));
      captureLayer.style.setProperty('--thumbnail', String(ease(age / 7) * ease((31 - age) / 7)));
    }

    const tap = film.cues.findLast((item) => frame >= secondsToFrame(item.at) && frame < secondsToFrame(item.at) + 6);
    const control = tap?.target ? root.querySelector(tap.target) : null;
    const rect = control?.getBoundingClientRect();
    const point = rect?.width ? [rect.x + rect.width / 2, rect.y + rect.height / 2] : tap?.target ? null : tap && [tap.x, tap.y];
    touch.hidden = !point || dark;
    if (point) {
      touch.style.left = `${point[0]}px`;
      touch.style.top = `${point[1]}px`;
      touch.style.opacity = String(.17 * (1 - ease((frame - secondsToFrame(tap.at)) / 6)));
    }
    root.dataset.currentPage = view.page;
    device.dataset.frame = String(frame);
    syncEffects(frame);
  }

  // 组件桥接：把页面里注册的动效统一钉在当前帧，保证逐帧截图可复现。
  // 1. CSS 动画（如 grain-overlay）：本工程自身不用 CSS 动画，全量同步是安全的。
  // 2. GSAP 组件时间轴：注册在 window.__timelines 里的非主时间轴（主时间轴 phone-film
  //    由渲染循环直接驱动，跳过以免循环）。
  // 组件都在页面加载时接好（见 assets/fx/README.md），列表首次调用时缓存一次；
  // 每帧重复调用 document.getAnimations() 会强制样式计算，整集多耗约 2 分钟。
  let fxAnimations = null;
  let fxTimelines = null;
  function syncEffects(frame) {
    if (fxAnimations === null) {
      fxAnimations = document.getAnimations();
      fxTimelines = Object.entries(window.__timelines ?? {})
        .filter(([name]) => name !== 'phone-film')
        .map(([, timeline]) => timeline);
    }
    for (const animation of fxAnimations) {
      animation.pause();
      animation.currentTime = (frame / fps) * 1000;
    }
    for (const timeline of fxTimelines) timeline.seek(frame / fps);
  }

  const cursor = { playhead: 0 };
  window.__timelines = window.__timelines || {};
  window.__timelines['phone-film'] = gsap.timeline({ paused: true })
    .to(cursor, { playhead: fps * film.duration, duration: film.duration, ease: 'none',
      onUpdate: () => drawFrame(Math.round(cursor.playhead)) });
  const files = [
    'photos/iphone15pro-blue-lock.jpg', 'photos/court.jpg', 'photos/receipt.png', 'photos/receipt-crop.png',
    ...Object.values(film.people).map((person) => `photos/${person.photo}`),
    'photos/feed-cover.jpg','photos/feed-record.jpg','photos/feed-flowers.jpg', 'photos/balcony-glass.jpg','photos/balcony-capture.jpg',
    ...film.monthPosts.flatMap(post => post.photo ? [`photos/${post.photo}`] : []),
    'photos/crack-overlay.png', 'photos/wallpaper.jpg', 'photos/peek.png', 'photos/hotpot.jpg','photos/new-sneakers-redacted.jpg',
    ...['bank', 'chat', 'school', 'news', 'game'].map((key) => `marks/${key}.png`),
    'marks/loan.png','marks/loan-second.png','ui/messaging/phone-record.png',
    film.music.cover, 'ui/music/app.svg', ...musicAssets.map(name => `ui/music/${name}`),
    ...['calc','notes','photos','calendar','maps','weather','phone','browser','clock','island','lock-flashlight','lock-camera']
      .map((key) => `ui/native/${key}.png`),
    ...['card','eye','income','expense','filter','chat','people','discover','self','scan','search','transfer']
      .map((key) => `ui/bank/${key}.png`),
    'ui/bank/card-face.jpg','ui/bank/refresh.png',
    ...['delete','clear','percent','divide','multiply','minus','plus','sign','point','equals','history','mode', ...Array.from({length:10}, (_, i) => i)]
      .map((key)=>`ui/calculator/${key}.png`),
    ...Object.values(film.stickers).map((sticker) => sticker.file),
    ...discoverAssets.map((item) => `ui/discover/${item}.svg`),
    ...attachmentItems.map(([key]) => `ui/private/attachments/${key}.png`),
    ...[1,2,3,4,5,6].map((number) => `ui/dice/${number}-face.svg`), 'ui/dice/cup-render.png',
    ...['back', 'more', 'close', 'camera', 'flashlight', 'plus'].map((key) => `ui/system/${key}.png`),
    ...['voice', 'mic', 'emoji', 'plus', 'send'].map((key) => `ui/private/chat/${key}.png`),
    ...['received-surface', 'sent-surface', 'received-tail', 'sent-tail'].map((key) => `ui/private/bubbles/${key}-dark.png`),
    'ui/private/keyboard/dark-keycap.png', 'ui/private/call/end.png',
    'ui/keyboard/backspace.png', 'ui/keyboard/language.png',
  ];
  window.phoneFilm = film;
  window.drawPhoneFrame = drawFrame;
  window.phoneReady = Promise.all([
    document.fonts.load('550 42px Noto', '妈妈周越贺明许野收到待审核'),
    document.fonts.load('600 35px Inter'),
    ...files.map(loadImage),
  ]).then(async () => {
    for (const file of verification.sheets) faceSheets.push(await loadImage(file));
    drawFrame(0);
  });
  drawFrame(0);
})();
