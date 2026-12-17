import * as SecureStore from "expo-secure-store";
import { StorageException, withException } from "@/core/errors";
import type { SessionHintModel } from "../models/session-hint-model";

export async function writeSessionHint(profile: SessionHintModel | null) {
  await withException(
    async () => {
      if (!profile) {
        await SecureStore.deleteItemAsync("active_profile_id");
        return;
      }
      await SecureStore.setItemAsync("active_profile_id", profile.profileId);
      const key = `has_onboarded.${profile.profileId}`;
      if (profile.onboarded) await SecureStore.setItemAsync(key, "1");
      else await SecureStore.deleteItemAsync(key);
    },
    (cause) => new StorageException("session-hint-write-failed", undefined, cause)
  );
}
