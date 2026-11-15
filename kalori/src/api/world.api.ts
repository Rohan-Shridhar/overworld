import { apiRequest } from '@/lib/api-client';
import type {
  CountryDetailPayload,
  CountryInputPayload,
  CountryProfile,
  FeatureCollection,
  ProvinceFeatureProperties,
  ProvinceInputPayload,
  ProvinceSummary,
  WorldMapPayload,
} from '@/types/world';

export const worldKeys = {
  all: ['world'] as const,
  map: () => [...worldKeys.all, 'map'] as const,
  provinces: () => [...worldKeys.all, 'provinces'] as const,
  country: (code: string) => [...worldKeys.all, 'country', code] as const,
};

export function fetchWorld(signal?: AbortSignal): Promise<WorldMapPayload> {
  return apiRequest<WorldMapPayload>('/api/world', { signal });
}

export function fetchProvinces(
  signal?: AbortSignal,
): Promise<FeatureCollection<ProvinceFeatureProperties>> {
  return apiRequest('/api/world/provinces', { signal });
}

/** Full country dossier: profile for every tab plus its provinces. */
export function fetchCountryProfile(code: string, signal?: AbortSignal): Promise<CountryDetailPayload> {
  return apiRequest<CountryDetailPayload>(`/api/world/countries/${encodeURIComponent(code)}`, {
    signal,
  });
}

export async function createCountry(payload: CountryInputPayload): Promise<CountryProfile> {
  const result = await apiRequest<{ country: CountryProfile }>('/api/world/countries', {
    method: 'POST',
    body: payload,
  });

  return result.country;
}

export async function updateCountry(
  code: string,
  payload: Partial<CountryInputPayload>,
): Promise<CountryProfile> {
  const result = await apiRequest<{ country: CountryProfile }>(
    `/api/world/countries/${encodeURIComponent(code)}`,
    { method: 'PATCH', body: payload },
  );

  return result.country;
}

export async function deleteCountry(code: string): Promise<number> {
  const result = await apiRequest<{ removedProvinces: number }>(
    `/api/world/countries/${encodeURIComponent(code)}`,
    { method: 'DELETE' },
  );

  return result.removedProvinces;
}

export async function createProvince(
  countryCode: string,
  payload: ProvinceInputPayload,
): Promise<ProvinceSummary> {
  const result = await apiRequest<{ province: ProvinceSummary }>(
    `/api/world/countries/${encodeURIComponent(countryCode)}/provinces`,
    { method: 'POST', body: payload },
  );

  return result.province;
}

export async function updateProvince(
  provinceId: string,
  payload: Partial<ProvinceInputPayload>,
): Promise<ProvinceSummary> {
  const result = await apiRequest<{ province: ProvinceSummary }>(
    `/api/world/provinces/${encodeURIComponent(provinceId)}`,
    { method: 'PATCH', body: payload },
  );

  return result.province;
}

export async function transferProvince(
  provinceId: string,
  targetCode: string,
): Promise<{ province: ProvinceSummary; from: string; to: string }> {
  return apiRequest(`/api/world/provinces/${encodeURIComponent(provinceId)}/transfer`, {
    method: 'POST',
    body: { targetCode },
  });
}
