import {
  AppBarWrapper,
  BodyWrapper,
  FooterWrapper,
  HeroSplitLayout,
} from "@/shared/components/layout";
import {
  ArthanaButton,
  ArthanaInlineActionText,
  ArthanaSocialButton,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { AuthIllustrationCard } from "../components/AuthIllustrationCard";

export function AuthScreen() {
  const router = useRouter();
  const { t } = useTranslation();
  const { isTablet } = useResponsive();

  const actions = (
    <>
      <ArthanaSocialButton
        provider="google"
        label={t("login.cta_login")}
        accessibilityLabel={t("login.cta_a11y")}
        onPress={() => router.push("/quiz")}
      />

      <ArthanaButton
        variant="tertiary"
        size="md"
        accessibilityLabel={t("login.cta_guest_a11y")}
        onPress={() => router.push("/quiz-intro")}
      >
        {t("login.cta_guest")}
      </ArthanaButton>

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
    <BodyWrapper noPadding={isTablet}>
      {!isTablet && <AppBarWrapper backAccessibilityLabel={t("login.back_a11y")} />}

      <HeroSplitLayout
        showLogo={false}
        headline={t("login.headline")}
        subtitle={t("login.subtitle")}
        fullBleedIllustration
        tabletHeader={<AppBarWrapper backAccessibilityLabel={t("login.back_a11y")} />}
        tabletActions={actions}
        illustration={<AuthIllustrationCard fullBleed={isTablet} />}
        mobileIllustration={<AuthIllustrationCard frameless />}
      />

      {!isTablet && <FooterWrapper>{actions}</FooterWrapper>}
    </BodyWrapper>
  );
}
