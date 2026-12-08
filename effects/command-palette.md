---
id: command-palette
name: 命令面板与极速过滤
layer: motion
nature: 方向
platform: web
status: shipped
entry: .mk-cmdk / commandPalette() / nextCommandIndex() / filterCommands()
source: Linear / Raycast / Vercel Cmd+K 命令面板（顶部 scale(0.96) 落入 + 前缀优先过滤 + 焦点完整归还）
---

## 1 一句话

按下 `Cmd/Ctrl + K` 从屏幕上方 16vh 处以 `scale(0.96) + translateY(-8px)` 轻巧落入，提供前缀优先过滤、零延迟上下键高亮切换与关闭后精确焦点归还。

## 2 交互问题

**普通模态框直接套给命令面板有两个硬伤：重心过低且键盘失焦。** Cmd+K 是高频效率入口，从 `scale(0)` 中心炸开会阻断视线；关闭后若不把焦点还回触发前的元素，键盘用户会被直接丢回 `<body>` 顶部。

## 3 手感来源

| 取什么 | 丢什么 |
|---|---|
| Linear / Raycast 顶部 `16vh` 锚定、`150–200ms` 利落落入与前缀优先排序 | 全屏模糊遮罩配 `400ms` 弹性大缩放 |
| 列表高亮切换走 `0ms` 即时跳变（纯背景色微过渡 `120ms`） | 每按一次方向键都让高亮条跨行长距离动画追赶 |

## 4 参数与为什么

| 参数 | 值 | 为什么是这个值 |
|---|---|---|
| 顶部停靠高度 | `min(16vh, 120px)` | 搜索结果向下展开时面板中心仍在视线黄金区，不因列表变长而上下跳动 |
| 面板入场 | `scale(0.96) translateY(-8px) → 1` · `200ms ease-out` | `8px` 微落配合 `0.96` 缩放传达“从上方呼出”的方向感，200ms 不拖慢盲打 |
| 遮罩淡入 | `150ms ease-out` | 比面板快 50ms 完成，避免背景暗下去时面板还没到位 |
| 高亮切换 | `120ms` 背景色过渡 | 快速连按方向键时跟手不滞后 |

## 5 实现落点

```
src/core/product-ui.js   nextCommandIndex(current, count, delta) / filterCommands(items, query) / commandPalette()
styles/motion.css          .mk-cmdk / .mk-cmdk__dialog / .mk-cmdk__item
```

## 6 降级契约

**走 `motion` 档：减，不关。**

`prefers-reduced-motion: reduce` 下取消 `-8px` 位移与 `scale(0.96)` 缩放，时长压到 `1ms`，保留完整快捷键、过滤、回车执行与焦点归还。

## 7 容易做错的地方

**① 打开后没记住 `document.activeElement`，按 `Esc` 关闭后焦点丢失。**
必须在 `open()` 时缓存触发前的焦点节点，并在 `close()` 时显式 `prevFocus.focus()`。

**② 输入框在过滤空结果时按下回车或方向键抛出越界索引。**
`nextCommandIndex(current, count, delta)` 在 `count <= 0` 时必须安全返回 `-1`，并阻止空列表回车触发动作。

---

## 8 AI 提示词

**用途**：在任意 Web 技术栈里实现一个键盘优先、支持 `Cmd/Ctrl+K` 呼出与焦点归还的高速命令面板。

```text
实现一个键盘优先的命令面板（Command Palette），零动画库依赖。

原理一句话：面板固定停靠在视口上方 16vh 处，从 scale(0.96) + translateY(-8px) 轻巧落入，过滤列表保持前缀优先且高亮切换即时跟手，关闭时精确归还打开前的键盘焦点。

做法：
1. 纯函数工具：
   - filterCommands(items, query)：忽略大小写，按「label 前缀命中」排在「关键字/正文包含命中」前面；query 为空时返回完整列表。
   - nextCommandIndex(current, count, delta)：count <= 0 返回 -1；否则做安全环形取模 ((current + delta) % count + count) % count，支持负索引回绕。
2. 布局与动效（仅合成层）：
   - 遮罩层：position: fixed; inset: 0; display: grid; place-items: start center; padding-top: min(16vh, 120px); opacity 0 -> 1 (150ms cubic-bezier(0.22, 1, 0.36, 1))。
   - 对话框：transform-origin: 50% 0%; 关闭态 opacity: 0; transform: translate3d(0, -8px, 0) scale(0.96); 打开态 transform: translate3d(0, 0, 0) scale(1) (200ms cubic-bezier(0.22, 1, 0.36, 1))。
   - 列表项高亮：使用 role="listbox" / role="option" + aria-selected，仅对背景色做 120ms 过渡，严禁每按方向键加位移滞后。
3. 键盘与焦点闭环：
   - 监听 Cmd/Ctrl+K 切换开关（preventDefault）；打开瞬间缓存 document.activeElement 并在下一帧聚焦输入框。
   - ArrowDown / ArrowUp 调用 nextCommandIndex 移动高亮；Enter 执行当前选中项；Esc 或点击遮罩关闭并立即将焦点归还给打开前的元素。

硬要求：
- 严禁从 scale(0) 缩放或垂直居中弹出（列表增减时窗口会上下跳）。
- 必须保存并归还触发前的焦点，保证键盘用户 Esc 后无缝继续操作。
- prefers-reduced-motion: reduce 下取消位移与缩放，过渡压至 1ms。

验收：
- 按 Cmd/Ctrl+K 在 200ms 内平稳落入并自动聚焦搜索框；输入关键词即刻过滤且首项自动高亮。
- 列表高度随结果增减时，搜索框顶部锚点保持纹丝不动。
- 按 Esc 关闭后，document.activeElement 精确回到打开面板前的按钮/输入框。
```

**别让它做的**：

- 别把命令面板做在屏幕正中央 `place-items: center` —— 每次敲字过滤结果变少，搜索框都会上下乱跳。
- 别在用户狂按 `ArrowDown` 时加 `300ms` 延迟的高亮滑块 —— 高频键盘操作必须 0ms 跟手。
