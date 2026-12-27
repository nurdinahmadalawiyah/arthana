import { GuestNameSheet } from "./GuestNameSheet";
import { continueAsGuest } from "../controllers/session-controller";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { useGuestNameSheet } from "../hooks/useGuestNameSheet";
import { useSessionStore, selectBusy } from "../store/session-store";

// Older installations may have an active guest without a saved name.
export function GuestNameRecoverySheet() {
  const busy = useSessionStore(selectBusy);
  const showAuthError = useAuthErrorToast();
  const { isOpen, onDismissed, closeAndWait } = useGuestNameSheet(true);

  return (
    <GuestNameSheet
      isOpen={isOpen}
      requireName
      isLoading={busy}
      onDismissed={onDismissed}
      onSubmit={(name) => {
        void continueAsGuest(name, closeAndWait).catch(showAuthError);
      }}
    />
  );
}
