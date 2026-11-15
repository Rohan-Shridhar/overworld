import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, beforeEach, vi } from 'vitest';
import { useUiStore } from '@/store/ui-store';
import { useWorldStore } from '@/store/world-store';

beforeEach(() => {
  // jsdom does not implement matchMedia; components and UI libraries expect it.
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

afterEach(() => {
  cleanup();
  useUiStore.setState({ healthDetailsOpen: false, copiedCommandId: null });
  useWorldStore.setState({
    mode: 'political',
    selectedCode: null,
    hoveredName: null,
    leftPanelOpen: true,
    rightPanelOpen: true,
    eventPanelOpen: true,
    search: '',
  });
  vi.unstubAllGlobals();
});
