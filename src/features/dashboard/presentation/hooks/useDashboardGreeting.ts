import { useEffect, useState } from "react";
import { AppState } from "react-native";

function getGreetingKey(date: Date) {
  const hour = date.getHours();

  if (hour >= 5 && hour < 12) return "dashboard.greeting.morning";
  if (hour >= 12 && hour < 15) return "dashboard.greeting.midday";
  if (hour >= 15 && hour < 18) return "dashboard.greeting.afternoon";
  return "dashboard.greeting.evening";
}

export function useDashboardGreeting() {
  const [greetingKey, setGreetingKey] = useState(() => getGreetingKey(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;

    function stopTimer() {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
    }

    function refresh() {
      stopTimer();
      const now = new Date();
      setGreetingKey(getGreetingKey(now));

      // Align to the next local minute so greeting boundaries update without reopening the app.
      timer = setTimeout(refresh, 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds()));
    }

    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        refresh();
      } else {
        stopTimer();
      }
    });

    if (AppState.currentState === "active" || AppState.currentState === null) {
      refresh();
    }

    return () => {
      stopTimer();
      subscription.remove();
    };
  }, []);

  return greetingKey;
}
