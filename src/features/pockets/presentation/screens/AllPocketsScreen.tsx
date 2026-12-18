import { Text, View } from "react-native";
import { useRouter } from "expo-router";
import { Spinner } from "heroui-native/spinner";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AppBarWrapper, BodyWrapper } from "@/shared/components/layout";
import { ArthanaLinkButton } from "@/shared/components/ui";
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
          <Spinner size="sm" />
        </View>
      )}
      {hasLoadError && (
        <View className="items-start gap-1 px-1">
          <Text accessibilityRole="alert" className="text-sm text-danger">
            {t("dashboard.create_pocket.load_error")}
          </Text>
          <ArthanaLinkButton onPress={retry}>{t("dashboard.pocket_list.retry")}</ArthanaLinkButton>
        </View>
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
