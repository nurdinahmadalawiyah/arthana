import { useCallback, useState } from "react";
import { applyRupiahKey, type RupiahKey } from "@/core/utils/currency";

export function useArthanaAmountKeypad(initialAmount: number | null = null) {
  const [session, setSession] = useState<{ amount: number | null; isOpen: boolean }>({
    amount: initialAmount,
    isOpen: false,
  });

  const close = useCallback(() => {
    setSession((current) => (current.isOpen ? { ...current, isOpen: false } : current));
  }, []);

  return {
    amount: session.amount,
    close,
    selectAmount: (amount: number | null) => setSession({ amount, isOpen: false }),
    field: {
      isOpen: session.isOpen,
      onOpen: () => setSession((current) => ({ ...current, isOpen: true })),
    },
    keypad: session.isOpen
      ? {
          amount: session.amount,
          onKeyPress: (key: RupiahKey) =>
            setSession((current) =>
              current.isOpen ? { ...current, amount: applyRupiahKey(current.amount, key) } : current
            ),
          onDone: close,
        }
      : undefined,
  };
}
