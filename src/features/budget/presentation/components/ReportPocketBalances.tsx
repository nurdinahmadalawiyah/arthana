import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { Spinner } from "heroui-native/spinner";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { CategoryPocketList } from "@/features/dashboard/presentation/components/CategoryPocketList";
import { useAllPockets } from "@/features/dashboard/presentation/hooks/useAllPockets";
import { useOpenPocketDetail } from "@/features/dashboard/presentation/hooks/useOpenPocketDetail";
import {
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaLinkButton,
  ArthanaSectionHeader,
} from "@/shared/components/ui";

export function ReportPocketBalances({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const accent = useThemeColor("accent");
  const { pockets, totalBalance, hasLoadError, isLoading, retry } = useAllPockets();
  const openPocket = useOpenPocketDetail();
  return (
    <View className="gap-5 tablet:flex-row tablet:items-start">
      <View className="gap-4 tablet:flex-1">
        <ArthanaGroupedCard>
          <View className="gap-3 p-5">
            <View className="flex-row items-center justify-between gap-2">
              <View className="flex-row items-center gap-2">
                <ArthanaIcon name="wallet" size={18} color={accent} />
                <Text className="text-sm font-semibold text-foreground">
                  {t("financial_report.current_balance")}
                </Text>
              </View>
              {!isLoading && !hasLoadError && (
                <View className="rounded-full bg-surface/80 px-2.5 py-0.5">
                  <Text className="text-xs font-semibold text-foreground">
                    {pockets.length}
                  </Text>
                </View>
              )}
            </View>
            {isLoading ? (
              <View
                className="self-start"
                accessible
                accessibilityRole="progressbar"
                accessibilityLabel={t("dashboard.pocket_list.loading")}
              >
                <Spinner size="sm" />
              </View>
            ) : (
              <Text
                accessibilityLiveRegion="polite"
                className="text-[30px] font-extrabold tracking-tight text-foreground tabular-nums"
              >
                {totalBalance === null ? "—" : formatRupiahDisplay(totalBalance)}
              </Text>
            )}
            {hasLoadError && (
              <View className="items-start gap-2">
                <Text accessibilityRole="alert" className="text-sm text-danger">
                  {t("dashboard.create_pocket.load_error")}
                </Text>
                <ArthanaLinkButton onPress={retry}>
                  {t("dashboard.pocket_list.retry")}
                </ArthanaLinkButton>
              </View>
            )}
            {!isLoading && !hasLoadError && totalBalance === null && (
              <Text className="text-xs text-muted">{t("financial_report.missing_balance")}</Text>
            )}
          </View>
        </ArthanaGroupedCard>
        {children}
      </View>
      {!isLoading && !hasLoadError && (
        <View className="gap-3 tablet:flex-1">
          <ArthanaSectionHeader title={t("financial_report.pocket_balances")} />
          <CategoryPocketList pockets={pockets} onPressPocket={openPocket} showBalanceOnly />
        </View>
      )}
    </View>
  );
}
