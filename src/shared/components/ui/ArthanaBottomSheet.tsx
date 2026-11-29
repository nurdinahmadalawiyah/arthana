import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Modal, Pressable, Text, useWindowDimensions, View } from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { BottomSheet, type BottomSheetRef } from "heroui-native/bottom-sheet";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export interface ArthanaBottomSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /**
   * Optional overlay rendered inside the sheet's modal tree (e.g. `ArthanaDialog`
   * with `presentation="overlay"`) so it stacks cleanly above the open sheet.
   */
  overlay?: React.ReactNode;
  /** Called when the user dismisses via backdrop tap, swipe down, or hardware back. */
  onDismiss?: () => void;
  /** Return `true` to handle hardware back press yourself (e.g. close an active overlay). */
  onBackPress?: () => boolean;
}

const SHEET_SPRING = {
  damping: 34,
  stiffness: 320,
  mass: 0.9,
  overshootClamping: true,
};

function isNativeTrueSheetAvailable(): boolean {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const pkg = require("@lodev09/react-native-true-sheet/reanimated");
    return Boolean(pkg?.ReanimatedTrueSheet && pkg?.ReanimatedTrueSheetProvider);
  } catch {
    return false;
  }
}

export const HAS_NATIVE_BOTTOM_SHEET = isNativeTrueSheetAvailable();

function NativeArthanaBottomSheet({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  overlay,
  onDismiss,
}: ArthanaBottomSheetProps) {
  const sheetRef = useRef<BottomSheetRef>(null);
  const programmaticCloseRef = useRef(false);

  useEffect(() => {
    if (isOpen) {
      programmaticCloseRef.current = false;
      sheetRef.current?.present();
    } else {
      programmaticCloseRef.current = true;
      sheetRef.current?.dismiss();
    }
  }, [isOpen]);

  const handleDidDismiss = () => {
    if (!programmaticCloseRef.current) {
      onDismiss?.();
    }
    onOpenChange(false);
  };

  return (
    <>
      <BottomSheet
        ref={sheetRef}
        detents={["auto"]}
        grabber
        dimmed
        cornerRadius={28}
        onDidDismiss={handleDidDismiss}
      >
        <BottomSheet.Content className="gap-5 px-6 pb-8 pt-3 md:px-8">
          {(title || description) && (
            <BottomSheet.Header className="gap-1">
              {title && (
                <BottomSheet.Title className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground md:text-[22px]">
                  {title}
                </BottomSheet.Title>
              )}
              {description && (
                <BottomSheet.Description className="text-[13px] leading-5 text-muted">
                  {description}
                </BottomSheet.Description>
              )}
            </BottomSheet.Header>
          )}

          <BottomSheet.Body>{children}</BottomSheet.Body>

          {footer && <BottomSheet.Footer className="gap-2 pt-1">{footer}</BottomSheet.Footer>}
        </BottomSheet.Content>
      </BottomSheet>

      {overlay}
    </>
  );
}

function FallbackArthanaBottomSheet({
  isOpen,
  onOpenChange,
  title,
  description,
  children,
  footer,
  overlay,
  onDismiss,
  onBackPress,
}: ArthanaBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const [mounted, setMounted] = useState(isOpen);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setMounted(true);
    }
  }

  const translateY = useSharedValue(windowHeight);
  const backdropOpacity = useSharedValue(0);

  const finishClose = useCallback(() => {
    setMounted(false);
  }, []);

  const handleUserDismiss = useCallback(() => {
    onDismiss?.();
    onOpenChange(false);
  }, [onDismiss, onOpenChange]);

  useEffect(() => {
    if (isOpen) {
      translateY.set(windowHeight);
      backdropOpacity.set(0);

      translateY.set(withSpring(0, SHEET_SPRING));
      backdropOpacity.set(
        withTiming(1, {
          duration: 240,
          easing: Easing.out(Easing.cubic),
        })
      );
    } else if (mounted) {
      backdropOpacity.set(
        withTiming(0, {
          duration: 200,
          easing: Easing.in(Easing.cubic),
        })
      );
      translateY.set(
        withTiming(
          windowHeight,
          {
            duration: 220,
            easing: Easing.in(Easing.cubic),
          },
          (finished) => {
            if (finished) {
              scheduleOnRN(finishClose);
            }
          }
        )
      );
    }
  }, [isOpen, mounted, windowHeight, translateY, backdropOpacity, finishClose]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .onUpdate((event) => {
          const clampedY = Math.max(0, event.translationY);
          translateY.set(clampedY);
          backdropOpacity.set(
            interpolate(clampedY, [0, windowHeight * 0.45], [1, 0], "clamp")
          );
        })
        .onEnd((event) => {
          const currentY = translateY.get();
          if (currentY > 90 || event.velocityY > 650) {
            scheduleOnRN(handleUserDismiss);
          } else {
            translateY.set(withSpring(0, SHEET_SPRING));
            backdropOpacity.set(withTiming(1, { duration: 180 }));
          }
        }),
    [backdropOpacity, handleUserDismiss, translateY, windowHeight]
  );

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.get(),
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  if (!mounted) {
    return null;
  }

  return (
    <Modal
      visible={mounted}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
        if (onBackPress?.()) {
          return;
        }
        handleUserDismiss();
      }}
    >
      <GestureHandlerRootView style={{ flex: 1, justifyContent: "flex-end" }}>
        <Animated.View
          style={[backdropStyle, { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }]}
          className="bg-black/60"
        >
          <Pressable
            className="flex-1"
            onPress={handleUserDismiss}
            accessibilityRole="button"
            accessibilityLabel="Close bottom sheet"
          />
        </Animated.View>

        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[sheetStyle, { paddingBottom: Math.max(insets.bottom, 20) }]}
            className="w-full gap-5 rounded-t-[28px] bg-overlay px-6 pt-3 md:max-w-160 md:self-center md:px-8"
          >
            <View className="gap-4">
              <View className="h-1 w-11 self-center rounded-full bg-muted/50" />

              {(title || description) && (
                <View className="gap-1">
                  {title && (
                    <Text className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground md:text-[22px]">
                      {title}
                    </Text>
                  )}
                  {description && (
                    <Text className="text-[13px] leading-5 text-muted">{description}</Text>
                  )}
                </View>
              )}
            </View>

            {children}

            {footer && <View className="gap-2 pt-1">{footer}</View>}
          </Animated.View>
        </GestureDetector>

        {overlay}
      </GestureHandlerRootView>
    </Modal>
  );
}

export function ArthanaBottomSheet(props: ArthanaBottomSheetProps) {
  if (HAS_NATIVE_BOTTOM_SHEET) {
    return <NativeArthanaBottomSheet {...props} />;
  }
  return <FallbackArthanaBottomSheet {...props} />;
}

export { BottomSheet, type BottomSheetRef };
