import { useAuthErrorToast } from "@/features/auth/presentation/hooks/useAuthErrorToast";
import { BodyWrapper, FooterWrapper, HeroSplitLayout } from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaMascotIllustration,
  ArthanaInlineActionText,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { useRouter } from "expo-router";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import { continueAsGuest } from "@/features/auth/presentation/controllers/session-controller";
import { useTranslation } from "react-i18next";

export function WelcomeScreen() {
  const router = useRouter();
  const busy = useSessionStore((state) => state.busy);
  const showAuthError = useAuthErrorToast();
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const mascotIllustration = {
    pose: "pose_01_halo",
    tipIcon: "chat",
    tips: t("welcome.mascot_tips", { returnObjects: true }) as string[],
    accessibilityLabel: t("welcome.mascot_a11y"),
  } as const;

  const actions = (
    <>
      <ArthanaButton
        variant="primary"
        size="md"
        accessibilityLabel={t("welcome.cta_a11y")}
        isDisabled={busy}
        onPress={() => void continueAsGuest().catch(showAuthError)}
      >
        {t("welcome.cta_start")}
      </ArthanaButton>

      <ArthanaInlineActionText
        promptText={t("welcome.already_have_account")}
        actionLabel={t("welcome.login")}
        onActionPress={() => router.push("/auth")}
      />
    </>
  );

  return (
    <BodyWrapper noPadding={isTabletLayout}>
      <HeroSplitLayout
        headline={t("welcome.headline")}
        subtitle={t("welcome.subtitle")}
        fullBleedIllustration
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
