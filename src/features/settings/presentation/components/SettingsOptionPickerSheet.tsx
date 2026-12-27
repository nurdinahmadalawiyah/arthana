import { useDraftSelection } from "@/shared/hooks/useDraftSelection";
import { ArthanaOptionPickerSheet } from "@/shared/components/ui/ArthanaOptionPickerSheet";
import React from "react";
import { useTranslation } from "react-i18next";
import { ArthanaButton, type ArthanaOptionItem } from "@/shared/components/ui";

export interface SettingsOptionPickerSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  options: readonly ArthanaOptionItem[];
  selectedValue: string;
  onSelect: (value: string) => void;
  onPreviewChange?: (value: string) => void;
  onDismiss?: () => void;
  renderPreview?: (draftValue: string) => React.ReactNode;
  confirmLabel?: string;
}

export function SettingsOptionPickerSheet({
  isOpen,
  onOpenChange,
  title,
  description,
  options,
  selectedValue,
  onSelect,
  onPreviewChange,
  onDismiss,
  renderPreview,
  confirmLabel,
}: SettingsOptionPickerSheetProps) {
  const { t } = useTranslation();
  const [draftValue, setDraftValue] = useDraftSelection(selectedValue, isOpen);

  const handleApply = () => {
    onSelect(draftValue);
    onOpenChange(false);
  };

  return (
    <ArthanaOptionPickerSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      options={options}
      selectedValue={draftValue}
      onValueChange={(nextValue: string) => {
        setDraftValue(nextValue);
        onPreviewChange?.(nextValue);
      }}
      onDismiss={onDismiss}
      footer={
        <ArthanaButton variant="primary" size="md" onPress={handleApply}>
          {confirmLabel ?? t("settings.items.apply")}
        </ArthanaButton>
      }
    >
      {renderPreview ? renderPreview(draftValue) : null}
    </ArthanaOptionPickerSheet>
  );
}
