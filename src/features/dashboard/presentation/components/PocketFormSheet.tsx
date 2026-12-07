import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, Pressable, ScrollView, Text, View, processColor } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { Input } from "heroui-native/input";
import { Label } from "heroui-native/label";
import { ScrollShadow } from "heroui-native/scroll-shadow";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import { log } from "@/core/logger/logger";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaIcon } from "@/shared/components/icons";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaCheckbox,
  ArthanaChip,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaGroupedCard,
  Chip,
} from "@/shared/components/ui";
import { CATEGORY_DETAIL_MAP } from "../../domain/categoryDetailConfig";
import {
  POCKET_ICONS,
  POCKET_ICON_COLORS,
  POCKET_TYPE_ICONS,
  POCKET_TYPES,
  type NewCategoryPocket,
  type PocketIcon,
  type PocketIconColor,
  type PocketIconHex,
  type PocketType,
} from "../../domain/categoryPocket";
import {
  getMatchingPocketIconPreset,
  isPocketIconHex,
  normalizePocketIconHex,
} from "../../domain/pocketIconColor";
import { PocketIconBox } from "./PocketIconBox";
import { PocketIconColorPicker } from "./PocketIconColorPicker";

const categories = Object.values(CATEGORY_DETAIL_MAP);
const DEFAULT_CUSTOM_ICON_COLOR = "#F97316";
const ICON_COLOR_OPTIONS = [...POCKET_ICON_COLORS, "custom"] as const;
type PocketFormMode = "create" | "edit" | "balance";

export type PocketFormValues = Omit<NewCategoryPocket, "balance"> & {
  balance: number | null;
  iconColor?: PocketIconColor;
};

interface PocketFormSheetProps {
  initialValues: PocketFormValues;
  mode: PocketFormMode;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (values: PocketFormValues) => void | Promise<void>;
  onSaved?: (categoryIds: readonly string[]) => void;
}

export function PocketFormSheet({
  initialValues,
  mode,
  isOpen,
  onOpenChange,
  onSave,
  onSaved,
}: PocketFormSheetProps) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const [accentColor, foregroundColor, overlayColor] = useThemeColor([
    "accent",
    "foreground",
    "overlay",
  ]);
  const accentRgb = processColor(accentColor);
  const accentHex =
    normalizePocketIconHex(accentColor) ??
    (typeof accentRgb === "number"
      ? `#${(accentRgb & 0xffffff).toString(16).padStart(6, "0")}`
      : "#17C964");
  const matchingPreset = getMatchingPocketIconPreset(accentHex);
  const [type, setType] = useState(initialValues.type);
  const [name, setName] = useState(initialValues.name);
  const {
    amount: balance,
    close: closeBalanceKeypad,
    selectAmount: setBalance,
    field: balanceField,
    keypad,
  } = useArthanaAmountKeypad(initialValues.balance);
  const [iconName, setIconName] = useState<PocketIcon>(initialValues.iconName);
  const [iconColor, setIconColor] = useState<PocketIconColor>(initialValues.iconColor ?? "default");
  const [isIconColorValid, setIsIconColorValid] = useState(true);
  const lastCustomColor = useRef<PocketIconHex>(
    isPocketIconHex(iconColor) ? iconColor : DEFAULT_CUSTOM_ICON_COLOR
  );
  const [selectedCategories, setSelectedCategories] = useState(() =>
    categories.filter(({ id }) => initialValues.categoryIds.includes(id))
  );
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);
  const isSavingRef = useRef(false);
  const scrollableRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const showSettings = mode !== "balance";
  const showBalance = mode !== "edit";
  const customIconColor = isPocketIconHex(iconColor) ? iconColor : null;
  const visibleIconColor = iconColor === matchingPreset ? "default" : iconColor;
  const canSave =
    (!showSettings || (Boolean(name.trim()) && selectedCategories.length > 0)) &&
    (!showBalance || balance !== null) &&
    isIconColorValid;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      Keyboard.dismiss();
      setType(initialValues.type);
      setName(initialValues.name);
      setBalance(initialValues.balance);
      setIconName(initialValues.iconName);
      setIconColor(initialValues.iconColor ?? "default");
      setIsIconColorValid(true);
      lastCustomColor.current =
        initialValues.iconColor && isPocketIconHex(initialValues.iconColor)
          ? initialValues.iconColor
          : DEFAULT_CUSTOM_ICON_COLOR;
      setSelectedCategories(categories.filter(({ id }) => initialValues.categoryIds.includes(id)));
      setIsCategoryExpanded(false);
      setHasSaveError(false);
    }
    onOpenChange(open);
  };

  const handleSelectType = (value: PocketType) => {
    closeBalanceKeypad();
    if (iconName === POCKET_TYPE_ICONS[type]) setIconName(POCKET_TYPE_ICONS[value]);
    setType(value);
  };

  const handleSave = async () => {
    if (isSavingRef.current || !canSave) return;

    isSavingRef.current = true;
    Keyboard.dismiss();
    setIsSaving(true);
    setHasSaveError(false);
    try {
      await onSave({
        categoryIds: selectedCategories.map(({ id }) => id),
        name: name.trim(),
        type,
        balance,
        iconName,
        ...(showSettings && { iconColor }),
      });
    } catch (error) {
      log.error("Failed to save pocket:", error);
      setHasSaveError(true);
      return;
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
    handleOpenChange(false);
    onSaved?.(selectedCategories.map(({ id }) => id));
  };

  const title = t(
    mode === "create"
      ? "dashboard.create_pocket.title"
      : mode === "edit"
        ? "dashboard.pocket_detail.edit"
        : "dashboard.pocket_detail.update_balance"
  );
  const nameLabel = t("dashboard.create_pocket.name");
  const balanceLabel = t(
    mode === "balance" ? "dashboard.pocket_detail.new_balance" : "dashboard.create_pocket.balance"
  );
  const currencyPrefix = t("dashboard.currency_prefix");
  const categoryLabel = t("dashboard.create_pocket.category");
  const selectedCategoryLabel = selectedCategories.length
    ? selectedCategories.map(({ titleKey }) => t(titleKey)).join(", ")
    : t("dashboard.create_pocket.category_placeholder");

  const form = (
    <View
      className="gap-4"
      onLayout={() => {
        if (isCategoryExpanded) scrollableRef.current?.scrollToEnd();
      }}
    >
      {showSettings && (
        <>
          <View className="gap-2">
            <Label>{t("dashboard.create_pocket.type")}</Label>
            <View className="flex-row flex-wrap gap-2">
              {POCKET_TYPES.map((value) => (
                <ArthanaChip
                  key={value}
                  variant={value === type ? "primary" : "secondary"}
                  color={value === type ? "accent" : "default"}
                  className="rounded-full px-3.5"
                  disabled={isSaving}
                  onPress={() => handleSelectType(value)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: value === type }}
                >
                  <Chip.Label className="text-[13px] font-semibold">
                    {t(`dashboard.create_pocket.types.${value}`)}
                  </Chip.Label>
                </ArthanaChip>
              ))}
            </View>
          </View>
          <TextField className="gap-2" isRequired isDisabled={isSaving}>
            <Label>{nameLabel}</Label>
            <Input
              variant="secondary"
              accessibilityLabel={nameLabel}
              placeholder={t("dashboard.create_pocket.name_placeholder")}
              value={name}
              onChangeText={setName}
              onFocus={closeBalanceKeypad}
              maxLength={60}
              autoCapitalize="sentences"
            />
          </TextField>
        </>
      )}
      {showBalance && (
        <TextField className="gap-2" isRequired isDisabled={isSaving}>
          <Label>{balanceLabel}</Label>
          <ArthanaCurrencyField
            variant="secondary"
            amount={balance}
            accessibilityLabel={balanceLabel}
            prefix={currencyPrefix}
            keypad={{
              ...balanceField,
              disabled: isSaving,
              onOpen: () => {
                Keyboard.dismiss();
                setIsCategoryExpanded(false);
                balanceField.onOpen();
              },
            }}
            inputClassName="text-[18px] font-extrabold tracking-tight text-foreground"
          />
        </TextField>
      )}

      {showSettings && (
        <>
          <View className="gap-2">
            <Label>{t("dashboard.create_pocket.icon")}</Label>
            <View className="flex-row flex-wrap gap-2">
              {POCKET_ICONS.map((icon) => {
                const isSelected = icon === iconName;
                return (
                  <Pressable
                    key={icon}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: isSelected, disabled: isSaving }}
                    accessibilityLabel={t(`dashboard.create_pocket.icons.${icon}`)}
                    disabled={isSaving}
                    onPress={() => {
                      setIconName(icon);
                      closeBalanceKeypad();
                    }}
                    className={`h-11 w-11 items-center justify-center rounded-2xl border ${
                      isSelected ? "border-accent bg-accent-soft" : "border-border bg-default"
                    }`}
                  >
                    <ArthanaIcon
                      name={icon}
                      size={21}
                      color={isSelected ? accentColor : foregroundColor}
                    />
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View className="gap-2">
            <View className="flex-row flex-wrap items-center justify-between gap-2">
              <Label>{t("dashboard.pocket_detail.icon_color")}</Label>
              <Text className="text-[13px] font-medium text-muted">
                {isPocketIconHex(iconColor)
                  ? iconColor
                  : t(`dashboard.pocket_detail.icon_colors.${visibleIconColor}`)}
              </Text>
            </View>
            <View className="flex-row flex-wrap gap-2">
              {ICON_COLOR_OPTIONS.filter((color) => color !== matchingPreset).map((color) => {
                const isCustom = color === "custom";
                const isSelected = isCustom ? customIconColor !== null : color === visibleIconColor;
                return (
                  <Pressable
                    key={color}
                    accessibilityRole="radio"
                    accessibilityLabel={t(
                      isCustom
                        ? "dashboard.pocket_detail.color_picker.custom"
                        : `dashboard.pocket_detail.icon_colors.${color}`
                    )}
                    accessibilityState={{ checked: isSelected, disabled: isSaving }}
                    disabled={isSaving}
                    onPress={() => {
                      if (isCustom) {
                        setIconColor(lastCustomColor.current);
                        return;
                      }
                      setIsIconColorValid(true);
                      setIconColor(color);
                    }}
                    className="relative h-11 w-11 rounded-2xl active:opacity-80"
                  >
                    <PocketIconBox
                      name={isCustom ? "sliders" : iconName}
                      color={isCustom ? (customIconColor ?? "default") : color}
                      tone="accent"
                    />
                    {isSelected && (
                      <View
                        pointerEvents="none"
                        className="absolute inset-0 rounded-2xl border border-accent"
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
            {customIconColor && (
              <PocketIconColorPicker
                color={customIconColor}
                icon={iconName}
                isDisabled={isSaving}
                onChange={(color) => {
                  setIsIconColorValid(color !== null);
                  if (color) {
                    lastCustomColor.current = color;
                    setIconColor(color);
                  }
                }}
              />
            )}
          </View>

          <View className="gap-2">
            <Label>{categoryLabel}</Label>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${categoryLabel}, ${selectedCategoryLabel}`}
              accessibilityState={{ expanded: isCategoryExpanded, disabled: isSaving }}
              disabled={isSaving}
              onPress={() => {
                Keyboard.dismiss();
                closeBalanceKeypad();
                setIsCategoryExpanded(!isCategoryExpanded);
              }}
              className="min-h-12 flex-row items-center gap-3 rounded-field bg-default px-3 py-2 disabled:opacity-disabled"
            >
              <Text className="flex-1 text-base text-foreground">{selectedCategoryLabel}</Text>
              <ArthanaIcon name="chevronDown" size={19} color={foregroundColor} />
            </Pressable>
            {isCategoryExpanded && (
              <ArthanaGroupedCard className="bg-surface-secondary">
                {categories.map((option, index) => {
                  const isSelected = selectedCategories.some(({ id }) => id === option.id);
                  return (
                    <View key={option.id}>
                      {index > 0 && <ArthanaGroupedCard.Divider />}
                      <ArthanaCheckbox
                        label={t(option.titleKey)}
                        className="gap-3.5 px-4 py-4 active:bg-default/40"
                        isSelected={isSelected}
                        isDisabled={isSaving}
                        onSelectedChange={(checked) => {
                          setSelectedCategories((previous) => {
                            const otherCategories = previous.filter(({ id }) => id !== option.id);
                            return checked ? [...otherCategories, option] : otherCategories;
                          });
                        }}
                      />
                    </View>
                  );
                })}
              </ArthanaGroupedCard>
            )}
          </View>
        </>
      )}

      {hasSaveError && (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {t("dashboard.create_pocket.save_error")}
        </Text>
      )}
    </View>
  );

  const scrollableForm = (
    <ScrollView
      ref={scrollableRef}
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      className="shrink"
      contentContainerClassName="pb-1"
    >
      {form}
    </ScrollView>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      title={title}
      description={
        mode === "balance" ? t("dashboard.pocket_detail.update_balance_desc") : undefined
      }
      avoidKeyboard
      sideSheetSwipeToDismiss={!showSettings || !customIconColor}
      withSideSheetScrollShadow={showSettings}
      scrollableRef={scrollableRef}
      footer={
        keypad ? (
          <ArthanaCurrencyKeypad {...keypad} />
        ) : (
          <ArthanaButton
            variant="primary"
            size="md"
            isDisabled={isSaving || !canSave}
            onPress={handleSave}
          >
            {t(
              isSaving
                ? "dashboard.create_pocket.saving"
                : mode === "create"
                  ? "dashboard.create_pocket.save"
                  : "dashboard.pocket_detail.save_changes"
            )}
          </ArthanaButton>
        )
      }
    >
      {isTabletLayout ? (
        form
      ) : showSettings ? (
        <ScrollShadow className="shrink" color={overlayColor} size={36}>
          {scrollableForm}
        </ScrollShadow>
      ) : (
        scrollableForm
      )}
    </ArthanaBottomSheet>
  );
}
