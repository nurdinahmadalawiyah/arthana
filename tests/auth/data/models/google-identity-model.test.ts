import assert from "node:assert/strict";
import { test } from "node:test";
import { toGoogleIdentityModel } from "@/features/auth/data/models/google-identity-model";

test("toGoogleIdentityModel returns null when user is null or lacks google.com provider", () => {
  assert.equal(toGoogleIdentityModel(null), null);
  assert.equal(
    toGoogleIdentityModel({
      uid: "u1",
      displayName: "Nara",
      email: "nara@example.test",
      providerData: [{ providerId: "password" }],
    }),
    null
  );
});

test("toGoogleIdentityModel maps google.com user and sanitizes photoUrl to https only", () => {
  assert.deepEqual(
    toGoogleIdentityModel({
      uid: "u1",
      displayName: "Nara",
      email: "nara@example.test",
      photoURL: "http://insecure.example/a.png",
      providerData: [{ providerId: "google.com", photoURL: "https://cdn.example.test/a.png" }],
    }),
    {
      uid: "u1",
      displayName: "Nara",
      email: "nara@example.test",
      photoUrl: "https://cdn.example.test/a.png",
    }
  );

  assert.equal(
    toGoogleIdentityModel({
      uid: "u1",
      displayName: "Nara",
      email: "nara@example.test",
      photoURL: "https://user:pass@cdn.example.test/a.png",
      providerData: [{ providerId: "google.com", photoURL: "javascript:alert(1)" }],
    })?.photoUrl,
    null
  );
});
