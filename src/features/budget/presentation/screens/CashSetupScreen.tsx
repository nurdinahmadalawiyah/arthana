import React, { useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import { Description } from "heroui-native/description";
import { InputGroup } from "heroui-native/input-group";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { AppBarWrapper, BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaChip,
  ArthanaGroupedCard,
  ArthanaHeadline,
  ArthanaIcon,
  ArthanaIconBox,
  Chip,
  type ArthanaIconName,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { BudgetingPersonaId } from "@/features/quiz/domain/quizConfig";
import { resolveBudgetingPersonaId } from "@/features/quiz/domain/quizRevealConfig";
import { PERSONA_BUDGET_BUCKETS } from "../../domain/autoBudgetConfig";
import { formatRupiahInput, parseCurrencyDigits } from "../../domain/incomeSetupConfig";

const CATEGORY_ICONS = {
  rule_50_30_20: ["homeOutline", "shoppingBag", "trendingUp"],
  kakeibo: ["homeOutline", "shoppingBag", "goldOutline"],
  zero_based: ["transactionsOutline", "cart", "goalsOutline"],
  sinking_fund: ["homeOutline", "goalsOutline", "shoppingBag"],
  fire_mode: ["trendingUp", "homeOutline", "shoppingBag"],
} satisfies Record<
  BudgetingPersonaId,
  readonly [ArthanaIconName, ArthanaIconName, ArthanaIconName]
>;

export function CashSetupScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTablet } = useResponsive();
  const accentColor = useThemeColor("accent");
  const { persona } = useLocalSearchParams<{ persona?: string }>();
  const personaId = resolveBudgetingPersonaId(persona);
  const [cashBalance, setCashBalance] = useState<number | null>(null);
  const balanceLabel = t("budget.cash_setup.balance_label");
  const formattedCashBalance = cashBalance === null ? "" : formatRupiahInput(cashBalance) || "0";

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      header={<AppBarWrapper backAccessibilityLabel={t("budget.cash_setup.back")} />}
      footer={
        <FooterWrapper alignOnTablet="center" contentClassName="md:max-w-260 md:items-end">
          <ArthanaButton
            variant="primary"
            size="md"
            className="md:w-80"
            isDisabled={cashBalance === null}
            onPress={() => router.dismissTo("/(tabs)/dashboard")}
          >
            {t("budget.cash_setup.create")}
          </ArthanaButton>
        </FooterWrapper>
      }
    >
      <View className="mx-auto w-full max-w-260 flex-grow gap-5 pb-4 pt-3 md:flex-row md:items-center md:gap-14 md:py-6">
        <View className="gap-4 md:w-[40%] md:items-center md:gap-6">
          <View className="relative items-center justify-center py-2">
            <View
              pointerEvents="none"
              className="absolute h-48 w-48 rounded-full bg-accent-soft md:h-56 md:w-56"
            />
            <ArthanaCatMascot
              personaId={personaId}
              pose="pose_24_pindah_kantong"
              size={isTablet ? 220 : 188}
            />
          </View>
          <ArthanaHeadline
            accessibilityRole="header"
            className="mb-0 text-[26px] leading-8 md:text-center md:text-[32px] md:leading-9.5"
          >
            {t("budget.cash_setup.title")}
          </ArthanaHeadline>
        </View>
        <View className="gap-3 md:flex-1">
          <ArthanaGroupedCard>
            <View className="p-4 md:p-6">
              <View className="flex-row items-center gap-3.5 pb-2">
                <ArthanaIconBox name="wallet" tone="accent" />
                <View className="flex-1 gap-1">
                  <Text className="text-lg font-semibold text-foreground">
                    {t("budget.cash_setup.name")}
                  </Text>
                  <Text className="text-sm leading-5 text-muted">
                    {t("budget.cash_setup.description")}
                  </Text>
                </View>
              </View>
              <View className="mt-2 flex-row flex-wrap gap-2">
                {PERSONA_BUDGET_BUCKETS[personaId].map(({ key }, index) => (
                  <ArthanaChip key={key} variant="soft" size="md" className="max-w-full gap-1.5">
                    <ArthanaIcon
                      name={CATEGORY_ICONS[personaId][index]}
                      size={15}
                      color={accentColor}
                    />
                    <Chip.Label className="shrink font-medium">
                      {t(`budget.preview.buckets.${personaId}.${key}`)}
                    </Chip.Label>
                  </ArthanaChip>
                ))}
              </View>
              <TextField className="mt-4 gap-2 border-t border-border pt-4">
                <Label>{balanceLabel}</Label>
                <InputGroup>
                  <InputGroup.Prefix isDecorative>
                    <Text className="text-base font-semibold text-muted">
                      {t("budget.income.currency_prefix")}
                    </Text>
                  </InputGroup.Prefix>
                  <InputGroup.Input
                    accessibilityLabel={balanceLabel}
                    keyboardType="number-pad"
                    returnKeyType="done"
                    placeholder="0"
                    value={formattedCashBalance}
                    onChangeText={(text) =>
                      setCashBalance(/\d/.test(text) ? parseCurrencyDigits(text) : null)
                    }
                  />
                </InputGroup>
                <Description>{t("budget.cash_setup.balance_hint")}</Description>
              </TextField>
            </View>
          </ArthanaGroupedCard>
          <ArthanaGroupedCard>
            <View className="flex-row items-center gap-3.5 p-4 md:p-6">
              <ArthanaIconBox name="bolt" />
              <Text className="flex-1 text-sm leading-5 text-muted">
                {t("budget.cash_setup.more_pockets")}
              </Text>
            </View>
          </ArthanaGroupedCard>
        </View>
      </View>
    </BodyWrapper>
  );
}
