import React, { useEffect, useMemo, useRef, useState } from "react";
import { Platform } from "react-native";
import { useTranslation } from "react-i18next";
import {
  ArthanaActionGroup,
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaOptionList,
  type ArthanaOptionItem,
  HAS_NATIVE_BOTTOM_SHEET,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import {
  BUDGETING_METHOD_ORDER,
  isBudgetingPersonaId,
  type BudgetingPersonaId,
} from "@/shared/types/budgeting-persona";
import { QuizRetakeConfirmDialog } from "./QuizRetakeConfirmDialog";

export interface QuizMethodPickerSheetProps {
  isOpen: boolean;
  isRetake: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPersonaId: BudgetingPersonaId;
  recommendedPersonaId?: BudgetingPersonaId;
  onPreviewChange: (personaId: BudgetingPersonaId | null) => void;
  onApply: (personaId: BudgetingPersonaId) => void;
  onRetakeQuiz: () => void;
}

export function QuizMethodPickerSheet({
  isOpen,
  isRetake,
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
  const closingRef = useRef(false);

  useEffect(() => {
    if (isOpen) closingRef.current = false;
  }, [isOpen]);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setDraftPersonaId(selectedPersonaId);
      setIsRetakeConfirmOpen(false);
    }
  }

  const methodOptions: ArthanaOptionItem[] = useMemo(
    () =>
      BUDGETING_METHOD_ORDER.map((personaId) => ({
        id: personaId,
        title: t(`quiz.reveal.method_picker.methods.${personaId}.title`),
        description: t(`quiz.reveal.method_picker.methods.${personaId}.desc`),
        badge: recommendedPersonaId
          ? personaId === recommendedPersonaId
            ? t("quiz.reveal.method_picker.recommended_tag")
            : undefined
          : personaId === selectedPersonaId
            ? t("quiz.reveal.method_picker.active_tag")
            : undefined,
      })),
    [recommendedPersonaId, selectedPersonaId, t]
  );

  const handleSelectDraft = (next: string) => {
    if (closingRef.current || !isBudgetingPersonaId(next)) return;
    setDraftPersonaId(next);
    onPreviewChange(next);
  };

  const handleDismiss = () => {
    onPreviewChange(null);
  };

  const handleApply = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    onPreviewChange(null);
    onApply(draftPersonaId);
    onOpenChange(false);
  };

  const handleConfirmRetake = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    handleDismiss();
    setIsRetakeConfirmOpen(false);
    onOpenChange(false);
    onRetakeQuiz();
  };

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("quiz.reveal.method_picker.title")}
      description={t(
        recommendedPersonaId
          ? "quiz.reveal.method_picker.subtitle"
          : "quiz.reveal.method_picker.active_subtitle"
      )}
      scrollable
      androidScrollMode="native"
      onDismiss={handleDismiss}
      isOverlayModal={isOpen && isRetakeConfirmOpen}
      onBackPress={() => {
        if (isRetakeConfirmOpen) {
          setIsRetakeConfirmOpen(false);
          return true;
        }
        return false;
      }}
      footer={
        <ArthanaActionGroup className="w-full  gap-2 tablet:gap-3">
          <ArthanaButton
            variant="secondary"
            size="md"
            className="h-auto min-h-12 w-auto min-w-0 flex-1 flex-col px-3 py-2"
            accessibilityLabel={t("quiz.reveal.method_picker.retake_a11y")}
            onPress={() => setIsRetakeConfirmOpen(true)}
          >
            {t("quiz.reveal.method_picker.retake_action")}
          </ArthanaButton>

          <ArthanaButton
            variant="primary"
            size="md"
            className="h-auto min-h-12 w-auto min-w-0 flex-1 flex-col px-3 py-2"
            accessibilityLabel={t("quiz.reveal.method_picker.cta_apply_a11y")}
            onPress={handleApply}
          >
            {t("quiz.reveal.method_picker.cta_apply")}
          </ArthanaButton>
        </ArthanaActionGroup>
      }
      overlay={
        <QuizRetakeConfirmDialog
          isOpen={isOpen && isRetakeConfirmOpen}
          isRetake={isRetake}
          onOpenChange={setIsRetakeConfirmOpen}
          onConfirm={handleConfirmRetake}
          presentation={
            HAS_NATIVE_BOTTOM_SHEET && !isTabletLayout
              ? Platform.OS === "android"
                ? "modal"
                : "portal"
              : "overlay"
          }
        />
      }
    >
      <ArthanaOptionList
        options={methodOptions}
        selectedValue={draftPersonaId}
        onValueChange={handleSelectDraft}
        itemSurface="surface-secondary"
      />
    </ArthanaBottomSheet>
  );
}
