import React from "react";
import { Text, View, type ColorValue, type ViewProps } from "react-native";
import { useRouter } from "expo-router";
import { useThemeColor } from "heroui-native/hooks";
import { ArthanaButton, ArthanaIcon, ArthanaLogo } from "@/shared/components/ui";
import { ArthanaHeaderIconButton } from "@/shared/components/ui/ArthanaHeaderIconButton";

export interface AppBarWrapperProps extends ViewProps {
  fullWidth?: boolean;
  showBackButton?: boolean;
  showLogo?: boolean;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
  backButtonVariant?: "secondary" | "on-accent";
  title?: string;
  titleColor?: ColorValue;
  rightElement?: React.ReactNode;
  children?: React.ReactNode;
}

export function AppBarWrapper({
  fullWidth = false,
  showBackButton = true,
  showLogo = true,
  onBackPress,
  backAccessibilityLabel = "Kembali",
  backButtonVariant = "secondary",
  title,
  titleColor,
  rightElement,
  children,
  className = "",
  ...rest
}: AppBarWrapperProps) {
  const router = useRouter();
  const foregroundColor = useThemeColor("foreground");
  const widthClassName = fullWidth ? "" : "mx-auto max-w-5xl";
  const onAccent = backButtonVariant === "on-accent";

  const handleBack = () => {
    if (onBackPress) {
      onBackPress();
    } else if (router.canGoBack()) {
      router.back();
    }
  };

  return (
    <View
      className={`min-h-14 w-full flex-row items-center justify-between pt-2 ${widthClassName} ${className}`}
      {...rest}
    >
      {children ? (
        children
      ) : (
        <>
          <View className="h-9 min-w-9 items-start justify-center">
            {showBackButton &&
              (onAccent ? (
                <ArthanaHeaderIconButton
                  icon="back"
                  size="sm"
                  accessibilityLabel={backAccessibilityLabel}
                  onPress={handleBack}
                />
              ) : (
                <ArthanaButton
                  isIconOnly
                  variant="secondary"
                  size="sm"
                  accessibilityLabel={backAccessibilityLabel}
                  className="h-9 w-9"
                  onPress={handleBack}
                >
                  <ArthanaIcon name="back" size={18} color={foregroundColor} />
                </ArthanaButton>
              ))}
          </View>

          {title ? (
            <Text
              numberOfLines={1}
              className="flex-1 px-3 text-center text-[16px] font-bold text-foreground"
              style={titleColor === undefined ? undefined : { color: titleColor }}
            >
              {title}
            </Text>
          ) : showLogo ? (
            <View className="h-9 flex-1 items-start justify-center px-3">
              <ArthanaLogo
                style={{
                  includeFontPadding: false,
                  textAlignVertical: "center",
                }}
                className="mb-0 text-[20px] leading-6.5 tablet:text-[22px] tablet:leading-7"
              />
            </View>
          ) : (
            <View className="flex-1" />
          )}

          <View className="h-9 min-w-9 items-end justify-center">{rightElement}</View>
        </>
      )}
    </View>
  );
}
