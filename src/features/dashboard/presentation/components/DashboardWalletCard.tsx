import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIcon, ArthanaSectionHeader } from "@/shared/components/ui";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import { getPocketIcon } from "@/features/pockets/domain/pocket-config";
import { useFinanceStore } from "@/features/finance/presentation/store/finance-store";
import { PocketIconBox } from "@/features/pockets/presentation/components/PocketIconBox";

export interface DashboardWalletCardProps {
  pockets: readonly PocketEntity[];
  onPressPocket: (pocket: PocketEntity) => void;
  onPressSeeAll: () => void;
  className?: string;
}

export function DashboardWalletCard({
  pockets,
  onPressPocket,
  onPressSeeAll,
  className,
}: DashboardWalletCardProps) {
  const { t } = useTranslation();
  const mutedColor = useThemeColor("muted");
  const currentPockets = useFinanceStore((state) => state.pockets);
  const [primaryPocket, ...secondaryPockets] = pockets.slice(0, 3);
  const currencyPrefix = t("dashboard.currency_prefix");

  const renderPocket = (pocket: PocketEntity, isPrimary = false) => {
    const current = currentPockets[pocket.id] ?? pocket;
    const name = current.name;
    const balance = current.balance;
    const amount =
      balance == null
        ? t("dashboard.pocket_detail.balance_unavailable")
        : formatRupiahDisplay(balance, currencyPrefix);

    return (
      <Pressable
        key={pocket.id}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${amount}`}
        className={`flex-row items-center rounded-full border border-border bg-surface active:bg-default/40 ${
          isPrimary
            ? "min-h-[70px] gap-2.5 px-3 py-2.5"
            : "min-h-13 min-w-0 flex-1 gap-2 px-2.5 py-2"
        }`}
        onPress={() => onPressPocket(pocket)}
      >
        <PocketIconBox
          name={getPocketIcon(pocket.id, current.iconName)}
          color={current.iconColor}
          size={isPrimary ? 18 : 14}
          className={isPrimary ? "h-9 w-9 rounded-full" : "h-6.5 w-6.5 rounded-full"}
        />
        <View className="min-w-0 flex-1 gap-0.5">
          {isPrimary && (
            <Text className="text-[11px] font-medium text-muted">
              {t("dashboard.pocket_list.primary")}
            </Text>
          )}
          <Text numberOfLines={1} className="text-sm font-semibold text-foreground">
            {name}
          </Text>
          {!isPrimary && (
            <Text numberOfLines={1} className="text-xs tabular-nums text-muted">
              {amount}
            </Text>
          )}
        </View>
        {isPrimary && (
          <>
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              className="max-w-[45%] text-right text-[17px] font-bold tabular-nums text-foreground"
            >
              {amount}
            </Text>
            <ArthanaIcon name="chevronRight" size={14} color={mutedColor} />
          </>
        )}
      </Pressable>
    );
  };

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(160)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl gap-3 px-5"}
    >
      <ArthanaSectionHeader
        title={t("dashboard.pocket_list.title")}
        actionLabel={t("dashboard.active_pockets.see_all")}
        onPressAction={onPressSeeAll}
      />
      {primaryPocket && renderPocket(primaryPocket, true)}
      {secondaryPockets.length > 0 && (
        <View className="flex-row gap-2">
          {secondaryPockets.map((pocket) => renderPocket(pocket))}
        </View>
      )}
    </Animated.View>
  );
}
