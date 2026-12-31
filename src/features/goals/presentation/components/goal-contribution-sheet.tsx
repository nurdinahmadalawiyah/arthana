import { ArthanaInlineFeedback } from "@/shared/components/ui/ArthanaInlineFeedback";
import { PocketChoiceCarousel } from "@/features/pockets/presentation/components/PocketChoiceCarousel";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Platform, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import { usePocketList } from "@/features/pockets/presentation/hooks/useAllPockets";
import { useFinanceStore } from "@/features/finance/presentation";
import type { GoalBudgetWarning } from "@/features/finance/domain/goal-budget";
import { canTransferFromBalance } from "@/features/transactions/domain/transactionEntry";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaCurrencyField,
  ArthanaCurrencyActions,
  ArthanaFormField,
  ArthanaLinkButton,
  HAS_NATIVE_BOTTOM_SHEET,
} from "@/shared/components/ui";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { getPocketSavings } from "../../domain/goal";
import { GoalBudgetDialog } from "./GoalBudgetDialog";

interface GoalContributionSheetProps {
  goalName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (
    amount: number,
    pocket: PocketEntity,
    confirmedBudget?: GoalBudgetWarning
  ) => Promise<boolean | GoalBudgetWarning>;
}

export function GoalContributionSheet({
  goalName,
  isOpen,
  onOpenChange,
  onSave,
}: GoalContributionSheetProps) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const didSave = useRef(false);
  const { amount, close: closeAmountKeypad, field: amountField, keypad } = useArthanaAmountKeypad();
  const [pocketId, setPocketId] = useState<string | null>(null);
  const [hasSaveError, setHasSaveError] = useState(false);
  const [budgetWarning, setBudgetWarning] = useState<GoalBudgetWarning>();
  const { pockets, hasLoadError, retry } = usePocketList(isOpen);
  const goals = useFinanceStore((state) => state.goals);
  const currentPockets = useFinanceStore((state) => state.pockets);
  const fundingPockets = pockets.map((pocket) => {
    const current = { ...pocket, ...currentPockets[pocket.id] };
    return { pocket: current, available: getPocketSavings(current, goals).available };
  });
  const selected = fundingPockets.find(({ pocket }) => pocket.id === pocketId);
  const canSave = amount !== null && canTransferFromBalance(amount, selected?.available);
  const excess = selected?.available == null ? 0 : Math.max(0, (amount ?? 0) - selected.available);
  const prefix = t("dashboard.currency_prefix");
  const label = t("goals.contribution.amount");

  const [saving, setSaving] = useState(false);
  const handleSave = async (confirmedBudget?: GoalBudgetWarning) => {
    if (!isOpen || !canSave || !amount || !selected || didSave.current) return;
    didSave.current = true;
    setSaving(true);
    const result = await onSave(amount, selected.pocket, confirmedBudget);
    if (result !== true) {
      didSave.current = false;
      setSaving(false);
      setHasSaveError(result === false);
      if (result) {
        closeAmountKeypad();
        setBudgetWarning(result);
      }
      return;
    }
    onOpenChange(false);
  };

  const form = (
    <View className="gap-4">
      <ArthanaFormField isRequired label={label}>
        <ArthanaCurrencyField
          variant="secondary"
          amount={amount}
          keypad={{
            ...amountField,
            onOpen: () => {
              setHasSaveError(false);
              amountField.onOpen();
            },
          }}
          accessibilityLabel={label}
          prefix={prefix}
        />
      </ArthanaFormField>
      <PocketChoiceCarousel
        isRequired
        label={t("transactions.add.source_pocket")}
        value={pocketId}
        prefix={prefix}
        entries={fundingPockets.map(({ pocket, available }) => ({ pocket, balance: available }))}
        onValueChange={(value) => {
          closeAmountKeypad();
          setHasSaveError(false);
          setPocketId(value);
        }}
      />
      {selected && (
        <ArthanaInlineFeedback
          accessibilityRole={undefined}
          accessibilityLiveRegion="polite"
          variant={excess > 0 ? "error" : "info"}
        >
          {selected.available === null
            ? t("goals.contribution.balance_unknown")
            : t(excess > 0 ? "goals.contribution.insufficient" : "goals.contribution.available", {
                amount: formatRupiahDisplay(excess > 0 ? excess : selected.available, prefix),
              })}
        </ArthanaInlineFeedback>
      )}
      {hasLoadError && (
        <ArthanaInlineFeedback
          variant="error"
          action={
            <ArthanaLinkButton onPress={retry}>{t("transactions.add.retry")}</ArthanaLinkButton>
          }
        >
          {t("transactions.add.pockets_load_error")}
        </ArthanaInlineFeedback>
      )}
      {hasSaveError && (
        <ArthanaInlineFeedback variant="error">
          {t("goals.contribution.save_error")}
        </ArthanaInlineFeedback>
      )}
    </View>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) closeAmountKeypad();
        onOpenChange(open);
      }}
      title={t("goals.contribution.add")}
      description={t("goals.contribution.subtitle", { name: goalName })}
      closeLabel={t("goals.close")}
      scrollable
      isOverlayModal={isOpen && !!budgetWarning}
      onBackPress={() => {
        if (!budgetWarning) return false;
        setBudgetWarning(undefined);
        return true;
      }}
      overlay={
        <GoalBudgetDialog
          warning={isOpen ? budgetWarning : undefined}
          onDismiss={() => setBudgetWarning(undefined)}
          onConfirm={handleSave}
          presentation={
            HAS_NATIVE_BOTTOM_SHEET && !isTabletLayout && Platform.OS === "ios"
              ? "portal"
              : "overlay"
          }
        />
      }
      footer={
        <ArthanaCurrencyActions keypad={keypad}>
          <ArthanaButton size="md" isDisabled={saving || !canSave} onPress={() => handleSave()}>
            {t("goals.contribution.save")}
          </ArthanaButton>
        </ArthanaCurrencyActions>
      }
    >
      {form}
    </ArthanaBottomSheet>
  );
}
