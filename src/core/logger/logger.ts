import { logger, consoleTransport } from "react-native-logs";
import { getExceptionLogDetails } from "./exception-log";

export const log = logger.createLogger({
  severity: __DEV__ ? "debug" : "error",
  transport: consoleTransport,
  transportOptions: {
    colors: { info: "blueBright", warn: "yellowBright", error: "redBright" },
  },
});

export function logException(context: string, error: unknown, level: "error" | "warn" = "error") {
  // Keep each entry on one line so terminal/logcat filters retain the diagnostic fields.
  log[level](`${context} ${JSON.stringify(getExceptionLogDetails(error))}`);
}
