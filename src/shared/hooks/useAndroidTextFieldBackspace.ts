import { useCallback, useLayoutEffect, useRef, type Ref } from "react";
import {
  Platform,
  type TextInputChangeEvent,
  type TextInputKeyPressEvent,
  type TextInputSelectionChangeEvent,
} from "react-native";
import type { InputProps, InputRef } from "heroui-native/input";

// Give the native IME time to deliver its change event before falling back to JS.
const BACKSPACE_FALLBACK_DELAY = 100;
const IME_EVENT_ORDER_WINDOW = 64;

type Selection = { start: number; end: number };
type PendingCursor = { value: string; position: number };

function assignInputRef(ref: Ref<InputRef> | undefined, instance: InputRef | null) {
  if (typeof ref === "function") return ref(instance);
  if (ref) ref.current = instance;
}

function getPreviousCharacterStart(value: string, position: number): number {
  const beforeCursor = value.slice(0, position);
  // Preserve Unicode characters, including combined emoji, where supported.
  if (typeof Intl.Segmenter === "function") {
    const segments = Array.from(
      new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(beforeCursor)
    );
    return segments.at(-1)?.index ?? position;
  }
  return position - (Array.from(beforeCursor).at(-1)?.length ?? 0);
}

export function useAndroidTextFieldBackspace(
  props: InputProps,
  forwardedRef?: Ref<InputRef>,
  isDisabled?: boolean
) {
  const { value, onChangeText, onChange, onSelectionChange, onKeyPress, onBlur } = props;
  const isAndroid = Platform.OS === "android";
  const enabled =
    isAndroid &&
    typeof value === "string" &&
    !!onChangeText &&
    !isDisabled &&
    !props.isDisabled &&
    props.editable !== false &&
    !props.readOnly &&
    props.showSoftInputOnFocus !== false &&
    props.selection === undefined &&
    onKeyPress === undefined;

  const inputRef = useRef<InputRef>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const selection = useRef<Selection | undefined>(undefined);
  const lastNativeText = useRef(value);
  const lastNativeDeletionAt = useRef(-Infinity);
  const pendingCursor = useRef<PendingCursor | undefined>(undefined);
  const changeTextRef = useRef(onChangeText);

  const cancelFallback = useCallback(() => {
    if (timer.current !== undefined) {
      clearTimeout(timer.current);
      timer.current = undefined;
    }
  }, []);

  useLayoutEffect(() => {
    changeTextRef.current = onChangeText;
  }, [onChangeText]);

  useLayoutEffect(() => {
    const cursor = pendingCursor.current;
    pendingCursor.current = undefined;
    if (enabled && cursor && cursor.value === value) {
      lastNativeText.current = value;
      selection.current = { start: cursor.position, end: cursor.position };
      inputRef.current?.setSelection(cursor.position, cursor.position);
    } else if (!enabled || lastNativeText.current !== value) {
      lastNativeText.current = value;
      lastNativeDeletionAt.current = -Infinity;
      selection.current = undefined;
    }
    return cancelFallback;
  }, [enabled, value, cancelFallback]);

  const attachRef = useCallback(
    (instance: InputRef | null) => {
      inputRef.current = instance;
      if (!instance) cancelFallback();
      const cleanup = assignInputRef(forwardedRef, instance);
      if (typeof cleanup === "function") {
        return () => {
          cancelFallback();
          inputRef.current = null;
          cleanup();
        };
      }
    },
    [forwardedRef, cancelFallback]
  );

  function handleChange(event: TextInputChangeEvent) {
    cancelFallback();
    pendingCursor.current = undefined;
    const { text, selection: nextSelection } = event.nativeEvent;
    const previousSelection = selection.current;
    // A composition edit may be reported before its Backspace key event.
    const mayBeDeletion =
      text.length <= (lastNativeText.current?.length ?? 0) ||
      (nextSelection &&
        previousSelection &&
        (nextSelection.start < previousSelection.start ||
          (previousSelection.start !== previousSelection.end &&
            nextSelection.start === previousSelection.start)));
    lastNativeDeletionAt.current = mayBeDeletion ? Date.now() : -Infinity;
    lastNativeText.current = text;
    if (nextSelection && nextSelection.start >= 0 && nextSelection.end >= 0) {
      selection.current = nextSelection;
    }
    onChange?.(event);
  }

  function handleSelectionChange(event: TextInputSelectionChangeEvent) {
    const next = event.nativeEvent.selection;
    if (selection.current?.start !== next.start || selection.current?.end !== next.end) {
      cancelFallback();
    }
    selection.current = next.start >= 0 && next.end >= 0 ? next : undefined;
    onSelectionChange?.(event);
  }

  function handleKeyPress(event: TextInputKeyPressEvent) {
    if (event.nativeEvent.key !== "Backspace") {
      cancelFallback();
      return;
    }

    // Some Android IMEs emit onChange before onKeyPress during composition.
    if (
      !value ||
      lastNativeText.current !== value ||
      Date.now() - lastNativeDeletionAt.current < IME_EVENT_ORDER_WINDOW
    ) {
      return;
    }
    if (timer.current !== undefined) return;

    const anchor = selection.current?.start ?? value.length;
    const focus = selection.current?.end ?? anchor;
    const start = Math.max(0, Math.min(anchor, focus, value.length));
    const end = Math.max(start, Math.min(Math.max(anchor, focus), value.length));
    if (start === 0 && end === 0) return;

    timer.current = setTimeout(() => {
      timer.current = undefined;
      if (!inputRef.current?.isFocused()) return;
      const position = start === end ? getPreviousCharacterStart(value, start) : start;
      const next = value.slice(0, position) + value.slice(end);
      if (next === value) return;
      pendingCursor.current = { value: next, position };
      changeTextRef.current?.(next);
    }, BACKSPACE_FALLBACK_DELAY);
  }

  if (!isAndroid) return { ref: forwardedRef };
  if (!enabled) return { ref: attachRef };

  return {
    ref: attachRef,
    onChange: handleChange,
    onSelectionChange: handleSelectionChange,
    onKeyPress: handleKeyPress,
    onBlur: (event: Parameters<NonNullable<InputProps["onBlur"]>>[0]) => {
      cancelFallback();
      pendingCursor.current = undefined;
      selection.current = undefined;
      onBlur?.(event);
    },
  };
}
