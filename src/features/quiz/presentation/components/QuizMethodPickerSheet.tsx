import React, { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { applyPersonaAccentTheme } from "@/core/theme/personaTheme";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  HAS_NATIVE_BOTTOM_SHEET,
} from "@/shared/components/ui";
import type { BudgetingPersonaId } from "../../domain/quizConfig";
import { BUDGETING_METHOD_ORDER } from "../../domain/quizRevealConfig";
import { QuizOptionList, type QuizOptionItem } from "./QuizOptionList";
import { QuizRetakeConfirmDialog } from "./QuizRetakeConfirmDialog";

export interface QuizMethodPickerSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPersonaId: BudgetingPersonaId;
  recommendedPersonaId: BudgetingPersonaId;
  onApply: (personaId: BudgetingPersonaId) => void;
  onRetakeQuiz: () => void;
}

export function QuizMethodPickerSheet({
  isOpen,
  onOpenChange,
  selectedPersonaId,
  recommendedPersonaId,
  onApply,
  onRetakeQuiz,
}: QuizMethodPickerSheetProps) {
  const { t } = useTranslation();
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
    applyPersonaAccentTheme(nextPersonaId);
  };

  const handleDismiss = () => {
    applyPersonaAccentTheme(selectedPersonaId);
  };

  const handleApply = () => {
    onApply(draftPersonaId);
    onOpenChange(false);
  };

  const handleConfirmRetake = () => {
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
        <>
          <ArthanaButton
            variant="primary"
            size="md"
            className="md:w-64 md:self-center"
            accessibilityLabel={t("quiz.reveal.method_picker.cta_apply_a11y")}
            onPress={handleApply}
          >
            {t("quiz.reveal.method_picker.cta_apply")}
          </ArthanaButton>

          <ArthanaButton
            variant="secondary"
            size="md"
            className="md:w-64 md:self-center"
            accessibilityLabel={t("quiz.reveal.method_picker.retake_a11y")}
            onPress={() => setIsRetakeConfirmOpen(true)}
          >
            {t("quiz.reveal.method_picker.retake_action")}
          </ArthanaButton>
        </>
      }
      overlay={
        <QuizRetakeConfirmDialog
          isOpen={isRetakeConfirmOpen}
          onOpenChange={setIsRetakeConfirmOpen}
          onConfirm={handleConfirmRetake}
          presentation={HAS_NATIVE_BOTTOM_SHEET ? "portal" : "overlay"}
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
