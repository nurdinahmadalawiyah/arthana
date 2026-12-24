import assert from "node:assert/strict";
import { test } from "node:test";
import { ConfigurationException } from "@/core/errors";
import { googleAuthDataSource } from "@/features/auth/data/datasources/google-auth-datasource";
import type { GoogleIdentityObservationModel } from "@/features/auth/data/models/google-identity-model";

test("web googleAuthDataSource notifies unavailable on subscribe", () => {
  const observations: GoogleIdentityObservationModel[] = [];
  const unsubscribe = googleAuthDataSource.subscribe((observation) => {
    observations.push(observation);
  });

  assert.deepEqual(observations, [{ status: "unavailable" }]);
  assert.doesNotThrow(() => unsubscribe());
});

test("web googleAuthDataSource throws google-sdk-unavailable for native actions", async () => {
  for (const action of [
    () => googleAuthDataSource.getCurrentIdentity(),
    () => googleAuthDataSource.signIn(),
    () => googleAuthDataSource.signOut(),
  ]) {
    await assert.rejects(action, (error: unknown) => {
      assert.ok(error instanceof ConfigurationException);
      assert.equal(error.code, "google-sdk-unavailable");
      return true;
    });
  }
});
