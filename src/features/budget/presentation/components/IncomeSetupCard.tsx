import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { Chip } from "heroui-native/chip";
import { Description } from "heroui-native/description";
import { InputGroup } from "heroui-native/input-group";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import {
  formatRupiahInput,
  INCOME_PRESETS,
  parseCurrencyDigits,
} from "../../domain/incomeSetupConfig";

export interface IncomeSetupCardProps {
  amount: number;
  onAmountChange: (amount: number) => void;
}

export function IncomeSetupCard({ amount, onAmountChange }: IncomeSetupCardProps) {
  const { t } = useTranslation();
  const formattedValue = formatRupiahInput(amount);

  const handleChangeText = (text: string) => {
    onAmountChange(parseCurrencyDigits(text));
  };

  return (
    <Animated.View entering={FadeInDown.duration(300).delay(80)} className="w-full">
      <Card
        variant="default"
        className="w-full rounded-3xl border border-border bg-surface p-5 md:p-6"
      >
        <Card.Body className="gap-4">
          <TextField className="gap-2">
            <InputGroup>
              <InputGroup.Prefix isDecorative>
                <Text className="text-[16px] font-semibold text-muted">
                  {t("budget.income.currency_prefix")}
                </Text>
              </InputGroup.Prefix>

              <InputGroup.Input
                value={formattedValue}
                onChangeText={handleChangeText}
                placeholder={t("budget.income.field_placeholder")}
                keyboardType="number-pad"
                returnKeyType="done"
                className="text-[18px] font-extrabold tracking-tight text-foreground"
                accessibilityLabel={t("budget.income.field_label")}
              />
            </InputGroup>

            <Description className="text-[12px] leading-4.5 text-muted">
              {t("budget.income.field_helper")}
            </Description>
          </TextField>

          <View className="flex-row flex-wrap gap-2">
            {INCOME_PRESETS.map((preset) => {
              const isSelected = amount === preset.amount;

              return (
                <Chip
                  key={preset.id}
                  variant={isSelected ? "primary" : "secondary"}
                  size="md"
                  color={isSelected ? "accent" : "default"}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onAmountChange(preset.amount)}
                  className="rounded-full px-3.5"
                >
                  <Chip.Label className="text-[13px] font-semibold">
                    {t(preset.labelKey)}
                  </Chip.Label>
                </Chip>
              );
            })}
          </View>
        </Card.Body>
      </Card>
    </Animated.View>
  );
}
