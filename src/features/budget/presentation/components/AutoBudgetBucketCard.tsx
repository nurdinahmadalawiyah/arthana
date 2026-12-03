import React from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { InputGroup } from "heroui-native/input-group";
import { Surface } from "heroui-native/surface";
import { useTranslation } from "react-i18next";
import type { ConfirmItemTone } from "@/features/quiz/domain/quizRevealConfig";
import { ArthanaButton } from "@/shared/components/ui";
import { FUNDING_SOURCE_PRESETS } from "../../domain/autoBudgetConfig";
import { formatRupiahInput, parseCurrencyDigits } from "../../domain/incomeSetupConfig";

export interface AutoBudgetBucketItem {
  id: string;
  label: string;
  percent: number;
  amount: number;
  fundingSource: string;
  tone: ConfirmItemTone;
  isPrimaryHighlight?: boolean;
}

export interface AutoBudgetBucketCardProps {
  item: AutoBudgetBucketItem;
  currencyPrefix: string;
  index: number;
  editable?: boolean;
  onDecrement?: () => void;
  onIncrement?: () => void;
  onAmountChange?: (amount: number) => void;
  onFundingSourceChange?: (fundingSource: string) => void;
}

const TONE_CLASSES: Record<
  ConfirmItemTone,
  { dot: string; bar: string; text: string }
> = {
  accent: { dot: "bg-accent", bar: "bg-accent", text: "text-accent" },
  neutral: { dot: "bg-foreground/75", bar: "bg-foreground/75", text: "text-foreground" },
  warning: { dot: "bg-warning", bar: "bg-warning", text: "text-warning" },
};

export function AutoBudgetBucketCard({
  item,
  currencyPrefix,
  index,
  editable = false,
  onDecrement,
  onIncrement,
  onAmountChange,
  onFundingSourceChange,
}: AutoBudgetBucketCardProps) {
  const { t } = useTranslation();
  const [foregroundColor, mutedColor] = useThemeColor(["foreground", "muted"]);
  const toneStyle = TONE_CLASSES[item.tone];
  const formattedAmount = formatRupiahInput(item.amount);

  return (
    <Animated.View
      entering={FadeInDown.duration(280).delay(80 + index * 70)}
      className="w-full"
    >
      <Card
        variant="default"
        className={`w-full rounded-2xl border bg-surface p-4 md:p-5 ${
          item.isPrimaryHighlight ? "border-accent/60" : "border-border"
        }`}
      >
        <Card.Body className="gap-3">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 flex-row items-center gap-2.5">
              <View className={`h-2.5 w-2.5 rounded-full ${toneStyle.dot}`} />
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
                  className="h-7 w-7"
                  isDisabled={item.percent <= 0}
                  accessibilityLabel={t("budget.preview.decrease_a11y", { label: item.label })}
                  onPress={onDecrement}
                >
                  <Ionicons name="remove" size={14} color={foregroundColor} />
                </ArthanaButton>
              )}

              <Text
                className={`min-w-11 text-center text-[14px] font-bold leading-5 ${toneStyle.text}`}
              >
                {item.percent}%
              </Text>

              {editable && (
                <ArthanaButton
                  isIconOnly
                  variant="secondary"
                  size="sm"
                  className="h-7 w-7"
                  isDisabled={item.percent >= 100}
                  accessibilityLabel={t("budget.preview.increase_a11y", { label: item.label })}
                  onPress={onIncrement}
                >
                  <Ionicons name="add" size={14} color={foregroundColor} />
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
            <Surface
              variant="secondary"
              className="flex-row items-baseline gap-2 rounded-xl border border-border/50 px-3.5 py-2.5"
            >
              <Text className="text-[13px] font-semibold text-muted">{currencyPrefix}</Text>
              <Text className="text-[18px] font-extrabold tracking-tight text-foreground">
                {formattedAmount || "0"}
              </Text>
            </Surface>
          )}

          <View className="h-1.5 w-full overflow-hidden rounded-full bg-default">
            <View
              style={{ width: `${Math.min(item.percent, 100)}%` }}
              className={`h-full rounded-full ${toneStyle.bar}`}
            />
          </View>

          <View className="gap-2 pt-1">
            <Text className="text-[12px] font-medium text-muted">
              {t("budget.preview.funding_source_label")}
            </Text>

            <InputGroup>
              <InputGroup.Prefix isDecorative>
                <Ionicons name="wallet-outline" size={16} color={mutedColor} />
              </InputGroup.Prefix>

              <InputGroup.Input
                value={item.fundingSource}
                onChangeText={(text) => onFundingSourceChange?.(text)}
                placeholder={t("budget.preview.funding_source_placeholder")}
                returnKeyType="done"
                className="text-[14px] font-semibold text-foreground"
                accessibilityLabel={t("budget.preview.funding_source_a11y", {
                  label: item.label,
                })}
              />
            </InputGroup>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerClassName="flex-row gap-1.5"
            >
              {FUNDING_SOURCE_PRESETS.map((preset) => {
                const isSelected =
                  item.fundingSource.trim().toLowerCase() === preset.label.toLowerCase();

                return (
                  <Pressable
                    key={preset.id}
                    accessibilityRole="button"
                    onPress={() =>
                      onFundingSourceChange?.(isSelected ? "" : preset.label)
                    }
                    className={`rounded-full border px-3 py-1 active:opacity-75 ${
                      isSelected
                        ? "border-accent/60 bg-accent-soft"
                        : "border-border bg-default/50"
                    }`}
                  >
                    <Text
                      className={`text-[12px] font-semibold ${
                        isSelected ? "text-accent" : "text-muted"
                      }`}
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        </Card.Body>
      </Card>
    </Animated.View>
  );
}
