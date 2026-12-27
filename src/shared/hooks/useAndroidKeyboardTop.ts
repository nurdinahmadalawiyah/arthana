import { useEffect, useState } from "react";
import { Keyboard } from "react-native";

export function useAndroidKeyboardTop(enabled: boolean) {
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
