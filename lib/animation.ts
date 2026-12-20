/**
 * Tiny dependency-free animation primitives used by RedTransition so the
 * layout route does not have to ship Framer Motion for a handful of tweens.
 */

export type Bezier = readonly [number, number, number, number];

export interface TweenControls {
  stop: () => void;
}

export class Signal<T> {
  private value: T;
  private readonly listeners = new Set<(value: T) => void>();

  constructor(initial: T) {
    this.value = initial;
  }

  get = (): T => this.value;

  set = (next: T): void => {
    if (Object.is(next, this.value)) return;
    this.value = next;
    for (const listener of this.listeners) listener(next);
  };

  subscribe = (listener: (value: T) => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
}

function bezierComponent(a1: number, a2: number, t: number) {
  return ((1 - 3 * a2 + 3 * a1) * t + (3 * a2 - 6 * a1)) * t * t + 3 * a1 * t;
}

function bezierSlope(a1: number, a2: number, t: number) {
  return 3 * (1 - 3 * a2 + 3 * a1) * t * t + 2 * (3 * a2 - 6 * a1) * t + 3 * a1;
}

/** CSS-style cubic-bezier easing. */
function easeCubicBezier(progress: number, [x1, y1, x2, y2]: Bezier): number {
  if (progress <= 0) return 0;
  if (progress >= 1) return 1;

  // Solve x(t) = progress for t, then evaluate y(t).
  let t = progress;
  for (let i = 0; i < 6; i++) {
    const x = bezierComponent(x1, x2, t) - progress;
    if (Math.abs(x) < 1e-5) break;
    const slope = bezierSlope(x1, x2, t);
    if (Math.abs(slope) < 1e-6) break;
    t -= x / slope;
    if (t < 0 || t > 1) break;
  }
  if (t < 0 || t > 1) {
    let low = 0;
    let high = 1;
    t = progress;
    for (let i = 0; i < 12; i++) {
      const x = bezierComponent(x1, x2, t);
      if (Math.abs(x - progress) < 1e-5) break;
      if (x < progress) low = t;
      else high = t;
      t = (low + high) / 2;
    }
  }
  return bezierComponent(y1, y2, t);
}

export function tweenNumber(
  signal: Signal<number>,
  to: number,
  options: {
    duration: number;
    ease: Bezier;
    onComplete?: () => void;
  }
): TweenControls {
  const { duration, ease, onComplete } = options;
  const from = signal.get();
  const durationMs = Math.max(0, duration * 1000);

  if (durationMs === 0) {
    signal.set(to);
    onComplete?.();
    return { stop: () => {} };
  }

  let frame = 0;
  let startTime: number | null = null;
  let active = true;

  const step = (now: number) => {
    if (!active) return;
    if (startTime === null) startTime = now;
    const progress = Math.min(1, (now - startTime) / durationMs);
    signal.set(from + (to - from) * easeCubicBezier(progress, ease));

    if (progress >= 1) {
      active = false;
      frame = 0;
      onComplete?.();
      return;
    }
    frame = requestAnimationFrame(step);
  };

  frame = requestAnimationFrame(step);

  return {
    stop: () => {
      if (!active) return;
      active = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    },
  };
}

export const EASE_OUT: Bezier = [0.22, 1, 0.36, 1];
export const EASE_IN_OUT: Bezier = [0.32, 0.72, 0, 1];
