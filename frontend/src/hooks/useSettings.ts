import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchSettings, updateSettings } from '../api/settings';
import type { HouseholdSettings } from '../types/settings';

export function useSettings() {
  return useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
    staleTime: 60_000,
  });
}

export function useUpdateSettingsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<HouseholdSettings>) => updateSettings(payload),
    // Tab-visibility toggles should flip instantly rather than after the
    // round trip. Other fields (incl. write-only secrets) wait for the server.
    onMutate: async (payload) => {
      const { hiddenTabs } = payload;
      if (!hiddenTabs) return;
      await queryClient.cancelQueries({ queryKey: ['settings'] });
      queryClient.setQueryData<HouseholdSettings>(['settings'], (prev) => (prev ? { ...prev, hiddenTabs } : prev));
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['settings'] });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['settings'], data);
    },
  });
}
