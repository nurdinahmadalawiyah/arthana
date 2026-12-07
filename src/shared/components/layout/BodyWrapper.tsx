import React from "react";
import { ScrollView, View, type ViewProps } from "react-native";
import { StatusBar } from "expo-status-bar";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useUniwind } from "uniwind";

export interface BodyWrapperProps extends ViewProps {
  children: React.ReactNode;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  scrollable?: boolean;
  withScrollShadow?: boolean;
  noPadding?: boolean;
  contentClassName?: string;
  stickyHeaderIndices?: number[];
}

export function BodyWrapper({
  children,
  header,
  footer,
  scrollable = false,
  withScrollShadow = false,
  noPadding = false,
  className = "",
  contentClassName = "",
  stickyHeaderIndices,
  style,
  ...rest
}: BodyWrapperProps) {
  const insets = useSafeAreaInsets();
  const { theme } = useUniwind();
  const horizontalPadding = noPadding ? "" : "px-6 tablet:px-14";

  const scrollViewElement = (
    <ScrollView
      className="flex-1"
      contentContainerClassName={`flex-grow pb-4 ${horizontalPadding} ${contentClassName}`}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      stickyHeaderIndices={stickyHeaderIndices}
    >
      {children}
    </ScrollView>
  );

  return (
    <View
      className={`flex-1 bg-background ${className}`}
      style={[{ paddingTop: insets.top }, style]}
      {...rest}
    >
      <StatusBar style={theme === "dark" ? "light" : "dark"} />

      {header && <View className={horizontalPadding}>{header}</View>}

      {scrollable ? (
        withScrollShadow ? (
          <ScrollShadow LinearGradientComponent={LinearGradient} size={36} className="flex-1">
            {scrollViewElement}
          </ScrollShadow>
        ) : (
          scrollViewElement
        )
      ) : (
        <View className={`flex-1 ${horizontalPadding} ${contentClassName}`}>{children}</View>
      )}

      {footer && <View className={horizontalPadding}>{footer}</View>}
    </View>
  );
}
