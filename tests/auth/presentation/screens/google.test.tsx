import { act, fireEvent, screen, testRouter } from "expo-router/testing-library";
import { ConfigurationException, NetworkException } from "@/core/errors";
import { button, google, guest, identity, linked, openApp, press, profiles, toast } from "./app";

const signIn = "Masuk dengan akun Google";
const connect = "Hubungkan Google";
const reconnect = "Hubungkan ulang Google";

test("Google picker blocks a second sign-in and Guest until cancellation", async () => {
  const picker = Promise.withResolvers<null>();
  google.signIn.mockReturnValueOnce(picker.promise);
  await openApp("/auth");
  await press(signIn);
  expect(button(signIn)).toBeBusy();
  expect(button("Lanjut tanpa akun Google")).toBeDisabled();
  await press(signIn);
  await act(async () => picker.resolve(null));
  expect(google.signIn).toHaveBeenCalledTimes(1);
  expect(profiles.connectGoogle).not.toHaveBeenCalled();
  expect(toast.show).not.toHaveBeenCalled();
  expect(button(signIn)).toBeEnabled();
  expect(screen).toHavePathname("/auth");
});

test("First Google sign-in starts onboarding without asking to merge a Guest", async () => {
  profiles.connectGoogle.mockResolvedValueOnce({ ...linked, onboarded: false });
  await openApp("/auth");
  await press(signIn);
  expect(profiles.connectGoogle).toHaveBeenCalledWith(identity.uid, identity.displayName);
  expect(screen.queryByText("Hubungkan akun Google?")).toBeNull();
  expect(screen).toHavePathname("/quiz-intro");
});

test.each([
  [
    new NetworkException("network-unavailable"),
    "Koneksi lagi bermasalah. Periksa internetmu lalu coba lagi.",
  ],
  [
    new ConfigurationException("google-sdk-unavailable"),
    "Google Sign-In belum siap di build ini. Kamu tetap bisa lanjut tanpa akun.",
  ],
])(
  "Google failure shows an actionable message and still allows Guest (%s)",
  async (error, title) => {
    google.signIn.mockRejectedValueOnce(error);
    await openApp("/auth");
    await press(signIn);
    expect(toast.show).toHaveBeenCalledWith(expect.objectContaining({ variant: "danger", title }));
    await press("Lanjut tanpa akun Google");
    expect(screen.getByLabelText("Nama panggilan")).toBeOnTheScreen();
  }
);

test.each([
  { origin: "profile", action: connect },
  { origin: "settings", action: "Backup data" },
])(
  "Deferring connection goes back to $origin without starting sign-in",
  async ({ origin, action }) => {
    await openApp("/" + origin, guest);
    await press(action);
    expect(screen).toHavePathnameWithParams("/auth?from=" + origin);
    expect(screen.queryByText("Lanjut tanpa akun")).toBeNull();
    expect(button(connect)).toBeEnabled();
    await press("Nanti aja");
    expect(screen).toHavePathname("/" + origin);
    expect(google.signIn).not.toHaveBeenCalled();
  }
);

test("Linking an existing Guest requires approval, blocks back during commit and updates Profile", async () => {
  const commit = Promise.withResolvers<typeof linked>();
  profiles.connectGoogle.mockReturnValueOnce(commit.promise);
  await openApp("/", guest);
  await testRouter.push("/profile");
  await press(connect);
  await press(connect);
  expect(screen.getByText(/Hubungkan nara@example\.test ke profil lokal/)).toBeOnTheScreen();
  expect(profiles.connectGoogle).not.toHaveBeenCalled();
  expect(button("Lanjut")).toHaveProp("size", "sm");
  await press("Lanjut");
  expect(profiles.connectGoogle).toHaveBeenCalledTimes(1);
  expect(button("Nanti aja")).toBeDisabled();
  await testRouter.back("/auth?from=profile");
  await act(async () => commit.resolve(linked));
  expect(screen).toHavePathname("/profile");
  expect(screen.getByText("Nara")).toBeOnTheScreen();
  expect(screen.getByText(identity.email)).toBeOnTheScreen();
  expect(screen.queryByText(connect)).toBeNull();
});

test.each([
  { email: null, displayName: "Nara Google", expected: "Nara Google" },
  { email: null, displayName: null, expected: "Google" },
])(
  "Link dialog falls back to $expected and cancel discards the temporary identity",
  async ({ email, displayName, expected }) => {
    google.signIn.mockResolvedValueOnce({ ...identity, email, displayName });
    await openApp("/auth", guest);
    await press(signIn);
    expect(
      screen.getByText(new RegExp("Hubungkan " + expected + " ke profil lokal"))
    ).toBeOnTheScreen();
    await fireEvent.press(screen.getByText("Batal"));
    expect(screen.queryByText("Hubungkan akun Google?")).toBeNull();
    expect(google.signOut).toHaveBeenCalledTimes(1);
    expect(profiles.connectGoogle).not.toHaveBeenCalled();
    expect(button(signIn)).toBeEnabled();
  }
);

test("Going back while choosing an account discards a late sign-in result", async () => {
  const picker = Promise.withResolvers<typeof identity>();
  google.signIn.mockReturnValueOnce(picker.promise);
  await openApp("/profile", guest);
  await press(connect);
  await press(connect);
  await press("Kembali ke halaman sebelumnya");
  expect(screen).toHavePathname("/profile");
  await act(async () => picker.resolve(identity));
  expect(profiles.connectGoogle).not.toHaveBeenCalled();
  expect(google.signOut).toHaveBeenCalledTimes(1);
  expect(button(connect)).toBeEnabled();
});

test("Leaving an open confirmation cancels linking and warns if Google cleanup fails", async () => {
  google.signOut.mockRejectedValueOnce(new NetworkException("offline"));
  await openApp("/profile", guest);
  await press(connect);
  await press(connect);
  expect(screen.getByText("Hubungkan akun Google?")).toBeOnTheScreen();
  await testRouter.back("/profile");
  expect(profiles.connectGoogle).not.toHaveBeenCalled();
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({
      variant: "warning",
      title:
        "Sesi Google belum berhasil ditutup. Coba sambungkan atau putuskan kembali dari Profil.",
    })
  );
  expect(button("Putuskan koneksi Google")).toBeEnabled();
});

test("Reconnect rejects a different Google account and accepts the previously linked one", async () => {
  google.signIn.mockResolvedValueOnce({ ...identity, uid: "another-account" });
  await openApp("/", linked, { status: "unavailable" });
  await testRouter.push("/settings");
  await press("Kunci aplikasi");
  await press(reconnect);
  expect(toast.show).toHaveBeenCalledWith(
    expect.objectContaining({
      variant: "danger",
      title: "Profil ini sudah terhubung ke akun Google lain. Putuskan koneksinya dulu.",
    })
  );
  expect(profiles.connectGoogle).not.toHaveBeenCalled();
  await press(reconnect);
  expect(profiles.connectGoogle).toHaveBeenCalledTimes(1);
  expect(screen).toHavePathname("/settings");
  await press("Kunci aplikasi");
  expect(screen).toHavePathname("/app-lock-preview");
});
