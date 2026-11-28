"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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
}

interface TransitionContextValue {
  startRedHold: (sourceEl: HTMLElement | null, href: string) => void;
  isTransitioning: boolean;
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

function RedSpillOverlay({
  snapshot,
  progress,
  pointerNudgeX,
  pointerNudgeY,
}: {
  snapshot: Snapshot;
  progress: MotionValue<number>;
  pointerNudgeX: MotionValue<number>;
  pointerNudgeY: MotionValue<number>;
}) {
  const outerScale = useTransform(
    progress,
    [0, 0.82, 0.95, 1],
    [snapshot.initialCircleScale, 1.04, 1.11, 1.08]
  );
  const outerRotate = useTransform(progress, [0, 1], [0, 64]);
  const outerRadius = useTransform(
    progress,
    [0, 0.45, 0.8, 1],
    [
      "44% 56% 52% 48% / 48% 42% 58% 52%",
      "58% 42% 41% 59% / 40% 60% 44% 56%",
      "47% 53% 56% 44% / 54% 46% 48% 52%",
      "50% 50% 50% 50% / 50% 50% 50% 50%",
    ]
  );

  const innerScale = useTransform(
    progress,
    [0, 0.88, 1],
    [snapshot.initialCircleScale, 1.01, 1.05]
  );
  const innerRotate = useTransform(progress, [0, 1], [0, -38]);
  const innerRadius = useTransform(
    progress,
    [0, 0.5, 1],
    [
      "52% 48% 49% 51% / 49% 52% 48% 51%",
      "42% 58% 55% 45% / 57% 43% 52% 48%",
      "50% 50% 50% 50% / 50% 50% 50% 50%",
    ]
  );

  const drop1X = useTransform(progress, [0, 0.45, 0.9, 1], [0, 68, 20, 0]);
  const drop1Y = useTransform(progress, [0, 0.45, 0.9, 1], [0, -46, -12, 0]);
  const drop1Scale = useTransform(
    progress,
    [0, 0.15, 0.55, 0.95, 1],
    [0.2, 1.15, 0.9, 0.4, 0]
  );

  const drop2X = useTransform(progress, [0, 0.5, 0.92, 1], [0, -64, -18, 0]);
  const drop2Y = useTransform(progress, [0, 0.5, 0.92, 1], [0, 52, 14, 0]);
  const drop2Scale = useTransform(
    progress,
    [0, 0.2, 0.6, 0.95, 1],
    [0.15, 1.05, 0.85, 0.35, 0]
  );

  const ringScale = useTransform(progress, [0, 0.75, 1], [0.95, 1.32, 1.45]);
  const ringOpacity = useTransform(
    progress,
    [0, 0.15, 0.75, 1],
    [0, 0.55, 0.2, 0]
  );

  const pullWeight = useTransform(progress, [0, 0.7, 1], [1, 0.6, 0]);
  const waveX = useTransform([pointerNudgeX, pullWeight], ([px, pw]) =>
    Number(px) * Number(pw)
  );
  const waveY = useTransform([pointerNudgeY, pullWeight], ([py, pw]) =>
    Number(py) * Number(pw)
  );

  const textX = useTransform(
    progress,
    [0, 1],
    [snapshot.left, snapshot.targetLeft - 28]
  );
  const textY = useTransform(
    progress,
    [0, 1],
    [snapshot.top, snapshot.targetTop - 22]
  );
  const textRotate = useTransform(
    progress,
    [0, 0.45, 1],
    [snapshot.rotation, -3.5, 0]
  );
  const textScale = useTransform(
    progress,
    [0, 0.5, 1],
    [snapshot.scale, snapshot.scale * 1.04, 1]
  );

  // Settle completely to y = 0 early so the handoff to /about has zero vertical shift
  const titleOpacity = useTransform(progress, [0.52, 0.78], [0, 1]);
  const titleY = useTransform(progress, [0.52, 0.78], [8, 0]);

  const bioOpacity = useTransform(progress, [0.58, 0.82], [0, 1]);
  const bioY = useTransform(progress, [0.58, 0.82], [8, 0]);

  const pillOpacity = useTransform(progress, [0.64, 0.86], [0, 1]);
  const pillY = useTransform(progress, [0.64, 0.86], [6, 0]);

  const bodyTop = snapshot.targetTop + 104;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9998,
        pointerEvents: "none",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "fixed",
          top: snapshot.top,
          left: snapshot.left,
          width: snapshot.width,
          height: snapshot.height,
          backgroundColor: "#ef4f43",
          borderRadius: "36px 36px 0 0",
          transform: `rotate(${snapshot.rotation}deg) scale(${snapshot.scale})`,
          transformOrigin: "center center",
          zIndex: 1,
        }}
      />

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
          padding: "22px 28px 0",
          color: "#ffffff",
          transformOrigin: "center center",
          zIndex: 6,
          willChange: "transform",
        }}
      >
        <h2
          style={{
            margin: 0,
            fontSize: "2.4rem",
            fontWeight: 800,
            lineHeight: 1,
          }}
        >
          Hello
        </h2>
        <p
          style={{
            margin: "6px 0 0",
            fontSize: "1.25rem",
            fontWeight: 500,
          }}
        >
          my name is
        </p>
      </motion.div>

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
            i’m naman i write code and design dumb shit at 2am when my eyes are
            burning like sandpaper and my brain is <strong>half-fermented</strong>{" "}
            , making awful choices and weirdly sharp layouts.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            i love architecture and new-futurism and breaking design conventions
            because neat little boxes ts pmo so bad i want to chew drywall, so i
            bend things out of shape and make them <strong>schismatic</strong>{" "}
            just to see what snaps.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            i have at least 40 tabs open at any given moment btw, and hundreds
            of pins all over delhi on google maps—food spots, random alleys,
            places i saved myself—and i’ll probably throw a screenshot up here
            like an unhinged crime board so nobody thinks i’m making up my own
            city.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            i listen to tyler the creator, malcolm todd and again&amp;again
            until my ears ring like i stood next to a jet engine, starving while i
            code because eating gets in the way of whatever unhinged plot i’m
            cooking, plus i brush my teeth for 30 minutes minimum which is
            genuinely <strong>unhinged</strong> behavior for someone running on
            zero sleep.
          </p>
          <p style={{ margin: "0 0 18px" }}>
            growing up i played battlefield bad company 2, and i really like
            watch dogs 2, battlefield hardline, teardown, the crew 2, assetto
            corsa and forza horizon—fh3 is my absolute fav but i spent the most
            hours in fh5 during lockdown.
          </p>
          <p style={{ margin: 0 }}>
            i grew up on transformers and shi, transporter, the whole fast and
            furious series, baby driver and pretty much every car movie out
            there—i’ve watched cars and tokyo drift at least 300 times each.
          </p>
        </motion.div>

        <motion.div
          style={{
            marginTop: 28,
            display: "inline-flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 18px",
            borderRadius: 999,
            border: "1px solid rgba(255, 255, 255, 0.35)",
            background: "rgba(255, 255, 255, 0.14)",
            fontSize: "0.95rem",
            fontWeight: 600,
            opacity: pillOpacity,
            y: pillY,
            willChange: "transform, opacity",
          }}
        >
          <span
            style={{
              width: 9,
              height: 9,
              borderRadius: "50%",
              background: "#ffd166",
              boxShadow: "0 0 10px rgba(255, 209, 102, 0.85)",
            }}
          />
          <span>currently: tinkering &amp; shipping</span>
        </motion.div>
      </div>
    </div>
  );
}

export function RedTransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [phase, setPhase] = useState<
    "idle" | "holding" | "reversing" | "committed"
  >("idle");

  const phaseRef = useRef<"idle" | "holding" | "reversing" | "committed">(
    "idle"
  );
  const targetHrefRef = useRef<string | null>(null);
  const controlsRef = useRef<AnimationPlaybackControls | null>(null);
  const nudgeXControlsRef = useRef<AnimationPlaybackControls | null>(null);
  const nudgeYControlsRef = useRef<AnimationPlaybackControls | null>(null);

  const progress = useMotionValue(0);
  const pointerNudgeX = useMotionValue(0);
  const pointerNudgeY = useMotionValue(0);

  const updatePhase = useCallback(
    (next: "idle" | "holding" | "reversing" | "committed") => {
      phaseRef.current = next;
      setPhase(next);
    },
    []
  );

  const cancelRedHold = useCallback(() => {
    if (phaseRef.current !== "holding") return;

    const current = progress.get();
    const currentVel = progress.getVelocity();
    const reverseDuration = Math.max(0.24, current * HOLD_DURATION * 0.68);

    controlsRef.current?.stop();
    nudgeXControlsRef.current?.stop();
    nudgeYControlsRef.current?.stop();
    updatePhase("reversing");

    nudgeXControlsRef.current = animate(pointerNudgeX, 0, {
      velocity: pointerNudgeX.getVelocity(),
      duration: reverseDuration,
      ease: [0.22, 1, 0.36, 1],
    });
    nudgeYControlsRef.current = animate(pointerNudgeY, 0, {
      velocity: pointerNudgeY.getVelocity(),
      duration: reverseDuration,
      ease: [0.22, 1, 0.36, 1],
    });

    controlsRef.current = animate(progress, 0, {
      velocity: currentVel,
      duration: reverseDuration,
      ease: [0.22, 1, 0.36, 1],
      onComplete: () => {
        if (phaseRef.current === "reversing") {
          updatePhase("idle");
          setSnapshot(null);
          targetHrefRef.current = null;
        }
      },
    });
  }, [pointerNudgeX, pointerNudgeY, progress, updatePhase]);

  const startRedHold = useCallback(
    (sourceEl: HTMLElement | null, href: string) => {
      if (phaseRef.current === "committed") return;

      router.prefetch(href);

      if (!sourceEl) {
        router.push(href);
        return;
      }

      if (phaseRef.current === "reversing" && snapshot) {
        const remaining = 1 - progress.get();
        const currentVel = progress.getVelocity();

        controlsRef.current?.stop();
        updatePhase("holding");

        controlsRef.current = animate(progress, 1, {
          velocity: currentVel,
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

      let scale = 1;
      let rotation = 0;

      const parent = sourceEl.parentElement;
      if (parent) {
        const transform = window.getComputedStyle(parent).transform;
        if (transform && transform !== "none") {
          const matrix = new DOMMatrix(transform);
          scale = Math.hypot(matrix.a, matrix.b) || 1;
          rotation = Math.atan2(matrix.b, matrix.a) * (180 / Math.PI);
        }
      }

      const box = sourceEl.getBoundingClientRect();
      const width = sourceEl.offsetWidth;
      const height = sourceEl.offsetHeight;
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
      const targetTop = Math.min(84, Math.max(48, window.innerHeight * 0.08));

      progress.set(0);
      pointerNudgeX.set(0);
      pointerNudgeY.set(0);
      targetHrefRef.current = href;
      setSnapshot({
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
      });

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
    [pointerNudgeX, pointerNudgeY, progress, router, snapshot, updatePhase]
  );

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
      setSnapshot(null);
      targetHrefRef.current = null;
      progress.set(0);
    }
  }, [pathname, phase, progress, updatePhase]);

  return (
    <TransitionContext.Provider
      value={{ startRedHold, isTransitioning: phase !== "idle" }}
    >
      {children}
      {phase !== "idle" && snapshot && (
        <RedSpillOverlay
          snapshot={snapshot}
          progress={progress}
          pointerNudgeX={pointerNudgeX}
          pointerNudgeY={pointerNudgeY}
        />
      )}
    </TransitionContext.Provider>
  );
}