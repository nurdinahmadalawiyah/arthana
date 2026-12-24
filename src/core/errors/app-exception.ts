export type ExceptionKind =
  | "authentication"
  | "configuration"
  | "conflict"
  | "database"
  | "network"
  | "not-found"
  | "server"
  | "storage"
  | "validation"
  | "unexpected";

export abstract class AppException extends Error {
  readonly kind: ExceptionKind;
  readonly code: string;

  protected constructor(kind: ExceptionKind, code: string, message = code, cause?: unknown) {
    super(message, { cause });
    this.name = new.target.name;
    this.kind = kind;
    this.code = code;
  }
}
