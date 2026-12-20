"use client";

import { ChroamLogo, CloseIcon, WarningIcon } from "../icons";
import { CloseButton, useReplies } from "./AppShared";
import styles from "./apps.module.css";

const COPY = {
  badge: "52 tabs · Aw, Snap!",
  metaLeft: "ERR_OUT_OF_MEMORY",
  metaRight: "RAM 99.4%",
  headline: "This tab ran out of memory trying to load a button",
  body: "49 tabs are still spinning, 2 are error pages, and 1 is a documentation page from 2019.",
  nudgeLabel: "TAB MANAGER",
  nudgeText: "Closing 1 tab frees 0.00 MB and opens 2 more.",
  actionLabel: "Close Tab",
} as const;

const RESPONSES = [
  "Closed 1 tab. Accidentally opened 2 new ones.",
  "Tab crashed while trying to show the crash screen.",
  "Fan spin speed: takeoff imminent.",
] as const;

function CrashFace() {
  return (
    <div className={styles.chroamCrashArt} aria-hidden="true">
      <svg viewBox="0 0 64 56" className={styles.chroamCrashSvg}>
        <path
          d="M21 8h14l10 10v32a5 5 0 0 1-5 5H21a5 5 0 0 1-5-5V13a5 5 0 0 1 5-5Z"
          fill="#f28b82"
          opacity="0.35"
          transform="translate(-3 1)"
        />
        <path
          d="M24 6h14l10 10v34a5 5 0 0 1-5 5H24a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5Z"
          fill="#8ab4f8"
        />
        <path d="M38 6v9.5a1.5 1.5 0 0 0 1.5 1.5H48" fill="#d7e5ff" />
        <path
          d="M26 26l6 6M32 26l-6 6M39 26l6 6M45 26l-6 6"
          stroke="#152131"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M26 43.5Q35.5 35.5 45 43.5"
          fill="none"
          stroke="#152131"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <rect x="19" y="33" width="35" height="1.8" fill="#1d222a" opacity="0.45" />
      </svg>
    </div>
  );
}

export default function ChroamApp({ onClose }: { onClose: () => void }) {
  const { reply, step, trigger } = useReplies(RESPONSES);

  return (
    <div className={`${styles.app} ${styles.chroam}`}>
      <header className={styles.appHeader}>
        <div className={styles.brand}>
          <span className={`${styles.brandMark} ${styles.chroamBrandMark}`}>
            <ChroamLogo />
          </span>
          <span className={`${styles.brandName} ${styles.chroamName}`}>
            Chroam
          </span>
        </div>
        <div className={styles.headerRight}>
          <span className={`${styles.badge} ${styles.chroamBadge}`}>
            {COPY.badge}
          </span>
          <CloseButton onClick={onClose} label="Close Chroam" />
        </div>
      </header>

      {/* Browser chrome: a collapsed strip of tabs that never ends */}
      <div className={styles.chroamTabs} aria-hidden="true">
        <span className={styles.chroamTab}>
          <span className={styles.chroamTabSpin} />
        </span>
        <span className={styles.chroamTab}>
          <span className={styles.chroamTabDot} />
        </span>
        <span className={styles.chroamTab}>
          <span className={styles.chroamTabSpin} />
        </span>
        <span className={`${styles.chroamTab} ${styles.chroamTabActive}`}>
          <span className={styles.chroamTabSpin} />
          <CloseIcon className={styles.chroamTabX} />
        </span>
        <span className={styles.chroamTabCount}>52</span>
      </div>

      <div className={styles.chroamBar}>
        <WarningIcon className={styles.chroamBarIcon} />
        <span className={styles.chroamBarUrl}>{COPY.metaLeft}</span>
        <span className={styles.chroamBarMeta}>{COPY.metaRight}</span>
      </div>

      <section className={styles.chroamCrash}>
        <CrashFace />
        <h2 className={styles.chroamHeadline}>{COPY.headline}</h2>
        <p className={styles.chroamBody}>{COPY.body}</p>
      </section>

      <div className={styles.chroamManager}>
        <div className={styles.chroamManagerTop}>
          <span className={styles.chroamManagerLabel}>{COPY.nudgeLabel}</span>
          <span className={styles.chroamManagerRam}>{COPY.metaRight}</span>
        </div>
        <div className={styles.chroamMeter} aria-hidden="true">
          <span className={styles.chroamMeterFill} />
        </div>
        <p className={styles.chroamManagerText}>{COPY.nudgeText}</p>
      </div>

      {reply && (
        <div
          key={step}
          className={`${styles.reply} ${styles.chroamReply}`}
          role="status"
        >
          <span className={styles.chroamPrompt} aria-hidden="true">
            &gt;
          </span>
          <span>{reply}</span>
        </div>
      )}

      <button
        type="button"
        className={`${styles.cta} ${styles.chroamCta}`}
        onClick={trigger}
      >
        {COPY.actionLabel}
      </button>
    </div>
  );
}
