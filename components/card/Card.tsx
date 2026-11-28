"use client";

import { motion } from "framer-motion";
import { useRef, useState } from "react";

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
  selected?: boolean;

  onClick?: () => void;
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

  onClick,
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

  const { startRedHold } = useRedTransition();

  return (
    <motion.div
      layout
      data-card
      className={`
        ${styles.card}
        ${isWork ? styles.work : ""}
        ${isContact ? styles.centered : ""}
        ${isSticker ? styles.sticker : ""}
      `}
      style={{
        left: x,
        top: y,

        width,
        height,

        rotate: `${rotation}deg`,

        backgroundColor: isSticker ? "#faf7f2" : color,

        boxShadow: `
          0 25px 60px rgba(0,0,0,.08),
          0 0 ${hovered ? 190 : 140}px ${glowColor}
        `,
      }}
      initial={{
        opacity: 0,
        scale: 0.92,
        y: 30,
      }}
      animate={{
        opacity: 1,
        scale: hovered ? 1.035 : 1,
        y: [0, -8, 0],
      }}
      transition={{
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

        layout: {
          duration: 1.1,
          ease: [0.22, 1, 0.36, 1],
        },
      }}
      whileHover={{ y: -10 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onPointerDown={(e) => {
        if (isSticker && e.button === 0) {
          startRedHold(redRef.current, "/about");
        }
      }}
      onClick={() => {
        if (isSticker) return;
        onClick?.();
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
    </motion.div>
  );
}