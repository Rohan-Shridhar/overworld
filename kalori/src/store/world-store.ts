import { create } from 'zustand';
import type { MapMode } from '@/types/world';

export type PanelKey = 'left' | 'right' | 'events';

interface WorldUiState {
  mode: MapMode;
  selectedCode: string | null;
  hoveredName: string | null;
  leftPanelOpen: boolean;
  rightPanelOpen: boolean;
  eventPanelOpen: boolean;
  search: string;
  godMode: boolean;
  toggleGodMode: () => void;
  setMode: (mode: MapMode) => void;
  selectCountry: (code: string | null) => void;
  setHoveredName: (name: string | null) => void;
  togglePanel: (panel: PanelKey) => void;
  setSearch: (value: string) => void;
}

/**
 * Interface state for the world screen: which map mode is active, which country
 * is selected, and which panels are open. Kept out of React Query because none
 * of it is server-derived.
 */
export const useWorldStore = create<WorldUiState>((set) => ({
  mode: 'political',
  selectedCode: null,
  hoveredName: null,
  leftPanelOpen: true,
  rightPanelOpen: true,
  eventPanelOpen: true,
  search: '',
  godMode: false,
  toggleGodMode: () => set((state) => ({ godMode: !state.godMode })),
  setMode: (mode) => set({ mode }),
  selectCountry: (selectedCode) => set({ selectedCode }),
  setHoveredName: (hoveredName) => set({ hoveredName }),
  togglePanel: (panel) =>
    set((state) => {
      if (panel === 'left') return { leftPanelOpen: !state.leftPanelOpen };
      if (panel === 'right') return { rightPanelOpen: !state.rightPanelOpen };
      return { eventPanelOpen: !state.eventPanelOpen };
    }),
  setSearch: (search) => set({ search }),
}));
