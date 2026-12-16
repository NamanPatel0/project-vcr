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
  const lastTouchTimeRef = useRef(0);
  const isVisibleRef = useRef(false);

  useEffect(() => {
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    const applyTransform = (x: number, y: number, size: number) => {
      if (!cursorRef.current) return;
      cursorRef.current.style.transform = `translate3d(${x - HOVER_SIZE / 2}px, ${y - HOVER_SIZE / 2}px, 0) scale(${size / HOVER_SIZE})`;
    };

    const stopLoop = () => {
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };

    const setDotVisibility = (visible: boolean) => {
      const el = cursorRef.current;
      if (!el) return;
      if (isVisibleRef.current === visible) return;
      isVisibleRef.current = visible;
      el.style.opacity = visible ? "1" : "0";
      el.style.visibility = visible ? "visible" : "hidden";
    };

    const setCustomCursorActive = (active: boolean) => {
      const root = document.documentElement;
      const hasClass = root.classList.contains("custom-cursor-active");
      if (active && !hasClass) {
        root.classList.add("custom-cursor-active");
      } else if (!active && hasClass) {
        root.classList.remove("custom-cursor-active");
      }
    };

    const hideCursor = () => {
      setDotVisibility(false);
      setCustomCursorActive(false);
      stopLoop();
    };

    const animate = () => {
      const dx = mouse.current.x - position.current.x;
      const dy = mouse.current.y - position.current.y;
      const ds = targetSize.current - currentSize.current;

      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05 && Math.abs(ds) < 0.05) {
        position.current.x = mouse.current.x;
        position.current.y = mouse.current.y;
        currentSize.current = targetSize.current;
        applyTransform(
          position.current.x,
          position.current.y,
          currentSize.current
        );
        frameRef.current = null;
        return;
      }

      position.current.x += dx * 0.14;
      position.current.y += dy * 0.14;
      currentSize.current += ds * 0.18;

      applyTransform(
        position.current.x,
        position.current.y,
        currentSize.current
      );
      frameRef.current = requestAnimationFrame(animate);
    };

    const handleTouch = () => {
      lastTouchTimeRef.current = performance.now();
      initialized.current = false;
      hideCursor();
    };

    const handlePointerDown = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        lastTouchTimeRef.current = performance.now();
        initialized.current = false;
        hideCursor();
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch" || e.pointerType === "pen") {
        lastTouchTimeRef.current = performance.now();
        initialized.current = false;
        hideCursor();
        return;
      }

      if (e.pointerType !== "mouse") return;
      if (!finePointerQuery.matches) return;
      if (performance.now() - lastTouchTimeRef.current <= 600) return;

      mouse.current.x = e.clientX;
      mouse.current.y = e.clientY;

      const target = e.target instanceof Element ? e.target : null;
      const hiddenTarget = target?.closest("[data-cursor='hidden']");

      if (hiddenTarget) {
        setDotVisibility(false);
        return;
      }

      setCustomCursorActive(true);

      if (!initialized.current || !isVisibleRef.current) {
        position.current.x = e.clientX;
        position.current.y = e.clientY;
        initialized.current = true;
        applyTransform(e.clientX, e.clientY, currentSize.current);
        setDotVisibility(true);
      }

      const clickable = target?.closest(INTERACTIVE_SELECTOR);
      targetSize.current = clickable ? HOVER_SIZE : REST_SIZE;

      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        hideCursor();
      }
    };

    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hideCursor);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopLoop();
      setCustomCursorActive(false);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("pointerleave", hideCursor);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  return <div ref={cursorRef} className={styles.cursor} />;
}
