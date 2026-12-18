import { useRef, useState, type ComponentRef } from "react";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import { ScrollView, Text, View } from "react-native";
import { formatRupiahDisplay } from "@/core/utils/currency";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import { getPocketIcon } from "@/features/pockets/domain/pocket-config";
import { PocketIconBox } from "@/features/pockets/presentation/components/PocketIconBox";
import { usePocketList } from "@/features/pockets/presentation/hooks/useAllPockets";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";
import { canTransferFromBalance } from "@/features/transactions/domain/transactionEntry";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaChoiceCarousel,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaLinkButton,
  ArthanaSheetScrollView,
} from "@/shared/components/ui";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { getPocketSavings } from "../../domain/goal";

interface GoalContributionSheetProps {
  goalName: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (amount: number, pocket: PocketEntity) => boolean;
}

export function GoalContributionSheet({
  goalName,
  isOpen,
  onOpenChange,
  onSave,
}: GoalContributionSheetProps) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const scrollableRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const didSave = useRef(false);
  const { amount, close: closeAmountKeypad, field: amountField, keypad } = useArthanaAmountKeypad();
  const [pocketId, setPocketId] = useState<string | null>(null);
  const [hasSaveError, setHasSaveError] = useState(false);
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

  const handleSave = () => {
    if (!isOpen || !canSave || !amount || !selected || didSave.current) return;
    didSave.current = true;
    if (!onSave(amount, selected.pocket)) {
      didSave.current = false;
      setHasSaveError(true);
      return;
    }
    onOpenChange(false);
  };

  const form = (
    <View className="gap-4">
      <TextField className="gap-2" isRequired>
        <Label>{label}</Label>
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
          inputClassName="font-bold tabular-nums"
          prefix={prefix}
        />
      </TextField>
      <ArthanaChoiceCarousel
        isRequired
        label={t("transactions.add.source_pocket")}
        value={pocketId}
        options={fundingPockets.map(({ pocket, available }) => ({
          value: pocket.id,
          label: pocket.name,
          detail: available === null ? undefined : formatRupiahDisplay(available, prefix),
          icon: (
            <PocketIconBox
              name={getPocketIcon(pocket.id, pocket.iconName)}
              color={pocket.iconColor}
              size={17}
              className="h-8 w-8 rounded-full bg-overlay"
            />
          ),
        }))}
        onValueChange={(value) => {
          closeAmountKeypad();
          setHasSaveError(false);
          setPocketId(value);
        }}
      />
      {selected && (
        <Text
          accessibilityLiveRegion="polite"
          className={excess > 0 ? "text-sm text-danger" : "text-sm text-muted"}
        >
          {selected.available === null
            ? t("goals.contribution.balance_unknown")
            : t(excess > 0 ? "goals.contribution.insufficient" : "goals.contribution.available", {
                amount: formatRupiahDisplay(excess > 0 ? excess : selected.available, prefix),
              })}
        </Text>
      )}
      {hasLoadError && (
        <View className="items-start gap-1">
          <Text accessibilityRole="alert" className="text-sm text-danger">
            {t("transactions.add.pockets_load_error")}
          </Text>
          <ArthanaLinkButton onPress={retry}>{t("transactions.add.retry")}</ArthanaLinkButton>
        </View>
      )}
      {hasSaveError && (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {t("goals.contribution.save_error")}
        </Text>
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
      scrollableRef={scrollableRef}
      footer={
        keypad ? (
          <ArthanaCurrencyKeypad {...keypad} />
        ) : (
          <ArthanaButton size="md" isDisabled={!canSave} onPress={handleSave}>
            {t("goals.contribution.save")}
          </ArthanaButton>
        )
      }
    >
      {isTabletLayout ? (
        form
      ) : (
        <ArthanaSheetScrollView
          ref={scrollableRef}
          className="shrink"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {form}
        </ArthanaSheetScrollView>
      )}
    </ArthanaBottomSheet>
  );
}
