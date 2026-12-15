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

export default function TerminalHUD() {
  const [display, setDisplay] = useState("");
  const terminalRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | null = null;

    const wait = (ms: number) =>
      new Promise<void>((resolve) => {
        timeoutId = window.setTimeout(() => {
          timeoutId = null;
          resolve();
        }, ms);
      });

    async function runTerminal() {
      while (!cancelled) {
        let output = "";
        setDisplay("");

        for (const line of lines) {
          if (cancelled) return;

          for (const char of line) {
            if (cancelled) return;

            output += char;
            setDisplay(output);
            await wait(25);
          }

          if (cancelled) return;
          output += "\n";
          setDisplay(output);
          await wait(180);
        }

        await wait(1200);
      }
    }

    runTerminal();

    return () => {
      cancelled = true;
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
    };
  }, []);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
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
