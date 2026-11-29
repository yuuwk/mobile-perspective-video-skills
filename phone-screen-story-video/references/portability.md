# 迁移与故障排查

## 把技能装到新电脑

解压到空目录，把 `phone-screen-story-video` 和 `plan-phone-screen-story` 两个文件夹放进 Codex 用户技能目录。Windows 默认是 `%USERPROFILE%/.codex/skills`，macOS 或 Linux 默认是 `~/.codex/skills`。使用自定义 `CODEX_HOME` 时，放进该目录的 `skills`。打开新对话让 Codex 发现两个技能。

个人完整包带《没到账》两集的代码、依赖锁文件、可用资源和个人参考图。制作技能的 [样例索引](episodes.md) 指向两套工程。公开分发版提供规则和可公开复用的素材，内置剧集应从个人完整包取得。

## 复制并验证一集

安装 Node.js 22.12+、npm、Chromium（Chrome 或 Edge）、FFmpeg/FFprobe、Python 3.11+。FFmpeg/FFprobe 要在 PATH。首次安装 npm 和 Python 依赖通常需要联网，渲染使用项目本地文件。

```powershell
Copy-Item "<技能目录>/assets/examples/episode-01" "<新项目目录>" -Recurse
Set-Location -LiteralPath "<新项目目录>"
npm.cmd ci
py -3.11 -m pip install -r requirements.txt
npm.cmd run build
py -3.11 scripts/make-sound.py
npm.cmd run preview
npm.cmd run render
```

复制第 2 集时把源目录换成 `episode-02`。新项目目录须不存在。第 2 集完成正文渲染后，再运行 `py -3.11 scripts/export-release.py` 生成带封面、碎屏钩子、水印和音效的发布版。macOS 或 Linux 用 `npm` 和 `python3` 替换 Windows 命令。只想检查关键画面时，`npm run preview` 会输出抽帧到项目的 `.runtime/`。

项目可位于带中文或空格的路径。浏览器不在默认位置时，为当前终端设置 `PHONE_VIDEO_CHROME` 或 `PUPPETEER_EXECUTABLE_PATH`，值是浏览器可执行文件的路径。媒体、字体和脚本以项目相对路径加载。第 2 集随附刷脸源片和帧图册，生成样例不需要重新调用付费服务。

### 常见问题

- `npm ci` 找不到包时核对 Node、npm 和首次安装的网络条件。锁文件与 `package.json` 一起复制。
- 渲染前缺 `assets/sound.wav` 时先构建时间线，再运行混音脚本。切应用和证据的截图由浏览器在预览或渲染时生成。
- 仅替换第 2 集音轨时，`--reuse-picture` 需要已有对应的发布画面。若这是首次渲染，先跑完整发布导出。重新排列镜头或改变总时长时使用完整导出并复核音画。
- 保留文件名和层级。改动素材路径后重新构建并检查浏览器取帧错误，不从旧工程的绝对路径兜底。

## 带走已写好的工程

复制 `scripts/`、`assets/`、本集分镜、`package.json`、`package-lock.json` 与 Python 依赖清单。可保存 `index.html` 和 `timeline.json` 或从源重新构建。保留自己需要的完成版 MP4。浏览器缓存、`node_modules`、生成帧和含密钥的 `.env` 在各电脑独立管理。

## 样例与素材维护

更新样例时，先确认相对路径、素材用途和来源。成片、用于生成的账号或密钥、渲染缓存及原始聊天附件留在各自项目。素材的披露范围按用户授权及来源许可处理。
