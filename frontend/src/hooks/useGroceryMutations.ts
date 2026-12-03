import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  updateGroceryItem,
  type UpdateGroceryItemPayload,
  createGroceryItem,
  type CreateGroceryItemPayload,
  createGroceryList,
  type CreateGroceryListPayload,
  updateGroceryList,
  type UpdateGroceryListPayload,
  deleteGroceryList,
  deleteGroceryItem,
  bulkAddGroceryItems,
  addLowStockToGroceryList,
} from '../api/grocery';
import type { GroceryItem, GroceryList } from '../types/grocery';
import { applyOptimisticListUpdate, settleOptimistic } from './optimisticList';

const LISTS_KEY = ['groceryLists'];
const ITEM_MUTATION_KEY = ['groceryItem'];

function mapListItems(listId: number, update: (items: GroceryItem[]) => GroceryItem[]) {
  return (lists: GroceryList[]) =>
    lists.map((list) => (list.id === listId && list.items ? { ...list, items: update(list.items) } : list));
}

export function useCreateGroceryListMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateGroceryListPayload) => createGroceryList(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
    },
  });
}

export function useUpdateGroceryListMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, data }: { listId: number; data: UpdateGroceryListPayload }) =>
      updateGroceryList(listId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
    },
  });
}

export function useCreateGroceryItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, data }: { listId: number; data: CreateGroceryItemPayload }) => createGroceryItem(listId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
    },
  });
}

export function useUpdateGroceryItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, itemId, data }: { listId: number; itemId: number; data: UpdateGroceryItemPayload }) =>
      updateGroceryItem(listId, itemId, data),
    mutationKey: ITEM_MUTATION_KEY,
    onMutate: ({ listId, itemId, data }) =>
      applyOptimisticListUpdate<GroceryList>(
        queryClient,
        LISTS_KEY,
        mapListItems(listId, (items) =>
          items.map((item) => (item.id === itemId ? ({ ...item, ...data } as GroceryItem) : item))
        )
      ),
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () => settleOptimistic(queryClient, ITEM_MUTATION_KEY, LISTS_KEY),
  });
}

export function useDeleteGroceryListMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listId: number) => deleteGroceryList(listId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
    },
  });
}

export function useDeleteGroceryItemMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, itemId }: { listId: number; itemId: number }) => deleteGroceryItem(listId, itemId),
    mutationKey: ITEM_MUTATION_KEY,
    onMutate: ({ listId, itemId }) =>
      applyOptimisticListUpdate<GroceryList>(
        queryClient,
        LISTS_KEY,
        mapListItems(listId, (items) => items.filter((item) => item.id !== itemId))
      ),
    onError: (_error, _variables, rollback) => rollback?.(),
    onSettled: () => settleOptimistic(queryClient, ITEM_MUTATION_KEY, LISTS_KEY),
  });
}

export function useBulkAddGroceryItemsMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ listId, text }: { listId: number; text: string }) => bulkAddGroceryItems(listId, text),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
    },
  });
}

export function useAddLowStockToGroceryMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (listId: number) => addLowStockToGroceryList(listId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['groceryLists'] });
    },
  });
}
