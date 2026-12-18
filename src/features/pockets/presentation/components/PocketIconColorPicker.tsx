import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Input } from "heroui-native/input";
import { Label } from "heroui-native/label";
import { Slider } from "heroui-native/slider";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import type { PocketIcon, PocketIconHex } from "../../domain/pocket-config";
import {
  getPocketIconHue,
  normalizePocketIconHex,
  pocketIconHueToHex,
} from "../../domain/pocket-icon-color";
import { PocketIconBox } from "./PocketIconBox";

const HUE_COLORS = [
  "#FF0000",
  "#FFFF00",
  "#00FF00",
  "#00FFFF",
  "#0000FF",
  "#FF00FF",
  "#FF0000",
] as const;

export function PocketIconColorPicker({
  color,
  icon,
  isDisabled,
  onChange,
}: {
  color: PocketIconHex;
  icon: PocketIcon;
  isDisabled: boolean;
  onChange: (color: PocketIconHex | null) => void;
}) {
  const { t } = useTranslation();
  const [draft, setDraft] = useState<string>(color);
  const [hue, setHue] = useState(() => getPocketIconHue(color));
  const isInvalid = normalizePocketIconHex(draft) === null;
  const hexLabel = t("dashboard.pocket_detail.color_picker.hex");

  const handleHueChange = (value: number | number[]) => {
    if (typeof value !== "number") return;
    const hex = pocketIconHueToHex(value);
    setHue(value);
    setDraft(hex);
    onChange(hex);
  };

  const handleHexChange = (value: string) => {
    setDraft(value);
    const hex = normalizePocketIconHex(value);
    if (hex) setHue(getPocketIconHue(hex));
    onChange(hex);
  };

  return (
    <View className="gap-3 rounded-2xl border border-border bg-surface p-3">
      <Slider value={hue} maxValue={360} isDisabled={isDisabled} onChange={handleHueChange}>
        <Slider.Track
          background={
            <Slider.TrackBackground pointerEvents="none">
              <LinearGradient
                colors={HUE_COLORS}
                start={{ x: 0, y: 0.5 }}
                end={{ x: 1, y: 0.5 }}
                style={StyleSheet.absoluteFill}
              />
            </Slider.TrackBackground>
          }
        >
          <Slider.Thumb accessibilityLabel={t("dashboard.pocket_detail.color_picker.hue")} />
        </Slider.Track>
      </Slider>
      <TextField className="gap-2" isDisabled={isDisabled} isInvalid={isInvalid}>
        <Label>{hexLabel}</Label>
        <View className="flex-row items-center gap-2">
          <View className="flex-1">
            <Input
              variant="secondary"
              value={draft}
              onChangeText={handleHexChange}
              accessibilityLabel={hexLabel}
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={7}
              returnKeyType="done"
              placeholder="#F97316"
            />
          </View>
          <PocketIconBox name={icon} color={color} />
        </View>
        {isInvalid && (
          <Text accessibilityRole="alert" className="text-[13px] text-danger">
            {t("dashboard.pocket_detail.color_picker.invalid_hex")}
          </Text>
        )}
      </TextField>
    </View>
  );
}
