import { useEffect, useRef, useState } from "react";

export function useMinimumLoading(isLoading: boolean, minimumDurationMs = 2000): boolean {
  const [phase, setPhase] = useState<"idle" | "loading" | "holding">(
    isLoading ? "loading" : "idle"
  );
  const visibleUntil = useRef(0);

  if (isLoading && phase !== "loading") {
    setPhase("loading");
  } else if (!isLoading && phase === "loading") {
    setPhase("holding");
  }

  useEffect(() => {
    if (phase === "loading") {
      visibleUntil.current = Date.now() + minimumDurationMs;
      return;
    }
    if (phase !== "holding") return;

    const remaining = Math.max(0, visibleUntil.current - Date.now());
    const timeout = setTimeout(() => setPhase("idle"), remaining);
    return () => clearTimeout(timeout);
  }, [phase, minimumDurationMs]);

  return isLoading || phase !== "idle";
}
