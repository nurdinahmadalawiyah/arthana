import React from "react";
import { Text, View } from "react-native";
import { ArthanaSwitch } from "./ArthanaSwitch";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaIcon, type ArthanaIconName } from "@/shared/components/icons";
import { ArthanaListRow } from "./ArthanaListRow";
import { ArthanaIconBox } from "./ArthanaIconBox";
import { ArthanaSectionHeader } from "./ArthanaSectionHeader";
import { arthanaTypography } from "./ArthanaTypography";
import { ArthanaGroupedCard } from "./ArthanaGroupedCard";

export interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  return (
    <View className="gap-2">
      <ArthanaSectionHeader title={title} variant="compact" />
      <ArthanaGroupedCard>{children}</ArthanaGroupedCard>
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

  const isSwitchRow = typeof switchValue === "boolean" && onSwitchChange !== undefined;
  const iconColor = isDanger ? dangerColor : foregroundColor;

  const content = (
    <>
      <ArthanaIconBox
        name={icon}
        size={18}
        boxSize={36}
        iconColor={iconColor}
        className={`rounded-full border ${isDanger ? "border-danger/25 bg-danger/10" : "border-border bg-background"}`}
      />

      <View className="flex-1 gap-0.5">
        <Text
          className={`${arthanaTypography.rowTitle} ${isDanger ? "text-danger" : "text-foreground"}`}
        >
          {title}
        </Text>
        {subtitle && (
          <Text numberOfLines={2} className={arthanaTypography.rowDescription}>
            {subtitle}
          </Text>
        )}
      </View>

      {valueText && <Text className="text-[13px] font-medium text-muted">{valueText}</Text>}

      {isSwitchRow && (
        <ArthanaSwitch
          isSelected={switchValue}
          onSelectedChange={onSwitchChange}
          accessibilityLabel={accessibilityLabel ?? title}
        />
      )}

      {showChevron && !isSwitchRow && (
        <ArthanaIcon name="chevronRight" size={18} color={mutedColor} />
      )}
    </>
  );

  const className = `py-3.5 ${!isLast ? "border-b border-border" : ""}`;
  if (isSwitchRow || !onPress) {
    return <ArthanaListRow className={className}>{content}</ArthanaListRow>;
  }
  return (
    <ArthanaListRow
      onPress={onPress}
      accessibilityLabel={accessibilityLabel ?? title}
      className={`${className} active:bg-background/50`}
    >
      {content}
    </ArthanaListRow>
  );
}
