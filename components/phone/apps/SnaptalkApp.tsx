"use client";

import { SnaptalkLogo } from "../icons";
import { CloseButton, useReplies } from "./AppShared";
import styles from "./apps.module.css";

const COPY = {
  badge: "Streak: 0 days",
  metaLeft: "SNAP · 11S AGO",
  metaRight: "LEFT ON READ",
  headline: "1 unread snap from 'bro'",
  body: "A 0.2-second pitch-black frame with nothing written on it. Delivered 3 hours ago.",
  nudgeLabel: "STREAK EXPIRED",
  nudgeText: "Streak lost because nobody sent a ceiling photo today.",
  actionLabel: "Reply '💀'",
} as const;

const RESPONSES = [
  "Sent '💀'. Delivered. Left on read.",
  "Sent a blurry shoe photo to try to save it.",
  "Typing indicator appeared for 1 second and vanished.",
] as const;

function BrokenFlame() {
  return (
    <svg
      viewBox="0 0 24 24"
      className={styles.snapFlame}
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M12 3.6c.6 3.2 4.6 5 4.6 9.6a4.6 4.6 0 0 1-9.2 0c0-1.9.9-3.2 1.9-4.3.2 1.3.8 2 1.6 2.4-.2-2.6.4-5.4 1.1-7.7Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 3.5l17 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function SnaptalkApp({ onClose }: { onClose: () => void }) {
  const { reply, step, trigger } = useReplies(RESPONSES);

  return (
    <div className={`${styles.app} ${styles.snap}`}>
      <header className={styles.appHeader}>
        <div className={styles.brand}>
          <span className={`${styles.brandMark} ${styles.snapBrandMark}`}>
            <SnaptalkLogo />
          </span>
          <span className={`${styles.brandName} ${styles.snapName}`}>
            Snaptalk
          </span>
        </div>
        <div className={styles.headerRight}>
          <span className={`${styles.badge} ${styles.snapBadge}`}>
            {COPY.badge}
          </span>
          <CloseButton onClick={onClose} label="Close Snaptalk" />
        </div>
      </header>

      {/* The entire snap: a 0.2-second pitch-black frame */}
      <div className={styles.snapFrame}>
        <div className={styles.snapFrameMeta}>
          <span>{COPY.metaLeft}</span>
          <span>{COPY.metaRight}</span>
        </div>
        <div className={styles.snapVoid} aria-hidden="true">
          <span className={styles.snapVoidRing}>
            <span className={styles.snapVoidRingPulse} />
            <span className={styles.snapVoidTime}>0.2s</span>
          </span>
        </div>
      </div>

      <section className={styles.snapCopy}>
        <h2 className={styles.snapHeadline}>{COPY.headline}</h2>
        <p className={styles.snapBody}>{COPY.body}</p>
      </section>

      <div className={styles.snapNudge}>
        <div className={styles.snapNudgeTop}>
          <span className={styles.snapNudgeLabel}>{COPY.nudgeLabel}</span>
          <BrokenFlame />
        </div>
        <p className={styles.snapNudgeText}>{COPY.nudgeText}</p>
      </div>

      {reply && (
        <div
          key={step}
          className={`${styles.reply} ${styles.snapReply}`}
          role="status"
        >
          {reply}
        </div>
      )}

      <button
        type="button"
        className={`${styles.cta} ${styles.snapCta}`}
        onClick={trigger}
      >
        {COPY.actionLabel}
      </button>
    </div>
  );
}
