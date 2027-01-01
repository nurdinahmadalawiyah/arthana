import Animated, { FadeInDown } from "react-native-reanimated";
import type { PocketEntity } from "@/features/pockets/domain/entities/pocket-entity";
import { PocketWallet } from "@/features/pockets/presentation/components/PocketWallet";

export interface DashboardWalletCardProps {
  pockets: readonly PocketEntity[];
  onPressPocket: (pocket: PocketEntity) => void;
  onPressSeeAll: () => void;
  onViewMore: () => void;
  minHeight?: number;
  className?: string;
}

export function DashboardWalletCard({
  pockets,
  onPressPocket,
  onPressSeeAll,
  onViewMore,
  minHeight,
  className,
}: DashboardWalletCardProps) {
  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(160)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl px-5"}
    >
      <PocketWallet
        preview="carousel"
        minHeight={minHeight}
        pockets={pockets}
        onPressWallet={onPressSeeAll}
        onViewMore={onViewMore}
        onPressPocket={onPressPocket}
      />
    </Animated.View>
  );
}
