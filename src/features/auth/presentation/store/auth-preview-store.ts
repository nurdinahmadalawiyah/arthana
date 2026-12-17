import { create } from "zustand";

interface AuthPreviewState {
  account: "guest" | "google";
  setAccount: (account: AuthPreviewState["account"]) => void;
}

export const useAuthPreviewStore = create<AuthPreviewState>((set) => ({
  account: "guest",
  setAccount: (account) => set({ account }),
}));
