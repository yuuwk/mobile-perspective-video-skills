# 《没到账》第一集制作工程

390 秒，1080×1920，30 fps。周越收到住宿费，连续三把押大失手，第四把赢回本金。之后他越押越大，最后借来 500 元继续下注。第一集停在一笔提现迟迟不到账。

| 文件 | 用途 |
| --- | --- |
| `没到账-策划脚本.md` | 本集分镜、人物画像、伏笔、屏显文案和声音 |
| `scripts/story.mjs` | 页面时间、骰子点数、结算、剧情账单、聊天及其输入 |
| `scripts/character-records.mjs` | 角色、历史会话和朋友圈内容 |
| `scripts/stickers.mjs` | 表情文件及最近、收藏页的排列 |
| `index.html` | HyperFrames 合成入口 |
| `assets/素材来源.md` | 组件、实录声和图片的来源与修改方式 |
| `没到账-第01集-聊天界面修订净音版.mp4` | 满屏、聊天界面修订及净音音轨的成片 |

## 本地复现

需要 Node.js 22.12+、Chromium、FFmpeg 及装有 NumPy 的 Python。通过 `PHONE_VIDEO_CHROME` 可指定浏览器。完整复制 `assets/` 后，从项目目录运行以下命令。

```text
npm ci
npm run build
python scripts/make-sound.py
npm run render
```

若自行带来已确认且时序相同的 AAC 源，`npm run render -- --audio-from=<文件名>` 可以在封装时复制音轨。首次复现使用 `scripts/make-sound.py`。

项目的回线界面是预先编排的剧情画面。每一轮点数和金额由时间线写入。音效按事件播放，包括摇骰、键音、通知和铃声。聊天发出的九次静态表情均使用从用户截图提取的图片。用于移植的图片、图标和声音都在工程内以相对路径引用。

## 个人迁移样例

工程随附可复现的媒体素材和依赖锁文件。安装 `requirements.txt` 中的 Python 依赖。构建和混音会生成页面时间线与完整声音，预览和渲染会生成应用切换及证据截图。
