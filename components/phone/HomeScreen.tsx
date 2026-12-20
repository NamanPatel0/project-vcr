"use client";

import { memo } from "react";

import {
  CameraIcon,
  CloseIcon,
  FlashlightIcon,
  ParodyLogo,
  PowerIcon,
  SearchIcon,
  SunIcon,
} from "./icons";
import { GRID_APPS, type ParodyAppId } from "./phoneData";
import { prefetchParodyApp } from "./ParodyAppHost";
import styles from "./phone.module.css";

const APP_ICON_CLASS: Record<ParodyAppId, string> = {
  ubr: styles.icon_ubr,
  instaslam: styles.icon_instaslam,
  spootify: styles.icon_spootify,
  chroam: styles.icon_chroam,
  mapz: styles.icon_mapz,
  snaptalk: styles.icon_snaptalk,
};

interface HomeScreenProps {
  searchFilter: string;
  onSearchChange: (value: string) => void;
  onLaunchApp: (appId: ParodyAppId, el: HTMLElement) => void;
  flashlight: boolean;
  onToggleFlashlight: () => void;
  onTriggerCamera: () => void;
  onLock: () => void;
  inert?: boolean;
}

export default memo(function HomeScreen({
  searchFilter,
  onSearchChange,
  onLaunchApp,
  flashlight,
  onToggleFlashlight,
  onTriggerCamera,
  onLock,
  inert = false,
}: HomeScreenProps) {
  const query = searchFilter.trim().toLowerCase();
  const matches = (label: string) =>
    query.length === 0 || label.toLowerCase().includes(query);

  const visibleApps = GRID_APPS.filter((app) => matches(app.label));
  const showTorch = matches("Torch");
  const showCamra = matches("Camra");
  const hasAny = visibleApps.length > 0 || showTorch || showCamra;

  return (
    <div className={styles.homeScreen} inert={inert || undefined}>
      {/* At-a-glance widgets — same jokes, lighter glass surfaces */}
      <div className={styles.glanceRow}>
        <button
          type="button"
          className={styles.glanceCard}
          onPointerEnter={() => prefetchParodyApp("spootify")}
          onFocus={() => prefetchParodyApp("spootify")}
          onClick={(event) => onLaunchApp("spootify", event.currentTarget)}
        >
          <span className={styles.glanceLabel}>Pixel Buds</span>
          <span className={styles.budsVisual} aria-hidden="true">
            <span className={styles.budPill} />
            <span className={styles.budPill} />
          </span>
          <span className={styles.glanceFoot}>
            <span>Connected</span>
            <span className={styles.glanceStrong}>84%</span>
          </span>
        </button>

        <button
          type="button"
          className={styles.glanceCard}
          onPointerEnter={() => prefetchParodyApp("mapz")}
          onFocus={() => prefetchParodyApp("mapz")}
          onClick={(event) => onLaunchApp("mapz", event.currentTarget)}
        >
          <span className={styles.glanceLabel}>Partly cloudy</span>
          <span className={styles.glanceTemp}>28°</span>
          <span className={styles.glanceFoot}>
            <span>H:31° L:19°</span>
            <SunIcon className={styles.glanceSun} />
          </span>
        </button>
      </div>

      {/* One clean 4×2 grid — no duplicated dock icons */}
      <div className={styles.appGrid}>
        {visibleApps.map((app) => (
          <button
            key={app.id}
            type="button"
            className={styles.appTile}
            onPointerEnter={() => prefetchParodyApp(app.id)}
            onFocus={() => prefetchParodyApp(app.id)}
            onClick={(event) => onLaunchApp(app.id, event.currentTarget)}
            aria-label={`Open ${app.label}`}
          >
            <span
              className={`${styles.appIcon} ${APP_ICON_CLASS[app.id]}`}
            >
              <ParodyLogo id={app.id} />
            </span>
            <span className={styles.appLabel}>{app.label}</span>
          </button>
        ))}

        {showTorch && (
          <button
            type="button"
            className={styles.appTile}
            onClick={onToggleFlashlight}
            aria-pressed={flashlight}
            aria-label={flashlight ? "Turn torch off" : "Turn torch on"}
          >
            <span
              className={`${styles.appIcon} ${styles.icon_torch} ${
                flashlight ? styles.icon_torchOn : ""
              }`}
            >
              <FlashlightIcon />
            </span>
            <span className={styles.appLabel}>
              {flashlight ? "Torch On" : "Torch"}
            </span>
          </button>
        )}

        {showCamra && (
          <button
            type="button"
            className={styles.appTile}
            onClick={onTriggerCamera}
            aria-label="Camra: take a photo"
          >
            <span className={`${styles.appIcon} ${styles.icon_camra}`}>
              <CameraIcon />
            </span>
            <span className={styles.appLabel}>Camra</span>
          </button>
        )}

        {!hasAny && <p className={styles.emptyApps}>No apps found</p>}
      </div>

      {/* Pixel-style bottom search pill + lock button */}
      <div className={styles.homeBottom}>
        <div className={styles.searchPill}>
          <SearchIcon className={styles.searchIcon} />
          <input
            type="text"
            value={searchFilter}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search apps..."
            aria-label="Search apps"
            className={styles.searchInput}
          />
          {searchFilter && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className={styles.clearSearchBtn}
              aria-label="Clear search"
            >
              <CloseIcon />
            </button>
          )}
        </div>

        <button
          type="button"
          className={styles.lockBtn}
          onClick={onLock}
          aria-label="Lock phone"
        >
          <PowerIcon />
        </button>
      </div>
    </div>
  );
});
