import { create } from "zustand";

interface UiStore {
  isBagOpen: boolean;
  openBag: () => void;
  closeBag: () => void;
  toggleBag: () => void;
}

export const useUiStore = create<UiStore>((set) => ({
  isBagOpen: false,
  openBag: () => set({ isBagOpen: true }),
  closeBag: () => set({ isBagOpen: false }),
  toggleBag: () => set((s) => ({ isBagOpen: !s.isBagOpen })),
}));
