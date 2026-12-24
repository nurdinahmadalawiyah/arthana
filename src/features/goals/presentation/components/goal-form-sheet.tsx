import { useRef, useState, type ComponentRef } from "react";
import { useThemeColor } from "heroui-native/hooks";
import { Label } from "heroui-native/label";
import { TextField } from "heroui-native/text-field";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, ScrollView, Text, View } from "react-native";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaCalendar,
  ArthanaCurrencyField,
  ArthanaCurrencyKeypad,
  ArthanaIcon,
  ArthanaIconPicker,
  ArthanaSheetScrollView,
  ArthanaTextField,
} from "@/shared/components/ui";
import { useArthanaAmountKeypad } from "@/shared/hooks/useArthanaAmountKeypad";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  GOAL_ICONS,
  getGoalContributionAmount,
  getGoalDate,
  type GoalContributionPeriod,
  type GoalSettings,
} from "../../domain/goal";
import { GoalPlanCallout } from "./goal-plan-callout";

interface GoalFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (settings: GoalSettings) => boolean;
  initialValues?: GoalSettings;
  savedAmount?: number;
}

export function GoalFormSheet({
  isOpen,
  onOpenChange,
  onSave,
  initialValues,
  savedAmount = 0,
}: GoalFormSheetProps) {
  const { t, i18n } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const muted = useThemeColor("muted");
  const scrollableRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const didSave = useRef(false);
  const [name, setName] = useState(initialValues?.name ?? "");
  const {
    amount: targetAmount,
    close: closeAmountKeypad,
    field: amountField,
    keypad,
  } = useArthanaAmountKeypad(initialValues?.targetAmount);
  const [icon, setIcon] = useState(initialValues?.icon ?? GOAL_ICONS[0]);
  const [deadline, setDeadline] = useState(initialValues?.deadline ?? null);
  const [contributionPeriod, setContributionPeriod] = useState<GoalContributionPeriod>("monthly");
  const [calendarOpen, setCalendarOpen] = useState(false);
  const today = getGoalDate();
  const [calendarMonth, setCalendarMonth] = useState((deadline ?? today).slice(0, 7));
  const suggestedAmount = getGoalContributionAmount(
    (targetAmount ?? 0) - savedAmount,
    deadline,
    today,
    contributionPeriod
  );
  const deadlineLabel = t("goals.form.deadline");
  const deadlineValue = deadline
    ? t("goals.form.deadline_value", {
        dayMonth: new Intl.DateTimeFormat(i18n.resolvedLanguage ?? "id", {
          day: "numeric",
          month: "short",
          timeZone: "UTC",
        }).format(new Date(`${deadline}T00:00:00Z`)),
        year: deadline.slice(0, 4),
      })
    : t("goals.form.choose_deadline");

  const handleSave = () => {
    if (!isOpen || didSave.current || !name.trim() || !targetAmount) return;
    didSave.current = true;
    Keyboard.dismiss();
    if (!onSave({ name: name.trim(), targetAmount, icon, deadline })) {
      didSave.current = false;
      return;
    }
    onOpenChange(false);
  };

  const form = (
    <View className="gap-4 pb-1">
      <ArthanaTextField
        label={t("goals.form.name")}
        placeholder={t("goals.form.name_placeholder")}
        isRequired
        value={name}
        onChangeText={setName}
        onFocus={closeAmountKeypad}
        autoCapitalize="sentences"
        maxLength={60}
      />
      <TextField className="gap-2" isRequired>
        <Label>{t("goals.form.amount")}</Label>
        <ArthanaCurrencyField
          variant="secondary"
          amount={targetAmount}
          keypad={{
            ...amountField,
            onOpen: () => {
              Keyboard.dismiss();
              amountField.onOpen();
            },
          }}
          accessibilityLabel={t("goals.form.amount")}
          inputClassName="font-bold tabular-nums"
          prefix={t("dashboard.currency_prefix")}
        />
      </TextField>
      <View className="gap-2">
        <Label>{deadlineLabel}</Label>
        <View className="flex-row items-center gap-2">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={deadlineLabel}
            accessibilityValue={deadline ? { text: deadlineValue } : undefined}
            onPress={() => {
              Keyboard.dismiss();
              closeAmountKeypad();
              setCalendarMonth((deadline && deadline >= today ? deadline : today).slice(0, 7));
              setCalendarOpen(true);
            }}
            className="min-h-12 flex-1 flex-row items-center gap-3 rounded-field bg-default px-3 py-2 active:opacity-80"
          >
            <ArthanaIcon name="calendar" size={19} color={muted} />
            <Text
              className={`min-w-0 flex-1 text-base ${deadline ? "text-foreground" : "text-muted"}`}
            >
              {deadlineValue}
            </Text>
          </Pressable>
          {deadline && (
            <ArthanaButton
              variant="secondary"
              isIconOnly
              size="md"
              className="h-11 w-11"
              accessibilityLabel={t("goals.form.clear_deadline")}
              onPress={() => {
                closeAmountKeypad();
                setDeadline(null);
              }}
            >
              <ArthanaIcon name="close" size={18} color={muted} />
            </ArthanaButton>
          )}
        </View>
      </View>
      <ArthanaIconPicker
        label={t("goals.form.icon")}
        icons={GOAL_ICONS}
        value={icon}
        onValueChange={(iconName) => {
          closeAmountKeypad();
          setIcon(iconName);
        }}
        getIconLabel={(choice) => t(`goals.icons.${choice}`)}
      />
      {suggestedAmount !== null && (
        <GoalPlanCallout
          amount={suggestedAmount}
          period={contributionPeriod}
          onPeriodChange={setContributionPeriod}
        />
      )}
      <ArthanaCalendar
        isOpen={isOpen && calendarOpen}
        onOpenChange={setCalendarOpen}
        title={t("goals.form.choose_deadline")}
        month={calendarMonth}
        onMonthChange={setCalendarMonth}
        onSelect={setDeadline}
        value={deadline ?? ""}
        minDate={today}
      />
    </View>
  );

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!open) closeAmountKeypad();
        onOpenChange(open);
      }}
      title={t(initialValues ? "goals.edit" : "goals.create")}
      closeLabel={t("goals.close")}
      avoidKeyboard
      scrollableRef={scrollableRef}
      footer={
        keypad ? (
          <ArthanaCurrencyKeypad {...keypad} />
        ) : (
          <ArthanaButton size="md" isDisabled={!name.trim() || !targetAmount} onPress={handleSave}>
            {t(initialValues ? "goals.save_changes" : "goals.form.save")}
          </ArthanaButton>
        )
      }
    >
      {isTabletLayout ? (
        form
      ) : (
        <ArthanaSheetScrollView
          ref={scrollableRef}
          className="shrink"
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {form}
        </ArthanaSheetScrollView>
      )}
    </ArthanaBottomSheet>
  );
}
