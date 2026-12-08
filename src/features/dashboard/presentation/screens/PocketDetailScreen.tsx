import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import type { TransactionFilterType } from "@/features/transactions/domain/transactionConfig";
import { TransactionFilterBar } from "@/features/transactions/presentation/components/TransactionFilterBar";
import { TransactionHistoryList } from "@/features/transactions/presentation/components/TransactionHistoryList";
import { TransactionSearchButton } from "@/features/transactions/presentation/components/TransactionSearchButton";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaChip,
  ArthanaIcon,
  ArthanaSectionHeader,
  Button,
  Chip,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { CATEGORY_DETAIL_MAP } from "../../domain/categoryDetailConfig";
import { getPocketIcon, POCKET_TYPE_ICONS } from "../../domain/categoryPocket";
import { getPocketDetailMock } from "../../domain/pocketDetailMocks";
import { PocketFormSheet } from "../components/PocketFormSheet";
import { PocketIconBox } from "../components/PocketIconBox";
import { usePocketPreviewStore } from "../store/pocketPreviewStore";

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
  const [selectedFilter, setSelectedFilter] = useState<TransactionFilterType>("all");
  const [action, setAction] = useState<{ mode: PocketActionMode; isOpen: boolean; key: number }>();
  const preview = usePocketPreviewStore((state) =>
    pocketId?.startsWith("custom-") ? state.pockets[pocketId] : undefined
  );
  const edits = usePocketPreviewStore((state) => (pocketId ? state.edits[pocketId] : undefined));
  const updatePocket = usePocketPreviewStore((state) => state.updatePocket);
  const data = getPocketDetailMock(pocketId, language, preview, categoryId, edits);
  const pocket = data?.pocket;
  const formType = pocket?.type ?? "other";
  const formIcon = pocket?.iconName ?? POCKET_TYPE_ICONS[formType];
  const updateBalanceLabel = t("dashboard.pocket_detail.update_balance");
  const editPocketLabel = t("dashboard.pocket_detail.edit");
  const categories = Object.values(CATEGORY_DETAIL_MAP).filter(({ id }) =>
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
              {!isTabletLayout && (
                <ArthanaSectionHeader title={t("dashboard.pocket_detail.history")} />
              )}
              <TransactionFilterBar
                selectedFilter={selectedFilter}
                onSelectFilter={setSelectedFilter}
                className="w-full grow-0"
                contentContainerClassName="items-center gap-2"
              />
              <TransactionHistoryList
                transactions={data.transactions}
                filter={selectedFilter}
                className="w-full gap-4"
                emptyState={
                  selectedFilter === "all"
                    ? undefined
                    : {
                        title: t("dashboard.pocket_detail.filter_empty_title"),
                        subtitle: t("dashboard.pocket_detail.filter_empty_subtitle"),
                      }
                }
              />
            </View>
          </View>
        ) : (
          <Card variant="default" className="rounded-3xl border border-border bg-surface p-6">
            <Card.Body className="items-center gap-3">
              <Text className="text-center text-[14px] font-medium text-muted">
                {t("dashboard.pocket_detail.not_found")}
              </Text>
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
          onSave={({ balance, type, iconName, ...values }) => {
            updatePocket(
              pocket.id,
              action.mode === "balance"
                ? { balance }
                : {
                    ...values,
                    type: type === formType ? pocket.type : type,
                    iconName: iconName === formIcon ? pocket.iconName : iconName,
                  }
            );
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
          disabled
          accessibilityRole="button"
          accessibilityState={{ disabled: true }}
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
