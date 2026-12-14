import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { CATEGORY_DETAIL_MAP } from "@/features/dashboard/domain/categoryDetailConfig";
import { ArthanaGroupedCard, ArthanaIcon, ArthanaIconBox } from "@/shared/components/ui";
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
  const surface = isOver ? "bg-danger/10" : isNear ? "bg-warning/10" : "";
  const status = remaining === 0 && spent > 0 ? "limit_reached" : "near_limit";
  const amounts = { spent: formatRupiahDisplay(spent), budget: formatRupiahDisplay(allocated) };
  const progressPercent =
    allocated > 0
      ? Math.min(100, Math.max(0, Math.round((spent * 100) / allocated)))
      : spent > 0
        ? 100
        : 0;
  const progressWidth = `${progressPercent}%` as const;
  const progressColor = isOver ? "bg-danger" : isNear ? "bg-warning" : "bg-accent";

  return (
    <ArthanaGroupedCard.Row onPress={onPress} className={`p-4 ${surface}`}>
      <View className="w-full gap-2">
        <View className="flex-row items-center justify-between gap-2">
          <View aria-hidden className="shrink-0">
            <ArthanaIconBox name={CATEGORY_DETAIL_MAP[id].iconName} tone="neutral" />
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
        <View className="h-1.5 w-full overflow-hidden rounded-full bg-default">
          <View
            style={{ width: progressWidth }}
            className={`h-full rounded-full ${progressColor}`}
          />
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
      </View>
    </ArthanaGroupedCard.Row>
  );
}
