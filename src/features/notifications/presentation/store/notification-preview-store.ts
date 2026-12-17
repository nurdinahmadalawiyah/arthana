import { create } from "zustand";
import type { ArthanaIconName } from "@/shared/components/icons";
import type { ArthanaIconBoxTone } from "@/shared/components/ui";

export const NOTIFICATION_GROUPS = ["today", "yesterday", "earlier"] as const;

type NotificationGroup = (typeof NOTIFICATION_GROUPS)[number];

// UI fixtures only. Read receipts are kept in memory until the app restarts.
export const NOTIFICATION_PREVIEW = [
  { id: "budget", group: "today", icon: "alertCircle", tone: "warning", unread: true },
  { id: "goal", group: "today", icon: "goalsOutline", tone: "accent", unread: true },
  { id: "gold", group: "yesterday", icon: "goldOutline", tone: "warning", unread: true },
  { id: "insight", group: "yesterday", icon: "pieChart", tone: "accent", unread: false },
  { id: "monthly_budget", group: "earlier", icon: "wallet", tone: "neutral", unread: false },
  { id: "welcome", group: "earlier", icon: "heart", tone: "neutral", unread: false },
] as const satisfies readonly {
  id: string;
  group: NotificationGroup;
  icon: ArthanaIconName;
  tone: ArthanaIconBoxTone;
  unread: boolean;
}[];

export type NotificationPreview = (typeof NOTIFICATION_PREVIEW)[number];
type NotificationId = NotificationPreview["id"];

interface NotificationPreviewState {
  unreadIds: readonly NotificationId[];
  markAsRead: (id: NotificationId) => void;
  markAllAsRead: () => void;
}

export const useNotificationPreviewStore = create<NotificationPreviewState>((set) => ({
  unreadIds: NOTIFICATION_PREVIEW.filter((notification) => notification.unread).map(
    (notification) => notification.id
  ),
  markAsRead: (id) =>
    set((state) => ({ unreadIds: state.unreadIds.filter((unreadId) => unreadId !== id) })),
  markAllAsRead: () => set({ unreadIds: [] }),
}));
