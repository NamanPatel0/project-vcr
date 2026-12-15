import Card from "@/components/card/Card";
import { workspaceCards } from "@/lib/workspace";

export default function Workspace() {
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
      }}
    >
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
  );
}
