import { ArthanaInlineFeedback } from "@/shared/components/ui/ArthanaInlineFeedback";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import { ArthanaLinkButton, ArthanaSpinner } from "@/shared/components/ui";
import {
  BUDGET_CATEGORY_CATALOG,
  type BudgetCategoryId,
} from "@/core/utils/budget-category-catalog";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import { CategoryPocketList } from "@/features/pockets/presentation/components/CategoryPocketList";
import { PocketSearchButton } from "../components/PocketSearchButton";
import { useAllPockets } from "../hooks/useAllPockets";
import { useOpenPocketDetail } from "../hooks/useOpenPocketDetail";

export function AllPocketsScreen({ categoryId }: { categoryId?: BudgetCategoryId }) {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { pockets, hasLoadError, isLoading, retry } = useAllPockets(categoryId);
  const openPocketDetail = useOpenPocketDetail();
  const onPressPocket = (pocket: PocketEntity) => openPocketDetail(pocket, categoryId);
  const title = categoryId
    ? t("dashboard.pocket_list.category_title", {
        category: t(BUDGET_CATEGORY_CATALOG[categoryId].titleKey),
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
  return (
    <BodyWrapper
      noPadding
      scrollable
      withScrollShadow
      header={
        <AppBarWrapper
          className="px-5 tablet:px-8"
          title={title}
          backAccessibilityLabel={t("dashboard.pocket_detail.back")}
          rightElement={
            <PocketSearchButton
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
        className="mx-auto w-full max-w-2xl gap-3 px-5 pt-3 tablet:px-8 tablet:pt-4"
        style={{ paddingBottom: Math.max(insets.bottom, 24) }}
      >
        {status}
        <CategoryPocketList
          pockets={pockets}
          onPressPocket={onPressPocket}
          emptyLabel={emptyLabel}
        />
      </View>
    </BodyWrapper>
  );
}
