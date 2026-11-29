export const people = {
  self: { name: '周越', photo: 'self-avatar.jpg', trait: '看起来随和，遇到麻烦先自己扛', hobby: '骑车拍晚霞，常用猫表情' },
  mom: { name: '妈妈', photo: 'mom.png', trait: '细心，叮嘱常拆成两条', hobby: '阳台养花' },
  dad: { name: '爸爸', photo: 'dad.jpg', trait: '话不多，喜欢在家人的朋友圈接话', hobby: '散步、钓鱼' },
  he: { name: '贺明', photo: 'he.jpg', trait: '说话随意，爱转新鲜事', hobby: '打球，随手拍球场' },
  xu: { name: '许野', photo: 'xu.png', trait: '话少，习惯把事问具体', hobby: '听唱片，给舍友丢歌单' },
  yang: { name: '杨森', photo: 'yang.jpg', trait: '接话快，留意宿舍杂事', hobby: '喂楼下的猫' },
  zhe: { name: '阿哲', photo: 'zhe.jpg', trait: '爱约人出门', hobby: '骑行' },
  ning: { name: '周宁', photo: 'ning.jpg', trait: '常在家庭动态下留言', hobby: '咖啡' },
};

export const earlierChats = {
  mom: [
    { person: 'mom', value: '厚外套在箱子最下面', stamp: '周三 19:26' },
    { person: 'self', value: '找到了，今晚就穿上' },
    { person: 'mom', value: '阳台那盆花开了', stamp: '周四 18:47' },
  ],
  dorm: [
    { person: 'yang', value: '谁在宿舍，帮我给窗台的绿萝浇点水', stamp: '20:06' },
    { person: 'xu', value: '浇了' },
    { person: 'he', value: '球我放门后了' },
  ],
  he: [
    { person: 'he', value: '我那球帮忙带回去没', stamp: '昨天 18:39' },
    { person: 'self', value: '你门后那个就是' },
  ],
  xu: [
    { person: 'xu', value: '那张歌单我更新了', stamp: '昨天 21:04' },
    { person: 'self', value: '晚点路上听' },
  ],
  yang: [
    { person: 'yang', value: '门后那个快递是你的', stamp: '昨天 18:12' },
    { person: 'self', value: '谢啦 下次我帮你取' },
  ],
};

export const feed = [
  { person: 'he', value: '今晚最后一个球', photo: 'court.jpg', time: '1分钟前',
    likes: ['许野', '杨森', '程楠', '阿哲', '周越', '林菲', '何佳', '陈晗'],
    comments: [
      { by: '杨森', text: '你五分钟前也是这么说的' },
      { by: '阿哲', text: '下次缺人叫我' },
      { by: '贺明', reply: '阿哲', text: '周六下午还打' },
    ] },
  { person: 'xu', value: '这张还是得从 A 面开始听', photo: 'feed-record.jpg', time: '4分钟前', compact: true,
    likes: ['杨森', '周越', '何佳'],
    comments: [{ by: '杨森', text: '耳机借我一下' }, { by: '许野', reply: '杨森', text: '在我桌上' }] },
  { person: 'he', value: '说是一顿饭的功夫', photo: 'receipt-crop.png', time: '8分钟前', clue: true,
    likes: ['杨森', '何佳', '程楠', '陈晗', '林菲', '韩阳', '阿哲', '孟宇', '徐晴'],
    comments: [
      { by: '杨森', text: '这够我吃食堂一星期了' },
      { by: '何佳', text: '钱真进银行卡了？' },
      { by: '贺明', reply: '何佳', text: '群里转的，我没见流水' },
      { by: '许野', text: '图上有钱不等于能提现' },
      { by: '陈晗', text: '别拿饭钱试' },
    ] },
  { person: 'mom', value: '阳台这盆终于开了', photo: 'feed-flowers.jpg', time: '2小时前', compact: true,
    likes: ['爸爸', '周宁', '周越', '小姨'],
    comments: [
      { by: '爸爸', text: '早上还没开，我浇水的时候就看了一眼' },
      { by: '妈妈', reply: '爸爸', text: '开了，你明天先别浇水了' },
    ] },
  { person: 'mom', value: '老周散步带回来的橘子挺甜，下回给越越留两个', time: '3小时前',
    likes: ['爸爸', '周宁', '小姨'],
    comments: [{ by: '爸爸', text: '给他留桌上了，袋子别拿错' }] },
  { person: 'yang', value: '橘子今晚来得比我还准时', time: '3小时前' },
];

export const listHistory = [
  { person: 'dad', name: '爸爸', summary: '路上冷，外套穿上', time: '20:42' },
  { person: 'class', name: '2024 级专业课（3班）', summary: '学习委员：周五上午教室换到 305', time: '20:19', unread: 3,
    members: ['he', 'xu', 'zhe', 'self'] },
  { person: 'yang', name: '杨森', summary: '门后那个快递是你的', time: '昨天' },
  { person: 'ride', name: '周末骑行搭子', summary: '阿哲：周日走沿江那段吗', time: '昨天', unread: 2,
    members: ['self', 'zhe', 'ning', 'yang'] },
  { person: 'ning', name: '周宁', summary: '上次那家桂花拿铁还行', time: '昨天' },
  { person: 'zhe', name: '阿哲', summary: '骑车拍的桥我发你了', time: '昨天' },
  { person: 'library', name: '图书馆借阅', summary: '《看不见的城市》续借提醒', time: '周三', service: 'library-big' },
  { person: 'school', name: '学工平台', summary: '本学期住宿费缴费提醒', time: '周三' },
  { person: 'station', name: '校园驿站', summary: '包裹已放到东门 1 号柜', time: '周三', service: 'package-check' },
  { person: 'files', name: '文件传输助手', summary: '[文件] 秋季课表.pdf', time: '周二', service: 'folder-open' },
  { person: 'news', name: '校园资讯', summary: '周末球馆开放时间', time: '周三' },
];
