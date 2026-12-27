import { logException } from "@/core/logger/logger";
import { useEffect, useSyncExternalStore } from "react";
import { APP_PREFERENCE_KEYS, secureStorage } from "@/core/storage/secureStorage";
import type { TabBarDesignVariant } from "./FloatingTabBar";

const DEFAULT_VARIANT: TabBarDesignVariant = "split";
export const TAB_BAR_VARIANTS: readonly TabBarDesignVariant[] = ["split", "monochrome", "docked"];

let currentVariant: TabBarDesignVariant = DEFAULT_VARIANT;
let hydration: Promise<void> | undefined;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return currentVariant;
}

function hydrateTabBarVariant() {
  hydration ??= secureStorage.getItem(APP_PREFERENCE_KEYS.tabBarVariant).then((saved) => {
    if (saved && TAB_BAR_VARIANTS.includes(saved as TabBarDesignVariant)) {
      currentVariant = saved as TabBarDesignVariant;
      notify();
    }
  });
  return hydration;
}

export async function setTabBarVariant(nextVariant: TabBarDesignVariant) {
  await hydrateTabBarVariant().catch((error) => logException("[Preferences] navigation", error));
  await secureStorage.setItem(APP_PREFERENCE_KEYS.tabBarVariant, nextVariant);
  currentVariant = nextVariant;
  notify();
}

export async function resetTabBarVariant() {
  await hydrateTabBarVariant().catch((error) => logException("[Preferences] navigation", error));
  currentVariant = DEFAULT_VARIANT;
  notify();
}

export function useTabBarVariant() {
  const variant = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    void hydrateTabBarVariant().catch((error) => logException("[Preferences] navigation", error));
  }, []);

  return {
    variant,
    setVariant: setTabBarVariant,
  };
}
