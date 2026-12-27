import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { ConflictException, DatabaseException } from "@/core/errors";
import type { LocalProfileModel } from "@/features/auth/data/models/local-profile-model";

const sampleRow: LocalProfileModel = {
  id: "local-1",
  display_name: "Nara",
  active_method_id: "method-1",
  firebase_uid: "uid-1",
  use_google_greeting_name: 0,
  onboarded: 1,
};

const fakeSource = {
  getLocalProfile: mock.fn(async (): Promise<LocalProfileModel | null> => sampleRow),
  saveGuestProfile: mock.fn(async (): Promise<LocalProfileModel> => sampleRow),
  updateGreetingName: mock.fn(async (): Promise<LocalProfileModel> => sampleRow),
  connectGoogle: mock.fn(async (): Promise<LocalProfileModel> => sampleRow),
  disconnectGoogle: mock.fn(async (): Promise<LocalProfileModel> => ({
    ...sampleRow,
    firebase_uid: null,
    use_google_greeting_name: 0,
  })),
  deleteLocalProfile: mock.fn(async () => {}),
  setActiveMethod: mock.fn(async () => {}),
};

mock.module(
  new URL(
    "../../../../src/features/auth/data/datasources/sqlite-profile-datasource.ts",
    import.meta.url
  ),
  { exports: fakeSource }
);

const { localProfileRepositoryImpl } =
  await import("@/features/auth/data/repositories/local-profile-repository-impl");

beforeEach(() => {
  Object.values(fakeSource).forEach((fn) => fn.mock.resetCalls());
});

test("localProfileRepositoryImpl maps SQLite rows to domain entities", async () => {
  assert.deepEqual(await localProfileRepositoryImpl.getLocalProfile(), {
    id: "local-1",
    displayName: "Nara",
    methodId: "method-1",
    firebaseUid: "uid-1",
    useGoogleGreetingName: false,
    onboarded: true,
  });

  fakeSource.getLocalProfile.mock.mockImplementationOnce(async () => null);
  assert.equal(await localProfileRepositoryImpl.getLocalProfile(), null);
});

test("localProfileRepositoryImpl preserves AppException and wraps unknown errors into DatabaseException", async () => {
  fakeSource.connectGoogle.mock.mockImplementationOnce(async () => {
    throw new ConflictException("profile-already-linked");
  });
  await assert.rejects(localProfileRepositoryImpl.connectGoogle("uid-2", null), {
    code: "profile-already-linked",
  });

  fakeSource.deleteLocalProfile.mock.mockImplementationOnce(async () => {
    throw new Error("sqlite busy");
  });
  await assert.rejects(
    localProfileRepositoryImpl.deleteLocalProfile("local-1"),
    (error: unknown) => {
      assert.ok(error instanceof DatabaseException);
      assert.equal(error.code, "profile-database-failed");
      return true;
    }
  );
});
