import Constants from "expo-constants";
import { Platform } from "react-native";
import {
  AuthenticationException,
  ConfigurationException,
  ConflictException,
  withException,
} from "@/core/errors";
import { logException } from "@/core/logger/logger";
import { toGoogleIdentityModel } from "../models/google-identity-model";
import { mapGoogleAuthException } from "../utils/google-auth-error";
import type { GoogleAuthDataSource } from "./google-auth-datasource";

type FirebaseSdk = typeof import("@react-native-firebase/auth");
type GoogleSdk = typeof import("@react-native-google-signin/google-signin");

function getFirebase(): FirebaseSdk {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- Load lazily for development clients without the native module.
    return require("@react-native-firebase/auth") as FirebaseSdk;
  } catch (cause) {
    throw new ConfigurationException("firebase-auth-sdk-unavailable", undefined, cause);
  }
}

function getGoogle(): GoogleSdk {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports -- Load lazily for development clients without the native module.
    return require("@react-native-google-signin/google-signin") as GoogleSdk;
  } catch (cause) {
    throw new ConfigurationException("google-signin-sdk-unavailable", undefined, cause);
  }
}

export const googleAuthDataSource: GoogleAuthDataSource = {
  subscribe(listener) {
    try {
      const firebase = getFirebase();
      const auth = firebase.getAuth();
      return firebase.onAuthStateChanged(auth, () =>
        listener({ status: "available", identity: toGoogleIdentityModel(auth.currentUser) })
      );
    } catch (error) {
      logException("[Auth] observe-google-identity", error, "warn");
      listener({ status: "unavailable" });
      return () => {};
    }
  },
  getCurrentIdentity: () =>
    withException(
      async () => toGoogleIdentityModel(getFirebase().getAuth().currentUser),
      mapGoogleAuthException
    ),
  signIn: () =>
    withException(async () => {
      const clientId = Constants.expoConfig?.extra?.googleWebClientId;
      if (typeof clientId !== "string" || !clientId.endsWith(".apps.googleusercontent.com")) {
        throw new ConfigurationException("google-client-id-invalid");
      }
      const firebase = getFirebase();
      const { GoogleSignin, statusCodes, isErrorWithCode } = getGoogle();
      GoogleSignin.configure({ webClientId: clientId });
      try {
        if (Platform.OS === "android")
          await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
        const result = await GoogleSignin.signIn();
        if (result.type === "cancelled") return null;
        const token = result.data?.idToken;
        if (!token) throw new AuthenticationException("google-token-missing");
        const { user } = await firebase.signInWithCredential(
          firebase.getAuth(),
          firebase.GoogleAuthProvider.credential(token)
        );
        const authenticated = toGoogleIdentityModel(user);
        if (!authenticated) {
          await firebase.signOut(firebase.getAuth());
          throw new AuthenticationException("google-identity-missing");
        }
        return authenticated;
      } catch (cause) {
        if (isErrorWithCode(cause)) {
          if (cause.code === statusCodes.SIGN_IN_CANCELLED) return null;
          if (cause.code === statusCodes.IN_PROGRESS)
            throw new ConflictException("session-operation-in-progress", undefined, cause);
          if (cause.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE)
            throw new ConfigurationException("google-play-services-unavailable", undefined, cause);
        }
        throw cause;
      }
    }, mapGoogleAuthException),
  signOut: () =>
    withException(async () => {
      const firebase = getFirebase();
      await firebase.signOut(firebase.getAuth());
      // Firebase is authoritative; clearing the Google account picker is best effort.
      try {
        await getGoogle().GoogleSignin.signOut();
      } catch (error) {
        // Firebase has already signed out; clearing the picker is best effort.
        logException("[Auth] clear-google-picker", error, "warn");
      }
    }, mapGoogleAuthException),
};
