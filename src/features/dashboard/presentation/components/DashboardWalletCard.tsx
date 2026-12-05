import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { formatRupiahDisplay } from "@/core/utils/currency";
import { ArthanaGroupedCard, ArthanaIconBox } from "@/shared/components/ui";
import type { ArthanaIconName } from "@/shared/components/icons";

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
  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(160)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}
    >
      <ArthanaGroupedCard>
        {wallets.map((wallet, index) => {
          const isLast = index === wallets.length - 1;

          return (
            <React.Fragment key={wallet.id}>
              <ArthanaGroupedCard.Row>
                <ArthanaIconBox name={wallet.iconName} tone="neutral" />
                <View className="flex-1 flex-row items-center justify-between gap-2">
                  <Text className="text-[15px] font-semibold text-foreground">
                    {wallet.label}
                  </Text>
                  <Text
                    style={{ fontVariant: ["tabular-nums"] }}
                    className="text-[15px] font-bold text-foreground"
                  >
                    {formatRupiahDisplay(wallet.balance, "Rp")}
                  </Text>
                </View>
              </ArthanaGroupedCard.Row>
              {!isLast ? <ArthanaGroupedCard.Divider /> : null}
            </React.Fragment>
          );
        })}
      </ArthanaGroupedCard>
    </Animated.View>
  );
}
