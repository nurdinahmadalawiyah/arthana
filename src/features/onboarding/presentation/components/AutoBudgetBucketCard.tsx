import React from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import {
  ArthanaIconButton,
  ArthanaCurrencyField,
  ArthanaIcon,
  type ArthanaIconName,
} from "@/shared/components/ui";
import { formatRupiahInput } from "@/core/utils/currency";

export interface AutoBudgetBucketItem {
  id: string;
  label: string;
  icon: ArthanaIconName;
  percent: number;
  amount: number;
}

export interface AutoBudgetBucketCardProps {
  item: AutoBudgetBucketItem;
  currencyPrefix: string;
  editable?: boolean;
  onDecrement?: () => void;
  onIncrement?: () => void;
  onAmountChange?: (amount: number) => void;
}

export function AutoBudgetBucketCard({
  item,
  currencyPrefix,
  editable = false,
  onDecrement,
  onIncrement,
  onAmountChange,
}: AutoBudgetBucketCardProps) {
  const { t } = useTranslation();
  const [foregroundColor, accentColor] = useThemeColor(["foreground", "accent"]);
  const formattedAmount = formatRupiahInput(item.amount);

  return (
    <View className="gap-2 px-4 py-4">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1 flex-row items-center gap-2.5">
          <ArthanaIcon name={item.icon} size={17} color={accentColor} />
          <Text className="flex-1 text-[15px] font-bold leading-5 text-foreground">
            {item.label}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          {editable && (
            <ArthanaIconButton
              icon="remove"
              iconSize={14}
              iconColor={foregroundColor}
              size="sm"
              className="h-11 w-11"
              disabled={item.percent <= 0}
              accessibilityLabel={t("budget.preview.decrease_a11y", { label: item.label })}
              onPress={onDecrement}
            />
          )}

          <Text className="min-w-11 text-center text-sm font-semibold text-muted">
            {item.percent}%
          </Text>

          {editable && (
            <ArthanaIconButton
              icon="add"
              iconSize={14}
              iconColor={foregroundColor}
              size="sm"
              className="h-11 w-11"
              disabled={item.percent >= 100}
              accessibilityLabel={t("budget.preview.increase_a11y", { label: item.label })}
              onPress={onIncrement}
            />
          )}
        </View>
      </View>

      {editable ? (
        <ArthanaCurrencyField
          amount={item.amount || null}
          onAmountChange={(value) => onAmountChange?.(value ?? 0)}
          prefix={currencyPrefix}
          prefixClassName="text-sm"
          inputClassName="text-[18px] font-extrabold tracking-tight text-foreground"
          accessibilityLabel={t("budget.preview.amount_a11y", { label: item.label })}
        />
      ) : (
        <Text className="text-lg font-semibold text-foreground">
          {currencyPrefix} {formattedAmount || "0"}
        </Text>
      )}
    </View>
  );
}
