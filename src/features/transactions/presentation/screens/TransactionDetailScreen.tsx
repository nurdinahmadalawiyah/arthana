import { Fragment, useState } from "react";
import { useRouter } from "expo-router";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { Menu } from "heroui-native/menu";
import { useTranslation } from "react-i18next";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { usePocketPreviewStore } from "@/features/dashboard/presentation/store/pocketPreviewStore";
import { type ArthanaIconName } from "@/shared/components/icons";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaDialog,
  ArthanaEmptyState,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaIconBox,
} from "@/shared/components/ui";
import { getTransactionExpenseSubcategoryId } from "../../domain/transactionConfig";
import { useExpenseSubcategories } from "../hooks/useExpenseSubcategories";
import { usePreviewTransaction } from "../hooks/usePreviewTransactions";

interface DetailRow {
  icon: ArthanaIconName;
  label: string;
  value: string;
  onPress?: () => void;
}

export function TransactionDetailScreen({ transactionId }: { transactionId?: string }) {
  const router = useRouter();
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const [warning, muted, foreground, danger] = useThemeColor([
    "warning",
    "muted",
    "foreground",
    "danger",
  ]);
  const { getLabel } = useExpenseSubcategories();
  const transaction = usePreviewTransaction(transactionId, i18n.resolvedLanguage ?? "id");
  const deleteTransaction = usePocketPreviewStore((state) => state.deleteTransaction);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/transactions");
  };

  const header = (
    <AppBarWrapper
      fullWidth
      className="mx-auto max-w-2xl px-5"
      title={t("transactions.detail.title")}
      backAccessibilityLabel={t("transactions.detail.back")}
      onBackPress={goBack}
      rightElement={
        transaction && (
          <Menu>
            <Menu.Trigger asChild>
              <ArthanaButton
                variant="secondary"
                size="sm"
                isIconOnly
                className="h-9 w-9"
                accessibilityLabel={t("transactions.detail.actions")}
                hitSlop={4}
              >
                <ArthanaIcon name="moreVertical" size={18} color={foreground} />
              </ArthanaButton>
            </Menu.Trigger>
            <Menu.Portal>
              <Menu.Overlay />
              <Menu.Content presentation="popover" align="end" width={176}>
                <Menu.Item
                  onPress={() =>
                    router.push({
                      pathname: "/add-transaction",
                      params: { editId: transaction.id },
                    })
                  }
                >
                  <ArthanaIcon name="edit" size={17} color={foreground} />
                  <Menu.ItemTitle>{t("transactions.edit.action")}</Menu.ItemTitle>
                </Menu.Item>
                <Menu.Item
                  variant="danger"
                  onPress={() => {
                    setDeleteFailed(false);
                    setConfirmDelete(true);
                  }}
                >
                  <ArthanaIcon name="trash" size={17} color={danger} />
                  <Menu.ItemTitle>{t("transactions.delete.action")}</Menu.ItemTitle>
                </Menu.Item>
              </Menu.Content>
            </Menu.Portal>
          </Menu>
        )
      }
    />
  );

  if (!transaction) {
    return (
      <BodyWrapper header={header} noPadding scrollable>
        <View className="mx-auto w-full max-w-2xl px-5 pt-4">
          <ArthanaEmptyState compact title={t("transactions.detail.not_found")} />
        </View>
      </BodyWrapper>
    );
  }

  const { type } = transaction;
  const typeLabel = t(`transactions.summary.${type}`);
  const isIncome = type === "income";
  const amountSign = isIncome ? "+" : type === "expense" ? "-" : "";
  const subcategoryId = getTransactionExpenseSubcategoryId(transaction);
  const subcategory = subcategoryId ? getLabel(subcategoryId) : "";
  const rows: DetailRow[] = [
    {
      icon: "calendar",
      label: t("transactions.add.date"),
      value: [transaction.dateGroupLabel, transaction.timeLabel].filter(Boolean).join(" · "),
    },
    {
      icon: "wallet",
      label: t(
        type === "transfer" || type === "goal"
          ? "transactions.add.source_pocket"
          : "transactions.filters.pocket"
      ),
      value: transaction.pocketLabel,
    },
  ];

  if (type === "transfer") {
    rows.push({
      icon: "wallet",
      label: t("transactions.add.destination_pocket"),
      value: transaction.destinationPocketLabel,
    });
  }
  if (type === "goal") {
    rows.push({
      icon: "goalsOutline",
      label: t("transactions.detail.goal"),
      value: transaction.goalName,
      onPress: () => router.push({ pathname: "/goal/[id]", params: { id: transaction.goalId } }),
    });
  }
  if (transaction.categoryId) {
    rows.push({
      icon: "grid",
      label: t("transactions.filters.category"),
      value: t(`transactions.filters.categories.${transaction.categoryId}`),
    });
  }
  if (subcategory) {
    rows.push({
      icon: transaction.iconName,
      label: t("transactions.filters.expense_detail"),
      value: subcategory,
    });
  }

  return (
    <BodyWrapper header={header} noPadding scrollable withScrollShadow>
      <View
        className="mx-auto w-full max-w-2xl gap-4 px-5 pt-4"
        style={{ paddingBottom: Math.max(insets.bottom, 8) }}
      >
        {deleteFailed && (
          <Text
            accessibilityRole="alert"
            className="rounded-2xl bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {t("transactions.delete.error")}
          </Text>
        )}
        <Card variant="default" className="w-full rounded-3xl border border-border bg-surface p-0">
          <Card.Body className="gap-4 p-5">
            <View className="flex-row items-center gap-3">
              <ArthanaIconBox
                name={transaction.iconName}
                tone={isIncome || type === "goal" ? "accent" : "neutral"}
                boxSize={48}
                size={23}
              />
              <View className="min-w-0 flex-1 gap-0.5">
                {transaction.title !== typeLabel && (
                  <Text className="text-sm font-medium text-muted">{typeLabel}</Text>
                )}
                <Text className="text-lg font-bold text-foreground">{transaction.title}</Text>
              </View>
            </View>

            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              className={`text-[32px] font-extrabold tracking-tight tabular-nums ${
                isIncome ? "text-accent" : "text-foreground"
              }`}
            >
              {amountSign}
              {formatRupiahDisplay(transaction.amount, t("transactions.currency_prefix"))}
            </Text>

            {transaction.isImpulsive && (
              <View className="flex-row items-center gap-2 self-start rounded-full bg-warning/15 px-3 py-1.5">
                <ArthanaIcon name="alertCircle" size={16} color={warning} />
                <Text className="shrink text-xs font-semibold text-foreground">
                  {t("transactions.add.impulsive")}
                </Text>
              </View>
            )}
          </Card.Body>
        </Card>

        <ArthanaGroupedCard>
          {rows.map(({ icon, label, value, onPress }, index) => {
            const content = (
              <>
                <ArthanaIconBox name={icon} boxSize={36} size={17} />
                <View className="min-w-0 flex-1 gap-0.5">
                  <Text className="text-xs font-medium text-muted">{label}</Text>
                  <Text className="text-sm font-semibold text-foreground">{value}</Text>
                </View>
              </>
            );
            return (
              <Fragment key={label}>
                {index > 0 && <ArthanaGroupedCard.Divider />}
                {onPress ? (
                  <ArthanaGroupedCard.Row onPress={onPress}>
                    {content}
                    <ArthanaIcon name="chevronRight" size={16} color={muted} />
                  </ArthanaGroupedCard.Row>
                ) : (
                  <View className="flex-row items-center gap-3.5 px-4 py-3.5">{content}</View>
                )}
              </Fragment>
            );
          })}
        </ArthanaGroupedCard>
      </View>
      <ArthanaDialog
        isOpen={confirmDelete}
        onOpenChange={setConfirmDelete}
        presentation="modal"
        title={t("transactions.delete.title")}
        description={t("transactions.delete.description")}
        cancelLabel={t("calendar.cancel")}
        cancelVariant="primary"
        confirmLabel={t("transactions.delete.action")}
        confirmVariant="danger-soft"
        onConfirm={() => {
          if (deleteTransaction(transaction.id)) goBack();
          else setDeleteFailed(true);
        }}
      />
    </BodyWrapper>
  );
}
