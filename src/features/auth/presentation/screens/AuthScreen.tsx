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
import { useFocusEffect, useLocalSearchParams, usePreventRemove, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useCallback, useRef, useState } from "react";
import {
  useSessionStore,
  selectBusy,
  selectHasGoogleLink,
  selectGoogleSignIn,
  selectProfile,
} from "../store/session-store";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { GuestEntryButton } from "../components/GuestEntryButton";
import { ConnectGoogleDialog } from "../components/ConnectGoogleDialog";
import { loginWithGoogle } from "../controllers/session-controller";
import type { GoogleIdentityEntity } from "../../domain/entities/google-identity-entity";

export function AuthScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const returnTo = from === "settings" ? "/settings" : from === "profile" ? "/profile" : null;
  const hasGoogleLink = useSessionStore(selectHasGoogleLink);
  const googleAction = returnTo
    ? hasGoogleLink
      ? "login.cta_reconnect"
      : "login.cta_connect"
    : "login.cta_login";
  const busy = useSessionStore(selectBusy);
  const showAuthError = useAuthErrorToast();
  const profile = useSessionStore(selectProfile);
  const loading = useSessionStore(selectGoogleSignIn);
  const committing = useSessionStore((state) => state.operation === "connect-google");
  const [confirmationIdentity, setConfirmationIdentity] = useState<GoogleIdentityEntity | null>(
    null
  );
  const resolveConfirmation = useRef<((confirmed: boolean) => void) | null>(null);
  const request = useRef<AbortController | null>(null);
  const disablePrevention = usePreventRemove(committing);
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const mascotIllustration = {
    pose: "pose_09_lihat_di_sini",
    tipIcon: "shield",
    tips: t("login.mascot_tips", { returnObjects: true }) as string[],
    accessibilityLabel: t("login.mascot_a11y"),
  } as const;

  useFocusEffect(
    useCallback(
      () => () => {
        request.current?.abort();
        resolveConfirmation.current?.(false);
        resolveConfirmation.current = null;
        setConfirmationIdentity(null);
      },
      []
    )
  );

  const confirm = (identity: GoogleIdentityEntity) =>
    new Promise<boolean>((resolve) => {
      if (request.current?.signal.aborted) {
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
    if (request.current || useSessionStore.getState().operation) return;
    const controller = new AbortController();
    request.current = controller;
    try {
      const connected = await loginWithGoogle(confirm, controller.signal);
      if (!connected) return;
      disablePrevention();
      if (returnTo) {
        router.dismissTo(returnTo);
      } else if (profile) {
        router.replace(profile.onboarded ? "/(tabs)/dashboard" : "/quiz-intro");
      }
    } catch (error) {
      showAuthError(error, "google");
    } finally {
      request.current = null;
    }
  };

  const actions = (
    <>
      <ArthanaSocialButton
        provider="google"
        label={t(googleAction)}
        accessibilityLabel={t(returnTo ? googleAction : "login.cta_a11y")}
        isDisabled={busy}
        isLoading={loading}
        onPress={() => void handleGoogle()}
      />

      {returnTo ? (
        <ArthanaButton
          variant="tertiary"
          size="md"
          accessibilityLabel={t("login.connect_later")}
          isDisabled={busy}
          onPress={() => router.dismissTo(returnTo)}
        >
          {t("login.connect_later")}
        </ArthanaButton>
      ) : (
        <GuestEntryButton
          variant="tertiary"
          size="md"
          accessibilityLabel={t("login.cta_guest_a11y")}
          isDisabled={busy}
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
