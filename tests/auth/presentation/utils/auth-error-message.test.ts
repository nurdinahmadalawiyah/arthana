import assert from "node:assert/strict";
import { test } from "node:test";
import {
  AuthenticationException,
  ConflictException,
  DatabaseException,
  NetworkException,
  ServerException,
  StorageException,
  ValidationException,
} from "@/core/errors";
import { getAuthErrorMessageKey } from "@/features/auth/presentation/utils/auth-error-message";

test("getAuthErrorMessageKey maps specific error codes to i18n keys", () => {
  assert.equal(
    getAuthErrorMessageKey(new ValidationException("guest-name-invalid"), "session"),
    "login.guest_name.invalid"
  );
  assert.equal(
    getAuthErrorMessageKey(new AuthenticationException("google-sdk-unavailable"), "google"),
    "login.google_unavailable"
  );
  assert.equal(
    getAuthErrorMessageKey(new ConflictException("profile-already-linked"), "google"),
    "login.google_already_connected"
  );
  assert.equal(
    getAuthErrorMessageKey(new AuthenticationException("session-operation-in-progress"), "session"),
    "login.operation_in_progress"
  );
});

test("getAuthErrorMessageKey falls back to failure kind when code is generic", () => {
  assert.equal(
    getAuthErrorMessageKey(new NetworkException("network-unavailable"), "google"),
    "login.network_error"
  );
  assert.equal(
    getAuthErrorMessageKey(new DatabaseException("profile-read-failed"), "session"),
    "login.local_data_error"
  );
  assert.equal(
    getAuthErrorMessageKey(new StorageException("preferences-clear-failed"), "session"),
    "login.local_data_error"
  );
  assert.equal(
    getAuthErrorMessageKey(new ConflictException("google-account-conflict"), "google"),
    "login.account_conflict"
  );
  assert.equal(
    getAuthErrorMessageKey(new ServerException("server-error"), "google"),
    "login.account_service_error"
  );
});

test("getAuthErrorMessageKey uses context-specific fallback for unmatched authentication errors", () => {
  const failure = new AuthenticationException("unknown-auth-error");
  assert.equal(getAuthErrorMessageKey(failure, "google"), "login.google_error");
  assert.equal(getAuthErrorMessageKey(failure, "session"), "login.session_error");
});
