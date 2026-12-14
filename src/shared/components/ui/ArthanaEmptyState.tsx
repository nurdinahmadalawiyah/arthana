import { Text, View } from "react-native";
import { Card } from "heroui-native/card";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaCatMascot } from "./ArthanaCatMascot";

export interface ArthanaEmptyStateProps {
  title: string;
  description?: string;
  compact?: boolean;
}

export function ArthanaEmptyState({ title, description, compact = false }: ArthanaEmptyStateProps) {
  const { isTabletLayout } = useResponsive();
  const useTabletSizing = isTabletLayout && !compact;

  return (
    <Card variant="default" className="w-full rounded-3xl border border-border bg-surface p-0">
      <Card.Body className={`items-center gap-2 ${useTabletSizing ? "px-6 py-8" : "px-5 py-6"}`}>
        <ArthanaCatMascot pose="pose_12_belum_ada_data" size={useTabletSizing ? 152 : 112} />
        <View className="w-full max-w-sm items-center gap-1.5">
          <Text
            accessibilityRole="header"
            className={`text-center font-bold text-foreground ${useTabletSizing ? "text-lg" : "text-base"}`}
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
