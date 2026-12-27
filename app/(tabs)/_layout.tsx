import { useTabContentInsets } from "@/shared/hooks/useTabContentInsets";
import { Tabs } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { ArthanaIcon } from "@/shared/components/icons";
import { FloatingTabBar } from "@/shared/components/layout";

export default function TabsLayout(): JSX.Element {
  const { t } = useTranslation();
  const { variant, isTabletLayout, floatingRailInset } = useTabContentInsets();
  const backgroundColor = useThemeColor("background");

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: isTabletLayout ? "left" : "bottom",
        sceneStyle: floatingRailInset
          ? { paddingLeft: floatingRailInset, backgroundColor }
          : undefined,
      }}
      tabBar={(props) => <FloatingTabBar {...props} variant={variant} />}
    >
      <Tabs.Screen
        name="dashboard/index"
        options={{
          title: t("dashboard.tabs.dashboard"),
          sceneStyle: undefined,
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon name={focused ? "home" : "homeOutline"} size={21} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="transactions/index"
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
        name="goals/index"
        options={{
          title: t("dashboard.tabs.goals"),
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon name={focused ? "goals" : "goalsOutline"} size={21} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="gold-vault/index"
        options={{
          title: t("dashboard.tabs.gold_vault"),
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon name={focused ? "gold" : "goldOutline"} size={21} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
