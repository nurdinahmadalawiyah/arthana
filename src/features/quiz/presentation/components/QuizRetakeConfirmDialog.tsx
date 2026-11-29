import React from "react";
import { useTranslation } from "react-i18next";
import { ArthanaDialog, type ArthanaDialogProps } from "@/shared/components/ui";

export interface QuizRetakeConfirmDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  presentation?: ArthanaDialogProps["presentation"];
}

export function QuizRetakeConfirmDialog({
  isOpen,
  onOpenChange,
  onConfirm,
  presentation = "portal",
}: QuizRetakeConfirmDialogProps) {
  const { t } = useTranslation();

  return (
    <ArthanaDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      presentation={presentation}
      title={t("quiz.reveal.method_picker.retake_confirm.title")}
      description={t("quiz.reveal.method_picker.retake_confirm.description")}
      cancelLabel={t("quiz.reveal.method_picker.retake_confirm.cancel")}
      confirmLabel={t("quiz.reveal.method_picker.retake_confirm.confirm")}
      onConfirm={onConfirm}
    />
  );
}
