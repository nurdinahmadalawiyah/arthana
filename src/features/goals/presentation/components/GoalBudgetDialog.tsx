import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import type { GoalBudgetWarning } from "@/features/finance/domain/goal-budget";
import { ArthanaDialog, type ArthanaDialogProps } from "@/shared/components/ui";

interface GoalBudgetDialogProps {
  warning?: GoalBudgetWarning;
  onDismiss: () => void;
  onConfirm: (warning: GoalBudgetWarning) => void;
  presentation?: ArthanaDialogProps["presentation"];
}

export function GoalBudgetDialog({
  warning,
  onDismiss,
  onConfirm,
  presentation = "modal",
}: GoalBudgetDialogProps) {
  const { t } = useTranslation();
  const prefix = t("dashboard.currency_prefix");
  return (
    <ArthanaDialog
      isOpen={!!warning}
      presentation={presentation}
      avoidKeyboard
      onOpenChange={(open) => {
        if (!open) onDismiss();
      }}
      title={t("goals.contribution.budget_title")}
      description={
        warning &&
        t("goals.contribution.budget_warning", {
          bucket: t(getBudgetBucketLabelKey(warning.method, "saving-investing")),
          remaining: formatRupiahDisplay(warning.remaining, prefix),
          total: formatRupiahDisplay(warning.totalAfter, prefix),
          budget: formatRupiahDisplay(warning.budget, prefix),
          excess: formatRupiahDisplay(warning.excess, prefix),
        })
      }
      cancelLabel={t("goals.contribution.edit_draft")}
      confirmLabel={t("transactions.add.save_anyway")}
      onConfirm={() => {
        if (warning) onConfirm(warning);
      }}
    />
  );
}
