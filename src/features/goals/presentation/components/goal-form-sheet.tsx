import { useRef, useState } from "react";
import { useThemeColor } from "heroui-native/hooks";
import { useTranslation } from "react-i18next";
import { Keyboard, Platform, View } from "react-native";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaCalendar,
  ArthanaCurrencyField,
  ArthanaCurrencyActions,
  ArthanaFormField,
  ArthanaFieldLayout,
  ArthanaFieldTrigger,
  ArthanaIcon,
  ArthanaIconButton,
  ArthanaIconPicker,
  ArthanaTextField,
  HAS_NATIVE_BOTTOM_SHEET,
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
import { GoalBudgetPlanCallout, GoalPlanCallout } from "./goal-plan-callout";

interface GoalFormSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (settings: GoalSettings) => boolean | Promise<boolean>;
  initialValues?: GoalSettings;
  savedAmount?: number;
  monthlyBudget?: number;
  saveLabel?: string;
  onDismissed?: () => void;
}

export function GoalFormSheet({
  isOpen,
  onOpenChange,
  onSave,
  initialValues,
  savedAmount = 0,
  monthlyBudget,
  saveLabel,
  onDismissed,
}: GoalFormSheetProps) {
  const { t, i18n } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const muted = useThemeColor("muted");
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
  // TrueSheet skips size updates behind a presented iOS modal. Keep it measuring
  // while the keypad closes and the selected date adds the savings plan.
  const useCalendarPortal = Platform.OS === "ios" && HAS_NATIVE_BOTTOM_SHEET && !isTabletLayout;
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

  const [saving, setSaving] = useState(false);
  const handleSave = async () => {
    if (!isOpen || didSave.current || !name.trim() || !targetAmount) return;
    didSave.current = true;
    setSaving(true);
    Keyboard.dismiss();
    if (!(await onSave({ name: name.trim(), targetAmount, icon, deadline }))) {
      didSave.current = false;
      setSaving(false);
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
      <ArthanaFormField isRequired label={t("goals.form.amount")}>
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
          prefix={t("dashboard.currency_prefix")}
        />
      </ArthanaFormField>
      <ArthanaFieldLayout label={deadlineLabel}>
        <View className="flex-row items-center gap-2">
          <ArthanaFieldTrigger
            accessibilityRole="button"
            accessibilityLabel={deadlineLabel}
            accessibilityValue={deadline ? { text: deadlineValue } : undefined}
            onPress={() => {
              Keyboard.dismiss();
              closeAmountKeypad();
              setCalendarMonth((deadline && deadline >= today ? deadline : today).slice(0, 7));
              setCalendarOpen(true);
            }}
            className="flex-1 gap-3"
          >
            <ArthanaIcon name="calendar" size={19} color={muted} />
            <ArthanaFieldTrigger.Value className="min-w-0 flex-1" isPlaceholder={!deadline}>
              {deadlineValue}
            </ArthanaFieldTrigger.Value>
          </ArthanaFieldTrigger>
          {deadline && (
            <ArthanaIconButton
              icon="close"
              iconSize={18}
              iconColor={muted}
              size="lg"
              accessibilityLabel={t("goals.form.clear_deadline")}
              onPress={() => {
                closeAmountKeypad();
                setDeadline(null);
              }}
            />
          )}
        </View>
      </ArthanaFieldLayout>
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
      {monthlyBudget !== undefined && targetAmount !== null && targetAmount > savedAmount && (
        <GoalBudgetPlanCallout
          remaining={targetAmount - savedAmount}
          monthlyBudget={monthlyBudget}
          requiredMonthlyAmount={getGoalContributionAmount(
            targetAmount - savedAmount,
            deadline,
            today,
            "monthly"
          )}
        />
      )}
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
      onDismissed={onDismissed}
      avoidKeyboard
      scrollable
      isOverlayModal={isOpen && calendarOpen}
      overlay={
        <ArthanaCalendar
          isOpen={isOpen && calendarOpen}
          onOpenChange={setCalendarOpen}
          presentation={useCalendarPortal ? "portal" : "modal"}
          title={t("goals.form.choose_deadline")}
          month={calendarMonth}
          onMonthChange={setCalendarMonth}
          onSelect={setDeadline}
          value={deadline ?? ""}
          minDate={today}
        />
      }
      footer={
        <ArthanaCurrencyActions keypad={keypad}>
          <ArthanaButton
            size="md"
            isDisabled={saving || !name.trim() || !targetAmount}
            isLoading={saving}
            onPress={handleSave}
          >
            {saveLabel ?? t(initialValues ? "goals.save_changes" : "goals.form.save")}
          </ArthanaButton>
        </ArthanaCurrencyActions>
      }
    >
      {form}
    </ArthanaBottomSheet>
  );
}
