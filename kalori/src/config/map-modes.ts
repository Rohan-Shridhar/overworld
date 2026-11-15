import {
  Coins,
  Flag,
  Handshake,
  Layers,
  Pickaxe,
  Swords,
  type LucideIcon,
} from 'lucide-react';
import type { MapMode } from '@/types/world';

export interface LegendEntry {
  label: string;
  swatch: string;
  note?: string;
}

export interface MapModeDefinition {
  id: MapMode;
  label: string;
  icon: LucideIcon;
  /** Fully implemented modes paint real data; the rest show their legend only. */
  implemented: boolean;
  summary: string;
  legend: LegendEntry[];
}

export const MAP_MODES: MapModeDefinition[] = [
  {
    id: 'political',
    label: 'Political',
    icon: Flag,
    implemented: true,
    summary: 'Sovereign borders by national colour',
    legend: [
      { label: 'Sovereign state', swatch: '#6f8fae', note: 'fill' },
      { label: 'Selected state', swatch: '#e0b64a', note: 'border' },
      { label: 'Province boundary', swatch: '#8fa3b8', note: 'zoom 4+' },
    ],
  },
  {
    id: 'diplomatic',
    label: 'Diplomatic',
    icon: Handshake,
    implemented: false,
    summary: 'Alignment blocs and standing',
    legend: [
      { label: 'Aligned bloc', swatch: '#4f7f9e' },
      { label: 'Neutral', swatch: '#7d8a97' },
      { label: 'Sanctioned', swatch: '#a9553f' },
    ],
  },
  {
    id: 'military',
    label: 'Military',
    icon: Swords,
    implemented: false,
    summary: 'Force posture and deployments',
    legend: [
      { label: 'Force concentration', swatch: '#a8634a' },
      { label: 'Contested border', swatch: '#c9873f' },
      { label: 'Garrison', swatch: '#6d7a88' },
    ],
  },
  {
    id: 'economic',
    label: 'Economic',
    icon: Coins,
    implemented: false,
    summary: 'Output, trade and debt load',
    legend: [
      { label: 'High GDP', swatch: '#5b9e83' },
      { label: 'Middle GDP', swatch: '#7d9a6b' },
      { label: 'Low GDP', swatch: '#8a8f6a' },
    ],
  },
  {
    id: 'resources',
    label: 'Resources',
    icon: Pickaxe,
    implemented: false,
    summary: 'Extraction and energy assets',
    legend: [
      { label: 'Energy', swatch: '#b5893f' },
      { label: 'Metals', swatch: '#7f8fa6' },
      { label: 'Agriculture', swatch: '#6f9464' },
    ],
  },
  {
    id: 'control',
    label: 'Territorial control',
    icon: Layers,
    implemented: false,
    summary: 'Owner versus controller per province',
    legend: [
      { label: 'Owner controls', swatch: '#5d8a78' },
      { label: 'Contested', swatch: '#b06a44' },
      { label: 'Occupied', swatch: '#8d4a52' },
    ],
  },
];

export const getMapMode = (mode: MapMode): MapModeDefinition =>
  MAP_MODES.find((entry) => entry.id === mode) ?? (MAP_MODES[0] as MapModeDefinition);

/** Zoom at which province boundaries become useful. */
export const PROVINCE_ZOOM = 3.6;
