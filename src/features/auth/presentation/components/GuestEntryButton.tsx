import { useState } from "react";
import { useRouter } from "expo-router";
import { ArthanaButton, type ArthanaButtonProps } from "@/shared/components/ui";
import { continueAsGuest } from "../controllers/session-controller";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { selectBusy, selectProfile, useSessionStore } from "../store/session-store";
import { GuestNameSheet } from "./GuestNameSheet";

type GuestEntryButtonProps = Omit<ArthanaButtonProps, "onPress" | "isLoading">;

export function GuestEntryButton({ isDisabled, ...props }: GuestEntryButtonProps) {
  const router = useRouter();
  const profile = useSessionStore(selectProfile);
  const busy = useSessionStore(selectBusy);
  const saving = useSessionStore((state) => state.operation === "continue-as-guest");
  const showAuthError = useAuthErrorToast();
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const resume = () => router.replace(profile?.onboarded ? "/(tabs)/dashboard" : "/quiz-intro");

  const start = () => {
    if (busy) return;
    if (profile?.displayName?.trim()) resume();
    else setIsSheetOpen(true);
  };

  const submit = async (name: string) => {
    if (useSessionStore.getState().operation) return;
    try {
      await continueAsGuest(name);
      setIsSheetOpen(false);
      // A new profile restarts the stack; only an existing one needs navigation.
      if (profile) resume();
    } catch (error) {
      showAuthError(error);
    }
  };

  return (
    <>
      <ArthanaButton
        {...props}
        isDisabled={isDisabled || busy}
        isLoading={saving && !isSheetOpen}
        onPress={start}
      />
      <GuestNameSheet
        isOpen={isSheetOpen}
        initialName={profile?.displayName ?? ""}
        isLoading={saving}
        onOpenChange={setIsSheetOpen}
        onSubmit={(name) => void submit(name)}
      />
    </>
  );
}
