import { ArthanaEmptyState } from "@/shared/components/ui/ArthanaEmptyState";
import { useState } from "react";
import { Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { useThemeColor } from "heroui-native/hooks";
import Svg, { Circle, G } from "react-native-svg";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaCard, ArthanaSectionHeader, ArthanaTab } from "@/shared/components/ui";

type ChartTab = "pockets" | "expenses";

interface ChartEntry {
  id: string;
  name: string;
  amount: number;
}

const DONUT_SIZE = 156;
const DONUT_STROKE = 22;
const DONUT_RADIUS = (DONUT_SIZE - DONUT_STROKE) / 2;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function CategorySpendingChart({
  pockets,
  expenses,
  showHeading,
}: {
  pockets: readonly ChartEntry[];
  expenses?: readonly ChartEntry[];
  showHeading: boolean;
}) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<ChartTab>("pockets");
  const [accent, warning, muted, border] = useThemeColor(["accent", "warning", "muted", "border"]);
  const colors = [accent, "#38BDF8", warning, "#A78BFA", "#F472B6", "#FB923C", "#60A5FA", muted];
  const title = t(
    expenses
      ? "dashboard.category_detail.spending_breakdown"
      : "dashboard.category_detail.pocket_proportion"
  );
  const entries = (activeTab === "expenses" && expenses ? expenses : pockets).filter(
    ({ amount }) => amount > 0
  );
  const total = entries.reduce((sum, entry) => sum + entry.amount, 0);
  const formattedTotal = formatRupiahDisplay(total, t("dashboard.currency_prefix"));

  let startAngle = -90;
  const segments = [];
  for (const [index, entry] of entries.entries()) {
    const fraction = entry.amount / total;
    segments.push({
      ...entry,
      color: colors[index % colors.length],
      percent: Math.round(fraction * 100),
      length: fraction * DONUT_CIRCUMFERENCE,
      rotation: startAngle,
    });
    startAngle += fraction * 360;
  }

  return (
    <View className="gap-3">
      {showHeading && <ArthanaSectionHeader title={title} />}
      <ArthanaCard className="w-full p-4">
        <ArthanaCard.Body className="items-center gap-4">
          {expenses && (
            <View className="w-full">
              <ArthanaTab<ChartTab>
                accessibilityLabel={title}
                items={[
                  { value: "pockets", label: t("dashboard.category_detail.pockets_title") },
                  { value: "expenses", label: t("dashboard.category_detail.expense_categories") },
                ]}
                value={activeTab}
                onValueChange={setActiveTab}
                triggerClassName="min-h-9"
              />
            </View>
          )}

          <View className="items-center justify-center">
            <Svg width={DONUT_SIZE} height={DONUT_SIZE}>
              <G>
                <Circle
                  cx={DONUT_SIZE / 2}
                  cy={DONUT_SIZE / 2}
                  r={DONUT_RADIUS}
                  stroke={border}
                  strokeWidth={DONUT_STROKE}
                  fill="transparent"
                />
                {segments.map((segment) => (
                  <Circle
                    key={segment.id}
                    cx={DONUT_SIZE / 2}
                    cy={DONUT_SIZE / 2}
                    r={DONUT_RADIUS}
                    stroke={segment.color}
                    strokeWidth={DONUT_STROKE}
                    strokeDasharray={`${segment.length} ${DONUT_CIRCUMFERENCE}`}
                    fill="transparent"
                    rotation={segment.rotation}
                    origin={`${DONUT_SIZE / 2}, ${DONUT_SIZE / 2}`}
                  />
                ))}
              </G>
            </Svg>
            <View className="absolute w-27 items-center gap-0.5">
              <Text className="text-center text-[11px] font-medium text-muted">
                {t("dashboard.category_detail.total_spent")}
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.65}
                className="w-full text-center text-sm font-extrabold tabular-nums text-foreground"
              >
                {formattedTotal}
              </Text>
            </View>
          </View>

          {segments.length > 0 ? (
            <View className="w-full gap-2.5">
              {segments.map((segment) => (
                <View key={segment.id} className="flex-row items-center gap-2">
                  <View
                    style={{ backgroundColor: segment.color }}
                    className="h-3 w-3 shrink-0 rounded-full"
                  />
                  <Text className="min-w-0 flex-1 text-[13px] font-semibold text-foreground">
                    {segment.name}
                  </Text>
                  <Text className="text-[13px] font-bold tabular-nums text-muted">
                    {`${segment.percent}%`}
                  </Text>
                </View>
              ))}
            </View>
          ) : (
            <ArthanaEmptyState
              variant="inline"
              title={t("dashboard.category_detail.no_expenses_this_month")}
            />
          )}
        </ArthanaCard.Body>
      </ArthanaCard>
    </View>
  );
}
