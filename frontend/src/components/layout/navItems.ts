export interface NavItem {
  to: string;
  label: string;
  /** Matches `hiddenTabs` / `bottomTabKeys` values and lazy route keys. */
  key: string;
  icon: string;
}

export interface NavGroup {
  key: string;
  label: string;
  items: NavItem[];
}

/** Main destinations, grouped by what you're there to do. */
export const NAV_GROUPS: NavGroup[] = [
  {
    key: 'home',
    label: 'Home',
    items: [
      { to: '/', label: 'Dashboard', key: 'dashboard', icon: '⊞' },
      { to: '/calendar', label: 'Calendar', key: 'calendar', icon: '📅' },
    ],
  },
  {
    key: 'todo',
    label: 'To-do',
    items: [
      { to: '/tasks', label: 'Tasks', key: 'tasks', icon: '✓' },
      { to: '/chores', label: 'Chores', key: 'chores', icon: '🧹' },
    ],
  },
  {
    key: 'kitchen',
    label: 'Kitchen',
    items: [
      { to: '/grocery', label: 'Grocery', key: 'grocery', icon: '🛒' },
      { to: '/meal-plans', label: 'Meals', key: 'meal-plans', icon: '🍽️' },
      { to: '/inventory', label: 'Inventory', key: 'inventory', icon: '📦' },
    ],
  },
];

/** Housekeeping destinations — shown as icons in the header, not as tabs. */
export const UTILITY_NAV_ITEMS: NavItem[] = [
  { to: '/notifications', label: 'Notifications', key: 'notifications', icon: '🔔' },
  { to: '/settings', label: 'Settings', key: 'settings', icon: '⚙️' },
];

export const MAIN_NAV_ITEMS: NavItem[] = NAV_GROUPS.flatMap((group) => group.items);

export const ALL_NAV_ITEMS: NavItem[] = [...MAIN_NAV_ITEMS, ...UTILITY_NAV_ITEMS];

/** Tabs a household admin can hide. Dashboard and Settings always stay. */
export const HIDEABLE_NAV_ITEMS: NavItem[] = ALL_NAV_ITEMS.filter(
  (item) => item.key !== 'dashboard' && item.key !== 'settings'
);

/** Tabs that can be pinned to the mobile bottom bar. */
export const BOTTOM_BAR_CANDIDATES: NavItem[] = ALL_NAV_ITEMS.filter((item) => item.key !== 'settings');

export const DEFAULT_BOTTOM_TAB_KEYS = ['dashboard', 'tasks', 'grocery', 'meal-plans'];
export const MAX_BOTTOM_TABS = 4;
