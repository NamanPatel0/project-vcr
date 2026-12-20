"use client";

import { MapzLogo } from "../icons";
import { CloseButton, useReplies } from "./AppShared";
import styles from "./apps.module.css";

const COPY = {
  badge: "Rerouting...",
  metaLeft: "+26 MIN DELAY",
  metaRight: "ALLEY MODE",
  headline: "Fastest route: +26 min via 'a quick shortcut'",
  body: "Turns left into a narrow lane with a speed bump every 3 meters and a dead end.",
  nudgeLabel: "LIVE TRAFFIC",
  nudgeText: "Recalculating after you missed a turn that didn't exist.",
  actionLabel: "Trust Mapz",
} as const;

const RESPONSES = [
  "Turn right onto a wall. Then merge onto hope.",
  "Arrival time moved 9 minutes later for no reason.",
  "You have arrived at a locked gate.",
] as const;

function RouteMap() {
  return (
    <div className={styles.mapzMap}>
      <svg
        className={styles.mapzMapArt}
        viewBox="0 0 288 170"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <rect width="288" height="170" fill="#eaf0ee" />

        {/* City blocks */}
        <rect x="12" y="8" width="66" height="58" rx="8" fill="#dfe8e5" />
        <rect x="102" y="8" width="54" height="22" rx="6" fill="#e4ece9" />
        <rect x="132" y="46" width="24" height="22" rx="5" fill="#dfe8e5" />
        <rect x="180" y="8" width="100" height="22" rx="6" fill="#e1eae7" />
        <rect x="178" y="46" width="28" height="22" rx="5" fill="#e4ece9" />
        <rect x="228" y="46" width="54" height="22" rx="5" fill="#dfe8e5" />
        <rect x="96" y="86" width="18" height="34" rx="5" fill="#e4ece9" />
        <rect x="134" y="86" width="24" height="34" rx="5" fill="#dfe8e5" />
        <rect x="180" y="86" width="28" height="34" rx="5" fill="#e4ece9" />
        <rect x="230" y="86" width="52" height="34" rx="5" fill="#dfe8e5" />
        <rect x="12" y="138" width="66" height="26" rx="6" fill="#dfe8e5" />
        <rect x="102" y="138" width="54" height="26" rx="6" fill="#e4ece9" />
        <rect x="180" y="138" width="50" height="26" rx="6" fill="#dfe8e5" />
        <rect x="240" y="138" width="42" height="26" rx="6" fill="#e4ece9" />

        {/* Park */}
        <rect x="16" y="90" width="58" height="34" rx="10" fill="#cfe6d1" />
        <circle cx="32" cy="104" r="6" fill="#a6d0ab" />
        <circle cx="48" cy="112" r="7" fill="#9ac9a0" />
        <circle cx="60" cy="100" r="5" fill="#a6d0ab" />
        <circle cx="40" cy="98" r="4" fill="#b4d9b8" />

        {/* Roads: soft casing, then crisp white surface */}
        <g
          stroke="#d6e1e3"
          strokeLinecap="round"
          fill="none"
        >
          <path d="M-10 76H300" strokeWidth="18" />
          <path d="M-10 128H300" strokeWidth="11" />
          <path d="M84 38H300" strokeWidth="10" />
          <path d="M166-10V182" strokeWidth="17" />
          <path d="M88-10V182" strokeWidth="12" />
          <path d="M122 34V132" strokeWidth="9" />
          <path d="M216 34V132" strokeWidth="9" />
        </g>
        <g stroke="#ffffff" strokeLinecap="round" fill="none">
          <path d="M-10 76H300" strokeWidth="13.5" />
          <path d="M-10 128H300" strokeWidth="7.5" />
          <path d="M84 38H300" strokeWidth="6.5" />
          <path d="M166-10V182" strokeWidth="12.5" />
          <path d="M88-10V182" strokeWidth="8" />
          <path d="M122 34V132" strokeWidth="5" />
          <path d="M216 34V132" strokeWidth="5" />
        </g>

        {/* The "quick shortcut": zigzags through a back alley */}
        <path
          d="M88 158 L88 128 L122 128 L122 38 L166 38 L166 76 L216 76 L216 128 L256 128 L256 98"
          fill="none"
          stroke="#ffffff"
          strokeWidth="9"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          className={styles.mapzRoute}
          d="M88 158 L88 128 L122 128 L122 38 L166 38 L166 76 L216 76 L216 128 L256 128 L256 98"
          fill="none"
          stroke="#1967d2"
          strokeWidth="6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Speed bumps every 3 meters */}
        <g fill="#ffb300" stroke="#ffffff" strokeWidth="1">
          <circle cx="122" cy="116" r="2.6" />
          <circle cx="122" cy="102" r="2.6" />
          <circle cx="122" cy="88" r="2.6" />
          <circle cx="122" cy="74" r="2.6" />
          <circle cx="122" cy="60" r="2.6" />
          <circle cx="122" cy="46" r="2.6" />
        </g>

        {/* Start + dead-end / locked gate */}
        <circle cx="88" cy="156" r="6.5" fill="#1967d2" stroke="#ffffff" strokeWidth="2.5" />
        <circle cx="256" cy="98" r="8.5" fill="#e5484d" stroke="#ffffff" strokeWidth="2.5" />
        <path
          d="M252.6 94.6l6.8 6.8M259.4 94.6l-6.8 6.8"
          stroke="#ffffff"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        <g>
          <rect x="213" y="65" width="62" height="17" rx="8.5" fill="#102436" />
          <text
            x="244"
            y="76.5"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="7.6"
            fontWeight="700"
            letterSpacing="0.08em"
            fontFamily="inherit"
          >
            DEAD END
          </text>
        </g>
      </svg>

      <span className={`${styles.mapzChip} ${styles.mapzChipDelay}`}>
        {COPY.metaLeft}
      </span>
      <span className={`${styles.mapzChip} ${styles.mapzChipAlley}`}>
        {COPY.metaRight}
      </span>
    </div>
  );
}

export default function MapzApp({ onClose }: { onClose: () => void }) {
  const { reply, step, trigger } = useReplies(RESPONSES);

  return (
    <div className={`${styles.app} ${styles.mapz}`}>
      <header className={styles.appHeader}>
        <div className={styles.brand}>
          <span className={`${styles.brandMark} ${styles.mapzBrandMark}`}>
            <MapzLogo />
          </span>
          <span className={`${styles.brandName} ${styles.mapzName}`}>
            Mapz
          </span>
        </div>
        <div className={styles.headerRight}>
          <span className={`${styles.badge} ${styles.mapzBadge}`}>
            <span className={styles.mapzBadgeDot} aria-hidden="true" />
            {COPY.badge}
          </span>
          <CloseButton onClick={onClose} label="Close Mapz" />
        </div>
      </header>

      <RouteMap />

      <section className={styles.mapzCard}>
        <h2 className={styles.mapzHeadline}>{COPY.headline}</h2>
        <p className={styles.mapzBody}>{COPY.body}</p>
      </section>

      <div className={styles.mapzTraffic}>
        <div className={styles.mapzTrafficTop}>
          <span className={styles.mapzTrafficLabel}>{COPY.nudgeLabel}</span>
          <span className={styles.mapzTrafficBars} aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        </div>
        <p className={styles.mapzTrafficText}>{COPY.nudgeText}</p>
      </div>

      {reply && (
        <div
          key={step}
          className={`${styles.reply} ${styles.mapzReply}`}
          role="status"
        >
          {reply}
        </div>
      )}

      <button
        type="button"
        className={`${styles.cta} ${styles.mapzCta}`}
        onClick={trigger}
      >
        {COPY.actionLabel}
      </button>
    </div>
  );
}
