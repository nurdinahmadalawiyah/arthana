import { normalizeException, toFailure } from "@/core/errors";

// SDK codes are diagnostic identifiers; never serialize raw native error objects or messages.
const SDK_CODE =
  /^(?:auth|app|firestore)\/[a-z0-9-]{1,64}$|^(?:ERR_|SQLITE_|GOOGLE_)[A-Z0-9_]{1,64}$|^(?:DEVELOPER_ERROR|NETWORK_ERROR|PLAY_SERVICES_NOT_AVAILABLE|SIGN_IN_REQUIRED|SIGN_IN_CANCELLED|IN_PROGRESS|NULL_PRESENTER)$|^-?\d{1,6}$/;

function safeCode(value: unknown): string | undefined {
  if (typeof value !== "string" && typeof value !== "number") return undefined;
  const code = String(value);
  return SDK_CODE.test(code) ? code : undefined;
}

export function getExceptionLogDetails(error: unknown) {
  const exception = normalizeException(error);
  const cause = exception.cause;
  const details = {
    exception: exception.name,
    ...toFailure(exception),
  };

  if (!cause || typeof cause !== "object") return details;

  const sdkCode = "code" in cause ? safeCode(cause.code) : undefined;
  const nativeCode = "nativeErrorCode" in cause ? safeCode(cause.nativeErrorCode) : undefined;
  const httpStatus =
    "status" in cause &&
    typeof cause.status === "number" &&
    Number.isInteger(cause.status) &&
    cause.status >= 100 &&
    cause.status <= 599
      ? cause.status
      : undefined;

  return {
    ...details,
    ...(sdkCode ? { sdkCode } : {}),
    ...(nativeCode ? { nativeCode } : {}),
    ...(httpStatus !== undefined ? { httpStatus } : {}),
  };
}
