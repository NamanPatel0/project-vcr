"use client";

import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

import { CameraIcon, FlashlightIcon, SunIcon } from "./icons";
import styles from "./phone.module.css";

const HOLD_TO_UNLOCK_MS = 620;

const FINGERPRINT_PATHS = [
  "M12 3a9 9 0 0 0-9 9c0 1.4.2 2.8.5 4",
  "M12 6.2a5.8 5.8 0 0 0-5.8 5.8c0 2.3.3 4.5.9 6.6",
  "M12 9.4a2.6 2.6 0 0 0-2.6 2.6c0 3.2.5 6.3 1.4 9",
  "M15.2 4.1A9 9 0 0 1 21 12c0 2.6-.4 5.1-1.1 7.4",
  "M14.6 7.4A5.8 5.8 0 0 1 17.8 12c0 3.4-.5 6.7-1.5 9.6",
  "M13.5 10.6a2.6 2.6 0 0 1 1.1 2.1c0 3.1-.4 6-1.2 8.5",
];

const FingerprintScanner = memo(function FingerprintScanner({
  onUnlock,
}: {
  onUnlock: () => void;
}) {
  const [holding, setHolding] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);
  const [failed, setFailed] = useState(false);

  const holdStartRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const errorRafRef = useRef<number | null>(null);
  const unlockedRef = useRef(false);
  const errorTimerRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (errorRafRef.current !== null) {
      window.cancelAnimationFrame(errorRafRef.current);
      errorRafRef.current = null;
    }
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current);
      errorTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      holdStartRef.current = null;
    };
  }, [clearTimers]);

  const showQuickTapError = () => {
    setFailed(false);
    if (errorRafRef.current !== null) {
      window.cancelAnimationFrame(errorRafRef.current);
    }
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current);
    }
    errorRafRef.current = window.requestAnimationFrame(() => {
      errorRafRef.current = null;
      setFailed(true);
    });
    errorTimerRef.current = window.setTimeout(() => {
      setFailed(false);
      errorTimerRef.current = null;
    }, 1250);
  };

  const stepHold = (now: number) => {
    if (holdStartRef.current === null) return;
    const pct = Math.min(1, (now - holdStartRef.current) / HOLD_TO_UNLOCK_MS);
    setHoldProgress(pct);

    if (pct >= 1) {
      unlockedRef.current = true;
      setHolding(false);
      setHoldProgress(0);
      holdStartRef.current = null;
      rafRef.current = null;
      onUnlock();
      return;
    }

    rafRef.current = window.requestAnimationFrame(stepHold);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    clearTimers();
    setFailed(false);
    unlockedRef.current = false;
    holdStartRef.current = performance.now();
    setHolding(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    rafRef.current = window.requestAnimationFrame(stepHold);
  };

  const handlePointerUpOrCancel = () => {
    if (holdStartRef.current === null) return;

    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const wasUnlocked = unlockedRef.current;
    holdStartRef.current = null;
    setHolding(false);
    setHoldProgress(0);

    if (!wasUnlocked) {
      showQuickTapError();
    }
  };

  const totalRidges = FINGERPRINT_PATHS.length;
  const activeRidgesCount = holding
    ? Math.max(1, Math.ceil(holdProgress * totalRidges))
    : 0;

  return (
    <>
      <button
        type="button"
        className={`${styles.fingerprintButton} ${
          holding ? styles.fingerprintHolding : ""
        } ${failed ? styles.fingerprintFailed : ""}`}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        aria-label="Hold fingerprint sensor to unlock"
      >
        <svg
          viewBox="0 0 24 24"
          className={styles.fingerprintSvg}
          aria-hidden="true"
        >
          {FINGERPRINT_PATHS.map((d, idx) => (
            <path
              key={`base-${idx}`}
              d={d}
              className={styles.ridgeBase}
              fill="none"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          ))}

          {FINGERPRINT_PATHS.map((d, idx) => {
            const isFilled = idx < activeRidgesCount;
            const ridgeStart = idx / totalRidges;
            const ridgeLocalPct = holding
              ? Math.max(
                  0,
                  Math.min(1, (holdProgress - ridgeStart) * totalRidges)
                )
              : 0;

            return (
              <path
                key={`fill-${idx}`}
                d={d}
                pathLength={100}
                className={`${styles.ridgeFill} ${
                  isFilled ? styles.ridgeFillActive : ""
                }`}
                fill="none"
                strokeWidth="2"
                strokeLinecap="round"
                style={{
                  strokeDasharray: 100,
                  strokeDashoffset: holding ? 100 - ridgeLocalPct * 100 : 100,
                }}
              />
            );
          })}
        </svg>
      </button>

      <span
        className={`${styles.fingerprintCaption} ${
          failed ? styles.fingerprintCaptionError : ""
        }`}
        role="status"
        aria-live="polite"
      >
        {failed ? "Took finger off too quickly" : "Hold to unlock"}
      </span>
    </>
  );
});

interface LockScreenProps {
  hour: string;
  minute: string;
  date: string;
  flashlight: boolean;
  onUnlock: () => void;
  onToggleFlashlight: () => void;
  onCamera: () => void;
}

export default memo(function LockScreen({
  hour,
  minute,
  date,
  flashlight,
  onUnlock,
  onToggleFlashlight,
  onCamera,
}: LockScreenProps) {
  return (
    <div className={styles.lockScreen}>
      <div className={styles.lockInfo}>
        <div className={styles.lockDate}>{date}</div>
        <div className={styles.lockWeather}>
          <SunIcon className={styles.lockWeatherIcon} />
          <span>28° · Mostly clear</span>
        </div>
      </div>

      <div className={styles.lockClock}>
        <span className={styles.srOnly}>Time {hour}:{minute}</span>
        <span className={styles.hour} aria-hidden="true">
          {hour}
        </span>
        <span className={styles.minute} aria-hidden="true">
          {minute}
        </span>
      </div>

      <FingerprintScanner onUnlock={onUnlock} />

      <div className={styles.lockShortcuts}>
        <button
          type="button"
          className={`${styles.lockShortcut} ${
            flashlight ? styles.lockShortcutActive : ""
          }`}
          aria-pressed={flashlight}
          aria-label="Flashlight"
          onClick={onToggleFlashlight}
        >
          <FlashlightIcon />
        </button>

        <button
          type="button"
          className={styles.lockShortcut}
          aria-label="Camera"
          onClick={onCamera}
        >
          <CameraIcon />
        </button>
      </div>
    </div>
  );
});
