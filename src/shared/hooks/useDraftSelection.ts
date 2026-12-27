import { useState } from "react";

export function useDraftSelection<T>(selected: T, isOpen: boolean) {
  const [draft, setDraft] = useState(selected);
  const [previousOpen, setPreviousOpen] = useState(isOpen);
  if (previousOpen !== isOpen) {
    setPreviousOpen(isOpen);
    if (isOpen) setDraft(selected);
  }
  return [draft, setDraft] as const;
}
