import type { ReactNode } from "react";
import { ArthanaBottomSheet, type ArthanaBottomSheetProps } from "./ArthanaBottomSheet";
import { ArthanaOptionList, type ArthanaOptionListProps } from "./ArthanaOptionList";

type OptionPickerSheetProps = Omit<
  ArthanaBottomSheetProps,
  "children" | "scrollable" | "androidScrollMode"
> &
  Pick<ArthanaOptionListProps, "options" | "selectedValue" | "onValueChange" | "itemClassName"> & {
    children?: ReactNode;
  };

export function ArthanaOptionPickerSheet({
  options,
  selectedValue,
  onValueChange,
  itemClassName,
  children,
  ...props
}: OptionPickerSheetProps) {
  return (
    <ArthanaBottomSheet {...props} scrollable androidScrollMode="native">
      {children}
      <ArthanaOptionList
        options={options}
        selectedValue={selectedValue}
        onValueChange={onValueChange}
        itemSurface="surface-secondary"
        itemClassName={itemClassName}
      />
    </ArthanaBottomSheet>
  );
}
