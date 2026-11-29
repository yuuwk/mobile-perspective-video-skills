(() => {
  const ASSET = 'assets/';
  const image = (path, classes = '', alt = '') => `<img src="${ASSET}${path}" class="${classes}" alt="${alt}">`;
  const icon = (name, classes = '') => image(`ui/system/${name}.png`, `icon ${classes}`);
  const mark = (name, classes = '') => image(`marks/${name}.png`, `app-mark ${classes}`);
  const { people, stickers, stickerShelves, dormName } = JSON.parse(document.getElementById('story').textContent);
  const names = Object.fromEntries(Object.entries(people).map(([key, person]) => [key, person.name]));
  names.dorm = dormName;
  const avatar = (name, classes = '') => image(`photos/${people[name].photo}`, `avatar ${classes}`);
  const groupAvatar = (members = ['xu','he','self','yang']) =>
    `<span class="group-avatar">${members.map((name) => avatar(name)).join('')}</span>`;
  const discoveryIcon = (key, classes = '') => image(`ui/discover/${key}.svg`, classes);
  const discoverGroups = [
    [['moments', '朋友圈', 'aperture']],
    [['channels', '视频号', 'clapperboard'], ['live', '直播', 'radio']],
    [['scan', '扫一扫', 'scan-line'], ['listen', '听一听', 'audio-lines']],
    [['read', '看一看', 'newspaper'], ['search', '搜一搜', 'scan-search']],
    [['nearby', '附近', 'map-pin']],
    [['shop', '购物', 'shopping-bag'], ['games', '游戏', 'gamepad-2']],
    [['mini', '小程序', 'blocks']],
  ];
  const cash = (amount) => Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const headline = '赌进去的钱，别再拿借来的钱补';
  const nav = (title, right = 'more', back = true) => `<div class="nav">
    ${back ? icon('back', 'nav-back') : '<span></span>'}
    <strong>${title}</strong>${right ? icon(right, 'nav-right') : '<span></span>'}</div>`;
  const shell = (kind, content) => `<section class="screen ${kind}">${content}</section>`;

  function lock(view) {
    return shell(`lock ${view.morning ? 'morning' : ''}`, `
      <div class="lock-clock"><div>${view.morning ? '11月13日 星期五' : '11月12日 星期四'}</div><time>${view.clock}</time></div>
      <div id="lock-banners"></div>
      <div class="lock-tools">${image('ui/native/lock-flashlight.png')}${image('ui/native/lock-camera.png')}</div>`);
  }

  function banner(notice) {
    const contact = notice.app === 'chat' && Object.keys(names).find((key) => names[key] === notice.owner);
    const identity = contact ? `<span class="app-mark notice-contact">${contact === 'dorm' ? groupAvatar() : avatar(contact)}
      ${mark('chat', 'notice-app-badge')}</span>` : mark(notice.app);
    return `<div class="notice notice-${notice.app}" data-at="${notice.at}" data-hide="${notice.hide}">
      ${identity}<div class="notice-copy"><strong>${notice.owner}</strong><p>${notice.body}</p></div><span>现在</span></div>`;
  }

  function chat(room, view) {
    const roomName = room === 'dorm' ? dormName + ' (4)' : names[room];
    return shell('chat-screen', `${nav(roomName)}
      <div id="thread" aria-label="${roomName}"><div id="messages"></div></div>
      <footer id="chat-dock">
        <div id="composer">
          ${image('ui/private/chat/voice.png', 'composer-button', '语音')}
          <div id="field"><div id="field-content"><span id="draft-text"></span><span id="draft-pinyin"></span><b class="caret" hidden></b></div>${image('ui/private/chat/mic.png', 'field-mic', '')}</div>
          ${image('ui/private/chat/emoji.png', 'composer-button', '表情')}
          ${image('ui/private/chat/plus.png', 'composer-button composer-add', '更多')}
          ${image('ui/private/chat/send.png', 'composer-send', '发送')}
        </div>
        ${view.sticker ? stickerPicker(view.sticker) : makeKeyboard()}
      </footer>`);
  }

  function stickerPicker(shelf) {
    const tabs = [['recent', '最近'], ['favorites', '收藏']];
    return `<div class="sticker-panel"><nav class="sticker-tabs">${image('ui/private/chat/emoji.png')}
      ${tabs.map(([key, label]) => `<span data-shelf="${key}" class="${shelf === key ? 'selected' : ''}">${label}</span>`).join('')}
      <b>${stickerShelves[shelf].length} 个表情</b></nav>
      <div class="sticker-grid">${stickerShelves[shelf].map((key) =>
        `<span data-sticker="${key}">${image(stickers[key].file, '', stickers[key].label)}</span>`).join('')}</div>
      </div>`;
  }

  function chatRow(row, group, received) {
    const outgoing = row.person === 'self';
    let body;
    if (row.type === 'image') body = image('photos/receipt.png', 'chat-receipt', '资金记录原图');
    else if (row.type === 'sticker') body = image(stickers[row.value].file, 'chat-sticker', stickers[row.value].label);
    else if (row.type === 'transfer') body = `<div class="chat-transfer${received ? ' received' : ''}">${image('ui/bank/transfer.png')}<div><strong>¥${cash(Number(row.value))}</strong><p>${received ? '已收款' : '杨森转给你'}</p></div><span>转账</span></div>`;
    else if (row.type === 'article') body = `<div class="news-link"><div>校园安全简讯</div><strong>${headline}</strong>${mark('news', 'news-mark')}</div>`;
    else body = `<div class="bubble">${row.value}</div>`;
    return `<div class="chat-row ${outgoing ? 'out' : ''}">${avatar(row.person)}
      <div class="chat-body">${group && !outgoing ? `<div class="sender">${names[row.person]}</div>` : ''}${body}</div></div>`;
  }

  function makeKeyboard() {
    const groups = {
      alpha: ['q w e r t y u i o p', 'a s d f g h j k l', '⇧ z x c v b n m ⌫', '123 🌐 空格 换行'],
      symbols: ['1 2 3 4 5 6 7 8 9 0', '， 。 ！ ？ 、 ： “ ” …', '拼音 - / @ % （ ） ⌫', '拼音 🌐 空格 换行'],
    };
    const render = (kind, rows) => `<div class="key-layout" data-layout="${kind}">${rows.map((row) =>
      `<div class="key-row">${row.split(' ').map((glyph) => {
        const special = ['⇧', '⌫', '123', '🌐', '换行', '拼音'].includes(glyph);
        const symbol = glyph === '🌐' ? image('ui/keyboard/language.png') : glyph === '⌫' ? image('ui/keyboard/backspace.png') : glyph;
        const previewsLetter = /^[a-z]$/.test(glyph);
        return `<span class="key ${special ? 'action' : ''} ${glyph === '空格' ? 'space' : ''}" data-key="${glyph}"${previewsLetter ? ' data-preview' : ''}>${symbol}</span>`;
      }).join('')}</div>`).join('')}</div>`;
    return `<div id="keyboard"><div class="suggestions"><span id="candidate"></span><span id="composition"></span></div>
      ${Object.entries(groups).map(([kind, rows]) => render(kind, rows)).join('')}</div>`;
  }

  function profile() {
    return shell('profile', `${nav('详细资料')}
      <div class="profile-top">${avatar('he')}<div><strong>贺明</strong><p>来自「${dormName}」</p></div></div>
      <div class="profile-link"><strong>朋友圈</strong>${image('photos/court.jpg')}${image('photos/receipt-crop.png')}${icon('back', 'next')}</div>
      <div class="profile-link chat-back">发消息</div>`);
  }

  function feed(view, timeline) {
    const post = ({ person, value, photo, time, compact, clue, likes = [], comments = [] }) =>
      `<div class="post${compact ? ' compact-post' : ''}${clue ? ' clue-post' : ''}" data-person="${person}">${avatar(person)}<div>
        <p class="author">${names[person]}</p><p class="post-caption">${value}</p>
        ${photo ? image(`photos/${photo}`, 'post-photo') : ''}
        <div class="post-meta"><span>${time}</span>${icon('more')}</div>
        ${likes.length || comments.length ? `<div class="post-social">
          ${likes.length ? `<div class="post-likes">${discoveryIcon('heart')}<span>${likes.join('、')}</span></div>` : ''}
          ${comments.length ? `<div class="post-comments">${comments.map(({by, reply, text}) =>
            `<p><b>${by}</b>${reply ? ` 回复 <b>${reply}</b>` : ''}：${text}</p>`).join('')}</div>` : ''}</div>` : ''}</div></div>`;
    return shell('feed', `${nav('朋友圈', 'camera')}<div class="feed-window"><div id="feed-scroll">
      <div class="feed-cover">${image('photos/feed-cover.jpg')}<div>周越${avatar('self')}</div></div>
      ${timeline.feed.map(post).join('')}
      </div></div>`);
  }

  function fullImage(view) {
    const crop = view.image === 'cropped';
    return shell('image-view', `<div class="image-top">${icon('close')}<span>1 / 1</span></div>
      <div id="receipt-stage">${image(crop ? 'photos/receipt-crop.png' : 'photos/receipt.png', 'receipt-large')}</div>
      <div class="image-bottom">${icon('more')}</div>`);
  }

  function bank(view, timeline) {
    const history = timeline.ledger.slice(0, view.transactions);
    let balance = 0;
    const statement = history.map((row) => ({ ...row, after: balance += row.amount })).reverse();
    const bankIcon = (key) => image(`ui/bank/${key}.png`);
    return shell('bank-screen', `${nav('账户明细')}
      <div class="balance-card"><div>${bankIcon('card')}<span>山屿银行借记卡&nbsp; (4826)</span></div>
        <label>可用余额 ${bankIcon('eye')}</label><strong><small>¥</small>${cash(balance)}</strong></div>
      <div class="statement-filters"><span>近一个月 ▾</span><span>全部收支 ▾</span><span>${bankIcon('filter')} 筛选</span></div>
      <div class="ledger-window"><div id="ledger-scroll">
        ${statement.map((row, index) => `${statement[index - 1]?.day === row.day ? '' : `<div class="ledger-date">${row.day}</div>`}
        <div class="transaction">
          <span class="transaction-icon ${row.amount > 0 ? 'credit' : ''}">${bankIcon(row.amount > 0 ? 'income' : 'expense')}</span>
          <div><strong>${row.who}</strong><p>${row.time} &nbsp; 人民币</p></div>
          <div class="transaction-amount"><b class="${row.amount > 0 ? 'credit' : ''}">${row.amount > 0 ? '+' : '−'}¥${cash(row.amount)}</b><p>余额 ¥${cash(row.after)}</p></div>
        </div>`).join('')}
      </div></div>`);
  }

  function notes(view) {
    const date = view.clock.startsWith('01:') ? '11月13日' : '11月12日';
    return shell('notes', `${nav('备忘录')}
      <div class="note-date">${date} ${view.clock}</div>
      <div class="note-heading" id="note-text">${view.note ?? ''}</div>
      ${view.noteBody ? `<p class="note-body">${view.noteBody}</p>` : ''}
      <div id="notes-keys">${makeKeyboard()}</div>`);
  }

  function call() {
    return shell('call-screen', `<div class="call-contact">${avatar('mom')}<strong>妈妈</strong><span>手机来电</span></div>
      <div class="call-actions">
        <div><i>${image('ui/private/call/end.png')}</i><span>拒接</span></div>
        <div><i>${image('ui/private/call/end.png')}</i><span>接听</span></div>
      </div>`);
  }

  function transferDetail(view) {
    const status = view.received ? '已收款' : '待收款';
    return shell('transfer-screen', `${nav('转账详情', '', true)}
      <div class="transfer-summary">
        ${view.received ? discoveryIcon('circle-check','transfer-icon') : image('ui/bank/transfer.png','transfer-icon')}
        <h1>${status}</h1><span>${names[view.person]}转给你</span><strong>¥${cash(view.amount)}</strong>
      </div>
      ${view.received ? '<p class="transfer-state">收款成功</p>' : '<div class="transfer-accept">确认收款</div>'}`);
  }

  const gameNav = (selected) => `<div class="game-tabs">${[['场次','discover'],['注单','search'],['资金','card'],['我的','self']].map(([label,key]) =>
    `<span class="${label === selected ? 'active' : ''}">${image(`ui/bank/${key}.png`)}${label}</span>`).join('')}</div>`;
  const gameHeading = (right = '') => `<div class="game-header">${mark('game')}<div><strong>回线</strong><span>快开场</span></div>${right}</div>`;
  const symbols = { small: '小', big: '大' };
  const roundLabel = (id) => String(id).padStart(3, '0');

  function game(view) {
    const waiting = view.phase === 'sealed';
    const result = view.phase === 'result';
    const blocked = view.phase === 'blocked';
    const status = waiting ? '已封盘' : result ? '已开奖' : '可下注';
    const win = view.returned > 0;
    const net = view.history.reduce((total, row) => total + row.returned - row.amount, 0);
    const summary = view.detail ?? (result
      ? (win ? `本轮返还 ¥${cash(view.returned)}` : '本轮返还 ¥0.00')
      : (waiting ? '本轮已封盘，金额已锁定' : '1–3 点为小　·　4–6 点为大'));
    const ledger = view.history.slice(-4).reverse();
    const picks = Object.entries(symbols).map(([key, symbol]) =>
      `<span data-pick="${key}" class="${view.pick === key ? 'selected' : ''}"><strong>${symbol}</strong><small>${key === 'small' ? '1–3 点' : '4–6 点'}</small></span>`).join('');
    const digits = [...'1234567890'].map((digit) => `<span data-digit="${digit}">${image(`ui/calculator/${digit}.png`, '', digit)}</span>`).join('');
    const betPanel = result || waiting
      ? `<div class="game-ticket"><span>已选 <b>${symbols[view.pick]}</b></span><span>本轮下注 <b>¥${cash(view.amount)}</b></span></div>`
      : `<div class="game-picks">${picks}</div><div class="game-amount"><span>本轮下注</span><strong id="bet-amount">¥ —</strong></div>
        ${view.entryAt ? `<div class="game-digits">${digits}</div>` : ''}
        <div class="game-confirm${blocked ? ' unavailable' : ''}">${blocked ? '余额不足，无法下注' : '确认下注'}</div>`;
    return shell('game-screen betting', `${gameHeading(`<span class="game-live">${status}</span>`)}
      <div class="round-meta"><span>骰子大小 · 第 ${roundLabel(view.id)} 轮</span><span>可用 <b>¥${cash(view.balance)}</b></span></div>
      <div class="game-arena ${view.phase}${win ? ' arena-win' : ''}">
        <span class="arena-label">${waiting ? '距离开奖' : result ? '开奖结果' : '骰子大小'}</span>
        <div class="game-draw">
          ${result ? image(`ui/dice/${view.face}-face.svg`, 'dice-face', String(view.face)) : ''}
          ${image('ui/dice/cup-render.png', result ? 'reveal-cup' : 'dice-cup', '骰盅')}
        </div>
        <strong id="draw-state">${waiting ? '' : result ? `${view.face} 点 · 开${symbols[view.outcome]} · ${win ? '已中' : '未中'}` : '请选择大小'}</strong>
        <p>${summary}</p>
      </div>
      <div class="game-bet">${betPanel}</div>
      ${ledger.length ? `<div class="game-round-log"><header><strong>近几轮</strong><span>本段净额 <b class="${net > 0 ? 'positive' : ''}">${net >= 0 ? '+' : '−'}¥${cash(net)}</b></span></header>
        <div class="game-log-row log-label"><span>轮次</span><span>下注</span><span>返还</span></div>
        ${ledger.map((row) => `<div class="game-log-row"><span>${roundLabel(row.id)}</span><span>¥${cash(row.amount)}</span>
          <span class="${row.returned ? 'positive' : ''}">¥${cash(row.returned)}</span></div>`).join('')}</div>` : ''}
      ${gameNav('场次')}`);
  }

  function funds(view) {
    const deposit = view.action === 'deposit';
    const credited = view.action === 'credited';
    return shell('game-screen funds-screen', `${gameHeading()}
      <div class="round-meta"><span>资金</span><span>账户余额 <b>¥${cash(view.balance)}</b></span></div>
      <div class="record-card">
        ${image(`ui/bank/${deposit ? 'income' : 'expense'}.png`, 'fund-graphic')}
        <span>${deposit ? '本次入金已到账' : credited ? '提现申请已提交' : '提现金额'}</span><strong><small>¥</small>${cash(view.amount)}</strong>
        <div class="record-state"><span>${deposit ? '付款方式' : '收款账户'}</span><span>银行卡 (4826)</span></div>
      </div>
      ${!deposit && !credited ? '<div class="game-confirm">确认提现</div>' : ''}
      ${gameNav('资金')}`);
  }

  function record(view) {
    return shell('game-screen record-screen', `${gameHeading(image('ui/bank/transfer.png','game-refresh','刷新'))}
      <div class="round-meta"><span>资金记录</span><span>提现明细</span></div>
      <div class="record-card"><span>提现申请</span><strong><small>¥</small>${cash(view.amount)}</strong>
        <div class="record-state"><span>状态</span><b>待审核</b></div>
        <div class="record-state"><span>申请时间</span><span>${view.applied}</span></div></div>
      ${view.refresh ? '<div class="refresh-status">↻</div>' : ''}
      ${gameNav('资金')}`);
  }

  function calculator() {
    const keys = [['⌫','delete'],['AC','clear'],['%','percent'],['÷','divide'],
      ['7','7'],['8','8'],['9','9'],['×','multiply'],['4','4'],['5','5'],['6','6'],['−','minus'],
      ['1','1'],['2','2'],['3','3'],['+','plus'],['±','sign'],['0','0'],['.','point'],['=','equals']];
    return shell('calculator', `<div class="calc-toolbar">${image('ui/calculator/history.png')}${image('ui/calculator/mode.png')}</div>
      <div class="math"><p id="formula"></p><strong id="number">0</strong></div>
      <div class="calc-grid">${keys.map(([key, file]) => `<div class="calc-key" data-calc="${key}">${image(`ui/calculator/${file}.png`, '', key)}</div>`).join('')}</div>`);
  }

  function tuition() {
    return shell('tuition', `${nav('学工平台')}
      <div class="tuition-header">${mark('school')}<div><strong>学生缴费</strong><span>2026—2027 学年</span></div></div>
      <div class="bill"><div><strong>住宿费</strong><span>待缴</span></div><p>应缴金额</p>
        <strong class="bill-amount"><small>¥</small>1,200.00</strong>
        <div class="bill-due"><span>开放缴费</span><span>11月13日 08:00</span></div></div>`);
  }

  function article() {
    return shell('article', `${nav('校园资讯', 'more')}
      <article><header>${mark('news')}<span>校园安全简讯</span><time>11月12日</time></header>
      <h1>${headline}</h1><p>已经动用生活费或向同学借钱的，先停止转账，保存账单和聊天记录，联系辅导员。</p></article>`);
  }

  const appNames = { chat: '微信', bank: '山屿银行', school: '学工平台', notes: '备忘录', calc: '计算器', browser: 'Safari 浏览器', news: '校园资讯', photos: '照片', calendar: '日历', maps: '地图', weather: '天气', clock: '时钟', phone: '电话', game: '回线' };
  const nativeApps = new Set(['notes','calc','photos','calendar','maps','weather','clock','browser','phone']);
  const appIcon = (app) => nativeApps.has(app) ? image(`ui/native/${app}.png`, 'app-mark') : mark(app);
  function home(view) {
    const tile = (app) => `<div data-app="${app}">${appIcon(app)}<span>${appNames[app]}</span></div>`;
    return shell('home', `<div class="app-grid">${['calendar','photos','weather','notes','calc','maps','clock','school','bank','news','game'].map(tile).join('')}</div>
      <div class="home-search">⌕ &nbsp;搜索</div>
      <div class="home-dock">${['phone', 'browser', 'chat', 'photos'].map((app) => `<span data-app="${app}">${appIcon(app)}</span>`).join('')}</div>
      ${view.minimize ? image(`switcher/${view.minimize}.jpg`, 'minimize-preview') : ''}`);
  }

  const messageTabs = (active) => `<nav class="message-tabs">${[['chat','微信'],['people','通讯录'],['discover','发现'],['self','我']].map(([key, label]) =>
    `<span class="${key === active ? 'selected' : ''}">${image(`ui/bank/${key}.png`)}<span>${label}</span></span>`).join('')}</nav>`;
  function inbox(view, timeline) {
    const mom = view.focus === 'evening' ? ['mom', '[表情]', '21:34'] : ['mom', '早上交完住宿费发我一声', '01:16', 2];
    const dorm = ['dorm', view.focus === 'evening' ? '周越：[表情]' : '许野：关了啊 明天别起不来', view.focus === 'evening' ? '21:35' : '22:16'];
    const he = ['he', '你门后那个就是', '昨天'];
    const xu = ['xu', '晚点路上听', '昨天'];
    const recent = [mom,dorm,he,xu];
    const rows = [...recent.map(([person, summary, time, unread]) => ({person, name:names[person], summary, time, unread})), ...timeline.listHistory];
    const rowAvatar = ({person, members, service}) => {
      if (person === 'dorm' || members) return groupAvatar(members);
      if (people[person]) return avatar(person);
      if (service) return `<span class="avatar service-avatar">${discoveryIcon(service)}</span>`;
      return mark(person, 'avatar');
    };
    return shell('inbox', `${nav('微信', 'plus', false)}<div class="inbox-search">${image('ui/bank/search.png')}搜索</div>
      <div class="inbox-list">${rows.map((row) => `<div data-room="${row.person}" class="inbox-row ${row.person === 'mom' ? 'pinned' : ''}">${rowAvatar(row)}
       ${row.unread ? `<b class="unread">${row.unread}</b>` : ''}<div><strong>${row.name}</strong><p>${row.summary}</p></div><time>${row.time}</time></div>`).join('')}</div>
      ${messageTabs('chat')}`);
  }

  function discover() {
    const groups = discoverGroups.map((group) => `<div class="discover-group">${group.map(([key, label, visual]) =>
      `<div class="discover-entry" data-entry="${key}">${discoveryIcon(visual,'entry-icon')}<span>${label}</span>
        ${key === 'moments' ? `<span class="moments-preview">${avatar('he')}</span>` : ''}
        ${icon('back','next')}</div>`).join('')}</div>`).join('');
    return shell('discover', `${nav('发现', '', false)}${groups}${messageTabs('discover')}`);
  }

  function switcher(view) {
    const slots = view.target ? [[view.fromApp,view.source],[view.toApp,view.target]] : [[view.fromApp,view.source]];
    return shell('switcher', `<div class="switcher-cards">${slots.map(([app, name], i) =>
      `<div class="switcher-app" data-card="${i}"><div>${appIcon(app)}${appNames[app]}</div>${image(`switcher/${name}.jpg`, 'app-preview')}</div>`).join('')}</div>`);
  }

  const views = { lock, mom: (view) => chat('mom', view), dorm: (view) => chat('dorm', view),
    he: (view) => chat('he', view), xu: (view) => chat('xu', view), yang: (view) => chat('yang', view),
    profile, feed, image: fullImage, bank, notes, call, transfer: transferDetail, game, funds, record, calc: calculator, tuition, article,
    home, inbox, discover, switcher, 'dismiss-app': switcher, black: () => shell('black', '') };
  const discoverAssets = [...discoverGroups.flat().map((row) => row[2]), 'heart', 'library-big', 'folder-open', 'package-check', 'circle-check'];
  window.phoneScreens = { views, chatRow, banner, discoverAssets };
})();
