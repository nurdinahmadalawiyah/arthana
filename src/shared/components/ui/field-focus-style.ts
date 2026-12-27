import { Platform, type TextStyle } from "react-native";

// Keep the iOS focus outline inside the input bounds so scrollable sheets cannot clip it.
export const insetFieldOutlineStyle = Platform.select<TextStyle>({
  ios: { outlineWidth: 1, outlineOffset: -1 },
});
