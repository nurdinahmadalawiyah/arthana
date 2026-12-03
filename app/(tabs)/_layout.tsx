import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ComponentProps, JSX } from "react";
import { useTranslation } from "react-i18next";
import type { ColorValue } from "react-native";
import { FloatingTabBar } from "@/shared/components/layout";

type IoniconName = ComponentProps<typeof Ionicons>["name"];

function TabIcon({ name, color }: { name: IoniconName; color: ColorValue }): JSX.Element {
  // RN 0.88's `ColorValue` also admits `null` and processed numbers, which Ionicons rejects.
  const iconColor = color === null || typeof color === "number" ? undefined : color;
  return <Ionicons name={name} size={21} color={iconColor} />;
}

export default function TabsLayout(): JSX.Element {
  const { t } = useTranslation();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: t("dashboard.tabs.dashboard"),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "home" : "home-outline"} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: t("dashboard.tabs.transactions"),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "receipt" : "receipt-outline"} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: t("dashboard.tabs.goals"),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "flag" : "flag-outline"} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="gold-vault"
        options={{
          title: t("dashboard.tabs.gold_vault"),
          tabBarIcon: ({ color, focused }) => (
            <TabIcon name={focused ? "sparkles" : "sparkles-outline"} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
