"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useRedTransition } from "@/components/RedTransition";

import Marquee from "./Marquee";
import CameraHUD from "./CameraHUD";
import TerminalHUD from "./TerminalHUD";
import StickyNote from "./StickyNote";

import styles from "./card.module.css";

interface CardProps {
  id: string;

  title: string;
  subtitle?: string;

  x: string;
  y: string;

  width: number;
  height: number;

  color: string;
  rotation: number;
  delay: number;

  variant?: "default" | "sticker";
  scale?: number;
  isPortrait?: boolean;
}

export default function Card({
  id,

  title,
  subtitle,

  x,
  y,

  width,
  height,

  color,
  rotation,
  delay,

  variant = "default",
  scale = 1,
  isPortrait = false,
}: CardProps) {
  const isSticker = variant === "sticker";

  const isWork = id === "work";
  const isProjects = id === "projects";
  const isContact = id === "contact";

  const glowColor =
    id === "me"
      ? "rgba(255,106,95,.45)"
      : id === "work"
        ? "rgba(0,0,0,.22)"
        : id === "projects"
          ? "rgba(1,36,86,.5)"
          : id === "contact"
            ? "rgba(255,205,70,.5)"
            : color;

  const [hovered, setHovered] = useState(false);

  const redRef = useRef<HTMLDivElement>(null);
  const touchTimerRef = useRef<number | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const touchMovedRef = useRef(false);

  const { startRedHold } = useRedTransition();

  useEffect(() => {
    return () => {
      if (touchTimerRef.current !== null) {
        window.clearTimeout(touchTimerRef.current);
      }
    };
  }, []);

  const clearTouchHold = () => {
    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  };

  const activeHover = !isPortrait && hovered;

  return (
    <motion.div
      data-card
      className={`
        ${styles.card}
        ${isWork ? styles.work : ""}
        ${isContact ? styles.centered : ""}
        ${isSticker ? styles.sticker : ""}
      `}
      style={
        {
          left: isPortrait ? undefined : x,
          top: isPortrait ? undefined : y,

          width,
          height,

          rotate: `${rotation}deg`,

          backgroundColor: isSticker ? "#faf7f2" : color,

          boxShadow: `
            0 25px 60px rgba(0,0,0,.08),
            0 0 ${activeHover ? 190 : 140}px ${glowColor}
          `,
          "--s": scale,
        } as CSSProperties
      }
      initial={
        isPortrait
          ? { opacity: 0, y: 20 }
          : {
              opacity: 0,
              scale: 0.92,
              y: 30,
            }
      }
      animate={
        isPortrait
          ? {
              opacity: 1,
              scale: 1,
              y: 0,
            }
          : {
              opacity: 1,
              scale: activeHover ? 1.035 : 1,
              y: [0, -8, 0],
            }
      }
      transition={
        isPortrait
          ? {
              opacity: { duration: 0.55, delay: Math.min(delay, 0.35) },
              y: { duration: 0.55, delay: Math.min(delay, 0.35) },
            }
          : {
              opacity: {
                duration: 0.7,
                delay,
              },

              scale: {
                duration: 0.3,
              },

              y: {
                duration: 6,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
                delay,
              },
            }
      }
      whileHover={isPortrait ? undefined : { y: -10 }}
      onHoverStart={() => {
        if (!isPortrait) setHovered(true);
      }}
      onHoverEnd={() => {
        if (!isPortrait) setHovered(false);
      }}
      onPointerDown={(e) => {
        if (!isSticker) return;

        if (e.pointerType === "mouse") {
          if (e.button === 0) {
            startRedHold(redRef.current, "/about");
          }
          return;
        }

        clearTouchHold();
        touchStartRef.current = { x: e.clientX, y: e.clientY };
        touchMovedRef.current = false;
        touchTimerRef.current = window.setTimeout(() => {
          touchTimerRef.current = null;
          if (!touchMovedRef.current) {
            startRedHold(redRef.current, "/about");
          }
        }, 140);
      }}
      onPointerMove={(e) => {
        if (!isSticker || e.pointerType === "mouse" || !touchStartRef.current) {
          return;
        }
        const dist = Math.hypot(
          e.clientX - touchStartRef.current.x,
          e.clientY - touchStartRef.current.y
        );
        if (dist > 8) {
          touchMovedRef.current = true;
          touchStartRef.current = null;
          clearTouchHold();
        }
      }}
      onPointerUp={(e) => {
        if (!isSticker || e.pointerType === "mouse") return;
        const hadPendingTimer = touchTimerRef.current !== null;
        clearTouchHold();
        if (hadPendingTimer && !touchMovedRef.current && touchStartRef.current) {
          startRedHold(redRef.current, "/about");
        }
        touchStartRef.current = null;
      }}
      onPointerCancel={() => {
        clearTouchHold();
        touchStartRef.current = null;
      }}
    >
      {isSticker ? (
        <>
          <div ref={redRef} className={styles.redMorph}>
            <h2>Hello</h2>

            <p>my name is</p>
          </div>

          <div className={styles.stickerBody}>
            <h1>{title}</h1>
          </div>

          {subtitle && (
            <div className={styles.cardTicker}>
              <Marquee text={subtitle} hovered={activeHover} />
            </div>
          )}
        </>
      ) : (
        <>
          <div className={styles.content}>
            {isWork && <CameraHUD />}

            {isProjects && <TerminalHUD />}

            {isContact && <StickyNote />}

            {!isProjects && !isContact && <h1>{title}</h1>}
          </div>

          {subtitle && isWork && (
            <div className={styles.workTicker}>
              <Marquee text={subtitle} hovered={activeHover} />
            </div>
          )}

          {subtitle && !isWork && !isProjects && !isContact && (
            <div className={styles.cardTicker}>
              <Marquee text={subtitle} hovered={activeHover} />
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
