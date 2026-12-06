import { create } from "zustand";
import type { CategorySubPocket, PocketDetailEdits } from "../../domain/categoryDetailConfig";

interface PocketPreviewState {
  pockets: Record<string, CategorySubPocket>;
  showPocket: (pocket: CategorySubPocket) => void;
  edits: Record<string, PocketDetailEdits>;
  updatePocket: (id: string, edits: PocketDetailEdits) => void;
}

export const usePocketPreviewStore = create<PocketPreviewState>((set) => ({
  pockets: {},
  showPocket: (pocket) => set(({ pockets }) => ({ pockets: { ...pockets, [pocket.id]: pocket } })),
  edits: {},
  updatePocket: (id, values) =>
    set(({ edits }) => ({ edits: { ...edits, [id]: { ...edits[id], ...values } } })),
}));
