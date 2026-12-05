import React from "react";
import { ScrollView, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useThemeColor } from "heroui-native/hooks";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaIcon, type ArthanaIconName } from "@/shared/components/icons";

export interface DashboardWalletItem {
  id: string;
  label: string;
  iconName: ArthanaIconName;
  balance: number;
}

const DEFAULT_WALLETS: readonly DashboardWalletItem[] = [
  { id: "cash", label: "Cash", iconName: "wallet", balance: 450_000 },
  { id: "ewallet", label: "E-Wallet", iconName: "bolt", balance: 1_200_000 },
  { id: "bank", label: "Bank", iconName: "shield", balance: 4_000_000 },
];

export interface DashboardWalletCardProps {
  wallets?: readonly DashboardWalletItem[];
  className?: string;
}

export function DashboardWalletCard({
  wallets = DEFAULT_WALLETS,
  className,
}: DashboardWalletCardProps) {
  const accentColor = useThemeColor("accent");

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(160)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl"}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerClassName={
          className ? "flex-row gap-2.5" : "flex-row gap-2.5 px-5"
        }
      >
        {wallets.map((wallet) => (
          <View
            key={wallet.id}
            className="flex-row items-center gap-2.5 rounded-full border border-border/70 bg-surface-secondary/70 px-3.5 py-2"
          >
            <View className="h-7 w-7 items-center justify-center rounded-full bg-accent-soft">
              <ArthanaIcon name={wallet.iconName} size={14} color={accentColor} />
            </View>
            <View>
              <Text className="text-[11px] font-medium text-muted">{wallet.label}</Text>
              <Text
                style={{ fontVariant: ["tabular-nums"] }}
                className="text-[13px] font-bold text-foreground"
              >
                {formatRupiahDisplay(wallet.balance, "Rp")}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </Animated.View>
  );
}
