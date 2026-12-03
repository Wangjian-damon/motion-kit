---
id: number-flow
name: 动态数字流
layer: motion
nature: 节奏
platform: both
status: shipped
entry: numberFlow(el, value, { format }) / tokenizeNumber() / diffNumberFlow()
source: NumberFlow (@barvian) 的按位稳态滚动（仅滚变化位 + 个位对齐 + 读屏无障碍）
---

## 1 一句话

金额、定价切换（月付 ↔ 年付）、实时余额或计数器变动时，按个位稳定编号拆槽——**只有发生变化的数位平滑滚动**，未变数位与货币/千分位符号稳如磐石，搭配 `tabular-nums` 零水平抖动且读屏软件正常播报完整数值。

## 2 交互问题

传统数字动效有两大痛点：
1. 一次性入场计数器（`countUp`）每次改值都用 rAF 逐帧重算并重写整段文本，导致未变的高位跟着闪烁、频繁变动时主线程压力大；
2. 简单把字符串按从左到右索引拆列时，数字从 `$99` 涨到 `$100` 会让每一位都错位乱滚，且屏幕阅读器会把 0–9 滚筒全读成 `"0123456789..."`。

## 3 手感来源

来自 NumberFlow（`@barvian`）在定价页、金融看板与实时计费卡片中的数字流体验，去除 Web Component 运行时依赖：
- 取：从个位向左稳定编 key（`int-0, int-1, ...`）实现增减位不错位、只滚变化位、等宽数字（`tabular-nums`）零抖动、`aria-label` 与滚筒 `aria-hidden="true"` 分离读屏；
- 丢：重型自定义元素运行时、逐帧 JS 改写文本、未做读屏隔离的裸 0–9 列表。

## 4 参数与为什么

| 参数 | 值 | 为什么是这个值 |
|---|---|---|
| 行高与视窗高度 | `1.15em` | 比 `1em` 多留 0.15em 上下余量，避免中文字体混排或带下沉基线的字体（如部分衬线体）顶底被裁切 |
| 滚动时长 | `320ms` | 刚好让肉眼捕捉到数字“滑进新值”的因果感，又能在连续快速加减时随时中断跟上 |
| 缓动曲线 | `cubic-bezier(0.22, 1, 0.36, 1)` | 快起慢落，高位/低位同时滚时末尾轻稳落定不回弹晃眼 |
| 整数位 key 基准 | 从个位（`int-0`）向左编号 | `$99` → `$100` 时个位和十位原地保留槽位、仅左侧新增百位，绝不触发全列错位重绘 |

## 5 实现落点

- 纯函数分词与差分：`tokenizeNumber(str)`（拆出前缀/负号/按个位编号的整数位/千分位/小数点/小数位/后缀）与 `diffNumberFlow(prevStr, nextStr, prevValue, nextValue)`（计算每位是否变化与整体涨跌趋势）；
- 运行时控制器：`numberFlow(el, initialValue, { format, reduced })` 维护槽位节点复用、只改变化位的 `--mk-nf-d` 变量并同步 `aria-label`；
- CSS 原语：`.mk-nflow`（强制 `font-variant-numeric: tabular-nums`）+ `.mk-nflow__digit`（`overflow: hidden; height: 1.15em`）+ `.mk-nflow__reel`（合成层 `translate3d` 滑动）。

## 6 降级契约

**走 `motion` 档：减。** `prefers-reduced-motion: reduce` 下 `.mk-nflow__reel` 的 `transition-duration` 压到 `1ms`（首次挂载同样走 `.is-static` 无过渡），数值立刻直达目标，无滚动动画。

## 7 容易做错的地方

1. **按从左到右索引作为数位 key**：`99 → 100` 会把原本的 `9` 槽位复用到百位 `1`，导致所有数位集体错乱翻滚；整数区必须从**个位**向左计数。
2. **没做读屏隔离**：把 `0 1 2 3 4 5 6 7 8 9` 塞进 DOM 却不加 `aria-hidden="true"`，VoiceOver 会把 `$42` 朗读成 `"美元 0123456789 0123456789"`。必须在容器上写 `aria-label="$42"` 并隐藏所有视觉滚筒。
3. **漏写 `font-variant-numeric: tabular-nums`**：数字 `1` 与 `8` 宽度不等时，非等宽字体在切换瞬间会让前后文字和单位来回抖动。
4. **首次挂载时没关过渡**：节点刚插入默认在 `0`，下一帧滑到目标值会看着像“所有数字每次进场都从 0 猛翻一遍”。首帧必须静默落位。

## 8 AI 提示词

```text
实现一个零依赖的「动态数字流（Number Flow）」组件，用于价格切换（月付/年付）、余额、实时看板和计数器变动。

原理一句话：把格式化数字按「整数区从个位向左编号、小数区从十分位向右编号」拆成稳定槽位，每个数位维护一条 0–9 竖向 CSS 滚筒；数值更新时复用已有节点、仅修改变化位的单个位置变量，由合成层 `translate3d` 平滑滚到位，未变数位完全静止。

做法：
1. 纯函数 `tokenizeNumber(formattedStr)` 与 `diffNumberFlow(prevStr, nextStr, prevVal, nextVal)`：
   - 拆分前缀（如 `$` / `¥`）、负号、整数位、千分位逗号、小数点、小数位、后缀（如 `/mo` / `%`）；
   - 整数位 key 必须从个位向左递增（个位 `int-0`，十位 `int-1`，百位 `int-2`...），小数位向右递增（`frac-0`, `frac-1`...）；
   - 仅当同 key 的新旧数字不同，该槽位才发生滚动。
2. DOM 与 CSS（零 rAF 逐帧重绘）：
   - 容器：`display: inline-flex; align-items: baseline; font-variant-numeric: tabular-nums; line-height: 1.15;`
   - 单数位视窗：`display: inline-block; height: 1.15em; overflow: hidden; vertical-align: bottom;`
   - 内部 0–9 滚筒：`display: flex; flex-direction: column; transform: translate3d(0, calc(var(--digit) * -1.15em), 0); transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1);`
   - 首次渲染给滚筒加 `.is-static`（`transition: none`）静默落位，之后移除。
3. 无障碍读屏隔离：
   - 每次更新将完整纯文本写入容器 `aria-label`（如 `aria-label="$1,280.00"`）；
   - 所有视觉槽位与 0–9 滚筒必须标 `aria-hidden="true"`。

硬要求：
- 必须加 `font-variant-numeric: tabular-nums`，杜绝数字宽度抖动。
- 整数位必须从个位向左编 key，保证 `99 -> 100` 新增高位时不打乱低位。
- 必须用 `aria-label` + 子槽 `aria-hidden="true"` 隔离读屏。
- `prefers-reduced-motion: reduce` 下将滚筒过渡压到 `1ms`，直接跳到新值。

验收：
- 从 `$128` 切到 `$129` 时，仅个位 `8 -> 9` 滚动，`$`, `1`, `2` 像素级静止；
- 从 `$99` 切到 `$100` 时，新增百位不触发整行错位闪动；
- 快速连续切换 5 次数值，动画可随时平滑转向目标值无堆积卡顿；
- 检查 DOM 无障碍名称，仅读出完整格式化数值，不读出 0–9 滚筒。
```

**别让它做的**：
- 别在数字变动时整块 `innerHTML` 重建所有滚筒——那会让未变数位失去过渡甚至从 0 重滚。
- 别按从左到右索引给整数位编 key，位数增减时整串数字会错位乱滚。
- 别把 `0123456789` 裸露给屏幕阅读器，必须加 `aria-hidden="true"`。
