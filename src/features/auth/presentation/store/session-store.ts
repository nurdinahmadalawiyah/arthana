import type { AppFailure } from "@/core/errors";
import { create } from "zustand";
import type { SessionEntity } from "../../domain/entities/session-entity";

export type SessionViewState =
  | SessionEntity
  | { status: "loading"; profile: null }
  | { status: "error"; profile: null; failure: AppFailure };

interface State {
  session: SessionViewState;
  busy: boolean;
}

export const useSessionStore = create<State>(() => ({
  session: { status: "loading", profile: null },
  busy: false,
}));
