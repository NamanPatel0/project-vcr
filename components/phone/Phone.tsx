"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type PointerEvent,
  type WheelEvent,
} from "react";

import HomeScreen from "./HomeScreen";
import {
  BatteryIcon,
  BluetoothIcon,
  FlashlightIcon,
  WifiIcon,
} from "./icons";
import LockScreen from "./LockScreen";
import ParodyAppHost, {
  prefetchParodyApp,
  type OriginPoint,
} from "./ParodyAppHost";
import {
  LIGHT_SURFACE_APPS,
  type ParodyAppId,
  type QuickSettingId,
} from "./phoneData";
import QuickSettings from "./QuickSettings";
import styles from "./phone.module.css";

const APP_CLOSE_TRANSITION_MS = 360;

interface PhoneProps {
  flashlight?: boolean;
  onFlashlightChange?: (next: boolean) => void;
}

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

  const setFlashlight = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const resolved =
        typeof next === "function" ? next(flashlightRef.current) : next;
      flashlightRef.current = resolved;
      if (controlledFlashlight === undefined) {
        setInternalFlashlight(resolved);
      }
      onFlashlightChange?.(resolved);
    },
    [controlledFlashlight, onFlashlightChange]
  );

  const toggleFlashlight = useCallback(() => {
    setFlashlight((current) => !current);
  }, [setFlashlight]);

  const screenRef = useRef<HTMLDivElement | null>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);
  const cameraTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const launchRafRef = useRef<number | null>(null);
  const shadeProgressRafRef = useRef<number | null>(null);
  const pendingShadeProgressRef = useRef(0);
  const shadeDraggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartProgressRef = useRef(0);
  const shadeDragDistanceRef = useRef(260);

  useEffect(() => {
    return () => {
      if (cameraTimerRef.current !== null) {
        window.clearTimeout(cameraTimerRef.current);
        cameraTimerRef.current = null;
      }
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      if (launchRafRef.current !== null) {
        window.cancelAnimationFrame(launchRafRef.current);
        launchRafRef.current = null;
      }
      if (shadeProgressRafRef.current !== null) {
        window.cancelAnimationFrame(shadeProgressRafRef.current);
        shadeProgressRafRef.current = null;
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

  /* ---------------- Shade / quick settings motion ---------------- */

  const cancelShadeProgressRaf = useCallback(() => {
    if (shadeProgressRafRef.current !== null) {
      window.cancelAnimationFrame(shadeProgressRafRef.current);
      shadeProgressRafRef.current = null;
    }
  }, []);

  /**
   * Drag moves can fire several times per frame. Keep only the latest value
   * and commit it on the next animation frame so a drag does not re-render
   * the whole phone more than once per frame.
   */
  const queueShadeProgress = useCallback((next: number) => {
    pendingShadeProgressRef.current = next;
    if (shadeProgressRafRef.current !== null) return;

    shadeProgressRafRef.current = window.requestAnimationFrame(() => {
      shadeProgressRafRef.current = null;
      setShadeProgress(pendingShadeProgressRef.current);
    });
  }, []);

  const openShade = useCallback(() => {
    cancelShadeProgressRaf();
    pendingShadeProgressRef.current = 1;
    setShadeOpen(true);
    setShadeProgress(1);
  }, [cancelShadeProgressRaf]);

  const closeShade = useCallback(() => {
    cancelShadeProgressRaf();
    pendingShadeProgressRef.current = 0;
    setShadeOpen(false);
    setShadeProgress(0);
  }, [cancelShadeProgressRaf]);

  const beginShadeDrag = useCallback((event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const screenHeight =
      screenRef.current?.getBoundingClientRect().height ?? 640;
    shadeDragDistanceRef.current = Math.max(120, screenHeight * 0.4);
    dragStartYRef.current = event.clientY;
    dragStartProgressRef.current = pendingShadeProgressRef.current;
    shadeDraggingRef.current = true;
    setShadeDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }, []);

  const moveShadeDrag = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!shadeDraggingRef.current) return;

      const distance = event.clientY - dragStartYRef.current;
      const next = Math.max(
        0,
        Math.min(
          1,
          dragStartProgressRef.current +
            distance / shadeDragDistanceRef.current
        )
      );
      queueShadeProgress(next);
    },
    [queueShadeProgress]
  );

  const endShadeDrag = useCallback(() => {
    if (!shadeDraggingRef.current) return;

    shadeDraggingRef.current = false;
    setShadeDragging(false);

    if (pendingShadeProgressRef.current >= 0.35) {
      openShade();
    } else {
      closeShade();
    }
  }, [closeShade, openShade]);

  /* ---------------- App launch / dismiss ---------------- */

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

  const launchAppFromElement = useCallback(
    (appId: ParodyAppId, el: HTMLElement | null) => {
      clearCloseTimer();
      cancelLaunchRaf();
      prefetchParodyApp(appId);
      lastTriggerRef.current = el;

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

      setActiveApp(appId);
      setAppExpanded(false);

      launchRafRef.current = window.requestAnimationFrame(() => {
        launchRafRef.current = window.requestAnimationFrame(() => {
          setAppExpanded(true);
          launchRafRef.current = null;
        });
      });
    },
    [cancelLaunchRaf, clearCloseTimer]
  );

  const dismissApp = useCallback(() => {
    const active = document.activeElement;
    const restoreFocus =
      active instanceof HTMLElement && active.closest("[data-app]")
        ? lastTriggerRef.current
        : null;

    cancelLaunchRaf();
    setAppExpanded(false);
    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setActiveApp(null);
      if (restoreFocus?.isConnected) {
        window.requestAnimationFrame(() => {
          restoreFocus.focus({ preventScroll: true });
        });
      }
    }, APP_CLOSE_TRANSITION_MS);
  }, [cancelLaunchRaf, clearCloseTimer]);

  const handleUnlock = useCallback(() => {
    cancelLaunchRaf();
    clearCloseTimer();
    setUnlocked(true);
    setActiveApp(null);
    setAppExpanded(false);
  }, [cancelLaunchRaf, clearCloseTimer]);

  const handleLock = useCallback(() => {
    cancelLaunchRaf();
    clearCloseTimer();
    setUnlocked(false);
    setActiveApp(null);
    setAppExpanded(false);
    setSearchFilter("");
    closeShade();
  }, [cancelLaunchRaf, clearCloseTimer, closeShade]);

  /* ---------------- Small hardware behaviors ---------------- */

  const triggerCamera = useCallback(() => {
    if (cameraTimerRef.current !== null) {
      window.clearTimeout(cameraTimerRef.current);
      cameraTimerRef.current = null;
    }
    setCameraFlash(true);
    cameraTimerRef.current = window.setTimeout(() => {
      setCameraFlash(false);
      cameraTimerRef.current = null;
    }, 220);
  }, []);

  const handleWheel = useCallback(
    (event: WheelEvent<HTMLDivElement>) => {
      if (shadeOpen) {
        if (event.deltaY < -15) {
          const target = event.target as HTMLElement | null;
          const scroller = target?.closest<HTMLElement>("[data-shade]");
          // Let the shade scroll its own content before wheel-up closes it.
          if (scroller && scroller.scrollTop > 0) return;
          closeShade();
        }
        return;
      }
      if (activeApp) return;
      if (event.deltaY > 15) openShade();
    },
    [activeApp, closeShade, openShade, shadeOpen]
  );

  const handleQuickSetting = useCallback(
    (id: QuickSettingId) => {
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
    },
    [airplaneMode, setFlashlight, triggerCamera]
  );

  const toggleClearedNotifs = useCallback(() => {
    setClearedNotifs((value) => !value);
  }, []);

  useEffect(() => {
    if (!activeApp) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") dismissApp();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeApp, dismissApp]);

  /* ---------------- Derived view state ---------------- */

  const shadeVisible = shadeOpen || shadeProgress > 0;
  const lightSurfaceApp =
    activeApp !== null && LIGHT_SURFACE_APPS.has(activeApp);

  const handleHomeIndicator = useCallback(() => {
    if (activeApp) {
      dismissApp();
    } else if (unlocked) {
      handleLock();
    } else {
      openShade();
    }
  }, [activeApp, dismissApp, handleLock, openShade, unlocked]);

  const homeIndicatorLabel = activeApp
    ? "Close app"
    : unlocked
      ? "Lock phone"
      : "Open quick settings";

  // Brightness 15–100 maps to a subtle black dim over the whole screen. The
  // default 65 stays nearly untouched (6%) so the first paint matches the
  // original screen; the lower half ramps to 40% at the 15 floor.
  const screenDimOpacity = Math.max(
    0,
    Math.min(
      0.4,
      brightness >= 65
        ? ((100 - brightness) / 35) * 0.06
        : 0.06 + ((65 - brightness) / 50) * 0.34
    )
  );

  return (
    <div className={styles.phone}>
      <div className={styles.hardwareKeys} aria-hidden="true">
        <span className={styles.keyPower} />
        <span className={styles.keyVolume} />
      </div>

      <div ref={screenRef} className={styles.screen} onWheel={handleWheel}>
        {/* Blurred lockscreen wallpaper once unlocked */}
        <div
          className={`${styles.blurredWallpaperLayer} ${
            unlocked ? styles.blurredWallpaperActive : ""
          }`}
          aria-hidden="true"
        />

        {!unlocked ? (
          <LockScreen
            hour={hour}
            minute={minute}
            date={date}
            flashlight={flashlight}
            onUnlock={handleUnlock}
            onToggleFlashlight={toggleFlashlight}
            onCamera={triggerCamera}
          />
        ) : (
          <HomeScreen
            searchFilter={searchFilter}
            onSearchChange={setSearchFilter}
            onLaunchApp={launchAppFromElement}
            flashlight={flashlight}
            onToggleFlashlight={toggleFlashlight}
            onTriggerCamera={triggerCamera}
            onLock={handleLock}
            inert={activeApp !== null}
          />
        )}

        {/* Pull-down gesture target for the quick settings shade */}
        {!activeApp && (
          <div
            className={styles.shadePullZone}
            aria-hidden="true"
            onPointerDown={beginShadeDrag}
            onPointerMove={moveShadeDrag}
            onPointerUp={endShadeDrag}
            onPointerCancel={endShadeDrag}
          />
        )}

        {activeApp && (
          <ParodyAppHost
            appId={activeApp}
            expanded={appExpanded}
            origin={origin}
            onClose={dismissApp}
          />
        )}

        <button
          type="button"
          className={styles.homeIndicatorButton}
          aria-label={homeIndicatorLabel}
          onClick={handleHomeIndicator}
        >
          <span
            className={`${styles.homeIndicator} ${
              lightSurfaceApp ? styles.homeIndicatorDark : ""
            }`}
          />
        </button>

        <QuickSettings
          hour={hour}
          minute={minute}
          date={date}
          visible={shadeVisible}
          open={shadeOpen}
          progress={shadeProgress}
          dragging={shadeDragging}
          onClose={closeShade}
          onGripPointerDown={beginShadeDrag}
          onGripPointerMove={moveShadeDrag}
          onGripPointerUp={endShadeDrag}
          brightness={brightness}
          onBrightnessChange={setBrightness}
          wifi={wifi}
          bluetooth={bluetooth}
          doNotDisturb={doNotDisturb}
          airplaneMode={airplaneMode}
          flashlight={flashlight}
          onQuickSetting={handleQuickSetting}
          clearedNotifs={clearedNotifs}
          onToggleClearedNotifs={toggleClearedNotifs}
        />

        <div
          className={`${styles.statusBar} ${
            lightSurfaceApp ? styles.statusOnLight : ""
          }`}
        >
          <span className={styles.statusCarrier}>Naman</span>

          <div className={styles.statusIcons}>
            {flashlight && (
              <span className={styles.statusTorch} title="Torch beaming">
                <FlashlightIcon className={styles.statusIcon} />
              </span>
            )}
            <span
              title={wifi && !airplaneMode ? "Wi-Fi On" : "Wi-Fi Off"}
              className={
                wifi && !airplaneMode ? styles.statusOn : styles.statusOff
              }
            >
              <WifiIcon className={styles.statusIcon} />
            </span>
            <span
              title={bluetooth ? "Bluetooth On" : "Bluetooth Off"}
              className={bluetooth ? styles.statusOn : styles.statusOff}
            >
              <BluetoothIcon className={styles.statusIcon} />
            </span>
            <BatteryIcon className={styles.statusBattery} />
          </div>
        </div>

        <div className={styles.punchHole} aria-hidden="true" />

        {/* Brightness 15–100 maps to a subtle black dim over the screen */}
        <div
          className={styles.brightnessDim}
          style={{ opacity: screenDimOpacity }}
          aria-hidden="true"
        />

        <div
          className={`${styles.flashLayer} ${
            cameraFlash ? styles.flashLayerOn : ""
          }`}
          aria-hidden="true"
        />
      </div>
    </div>
  );
}
