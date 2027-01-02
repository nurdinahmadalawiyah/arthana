import { Fragment, useRef } from "react";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { Text } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import type { Goal } from "@/features/goals/domain/goal";
import { GoalAmountRow } from "@/features/goals/presentation/components/GoalAmountRow";
import {
  ArthanaBottomSheet,
  ArthanaGroupedCard,
  ArthanaIconBox,
  arthanaTypography,
} from "@/shared/components/ui";

interface PocketSavingsSheetProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  pocketName: string;
  totalReserved: number;
  unassignedAmount: number;
  allocations: readonly { goal: Goal; amount: number }[];
}

export function PocketSavingsSheet({
  isOpen,
  onOpenChange,
  pocketName,
  totalReserved,
  unassignedAmount,
  allocations,
}: PocketSavingsSheetProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const pendingGoalId = useRef<string | undefined>(undefined);
  const prefix = t("dashboard.currency_prefix");

  const selectGoal = (id: string) => {
    if (pendingGoalId.current) return;
    pendingGoalId.current = id;
    onOpenChange(false);
  };

  const navigateAfterDismissal = () => {
    const id = pendingGoalId.current;
    pendingGoalId.current = undefined;
    if (id) router.push({ pathname: "/goal/[id]", params: { id } });
  };

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      onDismissed={navigateAfterDismissal}
      title={t("goals.pocket.breakdown_title")}
      description={pocketName}
      closeLabel={t("bottom_sheet.close")}
      scrollable
      androidScrollMode="native"
    >
      <ArthanaGroupedCard>
        <ArthanaGroupedCard.Row className="py-3">
          <Text className="min-w-0 flex-1 text-sm font-semibold text-foreground">
            {t("goals.pocket.reserved")}
          </Text>
          <Text className={`shrink text-right ${arthanaTypography.amount}`}>
            {formatRupiahDisplay(totalReserved, prefix)}
          </Text>
        </ArthanaGroupedCard.Row>
        {allocations.map(({ goal, amount }) => (
          <Fragment key={goal.id}>
            <ArthanaGroupedCard.Divider />
            <GoalAmountRow
              goal={goal}
              amount={amount}
              prefix={prefix}
              onPress={() => selectGoal(goal.id)}
            />
          </Fragment>
        ))}
        {unassignedAmount > 0 && (
          <>
            <ArthanaGroupedCard.Divider />
            <ArthanaGroupedCard.Row className="gap-2.5 py-3">
              <ArthanaIconBox name="wallet" boxSize={32} size={16} />
              <Text className="min-w-0 flex-1 text-sm text-foreground">
                {t("goals.pocket.unassigned")}
              </Text>
              <Text className={`shrink text-right ${arthanaTypography.amount}`}>
                {formatRupiahDisplay(unassignedAmount, prefix)}
              </Text>
            </ArthanaGroupedCard.Row>
          </>
        )}
      </ArthanaGroupedCard>
    </ArthanaBottomSheet>
  );
}
