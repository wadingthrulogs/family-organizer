import type { QueryClient, QueryKey } from '@tanstack/react-query';

type ListShape<T> = { items?: T[]; pages?: Array<{ items?: T[] }> };

function mapItems<T>(data: unknown, update: (items: T[]) => T[]): unknown {
  if (!data || typeof data !== 'object') return data;
  const shaped = data as ListShape<T>;
  if (Array.isArray(shaped.pages)) {
    return {
      ...shaped,
      pages: shaped.pages.map((page) => (Array.isArray(page.items) ? { ...page, items: update(page.items) } : page)),
    };
  }
  if (Array.isArray(shaped.items)) {
    return { ...shaped, items: update(shaped.items) };
  }
  return data;
}

/**
 * Apply a change to every cached list under `queryKey` right away, so the UI
 * responds to the tap instead of waiting on the request + refetch (which is
 * what made toggles feel laggy). Works on both plain `{ items }` responses and
 * infinite-query `{ pages: [{ items }] }` data.
 *
 * Returns a rollback function to call if the request fails.
 */
export async function applyOptimisticListUpdate<T>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  update: (items: T[]) => T[]
): Promise<() => void> {
  await queryClient.cancelQueries({ queryKey });
  const snapshot = queryClient.getQueriesData({ queryKey });
  queryClient.setQueriesData({ queryKey }, (old: unknown) => mapItems(old, update));
  return () => {
    snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data));
  };
}

/**
 * Refetch the real data once the last in-flight mutation with this key has
 * settled. Refetching after each one would let a response that predates a
 * still-pending change briefly undo it on screen when tapping quickly.
 */
export function settleOptimistic(queryClient: QueryClient, mutationKey: QueryKey, queryKey: QueryKey) {
  if (queryClient.isMutating({ mutationKey }) <= 1) {
    queryClient.invalidateQueries({ queryKey });
  }
}
