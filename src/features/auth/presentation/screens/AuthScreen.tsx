import {
  AppBarWrapper,
  BodyWrapper,
  FooterWrapper,
  HeroSplitLayout,
} from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaMascotIllustration,
  ArthanaInlineActionText,
  ArthanaSocialButton,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { useSessionStore } from "../store/session-store";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { GuestEntryButton } from "../components/GuestEntryButton";
import { ConnectGoogleDialog } from "../components/ConnectGoogleDialog";
import { loginWithGoogle } from "../controllers/session-controller";
import type { GoogleIdentityEntity } from "../../domain/entities/google-identity-entity";

export function AuthScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const returnTo = from === "settings" ? "/settings" : from === "profile" ? "/profile" : null;
  const busy = useSessionStore((state) => state.busy);
  const showAuthError = useAuthErrorToast();
  const [loadingAction, setLoadingAction] = useState<"google" | null>(null);
  const [confirmationIdentity, setConfirmationIdentity] = useState<GoogleIdentityEntity | null>(
    null
  );
  const resolveConfirmation = useRef<((confirmed: boolean) => void) | null>(null);
  const mounted = useRef(true);
  const isBusy = busy || loadingAction !== null;
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const mascotIllustration = {
    pose: "pose_09_lihat_di_sini",
    tipIcon: "shield",
    tips: t("login.mascot_tips", { returnObjects: true }) as string[],
    accessibilityLabel: t("login.mascot_a11y"),
  } as const;

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      resolveConfirmation.current?.(false);
      resolveConfirmation.current = null;
    };
  }, []);

  const confirm = (identity: GoogleIdentityEntity) =>
    new Promise<boolean>((resolve) => {
      if (!mounted.current) {
        resolve(false);
        return;
      }
      resolveConfirmation.current = resolve;
      setConfirmationIdentity(identity);
    });

  const finishConfirmation = (confirmed: boolean) => {
    const resolve = resolveConfirmation.current;
    resolveConfirmation.current = null;
    setConfirmationIdentity(null);
    resolve?.(confirmed);
  };

  const handleGoogle = async () => {
    setLoadingAction("google");
    try {
      const result = await loginWithGoogle(confirm);
      if (result === "connected" && returnTo) router.dismissTo(returnTo);
    } catch (error) {
      showAuthError(error, "google");
    } finally {
      if (mounted.current) setLoadingAction(null);
    }
  };

  const actions = (
    <>
      <ArthanaSocialButton
        provider="google"
        label={t(returnTo ? "login.cta_connect" : "login.cta_login")}
        accessibilityLabel={t(returnTo ? "login.cta_connect" : "login.cta_a11y")}
        isDisabled={isBusy}
        isLoading={loadingAction === "google"}
        onPress={() => void handleGoogle()}
      />

      {returnTo ? (
        <ArthanaButton
          variant="tertiary"
          size="md"
          accessibilityLabel={t("login.connect_later")}
          isDisabled={isBusy}
          onPress={() => router.dismissTo(returnTo)}
        >
          {t("login.connect_later")}
        </ArthanaButton>
      ) : (
        <GuestEntryButton
          variant="tertiary"
          size="md"
          accessibilityLabel={t("login.cta_guest_a11y")}
          isDisabled={isBusy}
        >
          {t("login.cta_guest")}
        </GuestEntryButton>
      )}

      <ArthanaInlineActionText
        stacked
        promptText={t("login.terms_prompt")}
        actions={[
          { label: t("login.terms_service"), onPress: () => {} },
          { label: t("login.privacy_policy"), onPress: () => {} },
        ]}
      />
    </>
  );

  return (
    <BodyWrapper noPadding={isTabletLayout}>
      {!isTabletLayout && <AppBarWrapper backAccessibilityLabel={t("login.back_a11y")} />}

      <HeroSplitLayout
        showLogo={false}
        headline={t(returnTo ? "login.connect_headline" : "login.headline")}
        subtitle={t(returnTo ? "login.connect_subtitle" : "login.subtitle")}
        fullBleedIllustration
        tabletHeader={<AppBarWrapper backAccessibilityLabel={t("login.back_a11y")} />}
        tabletActions={actions}
        illustration={
          <ArthanaMascotIllustration {...mascotIllustration} fullBleed={isTabletLayout} />
        }
        mobileIllustration={<ArthanaMascotIllustration {...mascotIllustration} frameless />}
      />

      {!isTabletLayout && <FooterWrapper>{actions}</FooterWrapper>}

      <ConnectGoogleDialog identity={confirmationIdentity} onDecision={finishConfirmation} />
    </BodyWrapper>
  );
}
