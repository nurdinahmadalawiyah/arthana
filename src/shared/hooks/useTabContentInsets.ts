import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useResponsive } from "./useResponsive";
import { useTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import {
  FLOATING_TAB_BAR_OFFSET,
  NAVIGATION_RAIL_WIDTH,
} from "@/shared/components/layout/FloatingTabBar";

export function useTabContentInsets(minimumBottom = 14) {
  const insets = useSafeAreaInsets();
  const { isTabletLayout } = useResponsive();
  const { variant } = useTabBarVariant();
  return {
    insets,
    isTabletLayout,
    variant,
    floatingRailInset:
      isTabletLayout && variant !== "docked" ? NAVIGATION_RAIL_WIDTH + insets.left : 0,
    bottomContentInset:
      Math.max(insets.bottom, minimumBottom) + (isTabletLayout ? 0 : FLOATING_TAB_BAR_OFFSET),
  };
}
