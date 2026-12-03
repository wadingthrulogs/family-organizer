import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createTask, deleteTask, updateTask, type CreateTaskPayload, type UpdateTaskPayload } from '../api/tasks';
import type { Task } from '../types/task';
import { applyOptimisticListUpdate, settleOptimistic } from './optimisticList';

const TASKS_KEY = ['tasks'];
const TASK_MUTATION_KEY = ['task'];

export function useCreateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateTaskPayload) => createTask(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
    },
  });
}

export function useUpdateTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ taskId, data }: { taskId: number; data: UpdateTaskPayload }) => updateTask(taskId, data),
    mutationKey: TASK_MUTATION_KEY,
    onMutate: ({ taskId, data }) => {
      // Assignees come back from the server as full objects; leave them for the refetch.
      const fields = { ...data };
      delete fields.assigneeUserIds;
      return applyOptimisticListUpdate<Task>(queryClient, TASKS_KEY, (tasks) =>
        tasks.map((task) => (task.id === taskId ? ({ ...task, ...fields } as Task) : task))
      );
    },
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () => settleOptimistic(queryClient, TASK_MUTATION_KEY, TASKS_KEY),
  });
}

export function useDeleteTaskMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (taskId: number) => deleteTask(taskId),
    mutationKey: TASK_MUTATION_KEY,
    onMutate: (taskId) =>
      applyOptimisticListUpdate<Task>(queryClient, TASKS_KEY, (tasks) => tasks.filter((task) => task.id !== taskId)),
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () => settleOptimistic(queryClient, TASK_MUTATION_KEY, TASKS_KEY),
  });
}
