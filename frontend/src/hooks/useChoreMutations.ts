import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createChore, type CreateChorePayload, updateChore, type UpdateChorePayload, deleteChore, updateChoreAssignment, type UpdateAssignmentPayload, skipChoreAssignment, swapChoreAssignment } from '../api/chores';
import type { Chore, ChoreAssignment } from '../types/chore';
import { applyOptimisticListUpdate, settleOptimistic } from './optimisticList';

const CHORES_KEY = ['chores'];
const ASSIGNMENT_MUTATION_KEY = ['choreAssignment'];

function patchAssignment(assignmentId: number, patch: Partial<ChoreAssignment>) {
  return (chores: Chore[]) =>
    chores.map((chore) =>
      chore.assignments?.some((assignment) => assignment.id === assignmentId)
        ? {
            ...chore,
            assignments: chore.assignments.map((assignment) =>
              assignment.id === assignmentId ? { ...assignment, ...patch } : assignment
            ),
          }
        : chore
    );
}

export function useCreateChoreMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateChorePayload) => createChore(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chores'] });
    },
  });
}

export function useDeleteChoreMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (choreId: number) => deleteChore(choreId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chores'] });
    },
  });
}

export function useUpdateChoreMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ choreId, data }: { choreId: number; data: UpdateChorePayload }) =>
      updateChore(choreId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chores'] });
    },
  });
}

export function useUpdateAssignmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, data }: { assignmentId: number; data: UpdateAssignmentPayload }) =>
      updateChoreAssignment(assignmentId, data),
    mutationKey: ASSIGNMENT_MUTATION_KEY,
    onMutate: ({ assignmentId, data }) =>
      applyOptimisticListUpdate<Chore>(
        queryClient,
        CHORES_KEY,
        patchAssignment(assignmentId, data.state ? { state: data.state } : {})
      ),
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () => settleOptimistic(queryClient, ASSIGNMENT_MUTATION_KEY, CHORES_KEY),
  });
}

export function useSkipAssignmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, reason }: { assignmentId: number; reason?: string }) =>
      skipChoreAssignment(assignmentId, reason),
    mutationKey: ASSIGNMENT_MUTATION_KEY,
    onMutate: ({ assignmentId }) =>
      applyOptimisticListUpdate<Chore>(queryClient, CHORES_KEY, patchAssignment(assignmentId, { state: 'SKIPPED' })),
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () => settleOptimistic(queryClient, ASSIGNMENT_MUTATION_KEY, CHORES_KEY),
  });
}

export function useSwapAssignmentMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ assignmentId, targetUserId }: { assignmentId: number; targetUserId: number }) =>
      swapChoreAssignment(assignmentId, targetUserId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chores'] });
    },
  });
}
