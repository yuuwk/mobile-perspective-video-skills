import { readFileSync } from 'node:fs';

const previous = JSON.parse(readFileSync(new URL('./continuity.json', import.meta.url), 'utf8'));
const { people, listHistory, stickers, stickerShelves, dormName } = previous;
const contacts = JSON.parse(readFileSync(new URL('./contacts.json', import.meta.url), 'utf8'));
const month = JSON.parse(readFileSync(new URL('./month-continuity.json', import.meta.url), 'utf8'));
Object.assign(people, contacts.people);
const className = listHistory.find(row => row.person === 'class').name;
const feed = previous.feed.filter(row => !row.clue).map(row => ({ ...row, time: '11月12日' }));
const views = [], drafts = [], notices = [], sound = [], cues = [], calc = [];
const switchShots = {}, evidenceShots = {}, screenshotCues = [];
const ledger = [...previous.ledger];
const chats = Object.fromEntries(Object.entries(previous.chats).map(([room, rows]) => [room, rows.map((row, index) => ({
  ...row, at: -1000 + index, historical: true, settled: row.type === 'transfer' || undefined,
  stamp: /^2\d:\d\d$/.test(row.stamp ?? '') ? '昨天 ' + row.stamp : row.stamp,
}))]));
people.tutor = { name: '赵老师（辅导员）', photo: 'tutor.jpg' };
chats.tutor = [];
chats.class = [
  {at:-20, person:'jiayi', value:'明天的课还是在305吗', type:'text', stamp:'今天 19:48', historical:true},
  {at:-19, person:'linfei', value:'对，学习委员在群公告更新了', type:'text', historical:true},
  {at:-18, person:'chengnan', value:'收到，谢谢', type:'text', historical:true},
];
chats.dad = [{ at: -3, person: 'dad', value: '这两天冷，骑车记得戴手套', type: 'text', stamp: '昨天 20:46', historical: true }];
chats.mom.forEach((row, index) => {
  if (month.momHistoryStamps[index]) row.stamp = month.momHistoryStamps[index];
});
const duration = 490;
const music = { title:'真英雄（同花顺进行曲）', artist:'薄冰哥', source:'music/true-hero.mp3',
  cover:'music/cover.jpg', length:158.243, start:365, expand:426.45, pause:428.05, collapse:429.35 };
let bankBalance = ledger.reduce((sum, row) => sum + row.amount, 0);
let wallet = 0;
const history = [];
let sessionFrom = 0;
const cash = n => n.toLocaleString('en-US');
function assertAmount(actual, expected) {
  if (actual !== expected) throw new Error('Unreconciled amount: ' + actual + ', expected ' + expected);
}
assertAmount(bankBalance, 40);
function show(from, page, clock, details = {}) { views.push({ from, page, clock, ...details }); }
function cue(at, type, strength) { sound.push({ at, type, ...(strength ? { strength } : {}) }); }
function hit(at, target) { cues.push({ at, target }); cue(at, 'tap', .032); }
function entry(day, time, who, amount) {
  ledger.push({ day: day === 1 ? '11月13日' : '12月13日', time, who, amount });
  bankBalance += amount;
}
function bank(at, clock) { show(at, 'bank', clock, { transactions: ledger.length, motion: 'open' }); }
function message(room, at, person, value, type = 'text', details = {}) {
  chats[room].push({ at, person, value, type, ...details });
}
function receive(room, at, value, type = 'text', details = {}) {
  message(room, at, room, value, type, details);
  cue(at, type === 'sticker' ? 'sticker' : 'incoming', .046);
}
function draft(room, start, finish, segments, state) {
  const groups = segments.split('|').map(item => item.split(':'));
  const text = groups.map(([part]) => part).join('');
  drafts.push({ room, start, writing: finish - start, text, groups, ...state });
  if (state.send && chats[room]) message(room, state.send, 'self', text, 'text', { stamp: state.stamp });
}
function notice(at, app, owner, body, hide, placement = 'banner') {
  if (hide <= at) throw new Error('Notification must be visible: ' + owner);
  notices.push({ at, hide, app, owner, body, placement });
  cue(at, app === 'bank' ? 'bank' : 'incoming');
}
function switchApps(from, until, clock, fromApp, toApp, fromTime, toTime) {
  const key = 'tragic-' + Math.round(from * 100);
  switchShots[key + '-from'] = fromTime;
  switchShots[key + '-to'] = toTime;
  show(from, 'switcher', clock, { until, fromApp, toApp, source: key + '-from', target: key + '-to' });
  cue(from + .10, 'swipe', .034);
  cue(until - .18, 'tap', .027);
}
function returnHome(at, clock, app, sourceAt, monthLater = false) {
  const key = 'home-' + Math.round(at * 100);
  switchShots[key] = sourceAt;
  show(at, 'home', clock, {monthLater, minimize:key, launchIcon:app});
  cue(at, 'swipe', .034);
}
function record(at, clock, details = {}) {
  show(at, 'record', clock, { amount: 1400, applied: '11月13日  03:37', ...details });
}
function verifyFace(start, clock) {
  show(start, 'verify', clock, {stage:'align', cameraStart:start, until:start + .72, motion:'push'});
  show(start + .72, 'verify', clock, {stage:'blink', cameraStart:start, until:start + 3.07});
  show(start + 3.07, 'verify', clock, {stage:'turn', cameraStart:start, until:start + 5.73});
  show(start + 5.73, 'verify', clock, {stage:'scan', cameraStart:start, until:start + 6.95});
  show(start + 6.95, 'verify', clock, {stage:'complete', motion:'push'});
  cue(start + 6.95, 'bank', .068);
}
function typeLoanAmount(amount, at) {
  [...String(amount)].forEach((digit,index) => {
    const time = at + index * .20;
    cues.push({at:time,target:`.loan-keys [data-key="${digit}"]`});
    cue(time, 'key', .027);
  });
}
function deposit(at, clock, day, amount) {
  entry(day, clock, '快捷支付', -amount);
  sessionFrom = history.length;
  wallet += amount;
  show(at, 'funds', clock, { amount, balance: wallet, action: 'deposit' });
  cue(at, 'bank', .06);
}
function round({ id, clock, start, amount, choices, lock, result, face, countdown = true, sigh }) {
  const [first, ...rest] = choices;
  const selection = rest.at(-1)?.pick ?? first.pick;
  const outcome = face < 4 ? 'small' : 'big';
  const returned = outcome === selection ? amount * 2 : 0;
  const ticket = { id, amount, history: history.slice(sessionFrom) };
  const entryAt = first.at + .48;
  const digits = [...String(amount)];
  if (lock - .12 <= entryAt + (digits.length - 1) * .20 + .20 || result <= lock) {
    throw new Error('Not enough time to enter and confirm round ' + id);
  }
  show(start, 'game', clock, { ...ticket, balance: wallet, phase: 'open', pick: '', motion: 'push' });
  for (const { at, pick } of choices) {
    hit(at - .09, '.game-picks [data-pick=' + pick + ']');
    show(at, 'game', clock, { ...ticket, balance: wallet, phase: 'open', pick, entryAt });
  }
  for (const [index, digit] of digits.entries()) {
    const at = entryAt + index * .20;
    cues.push({at, target:`.game-digits [data-digit="${digit}"]`});
    cue(at,'key',.023);
  }
  hit(lock - .12, '.game-confirm');
  wallet -= amount;
  if (wallet < 0) throw new Error('Wager exceeds wallet');
  show(lock, 'game', clock, { ...ticket, balance: wallet, phase: 'sealed', pick: selection, settleAt: result, countdown });
  cue(lock + .06, 'dice', .095);
  if (result - lock > 5) cue(result - .78, 'dice', .072);
  cue(result, 'settle', .074);
  if (sigh) cue(result + sigh.delay, 'sigh', sigh.gain);
  wallet += returned;
  history.push({ id, amount, pick: selection, face, outcome, returned });
  show(result, 'game', clock, { ...ticket, history: history.slice(sessionFrom), balance: wallet, phase: 'result',
    pick: selection, face, outcome, returned });
}
const pick = (at, side = 'big') => ({ at, pick: side });

// 00:00–01:12 • The guarantee demand sends him to the lender.
record(0, '06:16', { help: true });
cue(1.40, 'sigh', .38);
hit(2.8, '.record-help');
show(3.03, 'support', '06:16', { motion: 'push' });
show(5.15, 'support', '06:16', { demand: true });
cue(5.15, 'incoming');
draft('support', 8.3, 11.85, '能从:nengcong|那:na|1400|里面:limian|扣吗:kouma', { send: 12.25 });
show(12.25, 'support', '06:16', { demand: true, asked: true });
show(14.55, 'support', '06:16', { demand: true, asked: true, followup: true });
cue(14.55, 'incoming');
cue(15.96, 'sigh', .38);
const terms = { demand: true, asked: true, followup: true, refundable: true };
show(19, 'support', '06:16', terms);
cue(19, 'incoming');
returnHome(22.65, '06:17', 'game', 21.4);
hit(24.1, '[data-app=loan] .app-mark');
show(24.4, 'loan', '06:17', { amount:2000, step:'identity', motion:'launch', origin:[194,1109] });
hit(28, '.loan-action');
verifyFace(28.25, '06:17');
show(37, 'loan', '06:17', { amount: 2000, step: 'confirm', motion: 'back' });
hit(40.35, '.loan-action');
show(40.6, 'loan', '06:17', { amount: 2000, step: 'first' });
entry(1, '06:17', '栖云借款 · 放款入账', 2000);
notice(42.2, 'bank', '山屿银行', '借记卡尾号4826收入 ¥2,000.00', 46.6);
switchApps(47.65, 49.05, '06:19', 'loan', 'game', 46.8, 49.9);
show(49.05, 'support', '06:19', { ...terms, motion: 'open' });
hit(50.9, '.guarantee-open');
show(51.15, 'guarantee', '06:19', { stage: 'pay', motion: 'push' });
hit(55.6, '.loan-action');
entry(1, '06:19', '回线 · 保证金支出', -1000);
show(55.85, 'guarantee', '06:19', { stage: 'paid' });
notice(57.1, 'bank', '山屿银行', '借记卡尾号4826支出 ¥1,000.00', 61.25);
record(61.25, '06:20', { status: '已到账', motion: 'push' });
entry(1, '06:20', '回线 · 提现入账', 1400);
notice(64.1, 'bank', '山屿银行', '借记卡尾号4826收入 ¥1,400.00', 68.75);
hit(68.45, '#banners .notice-bank');
bank(68.75, '06:20');
assertAmount(bankBalance, 2440);

// First session: delay the repayment, win, then cash out before spending.
receive('yang', 73.7, '醒了吗，昨晚那500能先转我吗', 'text', {stamp:'06:21'});
notice(73.7, 'chat', '杨森', '醒了吗，昨晚那500能先转我吗', 78);
hit(77.7, '#banners .notice-chat');
show(78, 'yang', '06:21', {motion:'open', yesterday:true});
hit(79.7, '.composer-add');
show(79.95, 'yang', '06:21', {attachments:true, yesterday:true});
hit(80.92, '.send-transfer');
show(81.16, 'payment', '06:21', {phase:'entry', amount:500, digitAt:81.73, motion:'push'});
for (let i = 0; i < 3; i++) cue(81.73 + i * .20, 'key', .026);
hit(82.97, '.payment-confirm');
show(83.22, 'payment', '06:21', {phase:'confirm', amount:500, cash:bankBalance, cancellable:true, motion:'push'});
cue(84.18, 'sigh', .43);
hit(85.25, '.payment-cancel');
show(85.55, 'yang', '06:21', {motion:'back', yesterday:true});
draft('yang', 86.38, 89.74, '我:wo|一会儿:yihuier|还你:huanni', {send:90.23});
switchApps(92.8, 94.1, '06:23', 'chat', 'game', 91.3, 95.8);
deposit(94.1, '06:23', 1, 2000);
round({id:120, clock:'06:24', start:97.5, amount:500, choices:[pick(98.4)], lock:101.35, result:104.3, face:2,
  sigh:{delay:.97,gain:.37}});
round({id:121, clock:'06:25', start:106.3, amount:1500, choices:[pick(107.15)], lock:110.05, result:113.15, face:5});
round({id:122, clock:'06:29', start:115, amount:3000, choices:[pick(115.85)], lock:118.05, result:119, face:4, countdown:false});
round({id:123, clock:'06:33', start:121.3, amount:6000, choices:[pick(122)], lock:124.1, result:124.85, face:6, countdown:false});
round({id:124, clock:'06:37', start:126.95, amount:12000, choices:[pick(127.7)], lock:130.05, result:131.15, face:5, countdown:false});
round({id:125, clock:'06:40', start:133.65, amount:22000, choices:[pick(134.65)], lock:138.1, result:142.95, face:6});
assertAmount(wallet, 46000);
const win = wallet - 2000;
assertAmount(win, 44000);
show(145.5, 'funds', '06:41', {amount:46000, balance:wallet, action:'withdraw', net:win});
hit(148.65, '.game-confirm');
wallet -= 46000;
show(148.9, 'funds', '06:41', {amount:46000, balance:wallet, action:'credited', net:win});
entry(1, '06:41', '回线 · 提现入账', 46000);
notice(150.05, 'bank', '山屿银行', '借记卡尾号4826收入 ¥46,000.00', 152.1);
hit(151.83, '#banners .notice-bank');
bank(152.1, '06:41');
assertAmount(bankBalance, 46440);

// Real repayment, denial and the beginning of the spending spree.
switchApps(156.55, 157.65, '06:43', 'bank', 'chat', 154.2, 158);
show(157.65, 'yang', '06:43', {motion:'open'});
hit(158.25, '.composer-add');
show(158.5, 'yang', '06:43', {attachments:true});
hit(159.3, '.send-transfer');
show(159.55, 'payment', '06:43', {phase:'entry', amount:1000, digitAt:160, motion:'push'});
for (let i=0; i<4; i++) cue(160 + i*.20, 'key', .026);
hit(161.5, '.payment-confirm');
show(161.75, 'payment', '06:43', {phase:'confirm', amount:1000, cash:bankBalance});
hit(163, '.payment-confirm');
show(163.2, 'yang', '06:43', {motion:'back'});
entry(1, '06:43', '杨森 · 转账支出', -1000);
message('yang', 163.35, 'self', '1000', 'transfer', {stamp:'06:43', settledAt:167.1});
cue(163.35, 'send');
receive('yang', 164.65, '转多了吧，昨晚就欠我500');
draft('yang', 165.35, 167.4, '加倍:jiabei|还你:huanni', {send:167.8});
receive('yang', 170, '你是不是又赌了');
receive('yang', 172.25, '听我一句，别再赌了');
draft('yang', 173.45, 177.2, '金盆洗手:jinpenxishou|，|美美:meimei|撤离了:chelile', {send:177.7});
hit(178.28, '.composer-button[alt=表情]');
show(178.5, 'yang', '06:43', {sticker:'favorites'});
hit(179.35, '[data-sticker=yellow-belly]');
message('yang', 179.52, 'self', 'yellow-belly', 'sticker');
show(179.55, 'yang', '06:43');
cue(179.52, 'sticker');
draft('yang', 180.4, 183.15, '晚上:wanshang|请你:qingni|海上捞:haishanglao', {send:183.5});
receive('yang', 185.25, '饭归饭，那个软件还是删了吧');
entry(1,'08:36','学工平台 · 住宿费',-1200);
show(187.65, 'lock', '19:35', {date:'11月13日 星期五'});
entry(1, '19:35', '海上捞 · 微信支付', -368);
show(189.35, 'purchase', '19:35', {product:'hotpot', amount:368, motion:'open'});
cue(189.35,'bank',.059);
entry(1, '20:38', '球鞋订单 · 微信支付', -1399);
show(194.4, 'purchase', '20:38', {product:'shoe', amount:1399, motion:'open'});
cue(194.4,'bank',.052);
show(198.15, 'feed','21:12',{motion:'push',scroll:493});
hit(199.3, '.nav-right');
show(199.58, 'post-picker','21:12',{motion:'push',item:'shoe'});
hit(200.75, '.post-gallery-item[data-hero=true]');
show(200.97, 'post-picker','21:12',{item:'shoe',selected:true});
hit(202.12, '.picker-done');
show(202.37, 'post-draft','21:12',{item:'shoe',motion:'push'});
draft('post-draft', 203.2, 206.3, '这双:zheshuang|总算:zongsuan|拿下了:naxiale', {end:207.65});
hit(207.55, '.post-visibility-link');
show(207.85, 'post-visibility','21:12',{motion:'push'});
hit(209.35, '.visibility-exclude');
show(209.58, 'post-exclusions','21:12',{selected:[],motion:'push'});
hit(210.5, '[data-person=mom] .exclude-check');
show(210.73, 'post-exclusions','21:12',{selected:['mom']});
hit(211.48, '[data-person=dad] .exclude-check');
show(211.71, 'post-exclusions','21:12',{selected:['mom','dad']});
show(212.08, 'post-exclusions','21:12',{selected:['mom','dad'],contactScroll:332,glide:.56});
cue(212.08, 'swipe', .028);
hit(213.05, '.picker-done');
show(213.27, 'post-draft','21:12',{item:'shoe',audience:'妈妈、爸爸不可见', motion:'back'});
hit(215.65, '.post-publish');
show(215.9, 'feed','21:12',{item:'shoe',posted:true, reactions:0,scroll:493,motion:'push'});
cue(215.9,'send');
show(217.7, 'feed','21:13',{item:'shoe',posted:true, reactions:1,scroll:493});
cue(217.7,'incoming',.038);
show(220.45, 'feed','21:18',{item:'shoe',posted:true, reactions:3,scroll:493});
cue(220.45,'incoming',.038);

// The calendar advances a month. The ordinary phone history has moved on too.
show(224, 'clock-transition','21:18',{until:234});
for (const at of [224.35,225.7,226.75,227.84,229.02,230.32,231.65]) cue(at,'count',.037);
show(234,'lock','21:06',{date:'12月13日 星期日'});
for (const [room, rows] of Object.entries(month.chats)) {
  rows.forEach(([person, value, stamp], index) =>
    message(room, 234 + index / 100, person, value, 'text', {stamp, historical:true}));
}
cue(236.87,'swipe',.036);
show(237.16,'home','21:06',{motion:'open',monthLater:true});
const coldMessage = '降温了，收衣服的时候顺手把窗关上';
message('mom',238.1,'mom',coldMessage,'text',{stamp:'12月13日 21:06'});
notice(238.1,'chat','妈妈',coldMessage,242.12);
hit(241.89,'#banners .notice-chat');
show(242.12,'mom','21:06',{motion:'open'});
hit(246.78,'.nav-back');
show(247.02,'inbox','21:06',{motion:'back',lateMonth:true});
hit(248.23,'.message-tabs .discover-tab');
show(248.5,'discover','21:06',{motion:'push',lateMonth:true});
hit(249.68,'[data-entry=moments]');
show(249.93,'feed','21:06',{motion:'push',lateMonth:true,scroll:493});
show(253.95,'feed','21:06',{lateMonth:true,fromScroll:493,scroll:1002,glide:.83});
cue(253.98,'swipe',.033);
entry(2,'18:45','生活消费 · 本月累计',-2500);
switchApps(258.1,259.35,'21:07','chat','bank',256.9,260.1);
bank(259.35,'21:07');
const relapseBalance = bankBalance;
assertAmount(relapseBalance,39973);
switchApps(267.85,268.95,'21:09','bank','game',265.15,270.05);
deposit(268.95,'21:09',2,relapseBalance);
round({id:347, clock:'21:10', start:271.5, amount:5000, choices:[pick(272.25)], lock:274.65, result:276.75, face:1,
  sigh:{delay:.75,gain:.36}});
round({id:348, clock:'21:12', start:278.25, amount:10000, choices:[pick(278.9)], lock:281.15, result:283.1, face:3, countdown:false});
round({id:349, clock:'21:13', start:284.7, amount:wallet, choices:[pick(285.35)], lock:287.92, result:290.25, face:2,
  sigh:{delay:1,gain:.45}});
assertAmount(wallet,0);
bank(292.05,'21:14');
assertAmount(bankBalance,0);

// The class warning and his own note precede a separate loan.
const warning = '最近有不少网赌 App 在拉人，大家坚决不要下载去玩';
message('class',293.95,'tutor',warning,'text',{stamp:'21:14'});
notice(293.95,'chat',className,'赵老师（辅导员）：'+warning,296.05);
notices.at(-1).members = ['jiayi','linfei','chengnan','tutor'];
hit(295.8,'#banners .notice-chat');
show(296.05,'class','21:14',{motion:'open',group:true});
message('class',297.45,'tutor','碰到陌生链接就别点，也别转发到其他群','text');
cue(297.45,'incoming',.046);
message('class',299.15,'chengnan','收到','text');
cue(299.15,'incoming',.032);
cue(300.83,'swipe',.03);
show(301.05,'notes','21:15',{motion:'open',date:'12月13日'});
draft('notes',301.19,304.71,'我就:wojiu|偏押大:pianyada|。|等下次:dengxiaci|大的时候:dadeshihou|，|我就:wojiu|都赢回来:douyinghuilai|了:le',{done:306});
returnHome(306.55, '21:15', 'notes', 306.38, true);
hit(307.4, '[data-app=loan-second] .app-mark');
show(307.65,'loan','21:15',{amount:200000,step:'confirm',second:true,motion:'launch',origin:[424,1109]});
hit(310.92,'.loan-action');
show(311.15,'loan','21:15',{amount:200000,step:'second',second:true});
entry(2,'21:15','白栎周转 · 放款入账',200000);
notice(312.1,'bank','山屿银行','借记卡尾号4826收入 ¥200,000.00',315.2);
deposit(315.3,'21:17',2,200000);
round({id:350, clock:'21:19', start:318.4, amount:20000, choices:[pick(319.25)], lock:321.55, result:322.25, face:2, countdown:false,
  sigh:{delay:.91,gain:.37}});
round({id:351, clock:'21:20', start:324.5, amount:50000, choices:[pick(325.4)], lock:328.05, result:329.38, face:1, countdown:false,
  sigh:{delay:1.08,gain:.43}});
round({id:352, clock:'21:21', start:331.8, amount:100000, choices:[pick(332.8)], lock:335.65, result:337.55, face:3, countdown:false,
  sigh:{delay:1.08,gain:.5}});
assertAmount(wallet,30000);
round({id:353, clock:'21:22', start:340.2, amount:10000, choices:[pick(341.45)], lock:344.2, result:347.15, face:3,
  sigh:{delay:.98,gain:.41}});
assertAmount(wallet,20000);
round({id:354, clock:'21:23', start:349.4, amount:20000, choices:[pick(350.25)], lock:353.5, result:357.85, face:2,
  sigh:{delay:1.25,gain:.52}});
assertAmount(wallet,0);
assertAmount(bankBalance,0);

returnHome(360.65, '21:24', 'game', 359.6, true);
hit(361.85, '[data-app=music] .app-mark');
show(362.15, 'music', '21:24', {stage:'recent',motion:'launch',origin:[886,860]});
hit(363.18, '.music-track');
show(363.5, 'music', '21:24', {stage:'player',motion:'open'});
hit(music.start - .16, '.music-player .play-control');

returnHome(368.2, '21:25', 'music', 367.4, true);
hit(369.51, '[data-app=loan-second] .app-mark');
const loanMaximum = 400000;
const attemptedLoan = 1000000;
const lastLoan = loanMaximum;
const amountForm = {second:true, step:'amount-entry', limit:loanMaximum};
show(369.82,'loan','21:25',{...amountForm,amount:attemptedLoan,digitAt:370.4,motion:'launch',origin:[424,1109]});
typeLoanAmount(attemptedLoan,370.4);
hit(372.63,'.loan-action');
show(372.9,'loan','21:25',{...amountForm,amount:attemptedLoan,exceedsLimit:true});
cue(372.9,'incoming',.053);
cue(374.1,'sigh',.39);
hit(375.48,'.loan-change');
show(375.72,'loan','21:25',{...amountForm,amount:attemptedLoan});
hit(376.35,'.loan-keys [data-key=clear]');
show(376.60,'loan','21:25',{...amountForm,amount:lastLoan,digitAt:377.04});
typeLoanAmount(lastLoan,377.04);
hit(378.91,'.loan-action');
show(379.17,'loan','21:26',{amount:lastLoan,step:'identity',second:true,motion:'push'});
hit(381.22,'.loan-action');
verifyFace(381.5,'21:26');
show(390.35,'loan','21:27',{amount:lastLoan,step:'confirm',second:true,motion:'back'});
hit(392.88,'.loan-action');
show(393.15,'loan','21:27',{amount:lastLoan,step:'second',second:true});
entry(2,'21:27','白栎周转 · 放款入账',lastLoan);
notice(394.45,'bank','山屿银行',`借记卡尾号4826收入 ¥${cash(lastLoan)}.00`,396.05);
switchApps(396.05,397.45,'21:27','loan-second','game',393.85,398.5);
show(397.45,'funds','21:27',{amount:lastLoan,balance:wallet,action:'deposit-entry',motion:'open'});
hit(399.94,'.game-confirm');
deposit(400.2,'21:27',2,lastLoan);
assertAmount(wallet,lastLoan);
assertAmount(bankBalance,0);

round({id:355, clock:'21:28', start:403.35, amount:wallet,
  choices:[pick(404.4),pick(407.25,'small'),pick(409.55),pick(412.05,'small')],
  lock:415.2, result:420.85, face:6});
hit(music.expand - .48, '#music-island');
hit(music.pause, '.island-controls .play-control');
cue(music.pause + .23, 'sigh', .57);
cue(music.collapse, 'swipe', .027);
assertAmount(wallet,0);

// The first loan comes due after the last loss, before he reaches for WeChat.
notice(429.8,'loan','栖云借款','今日应还 ¥2,080.00，扣款失败',433.3);
show(432.3,'call','21:29',{fromName:'未知号码',detail:'中国大陆',motion:'open'});
cue(432.3,'ring',.08);
cue(434.25,'ring',.076);
hit(435.62,'.call-actions div:first-child');
switchApps(436,437.15,'21:30','game','chat',429.7,439);

// His mother, the last post and the broken display.
show(437.15, 'mom', '21:30', { motion:'open' });
cue(438.16, 'sigh', .46);
draft('mom', 439.4, 445.2, '妈妈:mama|，|对不起:duibuqi', { send:446, stamp:'12月13日 21:30' });
receive('mom', 449.1, '越越，怎么了');
show(451.7, 'call', '21:30', { motion:'open' });
cue(451.7, 'ring', .084);
cue(454, 'ring', .076);
receive('mom', 453, '快接妈妈电话');
notice(453, 'chat','妈妈','快接妈妈电话', 457.1);
message('mom', 457.35, 'mom', '未接来电', 'missed');
show(457.35, 'mom', '21:31', { motion:'back' });
hit(458.2,'.nav-back');
show(458.42,'inbox','21:31',{motion:'back',lateMonth:true});
hit(458.82,'.message-tabs .discover-tab');
show(459, 'discover', '21:31', { motion:'push', lateMonth:true });
hit(460, '[data-entry=moments]');
show(460.25, 'feed', '21:31', { motion:'push', lateMonth:true, scroll:540 });
hit(461.65, '.nav-right');
show(461.95, 'camera-menu', '21:31', { motion:'open', lateMonth:true, scroll:540 });
hit(462.78, '.take-photo');
show(463, 'camera', '21:31', { stage:'preview', until:465.16, motion:'open' });
hit(465, '.camera-shutter');
show(465.16, 'camera', '21:31', { stage:'flash', until:465.39 });
cue(465.16,'key',.09);
show(465.39, 'camera', '21:31', { stage:'review' });
hit(466.8, '.camera-use');
show(467.15, 'post-draft', '21:31', { motion:'push', draftFrom:468.15 });
draft('post-draft', 468.15, 475.15, '阳台:yangtai|的:de|风:feng|好冷:haoleng', { end: 478.8 });
cue(476.37, 'sigh', .53);
hit(478.4, '.post-publish');
show(478.8, 'feed', '21:31', { motion:'push', lateMonth:true, scroll:493, posted:true });
cue(478.8,'send');
show(483, 'call', '21:32', { motion:'open' });
cue(483, 'ring', .083);
sound.push({ at: 485.92, type: 'ring', strength: .079, stop: 486.4 });
show(486.4, 'call', '21:32', { cracked:true, until:487.2 });
cue(486.4, 'door', .187);
cue(486.435, 'tap', .104);
show(487.2, 'black', '21:32');

export const story = { title:'没到账｜第二集', width:1080, height:1920, fps:30, duration, music,
  views:views.sort((a,b)=>a.from-b.from), chats, drafts, notices, sound, cues, calc, ledger, history,
  people, feed, monthPosts:month.posts, listHistory, dormName, className, contactSections:contacts.sections,
  switchShots, evidenceShots, screenshotCues, stickers, stickerShelves };


