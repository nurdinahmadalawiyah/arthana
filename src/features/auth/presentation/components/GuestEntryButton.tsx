import { useCallback, useEffect, useRef, useState } from "react";
import { ArthanaButton, type ArthanaButtonProps } from "@/shared/components/ui";
import { continueAsGuest } from "../controllers/session-controller";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { useSessionStore } from "../store/session-store";
import { GuestNameSheet } from "./GuestNameSheet";

type GuestEntryButtonProps = Omit<ArthanaButtonProps, "onPress" | "isLoading">;

export function GuestEntryButton({ isDisabled, ...props }: GuestEntryButtonProps) {
  const busy = useSessionStore((state) => state.busy);
  const showAuthError = useAuthErrorToast();
  const [initialName, setInitialName] = useState<string | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [starting, setStarting] = useState(false);
  const mounted = useRef(true);
  const resolveName = useRef<((name: string | null) => void) | null>(null);
  const submittedName = useRef<string | null>(null);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      resolveName.current?.(null);
      resolveName.current = null;
    };
  }, []);

  const finishPrompt = useCallback(() => {
    const resolve = resolveName.current;
    const name = submittedName.current;
    resolveName.current = null;
    submittedName.current = null;
    setIsSheetOpen(false);
    setInitialName(null);
    resolve?.(name);
  }, []);

  const submit = (name: string) => {
    if (!resolveName.current || submittedName.current !== null) return;
    submittedName.current = name;
    setIsSheetOpen(false);
  };

  const start = async () => {
    if (starting || busy) return;
    setStarting(true);
    try {
      await continueAsGuest(
        (savedName) =>
          new Promise((resolve) => {
            if (!mounted.current) {
              resolve(null);
              return;
            }
            resolveName.current = resolve;
            submittedName.current = null;
            setInitialName(savedName);
            setIsSheetOpen(true);
          })
      );
    } catch (error) {
      showAuthError(error);
    } finally {
      if (mounted.current) setStarting(false);
    }
  };

  return (
    <>
      <ArthanaButton
        {...props}
        isDisabled={isDisabled || busy}
        isLoading={starting && initialName === null}
        onPress={() => void start()}
      />
      {initialName !== null && (
        <GuestNameSheet
          isOpen={isSheetOpen}
          initialName={initialName}
          onOpenChange={setIsSheetOpen}
          onDismissed={finishPrompt}
          onSubmit={submit}
        />
      )}
    </>
  );
}
