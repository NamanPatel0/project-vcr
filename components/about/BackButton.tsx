"use client";

import { useRef } from "react";

import { useRedTransition } from "@/components/shared/RedTransition";

interface BackButtonProps {
  className?: string;
}

export default function BackButton({ className }: BackButtonProps) {
  const { startRedExit } = useRedTransition();
  const buttonRef = useRef<HTMLButtonElement>(null);

  return (
    <button
      ref={buttonRef}
      type="button"
      className={className}
      onClick={() => startRedExit(buttonRef.current, "/")}
    >
      Back
    </button>
  );
}
