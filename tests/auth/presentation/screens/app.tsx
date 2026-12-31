import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import { Slot } from "expo-router";
import { getLocales } from "expo-localization";
import { useUniwind } from "uniwind";
import { Text } from "react-native";
import i18n from "@/core/i18n";
import { googleAuthRepositoryImpl } from "@/features/auth/data/repositories/google-auth-repository-impl";
import { localProfileRepositoryImpl } from "@/features/auth/data/repositories/local-profile-repository-impl";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";
import type { GoogleIdentityObservation } from "@/features/auth/domain/entities/google-identity-entity";
import { useSessionStore } from "@/features/auth/presentation/store/session-store";
import { hydrateProfile } from "@/features/auth/presentation/services/session-profile-lifecycle";
import RootLayout from "../../../../app/_layout";
import IndexRoute from "../../../../app/index";
import WelcomeRoute from "../../../../app/(onboarding)/welcome";
import AuthRoute from "../../../../app/(onboarding)/auth";
import QuizIntroRoute from "../../../../app/(onboarding)/quiz-intro";
import ProfileRoute from "../../../../app/profile";
import SettingsRoute from "../../../../app/settings";
import BackupRoute from "../../../../app/backup";

export const profiles = jest.mocked(localProfileRepositoryImpl);
export const google = jest.mocked(googleAuthRepositoryImpl);
export const identity = {
  uid: "account-1",
  email: "nara@example.test",
  displayName: "Nara Google",
  photoUrl: null,
};
export const guest = {
  id: "local-1",
  displayName: "Nara",
  methodId: null,
  firebaseUid: null,
  useGoogleGreetingName: false,
  onboarded: true,
};
export const linked = { ...guest, firebaseUid: identity.uid };
export const online = { status: "available", identity } as const;
export { mockToast as toast } from "../../../jest-setup";

const placeholder = () => null;
const routes = {
  _layout: RootLayout,
  index: IndexRoute,
  "(onboarding)/welcome/index": WelcomeRoute,
  "(onboarding)/auth/index": AuthRoute,
  "(onboarding)/quiz-intro/index": QuizIntroRoute,
  "(onboarding)/quiz/index": placeholder,
  "(onboarding)/quiz-loading/index": placeholder,
  "(onboarding)/reveal/index": placeholder,
  "(onboarding)/income-setup/index": placeholder,
  "(onboarding)/budget-preview/index": placeholder,
  "(onboarding)/cash-setup/index": placeholder,
  "(onboarding)/target-setup/index": placeholder,
  "(onboarding)/setup-complete/index": placeholder,
  "(tabs)/_layout": Slot,
  "(tabs)/dashboard": () => <Text>Dashboard</Text>,
  "profile/index": ProfileRoute,
  "settings/index": SettingsRoute,
  "backup/index": BackupRoute,
  "budget/index": placeholder,
  "app-lock-preview/index": placeholder,
  "notifications/index": placeholder,
  "achievements/index": placeholder,
  "pockets/index": placeholder,
  "pocket/[id]/index": placeholder,
  "category/[id]/index": placeholder,
  "transaction/[id]/index": placeholder,
  "add-transaction/index": placeholder,
  "goal/[id]/index": placeholder,
};

export function setDeviceLanguage(language: "id" | "en") {
  jest.mocked(getLocales).mockReturnValue([{ ...getLocales()[0], languageCode: language }]);
}

beforeEach(async () => {
  useSessionStore.setState(useSessionStore.getInitialState(), true);
  setDeviceLanguage("id");
  await i18n.changeLanguage("id");
  jest.mocked(useUniwind).mockReturnValue({ theme: "light", hasAdaptiveThemes: false });
  google.signOut.mockResolvedValue(undefined);
  google.getCurrentIdentity.mockResolvedValue(identity);
  google.signIn.mockResolvedValue(identity);
  profiles.disconnectGoogle.mockResolvedValue(guest);
  profiles.connectGoogle.mockResolvedValue(linked);
  profiles.deleteLocalProfile.mockResolvedValue(undefined);
  profiles.saveGuestProfile.mockImplementation(async (displayName) => ({
    ...guest,
    displayName,
    onboarded: false,
  }));
  jest.mocked(hydrateProfile).mockResolvedValue(undefined);
});

export async function openApp(
  initialUrl = "/",
  profile: LocalProfileEntity | null = null,
  observation: GoogleIdentityObservation = { status: "available", identity: null },
  routeOverrides: Record<string, React.ComponentType> = {}
) {
  profiles.getLocalProfile.mockResolvedValue(profile);
  google.subscribe.mockImplementation((listener) => {
    listener(observation);
    return () => {};
  });
  return renderRouter({ ...routes, ...routeOverrides }, { initialUrl });
}

export function button(name: string) {
  return screen.getByRole("button", { name });
}

export async function press(name: string) {
  await fireEvent.press(button(name));
}

export async function finishLoading() {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(2000);
  });
}
