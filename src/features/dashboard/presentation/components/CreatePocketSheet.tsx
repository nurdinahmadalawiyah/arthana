import { useRef, useState, type ComponentRef } from "react";
import { Keyboard, Pressable, ScrollView, Text, View } from "react-native";
import { useThemeColor } from "heroui-native/hooks";
import { Input } from "heroui-native/input";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import { log } from "@/core/logger/logger";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { ArthanaIcon } from "@/shared/components/icons";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaChip,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaGroupedCard,
  Chip,
} from "@/shared/components/ui";
import { createCategoryPocket } from "../../data/categoryPocketRepository";
import { CATEGORY_DETAIL_MAP, type CategoryDetailData } from "../../domain/categoryDetailConfig";
import {
  POCKET_ICONS,
  POCKET_TYPE_ICONS,
  POCKET_TYPES,
  type PocketIcon,
  type PocketType,
} from "../../domain/categoryPocket";

const categories = Object.values(CATEGORY_DETAIL_MAP);
const defaultType = "cash";

interface CreatePocketSheetProps {
  category: CategoryDetailData;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (categories: CategoryDetailData[]) => void;
}

export function CreatePocketSheet({
  category,
  isOpen,
  onOpenChange,
  onCreated,
}: CreatePocketSheetProps) {
  const { t } = useTranslation();
  const { isTablet } = useResponsive();
  const [accentColor, foregroundColor] = useThemeColor(["accent", "foreground"]);
  const [type, setType] = useState<PocketType>(defaultType);
  const [name, setName] = useState("");
  const {
    amount: balance,
    close: closeBalanceKeypad,
    selectAmount: setBalance,
    field: balanceField,
    keypad,
  } = useArthanaAmountKeypad();
  const [iconName, setIconName] = useState<PocketIcon>(POCKET_TYPE_ICONS[defaultType]);
  const [selectedCategories, setSelectedCategories] = useState([category]);
  const [isCategoryExpanded, setIsCategoryExpanded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasSaveError, setHasSaveError] = useState(false);
  const isSavingRef = useRef(false);
  const scrollableRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const canSave = Boolean(name.trim()) && balance !== null && selectedCategories.length > 0;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      Keyboard.dismiss();
      setType(defaultType);
      setName("");
      setBalance(null);
      setIconName(POCKET_TYPE_ICONS[defaultType]);
      setSelectedCategories([category]);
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
    if (isSavingRef.current || !canSave || balance === null) return;

    isSavingRef.current = true;
    Keyboard.dismiss();
    setIsSaving(true);
    setHasSaveError(false);
    try {
      await createCategoryPocket({
        categoryIds: selectedCategories.map(({ id }) => id),
        name,
        type,
        balance,
        iconName,
      });
    } catch (error) {
      log.error("Failed to create category pocket:", error);
      setHasSaveError(true);
      return;
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
    handleOpenChange(false);
    onCreated(selectedCategories);
  };

  const title = t("dashboard.create_pocket.title");
  const nameLabel = t("dashboard.create_pocket.name");
  const balanceLabel = t("dashboard.create_pocket.balance");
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
                  <ArthanaGroupedCard.Row
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: isSelected, disabled: isSaving }}
                    disabled={isSaving}
                    onPress={() => {
                      setSelectedCategories((previous) =>
                        previous.some(({ id }) => id === option.id)
                          ? previous.filter(({ id }) => id !== option.id)
                          : [...previous, option]
                      );
                    }}
                  >
                    <Text className="flex-1 text-foreground">{t(option.titleKey)}</Text>
                    {isSelected && <ArthanaIcon name="checkCircle" size={19} color={accentColor} />}
                  </ArthanaGroupedCard.Row>
                </View>
              );
            })}
          </ArthanaGroupedCard>
        )}
      </View>

      {hasSaveError && (
        <Text accessibilityRole="alert" className="text-sm text-danger">
          {t("dashboard.create_pocket.save_error")}
        </Text>
      )}
    </View>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={handleOpenChange}
      title={title}
      avoidKeyboard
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
            {t(isSaving ? "dashboard.create_pocket.saving" : "dashboard.create_pocket.save")}
          </ArthanaButton>
        )
      }
    >
      {isTablet ? (
        form
      ) : (
        <ScrollView
          ref={scrollableRef}
          nestedScrollEnabled
          keyboardShouldPersistTaps="handled"
          className="shrink"
          contentContainerClassName="pb-1"
        >
          {form}
        </ScrollView>
      )}
    </ArthanaBottomSheet>
  );
}
