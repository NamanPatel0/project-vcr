"use client";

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
  animate,
  motion,
  useMotionValue,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "framer-motion";

interface Snapshot {
  top: number;
  left: number;
  width: number;
  height: number;
  rotation: number;
  scale: number;
  centerX: number;
  centerY: number;
  diameter: number;
  initialCircleScale: number;
  targetLeft: number;
  targetTop: number;
  borderRadius: string;
  paddingTop: number;
  paddingLeft: number;
  paddingRight: number;
  headingFontSize: number;
  paragraphFontSize: number;
  paragraphMarginTop: number;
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
const EXIT_MIN_SCALE = 0.0001;
const MOBILE_ABOUT_QUERY = "(max-width: 640px)";

function readSafeAreaInsetTop() {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px);";
  document.body.appendChild(probe);
  const value = parseFloat(window.getComputedStyle(probe).paddingTop) || 0;
  probe.remove();
  return value;
}

function readRootFontSize() {
  return (
    parseFloat(window.getComputedStyle(document.documentElement).fontSize) ||
    16
  );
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
  const targetTop = window.matchMedia(MOBILE_ABOUT_QUERY).matches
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

function RedSpillOverlay({
  snapshot,
  progress,
  pointerNudgeX,
  pointerNudgeY,
  mode,
  hideExitBody,
}: {
  snapshot: Snapshot;
  progress: MotionValue<number>;
  pointerNudgeX: MotionValue<number>;
  pointerNudgeY: MotionValue<number>;
  mode: "enter" | "exit";
  hideExitBody: boolean;
}) {
  const isExit = mode === "exit";
  // Clamp the shared progress so a cancelled or re-grabbed tween can never
  // extrapolate past its endpoints and make layers shrink/shift harshly.
  const p = useTransform(progress, (value) =>
    Math.max(0, Math.min(1, Number(value)))
  );

  const outerScale = useTransform(
    p,
    [0, 0.82, 0.95, 1],
    [
      isExit ? EXIT_MIN_SCALE : snapshot.initialCircleScale,
      1.04,
      1.11,
      1.08,
    ]
  );
  const outerRotate = useTransform(p, [0, 1], [0, 64]);
  const outerRadius = useTransform(
    p,
    [0, 0.45, 0.8, 1],
    [
      "44% 56% 52% 48% / 48% 42% 58% 52%",
      "58% 42% 41% 59% / 40% 60% 44% 56%",
      "47% 53% 56% 44% / 54% 46% 48% 52%",
      "50% 50% 50% 50% / 50% 50% 50% 50%",
    ]
  );

  const innerScale = useTransform(
    p,
    [0, 0.88, 1],
    [
      isExit ? EXIT_MIN_SCALE : snapshot.initialCircleScale,
      1.01,
      1.05,
    ]
  );
  const innerRotate = useTransform(p, [0, 1], [0, -38]);
  const innerRadius = useTransform(
    p,
    [0, 0.5, 1],
    [
      "52% 48% 49% 51% / 49% 52% 48% 51%",
      "42% 58% 55% 45% / 57% 43% 52% 48%",
      "50% 50% 50% 50% / 50% 50% 50% 50%",
    ]
  );

  const drop1X = useTransform(p, [0, 0.45, 0.9, 1], [0, 68, 20, 0]);
  const drop1Y = useTransform(p, [0, 0.45, 0.9, 1], [0, -46, -12, 0]);
  const drop1Scale = useTransform(
    p,
    [0, 0.15, 0.55, 0.95, 1],
    isExit ? [0, 1.15, 0.9, 0.4, 0] : [0.2, 1.15, 0.9, 0.4, 0]
  );

  const drop2X = useTransform(p, [0, 0.5, 0.92, 1], [0, -64, -18, 0]);
  const drop2Y = useTransform(p, [0, 0.5, 0.92, 1], [0, 52, 14, 0]);
  const drop2Scale = useTransform(
    p,
    [0, 0.2, 0.6, 0.95, 1],
    isExit ? [0, 1.05, 0.85, 0.35, 0] : [0.15, 1.05, 0.85, 0.35, 0]
  );

  const ringScale = useTransform(p, [0, 0.75, 1], [0.95, 1.32, 1.45]);
  const ringOpacity = useTransform(
    p,
    [0, 0.15, 0.75, 1],
    [0, 0.55, 0.2, 0]
  );

  const pullWeight = useTransform(p, [0, 0.7, 1], [1, 0.6, 0]);
  const waveX = useTransform([pointerNudgeX, pullWeight], ([px, pw]) =>
    Number(px) * Number(pw)
  );
  const waveY = useTransform([pointerNudgeY, pullWeight], ([py, pw]) =>
    Number(py) * Number(pw)
  );

  const aboutRootFontSize = readRootFontSize();
  const aboutHeadingFontSize = aboutRootFontSize * 2.4;
  const aboutParagraphFontSize = aboutRootFontSize * 1.25;

  const textX = useTransform(
    p,
    [0, 1],
    [snapshot.left, snapshot.targetLeft - 28]
  );
  const textY = useTransform(
    p,
    [0, 1],
    [snapshot.top, snapshot.targetTop - 22]
  );
  const textRotate = useTransform(p, [0, 0.45, 1], [snapshot.rotation, -3.5, 0]);
  const textScale = useTransform(
    p,
    [0, 0.5, 1],
    [snapshot.scale, snapshot.scale * 1.04, 1]
  );
  const textPaddingTop = useTransform(
    p,
    [0, 1],
    [`${snapshot.paddingTop}px`, "22px"]
  );
  const textPaddingLeft = useTransform(
    p,
    [0, 1],
    [`${snapshot.paddingLeft}px`, "28px"]
  );
  const textPaddingRight = useTransform(
    p,
    [0, 1],
    [`${snapshot.paddingRight}px`, "28px"]
  );
  const textHeadingFontSize = useTransform(
    p,
    [0, 1],
    [`${snapshot.headingFontSize}px`, `${aboutHeadingFontSize}px`]
  );
  const textParagraphFontSize = useTransform(
    p,
    [0, 1],
    [`${snapshot.paragraphFontSize}px`, `${aboutParagraphFontSize}px`]
  );
  const textParagraphMarginTop = useTransform(
    p,
    [0, 1],
    [`${snapshot.paragraphMarginTop}px`, "6px"]
  );

  // Settle completely to y = 0 early so the handoff to /about has zero vertical shift
  const titleOpacity = useTransform(p, [0.52, 0.78], [0, 1]);
  const titleY = useTransform(p, [0.52, 0.78], [8, 0]);

  const bioOpacity = useTransform(p, [0.58, 0.86], [0, 1]);
  const bioY = useTransform(p, [0.58, 0.86], [8, 0]);

  const bodyTop = snapshot.targetTop + 104;
  const showBody = !(isExit && hideExitBody);

  return (
    <>
      {/* Background/circle layer. On enter it sits above everything with the
          text layer. On exit it stays below the home cards/phone (but above
          /about) so the shrinking red circle never covers foreground UI. */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: isExit ? 15 : 9998,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        {mode === "enter" && (
        <div
          style={{
            position: "fixed",
            top: snapshot.top,
            left: snapshot.left,
            width: snapshot.width,
            height: snapshot.height,
            backgroundColor: "#ef4f43",
            borderRadius: snapshot.borderRadius,
            transform: `rotate(${snapshot.rotation}deg) scale(${snapshot.scale})`,
            transformOrigin: "center center",
            zIndex: 1,
          }}
        />
      )}

      <motion.div
        style={{
          position: "fixed",
          top: snapshot.centerY - 54,
          left: snapshot.centerX - 54,
          width: 108,
          height: 108,
          borderRadius: "50%",
          border: "2px solid rgba(255, 255, 255, 0.65)",
          scale: ringScale,
          opacity: ringOpacity,
          zIndex: 2,
          willChange: "transform, opacity",
        }}
      />

      <motion.div
        style={{
          position: "fixed",
          top: snapshot.centerY - 18,
          left: snapshot.centerX - 18,
          width: 36,
          height: 36,
          borderRadius: "48% 52% 56% 44% / 52% 45% 55% 48%",
          backgroundColor: "#ef4f43",
          x: drop1X,
          y: drop1Y,
          scale: drop1Scale,
          zIndex: 3,
          willChange: "transform",
        }}
      />
      <motion.div
        style={{
          position: "fixed",
          top: snapshot.centerY - 14,
          left: snapshot.centerX - 14,
          width: 28,
          height: 28,
          borderRadius: "55% 45% 44% 56% / 46% 54% 46% 54%",
          backgroundColor: "#ff6b5e",
          x: drop2X,
          y: drop2Y,
          scale: drop2Scale,
          zIndex: 3,
          willChange: "transform",
        }}
      />

      <motion.div
        style={{
          position: "fixed",
          top: snapshot.centerY - snapshot.diameter / 2,
          left: snapshot.centerX - snapshot.diameter / 2,
          width: snapshot.diameter,
          height: snapshot.diameter,
          borderRadius: outerRadius,
          backgroundColor: "rgba(239, 79, 67, 0.36)",
          transformOrigin: "center center",
          x: waveX,
          y: waveY,
          scale: outerScale,
          rotate: outerRotate,
          zIndex: 4,
          willChange: "transform",
        }}
      />

      <motion.div
        style={{
          position: "fixed",
          top: snapshot.centerY - snapshot.diameter / 2,
          left: snapshot.centerX - snapshot.diameter / 2,
          width: snapshot.diameter,
          height: snapshot.diameter,
          borderRadius: innerRadius,
          backgroundColor: "#ef4f43",
          transformOrigin: "center center",
          x: waveX,
          y: waveY,
          scale: innerScale,
          rotate: innerRotate,
          zIndex: 5,
          willChange: "transform",
        }}
      />
      </div>

      {/* Text layer. It always stays above the home cards (z9998) so the
          "Hello / my name is" eyebrow can visibly travel from /about back
          into the sticker in both directions. */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9998,
          pointerEvents: "none",
          overflow: "hidden",
        }}
      >
        <motion.div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            x: textX,
            y: textY,
            rotate: textRotate,
            scale: textScale,
            width: snapshot.width,
            height: snapshot.height,
            boxSizing: "border-box",
            paddingTop: textPaddingTop,
            paddingLeft: textPaddingLeft,
            paddingRight: textPaddingRight,
            color: "#ffffff",
            transformOrigin: "center center",
            opacity: 1,
            zIndex: 6,
            willChange: "transform",
          }}
        >
          <motion.h2
            style={{
              margin: 0,
              fontSize: textHeadingFontSize,
              fontWeight: 800,
              lineHeight: 1,
            }}
          >
            Hello
          </motion.h2>
          <motion.p
            style={{
              marginTop: textParagraphMarginTop,
              marginBottom: 0,
              marginLeft: 0,
              marginRight: 0,
              fontSize: textParagraphFontSize,
              fontWeight: 500,
            }}
          >
            my name is
          </motion.p>
        </motion.div>

        {showBody && (
          <div
            style={{
              position: "fixed",
              top: bodyTop,
              left: snapshot.targetLeft,
              right: snapshot.targetLeft,
              maxWidth: 960,
              color: "#ffffff",
              zIndex: 6,
            }}
          >
        <motion.div
          style={{
            margin: 0,
            fontSize: "clamp(3rem, 9vw, 6rem)",
            fontWeight: 800,
            letterSpacing: "-0.055em",
            lineHeight: 0.98,
            opacity: titleOpacity,
            y: titleY,
            willChange: "transform, opacity",
          }}
        >
          Naman Patel
        </motion.div>

        <motion.div
          style={{
            marginTop: 32,
            maxWidth: 640,
            fontSize: "clamp(1.1rem, 2vw, 1.35rem)",
            lineHeight: 1.65,
            color: "rgba(255, 255, 255, 0.9)",
            opacity: bioOpacity,
            y: bioY,
            willChange: "transform, opacity",
          }}
        >
          <p style={{ margin: "0 0 18px" }}>
            I write code and design dumb shi at crisp 2am right before I have an
            exam at 8am in the morning because im just built like that or my
            brain is just too smooth to prepare for shi.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            I love architecture, neo-gothic, baroque, art deco, indo-sarascenic,
            brutalist, maybe even bauhaus a little, all sorts of architecture. I
            once read the whole wiki page of the Cologne Cathedral and then went
            down the spiral of how up until like the last 200 years, most of the
            tallest buildings in history were actually curches because of their
            spire.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            I also love studying internet design styles, frutiger metro, frutiger
            aero, dark aero, y2k, cybercore, metalheart, EVERYTHING they were
            all so kewl
          </p>
          <p style={{ margin: "0 0 18px" }}>
            I have atleast 40 different tabs open at any given moment, god save
            my ram, I love saving pins and markers on the places I&apos;ve been
            to, I have a HUGE list of places and art galleries to visit in delhi
            and a decent list of resturants and street food stalls.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            I listen to tyler the creator, vansire, malcolm todd,
            again&amp;again, some childish gambino here and there while
            brushing for straight up an hour at times lololol.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            grew up playing battlefield bad company 2, burnout paradise, LOVE LOVE
            LOVE watch dogs 2, fh3 and assetto corsa.
          </p>
          <p style={{ margin: 0 }}>
            and um I&apos;ve followed all the fast &amp; furious movies very
            religiously along with transformers. saying I&apos;ve seen tokyo drift
            and cars 1 like a thousand times wont be too far fetched.
          </p>
          </motion.div>
          </div>
        )}
      </div>
    </>
  );
}

export function RedTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [phase, setPhase] = useState<TransitionPhase>("idle");
  const [exitBodyHidden, setExitBodyHidden] = useState(false);

  const phaseRef = useRef<TransitionPhase>("idle");
  const snapshotRef = useRef<Snapshot | null>(null);
  const targetHrefRef = useRef<string | null>(null);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const nudgeXControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const nudgeYControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const entrySnapshotRef = useRef<{
    snapshot: Snapshot;
    viewportWidth: number;
    viewportHeight: number;
  } | null>(null);
  const exitStartedRef = useRef(false);
  const exitFallbackTimerRef = useRef<number | null>(null);
  const frozenSourceRef = useRef<{
    root: HTMLElement;
    card: HTMLElement | null;
  } | null>(null);

  const progress = useMotionValue(0);
  const pointerNudgeX = useMotionValue(0);
  const pointerNudgeY = useMotionValue(0);

  const updatePhase = useCallback((next: TransitionPhase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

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

    const current = progress.get();
    const reverseDuration = Math.max(0.24, current * HOLD_DURATION * 0.68);

    controlsRef.current?.stop();
    nudgeXControlsRef.current?.stop();
    nudgeYControlsRef.current?.stop();
    updatePhase("reversing");

    nudgeXControlsRef.current = animate(pointerNudgeX, 0, {
      duration: reverseDuration,
      ease: [0.22, 1, 0.36, 1],
    });
    nudgeYControlsRef.current = animate(pointerNudgeY, 0, {
      duration: reverseDuration,
      ease: [0.22, 1, 0.36, 1],
    });

    controlsRef.current = animate(progress, 0, {
      duration: reverseDuration,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        if (phaseRef.current === "reversing") {
          updatePhase("idle");
          snapshotRef.current = null;
          setSnapshot(null);
          targetHrefRef.current = null;
        }
      },
    });
  }, [pointerNudgeX, pointerNudgeY, progress, updatePhase]);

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
        controlsRef.current?.stop();
        nudgeXControlsRef.current?.stop();
        nudgeYControlsRef.current?.stop();
        updatePhase("holding");

        controlsRef.current = animate(progress, 1, {
          duration: Math.max(0.22, remaining * HOLD_DURATION),
          ease: [0.32, 0.72, 0, 1],
          onComplete: () => {
            if (phaseRef.current === "holding" && targetHrefRef.current) {
              updatePhase("committed");
              router.push(targetHrefRef.current);
            }
          },
        });
        return;
      }

      if (phaseRef.current !== "idle") return;

      freezeSourceCard(sourceEl);
      const nextSnapshot = measureSnapshot(sourceEl);
      progress.set(0);
      pointerNudgeX.set(0);
      pointerNudgeY.set(0);
      targetHrefRef.current = href;
      snapshotRef.current = nextSnapshot;
      entrySnapshotRef.current = {
        snapshot: nextSnapshot,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      };
      setSnapshot(nextSnapshot);

      updatePhase("holding");

      controlsRef.current?.stop();
      controlsRef.current = animate(progress, 1, {
        duration: HOLD_DURATION,
        ease: [0.32, 0.72, 0, 1],
        onComplete: () => {
          if (phaseRef.current === "holding" && targetHrefRef.current) {
            updatePhase("committed");
            router.push(targetHrefRef.current);
          }
        },
      });
    },
    [
      freezeSourceCard,
      pointerNudgeX,
      pointerNudgeY,
      progress,
      router,
      updatePhase,
    ]
  );

  const beginExit = useCallback(() => {
    if (phaseRef.current !== "exiting" || exitStartedRef.current) return;

    if (exitFallbackTimerRef.current !== null) {
      window.clearTimeout(exitFallbackTimerRef.current);
      exitFallbackTimerRef.current = null;
    }

    exitStartedRef.current = true;
    const current = progress.get();

    controlsRef.current?.stop();
    controlsRef.current = animate(progress, 0, {
      duration: Math.max(0.24, current * HOLD_DURATION),
      ease: [0.32, 0.72, 0, 1],
      onComplete: () => {
        if (phaseRef.current !== "exiting") return;

        exitStartedRef.current = false;
        updatePhase("idle");
        snapshotRef.current = null;
        setSnapshot(null);
        targetHrefRef.current = null;
        entrySnapshotRef.current = null;
      },
    });
  }, [progress, updatePhase]);

  const startRedExit = useCallback(
    (sourceEl: HTMLElement | null, href: string) => {
      if (phaseRef.current === "exiting") return;

      // A click must always navigate, even if it lands in the one-frame
      // window where the entry transition is still committing.
      if (phaseRef.current !== "idle") {
        router.push(href);
        return;
      }

      router.prefetch(href);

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

      controlsRef.current?.stop();
      nudgeXControlsRef.current?.stop();
      nudgeYControlsRef.current?.stop();

      progress.set(1);
      pointerNudgeX.set(0);
      pointerNudgeY.set(0);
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
      pointerNudgeX,
      pointerNudgeY,
      progress,
      router,
      updatePhase,
    ]
  );

  useEffect(() => {
    return () => {
      controlsRef.current?.stop();
      nudgeXControlsRef.current?.stop();
      nudgeYControlsRef.current?.stop();
      if (exitFallbackTimerRef.current !== null) {
        window.clearTimeout(exitFallbackTimerRef.current);
        exitFallbackTimerRef.current = null;
      }
      frozenSourceRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (phase !== "holding") return;

    const handleRelease = () => cancelRedHold();
    const handleMove = (e: PointerEvent) => {
      if (!snapshot) return;
      const nx = Math.max(
        -22,
        Math.min(22, (e.clientX - snapshot.centerX) * 0.08)
      );
      const ny = Math.max(
        -22,
        Math.min(22, (e.clientY - snapshot.centerY) * 0.08)
      );
      pointerNudgeX.set(nx);
      pointerNudgeY.set(ny);
    };

    window.addEventListener("pointerup", handleRelease);
    window.addEventListener("pointercancel", handleRelease);
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("blur", handleRelease);

    return () => {
      window.removeEventListener("pointerup", handleRelease);
      window.removeEventListener("pointercancel", handleRelease);
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("blur", handleRelease);
    };
  }, [phase, cancelRedHold, snapshot, pointerNudgeX, pointerNudgeY]);

  useEffect(() => {
    if (
      phase === "committed" &&
      targetHrefRef.current &&
      pathname === targetHrefRef.current
    ) {
      updatePhase("idle");
      snapshotRef.current = null;
      setSnapshot(null);
      targetHrefRef.current = null;
      progress.set(0);
    }
  }, [pathname, phase, progress, updatePhase]);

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
          pointerNudgeX={pointerNudgeX}
          pointerNudgeY={pointerNudgeY}
          mode={phase === "exiting" ? "exit" : "enter"}
          hideExitBody={exitBodyHidden}
        />
      )}
    </TransitionContext.Provider>
  );
}