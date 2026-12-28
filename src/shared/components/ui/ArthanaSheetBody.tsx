import { createContext, useContext, type ComponentProps } from "react";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaSheetScrollView } from "./ArthanaSheetScrollView";
import { ArthanaScrollShadow } from "./ArthanaScrollShadow";

export const SheetBodyContext = createContext({ isSideSheet: false, withScrollShadow: true });

type SheetBodyProps = ComponentProps<typeof ArthanaSheetScrollView> & {
  withScrollShadow?: boolean;
};
export function ArthanaSheetBody({ children, withScrollShadow, ...props }: SheetBodyProps) {
  const sheet = useContext(SheetBodyContext);
  const overlay = useThemeColor("overlay");
  // Only a side sheet owns the viewport. A bottom sheet can also be used on tablets.
  if (sheet.isSideSheet) return <>{children}</>;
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
  return (withScrollShadow ?? sheet.withScrollShadow) ? (
    <ArthanaScrollShadow className="shrink" color={overlay}>
      {scroll}
    </ArthanaScrollShadow>
  ) : (
    scroll
  );
}
