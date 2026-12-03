import { useTheme, THEMES, type ThemeGroup, type ThemeMeta } from '../../contexts/ThemeContext';
import { SEASONAL_SCHEDULE_TEXT } from '../../lib/seasonalTheme';

const THEME_GROUPS: { group: ThemeGroup; title: string; hint: string }[] = [
  { group: 'classic', title: 'Classic', hint: 'Colour palettes.' },
  { group: 'seasonal', title: 'Seasonal & fun', hint: 'Fonts, buttons and backgrounds too.' },
];

function ThemePreviewCard({ meta, active, onSelect }: { meta: ThemeMeta; active: boolean; onSelect: () => void }) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      className={`group relative flex flex-col overflow-hidden rounded-card border-2 text-left transition-all ${
        active ? 'border-accent ring-2 ring-accent/30 shadow-soft' : 'border-th-border hover:border-muted'
      }`}
    >
      {/* Live preview: everything inside inherits the previewed theme's tokens
          from its data-theme attribute, so it's a real render, not a swatch. */}
      <div data-theme={meta.id} className="theme-preview h-24 w-full">
        <div className="mx-3 mt-3 rounded-card border border-th-border bg-card p-2 shadow-soft">
          <p className="font-display text-base leading-tight text-heading truncate">Aa Family</p>
          <div className="mt-1.5 flex items-center gap-1.5">
            <span className="btn-primary px-2.5 py-0.5 text-[11px] leading-4">Add</span>
            <span className="btn-secondary btn-pill px-2.5 py-0.5 text-[11px] leading-4 text-secondary">Skip</span>
            <span className="ml-auto h-3 w-3 shrink-0 rounded-full bg-accent" />
          </div>
        </div>
      </div>
      <div className="w-full px-3 py-2">
        <p className="text-xs font-medium text-primary truncate">{meta.name}</p>
        {meta.blurb && <p className="text-[11px] text-muted truncate">{meta.blurb}</p>}
      </div>
      {active && (
        <span className="absolute top-1.5 right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] text-btn-primary-text font-bold">
          ✓
        </span>
      )}
    </button>
  );
}

export default function ThemeSettings() {
  const { theme, setTheme, seasonal, setSeasonal, effectiveTheme } = useTheme();
  const activeSeasonal = seasonal && effectiveTheme !== theme
    ? THEMES.find((t) => t.id === effectiveTheme)
    : undefined;

  return (
    <section>
      <h2 className="font-semibold text-heading">Theme</h2>
      <p className="text-sm text-muted mb-4">Choose a look for the interface.</p>

      {THEME_GROUPS.map(({ group, title, hint }) => (
        <div key={group} className="mb-6">
          <div className="mb-2 flex items-baseline gap-2">
            <h3 className="text-sm font-semibold text-heading">{title}</h3>
            <span className="text-xs text-muted">{hint}</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {THEMES.filter((t) => t.group === group).map((t) => (
              <ThemePreviewCard key={t.id} meta={t} active={theme === t.id} onSelect={() => setTheme(t.id)} />
            ))}
          </div>
        </div>
      ))}

      <label className="flex cursor-pointer items-start gap-3 rounded-card border border-th-border bg-card-alt p-4">
        <input
          type="checkbox"
          className="mt-1 accent-emerald-600"
          checked={seasonal}
          onChange={(e) => setSeasonal(e.target.checked)}
        />
        <span>
          <span className="block font-medium text-heading">Seasonal themes</span>
          <span className="block text-sm text-muted">{SEASONAL_SCHEDULE_TEXT}</span>
          {activeSeasonal && (
            <span className="mt-1 block text-xs font-medium text-accent">
              Showing {activeSeasonal.name} right now.
            </span>
          )}
        </span>
      </label>
    </section>
  );
}
