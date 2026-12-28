import { useDraftSelection } from "@/shared/hooks/useDraftSelection";
import { ArthanaOptionPickerSheet } from "@/shared/components/ui/ArthanaOptionPickerSheet";
import React, { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ArthanaButton, type ArthanaOptionItem } from "@/shared/components/ui";

export interface SettingsOptionPickerSheetProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  options: readonly ArthanaOptionItem[];
  itemClassName?: string;
  selectedValue: string;
  onSelect: (value: string) => void | Promise<void>;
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
  itemClassName = "min-h-18",
  selectedValue,
  onSelect,
  onPreviewChange,
  onDismiss,
  renderPreview,
  confirmLabel,
}: SettingsOptionPickerSheetProps) {
  const { t } = useTranslation();
  const [draftValue, setDraftValue] = useDraftSelection(selectedValue, isOpen);

  const applying = useRef(false);
  const committed = useRef(false);
  useEffect(() => {
    if (isOpen && !applying.current) committed.current = false;
  }, [isOpen]);
  const [busy, setBusy] = useState(false);
  const handleApply = async () => {
    if (applying.current) return;
    applying.current = true;
    setBusy(true);
    try {
      await onSelect(draftValue);
      committed.current = true;
      onOpenChange(false);
    } catch {
      // The caller reports the typed preference failure; keep the sheet open for retry.
    } finally {
      applying.current = false;
      setBusy(false);
    }
  };

  return (
    <ArthanaOptionPickerSheet
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      options={options}
      itemClassName={itemClassName}
      selectedValue={draftValue}
      onValueChange={(nextValue: string) => {
        if (applying.current) return;
        setDraftValue(nextValue);
        onPreviewChange?.(nextValue);
      }}
      // A native sheet can be dismissed while the confirmed preference write completes.
      // Do not use onBeforeDismiss here: that would select the modal renderer.
      onDismiss={() => {
        if (!applying.current && !committed.current) onDismiss?.();
      }}
      footer={
        <ArthanaButton
          variant="primary"
          size="md"
          isLoading={busy}
          isDisabled={busy}
          onPress={handleApply}
        >
          {confirmLabel ?? t("settings.items.apply")}
        </ArthanaButton>
      }
    >
      {renderPreview ? renderPreview(draftValue) : null}
    </ArthanaOptionPickerSheet>
  );
}
