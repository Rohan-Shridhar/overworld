import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderWithProviders } from '@/test/render';

vi.mock('@/components/world/world-map', () => ({
  WorldMap: ({ countries }: { countries?: { features: unknown[] } }) => (
    <div data-testid="world-map" data-country-count={countries?.features.length ?? 0} />
  ),
}));

const { WorldPage } = await import('./world-page');

const COUNTRY_A = {
  id: 'country-1',
  code: 'AUR',
  name: 'Aurelia',
  capital: 'Aurholm',
  continent: 'Aurelia',
  colour: '#336699',
  flag: '🏳️',
  population: 12_000_000,
  gdp: 240,
  governmentType: 'Federal Republic',
  leader: 'Mirela Vasko',
  stability: 74,
  provinceCount: 1,
  centroid: [-100, 30] as [number, number],
};

const COUNTRY_B = {
  ...COUNTRY_A,
  id: 'country-2',
  code: 'KET',
  name: 'Kethara',
  capital: 'Kelgrad',
  continent: 'Kethara',
  colour: '#996633',
  leader: 'Tomas Renn',
  stability: 41,
};

const PROVINCE = {
  id: 'province-1',
  name: 'Velmora',
  population: 400_000,
  terrain: 'coastal plain',
  resources: ['grain', 'timber'],
  infrastructure: 61,
  currentOwner: 'Aurelia',
  currentController: 'Aurelia',
  area: 3.4,
};

const PROFILE = {
  ...COUNTRY_A,
  description: 'Temperate coastal power on a contested strait.',
  area: 18.4,
  resources: ['grain'],
  isAdminEdited: false,
  economy: {
    gdpGrowth: 2.4,
    inflation: 3.1,
    debt: 44,
    currency: 'Aurel',
    tradeBalance: 12,
    resourceProduction: [{ resource: 'grain', output: 120, unit: 'kt' }],
  },
  military: {
    personnel: 42_000,
    army: 26_000,
    navy: 9_000,
    airForce: 7_000,
    equipment: { tanks: 320, aircraft: 84, ships: 12, artillery: 210 },
    bases: [{ name: 'Fort Velmora', province: 'Velmora', branch: 'army' as const, personnel: 4_000 }],
    deployments: [],
  },
  diplomacy: {
    status: 'Friendly',
    alliances: ['Kethara'],
    treaties: [{ name: 'Trade accord', partner: 'Kethara', signedAt: '2027-03-02T00:00:00.000Z' }],
    rivals: [],
    sanctions: [],
    tradePartners: ['Kethara'],
  },
  government: {
    environment: 'Stable',
    ideology: 'Civic republicanism',
    rulingParty: 'Civic Union',
    nextElection: '2032-05-04T00:00:00.000Z',
  },
  history: [
    {
      at: '2031-01-01T00:00:00.000Z',
      title: 'State founded',
      detail: 'Aurelia enters the world record.',
      kind: 'foundation' as const,
    },
  ],
};

const WORLD_PAYLOAD = {
  world: {
    id: 'world-1',
    name: 'Overworld',
    slug: 'overworld',
    description: 'Fictional world',
    seed: 'overworld-veil-0113',
    createdAt: '2026-11-10T17:00:00.000Z',
    updatedAt: '2026-11-10T17:00:00.000Z',
    currentDate: '2031-01-01T00:00:00.000Z',
    mapConfig: { center: [0, 6], zoom: 1.55, minZoom: 1, maxZoom: 9, projection: 'mercator', oceanColor: '#070b11', landOpacity: 0.62 },
    simulationSettings: { speed: 'paused', difficulty: 'standard', startYear: 2031, autoAdvance: false },
    stats: { countryCount: 30, continentCount: 6, provinceCount: 126 },
  },
  countries: {
    type: 'FeatureCollection',
    features: [
      { type: 'Feature', id: 'country-1', properties: COUNTRY_A, geometry: { type: 'Polygon', coordinates: [] } },
      { type: 'Feature', id: 'country-2', properties: COUNTRY_B, geometry: { type: 'Polygon', coordinates: [] } },
    ],
  },
};

function jsonResponse(body: unknown): Response {
  return {
    ok: true,
    status: 200,
    headers: { get: (key: string) => (key.toLowerCase() === 'content-type' ? 'application/json' : null) },
    json: async () => body,
  } as unknown as Response;
}

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);

      if (url.includes('/provinces')) {
        return jsonResponse({ success: true, data: { type: 'FeatureCollection', features: [] } });
      }

      if (url.includes('/countries/')) {
        return jsonResponse({ success: true, data: { country: PROFILE, provinces: [PROVINCE] } });
      }

      return jsonResponse({ success: true, data: WORLD_PAYLOAD });
    }),
  );
});

describe('WorldPage', () => {
  it('loads the world and hands country features to the map', async () => {
    renderWithProviders(<WorldPage />);

    expect(await screen.findByTestId('world-map')).toHaveAttribute('data-country-count', '2');
    expect(screen.getByText('Geopolitical Sandbox')).toBeInTheDocument();
    expect(screen.getByText('Aurelia')).toBeInTheDocument();
  });

  it('opens the dossier with all seven profile tabs', async () => {
    renderWithProviders(<WorldPage />);

    fireEvent.click(await screen.findByText('Aurelia'));

    expect(await screen.findByRole('heading', { name: 'Aurelia' })).toBeInTheDocument();
    expect(await screen.findByText(/Temperate coastal power/)).toBeInTheDocument();
    expect(screen.getByText('74/100')).toBeInTheDocument();

    ['Overview', 'Economy', 'Military', 'Diplomacy', 'Government', 'Territory', 'History'].forEach(
      (label) => {
        expect(screen.getByRole('tab', { name: label })).toBeInTheDocument();
      },
    );
  });

  it('shows economy statistics when that tab is opened', async () => {
    renderWithProviders(<WorldPage />);

    const user = userEvent.setup();

    fireEvent.click(await screen.findByText('Aurelia'));
    await user.click(await screen.findByRole('tab', { name: 'Economy' }));

    expect(await screen.findByText('2.4%')).toBeInTheDocument();
    expect(screen.getByText('Aurel')).toBeInTheDocument();
  });

  it('lists provinces in the territory tab', async () => {
    renderWithProviders(<WorldPage />);

    const user = userEvent.setup();

    fireEvent.click(await screen.findByText('Aurelia'));
    await screen.findByText('74/100');
    await user.click(await screen.findByRole('tab', { name: 'Territory' }));

    expect((await screen.findAllByText('Velmora')).length).toBeGreaterThan(0);
    expect(screen.getByText('18.4 deg²')).toBeInTheDocument();
  });

  it('shows the diplomatic empty state without inventing mechanics', async () => {
    renderWithProviders(<WorldPage />);

    const user = userEvent.setup();

    fireEvent.click(await screen.findByText('Aurelia'));
    await user.click(await screen.findByRole('tab', { name: 'Diplomacy' }));

    expect(
      await screen.findByText(/Diplomatic mechanics are not implemented/),
    ).toBeInTheDocument();
  });

  it('filters the directory by search term', async () => {
    renderWithProviders(<WorldPage />);

    const search = await screen.findByLabelText(/search states/i);
    await screen.findByText('Aurelia');

    fireEvent.change(search, { target: { value: 'ket' } });

    expect(screen.queryByText('Aurelia')).not.toBeInTheDocument();
    expect(await screen.findByText('Kethara')).toBeInTheDocument();
  });

  it('filters the directory by continent', async () => {
    renderWithProviders(<WorldPage />);

    await screen.findByText('Kethara');
    const directory = screen.getByText('Country directory').closest('aside');

    if (!directory) throw new Error('Directory panel not found');

    fireEvent.click(within(directory).getByRole('button', { name: 'Keth' }));

    expect(screen.queryByText('Aurelia')).not.toBeInTheDocument();
    expect(screen.getByText('Kethara')).toBeInTheDocument();
  });

  it('switches map mode and shows the pending-data legend', async () => {
    renderWithProviders(<WorldPage />);

    fireEvent.click(await screen.findByRole('button', { name: 'Military' }));

    expect(screen.getByText(/Layer data arrives with the simulation engine/)).toBeInTheDocument();
  });
});
