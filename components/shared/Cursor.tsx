"use client";

import { useEffect, useRef } from "react";

import {
  FINE_POINTER_QUERY,
  REDUCED_MOTION_QUERY,
  getMediaQuery,
} from "@/lib/breakpoints";
import styles from "./cursor.module.css";

const REST_SIZE = 18;
const HOVER_SIZE = 34;
const INTERACTIVE_SELECTOR =
  "[data-card], button, a, [role='button'], input, textarea";

interface PendingMove {
  x: number;
  y: number;
  target: Element | null;
}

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
  const customCursorActiveRef = useRef(false);
  const pendingMoveRef = useRef<PendingMove | null>(null);

  useEffect(() => {
    const finePointerQuery = getMediaQuery(FINE_POINTER_QUERY);
    const reducedMotionQuery = getMediaQuery(REDUCED_MOTION_QUERY);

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
      if (customCursorActiveRef.current === active) return;
      customCursorActiveRef.current = active;

      const root = document.documentElement;
      if (active) {
        root.classList.add("custom-cursor-active");
      } else {
        root.classList.remove("custom-cursor-active");
      }
    };

    const hideCursor = () => {
      pendingMoveRef.current = null;
      setDotVisibility(false);
      setCustomCursorActive(false);
      stopLoop();
    };

    const animate = () => {
      const pending = pendingMoveRef.current;

      // Coalesce pointer events: resolve the latest target at most once per
      // animation frame instead of doing DOM reads on every pointermove.
      if (pending) {
        pendingMoveRef.current = null;
        mouse.current.x = pending.x;
        mouse.current.y = pending.y;

        const hiddenTarget = pending.target?.closest("[data-cursor='hidden']");

        if (hiddenTarget) {
          setDotVisibility(false);
          frameRef.current = null;
          return;
        }

        setCustomCursorActive(true);

        if (!initialized.current || !isVisibleRef.current) {
          position.current.x = pending.x;
          position.current.y = pending.y;
          initialized.current = true;
          applyTransform(pending.x, pending.y, currentSize.current);
          setDotVisibility(true);
        }

        const clickable = pending.target?.closest(INTERACTIVE_SELECTOR);
        targetSize.current = clickable ? HOVER_SIZE : REST_SIZE;
      }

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
      if (!finePointerQuery?.matches) return;
      if (reducedMotionQuery?.matches) return;
      if (performance.now() - lastTouchTimeRef.current <= 600) return;

      pendingMoveRef.current = {
        x: e.clientX,
        y: e.clientY,
        target: e.target instanceof Element ? e.target : null,
      };

      if (frameRef.current === null) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        hideCursor();
      }
    };

    const handleFinePointerChange = () => {
      if (!finePointerQuery?.matches) {
        hideCursor();
      }
    };

    const handleReducedMotionChange = () => {
      if (reducedMotionQuery?.matches) {
        hideCursor();
      }
    };

    // Keep the ref in sync if the class survived a fast refresh.
    customCursorActiveRef.current = document.documentElement.classList.contains(
      "custom-cursor-active"
    );

    window.addEventListener("touchstart", handleTouch, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", hideCursor);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    finePointerQuery?.addEventListener("change", handleFinePointerChange);
    reducedMotionQuery?.addEventListener("change", handleReducedMotionChange);

    return () => {
      hideCursor();
      setCustomCursorActive(false);
      window.removeEventListener("touchstart", handleTouch);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      document.documentElement.removeEventListener("pointerleave", hideCursor);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      finePointerQuery?.removeEventListener("change", handleFinePointerChange);
      reducedMotionQuery?.removeEventListener(
        "change",
        handleReducedMotionChange
      );
    };
  }, []);

  return <div ref={cursorRef} className={styles.cursor} />;
}
