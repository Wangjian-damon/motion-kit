/**
 * product-ui.js — 高频日常业务 UI 交互原语（零运行时依赖）：
 *   1. accordion     — 纯 CSS Grid 0fr → 1fr 双向折叠展开 + inert 焦点隔离
 *   2. anchorPopover — 原生 CSS Anchor Positioning + 纯函数视口翻转/锚点缩放降级
 *   3. numberFlow    — 动态数字流（仅变化位按涨跌方向滚动 + 个位对齐 + 读屏友好）
 */
import { resolveReduced } from './motion-pref.js';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/* ---------------- 1. 平滑折叠展开（accordion） ---------------- */

/**
 * 纯函数：计算手风琴下一次展开集合。
 * @param {Iterable<string>} openIds 当前已展开的项 id
 * @param {string} targetId 点击切换的项 id
 * @param {{ single?: boolean, collapsible?: boolean }} [opts]
 * @returns {string[]}
 */
export function nextAccordionState(openIds, targetId, { single = false, collapsible = true } = {}) {
  const cur = new Set(openIds || []);
  const id = String(targetId ?? '');
  if (!id) return [...cur];

  const isOpen = cur.has(id);
  if (isOpen) {
    if (!collapsible && cur.size <= 1) return [...cur];
    cur.delete(id);
    return [...cur];
  }
  if (single) return [id];
  cur.add(id);
  return [...cur];
}

export function accordion(root, { single = true, collapsible = true, defaultOpen = [], onChange } = {}) {
  if (!root || typeof document === 'undefined') {
    return { toggle() {}, setOpen() {}, getOpen: () => [], destroy() {} };
  }
  root.classList.add('mk-acc');

  const items = [...root.querySelectorAll('[data-mk-acc-item]')];
  let open = new Set(defaultOpen.map(String));

  const sync = () => {
    for (const item of items) {
      const id = item.getAttribute('data-mk-acc-item') || '';
      const isOpen = open.has(id);
      const trigger = item.querySelector('[data-mk-acc-trigger]');
      const panel = item.querySelector('[data-mk-acc-panel]');
      item.classList.toggle('is-open', isOpen);
      if (trigger) trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      if (panel) {
        panel.inert = !isOpen;
        panel.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
      }
    }
  };

  const setOpen = (ids) => {
    open = new Set((ids || []).map(String));
    sync();
    onChange?.([...open]);
  };

  const toggle = (id) => {
    setOpen(nextAccordionState(open, id, { single, collapsible }));
  };

  const offs = items.map((item) => {
    const id = item.getAttribute('data-mk-acc-item') || '';
    const trigger = item.querySelector('[data-mk-acc-trigger]');
    if (!trigger) return () => {};
    const onClick = () => toggle(id);
    trigger.addEventListener('click', onClick);
    return () => trigger.removeEventListener('click', onClick);
  });

  sync();

  return {
    toggle,
    setOpen,
    getOpen: () => [...open],
    destroy() {
      offs.forEach((f) => f());
    },
  };
}

/* ---------------- 2. 原生锚点浮层（anchor-popover） ---------------- */

/**
 * 纯函数：为锚点浮层计算落点坐标、自动翻转后的实际方位与触发对齐的 transform-origin。
 *
 * @param {{ left:number, top:number, width:number, height:number }} anchor 锚点矩形
 * @param {{ width:number, height:number }} pop 浮层尺寸
 * @param {{ width:number, height:number }} viewport 可用视口尺寸
 * @param {{ placement?: string, gap?: number, padding?: number }} [opts]
 */
export function placeAnchored(anchor, pop, viewport, { placement = 'bottom-start', gap = 8, padding = 8 } = {}) {
  const aw = Math.max(0, Number(anchor?.width) || 0);
  const ah = Math.max(0, Number(anchor?.height) || 0);
  const ax = Number(anchor?.left) || 0;
  const ay = Number(anchor?.top) || 0;
  const pw = Math.max(0, Number(pop?.width) || 0);
  const ph = Math.max(0, Number(pop?.height) || 0);
  const vw = Math.max(pw + padding * 2, Number(viewport?.width) || 0);
  const vh = Math.max(ph + padding * 2, Number(viewport?.height) || 0);

  const [rawSide, rawAlign = 'center'] = String(placement || 'bottom-start').split('-');
  const preferTop = rawSide === 'top';

  const belowY = ay + ah + gap;
  const aboveY = ay - ph - gap;
  const fitsBelow = belowY + ph <= vh - padding;
  const fitsAbove = aboveY >= padding;

  let side = preferTop ? 'top' : 'bottom';
  if (preferTop && !fitsAbove && fitsBelow) side = 'bottom';
  else if (!preferTop && !fitsBelow && fitsAbove) side = 'top';

  const y = clamp(side === 'top' ? aboveY : belowY, padding, Math.max(padding, vh - ph - padding));

  let rawX = ax + (aw - pw) / 2;
  if (rawAlign === 'start') rawX = ax;
  else if (rawAlign === 'end') rawX = ax + aw - pw;

  const x = clamp(rawX, padding, Math.max(padding, vw - pw - padding));

  // transform-origin 对齐触发器几何中心（相对浮层百分比），确保 scale(0.95) 从按钮长出
  const triggerCx = ax + aw / 2;
  const ox = pw > 0 ? clamp(((triggerCx - x) / pw) * 100, 8, 92) : 50;
  const oy = side === 'top' ? 100 : 0;

  return {
    x: Math.round(x),
    y: Math.round(y),
    side,
    flipped: side !== (preferTop ? 'top' : 'bottom'),
    origin: `${Math.round(ox)}% ${oy}%`,
  };
}

export function anchorPopover(trigger, popover, { placement = 'bottom-start', gap = 8, container } = {}) {
  if (!trigger || !popover || typeof document === 'undefined') {
    return { open() {}, close() {}, toggle() {}, isOpen: () => false, destroy() {} };
  }
  popover.classList.add('mk-apop');
  let opened = false;

  const position = () => {
    const host = container || popover.offsetParent || document.documentElement;
    const hr = host === document.documentElement ? { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight } : host.getBoundingClientRect();
    const tr = trigger.getBoundingClientRect();
    const pr = { width: popover.offsetWidth || 180, height: popover.offsetHeight || 80 };
    const anchorRel = { left: tr.left - hr.left, top: tr.top - hr.top, width: tr.width, height: tr.height };
    const pos = placeAnchored(anchorRel, pr, { width: hr.width, height: hr.height }, { placement, gap, padding: 8 });
    popover.style.setProperty('--mk-apop-x', `${pos.x}px`);
    popover.style.setProperty('--mk-apop-y', `${pos.y}px`);
    popover.style.setProperty('--mk-apop-origin', pos.origin);
    popover.setAttribute('data-side', pos.side);
  };

  const open = () => {
    if (opened) return;
    opened = true;
    position();
    popover.classList.add('is-open');
    trigger.setAttribute('aria-expanded', 'true');
  };

  const close = () => {
    if (!opened) return;
    opened = false;
    popover.classList.remove('is-open');
    trigger.setAttribute('aria-expanded', 'false');
  };

  const toggle = () => (opened ? close() : open());
  const onClick = (e) => { e.stopPropagation(); toggle(); };
  const onDocClick = (e) => {
    if (opened && !popover.contains(e.target) && !trigger.contains(e.target)) close();
  };
  const onKey = (e) => { if (opened && e.key === 'Escape') { close(); trigger.focus?.(); } };

  trigger.setAttribute('aria-expanded', 'false');
  trigger.addEventListener('click', onClick);
  document.addEventListener('click', onDocClick);
  document.addEventListener('keydown', onKey);

  return {
    open,
    close,
    toggle,
    reposition: position,
    isOpen: () => opened,
    destroy() {
      trigger.removeEventListener('click', onClick);
      document.removeEventListener('click', onDocClick);
      document.removeEventListener('keydown', onKey);
    },
  };
}

/* ---------------- 3. 动态数字流（number-flow） ---------------- */

/**
 * 纯函数：把格式化后的数字串拆成「按个位稳定编号的槽位」数组，便于位数增减时
 * 仅滚变化位、且千分位/小数位不错位。
 */
export function tokenizeNumber(str) {
  const s = String(str ?? '');
  // 找到主体数字区（支持前缀货币符、负号、千分位逗号、小数点、后缀单位）
  const m = s.match(/^([^0-9-]*)(-?)(\d[\d,]*)(?:\.(\d+))?(.*)$/);
  if (!m) return [{ key: 'raw', type: 'symbol', char: s }];

  const [, prefix, sign, intRaw, fracRaw = '', suffix] = m;
  const tokens = [];

  if (prefix) tokens.push({ key: 'prefix', type: 'symbol', char: prefix });
  if (sign) tokens.push({ key: 'sign', type: 'symbol', char: sign });

  // 整数区从个位向左计数（int-0 为个位），位数增长时低位 key 保持不变
  const intDigitsTotal = intRaw.replace(/,/g, '').length;
  let digitPos = intDigitsTotal - 1;
  let sepIdx = 0;
  for (const ch of intRaw) {
    if (ch >= '0' && ch <= '9') {
      tokens.push({ key: `int-${digitPos}`, type: 'digit', char: ch, digit: Number(ch) });
      digitPos--;
    } else {
      tokens.push({ key: `sep-${intDigitsTotal}-${sepIdx++}`, type: 'symbol', char: ch });
    }
  }

  if (fracRaw) {
    tokens.push({ key: 'dot', type: 'symbol', char: '.' });
    for (let i = 0; i < fracRaw.length; i++) {
      tokens.push({ key: `frac-${i}`, type: 'digit', char: fracRaw[i], digit: Number(fracRaw[i]) });
    }
  }
  if (suffix) tokens.push({ key: 'suffix', type: 'symbol', char: suffix });
  return tokens;
}

/**
 * 纯函数：比较前后两个格式化数字串，返回带变化标记与趋势方向的槽位列表。
 */
export function diffNumberFlow(prevStr, nextStr, prevValue = 0, nextValue = 0) {
  const prevMap = new Map(tokenizeNumber(prevStr).map((t) => [t.key, t]));
  const trend = nextValue > prevValue ? 1 : nextValue < prevValue ? -1 : 0;
  return tokenizeNumber(nextStr).map((tok) => {
    const old = prevMap.get(tok.key);
    const changed = tok.type === 'digit' && (!old || old.digit !== tok.digit);
    return { ...tok, prevDigit: old?.digit ?? tok.digit, changed, trend };
  });
}

export function numberFlow(el, initialValue = 0, { format, reduced } = {}) {
  if (!el || typeof document === 'undefined') {
    return { update() {}, getValue: () => initialValue, destroy() {} };
  }
  const fmt = typeof format === 'function' ? format : (v) => String(v);
  el.classList.add('mk-nflow');

  let curVal = Number(initialValue) || 0;
  let curStr = fmt(curVal);
  const slotEls = new Map();

  const makeSlot = (tok) => {
    const wrap = document.createElement('span');
    wrap.className = tok.type === 'digit' ? 'mk-nflow__digit' : 'mk-nflow__sym';
    wrap.setAttribute('aria-hidden', 'true');
    if (tok.type === 'digit') {
      const reel = document.createElement('span');
      reel.className = 'mk-nflow__reel';
      reel.innerHTML = '<span>0</span><span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span>';
      reel.style.setProperty('--mk-nf-d', String(tok.digit));
      wrap.appendChild(reel);
    } else {
      wrap.textContent = tok.char;
    }
    return wrap;
  };

  const render = (nextVal, immediate = false) => {
    const nextNum = Number(nextVal) || 0;
    const nextStr = fmt(nextNum);
    const parts = diffNumberFlow(curStr, nextStr, curVal, nextNum);
    const isRed = immediate || resolveReduced(reduced);

    el.setAttribute('aria-label', nextStr);
    const nextKeys = new Set(parts.map((p) => p.key));
    for (const [k, node] of slotEls) {
      if (!nextKeys.has(k)) {
        node.remove();
        slotEls.delete(k);
      }
    }

    const frag = document.createDocumentFragment();
    for (const p of parts) {
      let node = slotEls.get(p.key);
      if (!node) {
        node = makeSlot(p);
        slotEls.set(p.key, node);
      } else if (p.type === 'digit') {
        const reel = node.firstElementChild;
        if (isRed) reel.classList.add('is-static');
        else reel.classList.remove('is-static');
        reel.style.setProperty('--mk-nf-d', String(p.digit));
      } else if (node.textContent !== p.char) {
        node.textContent = p.char;
      }
      frag.appendChild(node);
    }
    el.appendChild(frag);
    curVal = nextNum;
    curStr = nextStr;
  };

  render(curVal, true);

  return {
    update: (nextVal) => render(nextVal, false),
    getValue: () => curVal,
    destroy() {
      slotEls.clear();
      el.innerHTML = '';
    },
  };
}

/* ---------------- 4. 命令面板（command-palette） ---------------- */

/**
 * 纯函数：环形步进命令面板选中索引。
 * @param {number} current 当前选中索引（可为 -1）
 * @param {number} count 过滤后的命令条数
 * @param {number} delta 步进偏移（如 +1 / -1）
 * @returns {number}
 */
export function nextCommandIndex(current, count, delta = 1) {
  const n = Math.floor(Number(count) || 0);
  if (n <= 0) return -1;
  const cur = Number.isFinite(Number(current)) ? Math.floor(Number(current)) : -1;
  const d = Math.floor(Number(delta) || 0);
  if (cur < 0) return d >= 0 ? (d % n) : (n - ((-d) % n || n)) % n;
  return (((cur + d) % n) + n) % n;
}

/**
 * 纯函数：按关键词过滤并排序命令项（前缀命中 > 包含命中）。
 * @param {Array<{ id: string, label: string, keywords?: string }>} items
 * @param {string} query
 */
export function filterCommands(items, query = '') {
  const list = Array.isArray(items) ? items : [];
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [...list];
  const prefix = [];
  const contains = [];
  for (const item of list) {
    const label = String(item?.label || '').toLowerCase();
    const hay = `${label} ${String(item?.keywords || '').toLowerCase()} ${String(item?.id || '').toLowerCase()}`;
    if (label.startsWith(q)) prefix.push(item);
    else if (hay.includes(q)) contains.push(item);
  }
  return [...prefix, ...contains];
}

export function commandPalette(root, { items = [], onSelect, onOpenChange } = {}) {
  if (!root || typeof document === 'undefined') {
    return { open() {}, close() {}, toggle() {}, isOpen: () => false, setItems() {}, destroy() {} };
  }
  root.classList.add('mk-cmdk');
  const input = root.querySelector('[data-mk-cmdk-input]');
  const listEl = root.querySelector('[data-mk-cmdk-list]');

  let currentItems = Array.isArray(items) ? items : [];
  let filtered = filterCommands(currentItems, '');
  let activeIdx = filtered.length ? 0 : -1;
  let isOpen = false;
  let prevFocus = null;

  const renderList = () => {
    if (!listEl) return;
    const nodes = [...listEl.querySelectorAll('[data-mk-cmdk-item]')];
    if (nodes.length && currentItems.length === 0) {
      filtered = nodes.map((el, i) => ({
        id: el.getAttribute('data-mk-cmdk-item') || String(i),
        label: el.textContent || '',
        el,
      }));
    }
    const q = input ? input.value : '';
    const matches = currentItems.length ? filterCommands(currentItems, q) : filtered.filter((x) => !q || x.label.toLowerCase().includes(q.trim().toLowerCase()));
    filtered = matches;
    if (activeIdx >= filtered.length) activeIdx = filtered.length - 1;
    if (activeIdx < 0 && filtered.length) activeIdx = 0;

    if (currentItems.length) {
      listEl.innerHTML = '';
      filtered.forEach((item, i) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mk-cmdk__item' + (i === activeIdx ? ' is-active' : '');
        btn.setAttribute('role', 'option');
        btn.setAttribute('aria-selected', i === activeIdx ? 'true' : 'false');
        btn.setAttribute('data-mk-cmdk-item', item.id);
        btn.textContent = item.label;
        btn.onclick = () => selectIndex(i);
        listEl.appendChild(btn);
      });
    } else {
      nodes.forEach((n) => {
        const id = n.getAttribute('data-mk-cmdk-item') || '';
        const idx = filtered.findIndex((x) => x.id === id);
        n.hidden = idx === -1;
        n.classList.toggle('is-active', idx === activeIdx && idx !== -1);
      });
    }
  };

  const selectIndex = (idx) => {
    const item = filtered[idx];
    if (!item) return;
    onSelect?.(item);
    close();
  };

  const open = () => {
    if (isOpen) return;
    prevFocus = document.activeElement;
    isOpen = true;
    root.classList.add('is-open');
    root.setAttribute('aria-hidden', 'false');
    renderList();
    requestAnimationFrame(() => input?.focus?.());
    onOpenChange?.(true);
  };

  const close = () => {
    if (!isOpen) return;
    isOpen = false;
    root.classList.remove('is-open');
    root.setAttribute('aria-hidden', 'true');
    if (prevFocus && typeof prevFocus.focus === 'function') prevFocus.focus();
    prevFocus = null;
    onOpenChange?.(false);
  };

  const onDocKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (isOpen) close();
      else open();
      return;
    }
    if (!isOpen) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      activeIdx = nextCommandIndex(activeIdx, filtered.length, 1);
      renderList();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      activeIdx = nextCommandIndex(activeIdx, filtered.length, -1);
      renderList();
    } else if (e.key === 'Enter' && activeIdx >= 0) {
      e.preventDefault();
      selectIndex(activeIdx);
    }
  };

  const onInput = () => {
    activeIdx = 0;
    renderList();
  };

  const onBackdropClick = (e) => {
    if (e.target === root) close();
  };

  document.addEventListener('keydown', onDocKey);
  input?.addEventListener('input', onInput);
  root.addEventListener('click', onBackdropClick);
  renderList();

  return {
    open,
    close,
    toggle: () => (isOpen ? close() : open()),
    isOpen: () => isOpen,
    setItems(next) {
      currentItems = Array.isArray(next) ? next : [];
      activeIdx = 0;
      renderList();
    },
    destroy() {
      document.removeEventListener('keydown', onDocKey);
      input?.removeEventListener('input', onInput);
      root.removeEventListener('click', onBackdropClick);
    },
  };
}

/* ---------------- 5. 拖拽排序（drag-reorder） ---------------- */

/**
 * 纯函数：不可变数组重排，越界自动钳制。
 */
export function reorderList(items, fromIndex, toIndex) {
  const arr = Array.isArray(items) ? [...items] : [];
  const n = arr.length;
  if (n <= 1) return arr;
  const from = Math.floor(Number(fromIndex));
  const to = Math.floor(Number(toIndex));
  if (!Number.isFinite(from) || !Number.isFinite(to)) return arr;
  const clampedFrom = clamp(from, 0, n - 1);
  const clampedTo = clamp(to, 0, n - 1);
  if (clampedFrom === clampedTo) return arr;
  const [moved] = arr.splice(clampedFrom, 1);
  arr.splice(clampedTo, 0, moved);
  return arr;
}

/**
 * 纯函数：根据拖拽中心 Y 与各槽位中点数组，计算目标落槽索引。
 * @param {number} dragCenterY
 * @param {number[]} midpoints
 * @returns {number}
 */
export function targetSlotIndex(dragCenterY, midpoints) {
  if (!Array.isArray(midpoints) || midpoints.length === 0) return 0;
  const y = Number(dragCenterY);
  if (!Number.isFinite(y)) return 0;
  let slot = 0;
  for (let i = 0; i < midpoints.length; i++) {
    if (y > midpoints[i]) slot = i;
  }
  return clamp(slot, 0, midpoints.length - 1);
}

export function dragReorder(listEl, { onReorder, deadZone = 6 } = {}) {
  if (!listEl || typeof document === 'undefined') {
    return { destroy() {} };
  }
  listEl.classList.add('mk-reorder');

  let active = null;

  const getItems = () => [...listEl.querySelectorAll('[data-mk-reorder-item]')];

  const resetVisuals = (items) => {
    for (const el of items) {
      el.classList.remove('is-dragging');
      el.style.removeProperty('--mk-drag-y');
      el.style.removeProperty('--mk-shift-y');
    }
  };

  const onPointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const handle = e.target.closest?.('[data-mk-drag-handle]');
    const item = e.target.closest?.('[data-mk-reorder-item]');
    if (!item || (listEl.querySelector('[data-mk-drag-handle]') && !handle)) return;
    const items = getItems();
    const fromIdx = items.indexOf(item);
    if (fromIdx === -1) return;

    const rects = items.map((el) => el.getBoundingClientRect());
    const midpoints = rects.map((r) => r.top + r.height / 2);
    const step = rects[1] ? rects[1].top - rects[0].top : rects[fromIdx].height + 8;

    active = {
      item,
      items,
      fromIdx,
      toIdx: fromIdx,
      startY: e.clientY,
      startCenterY: midpoints[fromIdx],
      midpoints,
      itemHeight: step,
      dragging: false,
      pointerId: e.pointerId,
    };
    item.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e) => {
    if (!active) return;
    const dy = e.clientY - active.startY;
    if (!active.dragging) {
      if (Math.abs(dy) < deadZone) return;
      active.dragging = true;
      active.item.classList.add('is-dragging');
    }
    active.item.style.setProperty('--mk-drag-y', `${dy.toFixed(1)}px`);
    const nextSlot = targetSlotIndex(active.startCenterY + dy, active.midpoints);
    active.toIdx = nextSlot;

    active.items.forEach((el, idx) => {
      if (idx === active.fromIdx) return;
      let shift = 0;
      if (active.fromIdx < nextSlot && idx > active.fromIdx && idx <= nextSlot) shift = -active.itemHeight;
      else if (active.fromIdx > nextSlot && idx >= nextSlot && idx < active.fromIdx) shift = active.itemHeight;
      el.style.setProperty('--mk-shift-y', `${shift.toFixed(1)}px`);
    });
  };

  const finish = (cancelled) => {
    if (!active) return;
    const { items, fromIdx, toIdx, dragging } = active;
    resetVisuals(items);
    active = null;
    if (cancelled || !dragging || fromIdx === toIdx) return;
    const moved = items[fromIdx];
    const ref = items[toIdx];
    if (fromIdx < toIdx) ref.after(moved);
    else ref.before(moved);
    onReorder?.({ fromIndex: fromIdx, toIndex: toIdx, order: getItems().map((el) => el.getAttribute('data-mk-reorder-item')) });
  };

  const onPointerUp = () => finish(false);
  const onPointerCancel = () => finish(true);

  const onKeyDown = (e) => {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const item = e.target.closest?.('[data-mk-reorder-item]');
    if (!item) return;
    const items = getItems();
    const fromIdx = items.indexOf(item);
    const toIdx = clamp(fromIdx + (e.key === 'ArrowDown' ? 1 : -1), 0, items.length - 1);
    if (fromIdx === -1 || fromIdx === toIdx) return;
    e.preventDefault();
    if (fromIdx < toIdx) items[toIdx].after(item);
    else items[toIdx].before(item);
    item.focus?.();
    onReorder?.({ fromIndex: fromIdx, toIndex: toIdx, order: getItems().map((el) => el.getAttribute('data-mk-reorder-item')) });
  };

  listEl.addEventListener('pointerdown', onPointerDown);
  listEl.addEventListener('pointermove', onPointerMove);
  listEl.addEventListener('pointerup', onPointerUp);
  listEl.addEventListener('pointercancel', onPointerCancel);
  listEl.addEventListener('keydown', onKeyDown);

  return {
    destroy() {
      listEl.removeEventListener('pointerdown', onPointerDown);
      listEl.removeEventListener('pointermove', onPointerMove);
      listEl.removeEventListener('pointerup', onPointerUp);
      listEl.removeEventListener('pointercancel', onPointerCancel);
      listEl.removeEventListener('keydown', onKeyDown);
    },
  };
}

/* ---------------- 6. 方向感知 Tab 切换（tabs-direction） ---------------- */

/**
 * 纯函数：根据前后索引返回切换方向（1 向右进 / -1 向左进 / 0 不变）。
 */
export function tabDirection(prevIndex, nextIndex) {
  const prev = Number(prevIndex);
  const next = Number(nextIndex);
  if (!Number.isFinite(prev) || !Number.isFinite(next) || prev === next) return 0;
  return next > prev ? 1 : -1;
}

/**
 * 纯函数：计算键盘导航后的目标 Tab 索引（支持 ArrowLeft / ArrowRight / Home / End）。
 */
export function nextTabIndex(current, count, key) {
  const n = Math.floor(Number(count) || 0);
  if (n <= 0) return -1;
  const cur = clamp(Math.floor(Number(current) || 0), 0, n - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return n - 1;
  if (key === 'ArrowRight') return (cur + 1) % n;
  if (key === 'ArrowLeft') return (cur - 1 + n) % n;
  return cur;
}

export function directionalTabs(root, { defaultIndex = 0, onChange } = {}) {
  if (!root || typeof document === 'undefined') {
    return { select() {}, getIndex: () => 0, destroy() {} };
  }
  root.classList.add('mk-dtabs');
  const tabs = [...root.querySelectorAll('[data-mk-tab]')];
  const panels = [...root.querySelectorAll('[data-mk-tab-panel]')];
  let cur = clamp(defaultIndex, 0, Math.max(0, tabs.length - 1));

  const apply = (nextIdx, animate = true) => {
    const dir = tabDirection(cur, nextIdx);
    cur = nextIdx;
    root.style.setProperty('--mk-tab-dir', String(dir || 1));
    tabs.forEach((t, i) => {
      const on = i === cur;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.setAttribute('tabindex', on ? '0' : '-1');
    });
    panels.forEach((p, i) => {
      const on = i === cur;
      p.classList.toggle('is-static', !animate);
      p.classList.toggle('is-active', on);
      p.hidden = !on;
    });
  };

  const select = (idx) => {
    const next = clamp(idx, 0, Math.max(0, tabs.length - 1));
    if (next === cur) return;
    apply(next, true);
    onChange?.(next);
  };

  const offs = tabs.map((t, i) => {
    const onClick = () => select(i);
    const onKey = (e) => {
      const next = nextTabIndex(cur, tabs.length, e.key);
      if (next !== cur) {
        e.preventDefault();
        select(next);
        tabs[next]?.focus?.();
      }
    };
    t.addEventListener('click', onClick);
    t.addEventListener('keydown', onKey);
    return () => {
      t.removeEventListener('click', onClick);
      t.removeEventListener('keydown', onKey);
    };
  });

  apply(cur, false);

  return {
    select,
    getIndex: () => cur,
    destroy() {
      offs.forEach((f) => f());
    },
  };
}

/* ---------------- 7. 骨架屏平滑交接（skeleton-fade） ---------------- */

/**
 * 纯函数：防闪屏骨架屏计时。
 * 若在 delay (120ms) 内完成加载，直接跳过骨架屏；一旦展示骨架屏则至少保持 minShow (220ms)。
 */
export function skeletonRemaining(startedAt, now, { delay = 120, minShow = 220 } = {}) {
  const t0 = Number(startedAt);
  const t1 = Number(now);
  const d = Math.max(0, Number(delay) || 0);
  const min = Math.max(0, Number(minShow) || 0);
  if (!Number.isFinite(t0) || !Number.isFinite(t1) || t1 <= t0) {
    return { showSkeleton: false, remaining: 0 };
  }
  const elapsed = t1 - t0;
  if (elapsed < d) {
    return { showSkeleton: false, remaining: 0 };
  }
  return { showSkeleton: true, remaining: Math.max(0, min - (elapsed - d)) };
}

export function skeletonFade(root, { delay = 120, minShow = 220 } = {}) {
  if (!root) {
    return { setLoading() {}, destroy() {} };
  }
  root.classList.add('mk-skel');
  let startedAt = 0;
  let delayTimer = null;
  let hideTimer = null;
  let showing = false;
  let alive = true;

  const setLoading = (loading) => {
    if (!alive) return;
    clearTimeout(delayTimer);
    clearTimeout(hideTimer);
    if (loading) {
      startedAt = performance.now();
      showing = false;
      delayTimer = setTimeout(() => {
        if (!alive) return;
        showing = true;
        root.setAttribute('data-loading', 'true');
      }, delay);
    } else {
      const check = skeletonRemaining(startedAt, performance.now(), { delay, minShow });
      if (!showing && !check.showSkeleton) {
        root.setAttribute('data-loading', 'false');
        return;
      }
      hideTimer = setTimeout(() => {
        if (!alive) return;
        showing = false;
        root.setAttribute('data-loading', 'false');
      }, check.remaining);
    }
  };

  return {
    setLoading,
    destroy() {
      alive = false;
      clearTimeout(delayTimer);
      clearTimeout(hideTimer);
    },
  };
}
