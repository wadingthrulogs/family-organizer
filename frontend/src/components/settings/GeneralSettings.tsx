import { useEffect, useState, type FormEvent } from 'react';
import { useSettings, useUpdateSettingsMutation } from '../../hooks/useSettings';
import type { HouseholdSettings } from '../../types/settings';

const timezones = ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles'];

type FormState = {
  householdName: string;
  timezone: string;
  quietStart: string;
  quietEnd: string;
};

const initialState: FormState = {
  householdName: '',
  timezone: 'America/New_York',
  quietStart: '21:30',
  quietEnd: '06:30',
};

function mapSettingsToFormState(settings?: HouseholdSettings | null): FormState {
  if (!settings) {
    return initialState;
  }
  return {
    householdName: settings.householdName ?? '',
    timezone: settings.timezone ?? 'America/New_York',
    quietStart: settings.quietHours?.start ?? '21:30',
    quietEnd: settings.quietHours?.end ?? '06:30',
  };
}

export default function GeneralSettings({ isAdmin }: { isAdmin: boolean }) {
  const { data } = useSettings();
  const updateSettings = useUpdateSettingsMutation();
  const [formState, setFormState] = useState<FormState>(() => mapSettingsToFormState(data));
  const [isDirty, setIsDirty] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    if (!data) {
      return;
    }
    setFormState(mapSettingsToFormState(data));
    setIsDirty(false);
  }, [data]);

  const handleChange = (key: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [key]: value }));
    setIsDirty(true);
    setJustSaved(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      await updateSettings.mutateAsync({
        householdName: formState.householdName,
        timezone: formState.timezone,
        quietHours: { start: formState.quietStart, end: formState.quietEnd },
      });
      setIsDirty(false);
      setJustSaved(true);
    } catch {
      // surfaced below via updateSettings.error
    }
  };

  const saving = updateSettings.isPending;
  const saveError = updateSettings.isError
    ? updateSettings.error instanceof Error
      ? updateSettings.error.message
      : 'Unable to save settings right now.'
    : null;

  return (
    <section>
      <h2 className="font-semibold text-heading">General</h2>
      <p className="mb-4 text-sm text-muted">Household name, timezone, and quiet hours for notifications.</p>
      {saveError ? <p className="mb-4 text-sm text-red-600">{saveError}</p> : null}
      {justSaved && !saving ? <p className="mb-4 text-sm text-emerald-600">Settings saved.</p> : null}
      {!isAdmin && (
        <div className="mb-4 flex items-center gap-2 rounded-card border border-th-border-light bg-hover-bg px-4 py-3 text-sm text-muted">
          <span aria-hidden="true">🔒</span>
          <span>Household settings are managed by an administrator.</span>
        </div>
      )}
      <form className="grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-2 text-sm font-semibold text-form-label">
          Household name
          <input
            className="rounded-card border border-th-border px-3 py-2 disabled:opacity-60"
            value={formState.householdName}
            onChange={(event) => handleChange('householdName', event.target.value)}
            disabled={!isAdmin}
            required
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-form-label">
          Timezone
          <select
            className="rounded-card border border-th-border px-3 py-2 disabled:opacity-60"
            value={formState.timezone}
            onChange={(event) => handleChange('timezone', event.target.value)}
            disabled={!isAdmin}
          >
            {timezones.map((zone) => (
              <option key={zone} value={zone}>
                {zone}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-form-label">
          Quiet hours start
          <input
            type="time"
            className="rounded-card border border-th-border px-3 py-2 disabled:opacity-60"
            value={formState.quietStart}
            onChange={(event) => handleChange('quietStart', event.target.value)}
            disabled={!isAdmin}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm font-semibold text-form-label">
          Quiet hours end
          <input
            type="time"
            className="rounded-card border border-th-border px-3 py-2 disabled:opacity-60"
            value={formState.quietEnd}
            onChange={(event) => handleChange('quietEnd', event.target.value)}
            disabled={!isAdmin}
          />
        </label>
        {isAdmin && (
          <div className="md:col-span-2 flex justify-end gap-3">
            <button
              type="button"
              className="rounded-full border border-th-border px-5 py-2 text-sm"
              disabled={!isDirty || saving}
              onClick={() => {
                setFormState(mapSettingsToFormState(data));
                setIsDirty(false);
              }}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-full bg-btn-primary px-5 py-2 text-sm text-btn-primary-text disabled:opacity-50"
              disabled={!isDirty || saving}
            >
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        )}
      </form>
    </section>
  );
}
