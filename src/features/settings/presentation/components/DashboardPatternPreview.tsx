import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import type { DashboardPattern } from "@/core/theme/dashboard-pattern";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  DashboardHeroPattern,
  DashboardHeroMotif,
} from "@/shared/components/ui/DashboardHeroPattern";

export function DashboardPatternPreview({ pattern }: { pattern: DashboardPattern }) {
  const { t } = useTranslation();

  return (
    <View
      aria-hidden
      pointerEvents="none"
      className="mb-3 min-h-32 justify-center overflow-hidden rounded-2xl bg-accent px-5 py-4"
    >
      <DashboardHeroPattern pattern={pattern} />
      <View className="flex-row">
        <View className="min-w-0 shrink gap-1">
          <Text className="text-[13px] font-medium text-accent-foreground/80">
            {t("dashboard.total_balance_label")}
          </Text>
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            className="text-[26px] font-extrabold tracking-tight text-accent-foreground"
          >
            {formatRupiahDisplay(4_500_000, t("dashboard.currency_prefix"))}
          </Text>
        </View>
        <DashboardHeroMotif pattern={pattern} />
      </View>
    </View>
  );
}
