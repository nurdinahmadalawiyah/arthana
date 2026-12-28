import { resetLanguagePreference } from "@/core/i18n/language-preferences";
import { resetThemeMode } from "@/core/theme/themePreferences";
import { resetDashboardPattern } from "@/core/theme/dashboard-pattern";
import { resetTabBarVariant } from "@/shared/components/layout/tabBarVariantStore";
import { restoreProfilePersona } from "@/core/theme/profile-persona";
import { clearFinancialState, hydrateFinancialState } from "@/features/finance/presentation";
import { useNotificationPreviewStore } from "@/features/notifications/presentation/store/notification-preview-store";
import { clearExpenseSubcategories } from "@/features/transactions/presentation/expense-subcategory-api";
import type { LocalProfileEntity } from "../../domain/entities/local-profile-entity";

export function clearProfileCaches() {
  clearFinancialState();
  clearExpenseSubcategories();
  useNotificationPreviewStore.setState(useNotificationPreviewStore.getInitialState());
  restoreProfilePersona(null);
}

export async function resetAppPreferences() {
  resetThemeMode();
  resetDashboardPattern();
  await Promise.all([resetTabBarVariant(), resetLanguagePreference()]);
}

export async function hydrateProfile(profile: LocalProfileEntity, resetCaches: boolean) {
  if (resetCaches) clearProfileCaches();
  await hydrateFinancialState(profile.id);
  restoreProfilePersona(profile.methodId);
}
