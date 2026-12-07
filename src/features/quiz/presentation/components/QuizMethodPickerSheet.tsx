import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { useTranslation } from "react-i18next";
import { applyPersonaAccentTheme } from "@/core/theme/personaTheme";
import { ArthanaBottomSheet, ArthanaButton, HAS_NATIVE_BOTTOM_SHEET } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import { BUDGETING_METHOD_ORDER } from "../../domain/quizRevealConfig";
import { QuizOptionList, type QuizOptionItem } from "./QuizOptionList";
import { QuizRetakeConfirmDialog } from "./QuizRetakeConfirmDialog";

export interface QuizMethodPickerSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPersonaId: BudgetingPersonaId;
  recommendedPersonaId: BudgetingPersonaId;
  onPreviewChange?: (personaId: BudgetingPersonaId | null) => void;
  onApply: (personaId: BudgetingPersonaId) => void;
  onRetakeQuiz: () => void;
}

export function QuizMethodPickerSheet({
  isOpen,
  onOpenChange,
  selectedPersonaId,
  recommendedPersonaId,
  onPreviewChange,
  onApply,
  onRetakeQuiz,
}: QuizMethodPickerSheetProps) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const [draftPersonaId, setDraftPersonaId] = useState<BudgetingPersonaId>(selectedPersonaId);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  const [isRetakeConfirmOpen, setIsRetakeConfirmOpen] = useState(false);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setDraftPersonaId(selectedPersonaId);
      setIsRetakeConfirmOpen(false);
    }
  }

  const methodOptions: QuizOptionItem[] = useMemo(
    () =>
      BUDGETING_METHOD_ORDER.map((personaId) => ({
        id: personaId,
        title: t(`quiz.reveal.method_picker.methods.${personaId}.title`),
        description: t(`quiz.reveal.method_picker.methods.${personaId}.desc`),
        badge:
          personaId === recommendedPersonaId
            ? t("quiz.reveal.method_picker.recommended_tag")
            : undefined,
      })),
    [recommendedPersonaId, t]
  );

  const handleSelectDraft = (next: string) => {
    const nextPersonaId = next as BudgetingPersonaId;
    setDraftPersonaId(nextPersonaId);
    onPreviewChange?.(nextPersonaId);
    applyPersonaAccentTheme(nextPersonaId);
  };

  const handleDismiss = () => {
    onPreviewChange?.(null);
    applyPersonaAccentTheme(selectedPersonaId);
  };

  const handleApply = () => {
    onPreviewChange?.(null);
    onApply(draftPersonaId);
    onOpenChange(false);
  };

  const handleConfirmRetake = () => {
    onPreviewChange?.(null);
    setIsRetakeConfirmOpen(false);
    onOpenChange(false);
    onRetakeQuiz();
  };

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("quiz.reveal.method_picker.title")}
      description={t("quiz.reveal.method_picker.subtitle")}
      onDismiss={handleDismiss}
      onBackPress={() => {
        if (isRetakeConfirmOpen) {
          setIsRetakeConfirmOpen(false);
          return true;
        }
        return false;
      }}
      footer={
        <View className="w-full flex-col gap-2 tablet:flex-row-reverse tablet:items-center tablet:gap-3">
          <View className="w-full tablet:w-auto tablet:flex-1">
            <ArthanaButton
              variant="primary"
              size="md"
              accessibilityLabel={t("quiz.reveal.method_picker.cta_apply_a11y")}
              onPress={handleApply}
            >
              {t("quiz.reveal.method_picker.cta_apply")}
            </ArthanaButton>
          </View>

          <View className="w-full tablet:w-auto tablet:flex-1">
            <ArthanaButton
              variant="secondary"
              size="md"
              accessibilityLabel={t("quiz.reveal.method_picker.retake_a11y")}
              onPress={() => setIsRetakeConfirmOpen(true)}
            >
              {t("quiz.reveal.method_picker.retake_action")}
            </ArthanaButton>
          </View>
        </View>
      }
      overlay={
        <QuizRetakeConfirmDialog
          isOpen={isRetakeConfirmOpen}
          onOpenChange={setIsRetakeConfirmOpen}
          onConfirm={handleConfirmRetake}
          presentation={HAS_NATIVE_BOTTOM_SHEET && !isTabletLayout ? "portal" : "overlay"}
        />
      }
    >
      <QuizOptionList
        options={methodOptions}
        selectedValue={draftPersonaId}
        onValueChange={handleSelectDraft}
        itemSurface="surface-secondary"
      />
    </ArthanaBottomSheet>
  );
}
