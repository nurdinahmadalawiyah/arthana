import type { AppFailure } from "@/core/errors";

export function getAuthErrorMessageKey(failure: AppFailure, context: "google" | "session") {
  switch (failure.code) {
    case "guest-name-invalid":
      return "login.guest_name.invalid";
    case "google-client-id-invalid":
    case "firebase-auth-sdk-unavailable":
    case "google-signin-sdk-unavailable":
    case "google-sdk-unavailable":
      return "login.google_unavailable";
    case "google-session-cleanup-failed":
      return "login.google_session_cleanup_failed";
    case "google-local-disconnected":
      return "login.google_local_disconnected";
    case "google-play-services-unavailable":
      return "login.google_play_services";
    case "request-timeout":
      return "login.request_timeout";
    case "rate-limited":
      return "login.rate_limited";
    case "profile-already-linked":
      return "login.google_already_connected";
    case "multiple-local-profiles":
      return "login.multiple_local_profiles";
    case "session-operation-in-progress":
      return "login.operation_in_progress";
  }
  switch (failure.kind) {
    case "network":
      return "login.network_error";
    case "database":
    case "storage":
    case "not-found":
      return "login.local_data_error";
    case "conflict":
      return "login.account_conflict";
    case "server":
      return "login.account_service_error";
    default:
      return context === "google" ? "login.google_error" : "login.session_error";
  }
}
