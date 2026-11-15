import { create } from 'zustand';

interface UiState {
  /** Health diagnostics disclosure lives in the panel footer but is toggled from the header area. */
  healthDetailsOpen: boolean;
  /** Id of the command block currently showing its copied confirmation. */
  copiedCommandId: string | null;
  toggleHealthDetails: () => void;
  setCopiedCommandId: (id: string | null) => void;
}

export const useUiStore = create<UiState>((set) => ({
  healthDetailsOpen: false,
  copiedCommandId: null,
  toggleHealthDetails: () => set((state) => ({ healthDetailsOpen: !state.healthDetailsOpen })),
  setCopiedCommandId: (copiedCommandId) => set({ copiedCommandId }),
}));
