import React from "react";
import { Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { Card } from "heroui-native/card";
import { Chip } from "heroui-native/chip";
import { Separator } from "heroui-native/separator";
import { ArthanaCatMascot } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import type { ConfirmItemTone } from "../../domain/quizRevealConfig";
import { QuizPersonaBadge } from "./QuizPersonaBadge";

export interface ProfileConfirmItem {
  id: string;
  title: string;
  value: string;
  description: string;
  tone: ConfirmItemTone;
  barPercent?: number;
}

export interface QuizProfileConfirmCardProps {
  personaId: BudgetingPersonaId;
  personaName: string;
  methodLabel: string;
  sectionLabel: string;
  items: ProfileConfirmItem[];
  note: string;
}

const TONE_CLASSES: Record<
  ConfirmItemTone,
  { bg: string; text: string; chipColor: "accent" | "default" | "warning" }
> = {
  accent: { bg: "bg-accent", text: "text-accent", chipColor: "accent" },
  neutral: { bg: "bg-foreground/75", text: "text-foreground", chipColor: "default" },
  warning: { bg: "bg-warning", text: "text-warning", chipColor: "warning" },
};

export function QuizProfileConfirmCard({
  personaId,
  personaName,
  methodLabel,
  sectionLabel,
  items,
  note,
}: QuizProfileConfirmCardProps) {
  const { isTabletLayout } = useResponsive();
  const hasBar = items.every((item) => typeof item.barPercent === "number");

  const methodChip = (
    <Chip
      variant="soft"
      size="sm"
      color="accent"
      animation="disable-all"
      className="self-start rounded-full px-2.5 py-0.5 tablet:self-center"
    >
      <Chip.Label className="text-[11px] font-semibold leading-4">{methodLabel}</Chip.Label>
    </Chip>
  );

  const breakdownContent = (
    <View className="w-full">
      <Text className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-muted tablet:mb-3 tablet:text-[12px]">
        {sectionLabel}
      </Text>

      {hasBar && (
        <View className="mb-3.5 h-2 w-full flex-row gap-1 overflow-hidden rounded-full bg-default tablet:mb-5 tablet:h-2.5">
          {items.map((item) => (
            <View
              key={item.id}
              style={{ flex: item.barPercent }}
              className={`h-full rounded-full ${TONE_CLASSES[item.tone].bg}`}
            />
          ))}
        </View>
      )}

      <View className="gap-3 tablet:gap-4">
        {items.map((item, index) => {
          const toneStyle = TONE_CLASSES[item.tone];
          return (
            <View key={item.id} className="gap-0.5 tablet:gap-1">
              <View className="flex-row items-center justify-between gap-3">
                <View className="flex-1 flex-row items-center gap-2.5">
                  {hasBar ? (
                    <View className={`h-2.5 w-2.5 rounded-full ${toneStyle.bg}`} />
                  ) : (
                    <View className="h-6 w-6 items-center justify-center rounded-full bg-accent-soft">
                      <Text className="text-[11px] font-bold text-accent">{index + 1}</Text>
                    </View>
                  )}

                  <Text className="flex-1 text-[14px] font-semibold leading-5 text-foreground">
                    {item.title}
                  </Text>
                </View>

                <Chip
                  variant="soft"
                  size="sm"
                  color={toneStyle.chipColor}
                  animation="disable-all"
                  className="rounded-full px-2.5 py-0.5"
                >
                  <Chip.Label className="text-[12px] font-bold leading-4">{item.value}</Chip.Label>
                </Chip>
              </View>

              <Text className={`${hasBar ? "pl-5" : "pl-8.5"} text-[12px] leading-4.5 text-muted`}>
                {item.description}
              </Text>
            </View>
          );
        })}
      </View>

      <Separator className="my-3.5 tablet:my-5" />

      <View className="flex-row items-center gap-3 rounded-2xl border border-border/60 bg-background/60 px-3 py-2.5 tablet:px-3.5 tablet:py-3">
        <ArthanaCatMascot
          personaId={personaId}
          pose="pose_06_target_tercapai"
          size={isTabletLayout ? 44 : 38}
        />
        <Text numberOfLines={2} className="flex-1 text-[12px] leading-4.5 text-muted">
          {note}
        </Text>
      </View>
    </View>
  );

  if (isTabletLayout) {
    return (
      <Animated.View entering={FadeInDown.duration(300).delay(80)} className="w-full">
        <Card
          variant="default"
          className="w-full max-w-235 self-center overflow-hidden rounded-3xl border border-border bg-surface p-0"
        >
          <Card.Body className="flex-row items-stretch">
            <View className="w-[38%] items-center justify-center border-r border-border bg-background/35 p-8">
              <QuizPersonaBadge personaId={personaId} size={132} />
              <Card.Title className="mt-4 text-center text-[20px] font-extrabold leading-7 text-foreground">
                {personaName}
              </Card.Title>
              <View className="mt-2">{methodChip}</View>
            </View>

            <View className="flex-1 justify-center p-8">{breakdownContent}</View>
          </Card.Body>
        </Card>
      </Animated.View>
    );
  }

  return (
    <Animated.View entering={FadeInDown.duration(300).delay(80)} className="w-full">
      <Card variant="default" className="w-full rounded-3xl border border-border bg-surface p-4">
        <Card.Body>
          <View className="flex-row items-center gap-3.5">
            <QuizPersonaBadge personaId={personaId} size={52} />
            <View className="flex-1 gap-1">
              <Card.Title className="text-[17px] font-extrabold leading-5.5 text-foreground">
                {personaName}
              </Card.Title>
              {methodChip}
            </View>
          </View>

          <Separator className="my-3.5" />

          {breakdownContent}
        </Card.Body>
      </Card>
    </Animated.View>
  );
}
