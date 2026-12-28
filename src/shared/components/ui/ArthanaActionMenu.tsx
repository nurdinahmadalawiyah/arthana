import { useThemeColor } from "heroui-native/hooks";
import { Menu } from "heroui-native/menu";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaIconButton } from "./ArthanaIconButton";

export interface ArthanaActionMenuItem {
  id: string;
  label: string;
  icon?: ArthanaIconName;
  isSelected?: boolean;
  danger?: boolean;
  onPress: () => void;
}

export interface ArthanaActionMenuProps {
  accessibilityLabel: string;
  items: readonly ArthanaActionMenuItem[];
  triggerIcon?: ArthanaIconName;
  width?: number;
  isDisabled?: boolean;
}

export function ArthanaActionMenu({
  accessibilityLabel,
  items,
  triggerIcon = "moreVertical",
  width = 176,
  isDisabled,
}: ArthanaActionMenuProps) {
  const [foreground, danger, accent] = useThemeColor(["foreground", "danger", "accent"]);

  return (
    <Menu>
      <Menu.Trigger asChild isDisabled={isDisabled}>
        <ArthanaIconButton
          icon={triggerIcon}
          size="sm"
          accessibilityLabel={accessibilityLabel}
          disabled={isDisabled}
          hitSlop={4}
        />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Overlay />
        <Menu.Content presentation="popover" align="end" width={width}>
          {items.map((item) => (
            <Menu.Item
              key={item.id}
              variant={item.danger ? "danger" : undefined}
              isSelected={item.isSelected}
              onPress={item.onPress}
            >
              {item.icon && (
                <ArthanaIcon name={item.icon} size={17} color={item.danger ? danger : foreground} />
              )}
              <Menu.ItemTitle>{item.label}</Menu.ItemTitle>
              {item.isSelected !== undefined && (
                <Menu.ItemIndicator iconProps={{ color: accent }} />
              )}
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu>
  );
}
