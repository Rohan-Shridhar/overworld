import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createCountry,
  createProvince,
  deleteCountry,
  fetchCountryProfile,
  fetchProvinces,
  fetchWorld,
  transferProvince,
  updateCountry,
  updateProvince,
  worldKeys,
} from '@/api/world.api';

/** World metadata plus country features. Generated server-side once, then reused. */
export function useWorld() {
  return useQuery({
    queryKey: worldKeys.map(),
    queryFn: ({ signal }) => fetchWorld(signal),
    staleTime: 5 * 60_000,
  });
}

/** Province boundaries — loaded once, drawn only when the camera is close enough. */
export function useProvinces(enabled = true) {
  return useQuery({
    queryKey: worldKeys.provinces(),
    queryFn: ({ signal }) => fetchProvinces(signal),
    staleTime: Number.POSITIVE_INFINITY,
    enabled,
  });
}

/** Detail panel data for the selected country. */
export function useCountryProfile(code: string | null) {
  return useQuery({
    queryKey: worldKeys.country(code ?? 'none'),
    queryFn: ({ signal }) => fetchCountryProfile(code as string, signal),
    enabled: Boolean(code),
    staleTime: 30_000,
  });
}

/**
 * Every administrative mutation invalidates the whole world tree, because a
 * country change also alters map features and province ownership.
 */
function useWorldMutation<TVariables, TResult>(mutationFn: (variables: TVariables) => Promise<TResult>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: worldKeys.all }),
  });
}

export function useCreateCountry() {
  return useWorldMutation(createCountry);
}

export function useUpdateCountry() {
  return useWorldMutation(
    (variables: { code: string; payload: Parameters<typeof updateCountry>[1] }) =>
      updateCountry(variables.code, variables.payload),
  );
}

export function useDeleteCountry() {
  return useWorldMutation((code: string) => deleteCountry(code));
}

export function useCreateProvince() {
  return useWorldMutation(
    (variables: { countryCode: string; payload: Parameters<typeof createProvince>[1] }) =>
      createProvince(variables.countryCode, variables.payload),
  );
}

export function useUpdateProvince() {
  return useWorldMutation(
    (variables: { provinceId: string; payload: Parameters<typeof updateProvince>[1] }) =>
      updateProvince(variables.provinceId, variables.payload),
  );
}

export function useTransferProvince() {
  return useWorldMutation(
    (variables: { provinceId: string; targetCode: string }) =>
      transferProvince(variables.provinceId, variables.targetCode),
  );
}
