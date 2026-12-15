import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { ArthanaEmptyState, ArthanaSearch } from "@/shared/components/ui";
import type { Goal } from "../../domain/goal";
import { GoalProgressCard } from "./goal-progress-card";

function normalizeSearchText(value: string) {
  return value.normalize("NFKC").trim().toLocaleLowerCase();
}

export function GoalSearchButton({
  goals,
  today,
  showLabel,
}: {
  goals: readonly Goal[];
  today: string;
  showLabel: boolean;
}) {
  const router = useRouter();
  const { t } = useTranslation();
  const label = t("goals.search.label");

  return (
    <ArthanaSearch placeholder={label} triggerLabel={showLabel ? label : undefined}>
      {(query, close) => {
        const term = normalizeSearchText(query);
        const matches = goals.filter((goal) =>
          normalizeSearchText(goal.name || t(`goals.samples.${goal.id}`)).includes(term)
        );

        if (matches.length === 0) {
          return <ArthanaEmptyState title={t(term ? "goals.search.empty" : "goals.empty.all")} />;
        }

        return matches.map((goal) => (
          <GoalProgressCard
            key={goal.id}
            goal={goal}
            today={today}
            onPress={() =>
              close(() => router.push({ pathname: "/goal/[id]", params: { id: goal.id } }))
            }
          />
        ));
      }}
    </ArthanaSearch>
  );
}
