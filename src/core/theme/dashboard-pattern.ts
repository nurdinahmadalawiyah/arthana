import { create } from "zustand";
import { ValidationException } from "@/core/errors";
import { APP_PREFERENCE_KEYS, secureStorage } from "@/core/storage/secureStorage";

export const DASHBOARD_PATTERNS = [
  "contour",
  "waves",
  "geometric",
  "mesh",
  "doodle",
  "plain",
] as const;
export type DashboardPattern = (typeof DASHBOARD_PATTERNS)[number];

const DEFAULT_PATTERN: DashboardPattern = "contour";
const usePatternStore = create<{ pattern: DashboardPattern }>(() => ({ pattern: DEFAULT_PATTERN }));

export function useDashboardPattern() {
  return usePatternStore((state) => state.pattern);
}

export function isDashboardPattern(value: unknown): value is DashboardPattern {
  return DASHBOARD_PATTERNS.some((pattern) => pattern === value);
}

export async function restoreDashboardPattern() {
  const saved = await secureStorage.getItem(APP_PREFERENCE_KEYS.dashboardPattern);
  usePatternStore.setState({ pattern: isDashboardPattern(saved) ? saved : DEFAULT_PATTERN });
}

export async function saveDashboardPattern(pattern: string) {
  if (!isDashboardPattern(pattern)) throw new ValidationException("invalid-dashboard-pattern");
  await secureStorage.setItem(APP_PREFERENCE_KEYS.dashboardPattern, pattern);
  usePatternStore.setState({ pattern });
}

export function resetDashboardPattern() {
  usePatternStore.setState({ pattern: DEFAULT_PATTERN });
}
