"use client";

import { useEffect, useRef } from "react";
import styles from "./cursor.module.css";

const REST_SIZE = 18;
const HOVER_SIZE = 34;
const INTERACTIVE_SELECTOR =
  "[data-card], button, a, [role='button'], input, textarea";

export default function Cursor() {
  const cursorRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const position = useRef({ x: 0, y: 0 });
  const targetSize = useRef(REST_SIZE);
  const currentSize = useRef(REST_SIZE);
  const initialized = useRef(false);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    const applyTransform = (x: number, y: number, size: number) => {
      if (!cursorRef.current) return;
      cursorRef.current.style.transform = `translate3d(${x - HOVER_SIZE / 2}px, ${y - HOVER_SIZE / 2}px, 0) scale(${size / HOVER_SIZE})`;
    };

    const animate = () => {
      const dx = mouse.current.x - position.current.x;
      const dy = mouse.current.y - position.current.y;
      const ds = targetSize.current - currentSize.current;

      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && Math.abs(ds) < 0.05) {
        position.current.x = mouse.current.x;
        position.current.y = mouse.current.y;
        currentSize.current = targetSize.current;
        applyTransform(position.current.x, position.current.y, currentSize.current);
        frameRef.current = null;
        return;
      }

      position.current.x += dx * 0.14;
      position.current.y += dy * 0.14;
      currentSize.current += ds * 0.18;

      applyTransform(position.current.x, position.current.y, currentSize.current);
      frameRef.current = requestAnimationFrame(animate);
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;

      if (!initialized.current) {
        position.current.x = e.clientX;
        position.current.y = e.clientY;
        initialized.current = true;
        if (cursorRef.current) {
          cursorRef.current.style.opacity = "1";
        }
        applyTransform(e.clientX, e.clientY, currentSize.current);
      }

      const target = e.target instanceof Element ? e.target : null;
      const clickable = target?.closest(INTERACTIVE_SELECTOR);
      targetSize.current = clickable ? HOVER_SIZE : REST_SIZE;

      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    return () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  return <div ref={cursorRef} className={styles.cursor} />;
}