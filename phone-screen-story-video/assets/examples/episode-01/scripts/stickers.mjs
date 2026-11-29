const screenshotStickers = {
  'rose-cat': '举玫瑰的猫',
  'yellow-belly': '抱着肚子的黄色角色',
  'side-cat': '侧眼偷看的猫',
  think: '指着太阳穴思考',
  'white-cat': '张嘴惊呆的白猫',
  cow: '奶牛敬礼 收到',
  mouse: '躺在粘鼠板上的小鼠',
  'yellow-question': '黄色角色 红色问号',
  pig: '猪猪侠得意斜眼',
  'gray-shock': '灰色圆脸惊呆流泪',
  bluebird: '开始摆烂鸟',
  'honest-dog': '已老实小狗',
  'yellow-reach': '黄色角色伸出手',
};

export const stickers = {
  gasp: { file: 'stickers/favorite-1.png', label: '当场张嘴' },
  bread: { file: 'stickers/episode-01/bread.jpg', label: '脑袋夹一下' },
  toilet: { file: 'stickers/episode-01/toilet.jpg', label: '我先撤了' },
  ...Object.fromEntries(Object.entries(screenshotStickers).map(([key, label]) =>
    [key, { file: 'stickers/episode-01-static/' + key + '.png', label }])),
};

export const stickerShelves = {
  recent: [
    'side-cat', 'rose-cat', 'pig', 'honest-dog',
    'think', 'bluebird', 'gray-shock', 'mouse',
    'cow', 'white-cat', 'yellow-reach', 'yellow-question',
  ],
  favorites: [
    'side-cat', 'pig', 'yellow-question', 'yellow-reach',
    'bluebird', 'gray-shock', 'mouse', 'think',
    'honest-dog', 'cow', 'white-cat', 'yellow-belly',
    'rose-cat', 'bread', 'toilet', 'gasp',
  ],
};
