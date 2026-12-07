import React, { type ComponentProps } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { Chip } from "heroui-native/chip";
import { Description } from "heroui-native/description";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import { INCOME_PRESETS } from "../../domain/incomeSetupConfig";
import { ArthanaCurrencyField } from "@/shared/components/ui";

export interface IncomeSetupCardProps {
  amount: number | null;
  onSelectPreset: (amount: number) => void;
  keypad: NonNullable<ComponentProps<typeof ArthanaCurrencyField>["keypad"]>;
}

export function IncomeSetupCard({ amount, onSelectPreset, keypad }: IncomeSetupCardProps) {
  const { t } = useTranslation();
  return (
    <Animated.View entering={FadeInDown.duration(300).delay(80)} className="w-full">
      <Card
        variant="default"
        className="w-full rounded-3xl border border-border bg-surface p-5 tablet:p-6"
      >
        <Card.Body className="gap-4">
          <TextField className="gap-2">
            <ArthanaCurrencyField
              amount={amount}
              keypad={keypad}
              prefix={t("budget.income.currency_prefix")}
              placeholder={t("budget.income.field_placeholder")}
              inputClassName="text-[18px] font-extrabold tracking-tight text-foreground"
              accessibilityLabel={t("budget.income.field_label")}
            />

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
                  onPress={() => onSelectPreset(preset.amount)}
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
