---
id: accordion
name: 平滑折叠展开
layer: motion
nature: 连续
platform: both
status: shipped
entry: accordion(root, { single, collapsible }) / .mk-acc__panel
source: CSS Grid 0fr → 1fr 双向平滑折叠 + inert 键盘焦点隔离（全引擎一致，零 scrollHeight 测量）
---

## 1 一句话

用纯 CSS Grid 的 `grid-template-rows: 0fr → 1fr` 让手风琴、FAQ 和可折叠配置面板双向平滑伸缩，全程零 `scrollHeight` 测量、零 `max-height` 缓动失真，并在收起态自动用 `inert` 隔离键盘焦点。

## 2 交互问题

绝大多数前端折叠面板会掉进两个老坑：
1. 用 `max-height: 0 → 999px`：展开前 200ms 正常，收起时前 70% 时间都在空等 `999px` 降到真实高度，手感像卡顿了一拍；
2. 用 JS 测 `scrollHeight` 再写死 `height`：动态增删子内容或窗口缩放时立刻被裁切，且在 WebKit 里 `interpolate-size` 收起路径仍有硬切差异。

`grid-template-rows: 0fr → 1fr` 在 Chrome、Safari、Firefox 全引擎天然支持双向过渡，且面板展开后依然是自适应高度。

## 3 手感来源

来自现代 Web 平台 CSS Grid 轨道动画最佳实践与 Radix Accordion / Apple 设置面板的焦点隔离语义：
- 取：Grid 轨道 `0fr ↔ 1fr` 双向过渡 + 内部内容轻淡入上浮（避免收起像铡刀硬切文字）+ 箭头 `180°` 同步旋转 + 收起态 `inert`；
- 丢：依赖 `max-height` 猜测上限、依赖 `scrollHeight` 强制同步布局、或仅在 Chromium 双向生效的 `::details-content` 试验路径。

## 4 参数与为什么

| 参数 | 值 | 为什么是这个值 |
|---|---|---|
| 轨道过渡时长 | `260ms` | 落在日常容器切换的 200–300ms 黄金区：比 160ms 从容，又不会在连续点开 3 条 FAQ 时显得拖沓 |
| 缓动曲线 | `cubic-bezier(0.22, 1, 0.36, 1)` | 快起慢停，点击瞬间立刻响应展开，末段柔和停稳 |
| 内容淡出 / 淡入时长 | 收起 `140ms` / 展开 `200ms` | 收起时内容先于容器完全闭合前淡走，避免文字被边框“轧断”；展开时略慢让位给空间撑开 |
| 内容微位移 | `-4px → 0` | 仅 4px 的轻柔落位，提供方向线索而不让整段文字乱晃 |
| 箭头旋转 | `180deg` / `220ms` | 与展开主节奏错开 40ms 略早到位，视觉重心收束利落 |

## 5 实现落点

- 纯函数状态机：`nextAccordionState(openIds, targetId, { single, collapsible })`（支持单开、多开、禁止全关三种产品语义，可单测）；
- 交互控制器：`accordion(root, opts)` 同步 `is-open`、`aria-expanded` 与 `panel.inert`；
- CSS 原语：`.mk-acc__panel`（Grid 轨道）+ `.mk-acc__inner`（**必带 `min-height: 0; overflow: hidden`**）+ `.mk-acc__chev`。

## 6 降级契约

**走 `motion` 档：减。** `prefers-reduced-motion: reduce` 下 `grid-template-rows`、内容透明度与箭头旋转时长全部压到 `1ms`，去掉 `-4px` 位移，保留完整的开关状态与 `inert` 无障碍行为。

## 7 容易做错的地方

1. **忘了给内层包裹块写 `min-height: 0`**：Grid 子项默认 `min-height: auto`，即使外层设了 `grid-template-rows: 0fr`，面板也会被内容撑死、完全合不上。
2. **直接把 `padding` 写在 `.mk-acc__panel` 或 `.mk-acc__inner` 上**：`0fr` 时外层 padding 不会缩为 0，收起后仍会留下一条尴尬的空白缝。正确做法是把内边距写在 `.mk-acc__inner` 内部的子内容节点上。
3. **收起态没加 `inert`**：面板高度为 0 但 DOM 仍在树里，键盘用户按 `Tab` 会掉进看不见的链接或输入框里迷路。

## 8 AI 提示词

```text
实现一个平滑折叠展开的手风琴/折叠面板组件，零动画库依赖，全浏览器双向丝滑且键盘无障碍。

原理一句话：外层面板使用 CSS Grid 的 `grid-template-rows: 0fr -> 1fr` 驱动双向高度过渡，内层唯一子块设 `min-height: 0; overflow: hidden` 配合轻微透明度与 4px 位移，收起态通过 `inert` 隔离键盘焦点。

做法：
1. 纯函数状态机 `nextAccordionState(openIds, targetId, { single = true, collapsible = true })`：
   - 若 targetId 已展开：当 `collapsible` 为 false 且仅剩 1 项展开时保持不变，否则移除；
   - 若 targetId 未展开：单开模式返回 `[targetId]`，多开模式追加到集合。
2. DOM 与 CSS 结构（两层嵌套不可省）：
   - 外层面板：`display: grid; grid-template-rows: 0fr; transition: grid-template-rows 260ms cubic-bezier(0.22, 1, 0.36, 1);`
   - 展开态：`grid-template-rows: 1fr;`
   - 内层直接子元素：`min-height: 0; overflow: hidden; opacity: 0; transform: translate3d(0, -4px, 0); transition: opacity 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms cubic-bezier(0.22, 1, 0.36, 1);`
   - 展开态内层：`opacity: 1; transform: none; transition-duration: 200ms, 260ms;`
   - 内边距 `padding` 写在更内侧的内容块上，绝不写在 `0fr` 外壳或内层裁剪容器上。
   - 指示箭头：`transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`，展开时 `rotate(180deg)`。
3. 无障碍与键盘焦点：
   - 触发按钮必须是原生 `<button type="button">` 并维护 `aria-expanded="true|false"` 与 `aria-controls`；
   - 收起态面板必须设置 `inert`（以及 `aria-hidden="true"`），展开时移除 `inert`。

硬要求：
- 严禁使用 `max-height: 0 -> 999px`（收起延迟失真）或 JS 测量 `scrollHeight` 动画 `height`。
- 内层包裹节点必须同时写 `min-height: 0` 与 `overflow: hidden`。
- `prefers-reduced-motion: reduce` 下所有过渡压到 `1ms` 且清除 `translate3d` 位移。

验收：
- 展开与收起双向均为实时跟手曲线，无收起前空等现象；
- 展开后动态追加两行文字，面板自然撑高无裁切；
- 收起态按 Tab 键不会聚焦到面板内部任何链接或按钮；
- 连续快速点击触发按钮，动画可中途自然反向打断。
```

**别让它做的**：
- 别把 `padding` 直接写在 `grid-template-rows: 0fr` 的容器上，会导致收起后残留两条缝隙。
- 别用 `display: none` 立即隐藏收起态，那会直接砍断收起过渡。
- 别漏掉 `min-height: 0`，漏了在所有浏览器里都无法合拢到 0px。
