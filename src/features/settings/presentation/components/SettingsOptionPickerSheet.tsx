import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArthanaBottomSheet,
  ArthanaButton,
  ArthanaOptionList,
  type ArthanaOptionItem,
} from "@/shared/components/ui";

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
  const [draftValue, setDraftValue] = useState(selectedValue);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setDraftValue(selectedValue);
    }
  }

  const handleApply = () => {
    onSelect(draftValue);
    onOpenChange(false);
  };

  return (
    <ArthanaBottomSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      scrollable
      androidScrollMode="native"
      onDismiss={onDismiss}
      footer={
        <ArthanaButton variant="primary" size="md" onPress={handleApply}>
          {confirmLabel ?? t("settings.items.apply")}
        </ArthanaButton>
      }
    >
      {renderPreview ? renderPreview(draftValue) : null}

      <ArthanaOptionList
        options={options}
        selectedValue={draftValue}
        itemSurface="surface-secondary"
        onValueChange={(nextValue: string) => {
          setDraftValue(nextValue);
          onPreviewChange?.(nextValue);
        }}
      />
    </ArthanaBottomSheet>
  );
}
