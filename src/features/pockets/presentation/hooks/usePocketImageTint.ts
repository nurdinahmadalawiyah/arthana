import { useEffect, useState } from "react";
import { logException } from "@/core/logger/logger";
import type { PocketIconHex } from "../../domain/pocket-config";
import { readPocketImageTint } from "../utils/pocket-image-tint";

export function usePocketImageTint(base64: string | null | undefined): PocketIconHex | undefined {
  const [result, setResult] = useState<{ base64: string; tint?: PocketIconHex }>();

  useEffect(() => {
    if (!base64) return;

    let active = true;
    void readPocketImageTint(base64).then(
      (tint) => {
        if (active) setResult({ base64, tint });
      },
      (error) => {
        if (active) logException("[Pockets] read image tint", error, "warn");
      }
    );
    return () => {
      active = false;
    };
  }, [base64]);

  return result?.base64 === base64 ? result?.tint : undefined;
}
