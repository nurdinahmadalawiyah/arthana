import { useSheetSession } from "@/shared/hooks/useSheetSession";
import { getRecordedTransactionItems } from "@/features/transactions/presentation/models/transaction-list-model";
import { ArthanaInlineFeedback } from "@/shared/components/ui/ArthanaInlineFeedback";
import { DatabaseException } from "@/core/errors";
import { useState } from "react";
import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { getGoalPocketAmount, getPocketSavings } from "@/features/goals/domain/goal";
import { DEFAULT_TRANSACTION_FILTERS } from "@/features/transactions/domain/transactionConfig";
import { TransactionFilterBar } from "@/features/transactions/presentation/components/TransactionFilterBar";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import { TransactionSearchButton } from "@/features/transactions/presentation/components/TransactionSearchButton";
import { usePreviewTransactionRecords } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCard,
  ArthanaChip,
  ArthanaIcon,
  ArthanaIconButton,
  ArthanaListRow,
  ArthanaSectionHeader,
  ArthanaSpinner,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { PocketDetailEdits } from "../../domain/entities/pocket-entity";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { POCKET_TYPE_ICONS } from "../../domain/pocket-config";
import { getPocketDetail } from "../../domain/pocket-detail";
import { PocketFormSheet } from "../components/PocketFormSheet";
import { PocketSavingsSheet } from "../components/PocketSavingsSheet";
import { PocketDetailCard } from "../components/PocketWalletCard";
import { useFinanceStore } from "@/features/finance/presentation";

type PocketActionMode = "balance" | "edit";
const TRANSACTION_FAB_SIZE = 56;

export function PocketDetailScreen({
  pocketId,
  categoryId,
}: {
  pocketId?: string;
  categoryId?: string;
}) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage ?? "id";
  const insets = useSafeAreaInsets();
  const fabBottom = Math.max(insets.bottom, 20);
  const { isTabletLayout } = useResponsive();
  const [accentColor, accentForeground, secondaryForeground] = useThemeColor([
    "accent",
    "accent-foreground",
    "accent-soft-foreground",
  ]);
  const [selectedFilter, setSelectedFilter] = useState(DEFAULT_TRANSACTION_FILTERS);
  const [isSavingsOpen, setSavingsOpen] = useState(false);
  const [isSavingsHovered, setSavingsHovered] = useState(false);
  const {
    session: action,
    open: openSession,
    onOpenChange,
  } = useSheetSession<{ mode: PocketActionMode }>();
  const isCustomPocket = pocketId?.startsWith("custom-") ?? false;
  const currentPockets = useFinanceStore((state) => state.pockets);
  const ready = useFinanceStore((state) => state.isHydrated);
  const savedPocket = pocketId ? (currentPockets[pocketId] ?? (ready ? null : undefined)) : null;
  const updatePocket = useFinanceStore((state) => state.updatePocket);
  const transactions = usePreviewTransactionRecords();
  const goals = useFinanceStore((state) => state.goals);
  const data = getPocketDetail(pocketId, currentPockets, transactions, categoryId);
  const history = data
    ? getRecordedTransactionItems(data.transactions, language, (id) => currentPockets[id]?.name)
    : [];
  const pocket = data?.pocket;
  const savings = pocket ? getPocketSavings(pocket, goals) : undefined;
  const linkedGoals = pocket
    ? goals
        .map((goal) => ({ goal, amount: getGoalPocketAmount(goal, pocket.id) }))
        .filter(({ amount }) => amount > 0)
    : [];
  const prefix = t("dashboard.currency_prefix");
  const showSavings = savings && linkedGoals.length > 0;
  const formType = pocket?.type ?? "other";
  const formIcon = pocket?.iconName ?? POCKET_TYPE_ICONS[formType];
  const updateBalanceLabel = t("dashboard.pocket_detail.update_balance");
  const editPocketLabel = t("dashboard.pocket_detail.edit");
  const categories = Object.values(BUDGET_CATEGORY_CATALOG).filter(({ id }) =>
    data?.categoryIds.includes(id)
  );
  const openAction = (mode: PocketActionMode) => {
    openSession({ mode });
  };

  const content = (
    <BodyWrapper
      noPadding
      scrollable
      withScrollShadow
      header={
        <AppBarWrapper
          className="px-5 tablet:px-8"
          title={pocket?.name ?? t("dashboard.pocket_detail.title")}
          centerTitle={isTabletLayout}
          rightElement={
            data && (
              <TransactionSearchButton
                showLabel={isTabletLayout}
                pocketId={pocketId}
                transactions={history}
                selectedFilter={selectedFilter}
                onSelectFilter={setSelectedFilter}
              />
            )
          }
          backAccessibilityLabel={t("dashboard.pocket_detail.back")}
          onBackPress={() => {
            if (router.canGoBack()) router.back();
            else router.replace("/(tabs)/dashboard");
          }}
        />
      }
    >
      <View
        style={{
          paddingBottom: pocket
            ? fabBottom + TRANSACTION_FAB_SIZE + 16
            : Math.max(insets.bottom, 24),
        }}
        className="mx-auto w-full max-w-2xl px-5 pt-3 tablet:max-w-5xl tablet:px-8 tablet:pt-4"
      >
        {data && pocket ? (
          <View className={isTabletLayout ? "flex-row items-start gap-6" : "gap-5"}>
            <View className={isTabletLayout ? "w-[48%] gap-5" : "gap-5"}>
              <PocketDetailCard pocket={pocket}>
                {showSavings && (
                  <View className="gap-1">
                    <ArthanaListRow
                      accessibilityHint={t("goals.pocket.breakdown_title")}
                      accessibilityState={{ expanded: isSavingsOpen }}
                      feedback="none"
                      className={`-mx-2 min-h-10 gap-2 rounded-xl px-2 py-0 active:bg-accent-soft ${isSavingsHovered ? "bg-accent-soft/60" : ""}`}
                      hitSlop={{ top: 4, bottom: 4 }}
                      onHoverIn={() => setSavingsHovered(true)}
                      onHoverOut={() => setSavingsHovered(false)}
                      onPress={() => {
                        setSavingsHovered(false);
                        setSavingsOpen(true);
                      }}
                    >
                      <View className="min-w-0 flex-1 flex-row items-center gap-1">
                        <Text className="shrink text-sm text-muted">
                          {t("goals.pocket.reserved")}
                        </Text>
                        <View aria-hidden>
                          <ArthanaIcon name="chevronRight" size={14} color={accentColor} />
                        </View>
                      </View>
                      <Text className="shrink text-right text-sm font-semibold tabular-nums text-foreground">
                        {formatRupiahDisplay(savings.reserved, prefix)}
                      </Text>
                    </ArthanaListRow>
                    {savings.available != null && (
                      <View className="flex-row items-center gap-2">
                        <Text className="min-w-0 flex-1 text-sm text-muted">
                          {t("goals.pocket.available")}
                        </Text>
                        <Text className="shrink text-right text-sm font-semibold tabular-nums text-foreground">
                          {formatRupiahDisplay(savings.available, prefix)}
                        </Text>
                      </View>
                    )}
                  </View>
                )}
                <View className="w-full flex-row flex-wrap gap-2 py-1">
                  <View className="min-w-36 flex-1">
                    <ArthanaButton
                      size="sm"
                      accessibilityLabel={updateBalanceLabel}
                      hitSlop={{ top: 4, bottom: 4 }}
                      onPress={() => openAction("balance")}
                    >
                      <ArthanaIcon name="wallet" size={16} color={accentForeground} />
                      <ArthanaButton.Label className="font-semibold">
                        {updateBalanceLabel}
                      </ArthanaButton.Label>
                    </ArthanaButton>
                  </View>
                  <View className="min-w-36 flex-1">
                    <ArthanaButton
                      size="sm"
                      variant="secondary"
                      accessibilityLabel={editPocketLabel}
                      hitSlop={{ top: 4, bottom: 4 }}
                      onPress={() => openAction("edit")}
                    >
                      <ArthanaIcon name="edit" size={16} color={secondaryForeground} />
                      <ArthanaButton.Label className="font-semibold">
                        {editPocketLabel}
                      </ArthanaButton.Label>
                    </ArthanaButton>
                  </View>
                </View>
              </PocketDetailCard>

              {categories.length > 0 && (
                <View className="gap-3">
                  <ArthanaSectionHeader title={t("dashboard.create_pocket.category")} />
                  <View className="flex-row flex-wrap gap-2">
                    {categories.map((category) => (
                      <ArthanaChip key={category.id} variant="soft" className="max-w-full gap-1.5">
                        <ArthanaIcon name={category.iconName} size={15} color={accentColor} />
                        <ArthanaChip.Label className="shrink font-medium">
                          {t(category.titleKey)}
                        </ArthanaChip.Label>
                      </ArthanaChip>
                    ))}
                  </View>
                </View>
              )}
            </View>

            <View className={isTabletLayout ? "flex-1 gap-3" : "gap-3"}>
              <TransactionFilterBar
                transactions={history}
                selectedFilter={selectedFilter}
                onSelectFilter={setSelectedFilter}
              />
              <TransactionHistoryList
                pocketId={pocketId}
                transactions={history}
                filter={selectedFilter}
                className="w-full gap-4"
              />
            </View>
          </View>
        ) : (
          <ArthanaCard className="p-6">
            <ArthanaCard.Body className="items-center gap-3">
              {isCustomPocket && savedPocket === undefined ? (
                <ArthanaSpinner size="sm" accessibilityLabel={t("loading.a11y")} />
              ) : (
                <ArthanaInlineFeedback
                  variant="info"
                  className="text-center text-[14px] font-medium text-muted"
                >
                  {t("dashboard.pocket_detail.not_found")}
                </ArthanaInlineFeedback>
              )}
            </ArthanaCard.Body>
          </ArthanaCard>
        )}
      </View>
      {pocket && showSavings && (
        <PocketSavingsSheet
          isOpen={isSavingsOpen}
          onOpenChange={setSavingsOpen}
          pocketName={pocket.name}
          totalReserved={savings.reserved}
          unassignedAmount={pocket.reservedSavings ?? 0}
          allocations={linkedGoals}
        />
      )}
      {data && pocket && action && (
        <PocketFormSheet
          key={action.key}
          mode={action.mode}
          initialValues={{
            categoryIds: data.categoryIds,
            name: pocket.name,
            type: formType,
            balance: pocket.balance ?? null,
            iconName: formIcon,
            iconColor: pocket.iconColor,
            iconImageBase64: pocket.iconImageBase64,
          }}
          isOpen={action.isOpen}
          onOpenChange={onOpenChange}
          onSave={async ({ balance, type, iconName, ...values }) => {
            const switchesToBuiltInIcon =
              Boolean(pocket.iconImageBase64) && values.iconImageBase64 === null;
            const changes: PocketDetailEdits =
              action.mode === "balance"
                ? { balance }
                : {
                    ...values,
                    type: type === formType ? pocket.type : type,
                    iconName:
                      switchesToBuiltInIcon || iconName !== formIcon ? iconName : pocket.iconName,
                  };
            if (!(await updatePocket(pocket.id, changes)))
              throw new DatabaseException("finance-save-failed");
          }}
        />
      )}
    </BodyWrapper>
  );

  return (
    <View className="flex-1">
      {content}
      {pocket && (
        <ArthanaIconButton
          variant="primary"
          icon="add"
          iconSize={26}
          iconColor={accentForeground}
          onPress={() =>
            router.push({ pathname: "/add-transaction", params: { pocketId: pocket.id } })
          }
          accessibilityRole="button"
          accessibilityLabel={t("transactions.add_a11y")}
          className="absolute shadow-lg"
          style={{
            right: isTabletLayout ? 32 : 20,
            bottom: fabBottom,
            width: TRANSACTION_FAB_SIZE,
            height: TRANSACTION_FAB_SIZE,
          }}
        />
      )}
    </View>
  );
}
