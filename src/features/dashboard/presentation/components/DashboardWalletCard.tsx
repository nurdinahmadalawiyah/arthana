import { Pressable, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { useTranslation } from "react-i18next";
import { ArthanaSectionHeader } from "@/shared/components/ui";
import type { CategorySubPocket } from "../../domain/categoryDetailConfig";
import { getPocketIcon } from "../../domain/categoryPocket";
import { usePocketPreviewStore } from "../store/pocketPreviewStore";
import { PocketIconBox } from "./PocketIconBox";

const POCKET_PREVIEW_SLOTS = 3;
const POCKET_TILE_WIDTH = "w-20 max-w-[24%]";

export interface DashboardWalletCardProps {
  pockets: readonly CategorySubPocket[];
  onPressPocket: (pocket: CategorySubPocket) => void;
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
  const edits = usePocketPreviewStore((state) => state.edits);
  const tiles = [
    ...Array.from({ length: POCKET_PREVIEW_SLOTS }, (_, index) => pockets[index]),
    "see-all",
  ] as const;

  return (
    <Animated.View
      entering={FadeInDown.duration(300).delay(160)}
      className={className ?? "mx-auto mt-4 w-full max-w-2xl gap-3 px-5"}
    >
      <ArthanaSectionHeader title={t("dashboard.pocket_list.title")} />
      <View className="-mb-2 flex-row justify-between">
        {tiles.map((tile, index) => {
          if (!tile) return <View key={`empty-${index}`} className={POCKET_TILE_WIDTH} />;

          const isSeeAll = tile === "see-all";
          const pocketEdits = isSeeAll ? undefined : edits[tile.id];
          const label = isSeeAll
            ? t("dashboard.active_pockets.see_all")
            : (pocketEdits?.name ?? tile.name);

          return (
            <Pressable
              key={isSeeAll ? tile : tile.id}
              accessibilityRole="button"
              accessibilityLabel={isSeeAll ? t("dashboard.pocket_list.see_all") : label}
              className={`${POCKET_TILE_WIDTH} items-center gap-1 pb-2 pt-1 active:opacity-75`}
              onPress={isSeeAll ? onPressSeeAll : () => onPressPocket(tile)}
            >
              <PocketIconBox
                name={
                  isSeeAll ? "grid" : getPocketIcon(tile.id, pocketEdits?.iconName ?? tile.iconName)
                }
                color={isSeeAll ? undefined : (pocketEdits?.iconColor ?? tile.iconColor)}
                tone={isSeeAll ? "accent" : "neutral"}
                size={32}
                className="aspect-square h-auto w-full rounded-3xl"
              />
              <Text
                numberOfLines={2}
                className="h-8 text-center text-xs font-semibold leading-4 text-foreground"
              >
                {label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Animated.View>
  );
}
