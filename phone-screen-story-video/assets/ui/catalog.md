# 手机界面素材

| 目录 | 素材 |
| --- | --- |
| `system/` | 信号、Wi‑Fi、电池外框、手势条、导航与锁屏快捷键 |
| `messaging/` | 消息语音、通话记录和应用角标 |
| `attachments/` | 聊天「＋」面板的通用图标 |
| `keyboard/` | 输入法的语言切换和删除 |
| `call/` | 通话小窗图标 |
| `location/` | 地图定位点和回到当前位置 |
| `camera/` | 快门、网格、焦点框、闪光灯与翻转镜头 |
| `bank/` | Finmori 卡面纹理及收支、筛选、转账等控件，附同目录 MIT 许可 |
| `discover/` | 发现页、朋友圈点赞、转账成功、资讯、定位和文件的 SVG 图标，附 [Lucide 许可](discover/LICENSE-Lucide.txt) |
| `private/chat/` | 从授权实机图单独提取的输入栏图标及带白字的绿色「发送」按钮 |
| `private/call/` | 从授权实机图单独提取的通话图标和虚化背景 |
| `private/attachments/` | 从授权实机图单独提取的八个附件图标。保留原符号的轮廓，统一为透明底 |
| `private/bubbles/` | 收到和发出的浅色、深色气泡素材，各有连续铺底、独立尾巴和共享样式 |
| `private/keyboard/` | 深色键帽纹理，从本机参考帧的单枚字母键提取，字母和按下状态由时间线提供 |
| `private/ios/` | iPhone 15 Pro 蓝色钛金属壁纸、部分系统 App 图标、灵动岛、锁屏快捷键和计算器键面。见 [来源和用法](private/ios/SOURCES.md) |

图标采用透明 PNG，背景采用 JPG。控件可以单独替换，放置位置与动态内容由工程的 HTML、CSS 和时间线定义。电量填充、键位候选、计时和计数可以按剧本设置。

用气泡时，载入 `private/bubbles/bubble.css`，把 `.bubble` 加在消息内容上。发出消息的容器使用 `.out`。四角和尾巴有固定尺寸，气泡的最大宽度、内边距和字体由工程配置。个人包中发出气泡的底图和尾巴均为实机图取样的 `#95EC69`。

深色聊天容器可用 `data-appearance="dark"` 选用同目录带 `-dark.png` 后缀的底图和尾巴。这组素材沿用参考气泡的轮廓，为深色背景配色。键帽纹理可用九宫格拉伸，并与输入栏、候选区和发送按钮一并抽帧检查。

导航图标、锁屏快捷图标、附件的相册、拍摄、视频、位置图标，以及通话小窗、定位和相机操作图标使用 Google Material Symbols Rounded。已将 SVG 转成 PNG 并调整前景色，许可见 [许可文件](LICENSE-Material-Symbols.txt)。[Material Symbols 源码](https://github.com/google/material-design-icons)

银行卡面和控件采用 Finmori 源文件，控件做了栅格化和调色。[Finmori 源码](https://github.com/KhoaSuperman/Finmori-ReactNativeWeb/tree/d6a2da01a8df89a78899dd7fecd244b093086577)

个人包有 `private/` 中的衍生素材，原始截图在技能的 `assets/private-reference/`。

表情包、头像、动态配图和骰子声见 [剧情媒体素材](../media/catalog.md)。
