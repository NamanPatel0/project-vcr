"use client";

import { memo, useEffect, useRef, useState, type CSSProperties } from "react";

import { useRedTransition } from "@/components/RedTransition";

import Marquee from "./Marquee";
import CameraHUD from "./CameraHUD";
import TerminalHUD from "./TerminalHUD";
import StickyNote from "./StickyNote";

import styles from "./card.module.css";

const MOBILE_LAYOUT_QUERY =
  "(max-width: 640px), (max-width: 900px) and (orientation: portrait)";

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
}

function Card({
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
        touchTimerRef.current = null;
      }
    };
  }, []);

  const clearTouchHold = () => {
    if (touchTimerRef.current !== null) {
      window.clearTimeout(touchTimerRef.current);
      touchTimerRef.current = null;
    }
  };

  const cardStyle = {
    "--x": x,
    "--y": y,
    "--card-w": width,
    "--card-h": height,
    "--rot": `${rotation}deg`,
    "--delay": `${delay}s`,
    "--glow-color": glowColor,
  } as CSSProperties;

  return (
    <div
      data-card
      data-card-id={id}
      className={styles.cardAnchor}
      style={cardStyle}
      onPointerEnter={(event) => {
        if (event.pointerType !== "mouse") return;
        if (window.matchMedia(MOBILE_LAYOUT_QUERY).matches) return;
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== "mouse") return;
        setHovered(false);
      }}
      onPointerDown={(event) => {
        if (!isSticker) return;

        if (event.pointerType === "mouse") {
          if (event.button === 0) {
            startRedHold(redRef.current, "/about");
          }
          return;
        }

        clearTouchHold();
        touchStartRef.current = { x: event.clientX, y: event.clientY };
        touchMovedRef.current = false;
        touchTimerRef.current = window.setTimeout(() => {
          touchTimerRef.current = null;
          if (!touchMovedRef.current) {
            startRedHold(redRef.current, "/about");
          }
        }, 140);
      }}
      onPointerMove={(event) => {
        if (!isSticker || event.pointerType === "mouse" || !touchStartRef.current) {
          return;
        }
        const dist = Math.hypot(
          event.clientX - touchStartRef.current.x,
          event.clientY - touchStartRef.current.y
        );
        if (dist > 8) {
          touchMovedRef.current = true;
          touchStartRef.current = null;
          clearTouchHold();
        }
      }}
      onPointerUp={(event) => {
        if (!isSticker || event.pointerType === "mouse") return;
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
      <div
        className={`
          ${styles.card}
          ${isWork ? styles.work : ""}
          ${isContact ? styles.centered : ""}
          ${isSticker ? styles.sticker : ""}
        `}
        style={{
          backgroundColor: isSticker ? "#faf7f2" : color,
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
                <Marquee text={subtitle} hovered={hovered} />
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
                <Marquee text={subtitle} hovered={hovered} />
              </div>
            )}

            {subtitle && !isWork && !isProjects && !isContact && (
              <div className={styles.cardTicker}>
                <Marquee text={subtitle} hovered={hovered} />
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default memo(Card);
