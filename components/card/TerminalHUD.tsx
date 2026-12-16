"use client";

import { useEffect, useRef, useState } from "react";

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

export default function TerminalHUD() {
  const [display, setDisplay] = useState("");
  const terminalRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | null = null;
    let index = 0;

    const scheduleNext = (wait: number) => {
      timeoutId = window.setTimeout(() => {
        timeoutId = null;
        if (cancelled) return;

        index += 1;
        if (index >= TERMINAL_FRAMES.length) {
          index = 0;
        }

        const frame = TERMINAL_FRAMES[index];
        setDisplay(frame.display);
        scheduleNext(frame.wait);
      }, wait);
    };

    scheduleNext(TERMINAL_FRAMES[0].wait);

    return () => {
      cancelled = true;
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
        timeoutId = null;
      }
    };
  }, []);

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
