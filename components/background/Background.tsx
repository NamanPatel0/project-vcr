"use client";

import { useState } from "react";
import Phone from "./Phone";

export default function Background() {
  const [flashlightOn, setFlashlightOn] = useState(false);

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{
        background: "#f8f8f6",
        transition: "background-color 0.25s ease",
      }}
    >
      {/* Background spotlight beam projected from the phone's torch */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: "-15%",
          pointerEvents: "none",
          zIndex: 5,
          opacity: flashlightOn ? 1 : 0,
          transition: "opacity 0.28s cubic-bezier(0.2, 0.8, 0.2, 1)",
          background:
            "radial-gradient(ellipse 52% 46% at 78% 54%, rgba(226, 238, 246, 0.92), rgba(168, 194, 212, 0.44) 48%, rgba(248, 248, 246, 0) 78%)",
          mixBlendMode: "screen",
        }}
      />

      {/* Cool slate ambient glow across the stage when torch is active */}
      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 4,
          opacity: flashlightOn ? 0.38 : 0,
          transition: "opacity 0.28s ease",
          background:
            "radial-gradient(circle at 76% 55%, rgba(120, 155, 178, 0.34), transparent 65%)",
        }}
      />

      <Phone
        flashlight={flashlightOn}
        onFlashlightChange={setFlashlightOn}
      />
    </div>
  );
}