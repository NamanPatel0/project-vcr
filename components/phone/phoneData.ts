export type ParodyAppId =
  | "ubr"
  | "instaslam"
  | "spootify"
  | "chroam"
  | "mapz"
  | "snaptalk";

export type QuickSettingId =
  | "internet"
  | "flashlight"
  | "modes"
  | "bluetooth"
  | "airplane"
  | "share";

export const LIGHT_SURFACE_APPS: ReadonlySet<ParodyAppId> = new Set<ParodyAppId>([
  "instaslam",
  "mapz",
  "snaptalk",
]);

export const PARODY_APP_NAMES: Record<ParodyAppId, string> = {
  ubr: "Ubr",
  instaslam: "Instaslam",
  spootify: "Spootify",
  chroam: "Chroam",
  mapz: "Mapz",
  snaptalk: "Snaptalk",
};

export interface GridAppItem {
  id: ParodyAppId;
  label: string;
}

export const GRID_APPS: GridAppItem[] = [
  { id: "ubr", label: "Ubr" },
  { id: "instaslam", label: "Instaslam" },
  { id: "spootify", label: "Spootify" },
  { id: "chroam", label: "Chroam" },
  { id: "mapz", label: "Mapz" },
  { id: "snaptalk", label: "Snaptalk" },
];

export interface ParodyNotification {
  meta: string;
  title: string;
  body: string;
}

export const PARODY_NOTIFICATIONS: ParodyNotification[] = [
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
