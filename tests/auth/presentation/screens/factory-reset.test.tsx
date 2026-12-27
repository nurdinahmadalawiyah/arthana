import { act, fireEvent, screen, testRouter } from "expo-router/testing-library";
import { DeviceEventEmitter, Platform } from "react-native";
import { useUniwind } from "uniwind";
import { ConflictException, DatabaseException, StorageException } from "@/core/errors";
import i18n from "@/core/i18n";
import { clearAppPreferences } from "@/core/storage/secureStorage";
import { completeOnboardingSession } from "@/features/auth/presentation/controllers/session-controller";
import { hydrateProfile } from "@/features/auth/presentation/services/session-profile-lifecycle";
import { countOwnedRows, inspector, seedFinance } from "../../data/sqlite-fixture";
import {
  button,
  finishLoading,
  google,
  guest,
  linked,
  online,
  openApp,
  press,
  profiles,
  toast,
} from "./app";

jest.mock("expo-sqlite", () => jest.requireActual("../../data/sqlite-fixture").sqlite);

afterAll(() => inspector.close());

const reset = "Reset pabrik";
const confirm = "Hapus data";
const input = () => screen.getByLabelText("Ketik RESET untuk konfirmasi");
const enter = (value: string) => fireEvent.changeText(input(), value);
const cancel = () => fireEvent.press(screen.getByText("Batal"));

test.each(["android", "ios"] as const)(
  "Reset dialog reserves keyboard space on %s and releases it on hide",
  async (os) => {
    jest.replaceProperty(Platform, "OS", os);
    await openApp("/settings", guest);
    await press(reset);
    const viewport = screen.getByTestId("dialog-panel").parent?.parent;
    if (!viewport) throw new Error("Missing keyboard-aware dialog viewport");
    await fireEvent(viewport, "layout", {
      persist: jest.fn(),
      nativeEvent: { layout: { x: 0, y: 20, width: 360, height: 760 } },
    });
    const eventPrefix = os === "ios" ? "keyboardWill" : "keyboardDid";
    await act(async () => {
      DeviceEventEmitter.emit(eventPrefix + "Show", {
        duration: 0,
        endCoordinates: { height: 300, screenY: 500, width: 360, screenX: 0 },
      });
    });
    expect(viewport).toHaveStyle({ paddingBottom: 280 });
    await act(async () => {
      DeviceEventEmitter.emit(eventPrefix + "Hide");
    });
    expect(viewport).toHaveStyle({ paddingBottom: 0 });
  }
);

test("Only exact RESET reveals and enables the small delete button, editing hides it again", async () => {
  await openApp("/settings", guest);
  expect(screen.queryByText("Reset pabrik Arthana?")).toBeNull();
  await press(reset);
  expect(screen.getByText("Reset pabrik Arthana?")).toBeOnTheScreen();
  expect(input()).toHaveProp("autoCorrect", false);
  expect(input()).toHaveProp("autoCapitalize", "characters");
  const hiddenButton = screen.getByRole("button", { name: confirm, includeHiddenElements: true });
  expect(hiddenButton).toBeDisabled();
  expect(hiddenButton.parent).toHaveStyle({
    flexGrow: 0,
    opacity: 0,
    marginStart: 0,
    pointerEvents: "none",
  });
  for (const value of ["", "RESE", "reset", "Reset", " RESET", "RESET ", "RESET!"]) {
    await enter(value);
    expect(screen.queryByRole("button", { name: confirm })).toBeNull();
  }
  await enter("RESET");
  expect(button(confirm)).toBeEnabled();
  expect(button(confirm)).toHaveProp("size", "sm");
  expect(button(confirm).parent).toHaveStyle({
    flexGrow: 1,
    opacity: 1,
    marginStart: 12,
    pointerEvents: "auto",
  });
  await fireEvent(input(), "submitEditing");
  await enter("RESE");
  expect(screen.queryByRole("button", { name: confirm })).toBeNull();
  expect(clearAppPreferences).not.toHaveBeenCalled();
  expect(profiles.deleteLocalProfile).not.toHaveBeenCalled();
});

test("Cancelling an armed reset clears the field on reopen", async () => {
  await openApp("/settings", guest);
  await press(reset);
  await enter("RESET");
  await cancel();
  expect(screen.queryByText("Reset pabrik Arthana?")).toBeNull();
  expect(profiles.deleteLocalProfile).not.toHaveBeenCalled();
  await press(reset);
  expect(input()).toHaveDisplayValue("");
  expect(screen.queryByRole("button", { name: confirm })).toBeNull();
});

test("Deletion disables input and cancel, ignores duplicate presses and returns to Welcome", async () => {
  const deletion = Promise.withResolvers<void>();
  profiles.deleteLocalProfile.mockReturnValueOnce(deletion.promise);
  await openApp("/settings", guest);
  await press(reset);
  await enter("RESET");
  await press(confirm);
  expect(button("Sedang menghapus data")).toBeBusy();
  expect(input()).toHaveProp("editable", false);
  expect(screen.getByText("Batal").parent).toBeDisabled();
  await cancel();
  await press("Sedang menghapus data");
  expect(profiles.deleteLocalProfile).toHaveBeenCalledTimes(1);
  expect(profiles.deleteLocalProfile).toHaveBeenCalledWith(guest.id);
  await act(async () => deletion.resolve());
  await finishLoading();
  expect(screen).toHavePathname("/welcome");
  expect(button("Mulai pengaturan keuangan")).toBeEnabled();
  expect(google.signOut).not.toHaveBeenCalled();
});

test.each([
  {
    failure: new DatabaseException("delete-failed"),
    title: "Reset pabrik belum selesai. Coba lagi.",
  },
  {
    failure: new ConflictException("session-operation-in-progress"),
    title: "Masih memproses sesi kamu. Tunggu sebentar, ya.",
  },
])(
  "A rejected reset closes the dialog, reports $title and keeps the profile",
  async ({ failure, title }) => {
    profiles.deleteLocalProfile.mockRejectedValueOnce(failure);
    await openApp("/settings", linked, online);
    await press(reset);
    await enter("RESET");
    await press(confirm);
    expect(screen.queryByText("Reset pabrik Arthana?")).toBeNull();
    expect(toast.show).toHaveBeenCalledWith({ variant: "danger", title });
    expect(google.signOut).not.toHaveBeenCalled();
    expect(screen.getByText("Nara")).toBeOnTheScreen();
    await press(reset);
    expect(input()).toHaveDisplayValue("");
  }
);

test("Preference failure prevents deletion even with valid confirmation", async () => {
  jest
    .mocked(clearAppPreferences)
    .mockRejectedValueOnce(new StorageException("clear-preferences-failed"));
  await openApp("/settings", guest);
  await press(reset);
  await enter("RESET");
  await press(confirm);
  expect(profiles.deleteLocalProfile).not.toHaveBeenCalled();
  expect(screen).toHavePathname("/settings");
  expect(toast.show).toHaveBeenCalledWith({
    variant: "danger",
    title: "Reset pabrik belum selesai. Coba lagi.",
  });
});

test("English reset uses the same keyword and warns about Google sign-out after local deletion", async () => {
  await i18n.changeLanguage("en");
  jest.mocked(useUniwind).mockReturnValue({ theme: "dark", hasAdaptiveThemes: false });
  google.signOut.mockRejectedValueOnce(new Error("offline"));
  await openApp("/settings", linked, online);
  await press("Factory reset");
  await fireEvent.changeText(screen.getByLabelText("Type RESET to confirm"), "RESET");
  await press("Delete data");
  await finishLoading();
  expect(screen).toHavePathname("/welcome");
  expect(toast.show).toHaveBeenCalledWith({
    variant: "warning",
    title: "Your Arthana data was deleted, but Google sign-out could not finish.",
  });
});

test("Guest transaction survives cancel, then a confirmed reset clears SQLite and restarts onboarding", async () => {
  const { localProfileRepositoryImpl: db } = jest.requireActual<
    typeof import("@/features/auth/data/repositories/local-profile-repository-impl")
  >("@/features/auth/data/repositories/local-profile-repository-impl");
  profiles.getLocalProfile.mockImplementationOnce(db.getLocalProfile);
  profiles.saveGuestProfile.mockImplementationOnce(db.saveGuestProfile);
  profiles.deleteLocalProfile.mockImplementationOnce(db.deleteLocalProfile);
  const hydration = Promise.withResolvers<void>();
  jest.mocked(hydrateProfile).mockReturnValueOnce(hydration.promise);
  await openApp();
  await press("Mulai pengaturan keuangan");
  await fireEvent.changeText(screen.getByLabelText("Nama panggilan"), "Nara");
  await press("Lanjut");
  await act(async () => hydration.resolve());
  await finishLoading();
  expect(screen).toHavePathname("/quiz-intro");
  const profile = await db.getLocalProfile();
  if (!profile) throw new Error("Guest profile missing");
  // Skip the budgeting quiz, but persist the actual setup and transaction before opening Settings.
  seedFinance(profile.id);
  await db.setActiveMethod("method");
  profiles.getLocalProfile.mockImplementationOnce(db.getLocalProfile);
  await act(async () => completeOnboardingSession(profile.id));
  await testRouter.push("/settings");
  const before = countOwnedRows();
  expect(before.transactions).toBe(1);
  await press(reset);
  await enter("RESET");
  await cancel();
  expect(countOwnedRows()).toEqual(before);
  await press(reset);
  await enter("RESET");
  await press(confirm);
  await finishLoading();
  expect(screen).toHavePathname("/welcome");
  expect(await db.getLocalProfile()).toBeNull();
  expect(testRouter.canGoBack()).toBe(false);
  expect(Object.values(countOwnedRows()).every((count) => count === 0)).toBe(true);
  await press("Mulai pengaturan keuangan");
  expect(screen.getByLabelText("Nama panggilan")).toHaveDisplayValue("");
});
