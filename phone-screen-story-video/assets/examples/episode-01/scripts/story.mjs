import { people, earlierChats, feed, listHistory } from './character-records.mjs';
import { stickers, stickerShelves } from './stickers.mjs';

const views = [];
const chats = Object.fromEntries(Object.entries(earlierChats).map(([room, history]) => [room,
  history.map((row, index) => ({ at: -100 + index, type: 'text', historical: true, ...row }))]));
const drafts = [];
const notices = [];
const sound = [];
const cues = [];
const mixes = [];
const ledger = [];
const switchShots = {};
const sessions = new Map();
const duration = 390;

function show(from, page, clock, details = {}) { views.push({ from, page, clock, ...details }); }
function message(room, at, person, value, type = 'text', stamp) {
  chats[room].push({ at, person, value, type, ...(stamp ? { stamp } : {}) });
}
function receive(room, at, person, value, type = 'text', stamp) {
  message(room, at, person, value, type, stamp);
  cue(at, type === 'sticker' ? 'sticker' : 'incoming', .046);
}
function type(room, start, writing, groups, state) {
  const text = groups.map(([part]) => part).join('');
  drafts.push({ room, start, text, writing, groups, ...state });
  if (state.send) message(room, state.send, 'self', text, 'text', state.stamp);
}
function notice(at, app, owner, body, hide, placement = 'banner', details = {}) {
  notices.push({ at, hide, app, owner, body, placement, ...details });
  cue(at, app === 'bank' ? 'bank' : app === 'school' ? 'school' : 'incoming');
}
function cue(at, type, strength) { sound.push({ at, type, ...(strength ? { strength } : {}) }); }
function hit(at, target) { cues.push({ at, target }); cue(at, 'tap', .033); }
function quiet(from, to, gain) { mixes.push({ from, to, gain }); }
function transfer(time, who, amount) {
  ledger.push({ day: time < '12:00' ? '11月13日' : '11月12日', time, who, amount });
  return ledger.length;
}
function sticker(room, open, choose, clock, key, page = 'favorites') {
  hit(open - .22, '#composer .composer-button[alt="表情"]');
  show(open, room, clock, { sticker: page });
  hit(choose - .22, '[data-sticker="' + key + '"]');
  message(room, choose, 'self', key, 'sticker');
  cue(choose, 'sticker', .052);
  show(choose, room, clock);
}
function switchApps(from, until, clock, fromApp, toApp, fromTime, toTime) {
  const key = 'ep1-' + Math.round(from * 100);
  const source = key + '-from';
  const target = key + '-to';
  switchShots[source] = fromTime;
  switchShots[target] = toTime;
  show(from, 'switcher', clock, { until, fromApp, toApp, source, target });
  cue(from + .09, 'swipe', .034);
  cue(until - .20, 'tap', .028);
}
function gameFunds(from, clock, amount, balance, action, details = {}) {
  show(from, 'funds', clock, { amount, balance, action, ...details });
}
function round({ from, confirm, reveal, clock, id, series, balance, amount, pick, face, after }) {
  const history = sessions.get(series) ?? [];
  const snapshot = [...history];
  const data = { id, balance, amount, pick, history: snapshot, series };
  show(from, 'game', clock, { ...data, pick: '', phase: 'choose' });
  hit(from + .38, '[data-pick="' + pick + '"]');
  show(from + .50, 'game', clock, { ...data, phase: 'entry', entryAt: from + .78 });
  [...String(amount)].forEach((_, i) => cue(from + .78 + i * .20, 'key', .045));
  hit(confirm - .14, '.game-confirm');
  show(confirm, 'game', clock, { ...data, phase: 'sealed', balance: balance - amount, settleAt: reveal });
  cue(confirm + .11, 'dice', reveal - confirm > 4 ? .15 : .10);
  for (let t = Math.ceil(reveal - confirm) - 1; t >= 0; t--) {
    const at = reveal - t - .64;
    if (at > confirm + .12) cue(at, 'count', .055 + (reveal - at < 1 ? .008 : 0));
  }
  quiet(reveal - .32, reveal + .22, .13);
  const outcome = face <= 3 ? 'small' : 'big';
  const returned = pick === outcome ? amount * 2 : 0;
  const row = { id, amount, returned, face, outcome };
  const result = [...history, row];
  sessions.set(series, result);
  show(reveal, 'game', clock, { ...data, phase: 'result', outcome, face, history: result,
    balance: balance - amount + returned, returned, ...(after ?? {}) });
  cue(reveal, 'settle', returned ? .081 : .045);
}

// 01 · The family's transfer has an explicit purpose before any talk of gambling.
const dormName = '126 宿舍';
const dormInvitation = '兄弟们，看我刚发的朋友圈';
const tuitionMessage = '1200是住宿费，剩下的留着吃饭';
const tuitionMessageAt = 1.56;
transfer('21:34', '妈妈 · 转账收入', 2400);
show(0, 'lock', '21:34');
notice(.30, 'bank', '山屿银行', '账户收入  ¥2,400.00', 4.2, 'lock');
message('mom', 1.32, 'mom', '越越，钱转给你了', 'text', '21:34');
message('mom', tuitionMessageAt, 'mom', tuitionMessage);
notice(tuitionMessageAt, 'chat', '妈妈', tuitionMessage, 4.2, 'lock');
hit(3.93, '#lock-banners .notice-chat');
show(4.2, 'mom', '21:34', { motion: 'open' });
type('mom', 5.74, 2.68, [['知道','zhidao'], ['啦','la'], ['，'], ['明早','mingzao'], ['就交','jiujiao']], { send: 8.97 });
sticker('mom', 9.66, 11.46, '21:34', 'rose-cat', 'recent');
notice(12.02, 'chat', dormName, '贺明：' + dormInvitation, 14.02);
hit(13.79, '#banners .notice-chat');
show(14.02, 'dorm', '21:35', { motion: 'push' });
message('dorm', 12.02, 'he', dormInvitation, 'text', '21:35');
receive('dorm', 15.03, 'he', '有人在回线一晚上弄了1280');
receive('dorm', 16.20, 'xu', '那是个赌钱的App，你真信啊');
receive('dorm', 17.65, 'yang', 'yellow-question', 'sticker');
sticker('dorm', 21.60, 28.8, '21:35', 'side-cat', 'recent');
hit(23.87, '[data-shelf="favorites"]');
show(24.09, 'dorm', '21:35', { sticker: 'favorites' });
hit(26.30, '[data-shelf="recent"]');
show(26.52, 'dorm', '21:35', { sticker: 'recent' });
hit(30.55, '.nav-back');
show(30.83, 'inbox', '21:35', { motion: 'back', focus: 'evening' });
hit(32.02, '.message-tabs > span:nth-child(3)');
show(32.23, 'discover', '21:35');
hit(33.98, '.discover-entry[data-entry="moments"]');
show(34.22, 'feed', '21:35', { motion: 'push', scroll: 700, glide: .63 });
show(37.06, 'feed', '21:35', { fromScroll: 700, scroll: 1720, glide: .70 });
cue(37.06, 'swipe', .035);
show(40.91, 'feed', '21:35', { fromScroll: 1720, scroll: 2920, glide: .70 });
cue(40.91, 'swipe', .031);
show(44.10, 'feed', '21:36', { fromScroll: 2920, scroll: 1740, glide: .63 });
cue(44.10, 'swipe', .030);
hit(44.99, '.clue-post .post-photo');
show(45.23, 'image', '21:36', { image: 'cropped', motion: 'open' });
switchApps(47.98, 48.84, '21:46', 'chat', 'game', 46.6, 49.4);

// 02 · In the first run, every wager and every return are shown.
transfer('21:46', '快捷支付', -150);
gameFunds(48.84, '21:46', 150, 150, 'deposit', { motion: 'open' });
show(50.46, 'notes', '21:46', { note: '一直押大', noteBody: '输一把就翻倍，我就试点零花钱' });
round({ from: 54.16, confirm: 56.28, reveal: 58.28, clock: '21:47', id: 31, series: 'small', balance: 150, amount: 10, pick: 'big', face: 2 });
round({ from: 61.22, confirm: 63.42, reveal: 65.30, clock: '21:48', id: 32, series: 'small', balance: 140, amount: 20, pick: 'big', face: 1 });
round({ from: 68.02, confirm: 70.42, reveal: 72.52, clock: '21:49', id: 33, series: 'small', balance: 120, amount: 40, pick: 'big', face: 3 });
round({ from: 76.80, confirm: 81.10, reveal: 87.45, clock: '21:50', id: 34, series: 'small', balance: 80, amount: 80, pick: 'big', face: 5, after: { detail: '返还 ¥160，四把合计净赚 ¥10' } });
quiet(82, 87.4, .39);
hit(94, '.game-tabs > span:nth-child(3)');
gameFunds(94.28, '21:51', 160, 160, 'withdraw');
hit(97.28, '.game-confirm');
gameFunds(97.54, '21:51', 160, 0, 'credited');
const smallReturn = transfer('21:51', '转账收入', 160);
notice(99.03, 'bank', '山屿银行', '账户收入  ¥160.00', 102.84);
hit(102.50, '#banners .notice-bank');
show(102.84, 'bank', '21:51', { transactions: smallReturn, motion: 'open' });

// 03 · An independent bank credit makes his mistaken conclusion believable.
switchApps(109.05, 110.15, '21:52', 'bank', 'chat', 106.5, 111);
show(110.15, 'dorm', '21:52', { motion: 'open' });
type('dorm', 111.02, 2.86, [['前三把','qiansanba'], ['都输了','doushule']], { send: 114.38, stamp: '21:52' });
type('dorm', 115.19, 4.24, [['第四把','disiba'], ['一下','yixia'], ['全回来了','quanhuilaile'], ['，'], ['还多','haiduo'], ['十块','shikuai']], { send: 120.02 });
sticker('dorm', 121.45, 124.48, '21:52', 'think');
receive('dorm', 126.38, 'he', '你真提现吗');
receive('dorm', 128.85, 'yang', 'white-cat', 'sticker');
receive('dorm', 131.56, 'xu', '那要是第四把也输了呢');
type('dorm', 134.27, 4.22, [['那就','najiu'], ['再翻一倍','zaifanyibei'], ['，'], ['总不能','zongbuneng'], ['一直开小吧','yizhikaixiaoba']], { send: 139.18 });
notice(143.76, 'school', '学工平台', '住宿费 ¥1,200.00 · 明早 08:00 开放缴费', 147.38);
hit(147.08, '#banners .notice-school');
show(147.38, 'tuition', '21:53', { motion: 'open' });
const retryFirstStake = 70;
switchApps(154.40, 155.35, '22:08', 'school', 'notes', 150, 157);
show(155.35, 'notes', '22:08', { note: '再试最后一轮', noteBody: `先押${retryFirstStake}，赢了就停` });
quiet(155.8, 159.8, .58);
notice(157.05, 'news', '校园资讯', '反诈提醒：网赌平台的小额返现也别信', 160.55, 'banner', { dismiss: true });
cue(160.23, 'swipe', .033);

// 04 · He moves the boundary again after another apparent success.
const nextTopup = transfer('22:13', '快捷支付', -490);
gameFunds(161.50, '22:13', 490, 490, 'deposit');
round({ from: 165.0, confirm: 167.15, reveal: 168.70, clock: '22:13', id: 42, series: 'retry', balance: 490, amount: retryFirstStake, pick: 'big', face: 3 });
round({ from: 172.00, confirm: 174.10, reveal: 175.80, clock: '22:14', id: 43, series: 'retry', balance: 420, amount: 140, pick: 'big', face: 1 });
round({ from: 179.05, confirm: 181.80, reveal: 185.15, clock: '22:15', id: 44, series: 'retry', balance: 280, amount: 280, pick: 'big', face: 6, after: { detail: '这轮又翻回来了' } });
notice(189.0, 'chat', dormName, '杨森：谁把宿舍灯关一下', 192.27);
hit(192.0, '#banners .notice-chat');
show(192.27, 'dorm', '22:16', { motion: 'push' });
message('dorm', 189.00, 'yang', '谁把宿舍灯关一下', 'text', '22:16');
receive('dorm', 193.55, 'yang', 'mouse', 'sticker');
receive('dorm', 195.29, 'he', 'bluebird', 'sticker');
sticker('dorm', 197.19, 200.78, '22:16', 'honest-dog');
receive('dorm', 203.06, 'xu', '关了啊 明天别起不来');
show(208.00, 'call', '22:28', { motion: 'open' });
cue(208.18, 'ring');
cue(209.26, 'ring');
hit(210.39, '.call-actions > div:first-child');
show(210.67, 'dorm', '22:28', { motion: 'back' });
message('mom', 211.94, 'mom', '是不是已经睡了', 'text', '22:28');
notice(211.94, 'chat', '妈妈', '是不是已经睡了', 215.16);
switchApps(215.36, 216.36, '22:28', 'chat', 'bank', 211.13, 217.03);
show(216.36, 'bank', '22:28', { transactions: nextTopup, motion: 'open' });
switchApps(219.14, 220.06, '22:29', 'bank', 'notes', 217.86, 221);
show(220.06, 'notes', '22:29', { note: '到2500就关', noteBody: '再来一轮，够了就退' });
const lateTopup = transfer('23:11', '快捷支付', -1880);
gameFunds(222.29, '23:11', 1880, 2440, 'deposit');
quiet(223.6, 225.8, .47);

// 05 · The same four selections have a different outcome when his money runs out.
round({ from: 227.20, confirm: 229.15, reveal: 230.62, clock: '23:12', id: 65, series: 'late', balance: 2440, amount: 70, pick: 'big', face: 2 });
round({ from: 234.28, confirm: 236.39, reveal: 237.85, clock: '23:48', id: 66, series: 'late', balance: 2370, amount: 140, pick: 'big', face: 3 });
round({ from: 241.43, confirm: 243.51, reveal: 245.32, clock: '00:41', id: 67, series: 'late', balance: 2230, amount: 280, pick: 'big', face: 1 });
round({ from: 248.96, confirm: 251.04, reveal: 253.02, clock: '01:16', id: 68, series: 'late', balance: 1950, amount: 560, pick: 'big', face: 3 });
message('mom', 253.80, 'mom', '早上交完住宿费发我一声', 'text', '01:16');
notice(253.80, 'chat', '妈妈', '早上交完住宿费发我一声', 257.5);
round({ from: 257.85, confirm: 261.00, reveal: 265.20, clock: '03:27', id: 69, series: 'late', balance: 1390, amount: 1120, pick: 'big', face: 2 });
show(270.20, 'game', '03:28', { id: 70, series: 'late', balance: 270, amount: 2240, pick: 'big',
  history: sessions.get('late'), phase: 'blocked', entryAt: 270.5 });
[0,.20,.40,.60].forEach((delta) => cue(270.5 + delta, 'key', .043));
hit(272.21, '.game-confirm');
quiet(273, 283.5, .45);
switchApps(276.20, 277.26, '03:29', 'game', 'bank', 274.8, 279.5);
show(277.26, 'bank', '03:29', { transactions: lateTopup, motion: 'open' });
switchApps(282.00, 283.08, '03:31', 'bank', 'chat', 279, 285);
show(283.08, 'inbox', '03:31', { motion: 'open', focus: 'late' });
hit(285.83, '.inbox-row[data-room="yang"]');
show(286.08, 'yang', '03:31', { motion: 'push' });
type('yang', 286.73, 4.55, [['杨哥','yangge'], ['，'], ['你睡了吗','nishuilema'], ['，'], ['能借我','nengjiewo'], ['500','500'], ['吗','ma']], { send: 291.90, stamp: '03:31' });
receive('yang', 294.04, 'yang', 'yellow-question', 'sticker');
receive('yang', 298.07, 'yang', '别告诉我你还在玩那个');
type('yang', 300.05, 2.46, [['我想','woxiang'], ['赢回来','yinghuilai']], { erase: 303.10, end: 304.05, keep: true });
type('yang', 304.36, 4.19, [['有笔钱','youbiqian'], ['卡住了','kazhule'], ['，'], ['明早就还你','mingzaojiuhuanni']], { alreadyOpen: true, send: 309.03 });
receive('yang', 311.12, 'yang', '我八点要买车票 你别忘了');
receive('yang', 314.00, 'yang', '500', 'transfer');
hit(315.58, '.chat-transfer');
show(315.83, 'transfer', '03:34', { amount: 500, person: 'yang', motion: 'push' });
hit(318.05, '.transfer-accept');
show(318.32, 'transfer', '03:34', { amount: 500, person: 'yang', received: true });
show(319.68, 'yang', '03:34', { received: true, motion: 'back' });
notice(320.22, 'bank', '山屿银行', '杨森 转账收入  ¥500.00', 322.84);
const loanIn = transfer('03:34', '杨森 · 转账收入', 500);
hit(322.57, '#banners .notice-bank');
show(322.84, 'bank', '03:34', { transactions: loanIn, motion: 'open' });
switchApps(325.23, 326.28, '03:35', 'bank', 'game', 324.0, 329);
const loanStaked = transfer('03:35', '快捷支付', -500);
gameFunds(326.28, '03:35', 500, 770, 'deposit', { motion: 'open' });

// 06 · He stakes borrowed money and waits for a result that cannot pay the bills.
round({ from: 332.30, confirm: 337.06, reveal: 345.35, clock: '03:36', id: 70, series: 'late', balance: 770, amount: 700, pick: 'big', face: 4, after: { detail: '本轮返还 ¥1,400，已计入平台余额' } });
quiet(337.7, 345.35, .25);
hit(351.72, '.game-tabs > span:nth-child(3)');
gameFunds(351.98, '03:37', 1400, 1470, 'withdraw');
hit(355.78, '.game-confirm');
show(356.05, 'record', '03:37', { amount: 1400, applied: '11月13日  03:37' });
quiet(356.6, 363, .32);
show(363.70, 'record', '06:02', { amount: 1400, applied: '11月13日  03:37' });
hit(366.08, '.game-refresh');
show(366.23, 'record', '06:02', { amount: 1400, applied: '11月13日  03:37', refresh: true });
show(367.05, 'record', '06:02', { amount: 1400, applied: '11月13日  03:37' });
notice(368.67, 'chat', '杨森', '醒了没，五百记得转我哈', 374.80);
switchApps(374.54, 375.53, '06:02', 'game', 'bank', 367.65, 377);
show(375.53, 'bank', '06:02', { transactions: loanStaked, motion: 'open' });
notice(379.18, 'school', '学工平台', '住宿费待缴  ¥1,200.00', 384.39);
quiet(380, 388.4, .29);
switchApps(384.39, 385.28, '06:02', 'bank', 'game', 383.8, 387);
show(385.28, 'record', '06:02', { amount: 1400, applied: '11月13日  03:37' });
show(388.43, 'black', '06:02');

const calc = [];
export const story = { title: '没到账｜第一集', width: 1080, height: 1920, fps: 30, duration,
  views: views.sort((a,b) => a.from - b.from), chats, drafts, notices, sound, cues, mixes, calc, ledger,
  people, feed, listHistory, dormName, switchShots, stickers, stickerShelves };

