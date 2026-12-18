"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";

import styles from "./card.module.css";

const lines = [
  "PS C:\\Users\\namanUwU> npm run dev",
  "> portfolio@1.0 dev",
  "> next dev",
  "✓ server started",
  "✓ compiled successfully",
  "",
  "PS C:\\Users\\namanUwU> git status",
  "On branch main",
  "nothing to commit",
  "",
  "PS C:\\Users\\namanUwU> kewl shi I made",
  "all of it barely works but they still be kewl",
];

interface TerminalFrame {
  display: string;
  wait: number;
}

// Precompute every typed frame once so the effect only schedules one
// cancellable timeout at a time (no dangling promises on cleanup).
const TERMINAL_FRAMES: TerminalFrame[] = (() => {
  const frames: TerminalFrame[] = [{ display: "", wait: 0 }];
  let output = "";

  for (const line of lines) {
    for (const char of line) {
      output += char;
      frames.push({ display: output, wait: 25 });
    }
    output += "\n";
    frames.push({ display: output, wait: 180 });
  }

  frames.push({ display: output, wait: 1200 });
  return frames;
})();

function TerminalHUD() {
  const [display, setDisplay] = useState("");
  const terminalRef = useRef<HTMLPreElement>(null);
  const frameIndexRef = useRef(0);
  const timeoutRef = useRef<number | null>(null);
  const scheduleRef = useRef<(wait: number) => void>(() => {});
  const activeRef = useRef(false);
  const inViewRef = useRef(false);
  const pageVisibleRef = useRef(true);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }, []);

  const updateActive = useCallback(() => {
    const next = inViewRef.current && pageVisibleRef.current;
    if (activeRef.current === next) return;

    activeRef.current = next;
    if (next) {
      scheduleRef.current(0);
    } else {
      clearTimer();
    }
  }, [clearTimer]);

  useEffect(() => {
    let cancelled = false;

    const scheduleNext = (wait: number) => {
      if (cancelled || !activeRef.current) return;

      clearTimer();
      timeoutRef.current = window.setTimeout(() => {
        timeoutRef.current = null;
        if (cancelled || !activeRef.current) return;

        const nextIndex = (frameIndexRef.current + 1) % TERMINAL_FRAMES.length;
        frameIndexRef.current = nextIndex;

        const frame = TERMINAL_FRAMES[nextIndex];
        setDisplay(frame.display);
        scheduleNext(frame.wait);
      }, wait);
    };

    scheduleRef.current = scheduleNext;
    scheduleNext(TERMINAL_FRAMES[frameIndexRef.current].wait);

    return () => {
      cancelled = true;
      clearTimer();
      scheduleRef.current = () => {};
    };
  }, [clearTimer]);

  useEffect(() => {
    const terminal = terminalRef.current;
    if (!terminal) return;

    pageVisibleRef.current = !document.hidden;

    const handleVisibilityChange = () => {
      pageVisibleRef.current = !document.hidden;
      updateActive();
    };

    let observer: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          inViewRef.current =
            entries[entries.length - 1]?.isIntersecting ?? false;
          updateActive();
        },
        { rootMargin: "80px 0px" }
      );
      observer.observe(terminal);
    } else {
      inViewRef.current = true;
    }

    updateActive();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [updateActive]);

  useEffect(() => {
    const terminal = terminalRef.current;
    if (terminal) {
      terminal.scrollTop = terminal.scrollHeight;
    }
  }, [display]);

  return (
    <div className={styles.terminal}>
      <div className={styles.windowBar}>
        <span className={styles.windowTitle}>&gt;_ other projectss.exe</span>
        <span className={styles.online}>● ONLINE</span>
      </div>

      <div className={styles.terminalBody}>
        <pre ref={terminalRef}>
          {display}
          <span className={styles.cursor}>█</span>
        </pre>
      </div>
    </div>
  );
}

export default memo(TerminalHUD);
