import { Pressable, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { CATEGORY_DETAIL_MAP } from "@/features/dashboard/domain/categoryDetailConfig";
import { ArthanaIcon, ArthanaIconBox } from "@/shared/components/ui";
import type { CategoryPriority } from "../../domain/monthlyBudget";

export function ReportPriorityCard({
  category,
  onPress,
}: {
  category: CategoryPriority;
  onPress: () => void;
}) {
  const { t } = useTranslation();
  const foreground = useThemeColor("foreground");
  const { id, allocated, spent, remaining, usage } = category;
  const isOver = remaining < 0;
  const isNear = usage >= 0.8;
  const surface = isOver
    ? "border-danger/25 bg-danger/10"
    : isNear
      ? "border-warning/25 bg-warning/10"
      : "border-border bg-surface";
  const status = remaining === 0 && spent > 0 ? "limit_reached" : "near_limit";
  const amounts = { spent: formatRupiahDisplay(spent), budget: formatRupiahDisplay(allocated) };

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      className={`w-full gap-2 rounded-2xl border p-4 active:opacity-75 ${surface}`}
    >
      <View className="flex-row items-center justify-between gap-2">
        <View aria-hidden className="shrink-0">
          <ArthanaIconBox name={CATEGORY_DETAIL_MAP[id].iconName} boxSize={36} size={18} />
        </View>
        <Text className="flex-1 text-lg font-bold tracking-tight text-foreground">
          {t(`transactions.filters.categories.${id}`)}
        </Text>
        <View style={{ transform: [{ rotate: "135deg" }] }}>
          <ArthanaIcon name="back" color={foreground} size={19} />
        </View>
      </View>
      <View className="flex-row flex-wrap items-baseline gap-x-2">
        <Text className="text-[24px] font-bold tracking-tight text-foreground tabular-nums">
          {formatRupiahDisplay(Math.abs(remaining))}
        </Text>
        <Text className="text-sm font-medium text-foreground">
          {t(isOver ? "financial_report.over_limit" : "financial_report.left")}
        </Text>
      </View>
      <Text className="text-sm text-muted">
        {allocated > 0
          ? t("financial_report.usage", {
              ...amounts,
              percent: Math.floor((spent * 100) / allocated),
            })
          : t("financial_report.spent_of_budget", amounts)}
      </Text>
      {isNear && !isOver && (
        <Text className="text-xs font-semibold text-foreground">
          {t(`financial_report.${status}`)}
        </Text>
      )}
    </Pressable>
  );
}
