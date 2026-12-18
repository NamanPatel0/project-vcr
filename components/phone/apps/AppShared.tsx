"use client";

import { useCallback, useState } from "react";

import { CloseIcon } from "../icons";
import styles from "./apps.module.css";

export function CloseButton({
  onClick,
  label,
  className,
}: {
  onClick: () => void;
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={`${styles.closeBtn} ${className ?? ""}`}
      onClick={onClick}
      aria-label={label}
    >
      <CloseIcon className={styles.closeIcon} />
    </button>
  );
}

/**
 * Cycles through an app's comedic action responses. Each press advances to the
 * next reply and re-mounts the reply chip (via `step` as a key) so the little
 * entrance animation replays.
 */
export function useReplies(responses: readonly string[]) {
  const [step, setStep] = useState(0);
  const trigger = useCallback(() => setStep((current) => current + 1), []);
  const reply =
    step > 0 ? responses[(step - 1) % responses.length] : null;

  return { reply, step, trigger };
}
