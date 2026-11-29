(() => {
  const ASSET = 'assets/';
  const image = (path, classes = '', alt = '') => `<img src="${ASSET}${path}" class="${classes}" alt="${alt}">`;
  const icon = (name, classes = '') => image(`ui/system/${name}.png`, `icon ${classes}`);
  const mark = (name, classes = '') => image(`marks/${name}.png`, `app-mark ${classes}`);
  const { people, stickers, stickerShelves, dormName, className, contactSections, music } = JSON.parse(document.getElementById('story').textContent);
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
  const withdrawalHeadline = '提现要先交钱？别转';
  const nav = (title, right = 'more', back = true) => `<div class="nav">
    ${back ? icon('back', 'nav-back') : '<span></span>'}
    <strong>${title}</strong>${right ? icon(right, 'nav-right') : '<span></span>'}</div>`;
  const shell = (kind, content) => `<section class="screen ${kind}">${content}</section>`;

  function lock(view) {
    return shell(`lock ${view.morning ? 'morning' : ''}`, `
      <div class="lock-clock"><div>${view.date ?? (view.morning ? '11月13日 星期五' : '11月12日 星期四')}</div><time>${view.clock}</time></div>
      <div id="lock-banners"></div>
      <div class="lock-tools">${image('ui/native/lock-flashlight.png')}${image('ui/native/lock-camera.png')}</div>`);
  }

  function banner(notice) {
    const contact = notice.app === 'chat' && (notice.group ? 'dorm' : Object.keys(names).find((key) => names[key] === notice.owner));
    const identity = contact || notice.members ? `<span class="app-mark notice-contact">${notice.members || contact === 'dorm' ? groupAvatar(notice.members) : avatar(contact)}
      ${mark('chat', 'notice-app-badge')}</span>` : mark(notice.app === 'pay' ? 'chat' : notice.app);
    return `<div class="notice notice-${notice.app}" data-at="${notice.at}" data-hide="${notice.hide}">
      ${identity}<div class="notice-copy"><strong>${notice.owner}</strong><p>${notice.body}</p></div><span>现在</span></div>`;
  }

  function chat(room, view) {
    const roomName = room === 'dorm' ? dormName + ' (4)' : room === 'class' ? className + ' (38)' : names[room];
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
        ${view.attachments ? attachments() : view.sticker ? stickerPicker(view.sticker) : makeKeyboard()}
      </footer>`);
  }

  const attachmentItems = [['album','相册'],['camera','拍摄'],['video','视频通话'],['location','位置'],
    ['packet','红包'],['gift','礼物'],['transfer','转账'],['bookmark','收藏']];
  function attachments() {
    return `<div class="attachment-panel">${attachmentItems.map(([key,label]) =>
      `<div class="${key === 'transfer' ? 'send-transfer' : ''}"><i>${image(`ui/private/attachments/${key}.png`)}</i><span>${label}</span></div>`).join('')}</div>`;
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
    else if (row.type === 'missed') body = `<div class="bubble missed-call">${image('ui/messaging/phone-record.png')}${row.value}</div>`;
    else if (row.type === 'transfer') body = `<div class="chat-transfer${received ? ' received' : ''}">${image('ui/bank/transfer.png')}<div><strong>¥${cash(Number(row.value))}</strong><p>${received ? '已收款' : outgoing ? '待对方收款' : names[row.person] + '转给你'}</p></div><span>转账</span></div>`;
    else if (row.type === 'article') body = `<div class="news-link"><div>校园安全简讯</div><strong>${row.value === 'campus-alert' ? withdrawalHeadline : headline}</strong>${mark('news', 'news-mark')}</div>`;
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

  function profile(view) {
    return shell('profile', `${nav('详细资料')}
      <div class="profile-top">${avatar('he')}<div><strong>贺明</strong><p>来自「${dormName}」</p></div></div>
      <div class="profile-link"><strong>朋友圈</strong>${image('photos/court.jpg')}${view.withdrawn ? '' : image('photos/receipt-crop.png')}${icon('back', 'next')}</div>
      <div class="profile-link chat-back">发消息</div>`);
  }

  function feed(view, timeline) {
    const post = ({ person, value, photo, time, compact, clue, privateTo, likes = [], comments = [] }) =>
      `<div class="post${compact ? ' compact-post' : ''}${clue ? ' clue-post' : ''}" data-person="${person}">${avatar(person)}<div>
        <p class="author">${names[person]}</p><p class="post-caption">${value}</p>
        ${photo ? image(`photos/${photo}`, 'post-photo') : ''}
        <div class="post-meta"><span>${time}${privateTo ? `<small class="post-private">${privateTo}</small>` : ''}</span>${icon('more')}</div>
        ${likes.length || comments.length ? `<div class="post-social">
          ${likes.length ? `<div class="post-likes">${discoveryIcon('heart')}<span>${likes.join('、')}</span></div>` : ''}
          ${comments.length ? `<div class="post-comments">${comments.map(({by, reply, text}) =>
            `<p><b>${by}</b>${reply ? ` 回复 <b>${reply}</b>` : ''}：${text}</p>`).join('')}</div>` : ''}</div>` : ''}</div></div>`;
    const prior = view.withdrawn
      ? timeline.feed.filter(row => !row.clue).map(row => ({ ...row, time: '昨天' }))
      : timeline.feed;
    const responses = [
      {by:'贺明',text:'越哥真舍得，这双我收藏夹躺半年了'},
      {by:'许野',text:'上脚图记得发，太帅了'},
      {by:'阿哲',text:'今晚又吃又买，越哥排面'},
    ];
    const reactionCount = view.lateMonth ? responses.length : view.reactions ?? 0;
    const shoePost = {person:'self', value:'这双总算拿下了', photo:'new-sneakers-redacted.jpg',
      time:view.lateMonth ? '11月13日' : view.clock === '21:18' ? '6分钟前' : '刚刚',
      privateTo:'妈妈、爸爸不可见', likes:['贺明','许野','阿哲'].slice(0,reactionCount), comments:responses.slice(0,reactionCount)};
    const [hour, minute] = view.clock.split(':').map(Number);
    const ageText = ({date, minute: postedAt}) => {
      if (postedAt === undefined) return date;
      const age = Math.max(0, hour * 60 + minute - postedAt);
      return age === 0 ? '刚刚' : age < 60 ? `${age}分钟前` : `${Math.floor(age / 60)}小时前`;
    };
    const posts = view.lateMonth
      ? [...timeline.monthPosts.map(post => ({...post, time:ageText(post)})), shoePost, ...prior] : [...prior];
    if (view.posted) {
      posts.unshift(view.item === 'shoe'
        ? shoePost : {person:'self', value:'阳台的风好冷', photo:'balcony-capture.jpg', time:'刚刚'});
    }
    return shell(view.cameraMenu ? 'feed camera-entry' : 'feed', `${nav('朋友圈', 'camera')}<div class="feed-window"><div id="feed-scroll">
      <div class="feed-cover">${image('photos/feed-cover.jpg')}<div>周越${avatar('self')}</div></div>
      ${posts.map(post).join('')}
      </div></div>${view.cameraMenu ? cameraSheet() : ''}`);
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
    const date = view.date ?? (view.clock.startsWith('01:') ? '11月13日' : '11月12日');
    return shell('notes', `${nav('备忘录')}
      <div class="note-date">${date} ${view.clock}</div>
      <div class="note-heading" id="note-text">${view.note ?? ''}</div>
      ${view.noteBody ? `<p class="note-body">${view.noteBody}</p>` : ''}
      <div id="notes-keys">${makeKeyboard()}</div>`);
  }

  function call(view) {
    return shell(`call-screen${view.cracked ? ' cracked-call' : ''}`,
      `<div class="call-contact">${view.fromName ? image('ui/native/phone.png','avatar') : avatar('mom')}
      <strong>${view.fromName ?? '妈妈'}</strong><span>${view.detail ?? '手机来电'}</span></div>
      <div class="call-actions">
        <div><i>${image('ui/private/call/end.png')}</i><span>拒接</span></div>
        <div><i>${image('ui/private/call/end.png')}</i><span>接听</span></div>
      </div>${view.cracked ? image('photos/crack-overlay.png','crack-overlay') : ''}`);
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
      ? `<div class="game-ticket"><span class="ticket-choice">本轮押注 <b>${symbols[view.pick]}</b></span><span>金额 <b>¥${cash(view.amount)}</b></span></div>`
      : `<div class="game-picks">${picks}</div><div class="game-amount"><span>本轮下注</span><strong id="bet-amount">¥ —</strong></div>
        ${view.entryAt ? `<div class="game-digits">${digits}</div>` : ''}
        <div class="game-confirm${blocked ? ' unavailable' : ''}">${blocked ? '余额不足，无法下注' : '确认下注'}</div>`;
    return shell('game-screen betting', `${gameHeading(`<span class="game-live">${status}</span>`)}
      <div class="round-meta"><span>骰子大小 · 第 ${roundLabel(view.id)} 轮</span><span>可用 <b>¥${cash(view.balance)}</b></span></div>
      <div class="game-arena ${view.phase}${win ? ' arena-win' : ''}">
        <span class="arena-label">${waiting ? (view.countdown ? '距离开奖' : '待开奖') : result ? '开奖结果' : '骰子大小'}</span>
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
    const entering = view.action === 'deposit-entry';
    const credited = view.action === 'credited';
    return shell('game-screen funds-screen', `${gameHeading()}
      <div class="round-meta"><span>资金</span><span>账户余额 <b>¥${cash(view.balance)}</b></span></div>
      <div class="record-card">
        ${image(`ui/bank/${deposit || entering ? 'income' : 'expense'}.png`, 'fund-graphic')}
        <span>${entering ? '转入金额' : deposit ? '本次入金已到账' : credited ? '提现申请已提交' : '提现金额'}</span><strong><small>¥</small>${cash(view.amount)}</strong>
        <div class="record-state"><span>${deposit || entering ? '付款方式' : '收款账户'}</span><span>银行卡 (4826)</span></div>
        ${view.net ? `<div class="record-state"><span>本次净赚</span><b>+¥${cash(view.net)}</b></div>` : ''}
      </div>
      ${!deposit && !credited ? `<div class="game-confirm">${entering ? '确认转入' : '确认提现'}</div>` : ''}
      ${gameNav('资金')}`);
  }

  function record(view) {
    return shell('game-screen record-screen', `${gameHeading(image('ui/bank/transfer.png','game-refresh','刷新'))}
      <div class="round-meta"><span>资金记录</span><span>提现明细</span></div>
      <div class="record-card"><span>提现申请</span><strong><small>¥</small>${cash(view.amount)}</strong>
        <div class="record-state"><span>状态</span><b>${view.status ?? '待审核'}</b></div>
        <div class="record-state"><span>申请时间</span><span>${view.applied}</span></div></div>
      ${view.refresh ? '<div class="refresh-status">↻</div>' : ''}
      ${view.help ? '<div class="record-help">提现遇到问题？　联系在线客服</div>' : ''}
      ${gameNav('资金')}`);
  }

  function support(view) {
    return shell('game-screen support-screen', `${nav('在线客服')}
      <div class="support-session">${mark('game')}<div><strong>回线资金客服</strong><span>提现咨询</span></div></div>
      <p class="support-time">${view.clock}</p>
      <div class="support-self"><span>咨询订单 · 03:37</span><strong>提现未到账 · ¥1,400.00</strong></div>
      <div class="support-bubble">您好，正在查询您的提现记录</div>
      ${view.demand ? '<div class="support-bubble">这笔提现需单独支付 ¥1,000 保证金，支付后才会放款</div>' : ''}
      ${view.asked ? '<div class="support-self">能从那1400里面扣吗</div>' : ''}
      ${view.followup ? '<div class="support-bubble">待审核金额不能抵扣，保证金需要另付</div>' : ''}
      ${view.refundable ? '<div class="support-bubble">保证金一个月后原路退回</div><div class="guarantee-open">查看保证金订单</div>' : ''}
      <div class="support-bottom"><div class="support-compose">${image('ui/private/chat/voice.png')}
      <span id="support-input"></span>${image('ui/private/chat/plus.png')}</div>${makeKeyboard()}</div>`);
  }

  function payment(view) {
    const { amount, phase } = view;
    const detail = phase === 'entry' ? `<div class="pay-entry"><span>转账金额</span><strong id="pay-number">¥</strong></div>
      <div class="payment-keys">${[1,2,3,4,5,6,7,8,9,0].map(number=>
        `<span class="key" data-key="${number}">${number}</span>`).join('')}</div>` :
      `<div class="pay-total"><span>${phase==='confirm' ? '转账金额' : '转账已发出'}</span><strong>¥${cash(amount)}</strong></div>`;
    return shell('transfer-screen payment', `${nav(phase==='sent' ? '转账详情' : '转账','',true)}
      <div class="pay-person">${avatar('yang')}<strong>转给杨森</strong></div>${detail}
      ${phase==='entry' ? '<div class="payment-confirm">转账</div>' : phase==='confirm'
        ? `<p class="pay-method">付款方式　${view.cash ? '山屿银行借记卡 (4826)' : '零钱 (¥' + cash(amount) + ')'}</p>
          <div class="payment-confirm">确认支付</div>${view.cancellable ? '<div class="payment-cancel">取消</div>' : ''}`
        : '<p class="transfer-state">等待对方收款</p>'}`);
  }

  function calculator() {
    const keys = [['⌫','delete'],['AC','clear'],['%','percent'],['÷','divide'],
      ['7','7'],['8','8'],['9','9'],['×','multiply'],['4','4'],['5','5'],['6','6'],['−','minus'],
      ['1','1'],['2','2'],['3','3'],['+','plus'],['±','sign'],['0','0'],['.','point'],['=','equals']];
    return shell('calculator', `<div class="calc-toolbar">${image('ui/calculator/history.png')}${image('ui/calculator/mode.png')}</div>
      <div class="math"><p id="formula"></p><strong id="number">0</strong></div>
      <div class="calc-grid">${keys.map(([key, file]) => `<div class="calc-key" data-calc="${key}">${image(`ui/calculator/${file}.png`, '', key)}</div>`).join('')}</div>`);
  }

  function tuition(view) {
    return shell('tuition', `${nav('学工平台')}
      <div class="tuition-header">${mark('school')}<div><strong>学生缴费</strong><span>2026—2027 学年</span></div></div>
      <div class="bill"><div><strong>住宿费</strong><span>待缴</span></div><p>应缴金额</p>
        <strong class="bill-amount"><small>¥</small>1,200.00</strong>
        <div class="bill-due"><span>开放缴费</span><span>11月13日 08:00</span></div></div>
      ${view.help ? '<div class="school-apply">申请缓缴</div>' : ''}`);
  }

  function extension(view) {
    if (view.phase === 'sent') return shell('tuition', `${nav('缓缴申请','',true)}
      <div class="school-confirm">${discoveryIcon('circle-check')}<strong>申请已提交</strong><p>住宿费 ¥1,200.00</p><p>待辅导员确认</p></div>`);
    return shell('tuition', `${nav('缓缴申请','',true)}
      <div class="school-form"><div><span>费用项目</span><strong>住宿费</strong></div>
        <div><span>待缴金额</span><strong>¥1,200.00</strong></div>
        <div class="school-reason"><span>申请原因</span><strong>${view.phase === 'fill' ? '请选择' : '生活费暂时周转不开'}</strong></div></div>
      <div class="school-apply${view.phase === 'fill' ? ' inactive' : ''}">提交申请</div>`);
  }

  const evidenceLabels = {withdrawal:'提现待审核',support:'客服消息',original:'0472 原图',ledger:'银行流水'};
  function evidence() {
    return shell('evidence', `${nav('照片','',true)}
      <div class="evidence-title"><strong>截图</strong><span>今天 · 4 张</span></div>
      <div class="evidence-grid">${Object.entries(evidenceLabels).map(([item,label]) =>
        `<div class="evidence-thumb" data-item="${item}">${image(`evidence/${item}.jpg`,'',label)}<p>${label}</p></div>`).join('')}</div>`);
  }
  function evidenceImage(view) {
    return shell('evidence', `${nav(evidenceLabels[view.item],'',true)}${image(`evidence/${view.item}.jpg`,'evidence-full',evidenceLabels[view.item])}`);
  }

  function article(view) {
    const withdrawal = view.edition === 'withdrawal';
    return shell('article', `${nav('校园资讯', 'more')}
      <article><header>${mark('news')}<span>校园安全简讯</span><time>${withdrawal ? '11月13日' : '11月12日'}</time></header>
      <h1>${withdrawal ? withdrawalHeadline : headline}</h1>
      <p>${withdrawal ? '群里晒的提现截图，可能只拍了半张。碰到客服催交核验金，先留好订单、聊天和银行流水。'
        : '已经动用生活费或向同学借钱的，先停止转账，保存账单和聊天记录，联系辅导员。'}</p></article>`);
  }

  const appNames = { chat: '微信', bank: '山屿银行', school: '学工平台', notes: '备忘录', calc: '计算器', browser: 'Safari 浏览器', news: '校园资讯', photos: '照片', calendar: '日历', maps: '地图', weather: '天气', clock: '时钟', phone: '电话', game: '回线', loan: '栖云借款', 'loan-second': '白栎周转', music:'云岛音乐' };
  const nativeApps = new Set(['notes','calc','photos','calendar','maps','weather','clock','browser','phone']);
  const appIcon = (app) => app === 'music' ? image('ui/music/app.svg', 'app-mark')
    : nativeApps.has(app) ? image(`ui/native/${app}.png`, 'app-mark') : mark(app);
  function home(view) {
    const tile = (app) => `<div data-app="${app}">${app === 'calendar'
      ? `<span class="calendar-icon">${appIcon(app)}<time datetime="2026-${view.monthLater ? '12' : '11'}-13"><small>${view.monthLater ? '周日' : '周五'}</small><b>13</b></time></span>`
      : appIcon(app)}<span>${appNames[app]}</span></div>`;
    const apps = ['calendar','photos','weather','notes','calc','maps','clock','school','bank','news'];
    if (!view.removed) apps.push('game');
    apps.push('music','loan','loan-second');
    const details = view.remove === 'menu'
      ? '<div class="app-menu" data-layout-allow-overlap><div>分享 App</div><div class="remove-app">移除 App</div></div>'
      : view.remove === 'confirm' ? '<div class="app-confirm" role="dialog" aria-modal="true" data-layout-allow-overlap><strong>移除“回线”？</strong><p>你可以将 App 从主屏幕移除，或删除 App</p><div class="remove-app">删除 App</div><div>从主屏幕移除</div><div>取消</div></div>' : '';
    return shell('home', `<div class="app-grid">${apps.map(tile).join('')}</div>
      ${view.remove ? `<div class="app-shade"></div>${details}` : ''}
      <div class="home-search">⌕ &nbsp;搜索</div>
      <div class="home-dock">${['phone', 'browser', 'chat', 'photos'].map((app) => `<span data-app="${app}">${appIcon(app)}</span>`).join('')}</div>
      ${view.minimize ? image(`switcher/${view.minimize}.jpg`, 'minimize-preview') : ''}`);
  }

  const musicAssets = ['play.svg','pause.svg','skip-back.svg','skip-forward.svg','ellipsis.svg',
    'needle.png','vinyl.png','replay.png','previous.png','start.png','next.png','queue.png',
    'like.png','light.png','info.png','options.png','down.png'];
  const musicIcon = (name, classes = '') => image(`ui/music/${name}.svg`, `music-icon ${classes}`);
  const musicCutout = (name, classes = '') => image(`ui/music/${name}.png`, `music-cutout ${classes}`);
  const cover = (classes = '') => image(music.cover, classes, '唱片封面');
  const playControl = (fromReference = false) => `<button type="button" class="play-control" aria-label="播放">${fromReference
    ? musicCutout('start','play-icon') : musicIcon('play','play-icon')}${musicIcon('pause','pause-icon')}</button>`;
  const musicProgress = () => `<div class="music-progress"><time class="song-elapsed">0:00</time>
    <span class="song-track"><i></i></span><time class="song-duration">2:38</time></div>`;
  function musicScreen(view) {
    if (view.stage === 'recent') {
      const history = [
        ['一号公路','午后电台','wallpaper.jpg'],
        ['无风的球场','南门乐队','court.jpg'],
        ['花开得很慢','许小禾','feed-flowers.jpg'],
        ['晚课之后','西区散步','december-cat.jpg'],
      ];
      return shell('music-screen music-library', `${nav(appNames.music, 'more', false)}
        <div class="music-search">${image('ui/bank/search.png')}搜索歌曲、歌手</div>
        <article><h1>最近播放</h1><div class="music-list-heading"><b>歌曲</b><span>歌单</span><span>播客</span></div>
        <div class="music-track">${cover()}<div><strong>${music.title}</strong><span>${music.artist}</span></div>${musicIcon('ellipsis')}</div>
        ${history.map(([title,artist,photo]) => `<div class="music-history-row">${image(`photos/${photo}`)}<div><strong>${title}</strong><span>${artist}</span></div>${musicIcon('ellipsis')}</div>`).join('')}
        </article><div class="music-mini">${cover()}<div><strong>${music.title}</strong><span>${music.artist}</span></div>
          ${musicCutout('start')}${musicCutout('queue')}</div>
        <div class="music-library-footer"><span>发现</span><span>收藏</span><b>我的音乐</b></div>`);
    }
    return shell('music-screen music-player', `<div class="music-player-header">
      ${musicCutout('down')}<span>正在播放</span>${icon('more')}</div>
      <div class="music-disc">${cover()}${musicCutout('vinyl')}</div>
      ${musicCutout('needle','music-needle')}
      <div class="music-title"><div><h1>${music.title}</h1><p>${music.artist}</p></div>${musicCutout('like')}</div>
      ${musicProgress()}
      <div class="music-main-controls">${musicCutout('replay')}${musicCutout('previous')}${playControl(true)}
        ${musicCutout('next')}${musicCutout('queue')}</div>
      <div class="music-player-tools">${musicCutout('light')}<span>歌词</span>${musicCutout('info')}${musicCutout('options')}</div>`);
  }
  function musicIsland() {
    return `<div class="island-compact">${cover()}<div class="island-wave">${'<i></i>'.repeat(6)}</div></div>
      <div class="island-expanded"><div class="island-track">${cover()}<div><strong>${music.title}</strong><span>${music.artist}</span></div></div>
      ${musicProgress()}<div class="island-controls">${musicIcon('skip-back')}${playControl()}${musicIcon('skip-forward')}</div></div>`;
  }

  const messageTabs = (active) => `<nav class="message-tabs">${[['chat','微信'],['people','通讯录'],['discover','发现'],['self','我']].map(([key, label]) =>
    `<span class="${key}-tab${key === active ? ' selected' : ''}">${image(`ui/bank/${key}.png`)}<span>${label}</span></span>`).join('')}</nav>`;
  function inbox(view, timeline) {
    const recency = ['mom','yang','he','dorm','xu','dad','tutor'].flatMap(person => {
      const available = timeline.chats[person].filter(row => row.at <= view.from);
      const last = available.at(-1);
      if (!last) return [];
      const stamp = available.findLast(row => row.stamp)?.stamp ?? '昨天';
      const time = !view.lateMonth ? stamp : stamp.startsWith('12月13日 ') ? stamp.slice(7)
        : stamp.match(/^\d+月\d+日/)?.[0] ?? '11月13日';
      const label = {sticker:'[表情]',image:'[图片]',transfer:'[转账]',missed:'[未接来电]'}[last.type] ?? last.value;
      return [{person, time, name:names[person], rank:last.at, summary:`${person === 'dorm' ? names[last.person] + '：' : ''}${label}` }];
    }).sort((a,b) => a.person === 'mom' ? -1 : b.person === 'mom' ? 1 : b.rank - a.rank);
    const prior = timeline.listHistory.filter(row => !recency.some(item => item.person === row.person));
    const rows = [...recency, ...prior.map(row => view.lateMonth ? {...row, time:'11月13日'} : row)];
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

  function verify(view) {
    const done = view.stage === 'complete';
    const instruction = {
      align: ['请将面部对准取景框', '正视前置摄像头', '前置摄像头已开启'],
      blink: ['请眨一下眼', '脸部保持在取景框内', '正在检测动作'],
      turn: ['请轻轻转头', '完成后请看回镜头', '正在检测动作'],
      scan: ['请看向镜头', '身份核验即将完成', '正在核验，请保持不动'],
      complete: ['核验通过', '身份已确认，请继续提交申请'],
    }[view.stage];
    return shell('verify-screen', `${nav('人脸核验', '')}<div class="verify-content">
      <h1>${instruction[0]}</h1><p>${instruction[1]}</p>
      ${done ? discoveryIcon('circle-check','verify-done') : `<div class="verify-camera">
        <canvas class="verify-person" aria-label="前置镜头取景"></canvas>
        <span class="face-outline"></span>${view.stage === 'scan' ? '<span class="scan-pass"></span>' : ''}
      </div><div class="verify-message"><i></i>${instruction[2]}</div>`}
    </div>`);
  }

  function loanAmount(view, app) {
    const keys = [...'123456789', '', '0', 'clear'];
    const pad = keys.map(key => key === '' ? '<span class="loan-key-spacer"></span>' :
      `<span data-key="${key}">${key === 'clear' ? '清空' : key}</span>`).join('');
    return shell('loan-screen second-loan loan-form', `${nav(app, '')}
      <div class="loan-heading">${mark('loan-second')}<div><strong>借款申请</strong><span>填写申请金额</span></div></div>
      <div class="loan-card">
        <div class="loan-summary"><span>借款金额</span>
          <strong id="loan-number" class="${view.digitAt ? 'loan-editing' : ''}">${view.digitAt ? '¥' : '¥'+view.amount.toLocaleString('en-US')}</strong>
        </div>
        <div class="loan-row"><span>到账账户</span><b>山屿银行 (4826)</b></div>
      </div>
      <div class="loan-action">下一步</div>
      <div class="loan-keys">${pad}</div>
      ${view.exceedsLimit ? `<div class="loan-limit-screen"><div class="loan-limit-dialog" role="dialog" aria-label="申请金额超限">
        <strong>申请金额超限</strong><p>单笔最高 ¥${view.limit.toLocaleString('en-US')}</p>
        <div class="loan-change">修改金额</div></div></div>` : ''}`);
  }

  function loan(view) {
    const app = view.second ? '白栎周转' : '栖云借款';
    if (view.step === 'amount-entry') return loanAmount(view, app);
    const identity = view.step === 'identity';
    const confirm = view.step === 'confirm';
    const overdue = view.step === 'overdue';
    return shell(`loan-screen${view.second ? ' second-loan' : ''}`, `${nav(app)}
      <div class="loan-heading">${view.second ? mark('loan-second') : mark('loan')}
        <div><strong>${identity ? '借款申请' : confirm ? '确认借款' : overdue ? '本期账单' : '借款记录'}</strong>
        <span>${identity ? '提交前请完成身份核验' : overdue ? '还款提醒' : '银行卡到账'}</span></div></div>
      <div class="loan-card"><div class="loan-summary">${overdue ? '本期应还' : confirm || identity ? '申请金额' : '放款金额'}
      <strong>¥${cash(view.amount)}</strong>
      <em class="${overdue ? 'late' : ''}">${overdue ? '扣款失败 · 已逾期' : identity ? '待验证' : confirm ? '待确认' : '已放款'}</em></div>
      <div class="loan-row"><span>${overdue ? '还款账户' : '到账账户'}</span><b>山屿银行 (4826)</b></div>
      <div class="loan-row"><span>${confirm ? '首期还款日' : overdue ? '到期日' : '首期还款日'}</span><b>
      ${view.second ? '01月13日' : '12月13日'}</b></div></div>
      ${!view.second && !overdue ? '<div class="loan-payment-hint">首期应还 ¥2,080.00</div>' : ''}
      ${identity ? '<div class="loan-action">开始人脸核验</div>' :
       confirm ? '<div class="loan-action">确认借款</div>' : overdue ? '<div class="loan-action">查看账单</div>' : ''}`);
  }

  function guarantee(view) {
    const paid = view.stage === 'paid';
    return shell('game-screen record-screen guarantee-screen', `${gameHeading()}
      <div class="round-meta"><span>保证金</span><span>订单明细</span></div>
      <div class="record-card"><span>提现保证金</span><strong><small>¥</small>1,000.00</strong>
        <div class="record-state"><span>订单状态</span><b>${paid ? '已支付' : '待付款'}</b></div>
        <div class="record-state"><span>订单尾号</span><span>0926</span></div>
        <div class="record-state"><span>约定退款日期</span><span>12月13日</span></div>
        ${paid ? '<div class="record-state"><span>付款日期</span><span>11月13日 06:19</span></div>' : ''}
      </div>
      ${paid ? '' : '<div class="loan-action">确认支付 ¥1,000.00</div>'}
      ${gameNav('资金')}`);
  }

  function postPicker(view) {
    const photos = [view.item === 'shoe' ? 'new-sneakers-redacted.jpg' : 'balcony-glass.jpg', 'court.jpg', 'feed-flowers.jpg', 'feed-record.jpg',
      'wallpaper.jpg', 'feed-cover.jpg', 'receipt-crop.png', 'peek.png', 'receipt.png'];
    return shell('post-picker', `${nav('最近项目','')}<div class="picker-heading"><span>照片</span>
      <span>已选择 ${view.selected ? '1' : '0'} 张</span></div><div class="post-gallery">
      ${photos.map((file, i) => `<div data-hero="${i === 0}" class="post-gallery-item">${image('photos/' + file)}
        <span>${i === 0 && view.selected ? '1' : ''}</span></div>`).join('')}</div>
      <div class="picker-footer"><span>选择照片</span><b class="picker-done${view.selected ? ' ready' : ''}">完成</b></div>`);
  }

  function postDraft(view) {
    const caption = view.item === 'shoe' ? 'new-sneakers-redacted.jpg' : 'balcony-capture.jpg';
    return shell('post-draft', `${nav('发表朋友圈','')}<span class="post-publish">发表</span>
      <div class="publication-body"><div class="publication-field"><span id="post-text"></span><span id="post-pinyin"></span><b class="caret"></b></div>
      ${image('photos/' + caption, 'publication-photo')}<div class="publication-option">${discoveryIcon('map-pin')}所在位置</div>
      <div class="publication-option post-visibility-link">${image('ui/bank/people.png')}谁可以看<span>${view.audience ?? '公开'}</span></div></div>
      <div class="publication-keys">${makeKeyboard()}</div>`);
  }

  function postVisibility() {
    const items = [['公开','所有朋友可见'],['私密','仅自己可见'],['部分可见','选中的朋友可见'],['不给谁看','选中的朋友不可见']];
    return shell('visibility-screen', `${nav('谁可以看','')}${items.map(([title, detail], index) =>
      `<div class="visibility-row ${index === 3 ? 'visibility-exclude' : ''}"><div><strong>${title}</strong><p>${detail}</p></div>
      ${index === 0 ? discoveryIcon('circle-check') : icon('back','next')}</div>`).join('')}`);
  }

  function postExclusions(view) {
    const selected = new Set(view.selected);
    const rows = contactSections.map(({label, ids}) => `<div class="contact-letter">${label}</div>
      ${ids.map(person => `<div class="excluded-row" data-person="${person}">
      ${avatar(person)}<strong>${names[person]}</strong><i class="exclude-check${selected.has(person) ? ' checked' : ''}">
      ${selected.has(person) ? '✓' : ''}</i></div>`).join('')}`).join('');
    return shell('visibility-screen exclusions-screen', `${nav('不给谁看','')}
      <div class="exclusions-search">${image('ui/bank/search.png')}<span>搜索</span></div>
      <div class="exclusions-list">${rows}</div>
      <div class="contact-index">${['↑',...contactSections.slice(1).map(section => section.label)].map(c => `<span>${c}</span>`).join('')}</div>
      <div class="picker-footer"><span>已选 ${view.selected.length} 人</span><b class="picker-done ready">完成</b></div>`);
  }

  function purchase(view) {
    const shoe = view.product === 'shoe';
    return shell('purchase-screen', `${nav(shoe ? '订单详情' : '账单详情', '')}
      <div class="purchase-hero">${mark('chat')}<strong>${shoe ? '球鞋订单' : '海上捞'}</strong>
      <b>−¥${cash(view.amount)}</b><span>支付成功</span></div>
      <div class="purchase-detail"><span>支付方式</span><strong>山屿银行借记卡 (4826)</strong></div>
      <div class="purchase-detail"><span>支付时间</span><strong>11月13日 ${view.clock}</strong></div>
      ${image('photos/' + (shoe ? 'new-sneakers-redacted.jpg' : 'hotpot.jpg'),'purchase-photo',shoe ? '新球鞋实拍' : '火锅照片')}`);
  }

  function clockTransition() {
    const numbers = Array.from({length:12}, (_, index) => {
      const angle = index * Math.PI / 6;
      return `<b style="--x:${50 + Math.sin(angle) * 39}%;--y:${50 - Math.cos(angle) * 39}%">${index || 12}</b>`;
    }).join('');
    return shell('clock-transition', `<div class="clock-readout"><div id="clock-date">11月13日</div>
      <div class="time-dial">${numbers}<i class="dial-hour"></i><i class="dial-minute"></i><i class="dial-second"></i><span></span></div>
      <div id="clock-month-later" hidden>一个月后</div></div>`);
  }

  function cameraSheet() {
    return `<div class="camera-sheet">
      <div class="camera-choice take-photo">${image('ui/private/attachments/camera.png')}拍摄</div>
      <div class="camera-choice">${image('ui/private/attachments/album.png')}从相册选择</div><div class="camera-choice cancel-camera">取消</div></div>`;
  }

  function cameraView(view) {
    const review = view.stage === 'review';
    return shell(`live-camera ${review ? 'camera-review' : ''}`, `
      <div class="camera-top-ui">${review ? '<strong>照片</strong>' : `${icon('flashlight')}<b>⌃</b><span>LIVE</span>`}</div>
      <div class="camera-stage">${image('photos/balcony-capture.jpg', 'camera-live-image', review ? '刚拍下的照片' : '相机取景')}
      ${!review ? '<span class="camera-focus"></span><span class="camera-flash"></span>' : ''}</div>
      ${review ? '<div class="camera-review-actions"><span>重拍</span><b class="camera-use">使用照片</b></div>'
       : `<div class="camera-controls"><span>0.5</span><strong>1×</strong><span>2</span><div class="camera-modes"><span>视频</span><b>照片</b><span>人像</span></div>
          <div class="camera-bottom-row">${image('photos/new-sneakers-redacted.jpg','camera-thumbnail')}<i class="camera-shutter"></i>
          ${image('ui/bank/refresh.png','camera-switch')}</div></div>`}`);
  }

  const views = { lock, mom: (view) => chat('mom', view), dorm: (view) => chat('dorm', view), class: (view) => chat('class', view),
    he: (view) => chat('he', view), xu: (view) => chat('xu', view), yang: (view) => chat('yang', view),
    dad: (view) => chat('dad', view), tutor: (view) => chat('tutor', view),
    profile, feed, image: fullImage, bank, notes, call, transfer: transferDetail, game, funds, record, calc: calculator, tuition, article,
    support, payment, extension, evidence, 'evidence-image': evidenceImage,
    home, inbox, discover, switcher, verify, loan, music:musicScreen, guarantee, 'post-picker': postPicker, 'post-draft': postDraft,
    'post-visibility': postVisibility, 'post-exclusions': postExclusions, purchase,
    'clock-transition': clockTransition, 'camera-menu': (view, timeline) => feed({...view, cameraMenu:true}, timeline), camera: cameraView,
    'dismiss-app': switcher, black: () => shell('black', '') };
  const discoverAssets = [...discoverGroups.flat().map((row) => row[2]), 'heart', 'library-big', 'folder-open', 'package-check', 'circle-check'];
  window.phoneScreens = { views, chatRow, banner, discoverAssets, attachmentItems, musicIsland, musicAssets };
})();
