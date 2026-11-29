import React from "react";
import { Text, View, type ViewProps } from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaLogo, Button } from "@/shared/components/ui";

export interface AppBarWrapperProps extends ViewProps {
  showBackButton?: boolean;
  showLogo?: boolean;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
  title?: string;
  rightElement?: React.ReactNode;
  children?: React.ReactNode;
}

export function AppBarWrapper({
  showBackButton = true,
  showLogo = true,
  onBackPress,
  backAccessibilityLabel = "Kembali",
  title,
  rightElement,
  children,
  className = "",
  ...rest
}: AppBarWrapperProps) {
  const router = useRouter();
  const foregroundColor = useThemeColor("foreground");

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View
      className={`min-h-14 w-full flex-row items-center justify-between pt-2 ${className}`}
      {...rest}
    >
      {children ? (
        children
      ) : (
        <>
          <View className="min-w-11 items-start">
            {showBackButton && (
              <Button
                isIconOnly
                variant="secondary"
                size="md"
                accessibilityLabel={backAccessibilityLabel}
                className="h-11 w-11 rounded-full"
                onPress={handleBack}
              >
                <Ionicons name="arrow-back" size={20} color={foregroundColor} />
              </Button>
            )}
          </View>

          {title ? (
            <Text
              numberOfLines={1}
              className="flex-1 px-3 text-center text-[16px] font-bold text-foreground"
            >
              {title}
            </Text>
          ) : showLogo ? (
            <View className="flex-1 items-start justify-center px-3">
              <ArthanaLogo
                style={{ marginBottom: 0, lineHeight: 28, includeFontPadding: false }}
                className="text-[22px] md:text-[24px]"
              />
            </View>
          ) : (
            <View className="flex-1" />
          )}

          <View className="min-w-11 items-end">{rightElement}</View>
        </>
      )}
    </View>
  );
}
