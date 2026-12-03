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
