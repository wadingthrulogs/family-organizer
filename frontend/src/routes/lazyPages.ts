import { lazy } from 'react';

// Route chunks, keyed by nav key. Kept in one place so the nav can warm a
// chunk before the tap lands (see `preloadRoute`) instead of the user waiting
// on a spinner for the download + parse — noticeable on the Pi.
const loaders = {
  calendar: () => import('../pages/CalendarPage'),
  tasks: () => import('../pages/TasksPage'),
  chores: () => import('../pages/ChoresPage'),
  grocery: () => import('../pages/GroceryPage'),
  inventory: () => import('../pages/InventoryPage'),
  'meal-plans': () => import('../pages/MealPlanPage'),
  notifications: () => import('../pages/NotificationsPage'),
  settings: () => import('../pages/SettingsPage'),
  register: () => import('../pages/RegisterPage'),
} as const;

export type LazyRouteKey = keyof typeof loaders;

export const CalendarPage = lazy(loaders.calendar);
export const TasksPage = lazy(loaders.tasks);
export const ChoresPage = lazy(loaders.chores);
export const GroceryPage = lazy(loaders.grocery);
export const InventoryPage = lazy(loaders.inventory);
export const MealPlanPage = lazy(loaders['meal-plans']);
export const NotificationsPage = lazy(loaders.notifications);
export const SettingsPage = lazy(loaders.settings);
export const RegisterPage = lazy(loaders.register);

/** Start fetching a route's chunk. Safe to call repeatedly — import() dedupes. */
export function preloadRoute(key: string) {
  const load = (loaders as Record<string, (() => Promise<unknown>) | undefined>)[key];
  if (load) void load().catch(() => {});
}

/** Warm the given route chunks once the browser is idle. Returns a cancel fn. */
export function preloadRoutesWhenIdle(keys: string[]) {
  const run = () => keys.forEach(preloadRoute);
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(run, { timeout: 5000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 2500);
  return () => window.clearTimeout(id);
}
