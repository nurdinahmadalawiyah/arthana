import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useIsFocused, useRouter } from "expo-router";
import { Card } from "heroui-native/card";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle, G } from "react-native-svg";
import { log } from "@/core/logger/logger";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { EXPENSE_CATEGORIES } from "@/features/transactions/domain/transactionConfig";
import {
  getLocalTransactionDate,
  getPreviewSpending,
} from "@/features/transactions/domain/transactionEntry";
import { ArthanaIcon } from "@/shared/components/icons";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaCatMascot,
  ArthanaLinkButton,
  ArthanaSectionHeader,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { listCategoryPockets } from "../../data/categoryPocketRepository";
import {
  getCategoryDetailById,
  type CategoryDetailData,
  type CategorySubPocket,
} from "../../domain/categoryDetailConfig";
import { CategoryExpenseList } from "../components/CategoryExpenseList";
import { CategoryPocketList } from "../components/CategoryPocketList";
import { CreatePocketSheet } from "../components/CreatePocketSheet";
import { useOpenPocketDetail } from "../hooks/useOpenPocketDetail";
import { usePocketPreviewStore } from "../store/pocketPreviewStore";

export interface CategoryDetailScreenProps {
  categoryId?: string;
}

const ALLOCATION_PRESETS = [2_000_000, 3_000_000, 4_000_000, 5_000_000];

export function CategoryDetailScreen({ categoryId }: CategoryDetailScreenProps) {
  const isFocused = useIsFocused();
  const router = useRouter();
  const openPocketDetail = useOpenPocketDetail();
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { isTabletLayout } = useResponsive();
  const [accentColor, accentForeground, foregroundColor, warningColor, mutedColor] = useThemeColor([
    "accent",
    "accent-foreground",
    "foreground",
    "warning",
    "muted",
  ]);

  const category = getCategoryDetailById(categoryId);
  const allocations = usePocketPreviewStore((state) => state.categoryAllocations);
  const updateAllocation = usePocketPreviewStore((state) => state.updateCategoryAllocation);
  const transactions = usePocketPreviewStore((state) => state.transactions);
  const allocatedAmount = allocations[category.id] ?? category.allocatedAmount;
  const spendingId = EXPENSE_CATEGORIES.find((id) => id === category.id);
  const today = getLocalTransactionDate(new Date());
  const spending = getPreviewSpending(transactions, allocations, today);
  const spentAmount = spendingId ? spending.spentByCategory[spendingId] : category.spentAmount;
  const [isEditAllocationOpen, setIsEditAllocationOpen] = useState(false);
  const [isCreatePocketOpen, setIsCreatePocketOpen] = useState(false);
  const [savedPockets, setSavedPockets] = useState<CategorySubPocket[]>([]);
  const [hasLoadError, setHasLoadError] = useState(false);
  const [pocketListVersion, setPocketListVersion] = useState(0);
  const [savedCategories, setSavedCategories] = useState<CategoryDetailData[]>([]);

  const handlePocketCreated = (targetCategories: CategoryDetailData[]) => {
    if (targetCategories.some(({ id }) => id === category.id)) {
      setSavedCategories([]);
      setPocketListVersion((version) => version + 1);
    } else {
      setSavedCategories(targetCategories);
    }
  };

  useEffect(() => {
    if (!isFocused) return;

    let active = true;
    listCategoryPockets(category.id)
      .then((pockets) => {
        if (active) {
          setSavedPockets(pockets);
          setHasLoadError(false);
        }
      })
      .catch((error) => {
        log.error("Failed to load category pockets:", error);
        if (active) setHasLoadError(true);
      });
    return () => {
      active = false;
    };
  }, [category.id, isFocused, pocketListVersion]);

  const remainingAmount = Math.max(0, allocatedAmount - spentAmount);
  const progressPercent = Math.min(
    100,
    Math.round((spentAmount / Math.max(1, allocatedAmount)) * 100)
  );
  const totalPocketSpent = Math.max(
    1,
    category.subPockets.reduce((sum, item) => sum + item.spent, 0)
  );
  const pocketColors = [accentColor, "#38BDF8", warningColor, "#A78BFA", mutedColor];

  const summarySection = (
    <View className="gap-4">
      <Card
        variant="default"
        className="w-full rounded-3xl border border-border bg-surface p-4 tablet:p-5"
      >
        <Card.Body className="gap-4">
          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-1">
              <Text className="text-[12px] font-medium text-muted">
                {t("dashboard.category_detail.remaining_budget")}
              </Text>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[26px] font-extrabold tracking-tight text-foreground"
              >
                {formatRupiahDisplay(remainingAmount, "Rp")}
              </Text>
            </View>
            <View className="h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft">
              <ArthanaIcon name={category.iconName} size={22} color={accentColor} />
            </View>
          </View>

          <View className="gap-1.5">
            <View className="h-2 w-full overflow-hidden rounded-full bg-default">
              <View
                style={{ width: `${progressPercent}%` }}
                className="h-full rounded-full bg-accent"
              />
            </View>
            <View className="flex-row items-center justify-between">
              <Text className="text-[12px] text-muted">
                {t("dashboard.category_detail.spent_label", {
                  amount: formatRupiahDisplay(spentAmount, "Rp"),
                })}
              </Text>
              <Text className="text-[12px] font-semibold text-foreground">
                {t("dashboard.category_detail.of_total", {
                  percent: progressPercent,
                  total: formatRupiahDisplay(allocatedAmount, "Rp"),
                })}
              </Text>
            </View>
          </View>

          <View className="h-px w-full bg-border/60" />

          <View className="flex-row items-center justify-between gap-3">
            <View className="flex-1 gap-0.5">
              <Text className="text-[11px] font-medium text-muted">
                {t("dashboard.category_detail.daily_average")}
              </Text>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[14px] font-bold text-foreground"
              >
                {formatRupiahDisplay(category.dailyAverage, "Rp")}
              </Text>
            </View>
            <View className="h-7 w-px bg-border/60" />
            <View className="flex-1 gap-0.5 pl-2">
              <Text className="text-[11px] font-medium text-muted">
                {t("dashboard.category_detail.impulsive_tx")}
              </Text>
              <Text
                className={`text-[14px] font-bold ${
                  category.impulsiveCount > 0 ? "text-warning" : "text-accent"
                }`}
              >
                {category.impulsiveCount > 0
                  ? t("dashboard.category_detail.impulsive_count", {
                      count: category.impulsiveCount,
                    })
                  : t("dashboard.category_detail.impulsive_safe")}
              </Text>
            </View>
          </View>
        </Card.Body>
      </Card>
    </View>
  );

  const visiblePockets = [...savedPockets, ...category.subPockets].slice(0, isTabletLayout ? 5 : 3);

  const subPocketsSection = (
    <View className="gap-3">
      <ArthanaSectionHeader
        title={t("dashboard.category_detail.pockets_title")}
        actionLabel={t("dashboard.active_pockets.see_all")}
        onPressAction={() =>
          router.push({ pathname: "/pockets", params: { categoryId: category.id } })
        }
      />
      {hasLoadError && (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {t("dashboard.create_pocket.load_error")}
        </Text>
      )}
      {savedCategories.map((savedCategory) => (
        <ArthanaLinkButton
          key={savedCategory.id}
          className="self-start"
          onPress={() => {
            setSavedCategories([]);
            router.push({ pathname: "/category/[id]", params: { id: savedCategory.id } });
          }}
        >
          {t("dashboard.create_pocket.saved_to", { category: t(savedCategory.titleKey) })}
        </ArthanaLinkButton>
      ))}
      <CategoryPocketList
        pockets={visiblePockets}
        onPressPocket={(pocket) => openPocketDetail(pocket, category.id)}
      />
    </View>
  );

  const donutSize = 156;
  const donutStroke = 22;
  const donutRadius = (donutSize - donutStroke) / 2;
  const donutCircumference = 2 * Math.PI * donutRadius;

  const { segments: donutSegments } = category.subPockets.reduce<{
    cumulativePercent: number;
    segments: ((typeof category.subPockets)[number] & {
      percent: number;
      color: string;
      strokeDasharray: string;
      rotation: number;
    })[];
  }>(
    (acc, sub, index) => {
      const ratio = sub.spent / totalPocketSpent;
      const percent = Math.round(ratio * 100);
      const strokeDasharray = `${ratio * donutCircumference} ${donutCircumference}`;
      const rotation = acc.cumulativePercent * 360 - 90;

      acc.segments.push({
        ...sub,
        percent,
        color: pocketColors[index % pocketColors.length],
        strokeDasharray,
        rotation,
      });

      return {
        cumulativePercent: acc.cumulativePercent + ratio,
        segments: acc.segments,
      };
    },
    { cumulativePercent: 0, segments: [] }
  );

  const donutChartSection = (
    <View className="gap-3">
      {!isTabletLayout ? (
        <ArthanaSectionHeader title={t("dashboard.category_detail.pocket_proportion")} />
      ) : null}
      <Card variant="default" className="w-full rounded-3xl border border-border bg-surface p-5">
        <Card.Body className="items-center gap-5">
          <View className="items-center justify-center">
            <Svg width={donutSize} height={donutSize}>
              <G>
                {donutSegments.map((seg) => (
                  <Circle
                    key={seg.id}
                    cx={donutSize / 2}
                    cy={donutSize / 2}
                    r={donutRadius}
                    stroke={seg.color}
                    strokeWidth={donutStroke}
                    strokeDasharray={seg.strokeDasharray}
                    fill="transparent"
                    rotation={seg.rotation}
                    origin={`${donutSize / 2}, ${donutSize / 2}`}
                  />
                ))}
              </G>
            </Svg>
            <View className="absolute items-center">
              <Text className="text-[11px] font-medium text-muted">
                {t("dashboard.category_detail.total_spent")}
              </Text>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[14px] font-extrabold text-foreground"
              >
                {formatRupiahDisplay(spentAmount, "Rp")}
              </Text>
            </View>
          </View>

          <View className="w-full gap-2.5">
            {donutSegments.map((seg) => (
              <View key={seg.id} className="flex-row items-center justify-between gap-2">
                <View className="flex-row items-center gap-2">
                  <View style={{ backgroundColor: seg.color }} className="h-3 w-3 rounded-full" />
                  <Text className="text-[13px] font-semibold text-foreground">{seg.name}</Text>
                </View>
                <Text
                  style={{ fontVariant: ["tabular-nums"] }}
                  className="text-[13px] font-bold text-muted"
                >
                  {seg.percent}%
                </Text>
              </View>
            ))}
          </View>
        </Card.Body>
      </Card>
    </View>
  );
  const expenseList = spendingId && (
    <CategoryExpenseList categoryId={spendingId} month={today.slice(0, 7)} />
  );

  return (
    <View className="flex-1">
      <BodyWrapper
        scrollable
        withScrollShadow
        noPadding
        header={<AppBarWrapper title={t(category.titleKey)} className="px-5 tablet:px-8" />}
      >
        {isTabletLayout ? (
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 24) }}
            className="mx-auto w-full max-w-5xl flex-row items-start gap-6 px-8 pt-4"
          >
            <View className="w-[48%] gap-5">
              {summarySection}
              {expenseList || subPocketsSection}
            </View>

            <View className="flex-1 gap-5">
              {donutChartSection}
              {expenseList && subPocketsSection}
              <View className="items-center pt-2">
                <ArthanaCatMascot
                  size={180}
                  pose={category.impulsiveCount > 0 ? "pose_04_cek_budget" : "pose_02_catat_dulu"}
                />
              </View>
            </View>
          </View>
        ) : (
          <View
            style={{ paddingBottom: Math.max(insets.bottom, 96) }}
            className="mx-auto w-full max-w-2xl gap-5 px-5 pt-3"
          >
            {summarySection}
            {expenseList}
            {subPocketsSection}
            {donutChartSection}
          </View>
        )}

        <ArthanaBottomSheet
          isOpen={isEditAllocationOpen}
          onOpenChange={setIsEditAllocationOpen}
          title={t("dashboard.category_detail.edit_allocation_title")}
          description={t("dashboard.category_detail.edit_allocation_desc")}
        >
          <View className="gap-2.5">
            <View className="items-center">
              <ArthanaCatMascot pose="pose_24_pindah_kantong" size={72} />
            </View>
            {ALLOCATION_PRESETS.map((preset) => {
              const isSelected = allocatedAmount === preset;
              return (
                <ArthanaButton
                  key={preset}
                  variant={isSelected ? "primary" : "secondary"}
                  size="md"
                  onPress={() => {
                    updateAllocation(category.id, preset);
                    setIsEditAllocationOpen(false);
                  }}
                >
                  {formatRupiahDisplay(preset, "Rp")}
                </ArthanaButton>
              );
            })}
          </View>
        </ArthanaBottomSheet>
      </BodyWrapper>

      <CreatePocketSheet
        key={category.id}
        category={category}
        isOpen={isCreatePocketOpen}
        onOpenChange={setIsCreatePocketOpen}
        onCreated={handlePocketCreated}
      />

      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          right: isTabletLayout ? 32 : 20,
          bottom: Math.max(insets.bottom, 20),
        }}
        className="flex-row items-center gap-3"
      >
        <Pressable
          onPress={() => setIsEditAllocationOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Ubah Alokasi"
          className="h-12 w-12 items-center justify-center rounded-full border border-border bg-surface shadow-md active:opacity-85"
        >
          <ArthanaIcon name="sliders" size={20} color={foregroundColor} />
        </Pressable>

        <Pressable
          onPress={() => setIsCreatePocketOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={t("dashboard.create_pocket.title")}
          className="h-14 w-14 items-center justify-center rounded-full bg-accent shadow-lg active:opacity-90"
        >
          <ArthanaIcon name="add" size={26} color={accentForeground} />
        </Pressable>
      </View>
    </View>
  );
}
