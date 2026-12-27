import type { ComponentProps, ReactNode } from "react";
import { ArthanaCurrencyKeypad } from "./ArthanaCurrencyKeypad";

export interface ArthanaCurrencyActionsProps {
  keypad?: ComponentProps<typeof ArthanaCurrencyKeypad> | null;
  children: ReactNode;
}

// No extra layout or safe-area inset: the screen or sheet owns its footer.
export function ArthanaCurrencyActions({ keypad, children }: ArthanaCurrencyActionsProps) {
  return keypad ? <ArthanaCurrencyKeypad {...keypad} /> : children;
}
