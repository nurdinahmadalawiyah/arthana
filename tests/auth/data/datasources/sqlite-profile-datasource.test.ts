import assert from "node:assert/strict";
import { after, mock, test } from "node:test";
import { countOwnedRows, inspector, seedFinance, sqlite } from "../sqlite-fixture";

mock.module("expo-sqlite", { exports: sqlite });
mock.module(new URL("../../../../src/core/logger/logger.ts", import.meta.url), {
  exports: { log: { info: () => {}, error: () => {} } },
});

const source = await import("@/features/auth/data/datasources/sqlite-profile-datasource");

after(() => {
  if (inspector.isOpen) inspector.close();
});

test("SQLite profile datasource preserves ownership and resets atomically", async (context) => {
  assert.equal(await source.getLocalProfile(), null);
  const guest = await source.saveGuestProfile("Nara");

  await context.test(
    "Guest reuses the local UUID and derives onboarding from stored setup",
    async () => {
      assert.equal(guest.firebase_uid, null);
      assert.equal(guest.onboarded, 0);
      assert.deepEqual(await source.saveGuestProfile("Nara"), guest);
      seedFinance(guest.id);
      await source.setActiveMethod("method");
      assert.deepEqual(
        { ...(await source.getLocalProfile()) },
        { ...guest, active_method_id: "method", onboarded: 1 }
      );
    }
  );

  const setup = await source.getLocalProfile();
  assert.equal(setup?.onboarded, 1);
  const populated = countOwnedRows();
  assert.ok(Object.values(populated).every((count) => typeof count === "number" && count > 0));

  await context.test(
    "Google link and unlink preserve setup, nickname, and finance rows",
    async () => {
      const linked = await source.connectGoogle("google-user", "Google display name");
      assert.deepEqual({ ...linked }, { ...setup, firebase_uid: "google-user" });
      await assert.rejects(source.connectGoogle("other-user", null), {
        code: "profile-already-linked",
      });
      assert.deepEqual({ ...(await source.getLocalProfile()) }, { ...linked });

      assert.deepEqual({ ...(await source.disconnectGoogle(guest.id)) }, { ...setup });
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
      await assert.rejects(source.deleteLocalProfile("stale-profile"), {
        code: "active-profile-changed",
      });
      inspector.exec(`
      CREATE TRIGGER reject_profile_delete BEFORE DELETE ON users
      BEGIN SELECT RAISE(ABORT, 'Forced test failure'); END;
    `);
      try {
        await assert.rejects(source.deleteLocalProfile(guest.id), /Forced test failure/);
      } finally {
        inspector.exec("DROP TRIGGER reject_profile_delete");
      }
      assert.deepEqual({ ...(await source.getLocalProfile()) }, { ...setup });
      assert.deepEqual(countOwnedRows(), populated);
    }
  );

  await context.test("Reset clears all profile tables and allows a fresh onboarding", async () => {
    await source.deleteLocalProfile(guest.id);
    assert.equal(await source.getLocalProfile(), null);
    assert.ok(Object.values(countOwnedRows()).every((count) => count === 0));
    assert.deepEqual(inspector.prepare("PRAGMA foreign_key_check").all(), []);

    const replacement = await source.saveGuestProfile("New Guest");
    assert.notEqual(replacement.id, guest.id);
    assert.equal(replacement.firebase_uid, null);
    assert.equal(replacement.onboarded, 0);
  });
});
