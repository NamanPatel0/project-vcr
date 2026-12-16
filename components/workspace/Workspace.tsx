"use client";

import { useState } from "react";

import Background from "@/components/background/Background";
import Phone from "@/components/background/Phone";
import Card from "@/components/card/Card";
import { workspaceCards } from "@/lib/workspace";

export default function Workspace() {
  const [flashlightOn, setFlashlightOn] = useState(false);

  return (
    <main className="homeViewport">
      <Background flashlightOn={flashlightOn} />

      <div className="desktopStage">
        <div className="cardsStack">
          {workspaceCards.map((card) => (
            <Card
              key={card.id}
              id={card.id}
              title={card.title}
              subtitle={card.subtitle}
              x={card.x}
              y={card.y}
              width={card.width}
              height={card.height}
              color={card.color}
              rotation={card.rotation}
              delay={card.delay}
              variant={card.variant}
            />
          ))}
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
