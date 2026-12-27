import { useThemeColor } from "heroui-native/hooks";
import { Menu } from "heroui-native/menu";
import { ArthanaIcon, type ArthanaIconName } from "../icons/ArthanaIcon";
import { ArthanaButton } from "./ArthanaButton";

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
        <ArthanaButton
          variant="secondary"
          size="sm"
          isIconOnly
          className="h-9 w-9"
          accessibilityLabel={accessibilityLabel}
          hitSlop={4}
        >
          <ArthanaIcon name="moreVertical" size={18} color={foreground} />
        </ArthanaButton>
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
