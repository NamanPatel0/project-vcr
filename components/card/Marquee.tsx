"use client";

import { memo, useEffect, useRef } from "react";
import styles from "./card.module.css";

interface MarqueeProps {
  text: string;
  hovered: boolean;
}

function Marquee({ text, hovered }: MarqueeProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const sequenceRef = useRef<HTMLDivElement>(null);

  const offset = useRef(0);
  const lastTime = useRef(0);

  const speed = useRef(40); // px/sec
  const targetSpeed = useRef(40);

  const loopWidth = useRef(0);
  const inView = useRef(false);
  const pageVisible = useRef(true);

  useEffect(() => {
    const sequence = sequenceRef.current;
    if (!sequence) return;

    let cancelled = false;
    let resizeObserver: ResizeObserver | null = null;

    const measure = () => {
      if (cancelled) return;
      loopWidth.current = sequence.offsetWidth;
    };

    measure();

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(sequence);
    } else {
      // ResizeObserver already sees viewport-driven size changes.
      window.addEventListener("resize", measure);
    }

    void document.fonts?.ready.then(() => {
      if (!cancelled) measure();
    });

    return () => {
      cancelled = true;
      resizeObserver?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [text]);

  useEffect(() => {
    targetSpeed.current = hovered ? 55 : 40;
  }, [hovered]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let frame = 0;
    let running = false;
    pageVisible.current = !document.hidden;
    lastTime.current = 0;

    const animate = (time: number) => {
      if (!lastTime.current) {
        lastTime.current = time;
      }

      const delta = Math.min(0.1, (time - lastTime.current) / 1000);
      lastTime.current = time;

      speed.current += (targetSpeed.current - speed.current) * 0.08;

      offset.current -= speed.current * delta;

      if (loopWidth.current > 0) {
        while (offset.current <= -loopWidth.current) {
          offset.current += loopWidth.current;
        }
      }

      if (trackRef.current) {
        trackRef.current.style.transform = `translate3d(${offset.current}px,0,0)`;
      }

      if (running) {
        frame = requestAnimationFrame(animate);
      }
    };

    const start = () => {
      if (running || !inView.current || !pageVisible.current) return;
      running = true;
      lastTime.current = 0;
      frame = requestAnimationFrame(animate);
    };

    const stop = () => {
      running = false;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      lastTime.current = 0;
    };

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          inView.current =
            entries[entries.length - 1]?.isIntersecting ?? true;
          if (inView.current && pageVisible.current) {
            start();
          } else if (!inView.current) {
            stop();
          }
        },
        { rootMargin: "80px 0px" }
      );
      intersectionObserver.observe(track);
    } else {
      inView.current = true;
    }

    const handleVisibilityChange = () => {
      pageVisible.current = !document.hidden;
      if (pageVisible.current) {
        start();
      } else {
        stop();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    start();

    return () => {
      stop();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  const sequence = (
    <>
      {Array.from({ length: 12 }).map((_, i) => (
        <span key={i}>{text}</span>
      ))}
    </>
  );

  return (
    <div>
      <div ref={trackRef} className={styles.track}>
        <div
          ref={sequenceRef}
          style={{
            display: "flex",
          }}
        >
          {sequence}
        </div>

        <div
          style={{
            display: "flex",
          }}
        >
          {sequence}
        </div>
      </div>
    </div>
  );
}

export default memo(Marquee);
