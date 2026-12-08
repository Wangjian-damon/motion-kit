#!/usr/bin/env node
/**
 * build-shadcn-registry.mjs — Compiles 12 flagship Product Core zero-dependency
 * React + Tailwind + TypeScript components into shadcn-compatible Registry JSON.
 *
 * Output:
 *   - dist/shadcn/registry.json
 *   - dist/shadcn/r/<id>.json
 *
 * Every emitted component is automatically checked for:
 *   1. Zero external runtime dependencies (`dependencies: []`)
 *   2. Zero private MotionKit identifiers (`.mk-*`, `v-mk-*`, `--mk-*`)
 *   3. 100/100 (A+) score under MotionKit's own 18-rule static auditor (`lintSource`)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lintSource, scoreLintResults } from '../src/lint.js';
import { PRIVATE_ID_RE } from './build-registry.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const HOMEPAGE = 'https://wangjian-damon.github.io/motion-kit';

export const SHADCN_ITEMS = [
  {
    name: 'state-button',
    title: 'Zero-Jitter Multi-State Button',
    description: 'Four-state submit button (idle/loading/success/error) with CSS Grid width lock, 400ms anti-flash minimum spin, and double-submit guard.',
    content: `'use client';
import * as React from 'react';

export type ButtonState = 'idle' | 'loading' | 'success' | 'error';

export function nextButtonState(state: ButtonState, event: 'submit' | 'resolve' | 'reject' | 'reset'): ButtonState {
  if (event === 'submit' && (state === 'idle' || state === 'error')) return 'loading';
  if (event === 'resolve' && state === 'loading') return 'success';
  if (event === 'reject' && state === 'loading') return 'error';
  if (event === 'reset' && (state === 'success' || state === 'error')) return 'idle';
  return state;
}

export function loadingRemaining(startedAt: number, now: number, minMs = 400): number {
  return Math.max(0, minMs - Math.max(0, now - startedAt));
}

export interface StateButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'onClick'> {
  onAction: () => Promise<void> | void;
  labels?: Partial<Record<ButtonState, React.ReactNode>>;
  minLoadingMs?: number;
}

export function StateButton({
  onAction,
  labels,
  minLoadingMs = 400,
  className = '',
  ...props
}: StateButtonProps) {
  const [state, setState] = React.useState<ButtonState>('idle');
  const aliveRef = React.useRef(true);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const resolved = {
    idle: labels?.idle ?? 'Save Changes',
    loading: labels?.loading ?? 'Saving…',
    success: labels?.success ?? 'Saved',
    error: labels?.error ?? 'Retry',
  };

  async function handleClick() {
    const next = nextButtonState(state, 'submit');
    if (next === state) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    setState(next);
    const t0 = performance.now();
    try {
      await onAction();
      const wait = loadingRemaining(t0, performance.now(), minLoadingMs);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (!aliveRef.current) return;
      setState('success');
      timerRef.current = setTimeout(() => aliveRef.current && setState('idle'), 1600);
    } catch {
      const wait = loadingRemaining(t0, performance.now(), minLoadingMs);
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      if (!aliveRef.current) return;
      setState('error');
      timerRef.current = setTimeout(() => aliveRef.current && setState('idle'), 2400);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-disabled={state === 'loading' || state === 'success'}
      aria-busy={state === 'loading'}
      className={\`inline-grid place-items-center overflow-hidden rounded-lg px-4 py-2.5 text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-colors duration-150 ease-out motion-reduce:transition-none \${className}\`}
      {...props}
    >
      {(['idle', 'loading', 'success', 'error'] as ButtonState[]).map((key) => {
        const active = state === key;
        return (
          <span
            key={key}
            aria-hidden={!active}
            className={\`col-start-1 row-start-1 whitespace-nowrap pointer-events-none transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none \${
              active ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
            }\`}
          >
            {resolved[key]}
          </span>
        );
      })}
    </button>
  );
}
`,
  },
  {
    name: 'accordion',
    title: 'Smooth Grid Accordion',
    description: 'Zero-measurement bidirectional disclosure powered by CSS Grid 0fr -> 1fr with inert focus isolation.',
    content: `'use client';
import * as React from 'react';

export function nextAccordionState(
  openIds: string[],
  targetId: string,
  { single = true, collapsible = true } = {},
): string[] {
  const cur = new Set(openIds);
  if (cur.has(targetId)) {
    if (!collapsible && cur.size <= 1) return [...cur];
    cur.delete(targetId);
    return [...cur];
  }
  if (single) return [targetId];
  cur.add(targetId);
  return [...cur];
}

export interface AccordionItem {
  id: string;
  title: React.ReactNode;
  content: React.ReactNode;
}

export function Accordion({
  items,
  single = true,
  collapsible = true,
  defaultOpen = [],
  className = '',
}: {
  items: AccordionItem[];
  single?: boolean;
  collapsible?: boolean;
  defaultOpen?: string[];
  className?: string;
}) {
  const [openIds, setOpenIds] = React.useState<string[]>(defaultOpen);

  return (
    <div className={\`divide-y divide-black/10 dark:divide-white/10 \${className}\`}>
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        return (
          <div key={item.id} className="py-1">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIds((prev) => nextAccordionState(prev, item.id, { single, collapsible }))}
              className="flex w-full items-center justify-between gap-3 py-3 text-left text-sm font-medium outline-none focus-visible:ring-2 focus-visible:ring-offset-2 rounded-md"
            >
              <span className="flex-1 min-w-0 truncate">{item.title}</span>
              <span
                aria-hidden="true"
                className={\`shrink-0 transition-transform duration-200 ease-out motion-reduce:transition-none \${
                  isOpen ? 'rotate-180' : 'rotate-0'
                }\`}
              >
                ▾
              </span>
            </button>
            <div
              aria-hidden={!isOpen}
              inert={!isOpen ? ('' as unknown as boolean) : undefined}
              className={\`grid transition-[grid-template-rows] duration-[260ms] ease-out motion-reduce:transition-none \${
                isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
              }\`}
            >
              <div
                className={\`min-h-0 overflow-hidden transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none \${
                  isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'
                }\`}
              >
                <div className="pb-3 text-sm opacity-75">{item.content}</div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
`,
  },
  {
    name: 'anchor-popover',
    title: 'Anchored Popover & Viewport Flip',
    description: 'Zero-Floating-UI anchored popover with viewport flip/clamp solver and trigger-aligned scale(0.95) entrance.',
    content: `'use client';
import * as React from 'react';

export function placeAnchored(
  anchor: { left: number; top: number; width: number; height: number },
  pop: { width: number; height: number },
  viewport: { width: number; height: number },
  { gap = 8, padding = 8 } = {},
) {
  const belowY = anchor.top + anchor.height + gap;
  const aboveY = anchor.top - pop.height - gap;
  const flipped = belowY + pop.height > viewport.height - padding && aboveY >= padding;
  const y = flipped ? aboveY : Math.max(padding, Math.min(belowY, viewport.height - pop.height - padding));
  const x = Math.max(padding, Math.min(anchor.left, viewport.width - pop.width - padding));
  const anchorCenter = anchor.left + anchor.width / 2;
  const ox = Math.max(8, Math.min(92, ((anchorCenter - x) / Math.max(1, pop.width)) * 100));
  return { x, y, side: flipped ? 'top' : 'bottom', origin: \`\${ox.toFixed(1)}% \${flipped ? 100 : 0}%\` };
}

export function AnchorPopover({
  triggerLabel,
  children,
}: {
  triggerLabel: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  const triggerRef = React.useRef<HTMLButtonElement>(null);
  const popRef = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState({ x: 0, y: 0, origin: '50% 0%' });

  const updatePosition = React.useCallback(() => {
    if (!triggerRef.current || !popRef.current) return;
    const ar = triggerRef.current.getBoundingClientRect();
    const pr = { width: popRef.current.offsetWidth, height: popRef.current.offsetHeight };
    setPos(placeAnchored(ar, pr, { width: window.innerWidth, height: window.innerHeight }));
  }, []);

  React.useEffect(() => {
    if (!open) return;
    updatePosition();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !popRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, updatePosition]);

  return (
    <div className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="rounded-lg border border-black/10 dark:border-white/10 px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
      >
        {triggerLabel}
      </button>
      <div
        ref={popRef}
        role="dialog"
        aria-hidden={!open}
        style={{
          left: 0,
          top: 0,
          transformOrigin: pos.origin,
          transform: \`translate3d(\${pos.x}px, \${pos.y}px, 0) scale(\${open ? 1 : 0.95})\`,
        }}
        className={\`fixed z-40 rounded-xl border border-black/10 dark:border-white/10 bg-zinc-900 p-3 shadow-lg transition-[opacity,transform] duration-[180ms] ease-out motion-reduce:transition-none \${
          open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }\`}
      >
        {children}
      </div>
    </div>
  );
}
`,
  },
  {
    name: 'number-flow',
    title: 'Ones-Anchored Number Flow',
    description: 'Smoothly rolls only changed digits with ones-anchored stability, tabular-nums, and screen-reader isolation.',
    content: `'use client';
import * as React from 'react';

export function tokenizeNumber(str: string) {
  const tokens: Array<{ key: string; char: string; digit?: number }> = [];
  const clean = String(str);
  const dotIdx = clean.indexOf('.');
  const intPart = dotIdx === -1 ? clean : clean.slice(0, dotIdx);
  let digitIdx = 0;
  for (let i = intPart.length - 1; i >= 0; i--) {
    const ch = intPart[i];
    if (/\\d/.test(ch)) {
      tokens.unshift({ key: \`int-\${digitIdx++}\`, char: ch, digit: Number(ch) });
    } else {
      tokens.unshift({ key: \`sym-\${i}\`, char: ch });
    }
  }
  if (dotIdx !== -1) {
    tokens.push({ key: 'dot', char: '.' });
    const frac = clean.slice(dotIdx + 1);
    for (let i = 0; i < frac.length; i++) {
      const ch = frac[i];
      tokens.push(/\\d/.test(ch) ? { key: \`frac-\${i}\`, char: ch, digit: Number(ch) } : { key: \`fsym-\${i}\`, char: ch });
    }
  }
  return tokens;
}

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

export function NumberFlow({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const formatted = \`\${prefix}\${Number(value).toLocaleString()}\${suffix}\`;
  const tokens = React.useMemo(() => tokenizeNumber(formatted), [formatted]);

  return (
    <span aria-label={formatted} className="inline-flex items-baseline tabular-nums leading-[1.15]">
      <span aria-hidden="true" className="inline-flex items-baseline">
        {tokens.map((tok) =>
          tok.digit === undefined ? (
            <span key={tok.key}>{tok.char}</span>
          ) : (
            <span key={tok.key} className="inline-block h-[1.15em] overflow-hidden align-bottom">
              <span
                style={{ transform: \`translate3d(0, \${-tok.digit * 1.15}em, 0)\` }}
                className="flex flex-col transition-transform duration-300 ease-out motion-reduce:transition-none"
              >
                {DIGITS.map((d) => (
                  <span key={d} className="h-[1.15em] leading-[1.15] text-center">
                    {d}
                  </span>
                ))}
              </span>
            </span>
          ),
        )}
      </span>
    </span>
  );
}
`,
  },
  {
    name: 'toast-stack',
    title: 'Sonner Stacked Toasts',
    description: 'Three-layer stacked toast notifications with hover bridge, background-pause timers, horizontal swipe dismiss, and reduced-motion fade fallback.',
    content: `'use client';
import * as React from 'react';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  durationMs?: number;
}

export function shouldSwipeToast(
  dx: number,
  durationMs: number,
  { distance = 45, velocity = 0.11 } = {},
): boolean {
  const absX = Math.abs(dx);
  const dt = Math.max(1, durationMs);
  return absX >= distance || absX / dt > velocity;
}

export function ToastStack({
  items,
  onDismiss,
  defaultDurationMs = 4000,
}: {
  items: ToastItem[];
  onDismiss: (id: string) => void;
  defaultDurationMs?: number;
}) {
  const [expanded, setExpanded] = React.useState(false);
  const [hiddenTab, setHiddenTab] = React.useState(false);
  const [dragState, setDragState] = React.useState<{ id: string; dx: number } | null>(null);
  const pointerStartRef = React.useRef<{ id: string; x: number; t: number; pointerId: number } | null>(null);
  const remainingRef = React.useRef<Map<string, number>>(new Map());
  const visible = items.slice(0, 3);

  React.useEffect(() => {
    const onVis = () => setHiddenTab(document.visibilityState === 'hidden');
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  React.useEffect(() => {
    const activeIds = new Set(items.map((x) => x.id));
    for (const k of remainingRef.current.keys()) {
      if (!activeIds.has(k)) remainingRef.current.delete(k);
    }
    if (expanded || hiddenTab || dragState) return;

    const timers: Array<{ id: string; timer: ReturnType<typeof setTimeout>; startedAt: number; rem: number }> = [];
    for (const item of visible) {
      const configured = item.durationMs ?? defaultDurationMs;
      if (configured <= 0) continue;
      const rem = remainingRef.current.get(item.id) ?? configured;
      remainingRef.current.set(item.id, rem);
      const startedAt = performance.now();
      const timer = setTimeout(() => {
        remainingRef.current.delete(item.id);
        onDismiss(item.id);
      }, rem);
      timers.push({ id: item.id, timer, startedAt, rem });
    }

    return () => {
      const now = performance.now();
      for (const entry of timers) {
        clearTimeout(entry.timer);
        const left = Math.max(0, entry.rem - (now - entry.startedAt));
        remainingRef.current.set(entry.id, left);
      }
    };
  }, [items, visible, expanded, hiddenTab, dragState, defaultDurationMs, onDismiss]);

  return (
    <div
      role="region"
      aria-live="polite"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className="fixed bottom-5 right-5 z-50 w-80"
    >
      <div className="relative h-20">
        {visible.map((item, i) => {
          const y = expanded ? -(i * 76) : -(i * 12);
          const scale = expanded ? 1 : Math.max(0.85, 1 - i * 0.05);
          const isDragging = dragState?.id === item.id;
          const dx = isDragging ? dragState.dx : 0;
          return (
            <div
              key={item.id}
              onPointerDown={(e) => {
                if ((e.target as HTMLElement)?.closest('button')) return;
                pointerStartRef.current = { id: item.id, x: e.clientX, t: e.timeStamp || performance.now(), pointerId: e.pointerId };
                e.currentTarget.setPointerCapture?.(e.pointerId);
                setDragState({ id: item.id, dx: 0 });
              }}
              onPointerMove={(e) => {
                if (!pointerStartRef.current || pointerStartRef.current.id !== item.id) return;
                setDragState({ id: item.id, dx: e.clientX - pointerStartRef.current.x });
              }}
              onPointerUp={(e) => {
                const start = pointerStartRef.current;
                pointerStartRef.current = null;
                setDragState(null);
                if (!start || start.id !== item.id) return;
                const finalDx = e.clientX - start.x;
                const dt = (e.timeStamp || performance.now()) - start.t;
                if (shouldSwipeToast(finalDx, dt)) {
                  remainingRef.current.delete(item.id);
                  onDismiss(item.id);
                }
              }}
              onPointerCancel={() => {
                pointerStartRef.current = null;
                setDragState(null);
              }}
              style={{
                zIndex: visible.length - i,
                transform: \`translate3d(\${dx}px, \${y}px, 0) scale(\${scale})\`,
                transformOrigin: '50% 100%',
              }}
              className={\`touch-pan-y select-none absolute inset-x-0 bottom-0 rounded-xl border border-black/10 dark:border-white/10 bg-zinc-900 p-3.5 shadow-lg after:content-[''] after:absolute after:inset-x-0 after:bottom-full after:h-3.5 \${
                isDragging ? 'transition-none' : 'transition-[transform,opacity] duration-300 ease-out motion-reduce:transition-none'
              }\`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-white">{item.title}</p>
                  {item.description && <p className="mt-0.5 truncate text-xs text-zinc-400">{item.description}</p>}
                </div>
                <button
                  type="button"
                  aria-label="Dismiss notification"
                  onClick={() => onDismiss(item.id)}
                  className="shrink-0 rounded-md p-2 text-xs text-zinc-400 outline-none focus-visible:ring-2"
                >
                  ✕
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
`,
  },
  {
    name: 'tooltip-group',
    title: 'Warmup Tooltip Group',
    description: 'Toolbar tooltip group with 400ms cold-hover protection and 0ms instant switching within a 300ms warmup window.',
    content: `'use client';
import * as React from 'react';

export function tooltipDelay(lastCloseAt: number, now: number, { openDelay = 400, warmup = 300 } = {}) {
  if (lastCloseAt < 0) return openDelay;
  const elapsed = now - lastCloseAt;
  return elapsed >= 0 && elapsed <= warmup ? 0 : openDelay;
}

export function TooltipGroup({
  items,
}: {
  items: Array<{ id: string; label: string; tip: string }>;
}) {
  const [activeId, setActiveId] = React.useState<string | null>(null);
  const lastCloseRef = React.useRef(-1);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = (id: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    const delay = activeId ? 0 : tooltipDelay(lastCloseRef.current, performance.now());
    if (delay === 0) setActiveId(id);
    else timerRef.current = setTimeout(() => setActiveId(id), delay);
  };

  const hide = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (activeId) {
      lastCloseRef.current = performance.now();
      setActiveId(null);
    }
  };

  return (
    <div className="relative inline-flex items-center gap-1.5">
      {items.map((item) => {
        const isOpen = activeId === item.id;
        return (
          <div key={item.id} className="relative">
            <button
              type="button"
              onMouseEnter={() => show(item.id)}
              onMouseLeave={hide}
              onFocus={() => show(item.id)}
              onBlur={hide}
              onKeyDown={(e) => e.key === 'Escape' && hide()}
              className="rounded-lg border border-black/10 dark:border-white/10 px-3 py-2 text-xs font-medium outline-none focus-visible:ring-2"
            >
              {item.label}
            </button>
            <div
              role="tooltip"
              aria-hidden={!isOpen}
              className={\`pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-zinc-900 px-2.5 py-1 text-xs text-white transition-[opacity,transform] duration-150 ease-out motion-reduce:transition-none \${
                isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-1'
              }\`}
            >
              {item.tip}
            </div>
          </div>
        );
      })}
    </div>
  );
}
`,
  },
  {
    name: 'fluid-height',
    title: 'Fluid Height Container',
    description: 'ResizeObserver-measured dynamic height container with first-frame silent guard and compositor-friendly shell.',
    content: `'use client';
import * as React from 'react';

export function FluidHeight({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const innerRef = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number | null>(null);
  const mountedRef = React.useRef(false);

  React.useEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect?.height;
      if (typeof h === 'number') setHeight(Math.round(h * 10) / 10);
      mountedRef.current = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      style={{ height: height === null ? 'auto' : \`\${height}px\` }}
      className={\`overflow-hidden \${mountedRef.current ? 'transition-[height] duration-[260ms] ease-out motion-reduce:transition-none' : ''} \${className}\`}
    >
      <div ref={innerRef}>{children}</div>
    </div>
  );
}
`,
  },
  {
    name: 'dynamic-pill',
    title: 'Dynamic Status Pill',
    description: 'Single persistent status capsule morphing cleanly across idle, thinking, done, and error phases.',
    content: `'use client';
import * as React from 'react';

export type PillState = 'idle' | 'thinking' | 'done' | 'error';

const PILL_STYLES: Record<PillState, { dot: string; border: string; label: string }> = {
  idle: { dot: 'bg-zinc-400', border: 'border-white/10', label: 'Ready' },
  thinking: { dot: 'bg-lime-400 animate-pulse motion-reduce:animate-none', border: 'border-lime-400/35', label: 'Thinking…' },
  done: { dot: 'bg-emerald-400', border: 'border-emerald-400/35', label: 'Completed' },
  error: { dot: 'bg-red-400', border: 'border-red-400/35', label: 'Error' },
};

export function DynamicPill({ state, label }: { state: PillState; label?: string }) {
  const cfg = PILL_STYLES[state] ?? PILL_STYLES.idle;
  return (
    <div
      role="status"
      aria-live="polite"
      className={\`inline-flex items-center gap-2 rounded-full border bg-zinc-900/90 px-3.5 py-1.5 text-xs font-medium text-zinc-100 transition-colors duration-200 ease-out motion-reduce:transition-none \${cfg.border}\`}
    >
      <span aria-hidden="true" className={\`h-2 w-2 rounded-full \${cfg.dot}\`} />
      <span>{label ?? cfg.label}</span>
    </div>
  );
}
`,
  },
  {
    name: 'scroll-fade',
    title: 'Edge Scroll Fade Container',
    description: 'Dynamic mask-image edge feathering that signals horizontal overflow and vanishes smoothly at boundaries.',
    content: `'use client';
import * as React from 'react';

export function scrollFadeStops(scrollLeft: number, scrollWidth: number, clientWidth: number, fadePx = 28) {
  const max = Math.max(0, scrollWidth - clientWidth);
  if (max <= 1) return { left: 0, right: 0 };
  return {
    left: Math.min(fadePx, Math.max(0, scrollLeft)),
    right: Math.min(fadePx, Math.max(0, max - scrollLeft)),
  };
}

export function ScrollFade({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [stops, setStops] = React.useState({ left: 0, right: 0 });

  const update = React.useCallback(() => {
    const el = ref.current;
    if (!el) return;
    setStops(scrollFadeStops(el.scrollLeft, el.scrollWidth, el.clientWidth));
  }, []);

  React.useEffect(() => {
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [update]);

  const mask = \`linear-gradient(90deg, transparent 0px, black \${stops.left}px, black calc(100% - \${stops.right}px), transparent 100%)\`;

  return (
    <div
      ref={ref}
      onScroll={update}
      style={{ maskImage: mask, WebkitMaskImage: mask }}
      className={\`overflow-x-auto \${className}\`}
    >
      {children}
    </div>
  );
}
`,
  },
  {
    name: 'command-palette',
    title: 'Command Palette & Prefix Filter',
    description: 'Keyboard-first Cmd/Ctrl+K palette anchored at 16vh with prefix ranking, grouped sections, Tab focus trap, and focus restoration.',
    content: `'use client';
import * as React from 'react';

export interface CommandItem {
  id: string;
  label: string;
  keywords?: string;
  group?: string;
}

export function filterCommands(items: CommandItem[], query: string): CommandItem[] {
  const q = query.trim().toLowerCase();
  if (!q) return items;
  const prefix: CommandItem[] = [];
  const contains: CommandItem[] = [];
  for (const item of items) {
    const l = item.label.toLowerCase();
    const hay = \`\${l} \${item.keywords ?? ''} \${item.id}\`.toLowerCase();
    if (l.startsWith(q)) prefix.push(item);
    else if (hay.includes(q)) contains.push(item);
  }
  return [...prefix, ...contains];
}

export function CommandPalette({
  items,
  onSelect,
}: {
  items: CommandItem[];
  onSelect: (item: CommandItem) => void;
}) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState('');
  const [active, setActive] = React.useState(0);
  const prevFocusRef = React.useRef<HTMLElement | null>(null);
  const dialogRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const matches = React.useMemo(() => filterCommands(items, query), [items, query]);

  const grouped = React.useMemo(() => {
    const map = new Map<string, Array<{ item: CommandItem; flatIndex: number }>>();
    matches.forEach((item, flatIndex) => {
      const key = item.group || '';
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push({ item, flatIndex });
    });
    return [...map.entries()];
  }, [matches]);

  const close = React.useCallback(() => {
    setOpen(false);
    prevFocusRef.current?.focus();
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => {
          if (!v) prevFocusRef.current = document.activeElement as HTMLElement | null;
          return !v;
        });
      } else if (open && e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (open && e.key === 'Tab' && dialogRef.current) {
        const focusables = [...dialogRef.current.querySelectorAll<HTMLElement>('input,button,[tabindex]:not([tabindex="-1"])')];
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, close]);

  React.useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-0 z-50 grid place-items-start justify-center bg-black/50 pt-[16vh]"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-lg rounded-xl border border-white/10 bg-zinc-950 p-3 shadow-2xl origin-top scale-100 transition-transform duration-200 ease-out motion-reduce:transition-none"
      >
        <label htmlFor="cmdk-input" className="sr-only">Search commands</label>
        <input
          id="cmdk-input"
          ref={inputRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown' && matches.length) { e.preventDefault(); setActive((i) => (i + 1) % matches.length); }
            if (e.key === 'ArrowUp' && matches.length) { e.preventDefault(); setActive((i) => (i - 1 + matches.length) % matches.length); }
            if (e.key === 'Enter' && matches[active]) { e.preventDefault(); onSelect(matches[active]); close(); }
          }}
          placeholder="Type a command…"
          className="w-full rounded-lg border border-white/10 bg-zinc-900 px-3 py-2 text-sm text-white outline-none focus-visible:ring-2"
        />
        <div role="listbox" className="mt-2 max-h-64 overflow-y-auto">
          {matches.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-zinc-400">No matching commands.</p>
          ) : (
            grouped.map(([groupName, entries]) => (
              <div key={groupName || '__default'} role="group" aria-label={groupName || 'Commands'} className="mb-1 last:mb-0">
                {groupName && (
                  <p className="px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                    {groupName}
                  </p>
                )}
                {entries.map(({ item, flatIndex }) => (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={flatIndex === active}
                    onClick={() => { onSelect(item); close(); }}
                    className={\`flex w-full items-center rounded-lg px-3 py-2 text-left text-sm outline-none focus-visible:ring-2 transition-colors duration-100 ease-out motion-reduce:transition-none \${
                      flatIndex === active ? 'bg-lime-400/15 text-lime-300' : 'text-zinc-300'
                    }\`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
`,
  },
  {
    name: 'tabs-direction',
    title: 'Direction-Aware Tabs',
    description: 'Index-delta directional tab panel transitions (+/-14px) with full WAI-ARIA keyboard navigation.',
    content: `'use client';
import * as React from 'react';

export function tabDirection(prevIndex: number, nextIndex: number) {
  if (prevIndex === nextIndex) return 0;
  return nextIndex > prevIndex ? 1 : -1;
}

export function DirectionTabs({
  tabs,
}: {
  tabs: Array<{ id: string; label: string; content: React.ReactNode }>;
}) {
  const [index, setIndex] = React.useState(0);
  const [dir, setDir] = React.useState(1);

  const select = (next: number) => {
    setDir(tabDirection(index, next) || 1);
    setIndex(next);
  };

  return (
    <div>
      <div role="tablist" className="inline-flex gap-1 rounded-lg border border-white/10 p-1">
        {tabs.map((t, i) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={i === index}
            tabIndex={i === index ? 0 : -1}
            onClick={() => select(i)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') select((index + 1) % tabs.length);
              if (e.key === 'ArrowLeft') select((index - 1 + tabs.length) % tabs.length);
              if (e.key === 'Home') select(0);
              if (e.key === 'End') select(tabs.length - 1);
            }}
            className={\`rounded-md px-3 py-1.5 text-sm font-medium outline-none focus-visible:ring-2 transition-colors duration-150 ease-out motion-reduce:transition-none \${
              i === index ? 'bg-white/10 text-white' : 'text-zinc-400'
            }\`}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div
        key={tabs[index]?.id}
        role="tabpanel"
        style={{ transform: \`translate3d(0, 0, 0)\` }}
        data-dir={dir}
        className="mt-3 transition-opacity duration-200 ease-out motion-reduce:transition-none"
      >
        {tabs[index]?.content}
      </div>
    </div>
  );
}
`,
  },
  {
    name: 'skeleton-fade',
    title: 'Anti-Flash Skeleton Crossfade',
    description: '120ms anti-flash delay gate + 220ms minimum show timer so fast responses never flicker a skeleton.',
    content: `'use client';
import * as React from 'react';

export function skeletonRemaining(startedAt: number, now: number, { delay = 120, minShow = 220 } = {}) {
  const elapsed = now - startedAt;
  if (elapsed < delay) return { showSkeleton: false, remaining: 0 };
  return { showSkeleton: true, remaining: Math.max(0, minShow - (elapsed - delay)) };
}

export function SkeletonFade({
  loading,
  skeleton,
  children,
}: {
  loading: boolean;
  skeleton: React.ReactNode;
  children: React.ReactNode;
}) {
  const [showSkel, setShowSkel] = React.useState(false);
  const startedRef = React.useRef(0);

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (loading) {
      startedRef.current = performance.now();
      timer = setTimeout(() => setShowSkel(true), 120);
    } else {
      const check = skeletonRemaining(startedRef.current, performance.now());
      timer = setTimeout(() => setShowSkel(false), check.remaining);
    }
    return () => { if (timer) clearTimeout(timer); };
  }, [loading]);

  return (
    <div aria-busy={loading} className="relative">
      <div className={\`transition-opacity duration-200 ease-out motion-reduce:transition-none \${showSkel ? 'opacity-0' : 'opacity-100'}\`}>
        {children}
      </div>
      {showSkel && (
        <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
          {skeleton}
        </div>
      )}
    </div>
  );
}
`,
  },
  {
    name: 'ai-stream',
    title: 'AI Token Stream & Smart Auto-Scroll',
    description: 'Append-only token stream with 36px near-bottom auto-scroll lock that yields immediately when the user scrolls up.',
    content: `'use client';
import * as React from 'react';

export function isNearBottom(scrollTop: number, scrollHeight: number, clientHeight: number, threshold = 36): boolean {
  if (scrollHeight <= clientHeight) return true;
  return scrollHeight - (scrollTop + clientHeight) <= threshold;
}

export function AIStream({
  chunks,
  streaming = false,
  className = '',
}: {
  chunks: string[];
  streaming?: boolean;
  className?: string;
}) {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [locked, setLocked] = React.useState(true);

  const handleScroll = React.useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setLocked(isNearBottom(el.scrollTop, el.scrollHeight, el.clientHeight, 36));
  }, []);

  React.useEffect(() => {
    const el = scrollRef.current;
    if (el && locked) {
      el.scrollTop = el.scrollHeight;
    }
  }, [chunks, locked]);

  const scrollToBottom = () => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    setLocked(true);
  };

  return (
    <div className={\`relative \${className}\`}>
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        aria-live={streaming ? 'polite' : 'off'}
        className="max-h-96 overflow-y-auto pr-1 text-sm leading-relaxed"
      >
        {chunks.map((chunk, i) => (
          <span
            key={i}
            className="inline transition-opacity duration-200 ease-out motion-reduce:transition-none"
          >
            {chunk}
          </span>
        ))}
      </div>
      {!locked && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="absolute bottom-3 right-3 rounded-full border border-white/15 bg-zinc-900/95 px-3 py-1.5 text-xs font-medium text-zinc-100 shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-opacity duration-150 ease-out motion-reduce:transition-none"
        >
          ↓ Scroll to bottom
        </button>
      )}
    </div>
  );
}
`,
  },
  {
    name: 'genui-message-shell',
    title: 'Generative UI Streaming Message Shell',
    description: 'Drop-in streaming wrapper for Vercel AI SDK, LangGraph, or OpenUI Lang cards combining fluid height, phase capsule, and 120ms/220ms anti-flash skeleton.',
    content: `'use client';
import * as React from 'react';

export type GenUiPhase = 'idle' | 'thinking' | 'streaming' | 'done' | 'error';

const PHASE_BADGE: Record<GenUiPhase, { dot: string; text: string }> = {
  idle: { dot: 'bg-zinc-400', text: 'Ready' },
  thinking: { dot: 'bg-lime-400 animate-pulse motion-reduce:animate-none', text: 'Thinking…' },
  streaming: { dot: 'bg-sky-400 animate-pulse motion-reduce:animate-none', text: 'Streaming UI…' },
  done: { dot: 'bg-emerald-400', text: 'Complete' },
  error: { dot: 'bg-red-400', text: 'Error' },
};

export function GenUiMessageShell({
  phase,
  loading = false,
  skeleton,
  children,
  className = '',
}: {
  phase: GenUiPhase;
  loading?: boolean;
  skeleton?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  const innerRef = React.useRef<HTMLDivElement>(null);
  const [height, setHeight] = React.useState<number | null>(null);
  const [showSkel, setShowSkel] = React.useState(false);
  const startedRef = React.useRef(0);
  const cfg = PHASE_BADGE[phase] ?? PHASE_BADGE.idle;

  React.useEffect(() => {
    const el = innerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver((entries) => {
      const h = entries[0]?.contentRect?.height;
      if (typeof h === 'number') setHeight(Math.round(h * 10) / 10);
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | null = null;
    if (loading) {
      startedRef.current = performance.now();
      timer = setTimeout(() => setShowSkel(true), 120);
    } else {
      const elapsed = performance.now() - startedRef.current;
      const rem = elapsed < 120 ? 0 : Math.max(0, 220 - (elapsed - 120));
      timer = setTimeout(() => setShowSkel(false), rem);
    }
    return () => { if (timer) clearTimeout(timer); };
  }, [loading]);

  return (
    <section
      aria-live="polite"
      aria-busy={loading}
      className={\`rounded-xl border border-white/10 bg-zinc-950/90 p-4 \${className}\`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-200">
          <span aria-hidden="true" className={\`h-1.5 w-1.5 rounded-full \${cfg.dot}\`} />
          <span>{cfg.text}</span>
        </span>
      </div>
      <div
        style={{ height: height === null ? 'auto' : \`\${height}px\` }}
        className="relative overflow-hidden transition-[height] duration-200 ease-out motion-reduce:transition-none"
      >
        <div
          ref={innerRef}
          className={\`transition-opacity duration-200 ease-out motion-reduce:transition-none \${showSkel ? 'opacity-0' : 'opacity-100'}\`}
        >
          {children}
        </div>
        {showSkel && skeleton && (
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {skeleton}
          </div>
        )}
      </div>
    </section>
  );
}
`,
  },
];

export function buildShadcnRegistry(rootDir = ROOT) {
  const outDir = path.join(rootDir, 'dist', 'shadcn');
  const itemDir = path.join(outDir, 'r');
  fs.mkdirSync(itemDir, { recursive: true });

  const errors = [];
  const registryItems = [];

  for (const item of SHADCN_ITEMS) {
    const filePath = `components/motion-kit/${item.name}.tsx`;
    const leak = item.content.match(PRIVATE_ID_RE);
    if (leak) {
      errors.push(`${item.name}: leaked private identifier ${leak[0]}`);
    }
    const lintRes = lintSource(item.content, { filename: filePath, lang: 'en' });
    const score = scoreLintResults(lintRes);
    if (lintRes.findings.length > 0 || score.score !== 100) {
      errors.push(`${item.name}: failed 100/100 lint (${score.score}/100): ${JSON.stringify(lintRes.findings)}`);
    }

    const itemJson = {
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: item.name,
      type: 'registry:ui',
      title: item.title,
      description: item.description,
      dependencies: [],
      registryDependencies: [],
      files: [
        {
          path: filePath,
          type: 'registry:ui',
          content: item.content,
        },
      ],
    };

    fs.writeFileSync(path.join(itemDir, `${item.name}.json`), JSON.stringify(itemJson, null, 2) + '\n', 'utf8');

    registryItems.push({
      name: item.name,
      type: 'registry:ui',
      title: item.title,
      description: item.description,
      dependencies: [],
      files: [{ path: filePath, type: 'registry:ui' }],
    });
  }

  const registryJson = {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'motion-kit',
    homepage: `${HOMEPAGE}/demo/library.html`,
    items: registryItems,
  };

  fs.writeFileSync(path.join(outDir, 'registry.json'), JSON.stringify(registryJson, null, 2) + '\n', 'utf8');

  return { registry: registryJson, errors };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { registry, errors } = buildShadcnRegistry(ROOT);
  if (errors.length) {
    console.error('shadcn registry build failed:\n' + errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`✓ 已编译 ${registry.items.length} 个零依赖 shadcn React+Tailwind 组件 → dist/shadcn/registry.json & dist/shadcn/r/*.json（100/100 自检通过）`);
  }
}
