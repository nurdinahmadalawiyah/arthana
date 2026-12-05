import React from "react";
import { Pressable, Text, View } from "react-native";
import { Surface } from "heroui-native/surface";
import { Switch } from "heroui-native/switch";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, type ArthanaIconName } from "@/shared/components/icons";

export interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View className="gap-2">
      <Text className="px-1 text-[12px] font-bold uppercase tracking-wider text-muted">
        {title}
      </Text>
      <Surface className="overflow-hidden rounded-3xl border border-border bg-surface">
        {children}
      </Surface>
    </View>
  );
}

export interface SettingsRowProps {
  icon: ArthanaIconName;
  title: string;
  subtitle?: string;
  valueText?: string;
  showChevron?: boolean;
  isDanger?: boolean;
  isLast?: boolean;
  switchValue?: boolean;
  onSwitchChange?: (value: boolean) => void;
  onPress?: () => void;
  accessibilityLabel?: string;
}

export function SettingsRow({
  icon,
  title,
  subtitle,
  valueText,
  showChevron = false,
  isDanger = false,
  isLast = false,
  switchValue,
  onSwitchChange,
  onPress,
  accessibilityLabel,
}: SettingsRowProps) {
  const [foregroundColor, mutedColor, dangerColor] = useThemeColor([
    "foreground",
    "muted",
    "danger",
  ]);

  const isSwitchRow = typeof switchValue === "boolean" && Boolean(onSwitchChange);
  const iconColor = isDanger ? dangerColor : foregroundColor;

  const content = (
    <View
      className={`flex-row items-center gap-3.5 px-4 py-3.5 ${
        !isLast ? "border-b border-border" : ""
      }`}
    >
      <View
        className={`h-9 w-9 items-center justify-center rounded-full border ${
          isDanger
            ? "border-danger/25 bg-danger/10"
            : "border-border bg-background"
        }`}
      >
        <ArthanaIcon name={icon} size={18} color={iconColor} />
      </View>

      <View className="flex-1 gap-0.5">
        <Text
          className={`text-[15px] font-semibold ${
            isDanger ? "text-danger" : "text-foreground"
          }`}
        >
          {title}
        </Text>
        {subtitle && (
          <Text numberOfLines={2} className="text-[12px] leading-4 text-muted">
            {subtitle}
          </Text>
        )}
      </View>

      {valueText && (
        <Text className="text-[13px] font-medium text-muted">{valueText}</Text>
      )}

      {isSwitchRow && (
        <Switch
          isSelected={switchValue}
          onSelectedChange={onSwitchChange}
          accessibilityLabel={accessibilityLabel ?? title}
        />
      )}

      {showChevron && !isSwitchRow && (
        <ArthanaIcon name="chevronRight" size={18} color={mutedColor} />
      )}
    </View>
  );

  if (isSwitchRow || !onPress) {
    return content;
  }

  return (
    <Pressable
      onPress={onPress} 
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      className="active:bg-background/50"
    >
      {content}
    </Pressable>
  );
}