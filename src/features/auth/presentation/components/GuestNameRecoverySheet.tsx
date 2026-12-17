import { GuestNameSheet } from "./GuestNameSheet";
import { continueAsGuest } from "../controllers/session-controller";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { useSessionStore } from "../store/session-store";

// Older installations may have an active guest without a saved name.
export function GuestNameRecoverySheet() {
  const busy = useSessionStore((state) => state.busy);
  const showAuthError = useAuthErrorToast();

  return (
    <GuestNameSheet
      isOpen
      requireName
      isLoading={busy}
      onSubmit={(name) => {
        void continueAsGuest(async () => name).catch(showAuthError);
      }}
    />
  );
}
