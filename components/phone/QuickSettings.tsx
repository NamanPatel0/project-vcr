"use client";

import {
  memo,
  type PointerEvent,
  type ReactNode,
} from "react";

import {
  AirplaneIcon,
  BluetoothIcon,
  CloseIcon,
  FlashlightIcon,
  ModesIcon,
  QuickShareIcon,
  SunIcon,
  WifiIcon,
} from "./icons";
import {
  PARODY_NOTIFICATIONS,
  type QuickSettingId,
} from "./phoneData";
import styles from "./phone.module.css";

interface QuickSettingsProps {
  hour: string;
  minute: string;
  date: string;
  visible: boolean;
  open: boolean;
  progress: number;
  dragging: boolean;
  onClose: () => void;
  onGripPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onGripPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onGripPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  brightness: number;
  onBrightnessChange: (value: number) => void;
  wifi: boolean;
  bluetooth: boolean;
  doNotDisturb: boolean;
  airplaneMode: boolean;
  flashlight: boolean;
  onQuickSetting: (id: QuickSettingId) => void;
  clearedNotifs: boolean;
  onToggleClearedNotifs: () => void;
}

interface QuickTile {
  id: QuickSettingId;
  title: string;
  sub: string;
  icon: ReactNode;
  active: boolean;
}

export default memo(function QuickSettings({
  hour,
  minute,
  date,
  visible,
  open,
  progress,
  dragging,
  onClose,
  onGripPointerDown,
  onGripPointerMove,
  onGripPointerUp,
  brightness,
  onBrightnessChange,
  wifi,
  bluetooth,
  doNotDisturb,
  airplaneMode,
  flashlight,
  onQuickSetting,
  clearedNotifs,
  onToggleClearedNotifs,
}: QuickSettingsProps) {
  const tabIndex = visible ? 0 : -1;

  const tiles: QuickTile[] = [
    {
      id: "internet",
      title: "Internet",
      sub: airplaneMode
        ? "Airplane on"
        : wifi
          ? "HomeWiFi-5G"
          : "Disconnected",
      icon: <WifiIcon />,
      active: wifi && !airplaneMode,
    },
    {
      id: "flashlight",
      title: "Flashlight",
      sub: flashlight ? "BG beam on" : "Off",
      icon: <FlashlightIcon />,
      active: flashlight,
    },
    {
      id: "modes",
      title: "Modes",
      sub: doNotDisturb ? "Quiet on" : "Normal",
      icon: <ModesIcon />,
      active: doNotDisturb,
    },
    {
      id: "bluetooth",
      title: "Bluetooth",
      sub: bluetooth ? "Pixel Buds" : "Off",
      icon: <BluetoothIcon />,
      active: bluetooth,
    },
    {
      id: "airplane",
      title: "Airplane",
      sub: airplaneMode ? "On" : "Off",
      icon: <AirplaneIcon />,
      active: airplaneMode,
    },
    {
      id: "share",
      title: "Quick Share",
      sub: "Nearby",
      icon: <QuickShareIcon />,
      active: false,
    },
  ];

  return (
    <div
      data-shade=""
      className={`${styles.shade} ${open ? styles.shadeOpen : ""} ${
        visible ? styles.shadeVisible : ""
      } ${dragging ? styles.shadeDragging : ""}`}
      aria-hidden={!visible}
      role="dialog"
      aria-label="Quick settings and notifications"
      style={{
        transform: `translateY(${(progress - 1) * 100}%)`,
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <div
        className={styles.shadeGrip}
        aria-hidden="true"
        onPointerDown={onGripPointerDown}
        onPointerMove={onGripPointerMove}
        onPointerUp={onGripPointerUp}
        onPointerCancel={onGripPointerUp}
      >
        <span className={styles.shadeHandle} />
      </div>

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
          tabIndex={tabIndex}
          onClick={onClose}
          aria-label="Close action center"
        >
          <CloseIcon />
        </button>
      </div>

      {/* Brightness */}
      <div className={styles.brightnessRow}>
        <div
          className={styles.brightnessFill}
          style={{ width: `${Math.max(24, brightness)}%` }}
          aria-hidden="true"
        >
          <SunIcon className={styles.brightnessSun} />
        </div>
        <input
          type="range"
          min={15}
          max={100}
          value={brightness}
          tabIndex={tabIndex}
          aria-label="Brightness"
          onChange={(event) => onBrightnessChange(Number(event.target.value))}
          className={styles.brightnessRange}
        />
      </div>

      {/* Pixel-style tonal quick setting pills */}
      <div className={styles.quickGrid}>
        {tiles.map((tile) => (
          <button
            key={tile.id}
            type="button"
            tabIndex={tabIndex}
            aria-pressed={tile.active}
            className={`${styles.qsTile} ${
              tile.active ? styles.qsTileActive : ""
            }`}
            onClick={() => onQuickSetting(tile.id)}
          >
            <span className={styles.qsIcon}>{tile.icon}</span>
            <span className={styles.qsText}>
              <span className={styles.qsTitle}>{tile.title}</span>
              <span className={styles.qsSub}>{tile.sub}</span>
            </span>
          </button>
        ))}
      </div>

      <div className={styles.notifHeader}>
        <span>Notifications</span>
        <button
          type="button"
          className={styles.notifClearBtn}
          tabIndex={tabIndex}
          onClick={onToggleClearedNotifs}
        >
          {clearedNotifs ? "Restore" : "Clear all"}
        </button>
      </div>

      {!clearedNotifs ? (
        <div className={styles.notifList}>
          {PARODY_NOTIFICATIONS.map((notif) => (
            <article key={notif.meta} className={styles.notifCard}>
              <div className={styles.notifMeta}>{notif.meta}</div>
              <div className={styles.notifTitle}>{notif.title}</div>
              <div className={styles.notifBody}>{notif.body}</div>
            </article>
          ))}
        </div>
      ) : (
        <div className={styles.notifEmpty}>No notifications</div>
      )}
    </div>
  );
});
