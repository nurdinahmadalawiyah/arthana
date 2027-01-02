import { Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import {
  ArthanaFieldLayout,
  ArthanaFieldTrigger,
  ArthanaIcon,
  ArthanaIconBox,
  ArthanaIconPicker,
  ArthanaInlineFeedback,
  ArthanaSpinner,
  ArthanaTab,
} from "@/shared/components/ui";
import { POCKET_ICONS, type PocketIcon } from "../../domain/pocket-config";
import { PocketIconBox } from "./PocketIconBox";

const SOURCE_OPTIONS = [
  { value: "built_in", iconName: "grid" },
  { value: "custom", iconName: "image" },
] as const;

export type PocketIconSource = (typeof SOURCE_OPTIONS)[number]["value"];

interface PocketIconSourcePickerProps {
  source: PocketIconSource;
  iconName: PocketIcon;
  imageBase64: string | null;
  isPickingImage: boolean;
  hasImageError: boolean;
  isDisabled: boolean;
  onSourceChange: (source: PocketIconSource) => void;
  onIconChange: (icon: PocketIcon) => void;
  onPickImage: () => void;
}

export function PocketIconSourcePicker({
  source,
  iconName,
  imageBase64,
  isPickingImage,
  hasImageError,
  isDisabled,
  onSourceChange,
  onIconChange,
  onPickImage,
}: PocketIconSourcePickerProps) {
  const { t } = useTranslation();
  const [accent, muted] = useThemeColor(["accent", "muted"]);
  const disabled = isDisabled || isPickingImage;
  const label = t("dashboard.create_pocket.icon");
  const imageAction = t(
    imageBase64
      ? "dashboard.create_pocket.icon_image.change"
      : "dashboard.create_pocket.icon_image.choose"
  );
  const cropHint = t("dashboard.create_pocket.icon_image.crop_hint");

  return (
    <ArthanaFieldLayout label={label} isDisabled={isDisabled} className="gap-3">
      <View className="w-full max-w-51.5 self-start">
        <ArthanaTab
          items={SOURCE_OPTIONS.map(({ value, iconName }) => ({
            value,
            iconName,
            label: t(`dashboard.create_pocket.icon_image.${value}`),
          }))}
          value={source}
          onValueChange={onSourceChange}
          accessibilityLabel={label}
          isDisabled={disabled}
          preferredTabWidth="fill"
          triggerClassName="min-h-9"
        />
      </View>

      {source === "built_in" ? (
        <ArthanaIconPicker
          label={t("dashboard.create_pocket.icon_image.built_in")}
          showLabel={false}
          icons={POCKET_ICONS}
          value={iconName}
          getIconLabel={(icon) => t(`dashboard.create_pocket.icons.${icon}`)}
          isDisabled={disabled}
          onValueChange={onIconChange}
        />
      ) : (
        <>
          <ArthanaFieldTrigger
            variant="outlined"
            disabled={disabled}
            accessibilityLabel={imageAction}
            accessibilityHint={imageBase64 ? undefined : cropHint}
            accessibilityState={{ disabled, busy: isPickingImage }}
            className="gap-3 bg-surface p-3"
            onPress={onPickImage}
          >
            {imageBase64 ? (
              <PocketIconBox name={iconName} imageBase64={imageBase64} boxSize={48} />
            ) : (
              <ArthanaIconBox name="image" tone="accent" boxSize={48} size={22} />
            )}
            <View className="min-w-0 flex-1 gap-0.5">
              <Text className="text-sm font-semibold text-foreground">{imageAction}</Text>
              {!imageBase64 && <Text className="text-xs leading-4 text-muted">{cropHint}</Text>}
            </View>
            {isPickingImage ? (
              <ArthanaSpinner aria-hidden size="sm" color={accent} />
            ) : (
              <ArthanaIcon name="chevronRight" color={muted} size={16} />
            )}
          </ArthanaFieldTrigger>
          {hasImageError && (
            <ArthanaInlineFeedback variant="error">
              {t("dashboard.create_pocket.icon_image.error")}
            </ArthanaInlineFeedback>
          )}
        </>
      )}
    </ArthanaFieldLayout>
  );
}
