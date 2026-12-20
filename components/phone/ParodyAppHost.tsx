"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, type ComponentType, type CSSProperties } from "react";

import { PARODY_APP_NAMES, type ParodyAppId } from "./phoneData";
import styles from "./phone.module.css";

export interface OriginPoint {
  xPct: number;
  yPct: number;
}

type ParodyAppComponent = ComponentType<{ onClose: () => void }>;
type ParodyAppModule = { default: ParodyAppComponent };
type ParodyAppLoader = () => Promise<ParodyAppModule>;

const APP_LOADERS: Record<ParodyAppId, ParodyAppLoader> = {
  ubr: () => import("./apps/UbrApp"),
  instaslam: () => import("./apps/InstaslamApp"),
  spootify: () => import("./apps/SpootifyApp"),
  chroam: () => import("./apps/ChroamApp"),
  mapz: () => import("./apps/MapzApp"),
  snaptalk: () => import("./apps/SnaptalkApp"),
};

// Cache the import promise so a hover prefetch and the actual dynamic render
// share one in-flight chunk request. Rejected loads are evicted so a retry can
// work after a transient network error.
const appLoads = new Map<ParodyAppId, Promise<ParodyAppModule>>();

function loadParodyApp(appId: ParodyAppId): Promise<ParodyAppModule> {
  const cached = appLoads.get(appId);
  if (cached) return cached;

  const pending = APP_LOADERS[appId]().catch((error: unknown) => {
    appLoads.delete(appId);
    throw error;
  });
  appLoads.set(appId, pending);
  return pending;
}

function createLazyApp(appId: ParodyAppId) {
  return dynamic(() => loadParodyApp(appId), {
    loading: () => (
      <div className={styles.appLoading} role="status">
        Opening {PARODY_APP_NAMES[appId]}…
      </div>
    ),
  });
}

const APP_COMPONENTS: Record<ParodyAppId, ParodyAppComponent> = {
  ubr: createLazyApp("ubr"),
  instaslam: createLazyApp("instaslam"),
  spootify: createLazyApp("spootify"),
  chroam: createLazyApp("chroam"),
  mapz: createLazyApp("mapz"),
  snaptalk: createLazyApp("snaptalk"),
};

/** Start fetching an app chunk on hover/focus/tap before the host mounts it. */
export function prefetchParodyApp(appId: ParodyAppId) {
  void loadParodyApp(appId).catch(() => undefined);
}

interface ParodyAppHostProps {
  appId: ParodyAppId;
  expanded: boolean;
  origin: OriginPoint;
  onClose: () => void;
}

export default function ParodyAppHost({
  appId,
  expanded,
  origin,
  onClose,
}: ParodyAppHostProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const App = APP_COMPONENTS[appId];

  useEffect(() => {
    if (!expanded) return;
    const frame = window.requestAnimationFrame(() => {
      dialogRef.current?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [expanded]);

  return (
    <div
      ref={dialogRef}
      className={`${styles.appHost} ${
        expanded ? styles.appHostExpanded : ""
      }`}
      data-app={appId}
      role="dialog"
      aria-modal="true"
      aria-label={`${PARODY_APP_NAMES[appId]} app`}
      tabIndex={-1}
      style={
        {
          "--expand-x": `${origin.xPct}%`,
          "--expand-y": `${origin.yPct}%`,
        } as CSSProperties
      }
    >
      <div className={styles.appFrame}>
        <App onClose={onClose} />
      </div>
    </div>
  );
}
