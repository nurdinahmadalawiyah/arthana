import { AppException } from "./app-exception";

export class AuthenticationException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("authentication", code, message, cause);
  }
}

export class ConfigurationException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("configuration", code, message, cause);
  }
}

export class ConflictException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("conflict", code, message, cause);
  }
}

export class DatabaseException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("database", code, message, cause);
  }
}

export class NetworkException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("network", code, message, cause);
  }
}

export class NotFoundException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("not-found", code, message, cause);
  }
}

export class ServerException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("server", code, message, cause);
  }
}

export class StorageException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("storage", code, message, cause);
  }
}

export class ValidationException extends AppException {
  constructor(code: string, message = code, cause?: unknown) {
    super("validation", code, message, cause);
  }
}

export class UnexpectedException extends AppException {
  constructor(cause?: unknown) {
    super("unexpected", "unexpected-error", "An unexpected error occurred.", cause);
  }
}
