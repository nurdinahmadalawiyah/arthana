import i18n, { initialLanguage } from "@/core/i18n";
import { resetThemeMode } from "@/core/theme/themePreferences";
import { resetTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import { restoreProfilePersona } from "@/features/quiz/presentation/store/profile-persona";
import {
  clearFinancialState,
  hydrateFinancialState,
} from "@/features/finance/presentation/store/finance-store";
import { useNotificationPreviewStore } from "@/features/notifications/presentation/store/notification-preview-store";
import { clearExpenseSubcategories } from "@/features/transactions/presentation/store/expenseSubcategoryStore";
import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";

export function clearProfileCaches() {
  clearFinancialState();
  clearExpenseSubcategories();
  useNotificationPreviewStore.setState(useNotificationPreviewStore.getInitialState());
  restoreProfilePersona(null);
}

export async function resetAppPreferences() {
  resetThemeMode();
  await Promise.all([resetTabBarVariant(), i18n.changeLanguage(initialLanguage)]);
}

export async function hydrateProfile(profile: LocalProfileEntity, resetCaches: boolean) {
  if (resetCaches) clearProfileCaches();
  await hydrateFinancialState(profile.id);
  restoreProfilePersona(profile.methodId);
}
