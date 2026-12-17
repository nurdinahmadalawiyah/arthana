import React, {
  useCallback,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  LinearTransition,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { BottomSheet, type BottomSheetRef } from "heroui-native/bottom-sheet";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import { useThemeColor } from "heroui-native/hooks";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { log } from "@/core/logger/logger";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaButton } from "./ArthanaButton";
import { SheetDragContext, useSheetPanGesture } from "./ArthanaSheetScrollView";

export interface ArthanaBottomSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  /** Use null to hide the close button, including on tablet side sheets. */
  closeLabel?: string | null;
  compactCloseButton?: boolean;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Adjust modal layouts and keep the native footer above the keyboard on scrollable forms. */
  avoidKeyboard?: boolean;
  scrollableRef?: React.RefObject<React.ComponentRef<typeof ScrollView> | null>;
  /**
   * Optional overlay rendered inside the sheet's modal tree (e.g. `ArthanaDialog`
   * with `presentation="overlay"`) so it stacks cleanly above the open sheet.
   */
  overlay?: React.ReactNode;
  /** Hide the sheet from assistive technology while a modal overlay is active. */
  isOverlayModal?: boolean;
  /** Return false to keep the sheet open when the user requests dismissal. */
  onBeforeDismiss?: () => boolean;
  /** Called when the user dismisses via backdrop tap, swipe gesture, close button, or hardware back. */
  onDismiss?: () => void;
  /** Called after dismissal finishes, including when isOpen changes to false. */
  onDismissed?: () => void;
  /** Return `true` to handle hardware back press yourself (e.g. close an active overlay). */
  onBackPress?: () => boolean;
  /**
   * Presentation on tablet screens (`>= 768px`).
   * - `"side-sheet"` (default): slides in from the right edge at full height.
   * - `"bottom-sheet"`: stays docked at the bottom.
   */
  tabletPresentation?: "side-sheet" | "bottom-sheet";
  /** Allow horizontal swipe to dismiss the tablet side sheet. */
  sideSheetSwipeToDismiss?: boolean;
  withSideSheetScrollShadow?: boolean;
}

const SHEET_SPRING = {
  damping: 34,
  stiffness: 320,
  mass: 0.9,
  overshootClamping: true,
};

const KEYBOARD_FOOTER_TRANSITION = LinearTransition.duration(180)
  .easing(Easing.out(Easing.cubic))
  .reduceMotion(ReduceMotion.System);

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

function SheetCloseButton({
  label,
  onClose,
  compact = false,
}: {
  label: string;
  onClose: () => void;
  compact?: boolean;
}) {
  const foreground = useThemeColor("foreground");
  const icon = <ArthanaIcon name="close" size={compact ? 14 : 18} color={foreground} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onClose}
      className={`h-11 w-11 items-center justify-center rounded-full active:opacity-70 ${compact ? "" : "bg-surface-secondary"}`}
    >
      {compact ? (
        <View className="h-7 w-7 items-center justify-center rounded-full bg-surface-secondary">
          {icon}
        </View>
      ) : (
        icon
      )}
    </Pressable>
  );
}

function SheetTitleRow({
  children,
  closeLabel,
  onClose,
  compactCloseButton,
}: {
  children: React.ReactNode;
  closeLabel?: string | null;
  onClose: () => void;
  compactCloseButton?: boolean;
}) {
  if (!closeLabel) return children;
  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-1">{children}</View>
      <SheetCloseButton label={closeLabel} onClose={onClose} compact={compactCloseButton} />
    </View>
  );
}

function NativeArthanaBottomSheet({
  isOpen,
  onOpenChange,
  title,
  closeLabel,
  compactCloseButton,
  description,
  children,
  footer,
  scrollableRef,
  avoidKeyboard = false,
  overlay,
  isOverlayModal = false,
  onDismiss,
  onDismissed,
  onBackPress,
}: ArthanaBottomSheetProps) {
  const sheetRef = useRef<BottomSheetRef>(null);
  const hasOpenRequest = useRef(false);
  const programmaticCloseRef = useRef(false);
  const reduceMotion = useReducedMotion();
  const overlayColor = useThemeColor("overlay");
  const hasKeyboardAwareFooter = avoidKeyboard && !!scrollableRef && !!footer;

  const handleDidDismiss = () => {
    if (!hasOpenRequest.current && !programmaticCloseRef.current) return;
    hasOpenRequest.current = false;
    if (!programmaticCloseRef.current) {
      onDismiss?.();
    }
    programmaticCloseRef.current = false;
    onOpenChange(false);
    onDismissed?.();
  };

  const reportPresentationFailure = useEffectEvent((error: unknown) => {
    if (!hasOpenRequest.current) return;
    hasOpenRequest.current = false;
    log.error("Failed to present bottom sheet:", error);
    onOpenChange(false);
    onDismissed?.();
  });
  const finishRequestedDismissal = useEffectEvent(() => {
    if (programmaticCloseRef.current) handleDidDismiss();
  });

  useEffect(() => {
    if (hasOpenRequest.current === isOpen) return;
    hasOpenRequest.current = isOpen;
    if (isOpen) {
      programmaticCloseRef.current = false;
      void sheetRef.current
        ?.present(0, !reduceMotion)
        .catch((error) => reportPresentationFailure(error));
    } else {
      programmaticCloseRef.current = true;
      void sheetRef.current?.dismiss(!reduceMotion).then(
        () => finishRequestedDismissal(),
        (error) => {
          log.error("Failed to dismiss bottom sheet:", error);
          finishRequestedDismissal();
        }
      );
    }
  }, [isOpen, reduceMotion]);

  const header = (title || description) && (
    <BottomSheet.Header isSticky={!!scrollableRef} aria-hidden={isOverlayModal} className="gap-1">
      {title && (
        <SheetTitleRow
          closeLabel={closeLabel}
          compactCloseButton={compactCloseButton}
          onClose={() => sheetRef.current?.dismiss(!reduceMotion)}
        >
          <BottomSheet.Title className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground tablet:text-[22px]">
            {title}
          </BottomSheet.Title>
        </SheetTitleRow>
      )}
      {description && (
        <BottomSheet.Description className="text-[13px] leading-5 text-muted">
          {description}
        </BottomSheet.Description>
      )}
    </BottomSheet.Header>
  );
  const footerContent = footer && (
    <BottomSheet.Footer
      isSticky={!!scrollableRef}
      aria-hidden={isOverlayModal}
      className="gap-2 pt-1"
    >
      {footer}
    </BottomSheet.Footer>
  );

  return (
    <>
      <BottomSheet
        ref={sheetRef}
        detents={["auto"]}
        scrollableRef={scrollableRef}
        style={scrollableRef ? { flexShrink: 1 } : undefined}
        header={scrollableRef && header ? header : undefined}
        footer={
          scrollableRef && footerContent ? (
            <GestureHandlerRootView style={{ flexGrow: 1 }}>{footerContent}</GestureHandlerRootView>
          ) : undefined
        }
        footerOptions={hasKeyboardAwareFooter ? { position: "absolute" } : undefined}
        footerStyle={hasKeyboardAwareFooter ? { backgroundColor: overlayColor } : undefined}
        dismissThreshold="short"
        grabber
        dimmed
        cornerRadius={28}
        // TrueSheet handles Back by dismissing first whenever dismissible is true.
        dismissible={!isOverlayModal}
        onBackPress={
          isOverlayModal
            ? () => {
                onBackPress?.();
                return true;
              }
            : undefined
        }
        onDidDismiss={handleDidDismiss}
      >
        {scrollableRef ? (
          <GestureHandlerRootView
            role="dialog"
            accessibilityLabel={title}
            aria-hidden={isOverlayModal}
            pointerEvents={isOverlayModal ? "none" : "auto"}
            style={{ flexGrow: 1, flexShrink: 1 }}
          >
            <BottomSheet.Body className="shrink px-6 py-3 tablet:px-8">{children}</BottomSheet.Body>
          </GestureHandlerRootView>
        ) : (
          <BottomSheet.Content
            aria-hidden={isOverlayModal}
            pointerEvents={isOverlayModal ? "none" : "auto"}
            className="gap-5 px-6 pb-8 pt-3 tablet:px-8"
          >
            {header}
            <BottomSheet.Body>{children}</BottomSheet.Body>
            {footerContent}
          </BottomSheet.Content>
        )}
      </BottomSheet>

      {overlay}
    </>
  );
}

function TabletSideSheet({
  isOpen,
  onOpenChange,
  title,
  closeLabel,
  compactCloseButton,
  description,
  children,
  footer,
  scrollableRef,
  avoidKeyboard = false,
  overlay,
  isOverlayModal = false,
  onBeforeDismiss,
  onDismiss,
  onDismissed,
  onBackPress,
  sideSheetSwipeToDismiss = true,
  withSideSheetScrollShadow = false,
}: ArthanaBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const [foregroundColor, overlayColor] = useThemeColor(["foreground", "overlay"]);
  const withNativeScrollShadow = withSideSheetScrollShadow && Platform.OS === "android";
  const [showTopScrollShadow, setShowTopScrollShadow] = useState(false);
  const trackAndroidKeyboard = avoidKeyboard && Platform.OS === "android";
  const [keyboardTop, setKeyboardTop] = useState<number>();
  const shouldPadForKeyboard = avoidKeyboard && Platform.OS === "ios";

  useEffect(() => {
    if (!trackAndroidKeyboard || !isOpen) return;
    const updateBounds = () => {
      const frame = Keyboard.metrics();
      setKeyboardTop(frame && frame.height > 0 && frame.screenY > 0 ? frame.screenY : undefined);
    };
    const show = Keyboard.addListener("keyboardDidShow", updateBounds);
    const hide = Keyboard.addListener("keyboardDidHide", updateBounds);
    updateBounds();
    return () => {
      show.remove();
      hide.remove();
    };
  }, [isOpen, trackAndroidKeyboard]);

  const panelWidth = Math.min(460, Math.max(380, Math.round(windowWidth * 0.44)));

  const [mounted, setMounted] = useState(isOpen);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setMounted(true);
    }
  }

  const translateX = useSharedValue(panelWidth);
  const backdropOpacity = useSharedValue(0);

  const finishClose = useCallback(() => {
    setShowTopScrollShadow(false);
    setMounted(false);
    onDismissed?.();
  }, [onDismissed]);

  const handleUserDismiss = useCallback(() => {
    if (onBeforeDismiss?.() === false) {
      translateX.set(withSpring(0, SHEET_SPRING));
      backdropOpacity.set(withTiming(1, { duration: 180 }));
      return;
    }
    onDismiss?.();
    onOpenChange(false);
  }, [onBeforeDismiss, onDismiss, onOpenChange, translateX, backdropOpacity]);

  useEffect(() => {
    if (isOpen) {
      translateX.set(panelWidth);
      backdropOpacity.set(0);

      translateX.set(withSpring(0, SHEET_SPRING));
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
      translateX.set(
        withTiming(
          panelWidth,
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
  }, [isOpen, mounted, panelWidth, translateX, backdropOpacity, finishClose]);

  const panGesture = useMemo(
    () =>
      Gesture.Pan()
        .enabled(sideSheetSwipeToDismiss)
        .activeOffsetX(10)
        .onUpdate((event) => {
          const clampedX = Math.max(0, event.translationX);
          translateX.set(clampedX);
          backdropOpacity.set(interpolate(clampedX, [0, panelWidth * 0.85], [1, 0], "clamp"));
        })
        .onEnd((event) => {
          const currentX = translateX.get();
          if (currentX > panelWidth * 0.28 || event.velocityX > 650) {
            scheduleOnRN(handleUserDismiss);
          } else {
            translateX.set(withSpring(0, SHEET_SPRING));
            backdropOpacity.set(withTiming(1, { duration: 180 }));
          }
        }),
    [backdropOpacity, handleUserDismiss, panelWidth, sideSheetSwipeToDismiss, translateX]
  );

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.get(),
  }));

  const panelStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.get() }],
  }));

  if (!mounted) {
    return null;
  }

  const scrollView = (
    <ScrollView
      ref={scrollableRef}
      style={{ flex: 1 }}
      fadingEdgeLength={
        withNativeScrollShadow ? { start: showTopScrollShadow ? 36 : 0, end: 36 } : undefined
      }
      onScroll={
        withNativeScrollShadow
          ? ({ nativeEvent }) => setShowTopScrollShadow(nativeEvent.contentOffset.y > 0)
          : undefined
      }
      scrollEventThrottle={withNativeScrollShadow ? 32 : undefined}
      showsVerticalScrollIndicator={false}
      bounces={false}
      keyboardShouldPersistTaps="handled"
      contentContainerClassName="pb-4"
    >
      {children}
    </ScrollView>
  );

  return (
    <Modal
      visible={mounted}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
        if (onBackPress?.() || isOverlayModal) {
          return;
        }
        handleUserDismiss();
      }}
    >
      <GestureHandlerRootView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1, alignItems: "flex-end" }}
          behavior="padding"
          enabled={shouldPadForKeyboard}
        >
          <Animated.View
            aria-hidden={isOverlayModal}
            pointerEvents={isOverlayModal ? "none" : "auto"}
            style={[backdropStyle, { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }]}
            className="bg-black/55"
          >
            <Pressable
              className="flex-1"
              onPress={handleUserDismiss}
              accessibilityRole="button"
              accessibilityLabel={closeLabel ?? "Close side sheet"}
            />
          </Animated.View>

          <GestureDetector gesture={panGesture}>
            <Animated.View
              aria-hidden={isOverlayModal}
              pointerEvents={isOverlayModal ? "none" : "auto"}
              style={[
                panelStyle,
                {
                  flex: 1,
                  width: panelWidth,
                  // The panel starts at the top of the modal. Cap its height even when
                  // Android draws the dialog behind the IME, without subtracting an inset twice.
                  maxHeight: trackAndroidKeyboard ? keyboardTop : undefined,
                  paddingTop: Math.max(insets.top, 24),
                  paddingBottom:
                    trackAndroidKeyboard && keyboardTop ? 24 : Math.max(insets.bottom, 24),
                  paddingRight: Math.max(insets.right, 28),
                  paddingLeft: 28,
                },
              ]}
              className="rounded-l-[28px] bg-overlay"
            >
              <View className="mb-5 flex-row items-start justify-between gap-4">
                <View className="flex-1 gap-1">
                  {title && (
                    <Text className="text-[22px] font-extrabold leading-7 tracking-tight text-foreground">
                      {title}
                    </Text>
                  )}
                  {description && (
                    <Text className="text-[13px] leading-5 text-muted">{description}</Text>
                  )}
                </View>

                {closeLabel === null ? null : compactCloseButton ? (
                  <SheetCloseButton
                    label={closeLabel ?? "Close"}
                    onClose={handleUserDismiss}
                    compact
                  />
                ) : (
                  <ArthanaButton
                    isIconOnly
                    variant="secondary"
                    size="sm"
                    className="h-9 w-9 bg-surface-secondary"
                    accessibilityLabel={closeLabel ?? "Close"}
                    onPress={handleUserDismiss}
                  >
                    <ArthanaIcon name="close" size={18} color={foregroundColor} />
                  </ArthanaButton>
                )}
              </View>

              {withSideSheetScrollShadow && Platform.OS !== "android" ? (
                <ScrollShadow style={{ flex: 1 }} color={overlayColor} size={36}>
                  {scrollView}
                </ScrollShadow>
              ) : (
                scrollView
              )}

              {footer && (
                <Animated.View
                  layout={trackAndroidKeyboard ? KEYBOARD_FOOTER_TRANSITION : undefined}
                  className="bg-overlay pt-4"
                >
                  {footer}
                </Animated.View>
              )}
            </Animated.View>
          </GestureDetector>

          {overlay}
        </KeyboardAvoidingView>
      </GestureHandlerRootView>
    </Modal>
  );
}

function ModalArthanaBottomSheet({
  isOpen,
  onOpenChange,
  title,
  closeLabel,
  compactCloseButton,
  description,
  children,
  footer,
  scrollableRef,
  avoidKeyboard = false,
  overlay,
  isOverlayModal = false,
  onBeforeDismiss,
  onDismiss,
  onDismissed,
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
    onDismissed?.();
  }, [onDismissed]);

  const handleUserDismiss = useCallback(() => {
    if (onBeforeDismiss?.() === false) {
      translateY.set(withSpring(0, SHEET_SPRING));
      backdropOpacity.set(withTiming(1, { duration: 180 }));
      return;
    }
    onDismiss?.();
    onOpenChange(false);
  }, [onBeforeDismiss, onDismiss, onOpenChange, translateY, backdropOpacity]);

  // A gesture may finish with a UI callback from before the form changed.
  const dismissOnRelease = useRef(handleUserDismiss);
  useLayoutEffect(() => {
    dismissOnRelease.current = handleUserDismiss;
  }, [handleUserDismiss]);
  const requestGestureDismiss = useCallback(() => dismissOnRelease.current(), []);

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

  const drag = useMemo(
    () => ({
      move: (translation: number) => {
        "worklet";
        const y = Math.max(0, translation);
        translateY.set(y);
        backdropOpacity.set(interpolate(y, [0, windowHeight * 0.45], [1, 0], "clamp"));
      },
      release: (dismiss: boolean) => {
        "worklet";
        if (dismiss) {
          scheduleOnRN(requestGestureDismiss);
        } else {
          translateY.set(withSpring(0, SHEET_SPRING));
          backdropOpacity.set(withTiming(1, { duration: 180 }));
        }
      },
    }),
    [backdropOpacity, requestGestureDismiss, translateY, windowHeight]
  );
  const panGesture = useSheetPanGesture(drag);

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.get(),
  }));

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.get() }],
  }));

  if (!mounted) {
    return null;
  }

  const header = (
    <View className="gap-4">
      <View className="-my-2 items-center py-2">
        <View className="h-1 w-11 rounded-full bg-muted/50" />
      </View>

      {(title || description) && (
        <View className="gap-1">
          {title && (
            <SheetTitleRow
              closeLabel={closeLabel}
              onClose={handleUserDismiss}
              compactCloseButton={compactCloseButton}
            >
              <Text className="text-[20px] font-extrabold leading-7 tracking-tight text-foreground tablet:text-[22px]">
                {title}
              </Text>
            </SheetTitleRow>
          )}
          {description && <Text className="text-[13px] leading-5 text-muted">{description}</Text>}
        </View>
      )}
    </View>
  );
  const sheet = (
    <Animated.View
      aria-hidden={isOverlayModal}
      pointerEvents={isOverlayModal ? "none" : "auto"}
      style={[sheetStyle, { paddingBottom: Math.max(insets.bottom, 20) }]}
      className="max-h-full w-full gap-5 rounded-t-[28px] bg-overlay px-6 pt-3 tablet:max-w-160 tablet:self-center tablet:px-8"
    >
      {scrollableRef ? <GestureDetector gesture={panGesture}>{header}</GestureDetector> : header}

      <SheetDragContext.Provider value={scrollableRef ? drag : null}>
        {children}
      </SheetDragContext.Provider>

      {footer && <View className="gap-2 pt-1">{footer}</View>}
    </Animated.View>
  );

  return (
    <Modal
      visible={mounted}
      transparent
      statusBarTranslucent
      animationType="none"
      onRequestClose={() => {
        if (onBackPress?.() || isOverlayModal) {
          return;
        }
        handleUserDismiss();
      }}
    >
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding" enabled={avoidKeyboard}>
        <GestureHandlerRootView
          style={{ flex: 1, justifyContent: "flex-end", paddingTop: insets.top }}
        >
          <Animated.View
            aria-hidden={isOverlayModal}
            pointerEvents={isOverlayModal ? "none" : "auto"}
            style={[backdropStyle, { position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }]}
            className="bg-black/60"
          >
            <Pressable
              className="flex-1"
              onPress={handleUserDismiss}
              accessibilityRole="button"
              accessibilityLabel={closeLabel ?? "Close bottom sheet"}
            />
          </Animated.View>

          {scrollableRef ? sheet : <GestureDetector gesture={panGesture}>{sheet}</GestureDetector>}

          {overlay}
        </GestureHandlerRootView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ArthanaBottomSheet({
  tabletPresentation = "side-sheet",
  ...props
}: ArthanaBottomSheetProps) {
  const { isTabletLayout } = useResponsive();

  if (isTabletLayout && tabletPresentation === "side-sheet") {
    return <TabletSideSheet {...props} />;
  }

  // The modal can intercept every close gesture, including taps on the backdrop.
  if (
    props.onBeforeDismiss ||
    !HAS_NATIVE_BOTTOM_SHEET ||
    (Platform.OS === "android" && props.scrollableRef)
  ) {
    return <ModalArthanaBottomSheet {...props} />;
  }

  return <NativeArthanaBottomSheet {...props} />;
}

export { BottomSheet, type BottomSheetRef };
