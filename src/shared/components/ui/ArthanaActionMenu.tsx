import { useThemeColor } from "heroui-native/hooks";
import { Menu } from "heroui-native/menu";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaIconButton } from "./ArthanaIconButton";

export interface ArthanaActionMenuItem {
  id: string;
  label: string;
  icon: ArthanaIconName;
  danger?: boolean;
  onPress: () => void;
}

export interface ArthanaActionMenuProps {
  accessibilityLabel: string;
  items: readonly ArthanaActionMenuItem[];
}

export function ArthanaActionMenu({ accessibilityLabel, items }: ArthanaActionMenuProps) {
  const [foreground, danger] = useThemeColor(["foreground", "danger"]);

  return (
    <Menu>
      <Menu.Trigger asChild>
        <ArthanaIconButton
          icon="moreVertical"
          size="sm"
          accessibilityLabel={accessibilityLabel}
          hitSlop={4}
        />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Overlay />
        <Menu.Content presentation="popover" align="end" width={176}>
          {items.map((item) => (
            <Menu.Item
              key={item.id}
              variant={item.danger ? "danger" : undefined}
              onPress={item.onPress}
            >
              <ArthanaIcon name={item.icon} size={17} color={item.danger ? danger : foreground} />
              <Menu.ItemTitle>{item.label}</Menu.ItemTitle>
            </Menu.Item>
          ))}
        </Menu.Content>
      </Menu.Portal>
    </Menu>
  );
}
