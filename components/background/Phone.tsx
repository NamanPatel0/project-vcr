"use client";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent,
  type WheelEvent,
} from "react";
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

type ParodyAppId =
  | "ubr"
  | "instaslam"
  | "spootify"
  | "chroam"
  | "mapz"
  | "snaptalk";

interface OriginPoint {
  xPct: number;
  yPct: number;
}

interface ParodyAppConfig {
  name: string;
  badge: string;
  metaLeft: string;
  metaRight: string;
  cardTitle: string;
  cardBody: string;
  nudgeLabel: string;
  nudgeText: string;
  actionLabel: string;
  actionResponses: string[];
}

interface GridAppItem {
  id: ParodyAppId;
  label: string;
  petrol?: boolean;
}

interface QuickSettingItem {
  id: "internet" | "flashlight" | "modes" | "bluetooth" | "airplane" | "share";
  title: string;
  sub: string;
  icon: string;
  active: boolean;
}

interface PhoneProps {
  flashlight?: boolean;
  onFlashlightChange?: (next: boolean) => void;
}

const GRID_APPS: GridAppItem[] = [
  { id: "ubr", label: "Ubr", petrol: true },
  { id: "instaslam", label: "Instaslam" },
  { id: "spootify", label: "Spootify" },
  { id: "chroam", label: "Chroam" },
  { id: "mapz", label: "Mapz" },
  { id: "snaptalk", label: "Snaptalk" },
];

const PARODY_APPS: Record<ParodyAppId, ParodyAppConfig> = {
  ubr: {
    name: "Ubr",
    badge: "0 drivers nearby",
    metaLeft: "PICKUP: CURB",
    metaRight: "SURGE 3.4x",
    cardTitle: "No one wanna give you a ride lil bro",
    cardBody:
      "3 drivers saw your pickup pin, made eye contact with the map, and immediately went offline.",
    nudgeLabel: "DISPATCH NOTE",
    nudgeText: "Walk 18 mins or pay extra for emotional support.",
    actionLabel: "Beg For Ride",
    actionResponses: [
      "Driver #1 declined: 'too far (400m)'",
      "Driver #2 accepted then cancelled 2s later",
      "Still 0 cars. Maybe try walking lil bro.",
    ],
  },
  instaslam: {
    name: "Instaslam",
    badge: "@coldfries.jpg · 4m ago",
    metaLeft: "FAKE POST",
    metaRight: "2 LIKES",
    cardTitle: "Ate cold fries over the open fridge at 1:40am",
    cardBody:
      "Caption: 'healing era'. Below this post: 14 sponsored ads for posture belts and electrolyte packets.",
    nudgeLabel: "TAKE SOME TIME OFF BRO",
    nudgeText:
      "You've scrolled 600 feet of identical clips. Take some time off bro.",
    actionLabel: "Touch Grass",
    actionResponses: [
      "You closed the feed... then reopened it by muscle memory.",
      "Nudge ignored: 'just one more reel'",
      "Screen time warning dismissed successfully.",
    ],
  },
  spootify: {
    name: "Spootify",
    badge: "Track 1 of 68",
    metaLeft: "02:14 / 03:49",
    metaRight: "LOOP 1",
    cardTitle: "3am Ceiling Fan (Slowed + Reverb)",
    cardBody:
      "Smart Shuffle turned itself back on and played a podcast ad right in the middle of the drop.",
    nudgeLabel: "WRAPPED ROAST",
    nudgeText: "You listened to the same song 19 times before noon.",
    actionLabel: "Skip Song",
    actionResponses: [
      "Skipped to a song you've skipped 14 times before.",
      "Smart Shuffle added a gym playlist you never asked for.",
      "Back to Track 1. No escape.",
    ],
  },
  chroam: {
    name: "Chroam",
    badge: "52 tabs · Aw, Snap!",
    metaLeft: "ERR_OUT_OF_MEMORY",
    metaRight: "RAM 99.4%",
    cardTitle: "This tab ran out of memory trying to load a button",
    cardBody:
      "49 tabs are still spinning, 2 are error pages, and 1 is a documentation page from 2019.",
    nudgeLabel: "TAB MANAGER",
    nudgeText: "Closing 1 tab frees 0.00 MB and opens 2 more.",
    actionLabel: "Close Tab",
    actionResponses: [
      "Closed 1 tab. Accidentally opened 2 new ones.",
      "Tab crashed while trying to show the crash screen.",
      "Fan spin speed: takeoff imminent.",
    ],
  },
  mapz: {
    name: "Mapz",
    badge: "Rerouting...",
    metaLeft: "+26 MIN DELAY",
    metaRight: "ALLEY MODE",
    cardTitle: "Fastest route: +26 min via 'a quick shortcut'",
    cardBody:
      "Turns left into a narrow lane with a speed bump every 3 meters and a dead end.",
    nudgeLabel: "LIVE TRAFFIC",
    nudgeText: "Recalculating after you missed a turn that didn't exist.",
    actionLabel: "Trust Mapz",
    actionResponses: [
      "Turn right onto a wall. Then merge onto hope.",
      "Arrival time moved 9 minutes later for no reason.",
      "You have arrived at a locked gate.",
    ],
  },
  snaptalk: {
    name: "Snaptalk",
    badge: "Streak: 0 days",
    metaLeft: "SNAP · 11S AGO",
    metaRight: "LEFT ON READ",
    cardTitle: "1 unread snap from 'bro'",
    cardBody:
      "A 0.2-second pitch-black frame with nothing written on it. Delivered 3 hours ago.",
    nudgeLabel: "STREAK EXPIRED",
    nudgeText: "Streak lost because nobody sent a ceiling photo today.",
    actionLabel: "Reply '💀'",
    actionResponses: [
      "Sent '💀'. Delivered. Left on read.",
      "Sent a blurry shoe photo to try to save it.",
      "Typing indicator appeared for 1 second and vanished.",
    ],
  },
};

const PARODY_NOTIFICATIONS = [
  {
    meta: "Ubr · 2m ago",
    title: "No one wanna give you a ride lil bro",
    body: "Surge active anyway. Try asking nicely.",
  },
  {
    meta: "Instaslam · 14m ago",
    title: "Take some time off bro",
    body: "Fake post loaded + 11 reels you already watched.",
  },
  {
    meta: "Spootify · Now",
    title: "Daylist: moody late-night main character",
    body: "Autoplay queued 47 songs you skipped last week.",
  },
];

function getClockSnapshot() {
  return Math.floor(Date.now() / 60000);
}

function getServerClockSnapshot() {
  return null;
}

function subscribeToClock(onStoreChange: () => void) {
  let timerId: number | null = null;

  const scheduleNextTick = () => {
    const msUntilNextMinute = 60000 - (Date.now() % 60000) + 50;
    timerId = window.setTimeout(() => {
      onStoreChange();
      scheduleNextTick();
    }, msUntilNextMinute);
  };

  const handleVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      onStoreChange();
    }
  };

  scheduleNextTick();
  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}

const ParodyLogo = memo(function ParodyLogo({ id }: { id: ParodyAppId }) {
  switch (id) {
    case "ubr":
      return (
        <svg viewBox="0 0 24 24" className={styles.logoSvg} aria-hidden="true">
          <rect x="4" y="6" width="16" height="3" rx="1.5" fill="currentColor" />
          <path
            d="M7 13h7l3 3-3 3H7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "instaslam":
      return (
        <svg viewBox="0 0 24 24" className={styles.logoSvg} aria-hidden="true">
          <rect
            x="4.5"
            y="4.5"
            width="15"
            height="15"
            rx="5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle
            cx="12"
            cy="12"
            r="3.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="16.8" cy="7.2" r="1.3" fill="currentColor" />
        </svg>
      );
    case "spootify":
      return (
        <svg viewBox="0 0 24 24" className={styles.logoSvg} aria-hidden="true">
          <path
            d="M5.5 9.2c4.4-1.5 8.9-1.2 13 1"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d="M6.8 13c3.5-1.1 7-.9 10.2.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M8.2 16.6c2.6-.7 5.2-.5 7.5.6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "chroam":
      return (
        <svg viewBox="0 0 24 24" className={styles.logoSvg} aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
          />
          <circle cx="12" cy="12" r="3.2" fill="currentColor" />
          <path
            d="M12 8.8h7.4M9.2 13.6L5.5 7.2M14.8 13.6l-3.7 6.4"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "mapz":
      return (
        <svg viewBox="0 0 24 24" className={styles.logoSvg} aria-hidden="true">
          <path
            d="M12 3.5a6.5 6.5 0 0 0-6.5 6.5c0 4.8 6.5 10.5 6.5 10.5S18.5 14.8 18.5 10a6.5 6.5 0 0 0-6.5-6.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="10" r="2.2" fill="currentColor" />
        </svg>
      );
    case "snaptalk":
      return (
        <svg viewBox="0 0 24 24" className={styles.logoSvg} aria-hidden="true">
          <path
            d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6.5a2.5 2.5 0 0 1-2.5 2.5H10l-3.5 3.5v-3.5H7.5A2.5 2.5 0 0 1 5 13V6.5Z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <circle cx="9.5" cy="9.8" r="1.2" fill="currentColor" />
          <circle cx="14.5" cy="9.8" r="1.2" fill="currentColor" />
        </svg>
      );
  }
});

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

  const clearTimers = () => {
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
  };

  useEffect(() => {
    return () => {
      clearTimers();
      holdStartRef.current = null;
    };
  }, []);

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
    event.stopPropagation();
    clearTimers();
    setFailed(false);
    unlockedRef.current = false;
    holdStartRef.current = performance.now();
    setHolding(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    rafRef.current = window.requestAnimationFrame(stepHold);
  };

  const handlePointerUpOrCancel = (event: PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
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

      {failed && (
        <span
          className={styles.fingerprintError}
          role="status"
          aria-live="polite"
        >
          Took finger off too quickly
        </span>
      )}
    </>
  );
});

export default function Phone({
  flashlight: controlledFlashlight,
  onFlashlightChange,
}: PhoneProps) {
  const minuteBucket = useSyncExternalStore(
    subscribeToClock,
    getClockSnapshot,
    getServerClockSnapshot
  );
  const [unlocked, setUnlocked] = useState(false);

  const [activeApp, setActiveApp] = useState<ParodyAppId | null>(null);
  const [appExpanded, setAppExpanded] = useState(false);
  const [origin, setOrigin] = useState<OriginPoint>({ xPct: 50, yPct: 50 });
  const [searchFilter, setSearchFilter] = useState("");
  const [actionStep, setActionStep] = useState(0);

  const [shadeOpen, setShadeOpen] = useState(false);
  const [shadeDragging, setShadeDragging] = useState(false);
  const [shadeProgress, setShadeProgress] = useState(0);
  const [brightness, setBrightness] = useState(65);
  const [clearedNotifs, setClearedNotifs] = useState(false);

  const [wifi, setWifi] = useState(true);
  const [bluetooth, setBluetooth] = useState(true);
  const [doNotDisturb, setDoNotDisturb] = useState(false);
  const [airplaneMode, setAirplaneMode] = useState(false);
  const [internalFlashlight, setInternalFlashlight] = useState(false);
  const [cameraFlash, setCameraFlash] = useState(false);

  const flashlight =
    controlledFlashlight !== undefined
      ? controlledFlashlight
      : internalFlashlight;
  const flashlightRef = useRef(flashlight);

  useEffect(() => {
    flashlightRef.current = flashlight;
  }, [flashlight]);

  const setFlashlight = (next: boolean | ((prev: boolean) => boolean)) => {
    const resolved =
      typeof next === "function" ? next(flashlightRef.current) : next;
    flashlightRef.current = resolved;
    if (controlledFlashlight === undefined) {
      setInternalFlashlight(resolved);
    }
    onFlashlightChange?.(resolved);
  };

  const screenRef = useRef<HTMLDivElement | null>(null);
  const dragStartY = useRef(0);
  const dragStartProgress = useRef(0);
  const shadeDragDistanceRef = useRef(260);
  const cameraTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const launchRafRef = useRef<number | null>(null);
  const shadeProgressRafRef = useRef<number | null>(null);
  const pendingShadeProgressRef = useRef(0);

  useEffect(() => {
    return () => {
      if (cameraTimerRef.current !== null) {
        window.clearTimeout(cameraTimerRef.current);
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      if (launchRafRef.current !== null) {
        window.cancelAnimationFrame(launchRafRef.current);
      }
      if (shadeProgressRafRef.current !== null) {
        window.cancelAnimationFrame(shadeProgressRafRef.current);
      }
    };
  }, []);

  const { hour, minute, date } = useMemo(() => {
    if (minuteBucket === null) {
      return { hour: "--", minute: "--", date: "" };
    }

    const time = new Date(minuteBucket * 60000);
    const hours = time.getHours();
    const minutes = time.getMinutes();

    // Strictly 12-hour clock with two digits.
    return {
      hour: (hours % 12 || 12).toString().padStart(2, "0"),
      minute: minutes.toString().padStart(2, "0"),
      date: time.toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
    };
  }, [minuteBucket]);

  const cancelShadeProgressRaf = () => {
    if (shadeProgressRafRef.current !== null) {
      window.cancelAnimationFrame(shadeProgressRafRef.current);
      shadeProgressRafRef.current = null;
    }
  };

  /**
   * Drag moves can fire several times per frame. Keep only the latest value
   * and commit it on the next animation frame so a drag does not re-render
   * the whole phone more than once per frame.
   */
  const setShadeProgressThrottled = (next: number) => {
    pendingShadeProgressRef.current = next;
    if (shadeProgressRafRef.current !== null) return;

    shadeProgressRafRef.current = window.requestAnimationFrame(() => {
      shadeProgressRafRef.current = null;
      setShadeProgress(pendingShadeProgressRef.current);
    });
  };

  const openShade = () => {
    cancelShadeProgressRaf();
    pendingShadeProgressRef.current = 1;
    setShadeOpen(true);
    setShadeProgress(1);
  };

  const closeShade = () => {
    cancelShadeProgressRaf();
    pendingShadeProgressRef.current = 0;
    setShadeOpen(false);
    setShadeProgress(0);
  };

  const cancelLaunchRaf = useCallback(() => {
    if (launchRafRef.current !== null) {
      window.cancelAnimationFrame(launchRafRef.current);
      launchRafRef.current = null;
    }
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const launchAppFromElement = (
    appId: ParodyAppId,
    el: HTMLElement | null
  ) => {
    clearCloseTimer();
    cancelLaunchRaf();

    if (el && screenRef.current) {
      const elRect = el.getBoundingClientRect();
      const screenRect = screenRef.current.getBoundingClientRect();
      const cx = elRect.left + elRect.width / 2 - screenRect.left;
      const cy = elRect.top + elRect.height / 2 - screenRect.top;
      setOrigin({
        xPct: Math.max(8, Math.min(92, (cx / screenRect.width) * 100)),
        yPct: Math.max(8, Math.min(92, (cy / screenRect.height) * 100)),
      });
    } else {
      setOrigin({ xPct: 50, yPct: 50 });
    }

    setActionStep(0);
    setActiveApp(appId);
    setAppExpanded(false);

    launchRafRef.current = window.requestAnimationFrame(() => {
      launchRafRef.current = window.requestAnimationFrame(() => {
        setAppExpanded(true);
        launchRafRef.current = null;
      });
    });
  };

  const dismissAppToCircle = () => {
    cancelLaunchRaf();
    setAppExpanded(false);
    setActionStep(0);
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveApp(null);
      closeTimerRef.current = null;
    }, 340);
  };

  const handleUnlock = useCallback(() => {
    cancelLaunchRaf();
    clearCloseTimer();
    setUnlocked(true);
    setActiveApp(null);
    setAppExpanded(false);
    setActionStep(0);
  }, [cancelLaunchRaf, clearCloseTimer]);

  const handleLock = () => {
    cancelLaunchRaf();
    clearCloseTimer();
    setUnlocked(false);
    setActiveApp(null);
    setAppExpanded(false);
    setSearchFilter("");
    setActionStep(0);
    closeShade();
  };

  const triggerCamera = () => {
    if (cameraTimerRef.current !== null) {
      window.clearTimeout(cameraTimerRef.current);
      cameraTimerRef.current = null;
    }
    setCameraFlash(true);
    cameraTimerRef.current = window.setTimeout(() => {
      setCameraFlash(false);
      cameraTimerRef.current = null;
    }, 220);
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    if (event.deltaY > 15 && !shadeOpen) {
      openShade();
    } else if (event.deltaY < -15 && shadeOpen) {
      closeShade();
    }
  };

  const handleScreenPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (shadeOpen) return;

    const rect = event.currentTarget.getBoundingClientRect();
    if (event.clientY - rect.top > rect.height * 0.18) return;

    shadeDragDistanceRef.current = Math.max(120, rect.height * 0.4);
    dragStartY.current = event.clientY;
    dragStartProgress.current = 0;

    setShadeDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleScreenPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!shadeDragging || shadeOpen) return;

    const distance = event.clientY - dragStartY.current;
    setShadeProgressThrottled(
      distance <= 0
        ? 0
        : Math.min(1, distance / shadeDragDistanceRef.current)
    );
  };

  const handleShadePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const screenHeight =
      screenRef.current?.getBoundingClientRect().height ?? 640;
    shadeDragDistanceRef.current = Math.max(120, screenHeight * 0.4);
    dragStartY.current = event.clientY;
    dragStartProgress.current =
      shadeProgressRafRef.current !== null
        ? pendingShadeProgressRef.current
        : shadeProgress;

    setShadeDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleShadePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!shadeDragging) return;

    const distance = event.clientY - dragStartY.current;
    const nextProgress = Math.max(
      0,
      Math.min(
        1,
        dragStartProgress.current + distance / shadeDragDistanceRef.current
      )
    );

    setShadeProgressThrottled(nextProgress);
  };

  const finishShadeDrag = () => {
    if (!shadeDragging) return;

    setShadeDragging(false);

    const latestProgress =
      shadeProgressRafRef.current !== null
        ? pendingShadeProgressRef.current
        : shadeProgress;

    cancelShadeProgressRaf();

    if (latestProgress >= 0.35) {
      openShade();
    } else {
      closeShade();
    }
  };

  const stopPropagation = (event: PointerEvent<HTMLElement>) => {
    event.stopPropagation();
  };

  const shadeVisible = shadeOpen || shadeProgress > 0;
  const query = searchFilter.trim().toLowerCase();
  const visibleApps = query
    ? GRID_APPS.filter((app) => app.label.toLowerCase().includes(query))
    : GRID_APPS;

  const currentApp = activeApp ? PARODY_APPS[activeApp] : null;
  const activeReply =
    currentApp && actionStep > 0
      ? currentApp.actionResponses[
          (actionStep - 1) % currentApp.actionResponses.length
        ]
      : null;

  const appThemeClass = activeApp ? styles[`theme_${activeApp}`] : "";

  const handleQuickSetting = (
    id: "internet" | "flashlight" | "modes" | "bluetooth" | "airplane" | "share"
  ) => {
    switch (id) {
      case "internet":
        if (airplaneMode) setAirplaneMode(false);
        setWifi((current) => !current);
        break;
      case "flashlight":
        setFlashlight((current) => !current);
        break;
      case "modes":
        setDoNotDisturb((current) => !current);
        break;
      case "bluetooth":
        setBluetooth((current) => !current);
        break;
      case "airplane":
        setAirplaneMode((current) => !current);
        break;
      case "share":
        triggerCamera();
        break;
    }
  };

  const quickSettingsItems = useMemo<QuickSettingItem[]>(() => [
    {
      id: "internet",
      title: "Internet",
      sub: airplaneMode
        ? "Airplane on"
        : wifi
          ? "HomeWiFi-5G"
          : "Disconnected",
      icon: "⌁",
      active: wifi && !airplaneMode,
    },
    {
      id: "flashlight",
      title: "Flashlight",
      sub: flashlight ? "BG beam on" : "Off",
      icon: "☀",
      active: flashlight,
    },
    {
      id: "modes",
      title: "Modes",
      sub: doNotDisturb ? "Quiet on" : "Normal",
      icon: "−",
      active: doNotDisturb,
    },
    {
      id: "bluetooth",
      title: "Bluetooth",
      sub: bluetooth ? "Pixel Buds" : "Off",
      icon: "ᛒ",
      active: bluetooth,
    },
    {
      id: "airplane",
      title: "Airplane",
      sub: airplaneMode ? "On" : "Off",
      icon: "✈",
      active: airplaneMode,
    },
    {
      id: "share",
      title: "Quick Share",
      sub: "Nearby",
      icon: "◉",
      active: false,
    },
  ], [airplaneMode, bluetooth, doNotDisturb, flashlight, wifi]);

  return (
    <div className={styles.phone}>
      <div
        ref={screenRef}
        className={`${styles.screen} ${cameraFlash ? styles.cameraFlash : ""}`}
        onWheel={handleWheel}
        onPointerDown={handleScreenPointerDown}
        onPointerMove={handleScreenPointerMove}
        onPointerUp={finishShadeDrag}
        onPointerCancel={finishShadeDrag}
      >
        {/* Blurred lockscreen wallpaper once unlocked */}
        <div
          className={`${styles.blurredWallpaperLayer} ${
            unlocked ? styles.blurredWallpaperActive : ""
          }`}
          aria-hidden="true"
        />

        <div className={styles.dynamicIsland} />

        <div className={styles.statusBar}>
          <span className={styles.carrier}>Naman</span>

          <div className={styles.statusIcons}>
            {flashlight && (
              <span className={styles.flashlightBadge} title="Torch beaming">
                ☀
              </span>
            )}
            <span title={wifi && !airplaneMode ? "Wi-Fi On" : "Wi-Fi Off"}>
              {wifi && !airplaneMode ? "●" : "○"}
            </span>
            <span title={bluetooth ? "Bluetooth On" : "Bluetooth Off"}>
              {bluetooth ? "●" : "○"}
            </span>
            <span>▰</span>
          </div>
        </div>

        {!unlocked ? (
          <>
            <div className={styles.lockScreenClock}>
              <div className={styles.time}>
                <span className={styles.hour}>{hour}</span>
                <span className={styles.minute}>{minute}</span>
              </div>

              <div className={styles.date}>{date}</div>
              <div className={styles.weather}>28° · Mostly clear</div>
            </div>

            <FingerprintScanner onUnlock={handleUnlock} />

            <div className={styles.bottomControls}>
              <button
                type="button"
                className={`${styles.shortcut} ${
                  flashlight ? styles.shortcutActive : ""
                }`}
                aria-pressed={flashlight}
                onPointerDown={stopPropagation}
                onClick={(event) => {
                  event.stopPropagation();
                  setFlashlight((current) => !current);
                }}
                aria-label="Flashlight"
              >
                🔦
              </button>

              <button
                type="button"
                className={styles.shortcut}
                onPointerDown={stopPropagation}
                onClick={(event) => {
                  event.stopPropagation();
                  triggerCamera();
                }}
                aria-label="Camera"
              >
                ◉
              </button>
            </div>
          </>
        ) : (
          <div className={styles.homeScreen} onPointerDown={stopPropagation}>
            {/* Top M3 Widgets: Pixel Buds + Weather */}
            <div className={styles.widgetRow}>
              <button
                type="button"
                className={styles.m3WidgetCard}
                onClick={(e) => launchAppFromElement("spootify", e.currentTarget)}
              >
                <div className={styles.widgetTopLabel}>Pixel Buds</div>
                <div className={styles.widgetBudsVisual}>
                  <span className={styles.budPill} />
                  <span className={styles.budPill} />
                </div>
                <div className={styles.widgetBottomRow}>
                  <span>Connected</span>
                  <span className={styles.widgetBold}>84%</span>
                </div>
              </button>

              <button
                type="button"
                className={styles.m3WidgetCard}
                onClick={(e) => launchAppFromElement("mapz", e.currentTarget)}
              >
                <div className={styles.widgetTopLabel}>Partly cloudy</div>
                <div className={styles.widgetTemp}>28°</div>
                <div className={styles.widgetBottomRow}>
                  <span>H:31° L:19°</span>
                  <span className={styles.widgetBold}>☀</span>
                </div>
              </button>
            </div>

            {/* M3 Search Pill */}
            <div className={styles.m3SearchPill}>
              <span className={styles.searchIcon}>🔍</span>
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                onPointerDown={stopPropagation}
                placeholder="Search apps..."
                aria-label="Search apps"
                className={styles.searchInput}
              />
              {searchFilter && (
                <button
                  type="button"
                  onClick={() => setSearchFilter("")}
                  className={styles.clearSearchBtn}
                  aria-label="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            {/* 4-Column M3 Expressive Circle Grid */}
            <div className={styles.m3AppGrid}>
              {visibleApps.map((app) => (
                <button
                  key={app.id}
                  type="button"
                  className={styles.m3AppSlot}
                  onClick={(e) => launchAppFromElement(app.id, e.currentTarget)}
                >
                  <span
                    className={`${styles.m3AppCircle} ${
                      app.petrol ? styles.m3AppCirclePetrol : ""
                    }`}
                  >
                    <ParodyLogo id={app.id} />
                  </span>
                  <span className={styles.m3AppLabel}>{app.label}</span>
                </button>
              ))}

              <button
                type="button"
                className={styles.m3AppSlot}
                onClick={() => setFlashlight((v) => !v)}
              >
                <span
                  className={`${styles.m3AppCircle} ${
                    flashlight ? styles.m3AppCirclePetrol : ""
                  }`}
                >
                  <span className={styles.torchGlyph}>☀</span>
                </span>
                <span className={styles.m3AppLabel}>
                  {flashlight ? "Torch On" : "Torch"}
                </span>
              </button>

              <button
                type="button"
                className={styles.m3AppSlot}
                onClick={triggerCamera}
              >
                <span className={styles.m3AppCircle}>
                  <ParodyLogo id="instaslam" />
                </span>
                <span className={styles.m3AppLabel}>Camra</span>
              </button>
            </div>

            {/* Bottom M3 Dock */}
            <div className={styles.m3Dock}>
              <button
                type="button"
                className={`${styles.dockIconBtn} ${styles.dockIconPetrol}`}
                onClick={(e) => launchAppFromElement("ubr", e.currentTarget)}
                aria-label="Open Ubr"
              >
                <ParodyLogo id="ubr" />
              </button>
              <button
                type="button"
                className={styles.dockIconBtn}
                onClick={(e) =>
                  launchAppFromElement("instaslam", e.currentTarget)
                }
                aria-label="Open Instaslam"
              >
                <ParodyLogo id="instaslam" />
              </button>
              <button
                type="button"
                className={styles.dockIconBtn}
                onClick={(e) => launchAppFromElement("spootify", e.currentTarget)}
                aria-label="Open Spootify"
              >
                <ParodyLogo id="spootify" />
              </button>
              <button
                type="button"
                className={styles.dockIconBtn}
                onClick={handleLock}
                aria-label="Lock phone"
              >
                <span className={styles.lockGlyph}>⏻</span>
              </button>
            </div>

            {/* CIRCULAR EXPANDING PARODY APP SURFACE WITH DISTINCT PER-APP UI */}
            {activeApp && currentApp && (
              <div
                className={`${styles.circularAppOverlay} ${appThemeClass} ${
                  appExpanded ? styles.circularAppExpanded : ""
                }`}
                style={
                  {
                    "--expand-x": `${origin.xPct}%`,
                    "--expand-y": `${origin.yPct}%`,
                  } as CSSProperties
                }
              >
                <div className={styles.appSurfaceTop}>
                  <div className={styles.appSurfaceIdentity}>
                    <span className={styles.appSurfaceLogo}>
                      <ParodyLogo id={activeApp} />
                    </span>
                    <div>
                      <div className={styles.appSurfaceName}>
                        {currentApp.name}
                      </div>
                      <div className={styles.appSurfaceBadge}>
                        {currentApp.badge}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    className={styles.appCloseCircle}
                    onClick={dismissAppToCircle}
                    aria-label={`Close ${currentApp.name}`}
                  >
                    ×
                  </button>
                </div>

                <div className={styles.appStripBar}>
                  <span>{currentApp.metaLeft}</span>
                  <span>{currentApp.metaRight}</span>
                </div>

                <div className={styles.appSurfaceCard}>
                  <div className={styles.appSurfaceHeadline}>
                    {currentApp.cardTitle}
                  </div>
                  <p className={styles.appSurfaceSubline}>
                    {currentApp.cardBody}
                  </p>
                </div>

                <div className={styles.appNudgeCard}>
                  <div className={styles.appNudgeLabel}>
                    {currentApp.nudgeLabel}
                  </div>
                  <div className={styles.appNudgeText}>
                    {currentApp.nudgeText}
                  </div>
                </div>

                {activeReply && (
                  <div className={styles.appSurfaceNotice}>{activeReply}</div>
                )}

                <button
                  type="button"
                  className={styles.appSurfacePrimaryBtn}
                  onClick={() => setActionStep((s) => s + 1)}
                >
                  {currentApp.actionLabel}
                </button>
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          className={styles.homeIndicatorButton}
          aria-label={unlocked ? "Lock phone" : "Open quick settings"}
          onPointerDown={stopPropagation}
          onClick={(event) => {
            event.stopPropagation();
            if (activeApp) {
              dismissAppToCircle();
            } else if (unlocked) {
              handleLock();
            } else {
              openShade();
            }
          }}
        >
          <span className={styles.homeIndicator} />
        </button>

        {/* ACTION CENTER — SLATE / PETROL + PARODY NOTIFICATIONS */}
        <div
          className={`${styles.notificationShade} ${
            shadeOpen ? styles.notificationShadeOpen : ""
          }`}
          aria-hidden={!shadeVisible}
          style={{
            transform: `translateY(${(shadeProgress - 1) * 100}%)`,
            pointerEvents: shadeVisible ? "auto" : "none",
            transition: shadeDragging
              ? "none"
              : "transform 0.38s cubic-bezier(0.38, 1.21, 0.22, 1.00)",
          }}
          onPointerDown={handleShadePointerDown}
          onPointerMove={handleShadePointerMove}
          onPointerUp={finishShadeDrag}
          onPointerCancel={finishShadeDrag}
        >
          <div className={styles.shadeTopBar}>
            <div>
              <div className={styles.shadeTime}>
                {hour}:{minute}
              </div>
              <div className={styles.shadeDate}>{date}</div>
            </div>

            <button
              type="button"
              className={styles.shadeClose}
              tabIndex={shadeVisible ? 0 : -1}
              onPointerDown={stopPropagation}
              onClick={(event) => {
                event.stopPropagation();
                closeShade();
              }}
              aria-label="Close action center"
            >
              ×
            </button>
          </div>

          <div className={styles.brightnessRow} onPointerDown={stopPropagation}>
            <div
              className={styles.brightnessActiveFill}
              style={{ width: `${Math.max(24, brightness)}%` }}
            >
              <span className={styles.brightnessSun}>☀</span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={brightness}
              aria-label="Brightness"
              onPointerDown={stopPropagation}
              onChange={(e) => setBrightness(Number(e.target.value))}
              className={styles.brightnessRange}
            />
          </div>

          <div className={styles.quickSettings}>
            {quickSettingsItems.map((item) => (
              <button
                key={item.id}
                type="button"
                tabIndex={shadeVisible ? 0 : -1}
                aria-pressed={item.active}
                className={`${styles.quickSetting} ${
                  item.active
                    ? styles.quickSettingPetrol
                    : styles.quickSettingSlate
                }`}
                onPointerDown={stopPropagation}
                onClick={(event) => {
                  event.stopPropagation();
                  handleQuickSetting(item.id);
                }}
              >
                <span className={styles.quickSettingIcon}>{item.icon}</span>
                <span className={styles.quickSettingText}>
                  <span className={styles.quickSettingTitle}>{item.title}</span>
                  <span className={styles.quickSettingSub}>{item.sub}</span>
                </span>
              </button>
            ))}
          </div>

          <div className={styles.notifSectionHeader}>
            <span>Notifications</span>
            <button
              type="button"
              className={styles.notifClearBtn}
              onPointerDown={stopPropagation}
              onClick={(e) => {
                e.stopPropagation();
                setClearedNotifs((v) => !v);
              }}
            >
              {clearedNotifs ? "Restore" : "Clear all"}
            </button>
          </div>

          {!clearedNotifs ? (
            <div className={styles.notifStack}>
              {PARODY_NOTIFICATIONS.map((notif) => (
                <div key={notif.meta} className={styles.notifCard}>
                  <div className={styles.notifMeta}>{notif.meta}</div>
                  <div className={styles.notifTitle}>{notif.title}</div>
                  <div className={styles.notifBody}>{notif.body}</div>
                </div>
              ))}
            </div>
          ) : (
            <div className={styles.notifEmpty}>No notifications</div>
          )}

          <div className={styles.shadeHandle} />
        </div>
      </div>
    </div>
  );
}
