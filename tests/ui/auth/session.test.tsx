import { act, fireEvent, screen, testRouter } from "expo-router/testing-library";
import { DatabaseException } from "@/core/errors";
import {
  button,
  finishLoading,
  google,
  guest,
  identity,
  linked,
  online,
  openApp,
  press,
  profiles,
  toast,
} from "./app";

const disconnect = "Putuskan koneksi Google";
const reconnect = "Hubungkan ulang Google";

test("Failed startup blocks navigation, shows one recovery message and retries locally", async () => {
  profiles.getLocalProfile.mockRejectedValueOnce(new DatabaseException("profile-database-failed"));
  await openApp("/", guest);
  const error = "Data di perangkat belum bisa diakses. Coba lagi.";
  expect(screen.getByText(error)).toBeOnTheScreen();
  expect(screen.queryByText("Dashboard")).toBeNull();
  expect(toast.show).toHaveBeenCalledTimes(1);
  expect(toast.show).toHaveBeenCalledWith({
    id: "auth-session-recovery-error",
    variant: "danger",
    title: error,
  });
  const retry = Promise.withResolvers<typeof guest>();
  profiles.getLocalProfile.mockReturnValueOnce(retry.promise);
  await press("Coba lagi");
  expect(screen.getByRole("progressbar")).toBeOnTheScreen();
  expect(toast.hide).toHaveBeenCalledWith("auth-session-recovery-error");
  await act(async () => retry.resolve(guest));
  await finishLoading();
  expect(screen).toHavePathname("/dashboard");
  expect(profiles.getLocalProfile).toHaveBeenCalledTimes(2);
});

test("Repeated recovery failure keeps the retry option without exposing database details", async () => {
  profiles.getLocalProfile
    .mockRejectedValueOnce(new DatabaseException("profile-database-failed"))
    .mockRejectedValueOnce(new DatabaseException("multiple-local-profiles", "private diagnostic"));
  await openApp();
  await press("Coba lagi");
  await finishLoading();
  expect(screen.getByText(/Database lama memiliki lebih dari satu profil/)).toBeOnTheScreen();
  expect(screen.queryByText(/private diagnostic/)).toBeNull();
  expect(button("Coba lagi")).toBeEnabled();
  expect(toast.show).toHaveBeenCalledTimes(2);
});

test("An unnamed local profile requires a name, including after an unsuccessful save", async () => {
  profiles.saveGuestProfile
    .mockRejectedValueOnce(new DatabaseException("write-failed"))
    .mockResolvedValueOnce(guest);
  await openApp("/", { ...guest, displayName: " " });
  expect(screen.queryByRole("button", { name: "Batal" })).toBeNull();
  await fireEvent(screen.getByTestId("sheet"), "accessibilityEscape");
  expect(button("Lanjut")).toBeDisabled();
  await fireEvent.changeText(screen.getByLabelText("Nama panggilan"), " Nara ");
  await press("Lanjut");
  expect(toast.show).toHaveBeenCalledWith(expect.objectContaining({ variant: "danger" }));
  expect(screen.getByLabelText("Nama panggilan")).toHaveDisplayValue(" Nara ");
  await press("Lanjut");
  expect(profiles.saveGuestProfile).toHaveBeenCalledWith("Nara");
  expect(screen.queryByLabelText("Nama panggilan")).toBeNull();
  expect(screen).toHavePathname("/dashboard");
});

test("Verified Google hides Guest name recovery and the protected Auth screen", async () => {
  await openApp("/auth", { ...linked, displayName: null }, online);
  expect(screen).toHavePathname("/dashboard");
  expect(screen.queryByLabelText("Nama panggilan")).toBeNull();
  expect(screen.queryByText("Lanjut dengan Google")).toBeNull();
});

test.each(["/settings", "/profile", "/quiz-intro", "/dashboard"])(
  "No profile redirects %s to Welcome",
  async (path) => {
    await openApp(path);
    expect(screen).toHavePathname("/welcome");
    expect(button("Mulai pengaturan keuangan")).toBeEnabled();
  }
);

test.each(["/backup", "/app-lock-preview"])("Guest cannot open %s directly", async (path) => {
  await openApp(path, guest);
  expect(screen).toHavePathname("/dashboard");
});

test.each([
  { observation: { status: "unavailable" }, label: "Google belum tersedia" },
  { observation: { status: "checking" }, label: "Akun Google belum terverifikasi" },
  {
    observation: { status: "available", identity: { ...identity, uid: "different" } },
    label: "Akun Google perlu dihubungkan ulang",
  },
] as const)("Profile protects personal details while $label", async ({ observation, label }) => {
  await openApp("/profile", linked, observation);
  expect(screen.getByText("Nara")).toBeOnTheScreen();
  expect(screen.getByText(label)).toBeOnTheScreen();
  expect(screen.queryByText(identity.email)).toBeNull();
  expect(button(reconnect)).toBeEnabled();
  expect(button(disconnect)).toBeEnabled();
});

test("Guest profile offers connection without showing disconnect or a Google email", async () => {
  await openApp("/profile", guest);
  expect(screen.getByText("Data tersimpan di perangkat")).toBeOnTheScreen();
  expect(button("Hubungkan Google")).toBeEnabled();
  expect(screen.queryByText(disconnect)).toBeNull();
  expect(screen.queryByText(identity.email)).toBeNull();
});

test("Backup is available only while the observed account matches the link", async () => {
  await openApp("/settings", linked, online);
  await press("Backup data");
  expect(screen).toHavePathname("/backup");
  expect(screen.getByText("Google Drive")).toBeOnTheScreen();
  const [notify] = google.subscribe.mock.calls[0];
  await act(async () => notify({ status: "unavailable" }));
  expect(screen.queryByText("Google Drive")).toBeNull();
  expect(screen).not.toHavePathname("/backup");
});

test("Cancel disconnect preserves identity. Confirmation removes the email and keeps the local name", async () => {
  await openApp("/profile", linked, online);
  await press(disconnect);
  expect(screen.getByText("Putuskan koneksi Google?")).toBeOnTheScreen();
  expect(button("Putuskan")).toHaveProp("size", "sm");
  await fireEvent.press(screen.getByText("Batal"));
  expect(profiles.disconnectGoogle).not.toHaveBeenCalled();
  expect(google.signOut).not.toHaveBeenCalled();
  expect(screen.getByText(identity.email)).toBeOnTheScreen();
  await press(disconnect);
  await press("Putuskan");
  expect(profiles.disconnectGoogle).toHaveBeenCalledWith(guest.id);
  expect(google.signOut).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(identity.email)).toBeNull();
  expect(screen.getByText("Nara")).toBeOnTheScreen();
  expect(button("Hubungkan Google")).toBeEnabled();
  expect(screen.queryByText(disconnect)).toBeNull();
});

test("Disconnect write failure keeps the verified profile and shows a safe error", async () => {
  profiles.disconnectGoogle.mockRejectedValueOnce(new DatabaseException("profile-database-failed"));
  await openApp("/profile", linked, online);
  await press(disconnect);
  await press("Putuskan");
  expect(screen.getByText(identity.email)).toBeOnTheScreen();
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({
      variant: "danger",
      title: "Data di perangkat belum bisa diakses. Coba lagi.",
    })
  );
  expect(google.signOut).not.toHaveBeenCalled();
});

test("Failed Google sign-out disables Google features and allows cleanup retry from Settings", async () => {
  google.signOut.mockRejectedValueOnce(new Error("native sign-out failed"));
  await openApp("/settings", linked, online);
  await press(disconnect);
  await press("Putuskan");
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({
      variant: "warning",
      title: "Tautan di perangkat sudah diputus, tapi sesi Google belum berhasil keluar.",
    })
  );
  await press("Backup data");
  expect(screen).toHavePathname("/auth");
  await testRouter.back("/settings");
  await press(disconnect);
  await press("Putuskan");
  expect(google.signOut).toHaveBeenCalledTimes(2);
  expect(profiles.disconnectGoogle).toHaveBeenCalledTimes(1);
  expect(screen.queryByText(disconnect)).toBeNull();
});
