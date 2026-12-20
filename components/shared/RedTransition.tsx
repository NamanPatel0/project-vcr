"use client";

import dynamic from "next/dynamic";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  EASE_IN_OUT,
  EASE_OUT,
  Signal,
  tweenNumber,
  type TweenControls,
} from "@/lib/animation";
import {
  ABOUT_MOBILE_QUERY,
  getMediaQuery,
  prefersReducedMotion,
} from "@/lib/breakpoints";
import type { Snapshot } from "./RedSpillOverlay";

// Framer Motion powers the spill overlay only. It is fetched on demand when a
// transition is actually about to run (and prefetched on sticker hover/press).
const RedSpillOverlay = dynamic(() => import("./RedSpillOverlay"), {
  ssr: false,
});

let overlayPreload: Promise<unknown> | null = null;

/** Warm the overlay chunk before the first hold so the circle appears instantly. */
export function prefetchRedTransition() {
  if (typeof window === "undefined") return;
  if (!overlayPreload) {
    overlayPreload = import("./RedSpillOverlay").catch((error: unknown) => {
      // Let a later hover/hold retry after a transient chunk-load failure.
      overlayPreload = null;
      throw error;
    });
    void overlayPreload.catch(() => undefined);
  }
}

type TransitionPhase = "idle" | "holding" | "reversing" | "committed" | "exiting";

interface TransitionContextValue {
  startRedHold: (sourceEl: HTMLElement | null, href: string) => void;
  startRedExit: (sourceEl: HTMLElement | null, href: string) => void;
  isExiting: boolean;
}

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function useRedTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) {
    throw new Error("useRedTransition must be used inside RedTransitionProvider");
  }
  return ctx;
}

const HOLD_DURATION = 0.68;
const EXIT_NAVIGATION_FALLBACK_MS = 420;
const ENTRY_NAVIGATION_FALLBACK_MS = 2600;

interface SignalSet {
  progress: Signal<number>;
  nudgeX: Signal<number>;
  nudgeY: Signal<number>;
}

let safeAreaCache: { key: string; value: number } | null = null;

function readSafeAreaInsetTop() {
  const key = `${window.innerWidth}x${window.innerHeight}`;
  if (safeAreaCache?.key === key) return safeAreaCache.value;

  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);";
  document.body.appendChild(probe);
  const value = parseFloat(window.getComputedStyle(probe).paddingTop) || 0;
  probe.remove();
  safeAreaCache = { key, value };
  return value;
}

function measureSnapshot(
  sourceEl: HTMLElement,
  options: { minWidth?: number; minHeight?: number } = {}
): Snapshot {
  let scale = 1;
  let rotation = 0;

  // Rotation and hover scale live on the card root; the inner card body
  // only carries the idle floating translation.
  const cardRoot = sourceEl.closest("[data-card]");
  const transformParent =
    cardRoot instanceof HTMLElement ? cardRoot : sourceEl.parentElement;
  if (transformParent) {
    const transform = window.getComputedStyle(transformParent).transform;
    if (transform && transform !== "none") {
      const matrix = new DOMMatrix(transform);
      scale = Math.hypot(matrix.a, matrix.b) || 1;
      rotation = Math.atan2(matrix.b, matrix.a) * (180 / Math.PI);
    }
  }

  const box = sourceEl.getBoundingClientRect();
  const width = Math.max(sourceEl.offsetWidth, options.minWidth ?? 0);
  const height = Math.max(sourceEl.offsetHeight, options.minHeight ?? 0);
  const centerX = box.left + box.width / 2;
  const centerY = box.top + box.height / 2;

  const maxRadius = Math.hypot(
    Math.max(centerX, window.innerWidth - centerX),
    Math.max(centerY, window.innerHeight - centerY)
  );
  const diameter = maxRadius * 2;
  const initialCircleScale = Math.max(
    0.01,
    (Math.min(width, height) * scale) / diameter
  );

  const targetLeft = Math.min(72, Math.max(28, window.innerWidth * 0.07));
  // Keep the overlay copy of the eyebrow aligned with the real /about page.
  // The compact layout uses a fixed top offset (plus safe-area) instead of
  // the desktop 8vh padding; using the desktop formula on mobile made the
  // content jump when the overlay handed off to the page.
  const isAboutMobile = getMediaQuery(ABOUT_MOBILE_QUERY)?.matches ?? false;
  const targetTop = isAboutMobile
    ? Math.max(20, readSafeAreaInsetTop()) + 64
    : Math.min(84, Math.max(48, window.innerHeight * 0.08));

  const sourceStyle = window.getComputedStyle(sourceEl);
  const heading = sourceEl.querySelector("h2");
  const paragraph = sourceEl.querySelector("p");
  const headingStyle = heading ? window.getComputedStyle(heading) : sourceStyle;
  const paragraphStyle = paragraph
    ? window.getComputedStyle(paragraph)
    : sourceStyle;

  const paddingTop = parseFloat(sourceStyle.paddingTop) || 0;
  const paddingLeft = parseFloat(sourceStyle.paddingLeft) || 0;
  const paddingRight = parseFloat(sourceStyle.paddingRight) || 0;
  const borderRadius = sourceStyle.borderRadius || "36px 36px 0 0";
  const headingFontSize = parseFloat(headingStyle.fontSize) || 38.4;
  const paragraphFontSize = parseFloat(paragraphStyle.fontSize) || 20;
  const paragraphMarginTop = parseFloat(paragraphStyle.marginTop) || 6;

  return {
    top: centerY - height / 2,
    left: centerX - width / 2,
    width,
    height,
    rotation,
    scale,
    centerX,
    centerY,
    diameter,
    initialCircleScale,
    targetLeft,
    targetTop,
    borderRadius,
    paddingTop,
    paddingLeft,
    paddingRight,
    headingFontSize,
    paragraphFontSize,
    paragraphMarginTop,
  };
}

export function RedTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [exitBodyHidden, setExitBodyHidden] = useState(false);

  const [signals] = useState<SignalSet>(() => ({
    progress: new Signal(0),
    nudgeX: new Signal(0),
    nudgeY: new Signal(0),
  }));
  const { progress, nudgeX, nudgeY } = signals;

  const phaseRef = useRef<TransitionPhase>("idle");
  const snapshotRef = useRef<Snapshot | null>(null);
  const targetHrefRef = useRef<string | null>(null);
  const progressTweenRef = useRef<TweenControls | null>(null);
  const nudgeXTweenRef = useRef<TweenControls | null>(null);
  const nudgeYTweenRef = useRef<TweenControls | null>(null);
  const entrySnapshotRef = useRef<{
    snapshot: Snapshot;
    viewportWidth: number;
    viewportHeight: number;
  } | null>(null);
  const exitStartedRef = useRef(false);
  const exitFallbackTimerRef = useRef<number | null>(null);
  const commitFallbackTimerRef = useRef<number | null>(null);
  const frozenSourceRef = useRef<{
    root: HTMLElement;
    card: HTMLElement | null;
  } | null>(null);
  const detachHoldListenersRef = useRef<(() => void) | null>(null);
  const attachScheduledRef = useRef(false);

  const updatePhase = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const stopTweens = useCallback(() => {
    progressTweenRef.current?.stop();
    progressTweenRef.current = null;
    nudgeXTweenRef.current?.stop();
    nudgeXTweenRef.current = null;
    nudgeYTweenRef.current?.stop();
    nudgeYTweenRef.current = null;
  }, []);

  const detachHoldListeners = useCallback(() => {
    detachHoldListenersRef.current?.();
    detachHoldListenersRef.current = null;
  }, []);

  const clearExitFallbackTimer = useCallback(() => {
    if (exitFallbackTimerRef.current !== null) {
      window.clearTimeout(exitFallbackTimerRef.current);
      exitFallbackTimerRef.current = null;
    }
  }, []);

  const clearCommitFallbackTimer = useCallback(() => {
    if (commitFallbackTimerRef.current !== null) {
      window.clearTimeout(commitFallbackTimerRef.current);
      commitFallbackTimerRef.current = null;
    }
  }, []);

  const resetOverlay = useCallback(
    (options: { clearEntrySnapshot?: boolean } = {}) => {
      stopTweens();
      clearExitFallbackTimer();
      clearCommitFallbackTimer();
      exitStartedRef.current = false;
      progressTweenRef.current = null;
      nudgeXTweenRef.current = null;
      nudgeYTweenRef.current = null;
      updatePhase("idle");
      snapshotRef.current = null;
      setSnapshot(null);
      targetHrefRef.current = null;
      progress.set(0);
      nudgeX.set(0);
      nudgeY.set(0);
      if (options.clearEntrySnapshot) {
        entrySnapshotRef.current = null;
      }
    },
    [
      clearCommitFallbackTimer,
      clearExitFallbackTimer,
      nudgeX,
      nudgeY,
      progress,
      stopTweens,
      updatePhase,
    ]
  );

  const armCommitFallback = useCallback(() => {
    clearCommitFallbackTimer();
    commitFallbackTimerRef.current = window.setTimeout(() => {
      commitFallbackTimerRef.current = null;
      if (phaseRef.current === "committed") {
        // Navigation never landed (or was interrupted): don't leave a red
        // full-screen overlay pinned over the page forever.
        resetOverlay();
      }
    }, ENTRY_NAVIGATION_FALLBACK_MS);
  }, [clearCommitFallbackTimer, resetOverlay]);

  const freezeSourceCard = useCallback((sourceEl: HTMLElement) => {
    if (frozenSourceRef.current) return;

    const root = sourceEl.closest("[data-card]");
    if (!(root instanceof HTMLElement)) return;
    const card =
      sourceEl.parentElement instanceof HTMLElement
        ? sourceEl.parentElement
        : null;

    // Pause the idle float/entrance animations at their current frame and
    // lock the hover transform so the source card stays exactly where the
    // snapshot was measured. Otherwise the card keeps drifting/transitioning
    // underneath the overlay and pops when a cancelled transition unmounts.
    root.style.animationPlayState = "paused";
    if (card) card.style.animationPlayState = "paused";

    const rootStyle = window.getComputedStyle(root);
    const currentTransform = rootStyle.transform;
    root.style.transition = "none";
    root.style.transform =
      currentTransform && currentTransform !== "none"
        ? currentTransform
        : "none";

    if (card) {
      const cardStyle = window.getComputedStyle(card);
      card.style.translate =
        cardStyle.translate && cardStyle.translate !== "none"
          ? cardStyle.translate
          : "0px";
    }

    frozenSourceRef.current = { root, card };
  }, []);

  const restoreFrozenSourceCard = useCallback(() => {
    const frozen = frozenSourceRef.current;
    if (!frozen) return;
    frozenSourceRef.current = null;

    const { root, card } = frozen;
    if (!root.isConnected) return;

    root.style.animationPlayState = "";
    root.style.transition = "";
    if (card) {
      card.style.animationPlayState = "";
      card.style.translate = "";
    }
    // Flush the restored transition before releasing the locked transform so
    // the card eases back from its frozen position instead of snapping.
    void root.offsetWidth;
    root.style.transform = "";
  }, []);

  const cancelRedHold = useCallback(() => {
    if (phaseRef.current !== "holding") return;

    detachHoldListeners();
    const current = progress.get();
    const reverseDuration = Math.max(0.24, current * HOLD_DURATION * 0.68);

    stopTweens();
    updatePhase("reversing");

    nudgeXTweenRef.current = tweenNumber(nudgeX, 0, {
      duration: reverseDuration,
      ease: EASE_OUT,
    });
    nudgeYTweenRef.current = tweenNumber(nudgeY, 0, {
      duration: reverseDuration,
      ease: EASE_OUT,
    });

    progressTweenRef.current = tweenNumber(progress, 0, {
      duration: reverseDuration,
      ease: EASE_OUT,
      onComplete: () => {
        if (phaseRef.current !== "reversing") return;
        // No navigation happened, so any entry snapshot captured for this
        // cancelled hold must not leak into a later /about exit.
        resetOverlay({ clearEntrySnapshot: true });
      },
    });
  }, [
    detachHoldListeners,
    nudgeX,
    nudgeY,
    progress,
    resetOverlay,
    stopTweens,
    updatePhase,
  ]);

  const attachHoldListeners = useCallback(() => {
    if (detachHoldListenersRef.current || attachScheduledRef.current) return;
    attachScheduledRef.current = true;

    // Attach after the current pointer event has finished dispatching. A tap
    // starts the transition from its own `pointerup`; attaching synchronously
    // would let that same event immediately cancel the hold again. The guard
    // also covers a hold that was cancelled/committed before this runs.
    queueMicrotask(() => {
      attachScheduledRef.current = false;
      if (phaseRef.current !== "holding" || detachHoldListenersRef.current) {
        return;
      }

      const onRelease = () => cancelRedHold();
      const onMove = (event: PointerEvent) => {
        const snap = snapshotRef.current;
        if (!snap) return;
        const nx = Math.max(
          -22,
          Math.min(22, (event.clientX - snap.centerX) * 0.08)
        );
        const ny = Math.max(
          -22,
          Math.min(22, (event.clientY - snap.centerY) * 0.08)
        );
        nudgeX.set(nx);
        nudgeY.set(ny);
      };

      window.addEventListener("pointerup", onRelease);
      window.addEventListener("pointercancel", onRelease);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("blur", onRelease);

      detachHoldListenersRef.current = () => {
        window.removeEventListener("pointerup", onRelease);
        window.removeEventListener("pointercancel", onRelease);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("blur", onRelease);
      };
    });
  }, [cancelRedHold, nudgeX, nudgeY]);

  useEffect(() => {
    if (phase === "idle") {
      restoreFrozenSourceCard();
    }
  }, [phase, restoreFrozenSourceCard]);

  const startRedHold = useCallback(
    (sourceEl: HTMLElement | null, href: string) => {
      if (phaseRef.current === "committed") return;

      router.prefetch(href);

      if (!sourceEl) {
        router.push(href);
        return;
      }

      if (phaseRef.current === "reversing" && snapshotRef.current) {
        const remaining = 1 - progress.get();

        targetHrefRef.current = href;
        stopTweens();
        updatePhase("holding");
        attachHoldListeners();

        progressTweenRef.current = tweenNumber(progress, 1, {
          duration: Math.max(0.22, remaining * HOLD_DURATION),
          ease: EASE_IN_OUT,
          onComplete: () => {
            if (phaseRef.current === "holding" && targetHrefRef.current) {
              progressTweenRef.current = null;
              detachHoldListeners();
              updatePhase("committed");
              armCommitFallback();
              router.push(targetHrefRef.current);
            }
          },
        });
        return;
      }

      if (phaseRef.current !== "idle") return;

      if (prefersReducedMotion()) {
        router.push(href);
        return;
      }

      prefetchRedTransition();
      freezeSourceCard(sourceEl);
      const nextSnapshot = measureSnapshot(sourceEl);
      progress.set(0);
      nudgeX.set(0);
      nudgeY.set(0);
      targetHrefRef.current = href;
      snapshotRef.current = nextSnapshot;
      entrySnapshotRef.current = {
        snapshot: nextSnapshot,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      };
      setSnapshot(nextSnapshot);
      updatePhase("holding");
      attachHoldListeners();

      stopTweens();
      progressTweenRef.current = tweenNumber(progress, 1, {
        duration: HOLD_DURATION,
        ease: EASE_IN_OUT,
        onComplete: () => {
          if (phaseRef.current === "holding" && targetHrefRef.current) {
            progressTweenRef.current = null;
            detachHoldListeners();
            updatePhase("committed");
            armCommitFallback();
            router.push(targetHrefRef.current);
          }
        },
      });
    },
    [
      armCommitFallback,
      attachHoldListeners,
      detachHoldListeners,
      freezeSourceCard,
      nudgeX,
      nudgeY,
      progress,
      router,
      stopTweens,
      updatePhase,
    ]
  );

  const beginExit = useCallback(() => {
    if (phaseRef.current !== "exiting" || exitStartedRef.current) return;

    clearExitFallbackTimer();
    exitStartedRef.current = true;
    const current = progress.get();

    stopTweens();
    progressTweenRef.current = tweenNumber(progress, 0, {
      duration: Math.max(0.24, current * HOLD_DURATION),
      ease: EASE_IN_OUT,
      onComplete: () => {
        if (phaseRef.current !== "exiting") return;
        resetOverlay({ clearEntrySnapshot: true });
      },
    });
  }, [clearExitFallbackTimer, progress, resetOverlay, stopTweens]);

  const startRedExit = useCallback(
    (sourceEl: HTMLElement | null, href: string) => {
      if (phaseRef.current === "exiting") return;

      router.prefetch(href);

      // A click must always navigate, even if it lands while the entry
      // transition is still running (or when the user prefers reduced motion
      // and we skip the overlay entirely). `committed` is the landed state of
      // an entry transition and can safely hand off into an exit.
      if (
        prefersReducedMotion() ||
        (phaseRef.current !== "idle" && phaseRef.current !== "committed")
      ) {
        router.push(href);
        return;
      }

      prefetchRedTransition();

      const entry = entrySnapshotRef.current;
      const canReuseEntry =
        entry !== null &&
        Math.abs(entry.viewportWidth - window.innerWidth) < 2 &&
        Math.abs(entry.viewportHeight - window.innerHeight) < 2;

      // Prefer the snapshot captured on the way in so the red circle lands
      // back on the sticker it originally grew from.
      const nextSnapshot = canReuseEntry
        ? entry.snapshot
        : sourceEl
          ? measureSnapshot(sourceEl, { minWidth: 340, minHeight: 112 })
          : null;

      if (!nextSnapshot) {
        router.push(href);
        return;
      }

      stopTweens();
      clearExitFallbackTimer();
      clearCommitFallbackTimer();

      progress.set(1);
      nudgeX.set(0);
      nudgeY.set(0);
      targetHrefRef.current = href;
      snapshotRef.current = nextSnapshot;
      exitStartedRef.current = false;
      setExitBodyHidden(false);
      setSnapshot(nextSnapshot);
      updatePhase("exiting");
      router.push(href);

      // Never leave the overlay pinned if a navigation is unexpectedly slow
      // or interrupted: after a short grace period play the reverse anyway.
      exitFallbackTimerRef.current = window.setTimeout(() => {
        exitFallbackTimerRef.current = null;
        beginExit();
      }, EXIT_NAVIGATION_FALLBACK_MS);
    },
    [
      beginExit,
      clearCommitFallbackTimer,
      clearExitFallbackTimer,
      nudgeX,
      nudgeY,
      progress,
      router,
      stopTweens,
      updatePhase,
    ]
  );

  useEffect(() => {
    return () => {
      stopTweens();
      detachHoldListeners();
      clearExitFallbackTimer();
      clearCommitFallbackTimer();
      frozenSourceRef.current = null;
    };
  }, [
    clearCommitFallbackTimer,
    clearExitFallbackTimer,
    detachHoldListeners,
    stopTweens,
  ]);

  useEffect(() => {
    if (
      phase === "committed" &&
      targetHrefRef.current &&
      pathname === targetHrefRef.current
    ) {
      resetOverlay();
    }
  }, [pathname, phase, resetOverlay]);

  useEffect(() => {
    if (
      phase !== "exiting" ||
      !targetHrefRef.current ||
      pathname !== targetHrefRef.current
    ) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      if (phaseRef.current !== "exiting") return;

      setExitBodyHidden(true);

      // Re-measure the sticker once the home route has mounted. The Card
      // freezes itself at its resting geometry while `isExiting` is true, so
      // this snapshot is the exact point the reverse text interpolation must
      // land on. The entry snapshot may have been captured while hovered /
      // floating and would otherwise pop when the overlay unmounts.
      if (!exitStartedRef.current) {
        const header = document.querySelector<HTMLElement>(
          "[data-sticker-header]"
        );
        if (header) {
          const landingSnapshot = measureSnapshot(header);
          snapshotRef.current = landingSnapshot;
          setSnapshot(landingSnapshot);
        }
      }

      beginExit();
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname, phase, beginExit]);

  const isExiting = phase === "exiting";
  const contextValue = useMemo(
    () => ({ startRedHold, startRedExit, isExiting }),
    [startRedHold, startRedExit, isExiting]
  );

  return (
    <TransitionContext.Provider value={contextValue}>
      {children}
      {phase !== "idle" && snapshot && (
        <RedSpillOverlay
          snapshot={snapshot}
          progress={progress}
          pointerNudgeX={nudgeX}
          pointerNudgeY={nudgeY}
          mode={isExiting ? "exit" : "enter"}
          hideExitBody={exitBodyHidden}
        />
      )}
    </TransitionContext.Provider>
  );
}
