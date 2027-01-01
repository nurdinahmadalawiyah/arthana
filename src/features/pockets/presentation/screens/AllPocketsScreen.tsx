import { useState } from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper, ArthanaSplitLayout, BodyWrapper } from "@/shared/components/layout";
import {
  ArthanaInlineFeedback,
  ArthanaLinkButton,
  ArthanaMeasuredMascot,
  ArthanaScrollShadow,
  ArthanaSpinner,
  useArthanaToast,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  BUDGET_CATEGORY_CATALOG,
  type BudgetCategoryId,
} from "@/core/utils/budget-category-catalog";
import type { PocketEntity } from "../../domain/entities/pocket-entity";
import { CreatePocketSheet } from "../components/CreatePocketSheet";
import { PocketSearchButton } from "../components/PocketSearchButton";
import { PocketWallet } from "../components/PocketWallet";
import { useAllPockets } from "../hooks/useAllPockets";
import { useOpenPocketDetail } from "../hooks/useOpenPocketDetail";

interface AllPocketsScreenProps {
  categoryId?: BudgetCategoryId;
  initiallyShowAll?: boolean;
}

export function AllPocketsScreen({ categoryId, initiallyShowAll }: AllPocketsScreenProps) {
  const { t } = useTranslation();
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
        category: t(category.titleKey),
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
            className="px-5 tablet:px-8"
            title={title}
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
        <ArthanaSplitLayout
          variant="responsive"
          className="mx-auto max-w-5xl flex-1 tablet:items-stretch tablet:gap-6 tablet:px-8"
        >
          {isTabletLayout && (
            <ArthanaSplitLayout.Primary
              summary
              className="pt-4"
              style={{ paddingBottom: bottomInset }}
            >
              <ArthanaMeasuredMascot pose="pose_24_pindah_kantong" />
            </ArthanaSplitLayout.Primary>
          )}
          <ArthanaSplitLayout.Secondary className="min-w-0 flex-1">
            <ArthanaScrollShadow className="flex-1">
              <ScrollView
                className="flex-1"
                contentContainerClassName="grow pb-4 tablet:justify-center tablet:pb-0"
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                <View
                  className="mx-auto w-full max-w-2xl gap-3 px-5 pt-3 tablet:px-2 tablet:pt-4"
                  style={{ paddingBottom: bottomInset }}
                >
                  {status}
                  <PocketWallet
                    pockets={pockets}
                    initiallyShowAll={initiallyShowAll}
                    onPressPocket={onPressPocket}
                    onAddPocket={onAddPocket}
                  />
                </View>
              </ScrollView>
            </ArthanaScrollShadow>
          </ArthanaSplitLayout.Secondary>
        </ArthanaSplitLayout>
      </BodyWrapper>
      <CreatePocketSheet
        category={category}
        isOpen={isCreatePocketOpen}
        onOpenChange={setIsCreatePocketOpen}
        onCreated={(categories) =>
          toast.show({
            variant: "success",
            title: t("dashboard.create_pocket.created"),
            description: categories.map(({ titleKey }) => t(titleKey)).join(", "),
          })
        }
      />
    </>
  );
}
