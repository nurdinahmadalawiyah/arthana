import { Tabs } from "expo-router";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { ArthanaIcon } from "@/shared/components/icons";
import { FloatingTabBar } from "@/shared/components/layout";
import { useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";

export default function TabsLayout(): JSX.Element {
  const { t } = useTranslation();
  const { variant } = useTabBarVariant();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} variant={variant} />}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: t("dashboard.tabs.dashboard"),
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon
              name={focused ? "home" : "homeOutline"}
              size={21}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions"
        options={{
          title: t("dashboard.tabs.transactions"),
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon
              name={focused ? "transactions" : "transactionsOutline"}
              size={21}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="goals"
        options={{
          title: t("dashboard.tabs.goals"),
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon
              name={focused ? "goals" : "goalsOutline"}
              size={21}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="gold-vault"
        options={{
          title: t("dashboard.tabs.gold_vault"),
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon
              name={focused ? "gold" : "goldOutline"}
              size={21}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
