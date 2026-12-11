import { Tabs } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import type { JSX } from "react";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTransactionEntryStore } from "@/features/transactions/presentation/store/transactionEntryStore";
import { ArthanaIcon } from "@/shared/components/icons";
import { FloatingTabBar, NAVIGATION_RAIL_WIDTH } from "@/shared/components/layout";
import { useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import { useResponsive } from "@/shared/hooks/useResponsive";

export default function TabsLayout(): JSX.Element {
  const { t } = useTranslation();
  const { variant } = useTabBarVariant();
  const { isTabletLayout } = useResponsive();
  const { left } = useSafeAreaInsets();
  const backgroundColor = useThemeColor("background");
  const openAddTransaction = useTransactionEntryStore((state) => state.open);
  const floatingRailInset =
    isTabletLayout && variant !== "docked" ? NAVIGATION_RAIL_WIDTH + left : 0;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarPosition: isTabletLayout ? "left" : "bottom",
        sceneStyle: floatingRailInset
          ? { paddingLeft: floatingRailInset, backgroundColor }
          : undefined,
      }}
      tabBar={(props) => (
        <FloatingTabBar
          {...props}
          variant={variant}
          onPressAddTransaction={() => openAddTransaction()}
        />
      )}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: t("dashboard.tabs.dashboard"),
          sceneStyle: undefined,
          tabBarIcon: ({ color, focused }) => (
            <ArthanaIcon name={focused ? "home" : "homeOutline"} size={21} color={color} />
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
            <ArthanaIcon name={focused ? "goals" : "goalsOutline"} size={21} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="gold-vault"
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
