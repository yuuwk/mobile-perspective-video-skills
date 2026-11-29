# iPhone 系统素材

对象、数值和动态样式由剧本驱动。按选定的 iPhone 机型、iOS 版本和页面状态挑选同一套组件。

| 文件 | 用途 | 来源 |
| --- | --- | --- |
| `iphone15pro-blue-lock.jpg` | iPhone 15 Pro 蓝色钛金属原生壁纸 | [iClarified 壁纸档案](https://www.iclarified.com/91483/download-the-official-iphone-15-wallpaper-here) |
| `island.png`、`lock-camera.png`、`lock-flashlight.png` | 从 Apple 官方截图裁取的系统部件 | [Apple 锁屏指南](https://support.apple.com/zh-cn/108781) |
| `calculator/*.png` | Apple 深色计算器的 20 个键面及历史、模式切换控件 | [Apple 计算器指南](https://support.apple.com/zh-cn/guide/iphone/iph1ac0b5cc/ios) |
| `{browser,calc,calendar,clock,maps,notes,phone,photos,weather}.png` | Apple 系统应用图标 | [Apple App Store](https://apps.apple.com/cn/developer/apple/id284417353) |

从相对路径引用 PNG，保留边缘透明或原始暗色衬底。计算器键面按 4 列布置，用代码更新按压反馈、算式和显示值。切应用预览用对应时间的工程画面生成。[Apple App 切换指南](https://support.apple.com/zh-cn/118408)
