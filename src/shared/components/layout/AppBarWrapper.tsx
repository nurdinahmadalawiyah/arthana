import { useTranslation } from "react-i18next";
import React from "react";
import { Text, View, type ColorValue, type ViewProps } from "react-native";
import { useRouter } from "expo-router";
import { ArthanaIconButton, ArthanaLogo } from "@/shared/components/ui";

export interface AppBarWrapperProps extends ViewProps {
  fullWidth?: boolean;
  showBackButton?: boolean;
  showLogo?: boolean;
  onBackPress?: () => void;
  backAccessibilityLabel?: string;
  backButtonVariant?: "secondary" | "on-accent";
  title?: string;
  titleColor?: ColorValue;
  centerTitle?: boolean;
  rightElement?: React.ReactNode;
  children?: React.ReactNode;
}

export function AppBarWrapper({
  fullWidth = false,
  showBackButton = true,
  showLogo = true,
  onBackPress,
  backAccessibilityLabel,
  backButtonVariant = "secondary",
  title,
  titleColor,
  centerTitle = false,
  rightElement,
  children,
  className = "",
  ...rest
}: AppBarWrapperProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const [leadingWidth, setLeadingWidth] = React.useState(0);
  const [trailingWidth, setTrailingWidth] = React.useState(0);
  const widthClassName = fullWidth ? "" : "mx-auto max-w-5xl";
  const onAccent = backButtonVariant === "on-accent";
  const balanceTitle = centerTitle && Boolean(title);
  // Reserve the same space on both sides, even when the actions have different widths.
  const titleOffset = balanceTitle ? trailingWidth - leadingWidth : 0;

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
          <View
            className="h-9 min-w-9 items-start justify-center"
            onLayout={
              balanceTitle
                ? ({ nativeEvent }) => setLeadingWidth(nativeEvent.layout.width)
                : undefined
            }
          >
            {showBackButton && (
              <ArthanaIconButton
                icon="back"
                variant={onAccent ? "on-accent" : "secondary"}
                size="sm"
                accessibilityLabel={backAccessibilityLabel ?? t("navigation.back")}
                onPress={handleBack}
              />
            )}
          </View>

          {title ? (
            <Text
              numberOfLines={1}
              className="flex-1 px-3 text-center text-[16px] font-bold text-foreground"
              style={[
                titleColor === undefined ? undefined : { color: titleColor },
                balanceTitle && {
                  marginStart: Math.max(0, titleOffset),
                  marginEnd: Math.max(0, -titleOffset),
                },
              ]}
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

          <View
            className="h-9 min-w-9 items-end justify-center"
            onLayout={
              balanceTitle
                ? ({ nativeEvent }) => setTrailingWidth(nativeEvent.layout.width)
                : undefined
            }
          >
            {rightElement}
          </View>
        </>
      )}
    </View>
  );
}
