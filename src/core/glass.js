/**
 * glass.js — 玻璃层的两件事：高光（桌面跟随 / 触屏点按）+ 边缘折射。
 *
 * 1. 高光：把触点换算成 `--mk-glass-x/y`，让镜面高光落在该在的地方。
 * 2. 折射：给元素生成一张 SVG 位移图，用 feDisplacementMap 把 backdrop 在
 *    边缘折弯 —— 这是 backdrop-filter: blur() 永远做不到的那件事，也是
 *    "毛玻璃卡片"和"液态玻璃"的唯一分界。
 *
 * 折射采用 MotionKit 自研的「解析圆角法线 + 凸面倒角斯涅尔折射」物理模型：
 *   · bevelGeometry() 直接解析求点到圆角矩形内边界的深度与精确单位外法线
 *     （直边区取最近边法线、圆角区取圆心解析径向，零中心差分近似，尖角与极扁条无网格伪影）；
 *   · snellRefraction() 将玻璃倒角建模为与中心平面 C¹ 平滑相切的凸面光学轮廓，
 *     按斯涅尔折射定律 sin(θt) = sin(θi) / IOR（默认冕牌玻璃 IOR = 1.52）计算
 *     真实偏转量 tan(θi - θt)，再编入 R/G 位移图；
 *   · 动态读取元素实测尺寸与圆角，按几何尺寸共享 SVG <filter> 池，降采样仍按 CSS px 保持力道。
 *
 * 高光有两种交互，按指针类型彻底分开 —— 不是"同一个效果调两档参数"：
 *
 *   · 精指针（鼠标）：**悬停跟随**。光黏在指针上，一路跟过去。
 *     "光在表面上游走"是桌面词汇，它成立的前提是设备有一个持续的、
 *     不按下的指针位置；这里靠 rAF 逐帧 lerp 收敛。
 *
 *   · 粗指针（手指）：**一次点击 = 一次有限动画**，不跟随。
 *     按下那一下把光点写进去，然后**不再理 pointermove** ——
 *     位移交给 CSS 过渡（glass.css 里只有粗指针有这条过渡），
 *     形状交给 .is-press 的关键帧，松手光散回静止位。
 *
 * 为什么触屏上"按住跟手"是错的（这一条曾经写反过，改过一版）：
 * 手指按下的那一刻就已经把要看的区域整个盖住了，跟手让高光移动，
 * 用户什么也看不到，只看到光从手指底下钻出来又溜走。更根本的是，
 * 移动端没有 hover 态 —— 没有"指针停在那儿"这个前提，"光追着指针"
 * 就没有输入源，只能退化成"按住时随机滑动"。移动端的反馈是离散的：
 * 按、给一次完整的动画、结束。所以这里只有"按下 → 光聚过来 → 松手散开"。
 */
import { isCoarsePointer, resolveReduced } from './motion-pref.js';

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

/**
 * 指针位置 → 高光百分比。纯函数，便于单测。
 *
 * 高光不会被拉到边缘就贴死：depth 把完整的 0~100% 压缩到中间一段，
 * 因为真实的镜面高光永远在物体内部，跑出边界就穿帮了。
 *
 * @param {number} px 局部坐标 x
 * @param {number} py 局部坐标 y
 * @param {number} w  元素宽
 * @param {number} h  元素高
 * @param {object} [opts]
 * @param {number} [opts.depth=0.62] 0 = 完全不跟，1 = 跟到边界
 * @returns {{x:number, y:number}} 百分比，保留两位
 */
export function glassPoint(px, py, w, h, { depth = 0.62 } = {}) {
  if (!(w > 0) || !(h > 0)) return { x: 50, y: 50 };
  const d = clamp(depth, 0, 1);
  const x = 50 + (clamp(px / w, 0, 1) - 0.5) * 100 * d;
  const y = 50 + (clamp(py / h, 0, 1) - 0.5) * 100 * d;
  return { x: +x.toFixed(2), y: +y.toFixed(2) };
}

/**
 * 离边缘有多近。1 = 贴边，0 = 已经在 band 以内。
 *
 * 用 smoothstep 而不是线性：玻璃的折射在边缘是渐强的，
 * 线性会让那圈亮边有一条看得见的"起跑线"。
 *
 * @param {number} d 到最近边的距离（px）
 * @param {number} [band=16]
 * @returns {number} 0~1
 */
export function edgeWeight(d, band = 16) {
  if (!(band > 0)) return 0;
  const t = clamp(d / band, 0, 1);
  return +(1 - t * t * (3 - 2 * t)).toFixed(4);
}

/* ============================================================
   折射：解析圆角倒角几何 + 斯涅尔定律（Snell's Law）SVG 位移图
   ------------------------------------------------------------
   零中心差分、零经验 smoothStep 近似：
     1. bevelGeometry() 一次解析给出内距 depth 与单位外法线 (nx, ny)；
     2. snellRefraction() 按光学折射率 IOR（默认 1.52）计算凸面倒角的
        光线偏转量 tan(θi - θt)，与中心平坦区 C¹ 无缝衔接；
     3. lensField() 将向内位移编码进 R/G 通道，供 feDisplacementMap 消费。
   ============================================================ */

const CROWN_GLASS_IOR = 1.52;
const BEVEL_CURVATURE = 0.92;

/**
 * 解析计算圆角矩形内任意点的「到边界深度」与「单位外法线」。
 *
 * 坐标系以元素中心为原点（-halfW..+halfW, -halfH..+halfH）：
 *   · depth > 0 表示在内部，depth = 0 在边界上，depth < 0 在外部；
 *   · (nx, ny) 为精确单位外法线（指向元素外部），向内折射时取反 (-nx, -ny)；
 *   · 直边区与圆角扇区在切点处深度与法线均 C¹ 连续，零中心差分开销。
 */
export function bevelGeometry(px, py, halfW, halfH, radius = 0) {
  const r = clamp(radius, 0, Math.min(halfW, halfH));
  const bx = halfW - r;
  const by = halfH - r;
  const ax = Math.abs(px);
  const ay = Math.abs(py);
  const sx = px < 0 ? -1 : 1;
  const sy = py < 0 ? -1 : 1;

  // 圆角扇区：解析径向法线
  if (ax > bx && ay > by) {
    const cx = ax - bx;
    const cy = ay - by;
    const dist = Math.hypot(cx, cy);
    return {
      depth: r - dist,
      nx: sx * (cx / dist),
      ny: sy * (cy / dist),
    };
  }

  // 直边区：沿距离更近的边取法线，对角线等距处平滑折中为 45°
  const dxWall = halfW - ax;
  const dyWall = halfH - ay;
  const depth = Math.min(dxWall, dyWall);

  if (Math.abs(dxWall - dyWall) < 1e-6) {
    return {
      depth,
      nx: (px === 0 ? 0 : sx) * Math.SQRT1_2,
      ny: (py === 0 ? 0 : sy) * Math.SQRT1_2,
    };
  }
  if (dxWall < dyWall) {
    return { depth, nx: px === 0 ? 0 : sx, ny: 0 };
  }
  return { depth, nx: 0, ny: py === 0 ? 0 : sy };
}

/**
 * 斯涅尔定律（Snell's Law）凸面斜边光线偏转量 tan(θi - θt)。
 *
 * 将带宽内的归一内距 u ∈ [0, 1]（0 = 贴边，1 = 进入平坦中心区）
 * 映射到 C¹ 连续的凸面倒角入射正弦 sin(θi) = curvature · (1 - u)^1.5：
 *   · u = 1 时斜率与导数同时归零，倒角与中心平坦区无可见折痕；
 *   · ior ≤ 1（无折射率差）时恒返回 0；
 *   · ior 越高（如普通玻璃 1.52 → 蓝宝石 1.77），边缘偏转越强。
 */
export function snellRefraction(u, ior = CROWN_GLASS_IOR, curvature = BEVEL_CURVATURE) {
  if (!(ior > 1) || u >= 1) return 0;
  const s = Math.pow(clamp(1 - Math.max(0, u), 0, 1), 1.5);
  if (s <= 0) return 0;
  const alpha = clamp(curvature, 0.05, 0.98);
  const sinI = alpha * s;
  const cosI = Math.sqrt(1 - sinI * sinI);
  const sinT = sinI / ior;
  const cosT = Math.sqrt(1 - sinT * sinT);
  const sinD = sinI * cosT - cosI * sinT;
  const cosD = cosI * cosT + sinI * sinT;
  return cosD > 0 ? sinD / cosD : 0;
}

const CROWN_RIM_REF = snellRefraction(0, CROWN_GLASS_IOR, BEVEL_CURVATURE);

/**
 * 生成一张 SVG 位移图：R 通道存 x 偏移、G 通道存 y 偏移、128 表示不动。
 *
 *   · 采样分辨率可低于元素尺寸（长边封顶 samples），避免大卡片阻塞主线程；
 *   · 偏移量按元素的 CSS px 计算，降采样后折射力道不衰减；
 *   · 折弯带宽由短边决定，保证长条导航栏与方卡呈现一致的玻璃厚度。
 */
export function lensField(
  w,
  h,
  { radius = 0, feather = 0.42, strength = 0.34, ior = CROWN_GLASS_IOR, samples = 168 } = {},
) {
  if (!(w > 0) || !(h > 0) || !(strength > 0) || !(ior > 1)) return null;

  const step = Math.max(1, Math.max(w, h) / Math.max(8, samples));
  const sw = Math.max(8, Math.round(w / step));
  const sh = Math.max(8, Math.round(h / step));

  const halfW = w / 2;
  const halfH = h / 2;
  const r = clamp(radius, 0, Math.min(halfW, halfH));
  // 折弯带宽按短边给：同一套参数在胶囊和长方形上看起来一样厚
  const reach = Math.max(1, Math.min(halfW, halfH) * feather);
  const amp = (reach * strength) / CROWN_RIM_REF;

  const dxs = new Float32Array(sw * sh);
  const dys = new Float32Array(sw * sh);
  let max = 0;

  for (let j = 0; j < sh; j++) {
    // 端点对齐采样：首尾格精准落在玻璃边界（u = 0），粗细采样力道完全一致
    const py = (j / (sh - 1) - 0.5) * h;
    for (let i = 0; i < sw; i++) {
      const px = (i / (sw - 1) - 0.5) * w;
      const { depth, nx, ny } = bevelGeometry(px, py, halfW, halfH, r);
      const u = depth / reach;
      if (u >= 1) continue;

      const mag = snellRefraction(u, ior, BEVEL_CURVATURE) * amp;
      if (mag <= 0) continue;

      const idx = j * sw + i;
      const dx = -nx * mag;
      const dy = -ny * mag;
      dxs[idx] = dx;
      dys[idx] = dy;
      max = Math.max(max, Math.abs(dx), Math.abs(dy));
    }
  }

  // 整张图共用一个 scale：feDisplacementMap 只有一个 scale 属性，
  // 所以必须按全图最大偏移归一化，否则大的那侧会被裁掉。
  if (!(max > 0)) return null;

  const data = new Uint8ClampedArray(sw * sh * 4);
  for (let i = 0; i < sw * sh; i++) {
    data[i * 4] = (dxs[i] / max + 0.5) * 255;
    data[i * 4 + 1] = (dys[i] / max + 0.5) * 255;
    data[i * 4 + 2] = 0;
    data[i * 4 + 3] = 255;
  }

  return { data, width: sw, height: sh, scale: +max.toFixed(2) };
}

/**
 * 松手之后还要等多久才散。纯函数，只有一条语义值得钉住：
 * **从按下起算 linger，而不是从松手起算。**
 *
 * 快速点击（按住 80ms）和长按（按住 900ms）得到的结果必须一样 ——
 * 都是"这段动画至少播满 linger 再散"。如果从松手起算，快速点击会把
 * mk-glass-press 的关键帧砍在半截，看起来像按下去弹不起来。
 *
 * @param {number} held 按住了多久（ms）
 * @param {number} [linger=520] 从按下到开始散场的总时长
 * @returns {number} 松手后还要等的毫秒数，不会为负
 */
export function lingerRemaining(held, linger = 520) {
  if (!(linger > 0)) return 0;
  return Math.max(0, linger - Math.max(0, held || 0));
}

/* ---------- 共享的 <svg><filter> 池 ---------- */
const DEFS_ID = 'mk-glass-defs';
const filters = new Map(); // key → { id, scale }

function defsRoot() {
  if (typeof document === 'undefined') return null;
  let svg = document.getElementById(DEFS_ID);
  if (svg) return svg;
  svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('id', DEFS_ID);
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.cssText = 'position:fixed;top:0;left:0;width:0;height:0;pointer-events:none';
  svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'defs'));
  (document.body || document.documentElement).appendChild(svg);
  return svg;
}

/** 按几何尺寸共享：同样大小的两块玻璃只算一张图、一条 filter。 */
function ensureFilter(w, h, radius, opt) {
  if (!(w > 0) && !(h > 0)) return null;
  const ew = Math.round(w);
  const eh = Math.round(h);
  const er = Math.round(radius);
  const ior = opt.ior ?? CROWN_GLASS_IOR;
  const key = `${ew}x${eh}r${er}s${opt.strength}f${opt.feather}i${ior}`;
  const hit = filters.get(key);
  if (hit) return hit;

  const field = lensField(ew, eh, { radius: er, feather: opt.feather, strength: opt.strength, ior });
  if (!field) return null;

  const canvas = document.createElement('canvas');
  canvas.width = field.width;
  canvas.height = field.height;
  canvas.getContext('2d').putImageData(new ImageData(field.data, field.width, field.height), 0, 0);

  const svg = defsRoot();
  if (!svg) return null;
  const NS = 'http://www.w3.org/2000/svg';
  const id = `mk-glass-f${filters.size}`;

  const filter = document.createElementNS(NS, 'filter');
  filter.setAttribute('id', id);
  // 这三行必须写全：坐标系锁到元素盒、色彩空间锁 sRGB，
  // 少一行 Chrome 里就会得到一张灰掉甚至空白的位移图。
  filter.setAttribute('filterUnits', 'userSpaceOnUse');
  filter.setAttribute('colorInterpolationFilters', 'sRGB');
  filter.setAttribute('x', '0');
  filter.setAttribute('y', '0');
  filter.setAttribute('width', String(ew));
  filter.setAttribute('height', String(eh));

  const feImage = document.createElementNS(NS, 'feImage');
  feImage.setAttribute('width', String(ew));
  feImage.setAttribute('height', String(eh));
  feImage.setAttribute('preserveAspectRatio', 'none');
  feImage.setAttribute('result', 'mk-map');
  feImage.setAttributeNS('http://www.w3.org/1999/xlink', 'href', canvas.toDataURL());

  const disp = document.createElementNS(NS, 'feDisplacementMap');
  disp.setAttribute('in', 'SourceGraphic');
  disp.setAttribute('in2', 'mk-map');
  disp.setAttribute('xChannelSelector', 'R');
  disp.setAttribute('yChannelSelector', 'G');
  disp.setAttribute('scale', String(field.scale));

  filter.appendChild(feImage);
  filter.appendChild(disp);
  svg.firstChild.appendChild(filter);

  const rec = { id, scale: field.scale };
  filters.set(key, rec);
  return rec;
}

/**
 * 给一块玻璃挂上边缘折射。返回 teardown。
 *
 * 只在浏览器支持 `backdrop-filter: url(#…)` 时生效。实测通过这道门的是
 * Chrome / Edge / Safari 18.6（三者都落到 .is-refract）；旧版 Safari 或拿不到
 * feDisplacementMap 的引擎会安静不落地（class 不加、变量不写），退回纯模糊 —— 是退化，不是坏掉。
 *
 * @param {Element} el
 * @param {object} [opt]
 * @param {number} [opt.strength=0.34] 折射力道；0 = 关
 * @param {number} [opt.feather=0.42] 弯曲从边缘往里多深（占短边比例）
 * @returns {() => void}
 */
export function refract(el, { strength = 0.34, feather = 0.42, ior = CROWN_GLASS_IOR } = {}) {
  const noop = () => {};
  if (typeof document === 'undefined' || typeof CSS === 'undefined') return noop;
  if (!(strength > 0) || !(ior > 1)) return noop;
  try {
    if (!CSS.supports('backdrop-filter', 'url(#mk-glass-f0) blur(1px)')) return noop;
  } catch {
    return noop;
  }
  // 低端机 / 省电模式不折：这张图虽然只算一次，但 feDisplacementMap 是
  // 逐像素重采样，和 backdrop-filter 叠加时正是最贵的那一段。
  if (document.documentElement.classList.contains('mk-lite')) return noop;

  const apply = () => {
    const rect = el.getBoundingClientRect();
    if (!(rect.width > 0)) return;
    const radius = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    const rec = ensureFilter(rect.width, rect.height, radius, { strength, feather, ior });
    if (!rec) return;
    el.style.setProperty('--mk-glass-url', `url(#${rec.id})`);
    el.classList.add('is-refract');
  };

  apply();

  // 尺寸变了位移图就过期（图是按 px 算的）。只在真的换档时重算，
  // 并且攒到一帧里做 —— grid 重排时这里会连响好几次。
  let ro = null;
  let raf = 0;
  let lastW = Math.round(el.getBoundingClientRect().width);
  let lastH = Math.round(el.getBoundingClientRect().height);
  if (typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      if (Math.abs(r.width - lastW) < 2 && Math.abs(r.height - lastH) < 2) return;
      lastW = Math.round(r.width);
      lastH = Math.round(r.height);
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        apply();
      });
    });
    ro.observe(el);
  }

  return () => {
    if (raf) cancelAnimationFrame(raf);
    ro?.disconnect();
    el.classList.remove('is-refract');
    el.style.removeProperty('--mk-glass-url');
  };
}

/**
 * 让一块 `.mk-glass` 既会折射、高光又会应手。返回 teardown。
 *
 * 两条指针路径是两种词汇，不是同一套参数的两档：
 *   桌面 → 悬停跟随（rAF lerp，光黏在指针上）；
 *   触屏 → 点一下、给一次完整的动画（光聚过去 → 压扁回弹 → 停一拍 → 散回来）。
 *
 * @param {Element} el 已经带 .mk-glass 的元素
 * @param {object} [opts]
 * @param {number} [opts.depth=0.62] 高光行程压缩：0 = 完全不跟，1 = 贴到边
 * @param {number} [opts.damp=0.2] 桌面端每帧收敛比例，越大越"硬"
 * @param {boolean} [opts.press=true] 是否接管按压（加 .is-press）
 * @param {number} [opts.linger=520] 触屏上点击后高光停留多久再散回静止位
 * @param {number} [opts.refract=0.34] 边缘折射力道；0 = 不要折射
 * @param {boolean} [opts.reduced] 强制减弱；不传则读系统设置与 data-mk-reduced
 * @returns {() => void}
 */
export function glass(
  el,
  { depth = 0.62, damp = 0.2, press = true, linger = 520, refract: ref = 0.34, reduced } = {},
) {
  const coarse = isCoarsePointer();
  // 折射是材质、不是动效，所以它先挂上 —— 减弱动效也得留着它
  const undoRefract = ref > 0 ? refract(el, { strength: ref }) : () => {};

  // 减弱动效：材质保留，光固定在左上 —— 完全不动，也就没有动画可言
  if (resolveReduced(reduced ?? (el.dataset.mkReduced === '1' ? true : undefined))) {
    el.style.setProperty('--mk-glass-x', '32%');
    el.style.setProperty('--mk-glass-y', '-10%');
    return () => undoRefract();
  }

  /* ============================================================
     触屏：点一下 = 一次有限动画
     ------------------------------------------------------------
     没有 rAF、没有 pointermove。按下那一下把光点写进去，
     剩下全部交给 CSS：glass.css 里只有粗指针这一档给
     --mk-glass-x/y 挂了 transition，所以"聚过去"和"散回来"
     都是浏览器插值的，JS 只写终值。

     为什么松手不立刻散：快速点击时指针在 mk-glass-press 播完前
     就抬起来了，立刻散会把它砍成半截。所以从按下起算一个固定
     时长（linger），松手只负责"什么时候开始等"。
     ============================================================ */
  if (coarse) {
    let settle = 0;
    let downAt = 0;

    const rest = () => {
      clearTimeout(settle);
      settle = 0;
      // 先摘类再写坐标：过渡时长取自**变更后**的计算样式，
      // 顺序反了就会用 .is-press 那档的 200ms 散回去（散场该慢）
      el.classList.remove('is-press');
      el.style.setProperty('--mk-glass-x', '32%');
      el.style.setProperty('--mk-glass-y', '-10%');
    };

    const onDown = (e) => {
      downAt = Date.now();
      clearTimeout(settle); // 上一次的等待作废：这一下重新计时

      // 量尺寸放在加类**之前**：.is-press 挂着 mk-glass-press，
      // 28% 处已经变成 scale(1.055, 0.945)。此刻量出来是原尺寸纯粹是因为
      // 动画才走到 0%，一旦有人改了关键帧的起点，这段几何就跟着偏。
      // 先量就没有这个前提 —— 不依赖动画进度。
      const r = el.getBoundingClientRect();

      if (press) {
        // 加类前先摘掉，连续按两次才能重播同一段关键帧
        el.classList.remove('is-press');
        void el.offsetWidth;
        el.classList.add('is-press');
      }

      // 写坐标也要在加类**之后**：那一档的过渡是 200ms（聚过来要快），
      // 已经散在 420ms 那档上；先写就会按 420ms 慢慢挪过去。
      if (r.width && r.height) {
        const p = glassPoint(e.clientX - r.left, e.clientY - r.top, r.width, r.height, { depth });
        el.style.setProperty('--mk-glass-x', p.x.toFixed(2) + '%');
        el.style.setProperty('--mk-glass-y', p.y.toFixed(2) + '%');
      }
    };

    const onUp = () => {
      clearTimeout(settle);
      settle = setTimeout(rest, lingerRemaining(Date.now() - downAt, linger));
    };

    // cancel 不是 release：手势被系统抢走（来电、切后台）时动画不该继续演
    const onCancel = () => rest();

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onCancel);

    return () => {
      clearTimeout(settle);
      undoRefract();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onCancel);
      el.classList.remove('is-press');
    };
  }

  /* ============================================================
     精指针：悬停跟随
     ============================================================ */
  let raf = 0;
  let tx = 32, ty = -10;   // 目标（百分比）
  let cx = 32, cy = -10;   // 当前
  let active = false;

  const target = () => {
    const r = el.getBoundingClientRect();
    return r;
  };

  const loop = () => {
    cx += (tx - cx) * damp;
    cy += (ty - cy) * damp;
    el.style.setProperty('--mk-glass-x', cx.toFixed(2) + '%');
    el.style.setProperty('--mk-glass-y', cy.toFixed(2) + '%');
    // 到位且已经松手就停，不留常驻 rAF
    if (active || Math.abs(tx - cx) > 0.08 || Math.abs(ty - cy) > 0.08) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = 0;
      el.style.setProperty('--mk-glass-x', tx.toFixed(2) + '%');
      el.style.setProperty('--mk-glass-y', ty.toFixed(2) + '%');
    }
  };

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(loop);
  };

  const onMove = (e) => {
    const r = target();
    if (!r.width || !r.height) return;
    const p = glassPoint(e.clientX - r.left, e.clientY - r.top, r.width, r.height, { depth });
    tx = p.x;
    ty = p.y;
    active = true;
    kick();
  };
  const onLeave = () => {
    active = false;
    tx = 32;
    ty = -10;
    kick();
  };

  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  el.addEventListener('pointercancel', onLeave);

  return () => {
    if (raf) cancelAnimationFrame(raf);
    undoRefract();
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
    el.removeEventListener('pointercancel', onLeave);
  };
}
