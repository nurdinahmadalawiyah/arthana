import { toFailure } from "@/core/errors";
import { log } from "@/core/logger/logger";
import type { SessionHintRepository } from "../../domain/repositories/session-hint-repository";
import { toSessionHintModel } from "../models/session-hint-model";
import { writeSessionHint } from "../datasources/secure-session-datasource";

export const sessionHintRepositoryImpl: SessionHintRepository = {
  async save(profile) {
    try {
      await writeSessionHint(profile ? toSessionHintModel(profile) : null);
    } catch (error) {
      log.warn("Unable to update secure session hints.", toFailure(error));
    }
  },
};
