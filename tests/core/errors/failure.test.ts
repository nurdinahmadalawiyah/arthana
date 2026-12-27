import assert from "node:assert/strict";
import { test } from "node:test";
import { DatabaseException, UnexpectedException, ValidationException } from "@/core/errors";
import { normalizeException, toFailure, withException } from "@/core/errors/failure";

test("normalizeException preserves AppException and wraps unknown values", () => {
  const existing = new ValidationException("invalid-input");
  assert.equal(normalizeException(existing), existing);

  const wrapped = normalizeException(new Error("boom"));
  assert.ok(wrapped instanceof UnexpectedException);
  assert.equal(wrapped.kind, "unexpected");
});

test("toFailure extracts safe kind and code without exposing raw messages", () => {
  assert.deepEqual(toFailure(new DatabaseException("db-failed", "sensitive SQL")), {
    kind: "database",
    code: "db-failed",
  });
  assert.deepEqual(toFailure("raw secret"), {
    kind: "unexpected",
    code: "unexpected-error",
  });
});

test("withException returns operation result or normalizes thrown errors", async () => {
  assert.equal(
    await withException(
      async () => 42,
      (cause) => new DatabaseException("db-failed", undefined, cause)
    ),
    42
  );

  await assert.rejects(
    withException(
      async () => {
        throw new Error("sqlite error");
      },
      (cause) => new DatabaseException("db-failed", undefined, cause)
    ),
    (error: unknown) => {
      assert.ok(error instanceof DatabaseException);
      assert.equal(error.code, "db-failed");
      return true;
    }
  );
});
