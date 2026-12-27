import { selectIsGoogleConnected, useSessionStore } from "@/features/auth/presentation/session-api";
import { GuestEntryButton } from "@/features/auth/presentation/components/GuestEntryButton";
import {
  LANGUAGE_PREFERENCES,
  saveLanguagePreference,
  useLanguagePreference,
  type LanguagePreference,
} from "@/core/i18n/language-preferences";
import { logException } from "@/core/logger/logger";
import {
  AppBarWrapper,
  BodyWrapper,
  FooterWrapper,
  HeroSplitLayout,
} from "@/shared/components/layout";
import {
  ArthanaActionMenu,
  ArthanaMascotIllustration,
  ArthanaInlineActionText,
  useArthanaToast,
} from "@/shared/components/ui";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";

export function WelcomeScreen() {
  const router = useRouter();
  const isGoogleConnected = useSessionStore(selectIsGoogleConnected);
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const { show } = useArthanaToast();
  const languagePreference = useLanguagePreference();
  const savingLanguage = useRef(false);
  const [isSavingLanguage, setIsSavingLanguage] = useState(false);
  const mascotIllustration = {
    pose: "pose_01_halo",
    tipIcon: "chat",
    tips: t("welcome.mascot_tips", { returnObjects: true }) as string[],
    accessibilityLabel: t("welcome.mascot_a11y"),
  } as const;

  const handleSelectLanguage = async (language: LanguagePreference) => {
    if (savingLanguage.current || language === languagePreference) return;
    savingLanguage.current = true;
    setIsSavingLanguage(true);
    try {
      await saveLanguagePreference(language);
    } catch (error) {
      logException("[Preferences] save", error);
      show({ variant: "danger", title: t("settings.preference_save_error") });
    } finally {
      savingLanguage.current = false;
      setIsSavingLanguage(false);
    }
  };

  const languageMenu = (
    <ArthanaActionMenu
      triggerIcon="globe"
      accessibilityLabel={t("welcome.change_language")}
      width={200}
      isDisabled={isSavingLanguage}
      items={LANGUAGE_PREFERENCES.map((id) => ({
        id,
        label: t(`settings.items.language_${id}`),
        isSelected: id === languagePreference,
        onPress: () => void handleSelectLanguage(id),
      }))}
    />
  );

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
        mobileHeaderAction={languageMenu}
        tabletHeader={
          <AppBarWrapper
            fullWidth
            showLogo={false}
            showBackButton={false}
            rightElement={languageMenu}
          />
        }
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
