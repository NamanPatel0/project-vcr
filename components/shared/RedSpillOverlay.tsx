"use client";

import { useEffect, useMemo } from "react";
import {
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "framer-motion";

import { aboutBio } from "@/lib/aboutBio";
import type { Signal } from "@/lib/animation";

export interface Snapshot {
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

const EXIT_MIN_SCALE = 0.0001;

function readRootFontSize() {
  return (
    parseFloat(window.getComputedStyle(document.documentElement).fontSize) ||
    16
  );
}

/** Bridges a lightweight Signal into a Framer Motion MotionValue. */
function useSignalMotionValue(signal: Signal<number>): MotionValue<number> {
  const value = useMotionValue(signal.get());
  useEffect(() => {
    value.set(signal.get());
    return signal.subscribe((next) => value.set(next));
  }, [signal, value]);
  return value;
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
  progress: Signal<number>;
  pointerNudgeX: Signal<number>;
  pointerNudgeY: Signal<number>;
  mode: "enter" | "exit";
  hideExitBody: boolean;
}) {
  const isExit = mode === "exit";
  const progressMV = useSignalMotionValue(progress);
  const nudgeXMV = useSignalMotionValue(pointerNudgeX);
  const nudgeYMV = useSignalMotionValue(pointerNudgeY);

  // Clamp the shared progress so a cancelled or re-grabbed tween can never
  // extrapolate past its endpoints and make layers shrink/shift harshly.
  const p = useTransform(progressMV, (value) =>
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
    [isExit ? EXIT_MIN_SCALE : snapshot.initialCircleScale, 1.01, 1.05]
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
  const waveX = useTransform([nudgeXMV, pullWeight], ([px, pw]) =>
    Number(px) * Number(pw)
  );
  const waveY = useTransform([nudgeYMV, pullWeight], ([py, pw]) =>
    Number(py) * Number(pw)
  );

  const rootFontSize = useMemo(() => readRootFontSize(), []);
  const aboutHeadingFontSize = rootFontSize * 2.4;
  const aboutParagraphFontSize = rootFontSize * 1.25;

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
  const lastBioIndex = aboutBio.length - 1;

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
              {aboutBio.map((paragraph, index) => (
                <p
                  key={paragraph}
                  style={{
                    margin: index === lastBioIndex ? 0 : "0 0 18px",
                  }}
                >
                  {paragraph}
                </p>
              ))}
            </motion.div>
          </div>
        )}
      </div>
    </>
  );
}

export default RedSpillOverlay;
