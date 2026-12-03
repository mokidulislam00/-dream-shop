import { useCallback, useEffect, useState } from "react";

// Counts down whole seconds, for "resend in 42s" buttons.
export function useCountdown(initialSeconds = 0) {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) {
      return;
    }

    const timer = window.setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  const start = useCallback((value: number) => setSeconds(value), []);

  return { seconds, start };
}
