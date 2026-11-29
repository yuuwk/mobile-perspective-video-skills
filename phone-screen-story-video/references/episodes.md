# 《没到账》制作样例

两集对应已完成版本的本地工程。个人完整包提供完整资源和锁文件；复制出来试验后，再改成新剧本。启动与输出见 [迁移说明](portability.md)。

| 工程 | 查什么 | 关键入口 |
| --- | --- | --- |
| [第 1 集](../assets/examples/episode-01/README.md) | 锁屏入账和妈妈提示、宿舍聊天、已建会话、相册和朋友圈、静态表情、计算器、虚构平台的逐轮操作和提现待审核 | [剧情时间线](../assets/examples/episode-01/scripts/story.mjs)、[角色历史](../assets/examples/episode-01/scripts/character-records.mjs)、[表情配置](../assets/examples/episode-01/scripts/stickers.mjs) |
| [第 2 集](../assets/examples/episode-02/README.md) | 接上审核、借款与刷脸、横跨一个月的日常记录、完整的金额链、音乐与灵动岛、15 声叹气、拍照发动态、片头和碎屏 | [剧情时间线](../assets/examples/episode-02/scripts/story.mjs)、[月度数据](../assets/examples/episode-02/scripts/month-continuity.json)、[音轨](../assets/examples/episode-02/scripts/make-sound.py)、[发布导出](../assets/examples/episode-02/scripts/export-release.py) |

## 核对样例的关键画面

- 两集使用同一规格 1080×1920、30 fps。第 1 集正文 390 秒，第 2 集正文 490 秒。第 2 集发布版加 4 秒封面与 1.2 秒碎屏钩子，总长 495.2 秒，报告时间点时加这 5.2 秒。
- 第 1 集从完整的输入和封盘判断结果，用银行流水证实到账，关键通知、钱包和平台记录的金额互相勾稽。动态先露日常，再从局部资金截图回到完整记录。朋友圈、头像和表情可从配置换人物。
- 第 2 集先写入完整的借贷和各账户事件，再检查入账提示、超限、刷脸、重输、转入、开奖和清零的帧。使用项目内前摄源片和帧图册复现动作。跨月以后的视频时间与页面日期分别核验。
- 第 2 集音乐播放点、灵动岛标志、暂停点和音轨由同一份配置约束。叹气晚于结算声，朋友圈最后一次叹气在录入完毕和按下发表之间。只调混音时按 [制作说明](production.md) 核验视频流、音频偏移和新增声音。
- 两个工程随附素材来源记录。它们包含个人组件与用户提供的媒体，使用范围以用户授权和原始许可为准。
- 两集均已内置组件动效桥接与效果窗口（`--fx-window`），接入方法见各集 `assets/fx/README.md`，使用原则见 [制作说明](production.md#组件动效)。
