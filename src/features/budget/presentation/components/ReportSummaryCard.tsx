import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaGroupedCard, arthanaTypography } from "@/shared/components/ui";

export function ReportSummaryCard({
  title,
  rows,
  total,
  note,
  icon,
  className = "",
}: {
  title: string;
  rows: readonly {
    label: string;
    amount: number;
    icon?: ReactNode;
    prefix?: string;
    amountClassName?: string;
  }[];
  total: { label: string; amount: number };
  note?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <ArthanaGroupedCard className={className}>
      <View className="gap-3 p-4">
        <View className="flex-row items-center gap-2">
          {icon}
          <Text accessibilityRole="header" className={arthanaTypography.cardTitle}>
            {title}
          </Text>
        </View>
        {rows.map(
          ({ label, amount, icon: rowIcon, prefix = "", amountClassName = "text-foreground" }) => (
            <View key={label} className="flex-row flex-wrap items-baseline justify-between gap-x-3">
              <View className="min-w-0 shrink flex-row items-center gap-2">
                {rowIcon}
                <Text className="shrink text-sm text-muted">{label}</Text>
              </View>
              <Text className={`text-sm font-semibold tabular-nums ${amountClassName}`}>
                {prefix}
                {formatRupiahDisplay(amount)}
              </Text>
            </View>
          )
        )}
        <View className="flex-row flex-wrap items-baseline justify-between gap-x-3 border-t border-border pt-3">
          <Text className={arthanaTypography.cardTitle}>{total.label}</Text>
          <Text className="text-base font-bold text-foreground tabular-nums">
            {formatRupiahDisplay(total.amount)}
          </Text>
        </View>
        {note && <Text className="text-xs text-muted">{note}</Text>}
      </View>
    </ArthanaGroupedCard>
  );
}
