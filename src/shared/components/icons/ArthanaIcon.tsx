import React, { type ComponentProps } from "react";
import { Ionicons } from "@expo/vector-icons";
import type { ColorValue } from "react-native";

import type { ArthanaIconName } from "@/shared/types/icon-name";

export type { ArthanaIconName } from "@/shared/types/icon-name";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

/**
 * Semantic icon registry for Arthana.
 * To switch icon libraries (e.g. Lucide, Phosphor), update only this map and render logic.
 */
export const ARTHANA_ICON_MAP = {
  // Navigation & Tabs
  home: "home",
  homeOutline: "home-outline",
  transactions: "receipt",
  transactionsOutline: "receipt-outline",
  goals: "flag",
  goalsOutline: "flag-outline",
  gold: "sparkles",
  goldOutline: "sparkles-outline",

  // Common Actions & UI
  add: "add",
  remove: "remove",
  moreVertical: "ellipsis-vertical",
  edit: "pencil-outline",
  calendar: "calendar-outline",
  search: "search-outline",
  close: "close",
  back: "arrow-back",
  backspace: "backspace-outline",
  trash: "trash-outline",
  chevronRight: "chevron-forward",
  chevronLeft: "chevron-back",
  chevronDown: "chevron-down",
  bell: "notifications-outline",
  settings: "settings-outline",
  sun: "sunny-outline",
  moon: "moon-outline",
  globe: "globe-outline",
  refresh: "refresh-outline",
  sliders: "options-outline",
  filter: "funnel",
  filterOutline: "funnel-outline",
  grid: "grid-outline",
  image: "image-outline",
  documentText: "document-text-outline",
  download: "download-outline",
  logIn: "log-in-outline",
  logOut: "log-out-outline",
  cloudBackup: "cloud-upload-outline",
  cloudRestore: "cloud-download-outline",

  // Status & Feedback
  checkCircle: "checkmark-circle",
  alertCircle: "alert-circle",
  shield: "shield-checkmark",
  shieldOutline: "shield-checkmark-outline",
  lockClosed: "lock-closed-outline",
  fingerprint: "finger-print-outline",
  incomeArrow: "arrow-down-circle",
  expenseArrow: "arrow-up-circle",
  transfer: "swap-horizontal-outline",

  // Categories, Finance & Onboarding
  badge: "ribbon-outline",
  trophy: "trophy-outline",
  clock: "time-outline",
  pieChart: "pie-chart-outline",
  chat: "chatbubble-ellipses",
  shoppingBag: "bag-handle-outline",
  trendingUp: "trending-up-outline",
  coffee: "cafe-outline",
  restaurant: "restaurant-outline",
  bus: "bus-outline",
  medkit: "medkit-outline",
  headset: "headset-outline",
  cart: "cart-outline",
  wallet: "wallet-outline",
  cash: "cash-outline",
  bank: "business-outline",
  card: "card-outline",
  gift: "gift-outline",
  bolt: "flash-outline",
  airplane: "airplane-outline",
  airplaneFilled: "airplane",
  heart: "heart-outline",
  heartFilled: "heart",
  laptop: "laptop-outline",
  laptopFilled: "laptop",
} as const satisfies Record<ArthanaIconName, IoniconName>;

export interface ArthanaIconProps {
  name: ArthanaIconName;
  size?: number;
  color?: ColorValue;
}

export function ArthanaIcon({ name, size = 20, color }: ArthanaIconProps) {
  // RN 0.88's `ColorValue` also admits `null` and processed numbers, which Ionicons rejects.
  const resolvedColor = color === null || typeof color === "number" ? undefined : color;
  return <Ionicons name={ARTHANA_ICON_MAP[name]} size={size} color={resolvedColor} />;
}
