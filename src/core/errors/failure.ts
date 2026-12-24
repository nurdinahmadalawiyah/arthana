import { AppException, type ExceptionKind } from "./app-exception";
import { UnexpectedException } from "./exceptions";

// Safe to store in presentation state. Never include SDK messages, SQL, tokens or causes.
export interface AppFailure {
  readonly kind: ExceptionKind;
  readonly code: string;
}

export function toFailure(error: unknown): AppFailure {
  const exception = normalizeException(error);
  return { kind: exception.kind, code: exception.code };
}

export function normalizeException(
  error: unknown,
  fallback: (cause: unknown) => AppException = (cause) => new UnexpectedException(cause)
): AppException {
  return error instanceof AppException ? error : fallback(error);
}

export async function withException<T>(
  operation: () => Promise<T>,
  fallback: (cause: unknown) => AppException
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    throw normalizeException(error, fallback);
  }
}
