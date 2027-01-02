import {
  ConflictException,
  DatabaseException,
  ValidationException,
  withException,
} from "@/core/errors";
import { withOwnedProfileTransaction } from "@/core/storage/database";
import { updateBudgetPeriodMethod } from "@/core/storage/budget-period";
import { currentBudgetMonth } from "@/core/utils/date";
import { isBudgetingPersonaId } from "@/shared/types/budgeting-persona";
import { buildMonthlyPlan, validMonthlyPlan } from "@/features/budget/domain/usecases/monthly-plan";
import {
  readBudgetPeriodRows,
  readBudgetProfile,
  writeBudgetPeriod,
} from "@/features/budget/data/datasources/budget-period-datasource";
import { toBudgetPeriods } from "@/features/budget/data/models/budget-period-model";
import { readPocketRows } from "@/features/pockets/data/datasources/pocket-datasource";
import { toPocketEntity } from "@/features/pockets/data/models/pocket-model";
import type {
  FinanceRepository,
  FinanceSession,
} from "../../domain/repositories/finance-repository";
import { readFinanceRows, writeFinanceRows } from "../datasources/finance-datasource";
import {
  toAdjustments,
  toContribution,
  toGoal,
  toMovement,
  toTransaction,
} from "../models/finance-model";

export async function openFinanceState(userId: string): Promise<FinanceSession> {
  return withException(
    async () => {
      const state = await withOwnedProfileTransaction(userId, async (context) => {
        const { sequences, transactions, adjustments, goals, contributions, movements } =
          await readFinanceRows(context);
        if (
          !Number.isSafeInteger(sequences.transactionSequence) ||
          sequences.transactionSequence < 1 ||
          !Number.isSafeInteger(sequences.goalSequence) ||
          sequences.goalSequence < 1
        )
          throw new DatabaseException("invalid-stored-finance-sequence");
        const pockets = (await readPocketRows(context)).map(toPocketEntity);
        const budgetPeriods = toBudgetPeriods(await readBudgetPeriodRows(context));
        const budgetMonth = currentBudgetMonth();
        const { method, activeKeys } = await readBudgetProfile(context);
        if (isBudgetingPersonaId(method)) {
          const currentPeriod = budgetPeriods[budgetMonth];
          if (!currentPeriod) {
            const plan = buildMonthlyPlan(budgetPeriods, budgetMonth, method, activeKeys);
            if (plan) {
              await writeBudgetPeriod(context, plan);
              budgetPeriods[budgetMonth] = plan;
            }
          } else if (currentPeriod.method !== method) {
            // Earlier app versions stored method changes only on the profile.
            if (await updateBudgetPeriodMethod(context, budgetMonth, method)) {
              budgetPeriods[budgetMonth] = {
                ...currentPeriod,
                method,
                useTemplateForNextPeriod: true,
              };
            }
          }
        }
        return {
          ...sequences,
          transactions: transactions.map(toTransaction),
          transactionAdjustments: toAdjustments(adjustments),
          goals: goals.map((goal) =>
            toGoal(
              goal,
              contributions.filter((row) => row.goalId === goal.id).map(toContribution),
              movements.filter((row) => row.goalId === goal.id).map(toMovement)
            )
          ),
          pockets: Object.fromEntries(pockets.map((pocket) => [pocket.id, pocket])),
          budgetPeriods,
          budgetMonth,
        };
      });
      return {
        state,
        save: (next, previous) =>
          withException(
            () =>
              withOwnedProfileTransaction(userId, async (context) => {
                const currentMonth = currentBudgetMonth();
                const previousTransactions = new Map(
                  previous.transactions.map((record) => [record.id, record])
                );
                for (const record of next.transactions) {
                  if (record.type !== "expense" || record === previousTransactions.get(record.id))
                    continue;
                  if (!record.categoryId) throw new ValidationException("invalid-budget-category");
                  const month = record.date.slice(0, 7);
                  const category = await context.database.getFirstAsync<{ hasLimit: 0 | 1 }>(
                    `SELECT EXISTS (
                       SELECT 1 FROM budget_limits limits
                       JOIN budget_periods period ON period.user_id=limits.user_id AND period.id=limits.budget_period_id
                       WHERE limits.user_id=category.user_id AND limits.category_id=category.id AND period.month_start=?
                     ) AS hasLimit
                     FROM budget_categories category WHERE category.user_id=? AND category.category_key=?`,
                    month + "-01",
                    userId,
                    record.categoryId
                  );
                  if (!category) throw new ValidationException("invalid-budget-category");
                  if (month >= currentMonth && !category.hasLimit)
                    throw new ConflictException("budget-period-missing");
                }
                for (const [month, plan] of Object.entries(next.budgetPeriods)) {
                  const prior = previous.budgetPeriods[month];
                  if (plan === prior) continue;
                  if (
                    month !== currentMonth ||
                    plan.month !== month ||
                    !validMonthlyPlan(plan) ||
                    (prior &&
                      (prior.method !== plan.method ||
                        Object.keys(prior.allocations).some(
                          (key) => !Object.hasOwn(plan.allocations, key)
                        )))
                  )
                    throw new ValidationException("invalid-budget-allocation");
                  if (!prior) {
                    const { method } = await readBudgetProfile(context);
                    if (method !== plan.method)
                      throw new ConflictException("budget-method-changed");
                  }
                  await writeBudgetPeriod(context, plan, prior);
                }
                await writeFinanceRows(context, next, previous);
              }),
            (cause) => new DatabaseException("finance-save-failed", undefined, cause)
          ),
      };
    },
    (cause) => new DatabaseException("finance-load-failed", undefined, cause)
  );
}

export const financeRepositoryImpl = { openFinanceState } satisfies FinanceRepository;
