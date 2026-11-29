import Background from "@/components/background/Background";
import Workspace from "@/components/workspace/Workspace";

export default function Home() {
  return (
    <div
      style={{
        position: "relative",
        width: "100%",
        height: "100dvh",
        overflow: "hidden",
      }}
    >
      <Background />
      <Workspace />
    </div>
  );
}