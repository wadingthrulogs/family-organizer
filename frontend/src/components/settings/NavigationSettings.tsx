import { useSettings, useUpdateSettingsMutation } from '../../hooks/useSettings';
import { useUserPreferences, useUpdateUserPreferencesMutation } from '../../hooks/useUserPreferences';
import {
  BOTTOM_BAR_CANDIDATES,
  DEFAULT_BOTTOM_TAB_KEYS,
  HIDEABLE_NAV_ITEMS,
  MAX_BOTTOM_TABS,
} from '../layout/navItems';

export default function NavigationSettings({ isAdmin }: { isAdmin: boolean }) {
  const { data: settings } = useSettings();
  const updateSettings = useUpdateSettingsMutation();
  const { data: prefs } = useUserPreferences();
  const updatePrefs = useUpdateUserPreferencesMutation();

  const hiddenTabs = settings?.hiddenTabs ?? [];
  const bottomTabKeys = prefs?.dashboardConfig?.preferences?.bottomTabKeys ?? DEFAULT_BOTTOM_TAB_KEYS;
  const bottomBarFull = bottomTabKeys.length >= MAX_BOTTOM_TABS;

  const toggleHidden = (key: string) => {
    if (!isAdmin) return;
    const updated = hiddenTabs.includes(key) ? hiddenTabs.filter((t) => t !== key) : [...hiddenTabs, key];
    updateSettings.mutate({ hiddenTabs: updated });
  };

  const toggleBottomTab = (key: string) => {
    const isSelected = bottomTabKeys.includes(key);
    if (!isSelected && bottomBarFull) return;
    const newKeys = isSelected ? bottomTabKeys.filter((k) => k !== key) : [...bottomTabKeys, key];
    const existingConfig = prefs?.dashboardConfig ?? { slots: [] };
    updatePrefs.mutate({
      dashboardConfig: {
        ...existingConfig,
        preferences: { ...(existingConfig.preferences ?? {}), bottomTabKeys: newKeys },
      },
    });
  };

  return (
    <div className="space-y-8">
      <section>
        <div className="mb-4">
          <h2 className="font-semibold text-heading">Phone bottom bar</h2>
          <p className="text-sm text-muted">
            Pick up to {MAX_BOTTOM_TABS} tabs to pin to the bottom bar on phones. Everything else sits under More.
            Applies only to you.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {BOTTOM_BAR_CANDIDATES.map((tab) => {
            const isSelected = bottomTabKeys.includes(tab.key);
            const isDisabled = !isSelected && bottomBarFull;
            return (
              <button
                key={tab.key}
                type="button"
                disabled={isDisabled}
                aria-pressed={isSelected}
                onClick={() => toggleBottomTab(tab.key)}
                className={`flex min-h-[44px] select-none items-center gap-2 rounded-card border px-3 py-2 text-left text-sm ${
                  isSelected ? 'border-accent bg-accent/10 text-accent' : 'border-th-border bg-hover-bg text-faint'
                } ${isDisabled ? 'cursor-not-allowed opacity-40' : 'cursor-pointer'}`}
              >
                <span aria-hidden="true">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-faint">
          {bottomTabKeys.length}/{MAX_BOTTOM_TABS} selected
        </p>
      </section>

      <section className="border-t border-th-border-light pt-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold text-heading">Tabs shown in the menu</h2>
            <p className="text-sm text-muted">Turn off the parts of the app your household doesn&apos;t use. Applies to everyone.</p>
          </div>
          {!isAdmin && (
            <span className="flex items-center gap-1.5 rounded-full border border-th-border-light bg-hover-bg px-3 py-1 text-xs text-muted">
              <span aria-hidden="true">🔒</span> Admin only
            </span>
          )}
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {HIDEABLE_NAV_ITEMS.map((tab) => {
            const isHidden = hiddenTabs.includes(tab.key);
            return (
              <label
                key={tab.key}
                className={`flex min-h-[44px] select-none items-center gap-2 rounded-card border px-3 py-2 text-sm ${
                  isAdmin ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'
                } ${isHidden ? 'border-th-border bg-hover-bg text-faint' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}
              >
                <input
                  type="checkbox"
                  className="accent-emerald-600"
                  checked={!isHidden}
                  disabled={!isAdmin}
                  onChange={() => toggleHidden(tab.key)}
                />
                {tab.label}
              </label>
            );
          })}
        </div>
      </section>
    </div>
  );
}
