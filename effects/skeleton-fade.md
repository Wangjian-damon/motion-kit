---
id: skeleton-fade
name: 骨架屏防闪平滑交接
layer: motion
nature: 连续
platform: both
status: shipped
entry: .mk-skel / skeletonFade() / skeletonRemaining()
source: Linear / Vercel 加载交接（120ms 防快接口闪屏 + 220ms 最短展示时长 + 合成层扫光交叉淡入）
---

## 1 一句话

用 120ms 延时门槛过滤极快响应（快接口直接跳过骨架屏不闪一帧），一旦出现骨架屏则至少稳定停留 220ms 后再与真实内容交叉淡入交接。

## 2 交互问题

**普通骨架屏最廉价的一幕是“一闪而过”：接口 50ms 返回时骨架屏刚画出来就被撤掉，屏幕抽风一样闪一帧；而骨架屏与真实内容硬切又显得页面生硬跳变。** 需要一套双阈值计时器配合成层扫光与淡入。

## 3 手感来源

| 取什么 | 丢什么 |
|---|---|
| Linear / Vercel 的“快响应不亮骨架 + 已亮起必撑满最短驻留”防闪节拍 | 接口一发起就立刻渲染骨架屏、一回来就瞬间硬切销毁 |
| 合成层 `translate3d(-100% -> 100%)` 扫光 | 动画 `background-position`（每帧触发主线程重绘） |

## 4 参数与为什么

| 参数 | 值 | 为什么是这个值 |
|---|---|---|
| 延时门槛 `delay` | `120ms` | 120ms 内完成的本地缓存或极快接口用户感知为“瞬时”，不该看见骨架屏 |
| 最短驻留 `minShow` | `220ms` | 既然过了 120ms 露出了骨架，至少停满 220ms 再切走，防止“闪一帧”视觉噪点 |
| 交接淡入 | `200ms ease-out` | 真实内容柔和浮现覆盖，不生硬闪切 |
| 扫光周期 | `1.4s ease-in-out infinite` | 从容平稳的呼吸节奏，不焦虑 |

## 5 实现落点

```
src/core/product-ui.js   skeletonRemaining(startedAt, now, { delay, minShow }) / skeletonFade()
styles/motion.css          .mk-skel / .mk-skel__shimmer / .mk-skel__body
```

## 6 降级契约

**走 `motion` 档：减，不关。**

`prefers-reduced-motion: reduce` 下停止扫光动画（`animation: none`，保留安静的占位灰块）并将内容交接过渡压至 `1ms`，防闪计时契约依然保留。

## 7 容易做错的地方

**① 用 `background-position` 做骨架屏扫光。**
`background-position` 动画在低端机与移动端 WebView 上会触发连续重绘；必须用伪元素 `::after` 配合 `transform: translate3d(-100% -> 100%, 0, 0)` 跑在合成层。

**② 只给“数据返回”设延时，忘了在组件卸载时清理 `setTimeout`。**
`destroy()` 必须同时清理延时显示与延时隐藏两个定时器并置 `alive = false`。

---

## 8 AI 提示词

**用途**：在任意技术栈里实现一个不闪屏、零重绘扫光、平滑交接真实内容的骨架屏加载控制器。

```text
实现一个防闪屏的骨架屏平滑交接组件（Anti-Flash Skeleton Crossfade），零动画库依赖。

原理一句话：纯函数计时器为异步加载加上「120ms 延时显露 + 220ms 最短驻留」双保险，快接口直接零骨架闪烁跳过，慢接口由合成层扫光占位并 200ms 柔和淡入真实内容。

做法：
1. 纯函数计时器 skeletonRemaining(startedAt, now, { delay = 120, minShow = 220 })：
   - elapsed = now - startedAt；若 elapsed < delay，返回 { showSkeleton: false, remaining: 0 }（直接跳过骨架屏）。
   - 否则返回 { showSkeleton: true, remaining: Math.max(0, minShow - (elapsed - delay)) }。
2. 零重绘合成层扫光 CSS：
   - 占位条设为 position: relative; overflow: hidden;
   - 扫光层放在 ::after：position: absolute; inset: 0; transform: translate3d(-100%, 0, 0); background: linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent); animation: skel-sweep 1.4s ease-in-out infinite;
   - 内容层：transition: opacity 200ms cubic-bezier(0.22, 1, 0.36, 1); 加载态 opacity: 0，就绪态 opacity: 1。
3. 生命周期与可访问性：
   - 加载态时外层设置 aria-busy="true"，骨架屏设 aria-hidden="true"。
   - 卸载时清理所有定时器防止内存泄漏。

硬要求：
- 扫光必须使用 ::after + transform: translate3d()，严禁动画 background-position。
- 必须具备 120ms 延时显露与 220ms 最短停留防闪逻辑。
- prefers-reduced-motion: reduce 下停止扫光动画（animation: none），保留静态占位块，淡入压到 1ms。

验收：
- 模拟 60ms 返回的快接口：全程不出现一帧骨架屏闪烁，直接显示内容。
- 模拟 150ms 返回的慢接口：120ms 处显露骨架，并在至少停留满 220ms 后再 200ms 淡入真实内容。
- 减弱动效模式下扫光完全静止，无多余闪烁。
```

**别让它做的**：

- 别用 `animate-pulse` 或大面积高对比闪烁块 —— 多条同时狂闪会造成强烈的视觉压迫。
- 别在请求发起第 0ms 就立刻切到骨架屏 —— 绝大多数缓存或快请求在 100ms 内完成，硬露骨架反而显得卡顿。
