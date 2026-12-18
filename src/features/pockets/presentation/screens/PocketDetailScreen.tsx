import { DatabaseException } from "@/core/errors";
import { Fragment, useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Card } from "heroui-native/card";
import { Spinner } from "heroui-native/spinner";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { log } from "@/core/logger/logger";
import { getGoalPocketAmount, getPocketSavings } from "@/features/goals/domain/goal";
import { DEFAULT_TRANSACTION_FILTERS } from "@/features/transactions/domain/transactionConfig";
import { TransactionFilterBar } from "@/features/transactions/presentation/components/TransactionFilterBar";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import { TransactionSearchButton } from "@/features/transactions/presentation/components/TransactionSearchButton";
import { usePreviewTransactionRecords } from "@/features/transactions/presentation/hooks/usePreviewTransactions";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaChip,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaSectionHeader,
  Button,
  Chip,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { pocketUseCases } from "@/core/di/finance";
import type { PocketEntity, PocketDetailEdits } from "../../domain/entities/pocket-entity";
import { BUDGET_CATEGORY_CATALOG } from "@/core/utils/budget-category-catalog";
import { getPocketIcon, POCKET_TYPE_ICONS } from "../../domain/pocket-config";
import { getPocketDetail } from "../../domain/pocket-detail";
import { PocketFormSheet } from "../components/PocketFormSheet";
import { PocketIconBox } from "../components/PocketIconBox";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";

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
  const [accentColor, accentForeground, secondaryForeground, mutedColor] = useThemeColor([
    "accent",
    "accent-foreground",
    "accent-soft-foreground",
    "muted",
  ]);
  const [selectedFilter, setSelectedFilter] = useState(DEFAULT_TRANSACTION_FILTERS);
  const [action, setAction] = useState<{ mode: PocketActionMode; isOpen: boolean; key: number }>();
  const isCustomPocket = pocketId?.startsWith("custom-") ?? false;
  const [savedPocket, setSavedPocket] = useState<PocketEntity | null>();
  const [hasLoadError, setHasLoadError] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    if (!pocketId || !isCustomPocket) return;
    let active = true;
    pocketUseCases
      .getCategoryPocket(pocketId)
      .then((result) => {
        if (!active) return;
        setSavedPocket(result);
        if (result) useFinanceStore.getState().showPocket(result);
      })
      .catch((error) => {
        log.error("Failed to load pocket:", error);
        if (active) {
          setHasLoadError(true);
          setSavedPocket(null);
        }
      });
    return () => {
      active = false;
    };
  }, [pocketId, isCustomPocket, loadAttempt]);
  const currentPockets = useFinanceStore((state) => state.pockets);
  const updatePocket = useFinanceStore((state) => state.updatePocket);
  const transactions = usePreviewTransactionRecords();
  const goals = useFinanceStore((state) => state.goals);
  const data =
    isCustomPocket && !savedPocket
      ? null
      : getPocketDetail(
          pocketId,
          language,
          savedPocket ?? undefined,
          categoryId,
          currentPockets,
          transactions
        );
  const pocket = data?.pocket;
  const savings = pocket ? getPocketSavings(pocket, goals) : undefined;
  const linkedGoals = pocket
    ? goals
        .map((goal) => ({ goal, amount: getGoalPocketAmount(goal, pocket.id) }))
        .filter(({ amount }) => amount > 0)
    : [];
  const prefix = t("dashboard.currency_prefix");
  const formType = pocket?.type ?? "other";
  const formIcon = pocket?.iconName ?? POCKET_TYPE_ICONS[formType];
  const updateBalanceLabel = t("dashboard.pocket_detail.update_balance");
  const editPocketLabel = t("dashboard.pocket_detail.edit");
  const categories = Object.values(BUDGET_CATEGORY_CATALOG).filter(({ id }) =>
    data?.categoryIds.includes(id)
  );
  const openAction = (mode: PocketActionMode) => {
    setAction((current) => ({ mode, isOpen: true, key: (current?.key ?? 0) + 1 }));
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
          rightElement={
            data && (
              <TransactionSearchButton
                pocketId={pocketId}
                transactions={data.transactions}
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
              <Card
                variant="default"
                className="w-full rounded-3xl border border-border bg-surface p-4 tablet:p-5"
              >
                <Card.Body className="gap-3">
                  <View className="flex-row items-center justify-between gap-3">
                    <View className="flex-1 gap-1">
                      <Text className="text-[12px] font-medium text-muted">
                        {t("dashboard.create_pocket.balance")}
                      </Text>
                      <Text
                        style={{ fontVariant: ["tabular-nums"] }}
                        className="text-[26px] font-extrabold tracking-tight text-foreground"
                      >
                        {pocket.balance == null
                          ? t("dashboard.pocket_detail.balance_unavailable")
                          : formatRupiahDisplay(pocket.balance, t("dashboard.currency_prefix"))}
                      </Text>
                    </View>
                    <PocketIconBox
                      name={getPocketIcon(pocket.id, pocket.iconName)}
                      color={pocket.iconColor}
                      size={22}
                      tone="accent"
                    />
                  </View>
                  {pocket.type ? (
                    <ArthanaChip className="self-start" size="sm">
                      {t(`dashboard.create_pocket.types.${pocket.type}`)}
                    </ArthanaChip>
                  ) : (
                    pocket.fundingSource && (
                      <Text className="text-[13px] font-medium text-muted">
                        {pocket.fundingSource}
                      </Text>
                    )
                  )}
                  {savings?.available != null && (
                    <View className="gap-2 border-t border-border pt-3">
                      {[
                        { label: t("goals.pocket.reserved"), amount: savings.reserved },
                        { label: t("goals.pocket.available"), amount: savings.available },
                      ].map(({ label, amount }) => (
                        <View
                          key={label}
                          className="flex-row flex-wrap items-baseline justify-between gap-x-3"
                        >
                          <Text className="text-sm text-muted">{label}</Text>
                          <Text className="text-sm font-semibold tabular-nums text-foreground">
                            {formatRupiahDisplay(amount, prefix)}
                          </Text>
                        </View>
                      ))}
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
                        <Button.Label className="font-semibold">{updateBalanceLabel}</Button.Label>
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
                        <Button.Label className="font-semibold">{editPocketLabel}</Button.Label>
                      </ArthanaButton>
                    </View>
                  </View>
                </Card.Body>
              </Card>

              {(linkedGoals.length > 0 || savings?.available != null) && (
                <View className="gap-3">
                  <ArthanaSectionHeader
                    title={t("goals.pocket.title")}
                    actionLabel={savings?.available ? t("goals.pocket.action") : undefined}
                    onPressAction={() =>
                      router.push({
                        pathname: "/add-transaction",
                        params: { pocketId: pocket.id, mode: "goal" },
                      })
                    }
                  />
                  <ArthanaGroupedCard>
                    {linkedGoals.length === 0 && (
                      <Text className="px-4 py-3 text-sm text-muted">
                        {t("goals.pocket.empty")}
                      </Text>
                    )}
                    {linkedGoals.map(({ goal, amount }, index) => (
                      <Fragment key={goal.id}>
                        {index > 0 && <ArthanaGroupedCard.Divider />}
                        <ArthanaGroupedCard.Row
                          className="gap-2.5 py-3"
                          onPress={() =>
                            router.push({ pathname: "/goal/[id]", params: { id: goal.id } })
                          }
                        >
                          <ArthanaIconBox name={goal.icon} tone="accent" boxSize={32} size={16} />
                          <View className="min-w-0 flex-1 flex-row flex-wrap items-baseline justify-between gap-x-2">
                            <Text className="shrink text-sm font-semibold text-foreground">
                              {goal.name || t(`goals.samples.${goal.id}`)}
                            </Text>
                            <Text className="text-sm font-semibold tabular-nums text-foreground">
                              {formatRupiahDisplay(amount, prefix)}
                            </Text>
                          </View>
                          <ArthanaIcon name="chevronRight" size={15} color={mutedColor} />
                        </ArthanaGroupedCard.Row>
                      </Fragment>
                    ))}
                  </ArthanaGroupedCard>
                </View>
              )}

              {categories.length > 0 && (
                <View className="gap-3">
                  <ArthanaSectionHeader title={t("dashboard.create_pocket.category")} />
                  <Card
                    variant="default"
                    className="w-full rounded-3xl border border-border bg-surface p-4"
                  >
                    <Card.Body className="flex-row flex-wrap gap-2">
                      {categories.map((category) => (
                        <ArthanaChip
                          key={category.id}
                          variant="soft"
                          className="max-w-full gap-1.5"
                        >
                          <ArthanaIcon name={category.iconName} size={15} color={accentColor} />
                          <Chip.Label className="shrink font-medium">
                            {t(category.titleKey)}
                          </Chip.Label>
                        </ArthanaChip>
                      ))}
                    </Card.Body>
                  </Card>
                </View>
              )}
              {isTabletLayout && (
                <View className="items-center pt-2">
                  <ArthanaCatMascot pose="pose_24_pindah_kantong" size={180} />
                </View>
              )}
            </View>

            <View className={isTabletLayout ? "flex-1 gap-3" : "gap-3"}>
              <TransactionFilterBar
                transactions={data.transactions}
                selectedFilter={selectedFilter}
                onSelectFilter={setSelectedFilter}
              />
              <TransactionHistoryList
                pocketId={pocketId}
                transactions={data.transactions}
                filter={selectedFilter}
                className="w-full gap-4"
              />
            </View>
          </View>
        ) : (
          <Card variant="default" className="rounded-3xl border border-border bg-surface p-6">
            <Card.Body className="items-center gap-3">
              {isCustomPocket && savedPocket === undefined ? (
                <Spinner size="sm" accessibilityLabel={t("loading.a11y")} />
              ) : (
                <Text className="text-center text-[14px] font-medium text-muted">
                  {t(
                    hasLoadError
                      ? "dashboard.create_pocket.load_error"
                      : "dashboard.pocket_detail.not_found"
                  )}
                </Text>
              )}
              {hasLoadError && (
                <ArthanaButton
                  onPress={() => {
                    setHasLoadError(false);
                    setSavedPocket(undefined);
                    setLoadAttempt((attempt) => attempt + 1);
                  }}
                >
                  {t("dashboard.pocket_list.retry")}
                </ArthanaButton>
              )}
            </Card.Body>
          </Card>
        )}
      </View>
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
          }}
          isOpen={action.isOpen}
          onOpenChange={(isOpen) =>
            setAction((current) => (current?.key === action.key ? { ...current, isOpen } : current))
          }
          onSave={async ({ balance, type, iconName, ...values }) => {
            const changes: PocketDetailEdits =
              action.mode === "balance"
                ? { balance }
                : {
                    ...values,
                    type: type === formType ? pocket.type : type,
                    iconName: iconName === formIcon ? pocket.iconName : iconName,
                  };
            if (!updatePocket(pocket.id, changes))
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
        <Pressable
          onPress={() =>
            router.push({ pathname: "/add-transaction", params: { pocketId: pocket.id } })
          }
          accessibilityRole="button"
          accessibilityLabel={t("transactions.add_a11y")}
          className="absolute items-center justify-center rounded-full bg-accent shadow-lg"
          style={{
            right: isTabletLayout ? 32 : 20,
            bottom: fabBottom,
            width: TRANSACTION_FAB_SIZE,
            height: TRANSACTION_FAB_SIZE,
          }}
        >
          <ArthanaIcon name="add" size={26} color={accentForeground} />
        </Pressable>
      )}
    </View>
  );
}
