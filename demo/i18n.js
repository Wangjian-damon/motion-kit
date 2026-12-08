/**
 * demo/i18n.js — Site-wide EN / ZH globalization engine for all 6 MotionKit demo pages.
 *
 * Responsibilities:
 *   1. Unified language detection & persistence (?lang=en|zh -> localStorage.mk_lang -> navigator.language)
 *   2. Automatic ?lang= propagation across all internal demo links (preserving #hash & ?card=)
 *   3. Bidirectional, lossless DOM text/attribute translation (safe with Vue 3 reactivity & inline <code>/<em>)
 *   4. Helper API `window.MK_I18N` for dynamic JS modules (library.html, index.html, card-previews.js, asset-inspector.js)
 */
(() => {
  const STORAGE_KEY = 'mk_lang';

  // Exact trimmed Chinese -> idiomatic English UI dictionary across all 6 demo pages + previews + inspector
  const DICT = {
    /* ---- Page Titles ---- */
    'Motion Kit · 跨平台 AI 动效资产库': 'Motion Kit · Cross-Platform AI Motion Asset Library',
    'Motion Kit · Web 端': 'Motion Kit · Web Showcase',
    'Motion Kit · 移动端': 'Motion Kit · Mobile Gestures & Glass',
    'Motion Kit · 好玩的': 'Motion Kit · Playful CSS Effects',
    'Motion Kit · 3D': 'Motion Kit · 3D & Native WebGL',

    /* ---- Shared Navigation & Common Labels ---- */
    '入口': 'Home',
    '首页': 'Home',
    '灵感库': 'Gallery',
    'AI 资产库': 'AI Specs',
    'AI 灵感库 (69)': 'Gallery (69)',
    '一句话编排': 'Composer',
    '原子库': 'Specs',
    '原子库 (69)': 'Specs (69)',
    '在线体检': 'Audit Lab',
    'Web 端': 'Web',
    'Web 面': 'Web',
    '移动端': 'Mobile',
    '移动面': 'Mobile',
    '移动端 →': 'Mobile →',
    '好玩的': 'Fun',
    '能力': 'Primitives',
    '全息卡': 'Holo Card',
    '数字': 'Numbers',
    '表单': 'Forms',
    '复制': 'Copy',
    '已复制': 'Copied',
    '✓ 已复制': '✓ Copied',
    '暂停': 'Pause',
    '继续': 'Resume',
    '取消': 'Cancel',
    '删除': 'Delete',
    '收藏': 'Save',
    '分享': 'Share',
    '重命名': 'Rename',
    '全部': 'All',
    '← 返回': '← Back',

    /* ---- index.html ---- */
    '普通 AI 凭空写动效时常踩的坑': 'Common pitfalls when AI writes motion from scratch',
    '直接动画': 'Animating',
    '，整张表格或抽屉每帧重排掉帧': 'directly — causing 60fps layout thrash on tables and drawers',
    '漏掉': 'Forgetting',
    '，系统边缘手势抢走事件后弹窗自己误关': '— OS edge gestures steal the touch and accidentally dismiss sheets',
    '实时数字不加': 'Skipping',
    '，接口秒回时转圈闪一帧像抽风': 'on live numbers, or flashing a 1-frame spinner on fast APIs',
    '要么完全不写': 'Either ignoring',
    '，要么一刀切把玻璃导航栏删没': 'or nuking glass navbars completely instead of degrading gracefully',
    '装上 MotionKit 后 AI 一次交付的标准': 'What your AI ships in one shot with MotionKit',
    '全程': '100% compositor-driven',
    'CSS 变量': 'CSS variables',
    '合成器运动，零动画库依赖': 'motion with zero runtime animation libraries',
    '自带经过单测的物理常量（': 'Unit-tested physics constants (',
    '橡胶阻尼、': 'rubber band,',
    '速度投影）': 'velocity projection)',
    '零宽跳 +': 'zero-width-jump +',
    '防闪 +': 'anti-flash +',
    '封顶级联，不拖慢扫读': 'capped stagger so long lists never lag',
    '三套分级降级契约（Motion 减 / 3D 归零 / 玻璃冻住）与可观测验收清单': 'Three-tier degradation contracts (Motion reduced / 3D zeroed / Glass frozen) + verifiable checklists',
    '按展示面沉浸式体验': 'Explore Full Interactive Showcases',
    '给 Cursor @Docs 投喂 llms.txt →': 'Feed llms.txt to Cursor @Docs →',
    '移动端展示面': 'Mobile Touch & Glass',
    '390×844 设备框：按压、长按菜单、多档位弹层、左滑、下拉刷新、橡胶阻尼与液态玻璃。': '390×844 device frame: tap, long-press menu, multi-snap sheets, swipe actions, rubber band & liquid glass.',
    'Web 端展示面': 'Desktop Web Primitives',
    '倾斜光斑、停靠栏、Sonner 堆叠提示、四态按钮与零图表库实时数据表格看板。': '3D tilt & spotlight, macOS dock, Sonner toast stack, 4-state button & zero-lib live data dashboard.',
    '3D 空间与 WebGL 层': '3D Spatial & Native WebGL',
    '22 个 3D 场景：水银融合球、DNA 双螺旋、全息折射卡、甩牌堆叠、全息地球、赛博地形与机械翻牌。': '22 true-3D scenes: raymarched metaballs, DNA helix, holo foil card, card deck, 3D globe, terrain & flip clock.',
    '趣味装饰层': 'Playful CSS Playground',
    '16 张纯装饰实验卡片，支持 0.1× 慢放、全局暂停与单卡重播。': '16 pure CSS & WAAPI delight cards with 0.1× slow-mo, global pause, and per-card replay.',

    /* ---- 3d.html ---- */
    '平面之外，': 'Beyond flat screens,',
    '真的有个 Z 轴。': 'there is a real Z-axis.',
    '集合 22 个零 Three.js 依赖的真 3D 场景：顶部新增原生 WebGL 3D 液态水银融合球（Metaballs）、DNA 双螺旋粒子链、全息折射炫彩卡与物理甩牌堆叠卡组， 下方涵盖全息地球、赛博地形线框、机械翻页钟、精装立书、射线扭环、GPU 星云、Cover Flow 与纯 CSS 真 Z 轴交互。每张卡均支持原地复制 AI 提示词。': '22 true-3D scenes with zero Three.js: native WebGL 3D raymarched metaballs, DNA double helix, holographic diffraction card, physics card deck, analytical 3D globe, cyber terrain, split-flap clock, 3D hardcover book, raymarched torus, GPU nebula, Cover Flow, and pure CSS 3D — every card ships with a 1-click AI Prompt.',
    '划过鼠标': 'Hover / move pointer',
    '黏附拉扯 01 水银融合球 / 旋转 02 DNA / 折射 03 全息卡 ·': 'to pull 01 Metaballs / orbit 02 DNA / refract 03 Holo Card ·',
    '抓住拖拽': 'Grab & flick',
    '04 堆叠甩牌 ·': '04 Card Deck ·',
    '点击': 'Click',
    '08 翻开精装书': '08 to open 3D Book',
    '把你的手机左右倾一下': 'Tilt your phone side to side',
    '· 点击或拖拽 03 封面流 / 06 环形轮播': '· tap or drag 03 Cover Flow / 06 Ring Carousel',
    '系统开了「减弱动态效果」，这一层已整层归零或定格单帧：结构还在，运动关掉。': 'prefers-reduced-motion is active — 3D motion is zeroed or frozen to a static frame while preserving layout.',
    'WebGL 3D 液态水银融合球': 'WebGL 3D Raymarched Metaballs',
    '多项式 Smooth-Min 将 5 颗 3D 轨道球与 1 颗随鼠标游走的引力液滴实时融合成拉丝水银，42 步射线步进 + 虹彩环境反射。': 'Polynomial smooth-min blends 5 orbiting 3D spheres with a cursor-driven droplet into liquid mercury via 42-step raymarching + iridescent reflections.',
    'WebGL 3D DNA 双螺旋粒子链': 'WebGL 3D DNA Double Helix',
    '单次 gl.POINTS 渲染双螺旋主链与碱基横桥：静态 VBO 一次上传，顶点着色器并行自转斜倾，按景深自动区分前景高亮与后景柔焦。': 'Single gl.POINTS draw call renders dual strands + base-pair rungs from a static VBO, rotating in the vertex shader with depth-based bokeh.',
    '划过卡面看衍射彩虹与高光斑': 'Hover across card for rainbow diffraction & glare',
    '3D 全息折射炫彩卡': '3D Holographic Diffraction Card',
    '3D 倾斜角同步驱动彩虹光栅角度、背景偏移与镜面高光点，配合 color-dodge 混合与 translateZ(24px) 浮雕内容，还原实体烫金收藏卡。': '3D tilt drives rainbow grating angle, background shift, and specular glare with color-dodge blending and translateZ(24px) embossed relief.',
    '↻ 甩下一张': '↻ Flick Next',
    '抓住我左右拖': 'Drag me left or right',
    '拉过 82px 松手飞出回底': 'Past 82px flicks to bottom of deck',
    'pointercancel 安全': 'pointercancel-safe',
    '被系统手势打断自动弹回': 'Snaps back if OS gesture interrupts',
    '真 Z 轴纵深露边': 'True Z-axis depth peek',
    'deckPose 纯函数算各层衰减': 'Pure deckPose() computes layer falloff',
    '键盘也能甩': 'Keyboard accessible',
    '聚焦按空格或左右方向键': 'Focus and press Space or Left/Right',
    '3D 物理甩牌堆叠卡组': '3D Physics Card Deck',
    '顶牌 1:1 跟手拖拽并耦合 3D 偏航与倾角，拉过阈值松手干脆飞出循环回底；显式兜底 pointercancel 防止系统手势打断卡死半空。': '1:1 pointer drag with coupled 3D yaw & tilt; flick past threshold to cycle to back, with explicit pointercancel snap-back.',
    'WebGL 3D 交互全息地球': 'WebGL 3D Holographic Globe',
    '零 Three.js、零地球贴图。用球面解析求交 z = √(R²-r²) 实时渲染经纬网格、点阵发光大陆、城市脉动信标与大气 Fresnel 辉光。': 'Zero Three.js, zero textures. Analytical ray-sphere intersection renders lat/lon grid, dotted continents, pulsing city beacons & Fresnel atmosphere.',
    'WebGL 3D 赛博地形波浪线框': 'WebGL 3D Cyber Terrain Wireframe',
    '单次 gl.LINES 绘制 28×28 线框山脉：静态 VBO 一次上传，顶点着色器多频行波实时起伏并按海拔从深蓝渐变至荧光绿山脊。': 'Single gl.LINES draw call renders a 28×28 wireframe ridge animated by multi-frequency vertex waves with elevation color gradient.',
    '↻ +1 翻页': '↻ +1 Flip',
    '3D 机械翻页时钟 / 翻牌器': '3D Mechanical Split-Flap Clock',
    '经典 Braun / 机场出发屏翻牌：四层结构两段 90° 接力下翻，经过中缝自动压暗折角阴影，且仅变动位触发翻折。': 'Classic Braun / airport split-flap board: 4-layer dual-90° relay flip with hinge shadow darkening, flipping only changed digits.',
    '物理常量、降级契约与真 Z 轴交互规范。再点一次合上封面。': 'Physics constants, degradation contracts & true Z-axis specs. Click again to close.',
    '点我翻开内页 →': 'Click to open cover →',
    '3D 精装立书封面开合': '3D Hardcover Book Open',
    '封面、书脊、封底、纸纹书口与内页五面 preserve-3d 拼合：悬停封面微启 24° 邀请交互，点击绕左侧书脊平滑翻开 132° 展读。': '5-face preserve-3d hardcover: hover peeks cover 24°, click swings open 132° around the left spine.',
    'WebGL 3D 液态扭环射线步进': 'WebGL 3D Raymarched Liquid Torus',
    '零 Three.js、零网格顶点。一个全屏三角形里跑 44 步 SDF 射线步进 + 中心差分法线 + 虹彩 Fresnel，滑过鼠标平滑 3D 转向。': 'Zero Three.js, zero meshes. Single full-screen triangle runs 44-step SDF raymarching + Fresnel iridescence with smooth pointer orbit.',
    'WebGL 3D GPU 星尘粒子星云': 'WebGL 3D GPU Particle Nebula',
    '单次 gl.POINTS 渲染 1,500 颗三旋臂 3D 粒子：顶点着色器并行旋转与透视缩放，加法混合叠出星核辉光，离屏自动停帧。': 'Single gl.POINTS renders 1,500 3-arm spiral particles with additive core glow and automatic off-screen pause.',
    '3D 封面流画廊': '3D Cover Flow Gallery',
    '经典 Apple Cover Flow：中心卡前突正对，左右侧卡对称内扣 ±42° 依次隐入纵深。支持点击侧卡、横向轻拖与左右方向键。': 'Classic Apple Cover Flow: center card pops forward while side cards angle ±42° into depth. Click, drag, or use arrow keys.',
    '↻ 换一组数据': '↻ Randomize Data',
    '3D 等轴立体数据柱图': '3D Isometric Bar Chart',
    '前/右/顶三面真 preserve-3d 拼合的实心立柱，三档受光阶差，改一个高度变量即整体平滑升降；数值标签反旋保持正面锐利。': '3-face preserve-3d solid prisms with 3-tone lighting driven by a single CSS height variable; counter-rotated labels stay crisp.',
    '景深卡片': 'Multi-Layer Depth Card',
    '球比字更靠前，倾斜时才错得开': 'Orbs float closer than text — parallax separates on tilt',
    '容器按指针转，里面每层 translateZ 站在不同深度。位移差是透视算的，不是我写死的偏移。': 'Container rotates with pointer while child layers sit at different translateZ depths — perspective computes parallax naturally.',
    '环形轮播': '3D Ring Carousel',
    '六张卡绕 Y 轴排成一圈，拖拽带惯性。拖拽角度和自动旋转写的是同一个变量，所以不会二次加速。': 'Six cards arranged around the Y-axis with inertial drag. Drag and auto-spin share one angle variable so speed never compounds.',
    '等距挤出的立体字': 'Isometric Extruded 3D Text',
    '十一层 text-shadow 沿同一向量叠起来就是厚度。悬停时向量翻号 —— 等于换了光源方向，字自己"转"过去。': '11 stacked text-shadow layers create physical thickness; hovering flips the vector so the light source shifts smoothly.',
    '无限隧道': 'Infinite Z-Tunnel',
    '十圈同心框沿 Z 轴飞过来。错开靠负的 animation-delay，不靠各自不同的 transform —— 后者一改周期就得全重算。': '10 concentric rings fly forward along Z using negative animation-delay instead of per-ring transforms.',
    '点阵球体': 'Fibonacci Dot Sphere',
    '斐波那契格点铺满球面，没有极点堆积。角度算一次写进变量，之后整球匀速自转，点不再动。': 'Fibonacci lattice eliminates pole bunching. Coordinates compute once into CSS variables, then the whole sphere spins in CSS.',
    '扇形卡组': '3D Fan Card Spread',
    '每张绕底边中点转，角度按"离中心多远"算 —— 中间那张永远是正的。张开是纯 CSS 悬停，一个系数搞定。': 'Cards pivot around bottom center proportionally to offset from middle; pure CSS hover spreads the fan with one multiplier.',
    '轨道卫星': 'Orbital Satellites',
    '公转后再反向自转一次，卫星才是正的 —— 少了这一步，它们会跟着一起倒转，字全倒着。': 'Counter-rotation cancels orbital spin so satellite badges stay upright at all times.',
    '你': 'Y', '转': 'O', '我': 'U', '跟': '3D',
    '跟手立方体': 'Pointer-Tracked 3D Cube',
    '复用六面立方体，把自动旋转换成跟手。基准俯角 -18° 必须保留 —— 从正上方俯视立方体是什么都看不见的。': '6-face CSS cube tracking pointer motion while preserving a -18° base pitch so top faces stay visible.',
    '高级设置': 'Advanced Settings',
    '点这里展开': 'Click to unfold',
    '面板的 transform-origin 在顶边，收起时绕 X 轴往里折 92 度。比 max-height 那种"抽拉"更像一张纸被折起来。': 'Pivots from top edge, folding inward 92° on X-axis like origami paper instead of sliding max-height.',
    '里面的按钮': 'Action Inside',
    '折纸面板': 'Origami Fold Panel',
    '角度交给 CSS 的 .is-open，JS 只管状态和 aria。收起后面板设 inert —— 看不见的东西不该还能聚焦。': 'CSS .is-open owns the fold angle; JS manages aria and sets inert when collapsed so hidden buttons cannot receive focus.',
    '透视网格地面': 'Perspective Horizon Grid',
    'rotateX 压到地上的方格纸。动的是伪元素的 translateY 而非 background-position —— 后者每帧重绘被旋转的区域，低端机立刻掉帧。': 'Tilted perspective floor animating pseudo-element translateY instead of repainting background-position every frame.',
    '平面的那些在别处：': 'Looking for 2D motion & gestures?',
    '全部 69 张 AI 资产库 →': 'All 69 AI Motion Specs →',
    '故障字 · 霓虹 · 撒花 · 光标 →': 'Glitch · Neon · Confetti · Cursor →',
    '倾斜 · 光斑 · 磁吸 · 视差 →': 'Tilt · Spotlight · Magnetic · Parallax →',
    '按压 · 弹层 · 左滑 · 下拉 →': 'Tap · Sheets · Swipe · Pull-to-Refresh →',
    '这 22 个在': 'All 22 scenes degrade cleanly under',
    'prefers-reduced-motion / .mk-lite 下整层归零或定格，绝不掉帧黑屏': 'prefers-reduced-motion / .mk-lite — zeroing motion or freezing to a crisp frame',

    /* ---- fun.html ---- */
    '这些不承载信息，': 'Not for data —',
    '只负责好玩。': 'pure visual delight.',
    '上一层的效果解决"看得懂"，这一层解决"想再看一次"。全部是纯 CSS 或 Web Animations， 没有额外依赖。可以慢放四分之一倍速，看清每一帧到底在做什么。': 'Functional motion clarifies state; this layer makes people smile and replay. Pure CSS & Web Animations with zero dependencies — toggle 0.1× slow-mo to inspect every frame.',
    '全部重播': 'Replay All',
    '悬停卡片看效果 · 角上的 ⟳ 单独重播': 'Hover cards to trigger · Click ⟳ to replay individually',
    '故障文字': 'Glitch Text',
    '两份副本错位切片，只在 2.6 秒里的最后 12% 爆发一次。常亮就不叫故障了。': 'Two offset clipped copies burst only during the final 12% of a 2.6s cycle — constant jitter stops feeling like a glitch.',
    '霓虹呼吸': 'Neon Breathe',
    '三层 text-shadow 叠出灯管光晕，只让最外层呼吸 —— 全都在动会像频闪。': 'Three text-shadow layers build tube glow while only the outermost layer breathes smoothly.',
    '描边填充': 'Stroke-to-Fill',
    '描边是"待激活"，悬停时把描边交还给填充 —— 像字被墨水灌满。': 'Hollow outline signals standby; hover floods the glyph with solid fill like ink.',
    '逐字弹起': 'Bounce Text',
    '逐字弹跳': 'Staggered Bounce Text',
    '悬停时从第一个字开始依次弹起、依次落回。CJK 按字切，拉丁按词切。': 'Characters hop sequentially on hover — splitting CJK by character and Latin by word.',
    '果冻摆动': 'Jelly Wobble',
    '和按压的区别：按压是"按一下"，这个是"被拨了一下"——阻尼振荡，越摆越小。': 'Damped squash-and-stretch oscillation like plucking gelatin, decaying smoothly to rest.',
    '邮箱格式不正确': 'Invalid email address',
    '校验失败抖动': 'Validation Error Shake',
    '先移除类、强读一次 reflow、再加类 —— 否则同一帧连调两次不会重播。': 'Removes class, forces reflow, then re-adds so consecutive invalid submissions always shake.',
    '心跳光环': 'Heartbeat Pulse Rings',
    '两圈错开半个周期扩散，读起来才是心跳；同相扩散只是呼吸。': 'Two rings offset by half a phase read as a heartbeat; in-phase rings just feel like breathing.',
    '液态形变': 'Organic Liquid Blob',
    '四段 border-radius 分别动，比单纯缩放更"有机"。背景色由调用方给。': 'Animating 8-value border-radius creates organic fluid morphing far richer than simple scaling.',
    '扫描中 · 正在核对': 'Scanning · Verifying',
    '第 3 / 7 项': 'Item 3 / 7',
    '扫描线': 'CRT Scanline Sweep',
    '横纹必须静态，跟着动会变摩尔纹；动的只有那条亮带。': 'Horizontal lines stay static to prevent moiré; only the bright sweep beam travels.',
    '正在生成': 'Generating…',
    '边框跑一圈就是进度': 'Conic border traces progress',
    '边框跑光': 'Animated Conic Border',
    '1px 环上转 conic 渐变，不旋转元素本身 —— 圆角矩形不会被转歪。': 'Rotates a CSS @property angle inside a 1px border mask without rotating the rounded box itself.',
    '3D 立方体': 'Pure CSS 3D Cube',
    'stage 给透视，cube 自己转，六个面推到半边长处。尺寸只改一个变量。': 'Six faces pushed to half-edge depth with perspective on the stage; resize via a single CSS variable.',
    '第一张': 'Card 01', '· 往下滚': '· Scroll down',
    '第二张': 'Card 02', '· 叠上去': '· Stacking up',
    '第三张': 'Card 03', '· 再叠': '· Layering',
    '第四张': 'Card 04', '· 还叠': '· Deeper',
    '第五张': 'Card 05', '· 到底了': '· Bottom reached',
    '堆叠卡片': 'Sticky Stack Cards',
    '纯 sticky，每项 top 往下错一格。零 JS、零滚动监听。': 'Pure CSS position: sticky with stepped top offsets. Zero JS, zero scroll listeners.',
    '慢': 'Slow', '快': 'Fast',
    '漂浮': 'Staggered Float',
    '三档周期错开，避免几个元素整齐划一地上下 —— 同步的漂浮像故障。': 'Three coprime periods prevent robotic synchronized bobbing.',
    '点我撒花': 'Launch Confetti',
    '撒花': 'WAAPI Confetti Burst',
    '90 片全走 WAAPI，播完自动摘节点。手机上自动减到 60 片。': '90 particles on Web Animations API with auto DOM cleanup; scales down to 60 on mobile.',
    '磁性点阵': 'Magnetic Repulsion Grid',
    '指针靠近时点被推开，越近推得越远。几何只在 enter/resize 读一次。': 'Dots repel away from pointer proximity; geometry is measured once on enter/resize.',
    '在页面里移动鼠标': 'Move cursor across page',
    '外圈越跟越近': 'Outer ring trails smoothly',
    '光标跟随': 'Dual-Layer Cursor Follower',
    '外圈指数插值追、内点直接跟，两者的滞后差就是"有重量"的错觉。': 'Inner dot tracks 1:1 while outer ring trails with exponential lerp, creating tactile weight.',
    'Web 面已有的手法也在这一页之外：': 'Also explore functional motion showcases:',
    '这 16 个都在': 'All 16 playful effects live in',
    'prefers-reduced-motion 下整层关闭 · .mk-lite 下同样关闭': 'Disabled cleanly under prefers-reduced-motion and .mk-lite',

    /* ---- web.html ---- */
    'motion kit · 跨三端': 'motion kit · cross-platform',
    '让界面': 'Make interfaces',
    '动得': 'move with ',
    '有分寸': 'restraint',
    '。': '.',
    '，': ', ',
    '， ': ', ',
    '筛选与检索': 'Filters & Search',
    '重播': 'Replay',
    '滑过看全息衍射': 'Hover for holo diffraction',
    '点我翻开': 'Click to open',
    '点封面合上': 'Click cover to close',
    '点我 3D 折纸展开': 'Click to unfold 3D',
    '吸顶标题（滚我出现发丝线）': 'Sticky Header (scroll for hairline)',
    '一套 token + 原语，Web、营销页、Taro 小程序共用。没有重依赖，没有逐帧 setData， 所有动画都跑在合成器上。': 'One set of tokens + primitives shared across Web, marketing pages, and mini-apps. Zero heavy runtime deps, compositor-only animations.',
    '看看效果': 'Explore Primitives',
    '表单演示': 'Form Micro-UX',
    '01 / 原语': '01 / Primitives',
    '六种状态，覆盖 90% 的场景': 'Six states covering 90% of real UI',
    '入场、悬停、按压、聚焦、滚动、转场。每一种都只用一个 CSS 变量驱动， 这意味着改一处数字，全站手感同步变化。': 'Enter, hover, press, focus, scroll, and transition — each driven by CSS tokens so tuning one value updates the entire product.',
    '卡片入场用': 'Card entrance uses',
    '， 延迟按索引递增但封顶 600ms —— 长列表尾部不会等太久。': 'with staggered delay capped at 600ms so long lists never lag.',
    '入场': 'Enter',
    '视口触发，位移 + 透明度，一次性播放，结束后释放合成层。': 'Viewport-triggered translate + opacity, plays once and releases compositor layer when settled.',
    '悬停': 'Hover',
    '只在 hover 可用的设备上生效，触屏不会残留悬停态。': 'Scoped to @media (hover: hover) so touch devices never get stuck hover states.',
    '按压': 'Press',
    '80ms 缩到 0.97，给指尖一个即时确认，不做多余回弹。': '80ms scale to 0.97 gives instant tactile confirmation without noisy bounce.',
    '聚焦': 'Focus',
    '下划线用 scaleX 展开，走合成器，绝不触发重排。': 'Underline expands via scaleX on the compositor with zero layout reflow.',
    '滚动': 'Scroll',
    'IntersectionObserver 驱动，不监听 scroll 事件。': 'Driven by IntersectionObserver — zero scroll-event jank.',
    '转场': 'Transition',
    '原生 View Transitions 兜底，不支持的浏览器直接切换。': 'Progressive View Transitions API with instant fallback where unsupported.',
    '02 / 指针驱动': '02 / Pointer-Driven',
    '3D 倾斜与光斑跟随': '3D Tilt & Cursor Glare',
    '指针位置写进 CSS 变量，transform 由样式表组装。触屏设备自动关闭， 不会留下「点完还在倾斜」的脏状态。': 'Pointer coordinates write into CSS variables while CSS composes transform. Auto-disabled on touch devices to avoid stuck tilt.',
    '你的名字': 'Your Name',
    'CSS 变量解耦': 'Decoupled via CSS Variables',
    '组件自己的 transform 不会被 JS 覆盖，两者可以叠加。': 'Never clobbers your component’s own transform — they compose cleanly.',
    '每帧插值 22%': '22% Per-Frame Lerp',
    '比直接赋值顺滑，比引入弹簧库便宜，回中路径也自然。': 'Smoother than raw tracking, cheaper than a physics engine, with natural re-centering.',
    '光泽层是伪元素': 'Pseudo-Element Specular Layer',
    '径向渐变跟随指针，不额外加 DOM 节点。': 'Radial glare tracks the cursor with zero extra DOM nodes.',
    '粗指针直接跳过': 'Auto-Skips Coarse Pointers',
    '用': 'Detects',
    '判断，省掉移动端无效计算。': 'to skip unnecessary pointer listeners on mobile.',
    '03 / 数字': '03 / Numbers',
    '滚动到位才开始计数': 'Count-Up on Viewport Entry',
    '等宽数字 + ease-out，避免视觉跳动，也让「停下来」这件事显得自然。': 'Tabular numerals + ease-out eliminate horizontal jitter and land gracefully.',
    '个': '',
    '组件覆盖': 'Motion Specs',
    '首屏无阻塞': 'Zero Render Blocking',
    '中端安卓实测': 'Measured on Mid-Range Android',
    '端': 'Targets',
    'Web / Taro / 小程序': 'Web / Mobile / Mini-App',
    '小程序上不能每帧 setData。适配层用 60ms 节流，肉眼无差别，调用次数降一个数量级。': 'Adapters throttle updates cleanly where per-frame state writes are expensive.',
    '里程表（odometer）': 'Rolling Odometer',
    '不逐帧重绘文本，只给每位数设一次': 'Zero text repaints per frame — sets',
    '，滑动交给 CSS。': 'once per digit and lets CSS slide the strip.',
    '次': 'runs',
    '换一个数字': 'Roll New Number',
    '04 / 表单': '04 / Forms',
    '表单的手感，全在这些 200ms 里': 'Great form feel lives inside 200ms',
    '焦点、错误、开关、提交。每一条都控制在 200ms 内，只在输入真正出错时才放大反馈。': 'Focus, validation error, toggle switch, and submit — all under 200ms, amplifying feedback only on real errors.',
    '姓名': 'Name',
    '邮箱': 'Email',
    '留言': 'Message',
    '姓名不能为空': 'Name is required',
    '接收更新（点击开关）': 'Receive product updates (click toggle)',
    '提交': 'Submit',
    '提交中…': 'Submitting…',
    '✓ 已提交': '✓ Submitted',
    '按 Enter 也可提交': 'Press Enter to submit',
    '开关滑块用': 'Toggle thumb uses',
    '轻微回弹； 错误提示只在': 'subtle snap; error hint transitions opacity + translateY only when',
    '时把 opacity 与 translateY 一起过渡， 布局不跳。': 'without shifting surrounding layout.',
    '05 / 进出场': '05 / Enter & Exit',
    '纯 CSS 的弹层，不需要动画库': 'Pure CSS popovers — no animation library',
    '让': 'lets',
    '也能参与过渡 —— Baseline 2024 起已经可用。': 'participate in CSS transitions — Baseline 2024.',
    '展开说明': 'Show Details',
    '收起': 'Collapse',
    '重置全部': 'Reset All',
    '为什么不用 JS 动画库': 'Why skip JS animation libraries?',
    '进出场只需要「从初始态过渡到终态」。浏览器原生支持后，少一个依赖、少一次布局查询，还能自动跟随系统主题变化。': 'Enter/exit only needs initial-to-final interpolation. Native CSS support removes dependencies and layout thrashing.',
    '06 / 指针与反馈': '06 / Pointer & Feedback',
    '社区最常用的五种「摸得到」的效果': 'Five tactile micro-interactions users feel immediately',
    '光斑、磁吸、涟漪、3D 翻转、组内变暗。全部只写 CSS 变量， 和组件自己的 transform / 背景互不冲突。': 'Spotlight, magnetic pull, click ripple, 3D flip, and sibling dimming — pure CSS variables that never clash with component styles.',
    '指针光斑': 'Pointer Spotlight',
    'Aceternity / Vercel 卡片光晕': 'Linear / Vercel-style cursor glow',
    '可换色光斑': 'Custom Tint Spotlight',
    '写': 'Just set',
    '即可': 'to recolor',
    '描边光斑': 'Border-Only Glow',
    '只亮边缘，比整块亮更克制': 'Illuminates only the 1px rim for subtle restraint',
    '点击涟漪': 'Click Ripple',
    '在点击点插一个圆，动画结束自动移除节点。': 'Spawns an expanding circle at pointer coordinates and auto-cleans up on finish.',
    '点我试试': 'Click Me',
    '换个颜色': 'Switch Color',
    '弹性按压': 'Bouncy Press',
    '的回弹更明显，适合营销页主 CTA。': 'adds noticeable spring bounce for primary CTAs.',
    '按住看看': 'Hold & Release',
    '对比：克制版': 'Compare: Restrained',
    '3D 翻转卡': '3D Flip Card',
    '悬停整张卡绕 Y 轴翻面，两面都用': 'Hover flips card 180° around Y with',
    '裁掉背面。': 'hiding each reverse face.',
    '正面': 'Front',
    '悬停翻过去 →': 'Hover to flip →',
    '反面': 'Back',
    '纯 CSS，无 JS': 'Pure CSS · 0 JS',
    '组内变暗': 'Sibling Focus Dimming',
    '悬停某一项时其余降到 55% 不透明度，注意力被强制收敛。': 'Hovering one card dims siblings to 55% opacity to focus attention.',
    '视差': 'Parallax',
    '光斑': 'Spotlight',
    '07 / 氛围': '07 / Ambient',
    '不用一张贴图，也能有质感': 'Rich atmosphere without a single image asset',
    '跑马灯、极光、流光文字、骨架屏。都是无限循环的 CSS 动画， 全部在': 'Marquee, aurora glow, shimmer text, and skeleton loader — infinite CSS loops that auto-pause under',
    '下自动停。': '.',
    '入场 · 视差 · 光斑 · 翻转 · 涟漪': 'Enter · Parallax · Spotlight · Flip · Ripple',
    'Web · Taro · 小程序 · 一套 token': 'Web · Mobile · Mini-App · Shared Tokens',
    '极光背景': 'Aurora Backdrop',
    '两层 blur 色块反向漂移，': 'Two blurred layers counter-drift —',
    '比 canvas 便宜得多。': 'far lighter than full-page canvas.',
    '流光渐变文字': 'Shimmer Gradient Text',
    '有分寸的动': 'Restrained Motion',
    '+ 位移渐变': '+ sliding gradient',
    '骨架屏微光': 'Skeleton Shimmer',
    '加载态不要用 spinner，用形状先占位，内容到位后位移不跳。': 'Reserve exact layout geometry with shapes instead of spinners so content never jumps.',
    '08 / 揭示': '08 / Reveal',
    '入场不止是「往上滑 16px」': 'Entrances go far beyond translateY(16px)',
    '视差、遮罩擦除、线条描绘、逐词拆分、模糊入场。 每种都能被 IntersectionObserver 触发，也都能在减弱动效下退化。': 'Parallax, clip-path wipe, SVG line draw, split-word reveal, and blur-in — all IO-triggered and reduced-motion safe.',
    '视差卡': 'Parallax Card',
    '两层不同': 'Two layers with distinct',
    '，滚动时产生纵深。 rAF 合批，一帧只算一次。': 'create scroll depth, batched into one rAF.',
    '遮罩擦除 · clip-path': 'Clip-Path Wipe Reveal',
    '过渡，不动 transform， 对图片和视频都安全。': 'transition without touching transform — safe for images & video.',
    '换方向。': 'switches direction.',
    'SVG 线条描绘': 'SVG Stroke Draw',
    '图表、logo、流程线都能用。给 path 一个足够大的 dasharray 即可。': 'Ideal for charts, logos, and connectors via stroke-dasharray.',
    '模糊入场': 'Blur-to-Crisp Reveal',
    '比纯位移更「贵气」': 'Feels more editorial than plain slide',
    '控制起始模糊量。': 'controls starting blur radius.',
    '逐词拆分入场': 'Split-Word Reveal',
    '好的动效不是让元素飞起来，而是让人知道东西从哪来。': 'Great motion is not about flying pixels — it shows where things come from.',
    '也可传': 'Also accepts',
    '。 拆分只做一次，之后零计算 —— 不需要 GSAP SplitText。': '. Splits once with zero runtime overhead — no GSAP SplitText needed.',
    '10 / 平面补遗': '09 / 2D Tactile Extras',
    '四个仍然只在 2D 里的老招式': 'Four timeless 2D tactile patterns',
    '不动 Z 轴，也能有"手上感"。这一组全部是纯变量驱动： JS 每帧只写一个数字，剩下的衰减曲线、滑动、吸附都交给 CSS。': 'Tactile feel without touching Z: JS writes one variable per frame while CSS handles curves, gliding, and snapping.',
    '停靠栏放大': 'macOS Dock Magnification',
    '指针横向移动时，最近的图标最大，左右按': 'Icons magnify near cursor with smooth',
    '平方衰减': 'quadratic falloff',
    '小下去。 JS 只写': 'to the sides. JS writes only',
    '，一个公式管一整排。': 'for the whole bar.',
    '触屏上自动不挂 —— 没有"靠近"这回事': 'Auto-skipped on touch screens',
    '分段控件': 'Segmented Control',
    '胶囊滑过去，而不是各选项自己亮一下 —— 滑动本身说明"从哪来到哪去"。': 'Active pill glides across slots so users see origin and destination.',
    '日': 'Day', '周': 'Week', '月': 'Month',
    '当前：': 'Active: ',
    '乱序解码': 'Scramble Text Decode',
    '从一堆乱码里"解"成正文，左边先定，右边还在抖。': 'Resolves glyphs left-to-right from noise into crisp copy.',
    '有分寸地动': 'Move with restraint',
    '换一句': 'Next Phrase',
    '点「换一句」会重播': 'Click "Next Phrase" to replay',
    '滚动堆叠': 'Scroll Stack',
    '每张': 'Each',
    '逐张错开， 滚到底时压成一叠牌。只粘住、不缩放 —— 一缩放高度也在变，后面的卡会跟着跳。': 'steps down slightly into a neat stack without scaling height.',
    '视口触发，一次性播放，结束后释放合成层': 'Viewport-triggered, plays once, releases layer',
    '只在 hover 可用的设备上生效': 'Scoped strictly to hover-capable devices',
    '80ms 缩到 0.97，只给一个即时确认': '80ms press to 0.97 for instant confirmation',
    'IntersectionObserver 驱动，不监听 scroll': 'Driven by IntersectionObserver, no scroll handler',
    '09 / 滚动、堆叠提示与态变按钮': '10 / Scroll, Toast Stack & State Button',
    '滚动驱动、Sonner 堆叠提示与四态按钮': 'Scroll-Driven, Sonner Toast Stack & 4-State Button',
    '原生滚动驱动；': 'native scroll-driven;',
    '三层微缩露边 + 悬停展开 + 横甩消除；': '3-layer peek + hover expand + swipe dismiss;',
    '四态同格零宽跳 + 400ms 防闪。': '4-state zero-width-jump + 400ms anti-flash.',
    '堆叠轻提示（Sonner 手感）': 'Stacked Toasts (Sonner Feel)',
    '连续点下面按钮叠几条；鼠标移上整摞展开并暂停计时，横向一甩消除。': 'Click below to stack toasts; hover expands and pauses timer, swipe sideways to dismiss.',
    '+ 推一条提示': '+ Push Toast',
    '+ 推一条高卡片': '+ Push Tall Toast',
    '已同步到云端': 'Synced to cloud',
    '悬停可展开，横向轻甩可关闭': 'Hover to expand · Swipe to dismiss',
    '编译完成 · 69 张资产卡': 'Compiled · 69 motion specs',
    '收起态会用 clip-path 自动裁掉多余顶部，不会从最前卡片上方冒头。': 'Collapsed state clips taller back cards via clip-path so tops never poke out.',
    '4 秒后自动收起，悬停暂停计时': 'Auto-dismisses after 4s · Hover pauses timer',
    '态变按钮（Family / Linear 手感）': '4-State Morph Button (Family / Linear)',
    '四态叠在同一个 grid 格子里：切换全程宽度像素级不变，60ms 接口也会撑满 400ms 不闪屏。': 'All 4 states share grid-area: 1/1 for 0px width jump, enforcing a 400ms minimum loading window.',
    '保存更改': 'Save Changes',
    '保存中…': 'Saving…',
    '✓ 已保存': '✓ Saved',
    '保存失败': 'Save Failed',
    '模拟失败重试': 'Simulate Error & Retry',
    '请求中…': 'Requesting…',
    '✓ 重试成功': '✓ Retry Succeeded',
    '× 失败，点我重试': '× Failed — Retry',
    '滚动长大（CSS 原生）': 'Scroll-Driven Grow (Pure CSS)',
    '滚过我': 'Scroll Past Me',
    '单条轻提示': 'Single Toast',
    '从下方 16px 弹入，收起时反向。不打断操作。': 'Rises 16px from bottom without blocking workflow.',
    '显示提示': 'Show Toast',
    '出现在视口底部中央，2 秒后收起': 'Appears at bottom center, dismisses in 2s',
    '已保存': 'Saved',
    '10 / 数据展示与表格生长': '11 / Live Data & Table Motion',
    '零图表库的实时数据表格三件套': 'Zero-Chart-Lib Live Data Trio',
    '全程': '100% GPU',
    '生长（不触排、更新原地伸缩），': 'bar growth (zero reflow, live updates),',
    '80ms 亮起 + 650ms 缓退（': '80ms flash + 650ms decay (',
    '零抖动），': 'zero jitter),',
    '原生 SVG 折线三拍描绘。': 'native SVG 3-beat sparkline draw.',
    '核心接口实时指标': 'Core API Live Metrics',
    '模拟实时刷新': 'Simulate Live Tick',
    '重播走势线': 'Replay Sparklines',
    '服务': 'Service',
    '负载占比': 'Load Share',
    '7 日趋势': '7-Day Trend',
    'Motion Kit · 自用组件库': 'Motion Kit · Zero-Dep Motion Library',
    '时长 80 / 160 / 240 / 380 / 560 ms · 全部可覆盖': 'Durations 80 / 160 / 240 / 380 / 560 ms · Fully tokenizable',

    /* ---- mobile.html ---- */
    '手感不一样': 'feels different',
    '手指不是指针。这里没有悬停，只有按下去的那一刻。': 'Fingers are not cursors. No hover here — only the instant of touch.',
    '01 / 按下即响应': '01 / Instant Touch Feedback',
    '触屏的': 'Touch',
    '要等约 100ms 才亮 —— 这 100ms 就是"卡"的来源。 下面三个按钮在': 'waits ~100ms before lighting up — that delay feels sluggish. These buttons respond on the exact',
    '同帧就给出反馈。': 'frame.',
    '轻按压': 'Light Tap',
    'scale 0.955，配 8ms 震动': 'scale 0.955 + 8ms haptic',
    '深按压': 'Deep Press',
    '主操作按钮用，压到 0.92': 'Primary CTA press to 0.92',
    '长按 480ms': 'Long-Press 480ms',
    '进入多选 / 呼出菜单': 'Multi-select / Context menu',
    '已进入多选 ✓': 'Multi-select active ✓',
    '长按用': 'Long-press uses',
    '，松手或滑走即取消。 震动走': 'and cancels on release or drift. Haptics use',
    '，iOS 不支持就静默跳过。': 'and degrade silently on iOS.',
    '02 / 底部弹层': '02 / Bottom Sheet',
    '拖动抓手跟手位移，松手时按距离或速度决定回弹还是收起。 遮罩和弹层共用一条过渡 —— 拖到一半就知道自己在关。': 'Drag the grabber 1:1; release snaps or dismisses by distance & velocity. Backdrop shares the same curve.',
    '打开操作面板': 'Open Action Sheet',
    '试试拖动顶部抓手': 'Try dragging the top grabber',
    '选择操作': 'Choose Action',
    '往下拖这个面板，或者拖抓手 —— 过 28% 高度或甩一下就会收起。': 'Drag down past 28% height or flick fast to dismiss.',
    '分享到…': 'Share to…',
    '03 / 左滑操作': '03 / Swipe Actions',
    '竖滑交给原生滚动，横滑才归我们 ——': 'Vertical scroll stays native, horizontal drag belongs to swipe —',
    '是唯一不打架的分法。': 'prevents gesture conflicts cleanly.',
    '往左拖过 40% 宽度，或者往左甩一下，就停在打开位。往右拖回原位。': 'Swipe left past 40% width or flick to lock open; swipe right to close.',
    '入场曲线': 'Easing Curves',
    '编排间隔': 'Stagger Steps',
    '安全区': 'Safe Area Insets',
    '04 / 下拉刷新': '04 / Pull-to-Refresh',
    '只用': 'Driven by a single',
    '一个变量驱动：指示器高度和文字位置都跟着走。 位移做了指数阻尼，拉不出半个屏幕。': 'variable with exponential damping so you can never over-pull half the screen.',
    '在列表里往下拉（先把内容滚到顶）。注意 56px 这个阈值是': 'Pull down inside the list from the top. Note the 56px trigger is',
    '阻尼后': 'post-damping',
    '的距离， 手指实际要拉约 110px 才会到 —— 阻尼把输出钳在 72px 以内。': 'distance (~110px finger pull), clamped within 72px.',
    '触控反馈已就绪': 'Touch feedback ready',
    '刚刚': 'Just now',
    '底部弹层手势判定': 'Bottom sheet velocity check',
    '2 分钟前': '2 min ago',
    '低端机降级策略': 'Low-end motion budget',
    '1 小时前': '1 hr ago',
    '刷新出来的新一条': 'Fresh item loaded',
    '05 / 吸顶与滚动阴影': '05 / Sticky Header & Hairline',
    '用': 'Uses',
    '： 一滚过顶部，发丝线自动淡入。零 JS。 时间轴必须': 'to fade in a hairline border as soon as you scroll — zero JS. Timeline must target',
    '—— 这条几乎总挂在 overflow 容器里， root 指文档滚动器，容器内滚动时它纹丝不动，线永远不亮。': 'so it reacts inside overflow scroll containers.',
    '滚动阴影': 'Scroll Hairline',
    'CSS 原生': 'Pure CSS',
    'JS 成本': 'JS Cost',
    '0 行': '0 lines',
    '吸顶条本体': 'Sticky Bar',
    '滚过这一条，下面的发丝线亮起；滚回去就熄灭': 'Scroll past to illuminate the bottom hairline; scroll back to fade out',
    '这块填充是用来撑出滚动距离的 —— 吸顶条只在"滚过 48px"这个区间里渐变， 没有 内容 可吸的话线条永远停在 0。从这儿往下滚，再往回滚，看线的亮灭。': 'Spacer content provides scroll distance across the 48px range. Scroll down and back up to watch the hairline respond.',
    '线的亮灭跟的是 scroll(nearest block) 时间轴，DevTools 动画面板里看不见它 —— 只能读 getComputedStyle(bar, \'::after\').opacity。': 'Driven by scroll(nearest block) CSS scroll-timeline.',
    '06 / 横向吸附': '06 / Horizontal Snap Carousel',
    '甩一下，停在哪儿就吸在哪儿 ——': 'Flick horizontally and snap cleanly into place —',
    '。 惯性是浏览器算的，JS 一行没写。': '. Native browser momentum, zero JS.',
    '卡片左右各留 20px，所以第一张和最后一张也能滑到正中 —— 不留就会永远贴边，看着像卡在墙里。': '20px side padding lets the first and last cards center smoothly instead of sticking to edges.',
    '一次只动一件事': 'Animate one thing at a time',
    '编排': 'Stagger',
    '45ms 一格地错开': 'Step 45ms per item',
    '反馈': 'Feedback',
    '按下同帧就亮': 'Lights up on same frame',
    '收尾': 'Settle',
    '改颜色不改位移': 'Shift tint, not layout',
    '降级': 'Fallback',
    '省电时只剩功能': 'Keep function on low power',
    '07 / 拖动刻度': '07 / Detent Slider',
    '每过一格震一下 ——': 'Haptic tick on each notch —',
    '把拖动换算成最近的刻度， 松手才吸附。拖动中零过渡，吸住那一下才有回弹。': 'tracks smoothly with zero transition while dragging, then snaps on release.',
    '动效力度': 'Motion Intensity',
    '关闭': 'Off', '克制': 'Subtle', '默认': 'Default', '明显': 'Vivid', '夸张': 'Bold',
    '刻度线是': 'Tick marks are drawn with one',
    '一次画完的，没有 N 个节点。 震动走': '— no N DOM nodes. Haptics use',
    '：iOS 不响，但刻度还在，分段感不依赖它。': '; visual ticks still snap cleanly on iOS.',
    '08 / 省电与低端机': '08 / Power & Low-End Budget',
    '两道独立的闸：页面不可见时装饰动画全停，设备吃力时只留必要的。 功能层永远不动，掉的只是氛围。': 'Two independent gates: pause ambient loops in background tabs and drop decorative layers on low-end devices while preserving core UX.',
    '装饰动画': 'Ambient Loops',
    '运行中': 'Running',
    '已暂停': 'Paused',
    '页面可见性': 'Tab Visibility',
    '低端机判定': 'Low-End Budget',
    '正常': 'Normal',
    '已降级': 'Lite Mode',
    'CPU 核心 / 内存': 'CPU Cores / RAM',
    '手动切换低端机模式': 'Toggle Low-End Lite Mode',
    '给根节点加 .mk-lite': 'Adds .mk-lite to root',
    '挂一次就好，之后切标签页自动生效。': 'Attach once — pauses automatically on tab switch.',
    '启动时跑一次，低于 4 核 / 4GB 自动降级。': 'Auto-enables below 4 cores or 4GB RAM.',
    '09 / 安全区': '09 / Safe Areas & Hit Targets',
    '全面屏底部横条会盖住最后一行。所有 fixed 底栏都要留出': 'Full-screen home indicators overlap bottom bars unless padded with',
    '底部安全区': 'Bottom Safe Inset',
    '顶部安全区': 'Top Safe Inset',
    '命中区最低高度': 'Min Hit Target',
    '这个 demo 里按钮都是 44px 以上。视觉可以小，热区不能 ——': 'Every interactive target here is ≥ 44px — visuals can stay compact while hit areas expand via',
    '能在不改变视觉尺寸的前提下把热区撑到 44×44。': 'without altering visual size.',
    '10 / 玻璃层': '10 / Apple Liquid Glass',
    '不是"半透明卡片" —— 背后真的被折射、边缘有厚度、镜面上有一块高光。 四件事叠起来才是玻璃，缺一件就退回毛玻璃。 这里全是': 'Not just blur — true background refraction, beveled rim thickness, and specular highlight. Touch triggers it on',
    '点': 'tap',
    '出来的：触屏没有 hover，没有"指针停在那儿"这回事。': ': no hover on touch screens.',
    '普通玻璃': 'Base Liquid Glass',
    '折射 + 外圈渐变描边 + 镜面高光。 点一下看：光聚到指尖、形状压扁再回弹、光晕从触点炸开，然后自己散回去。 触屏没有 hover，所以这里没有"跟随" —— 一次点击就是一段完整的动画。': 'Refraction + beveled rim + specular highlight. Tap to see light gather at touch point, squash-rebound, and radiate outward.',
    '按一下': 'Tap Me', '压扁再弹': 'Squash & Pop', '液态': 'Liquid', '材质': 'Material', '流动': 'Flow', '高光': 'Glare',
    '流动玻璃': 'Ambient Flowing Glass',
    '：两团色斑在玻璃里反向漂移， 周期 15s，走 background-position 所以不重排。': ': two chromatic lobes counter-drift on a 15s cycle with zero reflow.',
    '降级是两档的，都不是"关掉"：减弱动效时材质和静态高光全留，只冻住流动、 按压和光的位置动画；': 'Two-tier degradation: reduced-motion freezes flow & light motion while keeping glass material;',
    '（低端机 / 省电）下才动材质本身 —— 把': 'only replaces heavy blur under',
    '换成实色底，因为模糊是这一层最贵的东西。': 'with crisp translucent surfaces.',
    '11 / 边缘返回': '11 / Edge Swipe Back',
    '从左边缘 20px 内起手往右拖 ——': 'Start within 20px of the left edge and drag right —',
    '。 竖着滑会被让回页面滚动，只有横滑才归它。': '. Vertical scroll stays untouched.',
    '在这个框的': 'Drag right from the',
    '左边缘': 'left edge',
    '按住往右拖 → 进度条跟着走，过 1/3 宽或向右甩就触发。 已触发': '→ progress follows your finger; past 1/3 width or flick triggers. Count:',
    '次。': '×.',
    '三条硬约束：起手在边缘带内、起步必须是横滑、松手按距离或速度判定。 少一条都会让整页变成"滑不动的烂交互"。': 'Three hard rules: start in edge zone, lock horizontal axis, commit by distance or velocity.',
    '12 / 多档位弹层': '12 / Multi-Detent Snap Sheet',
    '同一个面板停在三档高度上：': 'One sheet snaps cleanly to three detents:',
    '全开': 'Full',
    '。 拖动时按"位移 + 速度"一起决定落到哪一档，不是只看拖了多远。': '. Release projects velocity + position to pick the target detent.',
    '打开多档面板': 'Open Multi-Snap Sheet',
    '拖到不同高度松手，会停在最近的档': 'Drag to any height and release to snap',
    '当前档': 'Current detent',
    '。 在最低档再往下甩一把会直接关掉 —— 这条不靠投影，单独判一次速度。': '. Flicking down from the lowest detent dismisses cleanly.',
    '附近的地点': 'Nearby Places',
    '往上拖看更多，往下拖收起。松手会停在 35% / 62% / 全开三档里最近的一档。': 'Drag up for more or down to collapse — snaps to 35% / 62% / Full.',
    '中山路 128 号': '128 Market St', '240m · 咖啡': '240m · Coffee',
    '临江公园': 'Riverside Park', '620m · 公园': '620m · Park',
    '城市图书馆': 'City Library', '1.1km · 公共设施': '1.1km · Public',
    '南站': 'South Station', '3.4km · 交通': '3.4km · Transit',
    '海湾书店': 'Harbor Books', '4.0km · 书店': '4.0km · Bookstore',
    '旧码头': 'Old Pier', '5.2km · 景点': '5.2km · Landmark',
    '13 / 长按上下文菜单': '13 / Long-Press Context Menu',
    '按住任意一行 480ms：': 'Hold any row for 480ms:',
    '整页缩一点、背景糊掉、菜单从指尖撑开': 'page scales down, backdrop blurs, menu blooms from finger',
    '。 三件事少一件就不像 iOS。': '— all three create true iOS depth.',
    '最近一次：': 'Last action: ',
    '。 长按之后再松手': '. Releasing after long-press will',
    '不会': 'never',
    '顺便触发那一行的点击 —— 拦截器挂在 document 捕获阶段。': 'fire an accidental click — blocked in document capture phase.',
    '季度汇报.pdf': 'Q4-Report.pdf', '2.4 MB · 昨天': '2.4 MB · Yesterday',
    '交互稿 v3.fig': 'Interaction-v3.fig', '18.1 MB · 周一': '18.1 MB · Mon',
    '素材打包.zip': 'Assets-Bundle.zip', '64.7 MB · 上周': '64.7 MB · Last week',
    '14 / 共享元素转场': '14 / Shared Element Transition',
    '点一张卡片，它': 'Tap a card and it',
    '自己长大成详情页': 'morphs directly into the detail view',
    '，不是淡入一个新页面。': 'instead of fading in a separate screen.',
    '只写一个名字， 尺寸和位置的插值由浏览器在两个快照之间算 —— 库里面一行 FLIP 测量都没有。': 'Assign one shared name and let the browser interpolate size & position between snapshots — zero manual FLIP math.',
    '打开详情后，页首那块渐变': 'Inside detail view, the header gradient',
    '就是刚才那张卡片': 'is that exact card',
    '的位置与尺寸在插值。 按返回时是反向的同一段过渡。': 'interpolating smoothly. Back reverses the same transition.',
    '长按 480ms 之后': 'After 480ms Hold',
    '玻璃层为什么不糊': 'Why Liquid Glass Isn’t Just Blur',
    '省电不是关掉动画': 'Power Budget ≠ Killing Motion',
    '15 / 橡胶越界阻尼': '15 / Rubber-Band Overscroll',
    '左右拖动下面这排卡片，拖到头时不会硬停，而是走 iOS 双曲阻尼': 'Drag the card strip past either end — iOS hyperbolic damping',
    '越拉越重，松手弹性回位。': 'adds progressive resistance and springs back on release.',
    '向右或左拖过头': 'Over-drag left or right',
    'Motion Kit · 移动端展示面': 'Motion Kit · Mobile Showcase',
    '→ 打开 AI 资产库（复制 Prompt / Skill）': '→ Open AI Spec Gallery (Copy Prompt / Skill)',
    '切到 Web 端展示面': 'Switch to Web Showcase',
    '触控': 'Touch', '手势': 'Gestures', '预算': 'Budget',

    /* ---- card-previews.js ---- */
    '刷新数值': 'Randomize',
    '延迟 ms': 'Latency ms',
    '涨 ↑': 'Up ↑',
    '跌 ↓': 'Down ↓',
    '↻ 重播': '↻ Replay',
    '点我提交': 'Submit',
    '已同步云端配置': 'Cloud config synced',
    '悬停展开 · 横甩关闭': 'Hover expand · Swipe dismiss',
    '+ 推一条': '+ Push',
    '轻按反馈': 'Light Tap',
    '深按压 CTA': 'Deep CTA',
    '按住 480ms 触发': 'Hold 480ms',
    '点我任意位置激起涟漪': 'Tap anywhere for ripple',
    '随机翻数': 'Roll Number',
    'Hello 动效世界！': 'Hello Motion World!',
    '@starting-style 弹层': '@starting-style Popover',
    '收起弹层': 'Close Popover',
    '打开弹层': 'Open Popover',
    '向下拖抓手过 28% 收起': 'Drag grabber down > 28% to dismiss',
    '重新打开弹层': 'Reopen Sheet',
    '上下拖抓手吸附三档（38% / 68% / 全开）': 'Drag handle to snap (38% / 68% / Full)',
    '← 向左滑出操作': '← Swipe left for actions',
    '✓ 已触发删除（点我复原）': '✓ Deleted (click to restore)',
    '按住此处往下拖': 'Pull down from here',
    '从最左亮条向右拖过 1/3 →': 'Drag right from left edge > 1/3 →',
    '✓ 已触发返回': '✓ Back triggered',
    '点我呼出上下文菜单': 'Click for context menu',
    '复制 Prompt': 'Copy Prompt',
    '收藏资产': 'Save Spec',
    '1.5px 连续亮棱 + 低模糊高饱和': '1.5px rim + low-blur vivid glass',
    '看边缘条纹的光学折射弯曲': 'Watch optical stripe refraction at edges',
    '移入或点按看液态高光': 'Hover or tap for liquid glare',
    '详情展开态': 'Expanded Detail',
    '再点缩回卡片': 'Click again to collapse',
    '点我变形展开 →': 'Click to morph expand →',
    '鼠标划过看 3D 倾斜与光泽': 'Hover for 3D tilt & glare',
    '鼠标移入点亮柔光斑与 1px 描边': 'Hover for soft spotlight & 1px rim',
    '指针靠近我被磁吸': 'Approach for magnetic pull',
    '↻ 重播解码': '↻ Replay Decode',
    '🎉 点我炸一发礼炮': '🎉 Launch Confetti',
    '纯 CSS @property 流光跑动边框': 'Pure CSS @property Conic Border',
    '晃动鼠标看真景深': 'Move pointer for true Z-depth',
    '鼠标划过起波浪': 'Hover to wave',
    '划过看 WebGL 丝绸流体扰动': 'Hover for WebGL fluid aurora',
    '点击任意位置荡开光学水波': 'Click anywhere for optical ripples',
    '↻ 换一组': '↻ Randomize',
    '+1 翻牌': '+1 Flip',
    '01 拖我甩牌': '01 Drag & Flick',
    '02 回弹兜底': '02 Cancel-Safe',
    '03 真 Z 纵深': '03 True Z-Depth',
    '↻ 甩牌': '↻ Flick',
    '首次 400ms 防误触': '400ms cold-start delay',
    '300ms 热身窗 0ms 瞬切': '0ms instant switch in 300ms warm window',
    '键盘 Tab/Esc 同样支持': 'Keyboard Tab & Esc supported',
    '边缘自动防裁切': 'Auto viewport collision flip',
    '步骤 1 · 紧凑态': 'Step 1 · Compact',
    '点右上角切换高度，观察零跳闪呼吸过渡。': 'Click top-right to toggle fluid height smoothly.',
    '步骤 2 · 展开态': 'Step 2 · Expanded',
    'ResizeObserver 测量内层亚像素高度并写入 CSS 变量，': 'ResizeObserver measures sub-pixel height into a CSS variable,',
    '跨 Safari / Chrome 同样顺滑，首帧不抽拉。': 'smooth across Safari & Chrome with zero first-frame jump.',
    '切换步骤': 'Toggle Step',
    '待机就绪': 'Idle Ready',
    'Agent 正在调用工具…': 'Agent calling tool…',
    '已完成 3 项校验': '3 checks passed',
    '网络超时 · 点击重试': 'Timeout · Click to retry',
    '切状态': 'Next State',
    '液态玻璃': 'Liquid Glass',
    '手势物理': 'Gesture Physics',
    'AI 原生': 'AI Native',
    '数据看板': 'Data UI',
    '热身提示': 'Warm Tooltip',
    '流式输出': 'AI Stream',
    '🔒 锁底跟随': '🔒 Locked to bottom',
    '🔓 已脱锁（不抢滚轮）': '🔓 Unlocked (user scrolling)',
    '正在检索 MotionKit 规范…': 'Retrieving MotionKit spec… ',
    '已匹配物理常量与降级契约，': 'Matched physics constants & fallback contract. ',
    '新增片段以 220ms 柔显，': 'New chunks reveal smoothly in 220ms. ',
    '你随时可以往上翻历史记录，': 'Scroll up anytime to read history — ',
    '系统绝不会跟手指抢滚动条。': 'auto-scroll yields immediately.',
    '+ 吐一段': '+ Stream Chunk',

    /* ---- asset-inspector.js ---- */
    'MotionKit AI 资产速查': 'MotionKit AI Spec Lookup',
    '复制 AI 提示词': 'Copy AI Prompt',
    '复制 Skill 规则': 'Copy Skill Rule',
    '去灵感画廊打开 →': 'Open in Gallery →',
    '← 返回目录': '← Back to List',
    '2 · 交互问题': '2 · Problem',
    '4 · 参数与为什么': '4 · Parameters & Rationale',
    '6 · 降级契约': '6 · Reduced-Motion Contract',
    '7 · 容易做错的地方': '7 · Browser Pitfalls',
    '8 · AI 复现提示词（去库化）': '8 · Framework-Agnostic AI Prompt',
    'Skill Rule（去库化规范）': 'Skill Rule (Framework-Agnostic)',
  };

  // Pattern-based rules for dynamic interpolated strings
  const PATTERNS = [
    [/^AI 资产 \((\d+)\)$/, 'AI Specs ($1)'],
    [/^AI 灵感库 \((\d+)\)$/, 'Gallery ($1)'],
    [/^刻度 (\d+) \/ (\d+)（左右拖）$/, 'Detent $1 / $2 (drag)'],
    [/^当前档位：低档 \(38%\)$/, 'Detent: Low (38%)'],
    [/^当前档位：中档 \(65%\)$/, 'Detent: Mid (65%)'],
    [/^当前档位：中档 \(68%\)$/, 'Detent: Mid (68%)'],
    [/^当前档位：全开 \(100%\)$/, 'Detent: Full (100%)'],
    [/^(\d+) 核 \/ (\d+)GB$/, '$1 cores / $2GB'],
    [/^第 (\d+) 行内容$/, 'Line $1 content'],
    [/^(\d+) 拖过头试试$/, '$1 Over-drag me'],
  ];

  const origText = new WeakMap();
  const origAttr = new WeakMap();
  const origDocTitle = document.title;

  function detectLang() {
    try {
      const q = new URLSearchParams(location.search).get('lang');
      if (q === 'en' || q === 'zh') return q;
    } catch {}
    try {
      const s = localStorage.getItem(STORAGE_KEY);
      if (s === 'en' || s === 'zh') return s;
    } catch {}
    return (navigator.language || 'zh').toLowerCase().startsWith('zh') ? 'zh' : 'en';
  }

  let lang = detectLang();
  try { localStorage.setItem(STORAGE_KEY, lang); } catch {}

  function translateString(raw) {
    if (!raw || !/[\u4e00-\u9fff\u3002\uff0c]/.test(raw)) return raw;
    const lead = raw.match(/^\s*/)[0];
    const trail = raw.match(/\s*$/)[0];
    const core = raw.replace(/\s+/g, ' ').trim();
    if (Object.prototype.hasOwnProperty.call(DICT, core)) {
      return lead + DICT[core] + trail;
    }
    // Dynamic lookup for "✦ <card.name>" spec pills via window.__MK_REGISTRY__
    if (core.startsWith('✦ ') && window.__MK_REGISTRY__?.effects) {
      const zhName = core.slice(2).trim();
      const hit = window.__MK_REGISTRY__.effects.find((e) => e.name === zhName);
      if (hit?.name_en) return lead + '✦ ' + hit.name_en + trail;
    }
    for (const [re, rep] of PATTERNS) {
      if (rep && re.test(core)) {
        return lead + core.replace(re, rep) + trail;
      }
    }
    return raw;
  }

  function applyTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    const p = node.parentElement;
    if (!p) return;
    const tag = p.tagName;
    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'PRE') return;
    if (p.closest('#drawerPromptPre, #drawerRulePre, .mki-pre')) return;

    if (lang === 'en') {
      const cur = node.nodeValue || '';
      if (!/[\u4e00-\u9fff\u3002\uff0c]/.test(cur)) return;
      const next = translateString(cur);
      if (next !== cur) {
        if (!origText.has(node)) origText.set(node, cur);
        node.nodeValue = next;
      }
    } else if (origText.has(node)) {
      node.nodeValue = origText.get(node);
    }
  }

  function applyAttrs(el) {
    if (!el || el.nodeType !== 1) return;
    for (const attr of ['placeholder', 'title', 'aria-label']) {
      const v = el.getAttribute(attr);
      if (v == null) continue;
      let store = origAttr.get(el);
      if (lang === 'en') {
        if (!/[\u4e00-\u9fff]/.test(v)) continue;
        const next = translateString(v);
        if (next !== v) {
          if (!store) { store = {}; origAttr.set(el, store); }
          if (!(attr in store)) store[attr] = v;
          el.setAttribute(attr, next);
        }
      } else if (store && attr in store) {
        el.setAttribute(attr, store[attr]);
      }
    }
  }

  function translateTree(root) {
    if (!root) return;
    if (root.nodeType === 3) { applyTextNode(root); return; }
    if (root.nodeType === 1) applyAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let cur = walker.nextNode();
    while (cur) {
      if (cur.nodeType === 3) applyTextNode(cur);
      else if (cur.nodeType === 1) applyAttrs(cur);
      cur = walker.nextNode();
    }
  }

  function syncLinks(root = document) {
    const anchors = root.querySelectorAll ? root.querySelectorAll('a[href]') : [];
    for (const a of anchors) {
      const raw = a.getAttribute('href');
      if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('javascript:')) continue;
      if (/^https?:\/\//i.test(raw)) continue;
      if (!/\.html([?#]|$)/i.test(raw)) continue;
      try {
        const u = new URL(raw, location.href);
        if (u.origin !== location.origin) continue;
        u.searchParams.set('lang', lang);
        const rel = raw.split(/[?#]/)[0] + u.search + u.hash;
        a.setAttribute('href', rel);
      } catch {}
    }
  }

  function syncToggleButtons() {
    document.querySelectorAll('#langToggle, .js-lang-toggle').forEach((btn) => {
      btn.textContent = lang === 'en' ? '中文' : 'EN';
      btn.setAttribute('aria-label', lang === 'en' ? '切换到中文' : 'Switch to English');
      if (!btn.dataset.mkLangBound) {
        btn.dataset.mkLangBound = '1';
        btn.addEventListener('click', () => api.toggle());
      }
    });
  }

  let mo = null;
  let queued = false;
  const pendingRoots = new Set();

  function flushMutations() {
    queued = false;
    if (lang !== 'en') { pendingRoots.clear(); return; }
    const list = [...pendingRoots];
    pendingRoots.clear();
    if (mo) mo.disconnect();
    for (const r of list) {
      if (r.isConnected) translateTree(r);
      if (r.nodeType === 1) syncLinks(r);
    }
    startObserver();
  }

  function startObserver() {
    if (lang !== 'en' || typeof MutationObserver === 'undefined' || !document.body) return;
    if (!mo) {
      mo = new MutationObserver((records) => {
        if (lang !== 'en') return;
        for (const rec of records) {
          if (rec.type === 'characterData') {
            pendingRoots.add(rec.target);
          } else if (rec.type === 'childList') {
            for (const n of rec.addedNodes) pendingRoots.add(n);
          }
        }
        if (pendingRoots.size && !queued) {
          queued = true;
          queueMicrotask(flushMutations);
        }
      });
    }
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function stopObserver() {
    if (mo) mo.disconnect();
    pendingRoots.clear();
    queued = false;
  }

  function applyPage() {
    stopObserver();
    document.documentElement.lang = lang === 'en' ? 'en' : 'zh-CN';
    document.title = lang === 'en' ? translateString(origDocTitle) : origDocTitle;
    if (document.body) {
      translateTree(document.body);
      syncLinks(document);
      syncToggleButtons();
    }
    if (lang === 'en') startObserver();
  }

  const api = {
    getLang: () => lang,
    isEn: () => lang === 'en',
    t: (zh, en) => (lang === 'en' ? en : zh),
    translate: translateString,
    syncLinks,
    applyPage,
    setLang(next) {
      if (next !== 'en' && next !== 'zh') return;
      lang = next;
      try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
      try {
        const u = new URL(location.href);
        u.searchParams.set('lang', lang);
        history.replaceState(null, '', u);
      } catch {}
      applyPage();
      window.dispatchEvent(new CustomEvent('mk-lang-change', { detail: { lang } }));
    },
    toggle() {
      api.setLang(lang === 'en' ? 'zh' : 'en');
    },
  };

  window.MK_I18N = api;

  const boot = () => {
    applyPage();
    // Second pass after Vue / dynamic widgets finish initial mount
    requestAnimationFrame(() => {
      applyPage();
    });
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
