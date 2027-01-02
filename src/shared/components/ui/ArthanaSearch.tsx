import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from "react";
import {
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type LayoutRectangle,
} from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  cancelAnimation,
  Easing,
  Extrapolation,
  interpolate,
  interpolateColor,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";
import { useThemeColor } from "heroui-native/hooks";
import { SearchField } from "heroui-native/search-field";
import { useTranslation } from "react-i18next";
import { useResolveClassNames } from "uniwind";
import { ArthanaIconButton } from "./ArthanaIconButton";
import { ArthanaScrollShadow } from "./ArthanaScrollShadow";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import {
  SINGLE_LINE_FIELD_ANDROID_STYLE,
  SINGLE_LINE_FIELD_TEXT_CLASS_NAME,
} from "./field-text-style";

interface ArthanaSearchProps {
  placeholder: string;
  triggerLabel?: string;
  animateTrigger?: boolean;
  children: (query: string, close: (afterClose?: () => void) => void) => ReactNode;
}

type SearchTriggerFrame = LayoutRectangle & { label: string; windowWidth: number };

interface SearchFlight {
  start: LayoutRectangle;
  end: LayoutRectangle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const morph = Easing.inOut(Easing.cubic);

export function ArthanaSearch({
  placeholder,
  triggerLabel,
  animateTrigger = false,
  children,
}: ArthanaSearchProps) {
  const { t } = useTranslation();
  const { width: windowWidth } = useWindowDimensions();
  const [foreground, background, triggerColor, fieldColor] = useThemeColor([
    "foreground",
    "background",
    "surface-secondary",
    "field",
  ]);
  const { borderRadius } = useResolveClassNames("rounded-field");
  const fieldRadius = typeof borderRadius === "number" ? borderRadius : 14;
  const reducedMotion = useReducedMotion();
  const trigger = useRef<ComponentRef<typeof Pressable>>(null);
  const modalFrame = useRef<ComponentRef<typeof SafeAreaView>>(null);
  const searchField = useRef<ComponentRef<typeof View>>(null);
  const input = useRef<ComponentRef<typeof SearchField.Input>>(null);
  const [phase, setPhase] = useState<"closed" | "opening" | "open" | "closing">("closed");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState<SearchTriggerFrame | null>(null);
  const buttonLabel = triggerLabel ?? (phase !== "closed" ? source?.label : undefined);
  const inputReady = phase === "open";
  const [afterDismiss, setAfterDismiss] = useState<() => void>();
  const flight = useSharedValue<SearchFlight | null>(null);
  const progress = useSharedValue(1);

  useEffect(() => {
    if (!inputReady) return;
    // Focus the mounted field once it is editable and the modal is ready.
    const frame = requestAnimationFrame(() => input.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [inputReady]);

  const triggerStyle = useAnimatedStyle(() => ({
    opacity:
      source && phase !== "closed"
        ? interpolate(progress.get(), [0, 0.16], [1, 0], Extrapolation.CLAMP)
        : 1,
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.04, 0.94], [0, 1], Extrapolation.CLAMP),
  }));
  const contentStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.36, 0.94], [0, 1], Extrapolation.CLAMP),
  }));
  const fieldStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.64, 0.97], [0, 1], Extrapolation.CLAMP),
  }));
  const heroStyle = useAnimatedStyle(() => {
    const geometry = flight.get();
    if (!geometry) return { opacity: 0 };
    const { start, end } = geometry;
    const p = progress.get();
    const travel = morph(p);
    const scaleX = 1 + (end.width / start.width - 1) * travel;
    const scaleY = 1 + (end.height / start.height - 1) * travel;
    return {
      left: start.x,
      top: start.y,
      width: start.width,
      height: start.height,
      // Size and move the painted surface without recalculating text layout on each frame.
      transform: [
        { translateX: (end.x - start.x + (end.width - start.width) / 2) * travel },
        { translateY: (end.y - start.y + (end.height - start.height) / 2) * travel },
        { scaleX },
        { scaleY },
      ],
      borderRadius: interpolate(travel, [0, 1], [start.height / 2, fieldRadius / scaleX]),
      backgroundColor: interpolateColor(travel, [0, 1], [triggerColor, fieldColor]),
      opacity: interpolate(p, [0.64, 0.97], [1, 0], Extrapolation.CLAMP),
    };
  });
  const heroContentStyle = useAnimatedStyle(() => {
    const geometry = flight.get();
    if (!geometry) return { opacity: 0 };
    const { start, end } = geometry;
    const p = progress.get();
    const travel = morph(p);
    return {
      left: start.x,
      top: start.y,
      width: start.width,
      height: start.height,
      transform: [
        { translateX: (end.x - start.x - 2) * travel },
        { translateY: (end.y - start.y + (end.height - start.height) / 2) * travel },
      ],
      opacity: interpolate(p, [0.64, 0.97], [1, 0], Extrapolation.CLAMP),
    };
  });
  const heroLabelStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.get(), [0.25, 0.7], [1, 0], Extrapolation.CLAMP),
  }));

  const open = () => {
    const showModal = (frame: SearchTriggerFrame | null) => {
      flight.set(null);
      progress.set(frame ? 0 : 1);
      setSource(frame);
      setQuery("");
      setPhase("opening");
    };

    if (animateTrigger && triggerLabel && !reducedMotion && trigger.current) {
      trigger.current.measureInWindow((x, y, width, height) => {
        showModal(
          width > 0 && height > 0 ? { x, y, width, height, label: triggerLabel, windowWidth } : null
        );
      });
    } else {
      showModal(null);
    }
  };

  const finishOpening = () => {
    setPhase((current) => (current === "opening" ? "open" : current));
  };

  const onShow = () => {
    const frame = modalFrame.current;
    const field = searchField.current;
    if (!source || !frame || !field) {
      progress.set(1);
      finishOpening();
      return;
    }
    // Use the modal's origin for both rectangles, including when the window has safe-area offsets.
    frame.measureInWindow((originX: number, originY: number) => {
      field.measureInWindow((x, y, width, height) => {
        if (!(width > 0 && height > 0)) {
          progress.set(1);
          finishOpening();
          return;
        }
        flight.set({
          start: {
            x: source.x - originX,
            y: source.y - originY,
            width: source.width,
            height: source.height,
          },
          end: { x: x - originX, y: y - originY, width, height },
        });
        progress.set(
          withTiming(
            1,
            { duration: 340, easing: Easing.linear, reduceMotion: ReduceMotion.System },
            (finished) => {
              if (finished) scheduleOnRN(finishOpening);
            }
          )
        );
      });
    });
  };

  const finishClosing = () => {
    setPhase("closed");
  };

  const close = (afterClose?: () => void) => {
    if (phase === "closed" || phase === "closing") return;
    Keyboard.dismiss();

    // The saved button position only applies to the viewport where the search was opened.
    if (
      !afterClose &&
      phase === "open" &&
      source?.windowWidth === windowWidth &&
      !reducedMotion &&
      flight.get()
    ) {
      setPhase("closing");
      progress.set(
        withTiming(
          0,
          { duration: 280, easing: Easing.linear, reduceMotion: ReduceMotion.System },
          (finished) => {
            if (finished) scheduleOnRN(finishClosing);
          }
        )
      );
      return;
    }

    cancelAnimation(progress);
    finishClosing();
    // Wait for the iOS modal dismissal before navigating to the selected result.
    if (Platform.OS === "ios") setAfterDismiss(() => afterClose);
    else afterClose?.();
  };

  return (
    <>
      {buttonLabel ? (
        <AnimatedPressable
          ref={trigger}
          collapsable={false}
          accessibilityRole="button"
          accessibilityLabel={placeholder}
          hitSlop={4}
          className={`min-h-10 flex-row items-center justify-center gap-2 rounded-full bg-surface-secondary px-3.5 py-2 active:opacity-70 ${animateTrigger ? "max-w-56" : "max-w-[50%]"}`}
          style={triggerStyle}
          onPress={open}
        >
          <ArthanaIcon name="search" size={20} color={foreground} />
          <Text
            className="shrink text-sm font-semibold text-foreground"
            numberOfLines={animateTrigger ? 1 : undefined}
          >
            {buttonLabel}
          </Text>
        </AnimatedPressable>
      ) : (
        <ArthanaIconButton
          icon="search"
          variant="surface"
          size="md"
          accessibilityLabel={placeholder}
          hitSlop={4}
          onPress={open}
        />
      )}

      <Modal
        visible={phase !== "closed"}
        transparent={source !== null}
        presentationStyle={source ? "overFullScreen" : "fullScreen"}
        animationType="none"
        backdropColor={background}
        supportedOrientations={["portrait", "portrait-upside-down", "landscape"]}
        statusBarTranslucent
        navigationBarTranslucent
        onShow={onShow}
        onRequestClose={() => close()}
        onDismiss={() => {
          setAfterDismiss(undefined);
          afterDismiss?.();
        }}
      >
        <GestureHandlerRootView style={{ flex: 1 }}>
          {source && (
            <Animated.View
              style={[StyleSheet.absoluteFill, { backgroundColor: background }, backdropStyle]}
              pointerEvents="none"
            />
          )}
          <SafeAreaView
            ref={modalFrame}
            collapsable={false}
            style={{ flex: 1, backgroundColor: source ? undefined : background }}
          >
            <View
              className="flex-1"
              pointerEvents={source && !inputReady ? "none" : "auto"}
              aria-hidden={!!source && !inputReady}
            >
              <View className="mx-auto w-full max-w-2xl flex-row items-center gap-2 px-4 py-2">
                <Animated.View style={contentStyle}>
                  <ArthanaIconButton
                    icon="back"
                    variant="ghost"
                    size="lg"
                    accessibilityLabel={t("search.close")}
                    className="active:bg-surface-secondary"
                    onPress={() => close()}
                  />
                </Animated.View>
                <Animated.View className="flex-1" style={fieldStyle}>
                  <SearchField
                    ref={searchField}
                    collapsable={false}
                    value={query}
                    onChange={setQuery}
                  >
                    <SearchField.Group>
                      <SearchField.SearchIcon />
                      <SearchField.Input
                        ref={input}
                        className={`py-0 ${SINGLE_LINE_FIELD_TEXT_CLASS_NAME}`}
                        style={SINGLE_LINE_FIELD_ANDROID_STYLE}
                        editable={inputReady}
                        placeholder={placeholder}
                        accessibilityLabel={placeholder}
                        autoCapitalize="none"
                        autoCorrect={false}
                      />
                      <SearchField.ClearButton accessibilityLabel={t("search.clear")} />
                    </SearchField.Group>
                  </SearchField>
                </Animated.View>
              </View>
              <Animated.View className="flex-1" style={contentStyle}>
                <ArthanaScrollShadow className="flex-1" color={background}>
                  <ScrollView
                    className="flex-1"
                    keyboardShouldPersistTaps="handled"
                    automaticallyAdjustKeyboardInsets
                  >
                    <View className="mx-auto w-full max-w-2xl gap-3 px-5 pb-6 pt-2">
                      {children(query, close)}
                    </View>
                  </ScrollView>
                </ArthanaScrollShadow>
              </Animated.View>
            </View>
          </SafeAreaView>
          {source && (
            <>
              <Animated.View
                className="absolute"
                style={heroStyle}
                pointerEvents="none"
                aria-hidden
              />
              <Animated.View
                className="absolute flex-row items-center gap-2 overflow-hidden px-3.5"
                style={heroContentStyle}
                pointerEvents="none"
                aria-hidden
              >
                <ArthanaIcon name="search" size={20} color={foreground} />
                <Animated.Text
                  className="shrink text-sm font-semibold text-foreground"
                  style={heroLabelStyle}
                  numberOfLines={1}
                >
                  {source.label}
                </Animated.Text>
              </Animated.View>
            </>
          )}
        </GestureHandlerRootView>
      </Modal>
    </>
  );
}
