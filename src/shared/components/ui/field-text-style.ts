import { Platform, type TextStyle } from "react-native";

// Single-line editable and static field values use the font's own line metrics.
export const FIELD_FONT_SIZE_CLASS_NAME = "text-[16px]";
export const SINGLE_LINE_FIELD_TEXT_CLASS_NAME = `${FIELD_FONT_SIZE_CLASS_NAME} font-normal text-foreground`;
export const MULTILINE_FIELD_TEXT_CLASS_NAME = `${SINGLE_LINE_FIELD_TEXT_CLASS_NAME} leading-6`;
export const MULTILINE_FIELD_PADDING_CLASS_NAME = "py-3";
// Center the prefix in the first 24dp line, after the same 12dp top padding.
export const MULTILINE_FIELD_PREFIX_CLASS_NAME = "top-3 bottom-auto h-6";

const androidFontMetrics = { includeFontPadding: false } satisfies TextStyle;

export const FIELD_ANDROID_TEXT_STYLE = Platform.select<TextStyle>({
  android: androidFontMetrics,
});

export const SINGLE_LINE_FIELD_ANDROID_STYLE = Platform.select<TextStyle>({
  android: {
    ...androidFontMetrics,
    textAlignVertical: "center",
  },
});

// iOS UITextView is already top-aligned; Android needs an explicit gravity.
export const MULTILINE_FIELD_ANDROID_STYLE = Platform.select<TextStyle>({
  android: {
    ...androidFontMetrics,
    textAlignVertical: "top",
  },
});
