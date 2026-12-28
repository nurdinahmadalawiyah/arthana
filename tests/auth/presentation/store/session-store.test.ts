import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import type { GoogleIdentityEntity } from "@/features/auth/domain/entities/google-identity-entity";
import type { LocalProfileEntity } from "@/features/auth/domain/entities/local-profile-entity";
import {
  selectBusy,
  selectCanDisconnectGoogle,
  selectGoogleConnection,
  selectGoogleEmail,
  selectGoogleIdentity,
  selectGooglePhoto,
  selectGoogleSignIn,
  selectHasGoogleLink,
  selectIsGoogleConnected,
  useSessionStore,
} from "@/features/auth/presentation/store/session-store";

const profile: LocalProfileEntity = {
  id: "local-1",
  displayName: "Nara",
  methodId: null,
  firebaseUid: "uid-1",
  useGoogleGreetingName: false,
  onboarded: false,
};

const identity: GoogleIdentityEntity = {
  uid: "uid-1",
  displayName: "Nara Google",
  email: "nara@example.test",
  photoUrl: "https://cdn.example.test/avatar.png",
};

beforeEach(() => {
  useSessionStore.setState(useSessionStore.getInitialState());
});

test("session selectors reflect loading, operation busyness, and Google identity", () => {
  assert.equal(selectBusy(useSessionStore.getState()), false);
  assert.equal(selectGoogleSignIn(useSessionStore.getState()), false);
  assert.equal(selectHasGoogleLink(useSessionStore.getState()), false);

  useSessionStore.setState({
    local: { status: "ready", profile },
    observation: { status: "available", identity },
    operation: "connect-google",
    cleanupPending: false,
  });

  const whileSigningIn = useSessionStore.getState();
  assert.equal(selectBusy(whileSigningIn), true);
  assert.equal(selectGoogleSignIn(whileSigningIn), true);
  assert.equal(selectGoogleIdentity(whileSigningIn), null);
  assert.equal(selectGoogleConnection(whileSigningIn), "reconnect-required");

  useSessionStore.setState({ operation: null });
  const connected = useSessionStore.getState();
  assert.equal(selectIsGoogleConnected(connected), true);
  assert.equal(selectGoogleEmail(connected), "nara@example.test");
  assert.equal(selectGooglePhoto(connected), "https://cdn.example.test/avatar.png");
  assert.equal(selectGoogleConnection(connected), "connected");
  assert.equal(selectCanDisconnectGoogle(connected), true);
});

test("selectCanDisconnectGoogle supports stale native credentials and cleanupPending", () => {
  useSessionStore.setState({
    local: { status: "ready", profile: { ...profile, firebaseUid: null } },
    observation: { status: "available", identity },
    operation: null,
    cleanupPending: false,
  });

  assert.equal(selectCanDisconnectGoogle(useSessionStore.getState()), true);

  useSessionStore.setState({
    observation: { status: "unavailable" },
    cleanupPending: true,
  });
  assert.equal(selectCanDisconnectGoogle(useSessionStore.getState()), true);
});
