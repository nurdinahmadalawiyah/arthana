import { profileSession } from "../services/profile-session";
import {
  selectBusy,
  selectEffectiveDisplayName,
  selectGoogleDisplayName,
  selectIsGoogleConnected,
  useSessionStore,
} from "../store/session-store";
import { useProfileNameSheet } from "./useProfileNameSheet";
import { useAuthErrorToast } from "./useAuthErrorToast";

export function useGreetingNameEditor() {
  const profileId = useSessionStore((state) => state.local.profile?.id);
  const profileName = useSessionStore((state) => state.local.profile?.displayName);
  const displayName = useSessionStore(selectEffectiveDisplayName);
  const useGoogleName = useSessionStore(
    (state) => state.local.profile?.useGoogleGreetingName ?? false
  );
  const googleName = useSessionStore(selectGoogleDisplayName);
  const isGoogleConnected = useSessionStore(selectIsGoogleConnected);
  const busy = useSessionStore(selectBusy);
  const saving = useSessionStore((state) => state.operation === "update-greeting-name");
  const showAuthError = useAuthErrorToast();
  const sheet = useProfileNameSheet();
  const canEdit = !!profileId && !busy;

  function open() {
    if (canEdit) sheet.onOpenChange(true);
  }

  async function save(nickname: string, useGoogle: boolean) {
    if (!profileId || useSessionStore.getState().operation) return;
    try {
      await profileSession.saveGreetingName(profileId, nickname, useGoogle);
      sheet.onOpenChange(false);
    } catch (error) {
      showAuthError(error);
    }
  }

  return {
    profileId,
    displayName,
    isGoogleConnected,
    canEdit,
    open,
    sheetProps: {
      isOpen: sheet.isOpen,
      onOpenChange: sheet.onOpenChange,
      onDismissed: sheet.onDismissed,
      nickname: profileName ?? "",
      useGoogleName,
      isGoogleConnected,
      googleName,
      busy,
      saving,
      onSubmit: (nickname: string, useGoogle: boolean) => void save(nickname, useGoogle),
    },
  };
}
