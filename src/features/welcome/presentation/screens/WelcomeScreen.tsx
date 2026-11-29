import { BodyWrapper, FooterWrapper, HeroSplitLayout } from "@/shared/components/layout";
import { ArthanaButton, ArthanaInlineActionText } from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { WelcomeIllustrationCard } from "../components/WelcomeIllustrationCard";

export function WelcomeScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTablet } = useResponsive();

  const actions = (
    <>
      <ArthanaButton
        variant="primary"
        size="md"
        accessibilityLabel={t("welcome.cta_a11y")}
        onPress={() => router.push("/quiz-intro")}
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
    <BodyWrapper noPadding={isTablet}>
      <HeroSplitLayout
        headline={t("welcome.headline")}
        subtitle={t("welcome.subtitle")}
        fullBleedIllustration
        tabletActions={actions}
        illustration={<WelcomeIllustrationCard fullBleed={isTablet} />}
        mobileIllustration={<WelcomeIllustrationCard frameless />}
      />

      {!isTablet && <FooterWrapper>{actions}</FooterWrapper>}
    </BodyWrapper>
  );
}
