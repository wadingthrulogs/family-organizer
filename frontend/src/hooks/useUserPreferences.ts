import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchUserPreferences,
  updateUserPreferences,
  type UserPreferences,
} from '../api/userPreferences';

export function useUserPreferences() {
  return useQuery({
    queryKey: ['userPreferences'],
    queryFn: fetchUserPreferences,
    staleTime: 60_000,
  });
}

export function useUpdateUserPreferencesMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: Partial<Pick<UserPreferences, 'theme' | 'seasonalTheme' | 'dashboardConfig' | 'kioskConfig' | 'guestConfig' | 'hiddenTabs'>>) =>
      updateUserPreferences(payload),
    // Reflect the change immediately; the server response (or a refetch on
    // failure) settles it afterwards.
    onMutate: async (payload) => {
      await queryClient.cancelQueries({ queryKey: ['userPreferences'] });
      queryClient.setQueryData<UserPreferences>(['userPreferences'], (prev) => (prev ? { ...prev, ...payload } : prev));
    },
    onError: () => {
      queryClient.invalidateQueries({ queryKey: ['userPreferences'] });
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['userPreferences'], data);
    },
  });
}
