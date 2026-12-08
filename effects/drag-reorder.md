---
id: drag-reorder
name: 列表拖拽重排
layer: motion
nature: 权重
platform: both
status: shipped
entry: .mk-reorder / dragReorder() / reorderList() / targetSlotIndex()
source: Linear / iOS 列表重排（6px 死区防误触 + 邻项变量让位 + pointercancel 安全复位 + Alt+方向键无障碍兜底）
---

## 1 一句话

按住拖柄越过 6px 死区后抓起列表项，拖拽项跟随指针并轻抬阴影，其余邻项通过单一 `--shift-y` 变量让出空位，同时支持 `pointercancel` 安全复位与 `Alt + ↑/↓` 键盘重排。

## 2 交互问题

**自己写拖拽排序最容易踩三个坑：点按被当成拖拽、每帧改 DOM 顺序导致闪烁、`pointercancel` 后卡片卡在半空。** 必须先过死区再进拖拽，拖拽过程中只用 CSS `transform` 让邻项让位，松手瞬间才真正换 DOM/数组顺序。

## 3 手感来源

| 取什么 | 丢什么 |
|---|---|
| Linear / iOS 长按/拖柄重排的 `6px` 死区、微微抬升（`scale(1.015)` + 阴影）与邻项让位 | 每滑过 1px 就重排 React 状态树导致指针失焦跳帧 |
| `pointercancel` 一律取消复位 + 键盘 `Alt+ArrowUp/Down` 降级 | 只监听鼠标事件而丢掉触屏中断与键盘可用性 |

## 4 参数与为什么

| 参数 | 值 | 为什么是这个值 |
|---|---|---|
| 拖拽死区 `deadZone` | `6px` | 过滤手指轻微抖动与点击误触，超过 6px 才锁定为拖拽 |
| 抬起缩放 | `scale(1.015)` | 轻度突出“被抓起浮于层上”的物理层次，过大则遮挡邻行 |
| 邻项让位过渡 | `220ms ease-out` | 滑过中点时邻行让位干脆利落，不拖泥带水 |
| 拖拽项自身过渡 | `transition: none` | 拖拽过程中必须 1:1 零延迟跟手，任何过渡都会像粘了胶水 |

## 5 实现落点

```
src/core/product-ui.js   reorderList(items, fromIndex, toIndex) / targetSlotIndex(dragCenterY, midpoints) / dragReorder()
styles/motion.css          .mk-reorder / .is-dragging
```

## 6 降级契约

**走 `motion` 档：减，不关。**

`prefers-reduced-motion: reduce` 下邻项让位过渡压缩到 `1ms` 且去掉拖拽抬升缩放，拖拽与重排功能以及 `Alt + ↑/↓` 键盘操作保持 100% 可用。

## 7 容易做错的地方

**① 拖拽中途直接重排真实 DOM，导致 `setPointerCapture` 或滚动状态被打断。**
拖拽全程只写 `--drag-y` 和邻项 `--shift-y`，`pointerup` 落定时才执行一次 `reorderList()` 更新顺序并清零变量。

**② 忘记处理 `pointercancel`（如手机端系统边缘手势抢占）。**
收到 `pointercancel` 时绝对不能提交新顺序，必须把所有变量归零并退回拖拽前原位。

---

## 8 AI 提示词

**用途**：在任意技术栈里实现一个跟手、抗误触、不依赖重型 DnD 库的列表拖拽排序交互。

```text
实现一个零外部拖拽库的列表拖拽重排交互（Drag-to-Reorder），支持指针拖拽与键盘 Alt+上下键重排。

原理一句话：拖拽开始时缓存各行中点坐标，越过 6px 死区后仅用 transform 变量让拖拽项跟手且邻项平滑让位，松手一刻才提交不可变数组重排；系统抢占 pointercancel 时无条件复位。

做法：
1. 纯函数逻辑：
   - reorderList(items, fromIndex, toIndex)：返回重排后的新数组（越界自动钳制，索引相同直接浅拷贝返回，不原地修改入参）。
   - targetSlotIndex(dragCenterY, midpoints)：统计当前拖拽中心 Y 越过了多少个槽位中点，返回钳制在 [0, midpoints.length - 1] 的目标索引。
2. 指针与让位 CSS（全合成层）：
   - 普通项：transform: translate3d(0, var(--shift-y, 0px), 0); transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
   - 拖拽中项（.is-dragging）：z-index: 10; transition: none; transform: translate3d(0, var(--drag-y, 0px), 0) scale(1.015); 配克制浮起阴影。
   - 拖柄建议设置 touch-action: none，列表主体保留正常纵向滚动能力。
3. 事件生命周期：
   - pointerdown 记录起始坐标与各行中心点，调用 setPointerCapture；pointermove 位移 < 6px 不进入拖拽态。
   - 超过 6px 后写 --drag-y = dy，调用 targetSlotIndex 计算目标槽位，并给中间经过的兄弟项写 ±itemHeight 的 --shift-y 让位。
   - pointerup 时清零全部变量与状态类，若目标索引改变则调用 reorderList 提交新顺序；pointercancel 时清零变量直接取消，绝不提交变更。
4. 键盘无障碍：
   - 焦点在列表项上按 Alt+ArrowUp / Alt+ArrowDown 直接交换相邻顺序并保持焦点跟随移动。

硬要求：
- 拖拽过程中严禁每帧修改真实 DOM 顺序或触发列表全量重渲染。
- 拖拽项自身必须关闭 transition（transition: none），否则指针跟手严重滞后。
- pointercancel 必须无条件取消拖拽并回原位。
- prefers-reduced-motion: reduce 下将让位过渡压到 1ms 并取消抬升缩放。

验收：
- 轻点列表项（位移 < 6px）不触发拖拽与重排。
- 向下拖过第二项中点时，第二项在 220ms 内平滑上移让位；松手即稳定落槽。
- 拖拽途中触发 pointercancel，列表无条件恢复原顺序，无任何项悬空残留。
```

**别让它做的**：

- 别把 `touch-action: none` 挂在整个长列表容器上 —— 手机上用户划过列表时会完全滑不动页面。
- 别在 `pointermove` 里每帧 `splice` 数组 —— 高频重排 DOM 会导致指针捕获丢失与严重掉帧。
