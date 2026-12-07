import { useEffect, useSyncExternalStore } from "react";
import { secureStorage } from "@/core/storage/secureStorage";
import type { TabBarDesignVariant } from "./FloatingTabBar";

const STORAGE_KEY = "tab_bar_variant";
export const TAB_BAR_VARIANTS: readonly TabBarDesignVariant[] = ["split", "monochrome", "docked"];

let currentVariant: TabBarDesignVariant = "split";
let hydrated = false;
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

async function hydrateTabBarVariant() {
  if (hydrated) return;
  hydrated = true;
  try {
    const saved = await secureStorage.getItem(STORAGE_KEY);
    if (saved && TAB_BAR_VARIANTS.includes(saved as TabBarDesignVariant)) {
      currentVariant = saved as TabBarDesignVariant;
      notify();
    }
  } catch {
    // Ignore storage read errors and keep default
  }
}

export async function setTabBarVariant(nextVariant: TabBarDesignVariant) {
  currentVariant = nextVariant;
  notify();
  try {
    await secureStorage.setItem(STORAGE_KEY, nextVariant);
  } catch {
    // Ignore storage write errors
  }
}

export function useTabBarVariant() {
  const variant = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);

  useEffect(() => {
    void hydrateTabBarVariant();
  }, []);

  return {
    variant,
    setVariant: setTabBarVariant,
  };
}
