import { useCallback, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { Easing, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export const SHEET_SPRING = {
  damping: 34,
  stiffness: 320,
  mass: 0.9,
  overshootClamping: true,
};

interface ModalSheetTransitionProps {
  isOpen: boolean;
  distance: number;
  /** Side-sheet resizing follows panel width; IME height changes must not replay entry. */
  restartOnDistanceChange?: boolean;
  onBeforeDismiss?: () => boolean;
  onDismiss?: () => void;
  onOpenChange: (open: boolean) => void;
  onDismissed?: () => void;
  onClosed?: () => void;
}

export function useModalSheetTransition({
  isOpen,
  distance,
  restartOnDistanceChange = false,
  onBeforeDismiss,
  onDismiss,
  onOpenChange,
  onDismissed,
  onClosed,
}: ModalSheetTransitionProps) {
  const [mounted, setMounted] = useState(isOpen);
  const [previousOpen, setPreviousOpen] = useState(isOpen);
  if (isOpen !== previousOpen) {
    setPreviousOpen(isOpen);
    if (isOpen) setMounted(true);
  }

  const translation = useSharedValue(distance);
  const backdropOpacity = useSharedValue(0);
  const callbacks = useRef({
    isOpen,
    onBeforeDismiss,
    onDismiss,
    onOpenChange,
    onDismissed,
    onClosed,
  });
  useLayoutEffect(() => {
    callbacks.current = { isOpen, onBeforeDismiss, onDismiss, onOpenChange, onDismissed, onClosed };
  }, [isOpen, onBeforeDismiss, onDismiss, onOpenChange, onDismissed, onClosed]);

  const finishClose = useCallback(() => {
    // An old exit callback must not unmount a newly reopened sheet.
    if (callbacks.current.isOpen) return;
    callbacks.current.onClosed?.();
    setMounted(false);
    callbacks.current.onDismissed?.();
  }, []);

  const handleUserDismiss = useCallback(() => {
    const current = callbacks.current;
    if (current.onBeforeDismiss?.() === false) {
      translation.set(withSpring(0, SHEET_SPRING));
      backdropOpacity.set(withTiming(1, { duration: 180 }));
      return;
    }
    current.onDismiss?.();
    current.onOpenChange(false);
  }, [translation, backdropOpacity]);

  const getTransitionDistance = useEffectEvent(() => distance);
  const resizeKey = restartOnDistanceChange ? distance : undefined;

  useEffect(() => {
    if (isOpen) {
      translation.set(resizeKey ?? getTransitionDistance());
      backdropOpacity.set(0);
      translation.set(withSpring(0, SHEET_SPRING));
      backdropOpacity.set(withTiming(1, { duration: 240, easing: Easing.out(Easing.cubic) }));
    } else if (mounted) {
      backdropOpacity.set(withTiming(0, { duration: 200, easing: Easing.in(Easing.cubic) }));
      translation.set(
        withTiming(
          resizeKey ?? getTransitionDistance(),
          { duration: 220, easing: Easing.in(Easing.cubic) },
          (finished) => {
            if (finished) scheduleOnRN(finishClose);
          }
        )
      );
    }
  }, [isOpen, mounted, resizeKey, translation, backdropOpacity, finishClose]);

  return { mounted, translation, backdropOpacity, handleUserDismiss };
}
