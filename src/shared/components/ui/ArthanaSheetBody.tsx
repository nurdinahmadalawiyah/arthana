import type { ComponentProps } from "react";
import { useThemeColor } from "heroui-native/hooks";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaSheetScrollView } from "./ArthanaSheetScrollView";
import { ArthanaScrollShadow } from "./ArthanaScrollShadow";

type SheetBodyProps = ComponentProps<typeof ArthanaSheetScrollView> & {
  withScrollShadow?: boolean;
};
export function ArthanaSheetBody({ children, withScrollShadow = true, ...props }: SheetBodyProps) {
  const { isTabletLayout } = useResponsive();
  const overlay = useThemeColor("overlay");
  // Tablet renderer owns the scroll viewport; never nest another scroll view there.
  if (isTabletLayout) return <>{children}</>;
  const scroll = (
    <ArthanaSheetScrollView
      nestedScrollEnabled
      showsVerticalScrollIndicator={false}
      className="shrink"
      {...props}
    >
      {children}
    </ArthanaSheetScrollView>
  );
  return withScrollShadow ? (
    <ArthanaScrollShadow className="shrink" color={overlay} size={36}>
      {scroll}
    </ArthanaScrollShadow>
  ) : (
    scroll
  );
}
