import { useTranslation } from "react-i18next";
import { ArthanaDialog } from "@/shared/components/ui";
import { disconnectGoogle } from "../controllers/session-controller";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { useSessionStore, selectBusy } from "../store/session-store";

export interface DisconnectGoogleDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DisconnectGoogleDialog({ isOpen, onOpenChange }: DisconnectGoogleDialogProps) {
  const { t } = useTranslation();
  const busy = useSessionStore(selectBusy);
  const showAuthError = useAuthErrorToast();

  return (
    <ArthanaDialog
      isOpen={isOpen}
      onOpenChange={onOpenChange}
      title={t("login.disconnect_title")}
      description={t("login.disconnect_body")}
      cancelLabel={t("login.cancel")}
      confirmLabel={t("login.disconnect_confirm")}
      confirmVariant="danger-soft"
      isConfirmDisabled={busy}
      onConfirm={() => void disconnectGoogle().catch((error) => showAuthError(error, "google"))}
    />
  );
}
