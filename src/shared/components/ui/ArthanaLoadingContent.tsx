import { Text, View } from "react-native";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaCatMascot } from "./ArthanaCatMascot";
import { ArthanaSpinner } from "./ArthanaSpinner";
import { ArthanaHeadline, ArthanaSubtitle } from "./ArthanaTypography";

type ArthanaLoadingContentProps =
  | { variant: "screen"; message: string; accessibilityLabel: string }
  | { variant: "embedded"; headline: string; message: string };

export function ArthanaLoadingContent(props: ArthanaLoadingContentProps) {
  const { isTabletLayout } = useResponsive();
  const embedded = props.variant === "embedded";
  const mascot = (
    <ArthanaCatMascot
      pose="pose_11_tunggu_sebentar"
      size={isTabletLayout ? 208 : 176}
      motion={embedded ? "static" : "float"}
      personaId={embedded ? "kakeibo" : undefined}
    />
  );

  if (props.variant === "screen") {
    return (
      <View className="flex-1 items-center justify-center gap-4 bg-background">
        {mascot}
        <View className="items-center gap-2">
          <ArthanaSpinner size="lg" accessibilityLabel={props.accessibilityLabel} />
          <Text aria-hidden className="text-center text-sm text-muted">
            {props.message}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="w-full max-w-96 grow items-center justify-center gap-6 self-center py-8">
      {mascot}
      <View className="w-full items-center gap-2">
        <ArthanaHeadline
          accessibilityRole="header"
          className="mb-0 text-center text-[30px] leading-9 tablet:text-[36px] tablet:leading-11"
        >
          {props.headline}
        </ArthanaHeadline>
        <View
          accessible
          accessibilityRole="progressbar"
          accessibilityLabel={props.message}
          accessibilityState={{ busy: true }}
          className="w-full items-center gap-5"
        >
          <ArthanaSubtitle className="pr-0 text-center">{props.message}</ArthanaSubtitle>
          <ArthanaSpinner size="md" aria-hidden />
        </View>
      </View>
    </View>
  );
}
