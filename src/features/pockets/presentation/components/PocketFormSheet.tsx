import { ArthanaSelectablePressable } from "@/shared/components/ui/ArthanaSelectablePressable";
import { ArthanaSheetBody } from "@/shared/components/ui/ArthanaSheetBody";
import { ArthanaInlineFeedback } from "@/shared/components/ui/ArthanaInlineFeedback";
import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, ScrollView, Text, View } from "react-native";
import { useTranslation } from "react-i18next";
import { logException } from "@/core/logger/logger";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaCurrencyField,
  ArthanaCurrencyActions,
  ArthanaFormField,
  ArthanaSelect,
  ArthanaTextField,
  ArthanaChoiceChip,
} from "@/shared/components/ui";
import { getBudgetCategoryIds } from "@/features/budget/domain/autoBudgetConfig";
import { useBudgetPeriodMethod } from "@/features/budget/presentation/hooks/useBudgetPeriodMethod";
import { getBudgetBucketLabelKey } from "@/features/budget/presentation/utils/budget-bucket-label";
import {
  POCKET_ICON_COLORS,
  POCKET_TYPE_ICONS,
  POCKET_TYPES,
  type NewCategoryPocket,
  type PocketIcon,
  type PocketIconColor,
  type PocketIconHex,
  type PocketType,
} from "../../domain/pocket-config";
import { isPocketIconHex } from "../../domain/pocket-icon-color";
import { PocketIconBox } from "./PocketIconBox";
import { PocketIconColorPicker } from "./PocketIconColorPicker";
import { PocketIconSourcePicker, type PocketIconSource } from "./PocketIconSourcePicker";
import { usePocketIconImage } from "../hooks/usePocketIconImage";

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
  const budgetMethod = useBudgetPeriodMethod();
  const categoryIds = getBudgetCategoryIds(budgetMethod);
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
  const initialIconSource = initialValues.iconImageBase64 ? "custom" : "built_in";
  const [iconSource, setIconSource] = useState<PocketIconSource>(initialIconSource);
  const iconImage = usePocketIconImage(initialValues.iconImageBase64);
  const [isIconColorValid, setIsIconColorValid] = useState(true);
  const lastCustomColor = useRef<PocketIconHex>(
    isPocketIconHex(iconColor) ? iconColor : DEFAULT_CUSTOM_ICON_COLOR
  );
  const initialCategoryIds = categoryIds.filter((id) => initialValues.categoryIds.includes(id));
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>(initialCategoryIds);
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);
  const isSavingRef = useRef(false);
  const scrollableRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const showSettings = mode !== "balance";
  const showBalance = mode !== "edit";
  const customIconColor = isPocketIconHex(iconColor) ? iconColor : null;
  const isCustomImageSelected = iconSource === "custom";
  const isIconReady = isCustomImageSelected ? iconImage.imageBase64 !== null : isIconColorValid;
  const canSave =
    (!showSettings || (Boolean(name.trim()) && selectedCategoryIds.length > 0 && isIconReady)) &&
    (!showBalance || balance !== null) &&
    !iconImage.isPicking;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      Keyboard.dismiss();
      setType(initialValues.type);
      setName(initialValues.name);
      setBalance(initialValues.balance);
      setIconName(initialValues.iconName);
      setIconColor(initialValues.iconColor ?? "default");
      setIconSource(initialIconSource);
      iconImage.reset();
      setIsIconColorValid(true);
      lastCustomColor.current =
        initialValues.iconColor && isPocketIconHex(initialValues.iconColor)
          ? initialValues.iconColor
          : DEFAULT_CUSTOM_ICON_COLOR;
      setSelectedCategoryIds(initialCategoryIds);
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

  const handleIconSourceChange = (source: PocketIconSource) => {
    if (iconSource === source) return;
    Keyboard.dismiss();
    closeBalanceKeypad();
    setIsIconColorValid(true);
    setIconSource(source);
  };

  const handleSave = async () => {
    if (isSavingRef.current || !canSave) return;

    isSavingRef.current = true;
    Keyboard.dismiss();
    setIsSaving(true);
    setHasSaveError(false);
    try {
      await onSave({
        categoryIds: selectedCategoryIds,
        name: name.trim(),
        type,
        balance,
        iconName,
        ...(showSettings && {
          iconColor,
          iconImageBase64: isCustomImageSelected ? iconImage.imageBase64 : null,
        }),
      });
    } catch (error) {
      logException("[Pockets] save", error);
      setHasSaveError(true);
      return;
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
    handleOpenChange(false);
    onSaved?.(selectedCategoryIds);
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

  const form = (
    <View
      className="gap-4"
      onLayout={() => {
        if (isCategoryExpanded) scrollableRef.current?.scrollToEnd({ animated: false });
      }}
    >
      {showSettings && (
        <>
          <View className="gap-2">
            <ArthanaFormField.Label isDisabled={isSaving}>
              {t("dashboard.create_pocket.type")}
            </ArthanaFormField.Label>
            <View className="flex-row flex-wrap gap-2">
              {POCKET_TYPES.map((value) => (
                <ArthanaChoiceChip
                  key={value}
                  isSelected={value === type}
                  className="rounded-full px-3.5"
                  disabled={isSaving}
                  onPress={() => handleSelectType(value)}
                >
                  <ArthanaChoiceChip.Label className="text-[13px] font-semibold">
                    {t(`dashboard.create_pocket.types.${value}`)}
                  </ArthanaChoiceChip.Label>
                </ArthanaChoiceChip>
              ))}
            </View>
          </View>
          <ArthanaTextField
            label={nameLabel}
            isRequired
            isDisabled={isSaving}
            placeholder={t(`dashboard.create_pocket.name_placeholders.${type}`)}
            value={name}
            onChangeText={setName}
            onFocus={closeBalanceKeypad}
            maxLength={60}
            autoCapitalize="sentences"
          />
        </>
      )}
      {showBalance && (
        <ArthanaFormField isRequired isDisabled={isSaving} label={balanceLabel}>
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
          />
        </ArthanaFormField>
      )}

      {showSettings && (
        <>
          <PocketIconSourcePicker
            source={iconSource}
            iconName={iconName}
            imageBase64={iconImage.imageBase64}
            isPickingImage={iconImage.isPicking}
            hasImageError={iconImage.hasError}
            isDisabled={isSaving}
            onSourceChange={handleIconSourceChange}
            onIconChange={(icon) => {
              setIconName(icon);
              closeBalanceKeypad();
            }}
            onPickImage={() => {
              if (isSavingRef.current) return;
              Keyboard.dismiss();
              closeBalanceKeypad();
              void iconImage.pick();
            }}
          />

          {!isCustomImageSelected && (
            <View className="gap-2">
              <View className="flex-row flex-wrap items-center justify-between gap-2">
                <ArthanaFormField.Label isDisabled={isSaving}>
                  {t("dashboard.pocket_detail.icon_color")}
                </ArthanaFormField.Label>
                <Text className="text-[13px] font-medium text-muted">
                  {isPocketIconHex(iconColor)
                    ? iconColor
                    : t(`dashboard.pocket_detail.icon_colors.${iconColor}`)}
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-2">
                {ICON_COLOR_OPTIONS.map((color) => {
                  const isCustom = color === "custom";
                  const isSelected = isCustom ? customIconColor !== null : color === iconColor;
                  return (
                    <ArthanaSelectablePressable
                      key={color}
                      selectionRole="radio"
                      accessibilityLabel={t(
                        isCustom
                          ? "dashboard.pocket_detail.color_picker.custom"
                          : `dashboard.pocket_detail.icon_colors.${color}`
                      )}
                      isSelected={isSelected}
                      disabled={isSaving}
                      onPress={() => {
                        if (isCustom) {
                          setIconColor(lastCustomColor.current);
                          return;
                        }
                        setIsIconColorValid(true);
                        setIconColor(color);
                      }}
                      className={`relative h-11 w-11 rounded-2xl ${isSaving ? "opacity-disabled" : "active:opacity-80"}`}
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
                    </ArthanaSelectablePressable>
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
          )}

          <ArthanaSelect
            multiple
            label={t("dashboard.create_pocket.category")}
            placeholder={t("dashboard.create_pocket.category_placeholder")}
            options={categoryIds.map((id) => ({
              value: id,
              label: t(getBudgetBucketLabelKey(budgetMethod, id)),
            }))}
            value={selectedCategoryIds}
            onValueChange={setSelectedCategoryIds}
            isOpen={isCategoryExpanded}
            isDisabled={isSaving}
            onOpenChange={(open) => {
              Keyboard.dismiss();
              closeBalanceKeypad();
              setIsCategoryExpanded(open);
            }}
          />
        </>
      )}

      {hasSaveError && (
        <ArthanaInlineFeedback variant="error">
          {t("dashboard.create_pocket.save_error")}
        </ArthanaInlineFeedback>
      )}
    </View>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      title={title}
      closeLabel={t("bottom_sheet.close")}
      description={
        mode === "balance" ? t("dashboard.pocket_detail.update_balance_desc") : undefined
      }
      avoidKeyboard
      sideSheetSwipeToDismiss={!showSettings || isCustomImageSelected || !customIconColor}
      scrollableRef={scrollableRef}
      footer={
        <ArthanaCurrencyActions keypad={keypad}>
          <ArthanaButton
            variant="primary"
            size="md"
            isDisabled={!canSave}
            isLoading={isSaving}
            onPress={handleSave}
          >
            {t(
              mode === "create"
                ? "dashboard.create_pocket.save"
                : "dashboard.pocket_detail.save_changes"
            )}
          </ArthanaButton>
        </ArthanaCurrencyActions>
      }
    >
      <ArthanaSheetBody
        ref={scrollableRef}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="pb-1"
      >
        {form}
      </ArthanaSheetBody>
    </ArthanaBottomSheet>
  );
}
