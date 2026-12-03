---
id: anchor-popover
name: 原生锚点浮层
layer: motion
nature: 方向
platform: both
status: shipped
entry: anchorPopover(trigger, popover, { placement, gap }) / placeAnchored()
source: CSS Anchor Positioning（position-area + flip-block）与纯函数视口翻转/触发对齐缩放降级
---

## 1 一句话

让气泡面板、下拉菜单或操作浮层牢牢贴住触发按钮：优先走原生 CSS Anchor Positioning，并在不支持或受限于定位容器时自动切到纯函数视口翻转与触发器对齐的 `scale(0.95)` 弹出，零 Floating UI 运行时依赖。

## 2 交互问题

业务里几乎每个工具栏和表格行都有“点按钮弹一个小面板”的需求：
- 自己写 `top: 100%; left: 0` 一到屏幕底部或右侧边缘立刻被裁切出界；
- 引整套定位库（Floating UI / Popper）为了一个轻量气泡增加依赖体积；
- 哪怕位置算对了，如果 `transform-origin` 没对齐触发按钮、或者从 `scale(0)` 弹出来，观感依然廉价僵硬。

## 3 手感来源

来自 W3C CSS Anchor Positioning 实测规范（Chrome / WebKit 双引擎验证）与 Emil Kowalski 的触发锚点缩放原则：
- 取：原生 `position-area` + `position-try-fallbacks: flip-block` 零 JS 定位模型、纯函数视口自动翻转/夹取降级、`transform-origin` 动态对准触发器中心、`scale(0.95) -> 1` 克制弹出；
- 丢：每帧无条件重排监听、把物理方位和逻辑 `span-*` 混写（静默失效）、从 `scale(0)` 暴弹。

## 4 参数与为什么

| 参数 | 值 | 为什么是这个值 |
|---|---|---|
| 间距 `gap` | `8px` | 既清晰断开按钮与浮层的视觉粘连，又保持一眼可辨的归属关系 |
| 视口安全边距 `padding` | `8px` | 避免浮层紧贴屏幕边线产生压迫或被圆角屏幕裁掉 |
| 初始缩放 | `scale(0.95)` | 严禁 `scale(0)`：从 0.95 结合 `opacity: 0` 轻抬，既有“从按钮里长出来”的方向感又克制稳重 |
| 进出场时长 | `180ms`（位置/缩放）/ `140ms`（透明度） | 浮层属于高频工具操作，压在 200ms 内响应利落 |
| `transform-origin` 水平钳制 | `8% .. 92%` | 即使浮层被视口夹住偏离按钮正中，缩放锚点仍精准指回触发按钮中心 |

## 5 实现落点

- 纯函数定位器：`placeAnchored(anchorRect, popRect, viewport, { placement, gap, padding })` → 返回 `{ x, y, side, flipped, origin }`，覆盖底部溢出自动翻顶、左右边界夹取与触发器对齐原点；
- 交互控制器：`anchorPopover(trigger, popover, opts)` 管理打开/关闭、点击外部收起、`Escape` 收起并把焦点还给触发按钮、`aria-expanded` 同步；
- CSS 原语：`.mk-apop`（仅通过 `--mk-apop-x/y/origin` 与 `transform` 定位，不触碰动画期布局重排）。

## 6 降级契约

**走 `motion` 档：减。** `prefers-reduced-motion: reduce` 下时长压到 `1ms`、取消 `scale(0.95)` 缩放形变，保留精确落点与开关显隐。

## 7 容易做错的地方

使用原生 CSS Anchor Positioning 时，双引擎实测踩过 **5 条反直觉陷阱**：
1. **写了 `left: 0` 或 `top: 0` 会让那一轴的 `position-area` 静默失效**：`position-area` 只填充仍为 `auto` 的 inset 属性，必须留空或显式 `inset: auto`。
2. **物理方向与逻辑 `span-*` 混写整条声明无效**：`bottom span-inline-start` 会直接算成 `none` 掉到 `(0, 0)`；必须全逻辑（`block-end span-inline-end`）或全物理（`bottom span-right`）。
3. **`span-*` 表达的是“生长方向”而非“对齐边”**：`span-left` 表示右缘贴齐锚点右缘并向左生长（即右对齐）；`block-end inline-start` 是整块放到锚点左边**外面**，想要下方左对齐应写 `block-end span-inline-end`。
4. **按 `Escape` 关掉浮层后忘了把焦点还给触发按钮**：键盘用户焦点会直接掉回 `document.body`。
5. **从 `scale(0)` 或居中 `50% 50%` 弹出**：会彻底失去浮层与触发按钮的因果连接。

## 8 AI 提示词

```text
实现一个零定位库依赖的锚点浮层（Popover / 下拉面板），支持视口边缘自动翻转与触发对齐的克制弹出。

原理一句话：支持原生 CSS Anchor Positioning 时优先用 `position-area` + `position-try-fallbacks: flip-block`；通用降级使用纯函数按锚点矩形、浮层尺寸与视口计算落点、自动上下翻转、水平安全夹取以及对齐触发器中心的 `transform-origin`，再以 `scale(0.95) -> 1` 弹出。

做法：
1. 纯函数 `placeAnchored(anchorRect, popRect, viewport, { placement = 'bottom-start', gap = 8, padding = 8 })`：
   - 优先放在目标侧（`belowY = anchor.top + anchor.height + gap` 或 `aboveY = anchor.top - pop.height - gap`）；若目标侧溢出视口且对侧放得下，自动翻转 `side` 并标记 `flipped = true`；
   - 水平坐标按 `start / center / end` 对齐后钳制在 `[padding, viewport.width - pop.width - padding]`；
   - 计算 `originX = clamp(((anchorCenterX - x) / pop.width) * 100, 8, 92)`、`originY = side === 'top' ? 100 : 0`，输出 `origin = "${originX}% ${originY}%"`。
2. 原生 CSS Anchor Positioning 路径（渐进增强）：
   - 触发器写 `anchor-name: --trigger-a`；浮层写 `position-anchor: --trigger-a; inset: auto; position-area: block-end span-inline-end; position-try-fallbacks: flip-block, flip-inline;`
   - 严禁在该浮层上写 `left: 0` / `top: 0`，严禁混写物理与逻辑词（如 `bottom span-inline-start`）。
3. 克制进出场动画：
   - 关闭态：`opacity: 0; pointer-events: none; transform-origin: var(--origin); transform: translate3d(var(--x), var(--y), 0) scale(0.95);`
   - 打开态：`opacity: 1; pointer-events: auto; transform: translate3d(var(--x), var(--y), 0) scale(1);`
   - 过渡：`opacity 140ms cubic-bezier(0.22, 1, 0.36, 1), transform 180ms cubic-bezier(0.22, 1, 0.36, 1)`。
4. 交互与无障碍：
   - 触发按钮同步 `aria-expanded="true|false"`；
   - 点击外部自动收起；按 `Escape` 收起并立即调用 `trigger.focus()` 归还焦点。

硬要求：
- 严禁从 `scale(0)` 弹出，严禁入场使用 `ease-in`。
- 浮层在屏幕底边放不下时必须自动翻到触发器上方，且 `transform-origin` 随之切到 `100%`（底边）。
- `prefers-reduced-motion: reduce` 下过渡压到 `1ms` 且取消缩放位移。

验收：
- 触发器贴近视口底边打开时，浮层自动翻到上方且不溢出视口；
- 触发器贴近右边缘打开时，浮层自动向左夹回视口内，且缩放原点仍指向按钮中心；
- 按 Escape 收起后，键盘焦点准确回到触发按钮上。
```

**别让它做的**：
- 别在原生 CSS Anchor 浮层上写 `left: 0; top: 0`——会静默废掉 `position-area`。
- 别混写 `bottom span-inline-start`（物理 + 逻辑），浏览器会把整条声明判为 `none`。
- 别为单个轻量气泡强行引入庞大的定位第三方库或每帧轮询 `getBoundingClientRect()`。
