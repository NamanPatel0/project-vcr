import type { ParodyAppId } from "./phoneData";

interface IconProps {
  className?: string;
}

function strokeProps(viewBox = "0 0 24 24") {
  return {
    viewBox,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
}

/* ------------------------------------------------------------------ */
/* Parody app logos — original glyphs kept so each parody stays recognizable */
/* ------------------------------------------------------------------ */

export function UbrLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="4" y="6" width="16" height="3" rx="1.5" fill="currentColor" />
      <path
        d="M7 13h7l3 3-3 3H7"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function InstaslamLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect
        x="4.5"
        y="4.5"
        width="15"
        height="15"
        rx="5"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <circle cx="12" cy="12" r="3.6" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="16.8" cy="7.2" r="1.3" fill="currentColor" />
    </svg>
  );
}

export function SpootifyLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M5.5 9.2c4.4-1.5 8.9-1.2 13 1"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M6.8 13c3.5-1.1 7-.9 10.2.8"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M8.2 16.6c2.6-.7 5.2-.5 7.5.6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ChroamLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="2.2" />
      <circle cx="12" cy="12" r="3.2" fill="currentColor" />
      <path
        d="M12 8.8h7.4M9.2 13.6L5.5 7.2M14.8 13.6l-3.7 6.4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function MapzLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M12 3.5a6.5 6.5 0 0 0-6.5 6.5c0 4.8 6.5 10.5 6.5 10.5S18.5 14.8 18.5 10a6.5 6.5 0 0 0-6.5-6.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.2" fill="currentColor" />
    </svg>
  );
}

export function SnaptalkLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path
        d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6.5a2.5 2.5 0 0 1-2.5 2.5H10l-3.5 3.5v-3.5H7.5A2.5 2.5 0 0 1 5 13V6.5Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="9.8" r="1.2" fill="currentColor" />
      <circle cx="14.5" cy="9.8" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function ParodyLogo({
  id,
  className,
}: {
  id: ParodyAppId;
  className?: string;
}) {
  switch (id) {
    case "ubr":
      return <UbrLogo className={className} />;
    case "instaslam":
      return <InstaslamLogo className={className} />;
    case "spootify":
      return <SpootifyLogo className={className} />;
    case "chroam":
      return <ChroamLogo className={className} />;
    case "mapz":
      return <MapzLogo className={className} />;
    case "snaptalk":
      return <SnaptalkLogo className={className} />;
  }
}

/* ------------------------------------------------------------------ */
/* Phone chrome + launcher icons (crisp SVG set, no mixed unicode glyphs) */
/* ------------------------------------------------------------------ */

export function CloseIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

export function SearchIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <circle cx="11" cy="11" r="6.4" />
      <path d="M15.8 15.8L20.4 20.4" />
    </svg>
  );
}

export function PowerIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M12 3.5v8" />
      <path d="M7.6 6.6a7.5 7.5 0 1 0 8.8 0" />
    </svg>
  );
}

export function FlashlightIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M8.6 3.6h6.8l-1.1 3.6v12.2a1.4 1.4 0 0 1-1.4 1.4h-1.8a1.4 1.4 0 0 1-1.4-1.4V7.2L8.6 3.6Z" />
      <circle cx="12" cy="12.6" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function CameraIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M4 8.6A2.6 2.6 0 0 1 6.6 6h1.1l1-1.6h6.6l1 1.6h1.1A2.6 2.6 0 0 1 20 8.6v7.8A2.6 2.6 0 0 1 17.4 19H6.6A2.6 2.6 0 0 1 4 16.4V8.6Z" />
      <circle cx="12" cy="12.5" r="3.3" />
    </svg>
  );
}

export function WifiIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M3.8 9.6a12 12 0 0 1 16.4 0" />
      <path d="M6.7 12.8a7.9 7.9 0 0 1 10.6 0" />
      <path d="M9.5 15.9a3.8 3.8 0 0 1 5 0" />
      <circle cx="12" cy="18.8" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function BluetoothIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M7.2 7.6l9.6 8.8-4.8 4.1V3.5l4.8 4.1-9.6 8.8" />
    </svg>
  );
}

export function BatteryIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 26 14"
      className={className}
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1.2"
        y="1.8"
        width="20.4"
        height="10.4"
        rx="3.4"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <rect
        x="3.4"
        y="4"
        width="14.6"
        height="6"
        rx="1.8"
        fill="currentColor"
      />
      <rect x="23" y="4.6" width="2.2" height="4.8" rx="1.1" fill="currentColor" />
    </svg>
  );
}

export function AirplaneIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M21 16v-2l-8-5V3.5A1.5 1.5 0 0 0 11.5 2 1.5 1.5 0 0 0 10 3.5V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5L21 16Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function ModesIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <circle cx="12" cy="12" r="8" />
      <path d="M8 12h8" />
    </svg>
  );
}

export function QuickShareIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <circle cx="12" cy="12" r="2.3" fill="currentColor" stroke="none" />
      <path d="M12 4.2a7.8 7.8 0 0 1 7.8 7.8" />
      <path d="M12 8.2a3.8 3.8 0 0 1 3.8 3.8" />
      <path d="M12 19.8A7.8 7.8 0 0 1 4.2 12" />
      <path d="M12 15.8a3.8 3.8 0 0 1-3.8-3.8" />
    </svg>
  );
}

export function SunIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4L17 7M7 17l-1.6 1.6" />
    </svg>
  );
}

export function HeartIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 20.4S4.4 15.8 4.4 10.2A4.4 4.4 0 0 1 12 7.3a4.4 4.4 0 0 1 7.6 2.9c0 5.6-7.6 10.2-7.6 10.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function LoopIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M17 3.5l2.5 2.5L17 8.5" />
      <path d="M19.5 6H8.2A4.2 4.2 0 0 0 4 10.2v1" />
      <path d="M7 20.5L4.5 18 7 15.5" />
      <path d="M4.5 18h11.3a4.2 4.2 0 0 0 4.2-4.2v-1" />
    </svg>
  );
}

export function ShuffleIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M3.5 7h3.2c2 0 3.2.9 4.4 2.5l2.8 4c1.2 1.6 2.4 2.5 4.4 2.5h2.2" />
      <path d="M3.5 16h3.2c1.4 0 2.4-.4 3.3-1.3M13.8 8.3c.9-.8 1.9-1.3 3.3-1.3h3.4" />
      <path d="M18.5 4.5L21 7l-2.5 2.5M18.5 13.5L21 16l-2.5 2.5" />
    </svg>
  );
}

export function PlayIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M8 5.4v13.2a1 1 0 0 0 1.5.86l11-6.6a1 1 0 0 0 0-1.72l-11-6.6A1 1 0 0 0 8 5.4Z" fill="currentColor" />
    </svg>
  );
}

export function PauseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="6.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" />
      <rect x="13.5" y="5" width="4" height="14" rx="1.4" fill="currentColor" />
    </svg>
  );
}

export function WarningIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M12 4.2L21 19.4H3L12 4.2Z" />
      <path d="M12 10v4.2" />
      <circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SproutIcon({ className }: IconProps) {
  const p = strokeProps();
  return (
    <svg {...p} className={className}>
      <path d="M12 20.5v-7.2" />
      <path d="M12 13.3c0-4.1 3-7 7.2-7 0 4.1-3 7-7.2 7Z" />
      <path d="M12 15.4c0-3-2.6-5.4-6-5.4 0 3 2.6 5.4 6 5.4Z" />
    </svg>
  );
}
