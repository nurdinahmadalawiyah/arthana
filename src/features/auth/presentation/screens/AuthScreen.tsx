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
import { Alert } from "react-native";
import { useState } from "react";
import { useSessionStore } from "../store/session-store";
import { useAuthErrorToast } from "../hooks/useAuthErrorToast";
import { GuestEntryButton } from "../components/GuestEntryButton";
import { loginWithGoogle } from "../controllers/session-controller";
import type { GoogleIdentityEntity } from "../../domain/entities/google-identity-entity";

export function AuthScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const returnTo = from === "settings" ? "/settings" : from === "profile" ? "/profile" : null;
  const busy = useSessionStore((state) => state.busy);
  const showAuthError = useAuthErrorToast();
  const [loadingAction, setLoadingAction] = useState<"google" | null>(null);
  const isBusy = busy || loadingAction !== null;
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const mascotIllustration = {
    pose: "pose_09_lihat_di_sini",
    tipIcon: "shield",
    tips: t("login.mascot_tips", { returnObjects: true }) as string[],
    accessibilityLabel: t("login.mascot_a11y"),
  } as const;

  const confirm = (kind: "link" | "switch", identity: GoogleIdentityEntity) =>
    new Promise<boolean>((resolve) => {
      Alert.alert(
        t(`login.confirm_${kind}_title`),
        t(`login.confirm_${kind}_body`, {
          account: identity.email ?? identity.displayName ?? "Google",
        }),
        [
          { text: t("login.cancel"), style: "cancel", onPress: () => resolve(false) },
          { text: t("login.confirm"), onPress: () => resolve(true) },
        ],
        { cancelable: true, onDismiss: () => resolve(false) }
      );
    });

  const handleGoogle = async () => {
    setLoadingAction("google");
    try {
      const result = await loginWithGoogle(confirm);
      if (result === "linked" && returnTo) router.dismissTo(returnTo);
    } catch (error) {
      showAuthError(error, "google");
    } finally {
      setLoadingAction(null);
    }
  };

  const actions = (
    <>
      <ArthanaSocialButton
        provider="google"
        label={t("login.cta_login")}
        accessibilityLabel={t("login.cta_a11y")}
        isDisabled={isBusy}
        isLoading={loadingAction === "google"}
        onPress={() => void handleGoogle()}
      />

      {returnTo ? (
        <ArthanaButton
          variant="tertiary"
          size="md"
          accessibilityLabel={t("login.cta_guest_a11y")}
          isDisabled={isBusy}
          onPress={() => router.dismissTo(returnTo)}
        >
          {t("login.cta_guest")}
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
        headline={t("login.headline")}
        subtitle={t("login.subtitle")}
        fullBleedIllustration
        tabletHeader={<AppBarWrapper backAccessibilityLabel={t("login.back_a11y")} />}
        tabletActions={actions}
        illustration={
          <ArthanaMascotIllustration {...mascotIllustration} fullBleed={isTabletLayout} />
        }
        mobileIllustration={<ArthanaMascotIllustration {...mascotIllustration} frameless />}
      />

      {!isTabletLayout && <FooterWrapper>{actions}</FooterWrapper>}
    </BodyWrapper>
  );
}
