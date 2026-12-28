import assert from "node:assert/strict";
import { test } from "node:test";
import { toLocalProfileEntity } from "@/features/auth/data/models/local-profile-model";

test("toLocalProfileEntity maps snake_case SQLite row and numeric onboarded flag", () => {
  assert.deepEqual(
    toLocalProfileEntity({
      id: "profile-1",
      display_name: "Nara",
      active_method_id: "method-1",
      firebase_uid: "uid-1",
      use_google_greeting_name: 0,
      onboarded: 1,
    }),
    {
      id: "profile-1",
      displayName: "Nara",
      methodId: "method-1",
      firebaseUid: "uid-1",
      useGoogleGreetingName: false,
      onboarded: true,
    }
  );

  assert.equal(
    toLocalProfileEntity({
      id: "profile-2",
      display_name: null,
      active_method_id: null,
      firebase_uid: null,
      use_google_greeting_name: 0,
      onboarded: 0,
    }).onboarded,
    false
  );
});
