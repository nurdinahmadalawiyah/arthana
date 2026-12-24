import { act, fireEvent, screen } from "expo-router/testing-library";
import * as Native from "react-native";
import { DatabaseException } from "@/core/errors";
import i18n from "@/core/i18n";
import { hydrateProfile } from "@/features/auth/presentation/services/session-profile-lifecycle";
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

const nameField = () => screen.getByLabelText("Nama panggilan");

test("Welcome creates a Guest and opens the quiz", async () => {
  const hydration = Promise.withResolvers<void>();
  jest.mocked(hydrateProfile).mockReturnValueOnce(hydration.promise);
  await openApp();
  await press("Mulai pengaturan keuangan");
  await fireEvent.changeText(nameField(), "  Nara  ");
  await press("Lanjut");
  expect(screen.getByRole("progressbar")).toBeOnTheScreen();
  await act(async () => hydration.resolve());
  await finishLoading();
  expect(profiles.saveGuestProfile).toHaveBeenCalledWith("Nara");
  expect(screen).toHavePathname("/quiz-intro");
  expect(toast.show).not.toHaveBeenCalled();
});

test.each([
  { origin: "/", entry: "Mulai pengaturan keuangan" },
  { origin: "/auth", entry: "Lanjut tanpa akun Google" },
])(
  "Guest opens the quiz even when profile hydration finishes in one render from $origin",
  async ({ origin, entry }) => {
    await openApp(origin);
    await press(entry);
    await fireEvent.changeText(nameField(), "Nara");
    await press("Lanjut");
    await finishLoading();
    expect(screen).toHavePathname("/quiz-intro");
  }
);

test("Guest validates the name on both button and keyboard submit, and forgets cancelled input", async () => {
  await openApp();
  await press("Masuk");
  expect(screen).toHavePathname("/auth");
  await press("Lanjut tanpa akun Google");
  expect(nameField()).toHaveProp("maxLength", 60);
  for (const invalid of ["", "   ", "a".repeat(61)]) {
    await fireEvent.changeText(nameField(), invalid);
    expect(button("Lanjut")).toBeDisabled();
    await fireEvent(nameField(), "submitEditing");
  }
  await fireEvent.changeText(nameField(), "a".repeat(60));
  expect(button("Lanjut")).toBeEnabled();
  await press("Batal");
  expect(screen.queryByLabelText("Nama panggilan")).toBeNull();
  await press("Lanjut tanpa akun Google");
  expect(nameField()).toHaveDisplayValue("");
  expect(profiles.saveGuestProfile).not.toHaveBeenCalled();
});

test("Guest blocks repeated saves, keeps the name on failure and allows retry", async () => {
  const save = Promise.withResolvers<typeof guest>();
  profiles.saveGuestProfile.mockReturnValueOnce(save.promise);
  await openApp("/auth");
  await press("Lanjut tanpa akun Google");
  await fireEvent.changeText(nameField(), "Nara");
  await fireEvent(nameField(), "submitEditing");
  expect(button("Lanjut")).toBeBusy();
  expect(nameField()).toHaveProp("editable", false);
  await press("Lanjut");
  expect(profiles.saveGuestProfile).toHaveBeenCalledTimes(1);
  await act(async () => save.reject(new DatabaseException("profile-database-failed")));
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({
      variant: "danger",
      title: "Data di perangkat belum bisa diakses. Coba lagi.",
    })
  );
  expect(nameField()).toHaveDisplayValue("Nara");
  expect(button("Lanjut")).toBeEnabled();
  await press("Lanjut");
  expect(profiles.saveGuestProfile).toHaveBeenCalledTimes(2);
  expect(screen.queryByLabelText("Nama panggilan")).toBeNull();
});

test.each([
  { onboarded: false, path: "/quiz-intro" },
  { onboarded: true, path: "/dashboard" },
])(
  "An existing named Guest resumes at $path without overwriting the profile",
  async ({ onboarded, path }) => {
    await openApp("/auth", { ...guest, onboarded });
    await press("Lanjut tanpa akun Google");
    expect(screen).toHavePathname(path);
    expect(profiles.saveGuestProfile).not.toHaveBeenCalled();
  }
);

test("Landscape tablet shows one set of translated actions and accepts keyboard submit", async () => {
  jest
    .spyOn(Native, "useWindowDimensions")
    .mockReturnValue({ width: 1024, height: 768, scale: 2, fontScale: 1 });
  await i18n.changeLanguage("en");
  await openApp();
  await press("Sign in");
  expect(button("Sign in with your Google account")).toBeEnabled();
  await press("Continue without a Google account");
  const input = screen.getByLabelText("Preferred name");
  await fireEvent.changeText(input, "  Nara  ");
  await fireEvent(input, "submitEditing");
  expect(profiles.saveGuestProfile).toHaveBeenCalledWith("Nara");
  expect(screen).toHavePathname("/quiz-intro");
});

test.each([
  { entry: "Mulai pengaturan keuangan", profile: guest },
  { entry: "Masuk", profile: linked },
])(
  "Back from quiz intro keeps the same session when resuming with $entry",
  async ({ entry, profile }) => {
    await openApp("/", { ...profile, onboarded: false }, profile.firebaseUid ? online : undefined);
    expect(screen).toHavePathname("/quiz-intro");
    await press("Kembali ke halaman sebelumnya");
    expect(screen).toHavePathname("/welcome");
    await press(entry);
    expect(screen).toHavePathname("/quiz-intro");
    expect(profiles.saveGuestProfile).not.toHaveBeenCalled();
    expect(google.signOut).not.toHaveBeenCalled();
    expect(google.signIn).not.toHaveBeenCalled();
  }
);
