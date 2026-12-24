import assert from "node:assert/strict";
import { test } from "node:test";
import { AuthenticationException } from "@/core/errors";
import { getExceptionLogDetails } from "@/core/logger/exception-log";

test("getExceptionLogDetails extracts safe SDK code, native code, and HTTP status", () => {
  const err = new AuthenticationException("google-auth-failed", undefined, {
    code: "auth/network-request-failed",
    nativeErrorCode: "SQLITE_BUSY",
    status: 503,
    message: "raw token secret",
  });

  assert.deepEqual(getExceptionLogDetails(err), {
    exception: "AuthenticationException",
    kind: "authentication",
    code: "google-auth-failed",
    sdkCode: "auth/network-request-failed",
    nativeCode: "SQLITE_BUSY",
    httpStatus: 503,
  });
});

test("getExceptionLogDetails omits unsafe codes and out-of-range HTTP status", () => {
  const err = new AuthenticationException("google-auth-failed", undefined, {
    code: "raw error with spaces",
    nativeErrorCode: "unsafe/code",
    status: 99,
  });

  assert.deepEqual(getExceptionLogDetails(err), {
    exception: "AuthenticationException",
    kind: "authentication",
    code: "google-auth-failed",
  });
});
