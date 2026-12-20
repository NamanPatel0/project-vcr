"use client";

import { HeartIcon, InstaslamLogo, SproutIcon } from "../icons";
import { CloseButton, useReplies } from "./AppShared";
import styles from "./apps.module.css";

const COPY = {
  badge: "@coldfries.jpg · 4m ago",
  metaLeft: "FAKE POST",
  metaRight: "2 LIKES",
  headline: "Ate cold fries over the open fridge at 1:40am",
  body: "Caption: 'healing era'. Below this post: 14 sponsored ads for posture belts and electrolyte packets.",
  nudgeLabel: "TAKE SOME TIME OFF BRO",
  nudgeText:
    "You've scrolled 600 feet of identical clips. Take some time off bro.",
  actionLabel: "Touch Grass",
} as const;

const RESPONSES = [
  "You closed the feed... then reopened it by muscle memory.",
  "Nudge ignored: 'just one more reel'",
  "Screen time warning dismissed successfully.",
] as const;

function FridgeScene() {
  return (
    <svg
      className={styles.instaMediaArt}
      viewBox="0 0 276 136"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="instaFridgeGlow" cx="52%" cy="52%" r="62%">
          <stop offset="0%" stopColor="#ffd978" stopOpacity="0.6" />
          <stop offset="55%" stopColor="#ffb347" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="instaBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffd978" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#ffd978" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="instaFridgeInner" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fff9e2" />
          <stop offset="100%" stopColor="#ffe7a0" />
        </linearGradient>
      </defs>

      {/* Dark 1:40am kitchen */}
      <rect width="276" height="136" fill="#17100d" />
      <rect y="102" width="276" height="34" fill="#201510" />
      <rect y="101" width="276" height="1.5" fill="#2c1d15" />

      {/* Fridge light spilling across the floor */}
      <ellipse
        cx="96"
        cy="74"
        rx="124"
        ry="88"
        fill="url(#instaFridgeGlow)"
      />
      <polygon points="54,26 114,26 236,136 6,136" fill="url(#instaBeam)" />

      {/* Wall clock stuck at 1:40am */}
      <g>
        <circle
          cx="238"
          cy="28"
          r="13"
          fill="#241812"
          stroke="#6a4d3d"
          strokeWidth="1.5"
        />
        <path
          d="M238 18v2.4M246.7 23.5l-1.7 1.7M248 28h-2.4M229.3 23.5l1.7 1.7M228 28h2.4M238 38v-2.4"
          stroke="#a38671"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M238 28l3.6-3.4"
          stroke="#ffe7c2"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path
          d="M238 28l-6.6 4"
          stroke="#ffe7c2"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="238" cy="28" r="1.4" fill="#ffe7c2" />
      </g>

      {/* Open fridge */}
      <rect
        x="50"
        y="12"
        width="66"
        height="99"
        rx="11"
        fill="#fff3c9"
        stroke="#f2d995"
        strokeWidth="1.5"
      />
      <rect
        x="55.5"
        y="18"
        width="55"
        height="87"
        rx="7"
        fill="url(#instaFridgeInner)"
      />
      <path
        d="M56 48.5h54M56 75h54"
        stroke="#e0c07a"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Fridge contents */}
      <rect x="63" y="24" width="9" height="21" rx="3" fill="#d98b4a" />
      <rect x="65.5" y="19.5" width="4" height="6" rx="1.5" fill="#c9783a" />
      <rect x="63" y="19.5" width="9" height="2.4" rx="1.2" fill="#f4e4b8" />
      <rect x="83" y="29" width="13" height="16" rx="2.5" fill="#ef8f5d" />
      <rect x="83" y="29" width="13" height="4" rx="1.6" fill="#f8c39e" />
      <rect x="82" y="57" width="19" height="15" rx="4" fill="#9fbf7a" />
      <rect x="81" y="53.5" width="21" height="5" rx="2.2" fill="#6f9350" />
      <rect x="62" y="82" width="27" height="13" rx="2.6" fill="#f3f1e2" />
      <rect x="60" y="78.5" width="31" height="4.6" rx="2" fill="#d6d2bd" />
      <circle cx="95" cy="85" r="3.2" fill="#ffd45c" />
      <path
        d="M53 20v83"
        stroke="#fffdf0"
        strokeWidth="2"
        opacity="0.7"
      />

      {/* Open fridge door swung to the left */}
      <g transform="rotate(-8 34 62)">
        <rect
          x="16"
          y="8"
          width="28"
          height="104"
          rx="9"
          fill="#f7e3aa"
          stroke="#e3c886"
          strokeWidth="1.4"
        />
        <rect x="20.5" y="14" width="19" height="72" rx="5" fill="#efd58f" />
        <rect x="34" y="44" width="4" height="30" rx="2" fill="#b99655" />
        <rect x="20.5" y="92" width="19" height="12" rx="4" fill="#e8cd86" />
      </g>

      {/* Cold fries in a takeout carton */}
      <g>
        <ellipse cx="206" cy="131" rx="36" ry="5" fill="rgba(0,0,0,0.4)" />
        <g transform="translate(190 86)">
          <rect
            x="2"
            y="-28"
            width="6.4"
            height="32"
            rx="2.6"
            fill="#ffd45c"
            transform="rotate(-16 5 0)"
          />
          <rect
            x="10"
            y="-34"
            width="6.4"
            height="38"
            rx="2.6"
            fill="#ffca3e"
            transform="rotate(-7 13 0)"
          />
          <rect
            x="18"
            y="-30"
            width="6.4"
            height="34"
            rx="2.6"
            fill="#ffdf7e"
            transform="rotate(2 21 0)"
          />
          <rect
            x="26"
            y="-35"
            width="6.4"
            height="39"
            rx="2.6"
            fill="#ffd45c"
            transform="rotate(9 29 0)"
          />
          <rect
            x="34"
            y="-27"
            width="6.4"
            height="31"
            rx="2.6"
            fill="#ffca3e"
            transform="rotate(17 37 0)"
          />
        </g>
        <path
          d="M184 86h44l-5.2 38.5q-.7 4-4.8 4h-24q-4.1 0-4.8-4L184 86Z"
          fill="#d94a2e"
        />
        <path d="M184 86h44l-.9 6.4h-42.2L184 86Z" fill="#b73720" />
        <path
          d="M204 92.4h8l-2.2 36.1h-5.6L204 92.4Z"
          fill="#f7e6d8"
          opacity="0.9"
        />
        <circle cx="189" cy="104" r="1.1" fill="#bfe3ff" opacity="0.75" />
        <circle cx="222" cy="99" r="1.2" fill="#bfe3ff" opacity="0.7" />
        <circle cx="213" cy="118" r="0.9" fill="#bfe3ff" opacity="0.7" />
      </g>
    </svg>
  );
}

export default function InstaslamApp({ onClose }: { onClose: () => void }) {
  const { reply, step, trigger } = useReplies(RESPONSES);

  return (
    <div className={`${styles.app} ${styles.insta}`}>
      <header className={styles.appHeader}>
        <div className={styles.brand}>
          <span className={`${styles.brandMark} ${styles.instaBrandMark}`}>
            <InstaslamLogo />
          </span>
          <span className={`${styles.brandName} ${styles.instaName}`}>
            Instaslam
          </span>
        </div>
        <CloseButton onClick={onClose} label="Close Instaslam" />
      </header>

      <article className={styles.instaPost}>
        <div className={styles.instaPostHead}>
          <span className={styles.instaAvatar} aria-hidden="true">
            c
          </span>
          <div className={styles.instaWho}>
            <div className={styles.instaHandle}>{COPY.badge}</div>
            <div className={styles.instaMetaRow}>
              <span className={styles.instaFakeTag}>{COPY.metaLeft}</span>
              <span className={styles.instaLikes}>
                <HeartIcon />
                {COPY.metaRight}
              </span>
            </div>
          </div>
        </div>

        <div className={styles.instaMedia}>
          <FridgeScene />
          <span className={styles.instaTimeTag}>1:40 AM</span>
        </div>

        <div className={styles.instaCopy}>
          <h2 className={styles.instaHeadline}>{COPY.headline}</h2>
          <p className={styles.instaBody}>{COPY.body}</p>
        </div>
      </article>

      <div className={styles.instaNudge}>
        <span className={styles.instaNudgeIcon} aria-hidden="true">
          <SproutIcon />
        </span>
        <div>
          <div className={styles.instaNudgeLabel}>{COPY.nudgeLabel}</div>
          <div className={styles.instaNudgeText}>{COPY.nudgeText}</div>
        </div>
      </div>

      {reply && (
        <div
          key={step}
          className={`${styles.reply} ${styles.instaReply}`}
          role="status"
        >
          {reply}
        </div>
      )}

      <button
        type="button"
        className={`${styles.cta} ${styles.instaCta}`}
        onClick={trigger}
      >
        {COPY.actionLabel}
      </button>
    </div>
  );
}
