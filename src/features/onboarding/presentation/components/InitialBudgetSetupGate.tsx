import type { ReactNode } from "react";
import { Redirect } from "expo-router";
import { useInitialBudgetSetup } from "../hooks/useInitialBudgetSetup";
import type { BudgetingPersonaId } from "@/shared/types/budgeting-persona";

interface InitialBudgetSetupGateProps {
  children: (personaId: BudgetingPersonaId, profileId: string) => ReactNode;
  allowCommittedSession?: boolean;
}

export function InitialBudgetSetupGate({
  children,
  allowCommittedSession = false,
}: InitialBudgetSetupGateProps) {
  const { status, selection } = useInitialBudgetSetup(allowCommittedSession);
  if (status === "signed-out") return <Redirect href="/welcome" />;
  if (!selection) {
    return <Redirect href={status === "complete" ? "/(tabs)/dashboard" : "/quiz-intro"} />;
  }
  return children(selection.methodId, selection.profileId);
}
