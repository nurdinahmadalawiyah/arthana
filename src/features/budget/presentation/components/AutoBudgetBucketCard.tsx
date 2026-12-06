import React from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { InputGroup } from "heroui-native/input-group";
import { useTranslation } from "react-i18next";
import { ArthanaButton, ArthanaIcon } from "@/shared/components/ui";
import { formatRupiahInput, parseCurrencyDigits } from "../../domain/incomeSetupConfig";

export interface AutoBudgetBucketItem {
  id: string;
  label: string;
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
  const foregroundColor = useThemeColor("foreground");
  const formattedAmount = formatRupiahInput(item.amount);

  return (
    <View className="gap-2 px-4 py-4">
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1 flex-row items-center gap-2.5">
          <Text className="flex-1 text-[15px] font-bold leading-5 text-foreground">
            {item.label}
          </Text>
        </View>

        <View className="flex-row items-center gap-1.5">
          {editable && (
            <ArthanaButton
              isIconOnly
              variant="secondary"
              size="sm"
              className="h-11 w-11"
              isDisabled={item.percent <= 0}
              accessibilityLabel={t("budget.preview.decrease_a11y", { label: item.label })}
              onPress={onDecrement}
            >
              <ArthanaIcon name="remove" size={14} color={foregroundColor} />
            </ArthanaButton>
          )}

          <Text className="min-w-11 text-center text-sm font-semibold text-muted">
            {item.percent}%
          </Text>

          {editable && (
            <ArthanaButton
              isIconOnly
              variant="secondary"
              size="sm"
              className="h-11 w-11"
              isDisabled={item.percent >= 100}
              accessibilityLabel={t("budget.preview.increase_a11y", { label: item.label })}
              onPress={onIncrement}
            >
              <ArthanaIcon name="add" size={14} color={foregroundColor} />
            </ArthanaButton>
          )}
        </View>
      </View>

      {editable ? (
        <InputGroup>
          <InputGroup.Prefix isDecorative>
            <Text className="text-[14px] font-semibold text-muted">{currencyPrefix}</Text>
          </InputGroup.Prefix>

          <InputGroup.Input
            value={formattedAmount}
            onChangeText={(text) => onAmountChange?.(parseCurrencyDigits(text))}
            placeholder="0"
            keyboardType="number-pad"
            returnKeyType="done"
            className="text-[18px] font-extrabold tracking-tight text-foreground"
            accessibilityLabel={t("budget.preview.amount_a11y", { label: item.label })}
          />
        </InputGroup>
      ) : (
        <Text className="text-lg font-semibold text-foreground">
          {currencyPrefix} {formattedAmount || "0"}
        </Text>
      )}
    </View>
  );
}
