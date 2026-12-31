import { useCallback, useEffect, useRef, useState } from "react";
import { BackHandler, Text, View } from "react-native";
import { Redirect, useFocusEffect, useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { formatRupiahDisplay } from "@/core/utils/currency";
import {
  profileSession,
  useSessionProfile,
} from "@/features/auth/presentation/services/profile-session";
import { selectCurrentAllocations, useFinanceStore } from "@/features/finance/presentation";
import type { GoalSettings } from "@/features/goals/domain/goal";
import { GoalFormSheet } from "@/features/goals/presentation/components/goal-form-sheet";
import {
  quizSession,
  useQuizSetupSelection,
} from "@/features/quiz/presentation/services/quiz-session";
import { BodyWrapper, FooterWrapper } from "@/shared/components/layout";
import { ArthanaSplitLayout } from "@/shared/components/layout/ArthanaSplitLayout";
import {
  ArthanaButton,
  ArthanaCard,
  ArthanaCatMascot,
  ArthanaHeadline,
  ArthanaSubtitle,
} from "@/shared/components/ui";
import { ArthanaMascotHalo } from "@/shared/components/ui/ArthanaMascotHalo";
import { useResponsive } from "@/shared/hooks/useResponsive";
import { useSheetSession } from "@/shared/hooks/useSheetSession";

export function TargetSetupScreen() {
  const profile = useSessionProfile();
  const selection = useQuizSetupSelection(profile?.id);
  const monthlyBudget = useFinanceStore((state) =>
    state.isHydrated && state.profileId === profile?.id
      ? (selectCurrentAllocations(state)["saving-investing"] ?? null)
      : null
  );

  if (!profile) return <Redirect href="/welcome" />;
  if (!profile.onboarded) return <Redirect href="/quiz-intro" />;
  if (profile.methodId !== "sinking_fund" || selection?.methodId !== "sinking_fund") {
    return <Redirect href="/(tabs)/dashboard" />;
  }
  if (monthlyBudget === null) return <Redirect href="/setup-complete" />;

  return (
    <TargetSetupContent key={profile.id} profileId={profile.id} monthlyBudget={monthlyBudget} />
  );
}

function TargetSetupContent({
  profileId,
  monthlyBudget,
}: {
  profileId: string;
  monthlyBudget: number;
}) {
  const { t } = useTranslation();
  const { isTabletLayout } = useResponsive();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { session: form, open: openForm, onOpenChange } = useSheetSession<Record<never, never>>();
  const [sheetDismissed, setSheetDismissed] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const savingRef = useRef(false);
  const leaving = useRef(false);

  const finish = useCallback(() => {
    if (leaving.current || profileSession.getProfile()?.id !== profileId) return;
    leaving.current = true;
    router.replace("/setup-complete");
  }, [profileId, router]);

  // Navigate only after the shared native/mobile or tablet sheet has finished closing.
  useEffect(() => {
    if (saved && sheetDismissed) finish();
  }, [saved, sheetDismissed, finish]);

  const busy = saving || saved || !sheetDismissed;
  const skip = useCallback(() => {
    if (!busy && !savingRef.current) finish();
  }, [busy, finish]);
  useFocusEffect(
    useCallback(() => {
      const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
        skip();
        return true;
      });
      return () => subscription.remove();
    }, [skip])
  );

  const handleSave = async (settings: GoalSettings) => {
    const profile = profileSession.getProfile();
    const workspace = useFinanceStore.getState();
    if (
      savingRef.current ||
      leaving.current ||
      saved ||
      profile?.id !== profileId ||
      !profile.onboarded ||
      profile.methodId !== "sinking_fund" ||
      quizSession.getSetupSelection(profileId)?.methodId !== "sinking_fund" ||
      workspace.profileId !== profileId ||
      !workspace.isHydrated
    ) {
      return false;
    }
    savingRef.current = true;
    setSaving(true);
    try {
      const committed = await workspace.createGoal(settings);
      if (committed) setSaved(true);
      return committed;
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  const actions = (
    <>
      <ArthanaButton
        size="md"
        isDisabled={busy}
        onPress={() => {
          if (busy || savingRef.current || leaving.current) return;
          setSheetDismissed(false);
          openForm({});
        }}
      >
        {t("budget.target_setup.create")}
      </ArthanaButton>
      <ArthanaButton variant="secondary" size="md" isDisabled={busy} onPress={skip}>
        {t("budget.target_setup.skip")}
      </ArthanaButton>
    </>
  );

  return (
    <BodyWrapper
      scrollable
      withScrollShadow
      style={isTabletLayout ? { paddingBottom: insets.bottom } : undefined}
      footer={isTabletLayout ? undefined : <FooterWrapper>{actions}</FooterWrapper>}
    >
      <ArthanaSplitLayout
        variant="responsive"
        className="mx-auto grow items-center justify-center gap-6 py-6 tablet:max-w-260 tablet:gap-14"
      >
        <ArthanaSplitLayout.Primary className="tablet:w-[40%]">
          <ArthanaMascotHalo haloClassName="tablet:h-56 tablet:w-56">
            <ArthanaCatMascot
              personaId="sinking_fund"
              pose="pose_19_kejar_target"
              size={isTabletLayout ? 248 : 216}
            />
          </ArthanaMascotHalo>
        </ArthanaSplitLayout.Primary>
        <ArthanaSplitLayout.Secondary className="w-full max-w-115 gap-3 tablet:flex-1">
          <ArthanaHeadline
            accessibilityRole="header"
            className="mb-0 text-center text-[30px] leading-9 tablet:text-left tablet:text-[40px] tablet:leading-11"
          >
            {t("budget.target_setup.title")}
          </ArthanaHeadline>
          <ArthanaSubtitle className="pr-0 text-center tablet:text-left">
            {t("budget.target_setup.description")}
          </ArthanaSubtitle>
          <ArthanaCard className="mt-2 w-full p-4 tablet:p-5">
            <ArthanaCard.Body className="gap-1">
              <Text className="text-sm font-medium text-muted">
                {t("budget.target_setup.budget_label")}
              </Text>
              <Text className="text-2xl font-extrabold tabular-nums text-foreground">
                {t("goals.plan.monthly_amount", {
                  amount: formatRupiahDisplay(monthlyBudget, t("dashboard.currency_prefix")),
                })}
              </Text>
              <Text className="text-sm leading-5 text-muted">
                {t("budget.target_setup.budget_hint")}
              </Text>
            </ArthanaCard.Body>
          </ArthanaCard>
          {isTabletLayout && <View className="mt-2 gap-3">{actions}</View>}
        </ArthanaSplitLayout.Secondary>
      </ArthanaSplitLayout>
      {form && (
        <GoalFormSheet
          key={form.key}
          isOpen={form.isOpen}
          onOpenChange={onOpenChange}
          onDismissed={() => setSheetDismissed(true)}
          onSave={handleSave}
          saveLabel={t("budget.target_setup.save")}
          monthlyBudget={monthlyBudget}
        />
      )}
    </BodyWrapper>
  );
}
