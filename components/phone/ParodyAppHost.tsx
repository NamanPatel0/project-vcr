"use client";

import type { CSSProperties } from "react";

import ChroamApp from "./apps/ChroamApp";
import InstaslamApp from "./apps/InstaslamApp";
import MapzApp from "./apps/MapzApp";
import SnaptalkApp from "./apps/SnaptalkApp";
import SpootifyApp from "./apps/SpootifyApp";
import UbrApp from "./apps/UbrApp";
import { PARODY_APP_NAMES, type ParodyAppId } from "./phoneData";
import styles from "./phone.module.css";

export interface OriginPoint {
  xPct: number;
  yPct: number;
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
  const renderApp = () => {
    switch (appId) {
      case "ubr":
        return <UbrApp onClose={onClose} />;
      case "instaslam":
        return <InstaslamApp onClose={onClose} />;
      case "spootify":
        return <SpootifyApp onClose={onClose} />;
      case "chroam":
        return <ChroamApp onClose={onClose} />;
      case "mapz":
        return <MapzApp onClose={onClose} />;
      case "snaptalk":
        return <SnaptalkApp onClose={onClose} />;
    }
  };

  return (
    <div
      className={`${styles.appHost} ${
        expanded ? styles.appHostExpanded : ""
      }`}
      data-app={appId}
      role="dialog"
      aria-modal="true"
      aria-label={`${PARODY_APP_NAMES[appId]} app`}
      style={
        {
          "--expand-x": `${origin.xPct}%`,
          "--expand-y": `${origin.yPct}%`,
        } as CSSProperties
      }
    >
      <div className={styles.appFrame}>{renderApp()}</div>
    </div>
  );
}
