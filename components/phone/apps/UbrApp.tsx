"use client";

import { UbrLogo } from "../icons";
import { CloseButton, useReplies } from "./AppShared";
import styles from "./apps.module.css";

const COPY = {
  badge: "0 drivers nearby",
  metaLeft: "PICKUP: CURB",
  metaRight: "SURGE 3.4x",
  headline: "No one wanna give you a ride lil bro",
  body: "3 drivers saw your pickup pin, made eye contact with the map, and immediately went offline.",
  nudgeLabel: "DISPATCH NOTE",
  nudgeText: "Walk 18 mins or pay extra for emotional support.",
  actionLabel: "Beg For Ride",
} as const;

const RESPONSES = [
  "Driver #1 declined: 'too far (400m)'",
  "Driver #2 accepted then cancelled 2s later",
  "Still 0 cars. Maybe try walking lil bro.",
] as const;

export default function UbrApp({ onClose }: { onClose: () => void }) {
  const { reply, step, trigger } = useReplies(RESPONSES);

  return (
    <div className={`${styles.app} ${styles.ubr}`}>
      <header className={styles.appHeader}>
        <div className={styles.brand}>
          <span className={`${styles.brandMark} ${styles.ubrBrandMark}`}>
            <UbrLogo />
          </span>
          <span className={`${styles.brandName} ${styles.ubrName}`}>Ubr</span>
        </div>

        <div className={styles.headerRight}>
          <span className={`${styles.badge} ${styles.ubrBadge}`}>
            <span className={styles.ubrBadgeDot} aria-hidden="true" />
            {COPY.badge}
          </span>
          <CloseButton onClick={onClose} label="Close Ubr" />
        </div>
      </header>

      {/* Dead-quiet dispatch map: pin pulses, 3 ghost cars ghost offline */}
      <div className={styles.ubrMap}>
        <svg
          className={styles.ubrMapArt}
          viewBox="0 0 288 170"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="288" height="170" fill="#111820" />
          <rect x="16" y="18" width="58" height="42" rx="9" fill="#16202a" />
          <rect x="20" y="112" width="52" height="44" rx="9" fill="#151e27" />
          <rect x="214" y="20" width="58" height="46" rx="9" fill="#16212b" />
          <rect x="212" y="116" width="62" height="42" rx="9" fill="#151e27" />
          <rect x="92" y="24" width="78" height="40" rx="9" fill="#141d26" />
          <rect x="98" y="122" width="70" height="36" rx="9" fill="#141d26" />
          <path
            d="M-10 118 C 60 108, 122 130, 300 100"
            fill="none"
            stroke="#1e2935"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M-10 118 C 60 108, 122 130, 300 100"
            fill="none"
            stroke="#2b3947"
            strokeWidth="1.4"
            strokeDasharray="6 9"
          />
          <path
            d="M188 -10 C 180 52, 198 104, 178 180"
            fill="none"
            stroke="#1c2733"
            strokeWidth="8"
          />
          <path
            d="M40 180 L 106 96 L 150 76"
            fill="none"
            stroke="#1f2a36"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M-10 68 C 40 62, 80 72, 128 62"
            fill="none"
            stroke="#18222c"
            strokeWidth="5"
          />
        </svg>

        <span
          className={`${styles.ubrChip} ${styles.ubrChipPickup}`}
        >
          {COPY.metaLeft}
        </span>
        <span
          className={`${styles.ubrChip} ${styles.ubrChipSurge}`}
        >
          {COPY.metaRight}
        </span>

        <span className={styles.ubrPin} aria-hidden="true">
          <span className={styles.ubrPinRing} />
          <span className={`${styles.ubrPinRing} ${styles.ubrPinRingLate}`} />
          <span className={styles.ubrPinDot} />
        </span>

        <span
          className={`${styles.ubrGhostCar} ${styles.ubrGhostCar1}`}
          aria-hidden="true"
        />
        <span
          className={`${styles.ubrGhostCar} ${styles.ubrGhostCar2}`}
          aria-hidden="true"
        />
        <span
          className={`${styles.ubrGhostCar} ${styles.ubrGhostCar3}`}
          aria-hidden="true"
        />
      </div>

      <section className={styles.ubrSheet}>
        <h2 className={styles.ubrHeadline}>{COPY.headline}</h2>
        <p className={styles.ubrBody}>{COPY.body}</p>
      </section>

      <div className={styles.ubrNote}>
        <span className={styles.ubrNoteLabel}>{COPY.nudgeLabel}</span>
        <span className={styles.ubrNoteText}>{COPY.nudgeText}</span>
      </div>

      {reply && (
        <div key={step} className={`${styles.reply} ${styles.ubrReply}`} role="status">
          {reply}
        </div>
      )}

      <button
        type="button"
        className={`${styles.cta} ${styles.ubrCta}`}
        onClick={trigger}
      >
        {COPY.actionLabel}
      </button>
    </div>
  );
}
