import { ArthanaInlineFeedback } from "@/shared/components/ui/ArthanaInlineFeedback";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import { ArthanaLinkButton, ArthanaSpinner } from "@/shared/components/ui";
import { CategoryPocketList } from "@/features/pockets/presentation/components/CategoryPocketList";
import { PocketSearchButton } from "../components/PocketSearchButton";
import { useAllPockets } from "../hooks/useAllPockets";
import { useOpenPocketDetail } from "../hooks/useOpenPocketDetail";

export function AllPocketsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { pockets, hasLoadError, isLoading, retry } = useAllPockets();
  const openPocketDetail = useOpenPocketDetail();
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
          title={t("dashboard.pocket_list.all_title")}
          backAccessibilityLabel={t("dashboard.pocket_detail.back")}
          rightElement={
            <PocketSearchButton
              pockets={pockets}
              onPressPocket={openPocketDetail}
              showBalanceOnly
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
        <CategoryPocketList pockets={pockets} onPressPocket={openPocketDetail} showBalanceOnly />
      </View>
    </BodyWrapper>
  );
}
