import { useEffect, useState } from 'react';
import { useSettings } from '../../hooks/useSettings';
import { api } from '../../api/client';

export default function WeatherSettings() {
  const { data: settings, refetch } = useSettings();
  const [location, setLocation] = useState(settings?.weatherLocation || '');
  const [units, setUnits] = useState(settings?.weatherUnits || 'imperial');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setLocation(settings.weatherLocation || '');
      setUnits(settings.weatherUnits || 'imperial');
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patch('/settings', { weatherLocation: location, weatherUnits: units });
      await refetch();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      // silent
    } finally {
      setSaving(false);
    }
  };

  return (
    <section>
      <h2 className="font-semibold text-heading">Weather</h2>
      <p className="text-sm text-muted mb-4">Configure the weather widget on your dashboard.</p>
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <label className="block text-xs text-muted mb-1">Location</label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Chicago, IL, US or London, GB"
            className="w-full rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint"
          />
        </div>
        <div>
          <label className="block text-xs text-muted mb-1">Units</label>
          <select
            value={units}
            onChange={(e) => setUnits(e.target.value as 'imperial' | 'metric')}
            className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary"
          >
            <option value="imperial">°F (Imperial)</option>
            <option value="metric">°C (Metric)</option>
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="rounded-full bg-btn-primary px-5 py-2 text-sm text-btn-primary-text disabled:opacity-50"
          >
            {saving ? 'Saving…' : saved ? '✓ Saved' : 'Save'}
          </button>
        </div>
      </div>
    </section>
  );
}
