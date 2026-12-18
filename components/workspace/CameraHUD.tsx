"use client";

import { memo, useEffect, useRef, useState } from "react";

import styles from "./card.module.css";

function CameraHUD() {
  const [timer, setTimer] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const startRef = useRef(0);

  useEffect(() => {
    startRef.current = Date.now();

    const el = topRef.current;
    let intervalId: number | null = null;
    let inView = false;
    let pageVisible = !document.hidden;

    const tick = () => {
      setTimer(Math.floor((Date.now() - startRef.current) / 1000));
    };

    const sync = () => {
      const shouldRun = inView && pageVisible;

      if (shouldRun && intervalId === null) {
        tick();
        intervalId = window.setInterval(tick, 1000);
      } else if (!shouldRun && intervalId !== null) {
        window.clearInterval(intervalId);
        intervalId = null;
      }
    };

    let observer: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== "undefined" && el) {
      observer = new IntersectionObserver(
        (entries) => {
          inView = entries[entries.length - 1]?.isIntersecting ?? false;
          sync();
        },
        { rootMargin: "80px 0px" }
      );
      observer.observe(el);
    } else {
      inView = true;
    }

    const handleVisibilityChange = () => {
      pageVisible = !document.hidden;
      sync();
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    sync();

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (intervalId !== null) {
        window.clearInterval(intervalId);
      }
    };
  }, []);

  const battery = 78;

  const hours = String(Math.floor(timer / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((timer % 3600) / 60)).padStart(2, "0");
  const seconds = String(timer % 60).padStart(2, "0");

  return (
    <>
      <div ref={topRef} className={styles.cameraTop}>
        <span>CAM 01</span>

        <span className={styles.rec}>● REC</span>
      </div>

      <div className={styles.cameraBottom}>
        <span>
          ISO 400&nbsp;&nbsp; 720P&nbsp;&nbsp; F2.8&nbsp;&nbsp; 1/60
        </span>

        <span>
          REC {hours}:{minutes}:{seconds}
        </span>
      </div>

      <div className={styles.battery}>
        BAT&nbsp;
        <span className={styles.greenBars}>▮▮▮▯</span>
        &nbsp;{battery}%
      </div>
    </>
  );
}

export default memo(CameraHUD);
