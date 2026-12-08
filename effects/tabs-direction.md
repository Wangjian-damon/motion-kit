---
id: tabs-direction
name: 方向感知 Tab 切换
layer: motion
nature: 方向
platform: both
status: shipped
entry: .mk-dtabs / directionalTabs() / tabDirection() / nextTabIndex()
source: iOS 分段页面 / Framer / Rauno（按索引差值决定 +14px / -14px 入场方向，首帧不动画）
---

## 1 一句话

比较目标 Tab 与当前 Tab 的索引差计算切换方向（`+1` 右进 / `-1` 左进），让新面板仅做克制的 `14px` 水平微移淡入，同时保证首次挂载不播放冗余入场动画。

## 2 交互问题

**普通 Tab 面板切换常见两种坏手感：要么瞬间硬切失去空间方向感，要么硬滑整屏宽度显得拖沓晕眩。** 按左右索引差给 `±14px` 轻移，既能明确传达“往左翻还是往右翻”，又不会让高频切 Tab 拖慢操作节奏。

## 3 手感来源

| 取什么 | 丢什么 |
|---|---|
| iOS / Rauno 方向感知面板的“方向信号 + 微位移（`14px`）+ 首帧静默” | `100%` 全宽横推滑动（长距离扫动极易视觉疲劳） |
| 左右方向键 + `Home`/`End` 标准 WAI-ARIA Tabs 键盘规范 | 只有点击而无键盘焦点切换 |

## 4 参数与为什么

| 参数 | 值 | 为什么是这个值 |
|---|---|---|
| 位移距离 | `±14px` | 足够眼睛读出左右方向线索，同时距离短到不引起眩晕 |
| 时长与曲线 | `opacity 180ms` / `transform 220ms ease-out` | 快速利落，符合高频微交互克制节奏 |
| 首次挂载 | `.is-static`（`transition: none`） | 页面首屏就该直接到位，不应该自己从旁边滑进来 |

## 5 实现落点

```
src/core/product-ui.js   tabDirection(prevIndex, nextIndex) / nextTabIndex(current, count, key) / directionalTabs()
styles/motion.css          .mk-dtabs
```

## 6 降级契约

**走 `motion` 档：减，不关。**

`prefers-reduced-motion: reduce` 下取消 `±14px` 横向位移，时长压至 `1ms`，保留完整 Tab 切换、状态高亮与键盘导航。

## 7 容易做错的地方

**① 只给单个方向写动画（永远从右滑入），往回切前一页时方向感反了。**
必须用 `tabDirection(prev, next)` 写入 `--tab-dir`（`+1` 或 `-1`），保证切到更靠左的 Tab 时内容从左侧 `-14px` 滑入。

**② 切换瞬间内容高度跳变或旧面板占位把新面板挤到下面。**
非激活面板应隐藏占位（如 `hidden` 或同格叠放），且切入动画只在激活面板上触发。

---

## 8 AI 提示词

**用途**：在任意技术栈里实现一个方向感知、克制微移、符合 WAI-ARIA 键盘规范的 Tab 内容切换容器。

```text
实现一个方向感知的 Tab 内容切换组件（Direction-Aware Tabs），零动画库依赖。

原理一句话：通过纯函数对比前一次与目标 Tab 索引差输出方向信号 (+1 / -1) 写入 CSS 变量，激活面板仅从 ±14px 淡入归位，首屏初始化跳过过渡。

做法：
1. 纯函数状态逻辑：
   - tabDirection(prevIndex, nextIndex)：next > prev 返回 1，next < prev 返回 -1，相等返回 0。
   - nextTabIndex(current, count, key)：处理 ArrowRight（向后环形）、ArrowLeft（向前环形）、Home（0）、End（count - 1）。
2. 样式与方向变量（仅合成层）：
   - 面板默认：opacity: 0; transform: translate3d(calc(var(--tab-dir, 1) * 14px), 0, 0); transition: opacity 180ms cubic-bezier(0.22, 1, 0.36, 1), transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
   - 激活态（.is-active）：opacity: 1; transform: translate3d(0, 0, 0);
   - 初始化静默态（.is-static）：transition: none;（首屏挂载直接落定，切换时再移除）。
3. 无障碍与键盘交互：
   - Tab 按钮使用 role="tab" + aria-selected + tabindex（当前项为 0，其余为 -1），面板使用 role="tabpanel" 与 hidden 同步。
   - 监听 ArrowLeft / ArrowRight / Home / End 切换选中并同步移动焦点。

硬要求：
- 严禁使用整屏 100% 宽度滑动（会造成高频切 Tab 晕眩与拖慢）。
- 首次渲染不得播放滑入动画。
- prefers-reduced-motion: reduce 下去掉 ±14px 位移并将过渡压到 1ms。

验收：
- 从第 1 个 Tab 切到第 3 个，内容从右侧 +14px 轻巧淡入；从第 3 个切回第 1 个，内容从左侧 -14px 淡入。
- 键盘 Tab 聚焦当前标签后，左右方向键与 Home/End 可流畅切换并同步焦点。
- 首屏打开瞬间无多余横向滑入闪烁。
```

**别让它做的**：

- 别把所有方向的切换都写死成 `translateX(20px) -> 0` —— 往回切时还从右边飞进来会立刻破坏空间模型。
- 别给每个 Tab 内容加超过 `250ms` 的切入时长 —— 连续切换标签时会让人觉得界面反应迟钝。
