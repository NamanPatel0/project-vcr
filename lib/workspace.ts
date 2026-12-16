export interface WorkspaceCard {
  id: string;

  title: string;
  subtitle?: string;

  x: string;
  y: string;

  width: number;
  height: number;

  color: string;
  rotation: number;
  delay: number;

  variant?: "default" | "sticker";
}

export const workspaceCards: WorkspaceCard[] = [
  {
    id: "me",
    title: "Naman Patel",
    subtitle: "designer · developer",
    // Nudged inward from the left edge, more so on wide aspect ratios.
    x: "var(--me-x, 0%)",
    y: "10%",
    width: 340,
    height: 230,
    color: "#ff6a5f",
    rotation: -2,
    delay: 0,
    variant: "sticker",
  },
  {
    id: "work",
    title: "viewfinderrr",
    subtitle: "the pics I takeee",
    // Right-aligned inside the card area so it stays clear of the phone,
    // then pulled a little further in on wide aspect ratios.
    x: "calc(100% - var(--card-w, 0) * var(--s, 1) * 1px - var(--work-inset, 0px))",
    y: "2%",
    width: 450,
    height: 300,
    color: "#111111",
    rotation: 2,
    delay: 0.2,
    variant: "default",
  },
  {
    id: "projects",
    title: "other projectss",
    x: "3%",
    y: "61%",
    width: 420,
    height: 210,
    color: "#012456",
    rotation: -1,
    delay: 0.4,
    variant: "default",
  },
  {
    id: "contact",
    title: "contacttt",
    x: "58%",
    y: "66%",
    width: 250,
    height: 170,
    color: "#c8ddff",
    rotation: -4,
    delay: 0.6,
    variant: "default",
  },
];
