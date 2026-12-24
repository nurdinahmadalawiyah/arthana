import {
  selectIsGoogleConnected,
  useSessionStore,
} from "@/features/auth/presentation/store/session-store";
import { GuestEntryButton } from "@/features/auth/presentation/components/GuestEntryButton";
import { BodyWrapper, FooterWrapper, HeroSplitLayout } from "@/shared/components/layout";
import { ArthanaMascotIllustration, ArthanaInlineActionText } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";

export function WelcomeScreen() {
  const router = useRouter();
  const isGoogleConnected = useSessionStore(selectIsGoogleConnected);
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
      <GuestEntryButton variant="primary" size="md" accessibilityLabel={t("welcome.cta_a11y")}>
        {t("welcome.cta_start")}
      </GuestEntryButton>

      <ArthanaInlineActionText
        promptText={t("welcome.already_have_account")}
        actionLabel={t("welcome.login")}
        onActionPress={() =>
          isGoogleConnected ? router.replace("/quiz-intro") : router.push("/auth")
        }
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
