import { toLocalCalendarDate } from "@/core/utils/date";

export const GOAL_ICONS = ["goalsOutline", "shieldOutline", "airplane", "heart", "laptop"] as const;

export type GoalIcon = (typeof GOAL_ICONS)[number];

export const GOAL_CONTRIBUTION_PERIODS = ["daily", "weekly", "monthly"] as const;

export type GoalContributionPeriod = (typeof GOAL_CONTRIBUTION_PERIODS)[number];

export interface GoalSettings {
  name: string;
  icon: GoalIcon;
  targetAmount: number;
  deadline: string | null;
}

export interface GoalContribution {
  id: string;
  amount: number;
  date: string;
  pocket?: { id: string; name: string };
  timeLabel?: string;
  note?: string;
}

export interface GoalFundMovement {
  id: string;
  date: string;
  amount: number;
  fromPocketId: string;
  toPocketId?: string;
}

export interface Goal extends GoalSettings {
  id: string;
  archivedOn?: string;
  contributions: readonly GoalContribution[];
  movements?: readonly GoalFundMovement[];
}

export const getGoalDate = toLocalCalendarDate;

export function getSavedAmount(goal: Goal) {
  const contributed = goal.contributions.reduce((sum, entry) => sum + entry.amount, 0);
  const spent = (goal.movements ?? []).reduce(
    (sum, movement) => sum + (movement.toPocketId ? 0 : movement.amount),
    0
  );
  return contributed - spent;
}

export function getGoalPocketAmount(goal: Goal, pocketId: string) {
  if (goal.archivedOn) return 0;

  const contributed = goal.contributions.reduce(
    (sum, entry) => sum + (entry.pocket?.id === pocketId ? entry.amount : 0),
    0
  );
  return (goal.movements ?? []).reduce(
    (sum, movement) =>
      sum +
      (movement.toPocketId === pocketId ? movement.amount : 0) -
      (movement.fromPocketId === pocketId ? movement.amount : 0),
    contributed
  );
}

function getGoalPocketDailyChanges(goal: Goal, pocketId: string) {
  const changes = new Map<string, number>();
  for (const { date, amount, pocket } of goal.contributions) {
    if (pocket?.id === pocketId) changes.set(date, (changes.get(date) ?? 0) + amount);
  }
  for (const { date, amount, fromPocketId, toPocketId } of goal.movements ?? []) {
    if (fromPocketId === pocketId) changes.set(date, (changes.get(date) ?? 0) - amount);
    if (toPocketId === pocketId) changes.set(date, (changes.get(date) ?? 0) + amount);
  }
  return changes;
}

export function getGoalPocketAmountAvailableFrom(goal: Goal, pocketId: string, date: string) {
  let balance = getGoalPocketAmount(goal, pocketId);
  if (balance <= 0) return 0;

  // Money taken on this date must remain available through every later movement.
  let available = balance;
  const changes = getGoalPocketDailyChanges(goal, pocketId);
  for (const day of [...changes.keys()].sort().reverse()) {
    if (day <= date) break;
    balance -= changes.get(day) ?? 0;
    available = Math.min(available, balance);
  }
  return Math.max(0, available);
}

export function canUseGoalSavingsOnDate(
  goals: readonly Goal[],
  pocketId: string,
  amount: number,
  date: string
) {
  return (
    amount <= 0 ||
    amount <=
      goals.reduce(
        (total, goal) => total + getGoalPocketAmountAvailableFrom(goal, pocketId, date),
        0
      )
  );
}

export function preservesGoalFundingHistory(previous: Goal, next: Goal) {
  const pocketIds = new Set(
    [...(previous.movements ?? []), ...(next.movements ?? [])].flatMap(
      ({ fromPocketId, toPocketId }) => (toPocketId ? [fromPocketId, toPocketId] : [fromPocketId])
    )
  );
  for (const pocketId of pocketIds) {
    const before = getGoalPocketDailyChanges(previous, pocketId);
    const after = getGoalPocketDailyChanges(next, pocketId);
    const dates = [...new Set([...before.keys(), ...after.keys()])].sort();
    let priorBalance = 0;
    let balance = 0;
    for (const date of dates) {
      priorBalance += before.get(date) ?? 0;
      balance += after.get(date) ?? 0;
      // Older records can already contain movements before the funds were available.
      if (balance < Math.min(0, priorBalance)) return false;
    }
  }
  return true;
}

export function rescheduleGoalFundMovement(goal: Goal, id: string, date: string): Goal {
  if (goal.archivedOn || !goal.movements?.some((movement) => movement.id === id)) return goal;
  return {
    ...goal,
    movements: goal.movements.map((movement) =>
      movement.id === id ? { ...movement, date } : movement
    ),
  };
}

export function getGoalContributionTotal(goal: Goal, month: string) {
  return goal.contributions.reduce(
    (sum, entry) => sum + (entry.date.startsWith(month) ? entry.amount : 0),
    0
  );
}

export function getMonthlyGoalContributions(goals: readonly Goal[], month: string) {
  return goals.reduce((sum, goal) => sum + getGoalContributionTotal(goal, month), 0);
}

export function getGoalReachedDate(goal: Goal) {
  const changes = [
    ...goal.contributions,
    ...(goal.movements ?? [])
      .filter((movement) => !movement.toPocketId)
      .map(({ date, amount }) => ({ date, amount: -amount })),
  ].sort((first, second) => first.date.localeCompare(second.date));
  let saved = 0;
  let reached: string | null = null;
  for (const change of changes) {
    saved += change.amount;
    reached = saved >= goal.targetAmount ? (reached ?? change.date) : null;
  }
  return reached;
}

export function getPocketSavings(
  pocket: { id: string; balance?: number | null; reservedSavings?: number },
  goals: readonly Goal[]
) {
  const linked = goals.reduce((sum, goal) => sum + getGoalPocketAmount(goal, pocket.id), 0);
  const reserved = (pocket.reservedSavings ?? 0) + linked;
  const available = pocket.balance == null ? null : Math.max(0, pocket.balance - reserved);
  return { reserved, linked, available };
}

export function applyGoalFundMovement(
  goals: readonly Goal[],
  movement: GoalFundMovement,
  getAvailable: (goal: Goal, pocketId: string, date: string) => number = getGoalPocketAmount
): readonly Goal[] {
  if (movement.amount <= 0) return goals;

  let remaining = movement.amount;
  return goals.map((goal) => {
    const amount = Math.min(remaining, getAvailable(goal, movement.fromPocketId, movement.date));
    if (amount <= 0) return goal;

    remaining -= amount;
    return { ...goal, movements: [{ ...movement, amount }, ...(goal.movements ?? [])] };
  });
}

export function getGoalContributionAmount(
  remaining: number,
  deadline: string | null,
  today: string,
  period: GoalContributionPeriod
) {
  if (remaining <= 0 || !deadline || deadline < today) return null;

  if (period === "monthly") {
    const [currentYear, currentMonth] = today.split("-").map(Number);
    const [targetYear, targetMonth] = deadline.split("-").map(Number);
    // The current month and the deadline month are both available for a contribution.
    const months = (targetYear - currentYear) * 12 + targetMonth - currentMonth + 1;
    return Math.ceil(remaining / months);
  }

  const start = Date.parse(`${today}T00:00:00Z`);
  const end = Date.parse(`${deadline}T00:00:00Z`);
  const days = (end - start) / 86_400_000 + 1;
  const periods = period === "weekly" ? Math.ceil(days / 7) : days;
  return Math.ceil(remaining / periods);
}

export function getGoalBudgetPlan(remaining: number, monthlyBudget: number) {
  if (
    !Number.isSafeInteger(remaining) ||
    remaining <= 0 ||
    !Number.isSafeInteger(monthlyBudget) ||
    monthlyBudget <= 0
  ) {
    return null;
  }
  return {
    monthlyAmount: Math.min(remaining, monthlyBudget),
    months: Math.ceil(remaining / monthlyBudget),
  };
}

export function getGoalProgress(
  targetAmount: number,
  savedAmount: number,
  deadline: string | null,
  today: string
) {
  const remaining = Math.max(0, targetAmount - savedAmount);
  const isComplete = remaining === 0;
  const overdue = !isComplete && deadline !== null && deadline < today;
  const percent = Math.min(100, Math.floor((savedAmount / targetAmount) * 100));
  const monthlyAmount = getGoalContributionAmount(remaining, deadline, today, "monthly");

  return { remaining, isComplete, overdue, percent, monthlyAmount };
}
