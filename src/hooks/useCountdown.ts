import { useEffect, useState } from "react";

function computeRemainingSeconds(targetTimestamp: number | null): number {
  if (!targetTimestamp) return 0;
  const diff = Math.ceil((targetTimestamp - Date.now()) / 1000);
  return diff > 0 ? diff : 0;
}

export function useCountdown(targetTimestamp: number | null): number {
  const [secondsLeft, setSecondsLeft] = useState(() =>
    computeRemainingSeconds(targetTimestamp)
  );

  useEffect(() => {
    setSecondsLeft(computeRemainingSeconds(targetTimestamp));
    if (!targetTimestamp) return;

    const timer = window.setInterval(() => {
      const next = computeRemainingSeconds(targetTimestamp);
      setSecondsLeft(next);
      if (next <= 0) {
        window.clearInterval(timer);
      }
    }, 1000);

    return () => window.clearInterval(timer);
  }, [targetTimestamp]);

  return secondsLeft;
}
