import { useState } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaInlineFeedback,
  ArthanaLinkButton,
  ArthanaSpinner,
  useArthanaToast,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  BUDGET_CATEGORY_CATALOG,
  type BudgetCategoryId,
} from "@/core/utils/budget-category-catalog";
import { useBudgetPeriodMethod } from "@/features/budget/presentation/hooks/useBudgetPeriodMethod";
import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import { CreatePocketSheet } from "../components/CreatePocketSheet";
import { PocketSearchButton } from "../components/PocketSearchButton";
import { PocketWallet } from "../components/PocketWallet";
import { useAllPockets } from "../hooks/useAllPockets";
import { useOpenPocketDetail } from "../hooks/useOpenPocketDetail";

interface AllPocketsScreenProps {
  categoryId?: BudgetCategoryId;
}

export function AllPocketsScreen({ categoryId }: AllPocketsScreenProps) {
  const { t } = useTranslation();
  const budgetMethod = useBudgetPeriodMethod();
  const router = useRouter();
  const { isTabletLayout } = useResponsive();
  const insets = useSafeAreaInsets();
  const bottomInset = Math.max(insets.bottom, 24);
  const toast = useArthanaToast();
  const [isCreatePocketOpen, setIsCreatePocketOpen] = useState(false);
  const { pockets, hasLoadError, isLoading, retry } = useAllPockets(categoryId);
  const openPocketDetail = useOpenPocketDetail();
  const onPressPocket = (pocket: PocketEntity) => openPocketDetail(pocket, categoryId);
  const category = categoryId ? BUDGET_CATEGORY_CATALOG[categoryId] : undefined;
  const title = category
    ? t("dashboard.pocket_list.category_title", {
        category: t(getBudgetBucketLabelKey(budgetMethod, category.id)),
      })
    : t("dashboard.pocket_list.all_title");
  const emptyLabel = !hasLoadError && !isLoading ? t("dashboard.pocket_list.empty") : undefined;
  const status = (
    <>
      {isLoading && (
        <View
          className="self-center"
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={t("dashboard.pocket_list.loading")}
        >
          <ArthanaSpinner size="sm" />
        </View>
      )}
      {hasLoadError && (
        <ArthanaInlineFeedback
          variant="error"
          containerClassName="px-1"
          action={
            <ArthanaLinkButton onPress={retry}>
              {t("dashboard.pocket_list.retry")}
            </ArthanaLinkButton>
          }
        >
          {t("dashboard.create_pocket.load_error")}
        </ArthanaInlineFeedback>
      )}
    </>
  );
  const onAddPocket = isLoading || hasLoadError ? undefined : () => setIsCreatePocketOpen(true);
  return (
    <>
      <BodyWrapper
        noPadding
        header={
          <AppBarWrapper
            className="px-5 tablet:max-w-160 tablet:px-0"
            title={title}
            centerTitle={isTabletLayout}
            backAccessibilityLabel={t("dashboard.pocket_detail.back")}
            rightElement={
              <PocketSearchButton
                showLabel={isTabletLayout}
                pockets={pockets}
                onPressPocket={onPressPocket}
                emptyLabel={emptyLabel}
                status={status}
              />
            }
            onBackPress={() => {
              if (router.canGoBack()) router.back();
              else router.replace("/(tabs)/dashboard");
            }}
          />
        }
      >
        <View
          className="min-h-0 w-full max-w-2xl flex-1 gap-3 self-center px-5 pt-3 tablet:max-w-160 tablet:px-0 tablet:pt-4"
          style={{ paddingBottom: bottomInset }}
        >
          {status}
          <PocketWallet pockets={pockets} onPressPocket={onPressPocket} onAddPocket={onAddPocket} />
        </View>
      </BodyWrapper>
      <CreatePocketSheet
        category={category}
        isOpen={isCreatePocketOpen}
        onOpenChange={setIsCreatePocketOpen}
        onCreated={(categories) =>
          toast.show({
            variant: "success",
            title: t("dashboard.create_pocket.created"),
            description: categories
              .map(({ id }) => t(getBudgetBucketLabelKey(budgetMethod, id)))
              .join(", "),
          })
        }
      />
    </>
  );
}
