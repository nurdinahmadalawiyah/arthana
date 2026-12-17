import { restoreProfilePersona } from "@/features/quiz/presentation/store/profile-persona";
import {
  clearFinancialState,
  hydrateFinancialState,
} from "@/features/dashboard/presentation/store/finance-store";
import { useNotificationPreviewStore } from "@/features/notifications/presentation/store/notification-preview-store";
import { clearExpenseSubcategories } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";

export function clearProfileCaches() {
  clearFinancialState();
  clearExpenseSubcategories();
  useNotificationPreviewStore.setState(useNotificationPreviewStore.getInitialState());
  restoreProfilePersona(null);
}

export async function hydrateProfile(
  profile: LocalProfileEntity,
  previousId?: string,
  refresh = false
) {
  if (previousId !== profile.id || refresh) {
    clearProfileCaches();
    await hydrateFinancialState(profile.id);
  }
  restoreProfilePersona(profile.methodId);
}
