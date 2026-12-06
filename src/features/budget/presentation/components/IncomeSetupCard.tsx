import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { Chip } from "heroui-native/chip";
import { Description } from "heroui-native/description";
import { InputGroup } from "heroui-native/input-group";
import { Label } from "heroui-native/label";
import { Separator } from "heroui-native/separator";
import { Surface } from "heroui-native/surface";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import { ArthanaCatMascot } from "@/shared/components/ui";
import {
  formatRupiahInput,
  INCOME_PRESETS,
  parseCurrencyDigits,
} from "../../domain/incomeSetupConfig";

export interface IncomeSetupCardProps {
  amount: number;
  onAmountChange: (amount: number) => void;
  personaNote: string;
  personaId: BudgetingPersonaId;
}

export function IncomeSetupCard({
  amount,
  onAmountChange,
  personaNote,
  personaId,
}: IncomeSetupCardProps) {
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
            <Label>
              <Label.Text className="text-[14px] font-semibold text-foreground">
                {t("budget.income.field_label")}
              </Label.Text>
            </Label>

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

              <InputGroup.Suffix isDecorative>
                <Text className="text-[13px] font-medium text-muted">
                  {t("budget.income.period_suffix")}
                </Text>
              </InputGroup.Suffix>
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

          <Separator className="my-1" />

          <Surface
            variant="secondary"
            className="flex-row items-center gap-3 rounded-2xl border border-border/60 p-3.5"
          >
            <View className="flex-1 gap-0.5">
              <Text className="text-[13px] font-bold text-foreground">
                {t("budget.income.tips_title")}
              </Text>
              <Text className="text-[12px] leading-4.5 text-muted">
                {t("budget.income.tips_desc")}
              </Text>
            </View>

            <ArthanaCatMascot personaId={personaId} pose="pose_21_uang_masuk" size={44} />
          </Surface>

          <Separator className="my-1" />

          <Text className="text-[12px] leading-4.5 text-muted">{personaNote}</Text>
        </Card.Body>
      </Card>
    </Animated.View>
  );
}
