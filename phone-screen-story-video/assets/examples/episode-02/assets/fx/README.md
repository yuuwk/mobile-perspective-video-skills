# 组件动效（fx）

本工程支持把 HyperFrames 注册表的组件（噪点、镜头晃动、扫光、转场等）接入自研渲染管线。
组件就是普通的 HTML/CSS/JS 源码，接进来后由 `drawFrame` 逐帧驱动，渲染结果可复现。

## 接入三步

**1. 拿组件源码。** 在任意临时目录：

```powershell
npx hyperframes catalog --query "<英文描述你想要的效果>" --json
npx hyperframes add <组件名> --json
```

下载走 GitHub，直连超时的话用 curl 走代理直接拉：
`https://raw.githubusercontent.com/heygen-com/hyperframes/main/registry/components/<名>/<名>.html`

**2. 接进页面**（改 `scripts/template.html`，然后 `npm run build`）：

- CSS 片段放进 `<style>`，HTML 片段放进 `<main>` 内合适层级
- 组件脚本能抽成独立文件就放 `assets/fx/`，用 `<script src>` 引入
- 组件的 GSAP 时间轴注册到 `window.__timelines`（名字别用 `phone-film`），
  `drawFrame` 每帧会自动 seek 所有非主时间轴；CSS 动画也会被自动钉帧，无需额外代码

**3. 声明效果窗口。** 组件动画是连续变化，渲染器默认只截剧情状态帧，会把动画冻住。
在页面里注册窗口（秒），窗口内自动改为逐帧捕获：

```js
window.phoneFxWindows = [{ start: 8.6, end: 10.65 }];
```

临时测试也可以在渲染时传参（可重复）：

```powershell
npm run render -- --fx-window=8.6,10.65
```

## 成本模型

- 窗口外：照旧状态去重，速度不变（约 0.1 秒/帧）
- 窗口内：逐帧捕获且画面带效果合成，约 0.5 秒/帧 —— **每 10 秒窗口 ≈ 多花 2.5 分钟**
- 全程生效的效果（如胶片噪点）等于全片逐帧，390 秒约 100 分钟，慎用；建议只在关键段落开

## 已踩过的坑

- `npx hyperframes add` 不读代理环境变量，GitHub 直连失败就用上面的 curl 方式
- `camera-shake` 在时间轴窗口外会残留 t=0 姿态偏移：在组件时间轴首尾各加一个
  `fx.set(target, { x:0, y:0, z:0, rotationX:0, rotationY:0, rotationZ:0, scaleX:1, scaleY:1 }, t)` 归位
- `shimmer-sweep` 默认白色 overlay 混合在白字上不可见：深色系页面改 `mix-blend-mode: multiply` + 彩色
- 不要对会被 `drawFrame` 重建 innerHTML 的元素（场景内消息、面板）挂组件时间轴，
  重绘后元素失效；挂在持久元素上（`#device`、`#status-bar`、`#island`、覆盖层）

## 验证清单

接入后渲染前跑一遍：

1. 同一帧 `drawPhoneFrame(n)` 画两次截图字节一致（确定性）
2. 人为拨乱组件动画后再画一次，画面回到原样（桥接受控）
3. `npm run render -- --fx-window=起,止` 日志出现 `FX windows add N captures`

参考实现：完整的组件接入示例（grain-overlay + camera-shake + shimmer-sweep）
曾在本工程的临时副本验证通过，接线脚本模式见 git 历史或向维护者索取。
