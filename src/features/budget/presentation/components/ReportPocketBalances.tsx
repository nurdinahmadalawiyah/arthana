import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { CategoryPocketList } from "@/features/pockets/presentation/components/CategoryPocketList";
import type { useAllPockets } from "@/features/pockets/presentation/hooks/useAllPockets";
import { useOpenPocketDetail } from "@/features/pockets/presentation/hooks/useOpenPocketDetail";
import { ArthanaSplitLayout } from "@/shared/components/layout";
import {
  ArthanaEmptyState,
  ArthanaGroupedCard,
  ArthanaIcon,
  ArthanaSectionHeader,
  ArthanaSpinner,
  arthanaTypography,
} from "@/shared/components/ui";
import { getTotalPocketBalance } from "../../domain/financial-report";

export function ReportPocketBalances({
  children,
  pockets,
  isLoading,
  hasLoadError,
}: { children: ReactNode } & ReturnType<typeof useAllPockets>) {
  const { t } = useTranslation();
  const accent = useThemeColor("accent");
  const totalBalance = getTotalPocketBalance(pockets);
  const openPocket = useOpenPocketDetail();
  const balanceAvailable = !hasLoadError && totalBalance !== null;
  return (
    <ArthanaSplitLayout variant="responsive" className="gap-5 tablet:items-start tablet:gap-5">
      <ArthanaSplitLayout.Primary className="gap-4 tablet:min-w-0 tablet:flex-1">
        <ArthanaGroupedCard>
          <View className="gap-3 p-5">
            <View className="flex-row items-center gap-2">
              <ArthanaIcon name="wallet" size={18} color={accent} />
              <Text className={arthanaTypography.cardTitle}>
                {t("financial_report.current_balance")}
              </Text>
            </View>
            {isLoading ? (
              <ArthanaSpinner size="sm" accessibilityLabel={t("dashboard.pocket_list.loading")} />
            ) : (
              <Text
                accessibilityLiveRegion="polite"
                className={`${arthanaTypography.metricValue} tabular-nums`}
              >
                {balanceAvailable && totalBalance !== null
                  ? formatRupiahDisplay(totalBalance)
                  : "—"}
              </Text>
            )}
            {!isLoading && !hasLoadError && totalBalance === null && (
              <Text className={arthanaTypography.caption}>
                {t("financial_report.missing_balance")}
              </Text>
            )}
          </View>
        </ArthanaGroupedCard>
        {children}
      </ArthanaSplitLayout.Primary>
      {!isLoading && !hasLoadError && (
        <ArthanaSplitLayout.Secondary className="gap-3 tablet:min-w-0 tablet:flex-1">
          <ArthanaSectionHeader title={t("financial_report.pocket_balances")} />
          {pockets.length > 0 ? (
            <CategoryPocketList pockets={pockets} onPressPocket={openPocket} />
          ) : (
            <ArthanaEmptyState
              variant="icon"
              icon="wallet"
              title={t("financial_report.no_pockets")}
            />
          )}
        </ArthanaSplitLayout.Secondary>
      )}
    </ArthanaSplitLayout>
  );
}
