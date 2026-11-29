# 《没到账》第 2 集 · 剧情修订版

工程输出 `没到账-第02集-最后一把修订版.mp4`。全片 8 分 10 秒，1080×1920，30 fps。

发布导出生成 `没到账-第02集-叹气加量版.mp4`，时长 8 分 15.2 秒，并单独保存 `没到账-第02集-红色封面.jpg`。正文前是 4 秒红字片头「十赌十骗，十赌十输。」和 1.2 秒碎屏闪回。水印固定在左下角，图层距左侧 36 px，距底部 26 px。叹气声取自用户给的素材，出现在等待提现、连输、额度被拒、最终暂停音乐及发表朋友圈前等停顿。只更新音轨时可运行 `py -3.11 scripts/export-release.py --reuse-picture`。

剧情、屏显和账目见 `分镜.md`。时间轴在 `scripts/story.mjs`，跨月新增聊天和动态在 `scripts/month-continuity.json`。页面在 `assets/screens.js`，逐帧状态在 `assets/playback.js`，样式在 `assets/phone.css`。音轨和播放界面的起停读取同一组时间，所有渲染素材均使用相对路径。

## 复现

准备 Node.js 22.12 或更新版、Chrome 或 Edge、FFmpeg、Python 3.11、NumPy 和 Pillow。浏览器可用 `PHONE_VIDEO_CHROME` 指定。在此目录运行：

```powershell
npm ci
npm run build
py -3.11 scripts/make-sound.py
npm run preview
npm run render
py -3.11 scripts/export-release.py
```

已有前摄帧序列可直接使用。重新编排前摄源文件时，用带 Pillow 的 Python 执行 `scripts/pack-verification-take.py`。正式使用的 7 秒源片是 `assets/photos/zhou-selfie.mp4`，本地打包用同一条生成结果，生产渲染不调用生成服务。

球鞋品牌文字和图形的打码素材已随工程保存。需要从原图重新导出时，运行 `node scripts/redact-sneakers.mjs`。

## 素材绑定

| 页面 | 实际绑定 | 来源 | 处理 | 检查点 |
| --- | --- | --- | --- | --- |
| 前摄核验 | `assets/photos/zhou-selfie.mp4` 及 `verify-motion/atlas.js` 指向的七张序列图 | 项目配置的方舟 Seedance 2.0，文本生成单次尝试，虚构人物 | 两次核验共用原始 24 fps 帧序列，提示与动作对齐 | 00:29–00:35、06:22–06:29 |
| 还款与劝阻 | `assets/ui/private/chat`、`assets/ui/bank/transfer.png`、`assets/stickers/episode-01-static/yellow-belly.png` | 既有组件和用户提供表情参考 | 先输入 ¥500 后取消支付，之后实际转出 ¥1,000 | 01:20–01:30、02:37–03:07 |
| 海上捞账单 | `assets/photos/hotpot.jpg` | [Miftah Rafli Hidayat · Pexels](https://www.pexels.com/photo/people-hands-holding-bowls-and-cooking-16143648/) | 裁到餐桌和锅碗 | 03:09 |
| 球鞋及朋友圈 | `assets/photos/new-sneakers-redacted.jpg`、父母头像、朋友圈组件 | [VVS · Pexels](https://www.pexels.com/photo/a-nike-shoes-on-top-of-the-box-5667963/) | 球鞋、鞋盒文字和标志做局部马赛克。订单、相册、草稿、朋友圈和相机缩略图引用同一打码素材 | 03:14、03:41、07:44 |
| 朋友圈可见范围 | `scripts/contacts.json`、`assets/photos/contacts`、本工程已有头像 | 既有项目和手机叙事技能的头像及日常图像 | 26 位联系人，最近联系和字母索引，勾选后的滚动保留两项状态 | 03:30–03:35 |
| 日期过渡 | `assets/photos/iphone15pro-blue-lock.jpg` | 延续前集锁屏资产 | 原壁纸叠加实时时针和按帧推进的日期 | 03:44–03:54 |
| 一个月后的朋友圈 | `assets/photos/december-pothos.jpg`、`assets/photos/december-cat.jpg` | [Roger Lim · Pexels](https://www.pexels.com/photo/close-up-of-pothos-plant-by-a-window-sill-35775784/) · [Melike · Pexels](https://www.pexels.com/photo/a-cat-on-a-sidewalk-13209102/) | 妈妈与老周搬绿萝、杨森喂猫，新动态带日期和评论 | 04:10–04:18 |
| 借款入口与额度检查 | `assets/marks/loan.png`、`assets/marks/loan-second.png`、`assets/ui/private/keyboard/dark-keycap.png` | 既有虚构借款应用图标、现有键帽素材 | 从桌面点开应用，最后一笔逐键输入、展示超限、清空并重输 | 00:23–00:25、05:06–05:08、06:10–06:20 |
| 班级群提醒及备忘录 | `assets/photos/tutor.jpg`、现有群聊和备忘录组件 | 延续项目里的辅导员角色与应用素材 | 群聊通知点击后与对应群消息一致，备忘录文字逐段输入 | 04:54–05:06 |
| 云岛音乐与灵动岛 | `assets/music/true-hero.mp3`、`assets/music/cover.jpg`、`assets/ui/music` | 用户给的音频与技能内的实机截图，[网易云音乐产品页](https://apps.apple.com/cn/app/id590338362)、[Alessandro Nofi · Pexels](https://www.pexels.com/photo/a-vinyl-record-on-a-turntable-5657556/)、[Lucide](https://lucide.dev/)、[Apple 灵动岛交互参考](https://developer.apple.com/design/human-interface-guidelines/live-activities) | 实机图中提取黑胶盘、唱针和控制键。播放贯穿借款和最后一把，灵动岛的状态跟随音轨 | 06:05–07:08 |
| 栖云借款扣款失败与催收来电 | `assets/marks/loan.png`、系统通知和电话组件 | 工程已有素材 | 最后一把输光与音乐暂停后弹出通知，来电紧随其后，拒接后转入微信 | 07:10–07:17 |
| 结束现场取景 | `assets/photos/balcony-raw.jpg`、`assets/photos/balcony-capture.jpg` | [Zhengyang TIAN · Pexels](https://www.pexels.com/photo/evening-view-of-chongqing-apartment-buildings-35875603/) | 重庆居民楼实拍竖裁，供取景、照片确认和最终动态共用 | 07:43、07:46、07:59 |
| 碎屏 | `assets/photos/crack-overlay.png` | [energepic.com · Pexels](https://www.pexels.com/photo/close-up-photo-of-iphone-tempered-glass-288479/) | 现有裂纹覆盖资产 | 08:06.4 |

前摄沿用四万四版的源片和计费记录。这次修订全部本地剪辑和渲染。

## 个人迁移样例

工程随附可复现的媒体素材和依赖锁文件。安装 `requirements.txt` 中的 Python 依赖。构建和混音会生成页面时间线与完整声音，预览和渲染会生成应用切换及证据截图。

首次复现使用完整发布导出。此工程已附刷脸源片和帧图册，可以用 `scripts/pack-verification-take.py` 从源片重建帧图册。仅更换发布音轨时，`--reuse-picture` 优先使用目录内已有的碎屏钩子版，也可复用本工程导出的叹气加量版。
