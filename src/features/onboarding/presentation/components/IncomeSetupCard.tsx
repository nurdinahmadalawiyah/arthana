import React, { type ComponentProps } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { INCOME_PRESETS } from "../utils/income-setup-presets";
import {
  ArthanaCard,
  ArthanaChip,
  ArthanaCurrencyField,
  ArthanaFormField,
} from "@/shared/components/ui";

export interface IncomeSetupCardProps {
  amount: number | null;
  onSelectPreset: (amount: number) => void;
  keypad: NonNullable<ComponentProps<typeof ArthanaCurrencyField>["keypad"]>;
}

export function IncomeSetupCard({ amount, onSelectPreset, keypad }: IncomeSetupCardProps) {
  const { t } = useTranslation();
  return (
    <Animated.View entering={FadeInDown.duration(300).delay(80)} className="w-full">
      <ArthanaCard className="w-full p-5 tablet:p-6">
        <ArthanaCard.Body className="gap-4">
          <ArthanaFormField
            description={t("budget.income.field_helper")}
            descriptionClassName="text-[12px] leading-4.5 text-muted"
          >
            <ArthanaCurrencyField
              amount={amount}
              keypad={keypad}
              prefix={t("budget.income.currency_prefix")}
              placeholder={t("budget.income.field_placeholder")}
              inputClassName="text-[18px] font-extrabold tracking-tight text-foreground"
              accessibilityLabel={t("budget.income.field_label")}
            />
          </ArthanaFormField>

          <View className="flex-row flex-wrap gap-2">
            {INCOME_PRESETS.map((preset) => {
              const isSelected = amount === preset.amount;

              return (
                <ArthanaChip
                  key={preset.id}
                  variant={isSelected ? "primary" : "secondary"}
                  size="md"
                  color={isSelected ? "accent" : "default"}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  onPress={() => onSelectPreset(preset.amount)}
                  className="rounded-full px-3.5"
                >
                  <ArthanaChip.Label className="text-[13px] font-semibold">
                    {t(preset.labelKey)}
                  </ArthanaChip.Label>
                </ArthanaChip>
              );
            })}
          </View>
        </ArthanaCard.Body>
      </ArthanaCard>
    </Animated.View>
  );
}
