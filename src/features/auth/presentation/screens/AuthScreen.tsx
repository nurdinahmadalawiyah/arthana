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
import { useAuthPreviewStore } from "../store/auth-preview-store";

export function AuthScreen() {
  const router = useRouter();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const returnTo = from === "settings" ? "/settings" : from === "profile" ? "/profile" : null;
  const setAccount = useAuthPreviewStore((state) => state.setAccount);
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const mascotIllustration = {
    pose: "pose_09_lihat_di_sini",
    tipIcon: "shield",
    tips: t("login.mascot_tips", { returnObjects: true }) as string[],
    accessibilityLabel: t("login.mascot_a11y"),
  } as const;

  const actions = (
    <>
      <ArthanaSocialButton
        provider="google"
        label={t("login.cta_login")}
        accessibilityLabel={t("login.cta_a11y")}
        onPress={() => {
          setAccount("google");
          router.dismissTo(returnTo ?? "/(tabs)/dashboard");
        }}
      />

      <ArthanaButton
        variant="tertiary"
        size="md"
        accessibilityLabel={t("login.cta_guest_a11y")}
        onPress={() => {
          if (returnTo) {
            router.dismissTo(returnTo);
          } else {
            setAccount("guest");
            router.push("/quiz-intro");
          }
        }}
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
