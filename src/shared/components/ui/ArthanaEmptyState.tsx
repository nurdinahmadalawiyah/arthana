import { Text, View } from "react-native";
import { Card } from "heroui-native/card";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaCatMascot } from "./ArthanaCatMascot";

export interface ArthanaEmptyStateProps {
  title: string;
  description?: string;
}

export function ArthanaEmptyState({ title, description }: ArthanaEmptyStateProps) {
  const { isTabletLayout } = useResponsive();

  return (
    <Card variant="default" className="w-full rounded-3xl border border-border bg-surface p-0">
      <Card.Body className="items-center gap-2 px-5 py-6 tablet:px-6 tablet:py-8">
        <ArthanaCatMascot pose="pose_12_belum_ada_data" size={isTabletLayout ? 152 : 112} />
        <View className="w-full max-w-sm items-center gap-1.5">
          <Text
            accessibilityRole="header"
            className="text-center text-base font-bold text-foreground tablet:text-lg"
          >
            {title}
          </Text>
          {description && (
            <Text className="text-center text-sm leading-5 text-muted">{description}</Text>
          )}
        </View>
      </Card.Body>
    </Card>
  );
}
