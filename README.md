# mobile-perspective-video-skills

手机视角视频 skills：用于策划和制作原创手机录屏叙事视频的两个技能，适用于 Claude Code 与 Codex。

## 技能

| 目录 | 用途 |
| --- | --- |
| `plan-phone-screen-story` | 策划。把点子、剧情梗概、现成聊天稿或参考视频发展成可制作的分镜脚本，安排伏笔、群聊/私聊、通知、朋友圈、定位等手机页面及其切换、屏显文案和音效。 |
| `phone-screen-story-video` | 制作。按设备外壳、通讯和内容应用分类设计界面，编排可信的状态变化与音画节奏，用 HyperFrames 工程本地渲染。内置《没到账》第 1、2 集可运行样例（`assets/examples`）。 |

两个技能配合使用：先用 `plan-phone-screen-story` 定稿策划脚本，再交给 `phone-screen-story-video` 制作。

## 安装

把两个技能目录整体复制到对应工具的 skills 目录：

- Claude Code：`~/.claude/skills/`（Windows 为 `%USERPROFILE%\.claude\skills`）
- Codex：`~/.codex/skills/`（设置了 `CODEX_HOME` 时用 `$CODEX_HOME/skills`）

```powershell
Copy-Item plan-phone-screen-story, phone-screen-story-video "$env:USERPROFILE\.claude\skills\" -Recurse
```

已存在同名技能时先移走或备份旧目录，避免新旧样例混合。

## 运行要求

制作样例工程需要：Node.js 22.12+、Chrome 或 Edge、FFmpeg/FFprobe、Python 3.11 及其依赖（NumPy、Pillow）。浏览器不在默认位置时，用环境变量 `PHONE_VIDEO_CHROME` 指定可执行文件路径。

## 构建与渲染样例

进入某一集工程目录，按顺序运行：

```powershell
npm ci
npm run build                    # 编译剧情 → index.html / timeline.json
py -3.11 scripts/make-sound.py   # 混音 → assets/sound.wav
npm run preview                  # 用 Chrome 抽关键帧，快速核对画面
npm run render                   # 逐帧截图 + ffmpeg 封装成 MP4
```

macOS 或 Linux 用 `npm` 和 `python3` 替换。`preview` 只截取关键状态帧到 `.runtime/`，用于快速检查；`render` 截取全部状态帧并封装成片。第 1 集成片输出为 `没到账-第01集-聊天界面修订净音版.mp4`，第 2 集还需额外运行 `py -3.11 scripts/export-release.py` 生成发布版。

复制样例为新项目时，把对应 `assets/examples/episode-01` 或 `episode-02` 目录整体复制到技能目录之外即可。

## 素材与授权

技能内的界面素材、字体和样例资产来自各自许可的出处，授权说明见对应目录的 `LICENSE-*` 与 `SOURCES.md`。`assets/private-reference/` 与 `assets/**/private/` 为本机实机参考和个人组件，仅供个人迁移使用。
