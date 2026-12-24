import assert from "node:assert/strict";
import { after, mock, test } from "node:test";
import { countOwnedRows, inspector, seedFinance, sqlite } from "./sqlite-fixture";

mock.module("expo-sqlite", { exports: sqlite });
mock.module(new URL("../../src/core/logger/logger.ts", import.meta.url), {
  exports: { log: { info: () => {}, error: () => {} } },
});

const { localProfileRepositoryImpl: profiles } =
  await import("@/features/auth/data/repositories/local-profile-repository-impl");

after(() => {
  if (inspector.isOpen) inspector.close();
});

test("SQLite profile lifecycle preserves ownership and resets atomically", async (context) => {
  assert.equal(await profiles.getLocalProfile(), null);
  const guest = await profiles.saveGuestProfile("Nara");

  await context.test(
    "Guest reuses the local UUID and derives onboarding from stored setup",
    async () => {
      assert.equal(guest.firebaseUid, null);
      assert.equal(guest.onboarded, false);
      assert.deepEqual(await profiles.saveGuestProfile("Nara"), guest);
      seedFinance(guest.id);
      await profiles.setActiveMethod("method");
      assert.deepEqual(await profiles.getLocalProfile(), {
        ...guest,
        methodId: "method",
        onboarded: true,
      });
    }
  );

  const setup = await profiles.getLocalProfile();
  assert.ok(setup?.onboarded);
  const populated = countOwnedRows();
  assert.ok(Object.values(populated).every((count) => typeof count === "number" && count > 0));

  await context.test(
    "Google link and unlink preserve setup, nickname, and finance rows",
    async () => {
      const linked = await profiles.connectGoogle("google-user", "Google display name");
      assert.deepEqual(linked, { ...setup, firebaseUid: "google-user" });
      await assert.rejects(profiles.connectGoogle("other-user", null), {
        code: "profile-already-linked",
      });
      assert.deepEqual(await profiles.getLocalProfile(), linked);

      assert.deepEqual(await profiles.disconnectGoogle(guest.id), setup);
      const identity = inspector
        .prepare("SELECT firebase_uid, firebase_linked_at FROM users WHERE id=?")
        .get(guest.id);
      assert.equal(identity?.firebase_uid, null);
      assert.equal(identity?.firebase_linked_at, null);
      assert.deepEqual(countOwnedRows(), populated);
    }
  );

  await context.test(
    "Reset rejects a stale profile ID and rolls back a failed deletion",
    async () => {
      await assert.rejects(profiles.deleteLocalProfile("stale-profile"), {
        code: "active-profile-changed",
      });
      inspector.exec(`
      CREATE TRIGGER reject_profile_delete BEFORE DELETE ON users
      BEGIN SELECT RAISE(ABORT, 'Forced test failure'); END;
    `);
      try {
        await assert.rejects(profiles.deleteLocalProfile(guest.id), {
          code: "profile-database-failed",
        });
      } finally {
        inspector.exec("DROP TRIGGER reject_profile_delete");
      }
      assert.deepEqual(await profiles.getLocalProfile(), setup);
      assert.deepEqual(countOwnedRows(), populated);
    }
  );

  await context.test("Reset clears all profile tables and allows a fresh onboarding", async () => {
    await profiles.deleteLocalProfile(guest.id);
    assert.equal(await profiles.getLocalProfile(), null);
    assert.ok(Object.values(countOwnedRows()).every((count) => count === 0));
    assert.deepEqual(inspector.prepare("PRAGMA foreign_key_check").all(), []);

    const replacement = await profiles.saveGuestProfile("New Guest");
    assert.notEqual(replacement.id, guest.id);
    assert.equal(replacement.firebaseUid, null);
    assert.equal(replacement.onboarded, false);
  });
});
