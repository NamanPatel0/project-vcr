"use client";

import { useState } from "react";

import {
  LoopIcon,
  PauseIcon,
  PlayIcon,
  ShuffleIcon,
  SpootifyLogo,
} from "../icons";
import { CloseButton, useReplies } from "./AppShared";
import styles from "./apps.module.css";

const COPY = {
  badge: "Track 1 of 68",
  metaLeft: "02:14 / 03:49",
  metaRight: "LOOP 1",
  headline: "3am Ceiling Fan (Slowed + Reverb)",
  body: "Smart Shuffle turned itself back on and played a podcast ad right in the middle of the drop.",
  nudgeLabel: "WRAPPED ROAST",
  nudgeText: "You listened to the same song 19 times before noon.",
  actionLabel: "Skip Song",
} as const;

const RESPONSES = [
  "Skipped to a song you've skipped 14 times before.",
  "Smart Shuffle added a gym playlist you never asked for.",
  "Back to Track 1. No escape.",
] as const;

function CeilingFanArt({ spinning }: { spinning: boolean }) {
  return (
    <div className={styles.spootArt}>
      <svg
        className={styles.spootFan}
        viewBox="0 0 100 100"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="spootBlade" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#e6ffef" />
            <stop offset="100%" stopColor="#7fe7a6" />
          </linearGradient>
        </defs>

        {/* Fan cage */}
        <circle
          cx="50"
          cy="50"
          r="43"
          fill="none"
          stroke="rgba(205, 255, 224, 0.2)"
          strokeWidth="1.2"
        />
        <circle
          cx="50"
          cy="50"
          r="36"
          fill="none"
          stroke="rgba(205, 255, 224, 0.13)"
          strokeWidth="1"
        />
        <path
          d="M50 7v86M7 50h86M19.6 19.6l60.8 60.8M80.4 19.6L19.6 80.4"
          stroke="rgba(205, 255, 224, 0.08)"
          strokeWidth="1"
        />

        {/* Blades */}
        <g
          className={`${styles.spootBlades} ${
            spinning ? "" : styles.spootBladesPaused
          }`}
        >
          <path
            d="M50 46 C56 28 72 20 82 25 C80 37 66 48 52 50 Z"
            fill="url(#spootBlade)"
            opacity="0.92"
          />
          <path
            d="M50 46 C56 28 72 20 82 25 C80 37 66 48 52 50 Z"
            fill="url(#spootBlade)"
            opacity="0.92"
            transform="rotate(120 50 50)"
          />
          <path
            d="M50 46 C56 28 72 20 82 25 C80 37 66 48 52 50 Z"
            fill="url(#spootBlade)"
            opacity="0.92"
            transform="rotate(240 50 50)"
          />
        </g>

        <circle
          cx="50"
          cy="50"
          r="8.4"
          fill="#0b2116"
          stroke="#a6f6c3"
          strokeWidth="1.6"
        />
        <circle cx="50" cy="50" r="2.6" fill="#a6f6c3" />
      </svg>
    </div>
  );
}

export default function SpootifyApp({ onClose }: { onClose: () => void }) {
  const { reply, step, trigger } = useReplies(RESPONSES);
  const [playing, setPlaying] = useState(true);

  return (
    <div
      className={`${styles.app} ${styles.spoot} ${
        playing ? "" : styles.spootPaused
      }`}
    >
      <header className={styles.appHeader}>
        <div className={styles.brand}>
          <span className={`${styles.brandMark} ${styles.spootBrandMark}`}>
            <SpootifyLogo />
          </span>
          <span className={`${styles.brandName} ${styles.spootName}`}>
            Spootify
          </span>
        </div>

        <div className={styles.headerRight}>
          <span className={`${styles.badge} ${styles.spootBadge}`}>
            {COPY.badge}
          </span>
          <CloseButton onClick={onClose} label="Close Spootify" />
        </div>
      </header>

      <div className={styles.spootArtWrap}>
        <CeilingFanArt spinning={playing} />
      </div>

      <div className={styles.spootInfo}>
        <h2 className={styles.spootTitle}>{COPY.headline}</h2>
        <div className={styles.spootMeta}>
          <span className={styles.spootTime}>{COPY.metaLeft}</span>
          <span className={styles.spootLoop}>
            <LoopIcon className={styles.spootLoopIcon} />
            {COPY.metaRight}
          </span>
        </div>
        <div
          className={styles.spootProgress}
          role="progressbar"
          aria-label="Track progress"
          aria-valuemin={0}
          aria-valuemax={229}
          aria-valuenow={134}
          aria-valuetext={COPY.metaLeft}
        >
          <span className={styles.spootProgressFill} />
        </div>
      </div>

      <div className={styles.spootShuffle}>
        <ShuffleIcon className={styles.spootShuffleIcon} />
        <span>{COPY.body}</span>
      </div>

      <div className={styles.spootWrapped}>
        <div className={styles.spootWrappedLabel}>{COPY.nudgeLabel}</div>
        <div className={styles.spootWrappedText}>{COPY.nudgeText}</div>
      </div>

      {reply && (
        <div
          key={step}
          className={`${styles.reply} ${styles.spootReply}`}
          role="status"
        >
          {reply}
        </div>
      )}

      <div className={styles.spootControls}>
        <button
          type="button"
          className={styles.spootPlay}
          onClick={() => setPlaying((value) => !value)}
          aria-label={playing ? "Pause" : "Play"}
          aria-pressed={playing}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </button>
        <button
          type="button"
          className={`${styles.cta} ${styles.spootCta}`}
          onClick={trigger}
        >
          {COPY.actionLabel}
        </button>
      </div>
    </div>
  );
}
