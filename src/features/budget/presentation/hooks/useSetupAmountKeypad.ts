import { useCallback } from "react";
import { BackHandler } from "react-native";
import { useFocusEffect } from "expo-router";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";

export function useSetupAmountKeypad() {
  const amountKeypad = useArthanaAmountKeypad();
  const {
    close,
    field: { isOpen },
  } = amountKeypad;

  useFocusEffect(
    useCallback(() => {
      if (!isOpen) return;

      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        close();
        return true;
      });
      return () => subscription.remove();
    }, [close, isOpen])
  );

  return amountKeypad;
}
