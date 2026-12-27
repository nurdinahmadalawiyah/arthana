import { useTranslation } from "react-i18next";
import { ArthanaActionGroup, ArthanaButton, ArthanaDialog } from "@/shared/components/ui";
import type { GoogleIdentityEntity } from "../../domain/entities/google-identity-entity";

export interface ConnectGoogleDialogProps {
  identity: GoogleIdentityEntity | null;
  onDecision: (confirmed: boolean) => void;
}

export function ConnectGoogleDialog({ identity, onDecision }: ConnectGoogleDialogProps) {
  const { t } = useTranslation();

  return (
    <ArthanaDialog
      isOpen={identity !== null}
      onOpenChange={(open) => {
        if (!open) onDecision(false);
      }}
      title={t("login.confirm_link_title")}
      description={t("login.confirm_link_body", {
        account: identity?.email ?? identity?.displayName ?? "Google",
      })}
      footer={
        <ArthanaActionGroup>
          <ArthanaButton
            variant="secondary"
            size="sm"
            className="flex-1"
            onPress={() => onDecision(false)}
          >
            {t("login.cancel")}
          </ArthanaButton>
          <ArthanaButton size="sm" className="flex-1" onPress={() => onDecision(true)}>
            {t("login.confirm")}
          </ArthanaButton>
        </ArthanaActionGroup>
      }
    />
  );
}
