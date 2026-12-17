import {
  AuthenticationException,
  ConfigurationException,
  ConflictException,
  NetworkException,
  normalizeException,
  ServerException,
} from "@/core/errors";

export function mapGoogleAuthException(error: unknown) {
  return normalizeException(error, (cause) => {
    const code = cause && typeof cause === "object" && "code" in cause ? cause.code : null;
    switch (code) {
      case "auth/network-request-failed":
      case "NETWORK_ERROR":
      case "7": // Google Play Services NETWORK_ERROR.
        return new NetworkException("network-unavailable", undefined, cause);
      case "auth/too-many-requests":
        return new ServerException("rate-limited", undefined, cause);
      case "auth/operation-not-allowed":
      case "auth/invalid-api-key":
      case "auth/app-not-authorized":
      case "DEVELOPER_ERROR":
      case "10": // Google Play Services DEVELOPER_ERROR.
        return new ConfigurationException("google-sdk-unavailable", undefined, cause);
      case "auth/account-exists-with-different-credential":
        return new ConflictException("google-account-conflict", undefined, cause);
      default:
        return new AuthenticationException("google-auth-failed", undefined, cause);
    }
  });
}
