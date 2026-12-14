import { Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaGroupedCard } from "@/shared/components/ui";

export function ReportSummaryCard({
  title,
  rows,
  total,
  note,
}: {
  title: string;
  rows: readonly { label: string; amount: number }[];
  total: { label: string; amount: number };
  note?: string;
}) {
  return (
    <ArthanaGroupedCard>
      <View className="gap-3 p-4">
        <Text accessibilityRole="header" className="text-base font-bold text-foreground">
          {title}
        </Text>
        {rows.map(({ label, amount }) => (
          <View key={label} className="flex-row flex-wrap items-baseline justify-between gap-x-3">
            <Text className="text-sm text-muted">{label}</Text>
            <Text className="text-sm font-semibold text-foreground tabular-nums">
              {formatRupiahDisplay(amount)}
            </Text>
          </View>
        ))}
        <View className="flex-row flex-wrap items-baseline justify-between gap-x-3 border-t border-border pt-3">
          <Text className="text-base font-bold text-foreground">{total.label}</Text>
          <Text className="text-base font-bold text-foreground tabular-nums">
            {formatRupiahDisplay(total.amount)}
          </Text>
        </View>
        {note && <Text className="text-xs text-muted">{note}</Text>}
      </View>
    </ArthanaGroupedCard>
  );
}
