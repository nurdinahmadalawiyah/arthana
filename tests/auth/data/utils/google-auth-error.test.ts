import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AuthenticationException,
  ConfigurationException,
  ConflictException,
  NetworkException,
  ServerException,
} from "@/core/errors";
import { mapGoogleAuthException } from "@/features/auth/data/utils/google-auth-error";

test("mapGoogleAuthException maps network errors to NetworkException", () => {
  for (const code of ["auth/network-request-failed", "NETWORK_ERROR", "7"]) {
    const mapped = mapGoogleAuthException({ code });
    assert.ok(mapped instanceof NetworkException);
    assert.equal(mapped.code, "network-unavailable");
  }
});

test("mapGoogleAuthException maps rate-limit errors to ServerException", () => {
  const mapped = mapGoogleAuthException({ code: "auth/too-many-requests" });
  assert.ok(mapped instanceof ServerException);
  assert.equal(mapped.code, "rate-limited");
});

test("mapGoogleAuthException maps SDK/config errors to ConfigurationException", () => {
  for (const code of [
    "auth/operation-not-allowed",
    "auth/invalid-api-key",
    "auth/app-not-authorized",
    "DEVELOPER_ERROR",
    "10",
  ]) {
    const mapped = mapGoogleAuthException({ code });
    assert.ok(mapped instanceof ConfigurationException);
    assert.equal(mapped.code, "google-sdk-unavailable");
  }
});

test("mapGoogleAuthException maps account-exists errors to ConflictException", () => {
  const mapped = mapGoogleAuthException({
    code: "auth/account-exists-with-different-credential",
  });
  assert.ok(mapped instanceof ConflictException);
  assert.equal(mapped.code, "google-account-conflict");
});

test("mapGoogleAuthException falls back to AuthenticationException for unknown errors", () => {
  const mapped = mapGoogleAuthException(new Error("unexpected"));
  assert.ok(mapped instanceof AuthenticationException);
  assert.equal(mapped.code, "google-auth-failed");
});
