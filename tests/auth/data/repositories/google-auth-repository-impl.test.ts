import assert from "node:assert/strict";
import { mock, test } from "node:test";

const fakeDataSource = {
  subscribe: mock.fn(() => () => {}),
  getCurrentIdentity: mock.fn(async () => null),
  signIn: mock.fn(async () => null),
  signOut: mock.fn(async () => {}),
};

mock.module(
  new URL(
    "../../../../src/features/auth/data/datasources/google-auth-datasource.ts",
    import.meta.url
  ),
  { exports: { googleAuthDataSource: fakeDataSource } }
);

const { googleAuthRepositoryImpl } =
  await import("@/features/auth/data/repositories/google-auth-repository-impl");

test("googleAuthRepositoryImpl delegates repository methods to googleAuthDataSource", async () => {
  const listener = () => {};
  googleAuthRepositoryImpl.subscribe(listener);
  await googleAuthRepositoryImpl.getCurrentIdentity();
  await googleAuthRepositoryImpl.signIn();
  await googleAuthRepositoryImpl.signOut();

  assert.equal(fakeDataSource.subscribe.mock.callCount(), 1);
  assert.equal(fakeDataSource.getCurrentIdentity.mock.callCount(), 1);
  assert.equal(fakeDataSource.signIn.mock.callCount(), 1);
  assert.equal(fakeDataSource.signOut.mock.callCount(), 1);
});
