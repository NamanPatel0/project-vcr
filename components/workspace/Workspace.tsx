"use client";

import { useState, useSyncExternalStore, type CSSProperties } from "react";

import Background from "@/components/background/Background";
import Phone from "@/components/background/Phone";
import Card from "@/components/card/Card";
import { workspaceCards } from "@/lib/workspace";

function subscribeViewport(onStoreChange: () => void) {
  window.addEventListener("resize", onStoreChange);
  window.addEventListener("orientationchange", onStoreChange);
  return () => {
    window.removeEventListener("resize", onStoreChange);
    window.removeEventListener("orientationchange", onStoreChange);
  };
}

function getViewportSnapshot() {
  return `${window.innerWidth}x${window.innerHeight}`;
}

function getServerViewportSnapshot() {
  return "1440x900";
}

export default function Workspace() {
  const [flashlightOn, setFlashlightOn] = useState(false);
  const viewportSize = useSyncExternalStore(
    subscribeViewport,
    getViewportSnapshot,
    getServerViewportSnapshot
  );

  const [vwStr, vhStr] = viewportSize.split("x");
  const vw = Number(vwStr) || 1440;
  const vh = Number(vhStr) || 900;

  const isPortraitMobile = vw <= 640 || (vw <= 900 && vh > vw);
  const s = Math.min(1.18, Math.max(0.42, Math.min(vw / 1440, vh / 900)));
  const ms = Math.min(0.95, Math.max(0.72, (vw - 48) / 380));

  const stageStyle: CSSProperties & { "--s"?: number; "--ms"?: number } =
    isPortraitMobile
      ? { "--ms": ms }
      : {
          width: Math.round(1440 * s),
          height: Math.round(900 * s),
          "--s": s,
        };

  return (
    <main className="homeViewport">
      <Background flashlightOn={flashlightOn} />

      <div className="desktopStage" style={stageStyle}>
        <div className="cardsStack">
          {workspaceCards.map((card) => {
            if (!isPortraitMobile) {
              return (
                <Card
                  key={card.id}
                  id={card.id}
                  title={card.title}
                  subtitle={card.subtitle}
                  x={card.x}
                  y={card.y}
                  width={Math.round(card.width * s)}
                  height={Math.round(card.height * s)}
                  color={card.color}
                  rotation={card.rotation}
                  delay={card.delay}
                  variant={card.variant}
                  scale={s}
                />
              );
            }

            const cardW =
              card.id === "contact"
                ? Math.min(vw - 72, 310)
                : Math.min(vw - 36, 420);

            let mobileHeight = card.height;
            let mobileRotation = card.rotation;
            let cardScale = 1;

            switch (card.id) {
              case "me":
                mobileHeight = Math.max(215, Math.round(cardW * (230 / 340)));
                mobileRotation = -1.5;
                cardScale = Math.min(1.05, Math.max(0.78, cardW / 340));
                break;
              case "work":
                mobileHeight = Math.max(225, Math.round(cardW * (300 / 450)));
                mobileRotation = 1.2;
                cardScale = Math.min(1.0, Math.max(0.76, cardW / 450));
                break;
              case "projects":
                mobileHeight = Math.max(200, Math.round(cardW * (210 / 420)));
                mobileRotation = -0.8;
                cardScale = Math.min(1.0, Math.max(0.78, cardW / 420));
                break;
              case "contact":
                mobileHeight = Math.max(175, Math.round(cardW * (170 / 250)));
                mobileRotation = -2.5;
                cardScale = Math.min(1.05, Math.max(0.85, cardW / 250));
                break;
            }

            return (
              <Card
                key={card.id}
                id={card.id}
                title={card.title}
                subtitle={card.subtitle}
                x={card.x}
                y={card.y}
                width={cardW}
                height={mobileHeight}
                color={card.color}
                rotation={mobileRotation}
                delay={card.delay}
                variant={card.variant}
                scale={cardScale}
                isPortrait
              />
            );
          })}
        </div>

        <div className="phoneSlot">
          <Phone
            flashlight={flashlightOn}
            onFlashlightChange={setFlashlightOn}
          />
        </div>
      </div>
    </main>
  );
}
