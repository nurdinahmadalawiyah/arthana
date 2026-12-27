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
  StyleSheet,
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
import { ArthanaScrollShadow } from "./ArthanaScrollShadow";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { log } from "@/core/logger/logger";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  ArthanaSheetScrollView,
  SheetDragContext,
  useSheetPanGesture,
} from "./ArthanaSheetScrollView";

export interface ArthanaBottomSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  /** Omit for picker headers without a mobile close button; null hides it on all presentations. */
  closeLabel?: string | null;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** Adjust modal layouts and keep the native footer above the keyboard on scrollable forms. */
  avoidKeyboard?: boolean;
  /** Wrap plain content in a scroll view, keeping the header and footer outside it. */
  scrollable?: boolean;
  /** Provide this instead of scrollable when the caller owns its scroll view. */
  scrollableRef?: React.RefObject<React.ComponentRef<typeof ScrollView> | null>;
  /** Opt simple Android pickers into native nested scrolling; keyboard-aware forms stay modal. */
  androidScrollMode?: "native" | "modal";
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

const SHEET_SPACING = {
  section: 20,
  top: 24,
  nativeAndroidTop: 32,
  bottom: 16,
  sideInset: 24,
  sideHorizontal: 28,
};
const SHEET_HORIZONTAL_INSETS = "px-6 tablet:px-8";
const SHEET_TITLE =
  "text-[20px] font-extrabold leading-7 tracking-tight text-foreground tablet:text-[22px]";
const SHEET_DESCRIPTION = "text-[13px] leading-5 text-muted";

const sheetStyles = StyleSheet.create({
  sections: { gap: SHEET_SPACING.section },
  nativeTop: {
    paddingTop: Platform.OS === "android" ? SHEET_SPACING.nativeAndroidTop : SHEET_SPACING.top,
  },
  nativeBottom: { paddingBottom: SHEET_SPACING.bottom },
  stickyHeader: { paddingBottom: SHEET_SPACING.section },
  stickyFooter: { paddingTop: SHEET_SPACING.section, paddingBottom: SHEET_SPACING.bottom },
  sideHeader: { marginBottom: SHEET_SPACING.section },
  sideFooter: { paddingTop: SHEET_SPACING.section },
});

function useAndroidKeyboardTop(enabled: boolean) {
  const [keyboardTop, setKeyboardTop] = useState<number>();

  useEffect(() => {
    if (!enabled) return;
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
  }, [enabled]);

  return keyboardTop;
}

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

function SheetCloseButton({ label, onClose }: { label: string; onClose: () => void }) {
  const foreground = useThemeColor("foreground");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onClose}
      className="h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-secondary active:opacity-70"
    >
      <ArthanaIcon name="close" size={18} color={foreground} />
    </Pressable>
  );
}

function SheetTitleRow({
  children,
  closeLabel,
  onClose,
}: {
  children: React.ReactNode;
  closeLabel?: string | null;
  onClose: () => void;
}) {
  if (!closeLabel) return children;
  return (
    <View className="flex-row items-center justify-between gap-3">
      <View className="flex-1">{children}</View>
      <SheetCloseButton label={closeLabel} onClose={onClose} />
    </View>
  );
}

function NativeArthanaBottomSheet({
  isOpen,
  onOpenChange,
  title,
  closeLabel,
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
    <BottomSheet.Header
      isSticky={!!scrollableRef}
      aria-hidden={isOverlayModal}
      className={scrollableRef ? `gap-1 ${SHEET_HORIZONTAL_INSETS}` : "gap-1"}
      style={scrollableRef ? [sheetStyles.nativeTop, sheetStyles.stickyHeader] : undefined}
    >
      {title && (
        <SheetTitleRow
          closeLabel={closeLabel}
          onClose={() => sheetRef.current?.dismiss(!reduceMotion)}
        >
          <BottomSheet.Title className={SHEET_TITLE}>{title}</BottomSheet.Title>
        </SheetTitleRow>
      )}
      {description && (
        <BottomSheet.Description className={SHEET_DESCRIPTION}>
          {description}
        </BottomSheet.Description>
      )}
    </BottomSheet.Header>
  );
  const footerContent = footer && (
    <BottomSheet.Footer
      isSticky={!!scrollableRef}
      aria-hidden={isOverlayModal}
      className={scrollableRef ? `gap-2 ${SHEET_HORIZONTAL_INSETS}` : "gap-2"}
      style={scrollableRef ? sheetStyles.stickyFooter : undefined}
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
        scrollableOptions={
          Platform.OS === "android" && scrollableRef ? { scrollingExpandsSheet: false } : undefined
        }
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
            <BottomSheet.Body
              className={`shrink ${SHEET_HORIZONTAL_INSETS}`}
              style={[!header && sheetStyles.nativeTop, !footer && sheetStyles.nativeBottom]}
            >
              {children}
            </BottomSheet.Body>
          </GestureHandlerRootView>
        ) : (
          <BottomSheet.Content
            aria-hidden={isOverlayModal}
            pointerEvents={isOverlayModal ? "none" : "auto"}
            className={SHEET_HORIZONTAL_INSETS}
            style={[sheetStyles.nativeTop, sheetStyles.nativeBottom]}
          >
            {/* HeroUI inserts a gesture root inside Content; the gap belongs on its children. */}
            <View style={sheetStyles.sections}>
              {header}
              <BottomSheet.Body>{children}</BottomSheet.Body>
              {footerContent}
            </View>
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
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const overlayColor = useThemeColor("overlay");
  const withNativeScrollShadow = withSideSheetScrollShadow && Platform.OS === "android";
  const [showTopScrollShadow, setShowTopScrollShadow] = useState(false);
  const trackAndroidKeyboard = avoidKeyboard && Platform.OS === "android";
  const keyboardTop = useAndroidKeyboardTop(trackAndroidKeyboard && isOpen);
  const shouldPadForKeyboard = avoidKeyboard && Platform.OS === "ios";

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
      contentContainerStyle={sheetStyles.sections}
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
              accessibilityLabel={closeLabel ?? t("bottom_sheet.close")}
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
                  paddingTop: Math.max(insets.top, SHEET_SPACING.sideInset),
                  paddingBottom:
                    trackAndroidKeyboard && keyboardTop
                      ? SHEET_SPACING.sideInset
                      : Math.max(insets.bottom, SHEET_SPACING.sideInset),
                  paddingRight: Math.max(insets.right, SHEET_SPACING.sideHorizontal),
                  paddingLeft: SHEET_SPACING.sideHorizontal,
                },
              ]}
              className="rounded-l-[28px] bg-overlay"
            >
              <View
                className="flex-row items-start justify-between gap-4"
                style={sheetStyles.sideHeader}
              >
                <View className="flex-1 gap-1">
                  {title && <Text className={SHEET_TITLE}>{title}</Text>}
                  {description && <Text className={SHEET_DESCRIPTION}>{description}</Text>}
                </View>

                {closeLabel !== null && (
                  <SheetCloseButton
                    label={closeLabel ?? t("bottom_sheet.close")}
                    onClose={handleUserDismiss}
                  />
                )}
              </View>

              {withSideSheetScrollShadow && Platform.OS !== "android" ? (
                <ArthanaScrollShadow style={{ flex: 1 }} color={overlayColor} size={36}>
                  {scrollView}
                </ArthanaScrollShadow>
              ) : (
                scrollView
              )}

              {footer && (
                <Animated.View
                  layout={trackAndroidKeyboard ? KEYBOARD_FOOTER_TRANSITION : undefined}
                  className="bg-overlay"
                  style={sheetStyles.sideFooter}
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
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  const [mounted, setMounted] = useState(isOpen);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const trackAndroidKeyboard = avoidKeyboard && Platform.OS === "android";
  const keyboardTop = useAndroidKeyboardTop(trackAndroidKeyboard && mounted);
  const shouldPadForKeyboard = avoidKeyboard && Platform.OS === "ios";

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setMounted(true);
    }
  }

  const translateY = useSharedValue(windowHeight);
  const backdropOpacity = useSharedValue(0);

  const onDismissedRef = useRef(onDismissed);
  useLayoutEffect(() => {
    onDismissedRef.current = onDismissed;
  }, [onDismissed]);

  const finishClose = useCallback(() => {
    setMounted(false);
    onDismissedRef.current?.();
  }, []);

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

  // Keyboard-driven viewport changes must not replay the open/close animation.
  const getTransitionDistance = useEffectEvent(() => windowHeight);
  useEffect(() => {
    if (isOpen) {
      translateY.set(getTransitionDistance());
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
          getTransitionDistance(),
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
  }, [isOpen, mounted, translateY, backdropOpacity, finishClose]);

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
    <View>
      <View className="items-center pt-2" style={{ height: SHEET_SPACING.top }}>
        <View className="h-1 w-11 rounded-full bg-muted/50" />
      </View>

      {(title || description) && (
        <View className="gap-1">
          {title && (
            <SheetTitleRow closeLabel={closeLabel} onClose={handleUserDismiss}>
              <Text className={SHEET_TITLE}>{title}</Text>
            </SheetTitleRow>
          )}
          {description && <Text className={SHEET_DESCRIPTION}>{description}</Text>}
        </View>
      )}
    </View>
  );
  const sheet = (
    <Animated.View
      aria-hidden={isOverlayModal}
      pointerEvents={isOverlayModal ? "none" : "auto"}
      style={[
        sheetStyle,
        sheetStyles.sections,
        {
          paddingBottom:
            trackAndroidKeyboard && keyboardTop !== undefined
              ? SHEET_SPACING.bottom
              : Math.max(insets.bottom, SHEET_SPACING.bottom),
        },
      ]}
      className={`max-h-full w-full rounded-t-[28px] bg-overlay tablet:max-w-160 tablet:self-center ${SHEET_HORIZONTAL_INSETS}`}
    >
      {scrollableRef ? <GestureDetector gesture={panGesture}>{header}</GestureDetector> : header}

      <SheetDragContext.Provider value={scrollableRef ? drag : null}>
        {children}
      </SheetDragContext.Provider>

      {footer && <View className="gap-2">{footer}</View>}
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
      <KeyboardAvoidingView
        style={{
          flex: 1,
          // Android's Modal already uses adjustResize. Cap the viewport when it
          // extends behind the IME rather than subtracting keyboard height again.
          maxHeight: trackAndroidKeyboard ? keyboardTop : undefined,
        }}
        behavior="padding"
        enabled={shouldPadForKeyboard}
      >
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
              accessibilityLabel={closeLabel ?? t("bottom_sheet.close")}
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
  scrollable = false,
  androidScrollMode = "modal",
  ...props
}: ArthanaBottomSheetProps) {
  const { isTabletLayout } = useResponsive();
  const internalScrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);

  if (isTabletLayout && tabletPresentation === "side-sheet") {
    return <TabletSideSheet {...props} />;
  }

  // The side sheet owns its scroll view; only wrap plain content on bottom sheets.
  const shouldWrapContent = scrollable && !props.scrollableRef;
  // Keep existing form/keyboard handling; simple pickers can opt into TrueSheet's nested scroll.
  const useModal =
    props.onBeforeDismiss ||
    !HAS_NATIVE_BOTTOM_SHEET ||
    (Platform.OS === "android" &&
      (scrollable || props.scrollableRef) &&
      (androidScrollMode !== "native" || props.avoidKeyboard));
  const Sheet = useModal ? ModalArthanaBottomSheet : NativeArthanaBottomSheet;

  if (shouldWrapContent) {
    // Never attach the custom sheet pan to the native Android scrollable.
    const nativeAndroidScroll = Platform.OS === "android" && !useModal;
    const SheetScrollView = nativeAndroidScroll ? ScrollView : ArthanaSheetScrollView;
    return (
      <Sheet {...props} scrollableRef={internalScrollRef}>
        <SheetScrollView
          ref={internalScrollRef}
          className="shrink"
          contentContainerStyle={sheetStyles.sections}
          nestedScrollEnabled={nativeAndroidScroll ? true : undefined}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {props.children}
        </SheetScrollView>
      </Sheet>
    );
  }

  return <Sheet {...props} />;
}

export type { BottomSheetRef };
