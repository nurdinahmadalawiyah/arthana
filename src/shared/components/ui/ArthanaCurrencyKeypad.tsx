import { Pressable, Text, View, useWindowDimensions } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import type { RupiahKey } from "@/core/utils/currency";
import { ArthanaIcon } from "../icons/ArthanaIcon";
import { ArthanaButton } from "./ArthanaButton";

const numberRows = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["000", "0", "00"],
] as const satisfies readonly (readonly RupiahKey[])[];

interface ArthanaCurrencyKeypadProps {
  amount: number | null;
  onKeyPress: (key: RupiahKey) => void;
  onDone: () => void;
  showDivider?: boolean;
}

export function ArthanaCurrencyKeypad({
  amount,
  onKeyPress,
  onDone,
  showDivider = true,
}: ArthanaCurrencyKeypadProps) {
  const { t } = useTranslation();
  const { height } = useWindowDimensions();
  const foregroundColor = useThemeColor("foreground");
  const keyHeight = height < 420 ? 36 : 44;
  const rowGap = 8;
  const keyStyle = { height: keyHeight };

  return (
    <View
      className={`w-full max-w-96 self-center pt-2 tablet:self-end ${showDivider ? "border-t border-border" : ""}`}
    >
      <View className="-mx-1 flex-row">
        <View className="w-3/4" style={{ gap: rowGap }}>
          {numberRows.map((row) => (
            <View key={row[0]} className="flex-row">
              {row.map((key) => (
                <View key={key} className="w-1/3 px-1">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={
                      key === "000"
                        ? t("currency_keypad.triple_zero")
                        : key === "00"
                          ? t("currency_keypad.double_zero")
                          : key
                    }
                    onPress={() => onKeyPress(key)}
                    className="items-center justify-center rounded-xl bg-default active:opacity-70"
                    style={keyStyle}
                  >
                    <Text className="text-lg font-semibold text-foreground">{key}</Text>
                  </Pressable>
                </View>
              ))}
            </View>
          ))}
        </View>

        <View className="w-1/4 px-1" style={{ gap: rowGap }}>
          <ArthanaButton
            variant="secondary"
            size="sm"
            className="rounded-xl px-1"
            style={keyStyle}
            accessibilityLabel={t("currency_keypad.backspace")}
            isDisabled={amount === null}
            onPress={() => onKeyPress("backspace")}
          >
            <ArthanaIcon name="backspace" size={21} color={foregroundColor} />
          </ArthanaButton>
          <ArthanaButton
            variant="secondary"
            size="sm"
            className="rounded-xl px-1"
            style={keyStyle}
            accessibilityLabel={t("currency_keypad.clear")}
            isDisabled={amount === null}
            onPress={() => onKeyPress("clear")}
          >
            <ArthanaIcon name="trash" size={21} color={foregroundColor} />
          </ArthanaButton>
          <ArthanaButton
            size="sm"
            className="rounded-xl px-1"
            style={{ height: keyHeight * 2 + rowGap }}
            onPress={onDone}
          >
            {t("currency_keypad.done")}
          </ArthanaButton>
        </View>
      </View>
    </View>
  );
}
