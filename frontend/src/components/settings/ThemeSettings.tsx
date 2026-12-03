import { useTheme, THEMES } from '../../contexts/ThemeContext';

export default function ThemeSettings() {
  const { theme, setTheme } = useTheme();

  return (
    <section>
      <h2 className="font-semibold text-heading">Theme</h2>
      <p className="text-sm text-muted mb-4">Choose a color theme for the interface.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {THEMES.map((t) => {
          const active = theme === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTheme(t.id)}
              className={`group relative flex flex-col items-center gap-2 rounded-card border-2 p-3 text-sm transition-all ${
                active
                  ? 'border-accent ring-2 ring-accent/30 shadow-soft'
                  : 'border-th-border hover:border-muted'
              }`}
            >
              {/* Color swatch row */}
              <div className="flex w-full gap-1 rounded-md overflow-hidden h-6">
                <div className="flex-1" style={{ backgroundColor: t.colors.bg }} />
                <div className="flex-1" style={{ backgroundColor: t.colors.card }} />
                <div className="flex-1" style={{ backgroundColor: t.colors.accent }} />
                <div className="flex-1" style={{ backgroundColor: t.colors.text }} />
              </div>
              <span className="text-xs font-medium text-primary truncate w-full text-center">
                {t.name}
              </span>
              {active && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-[10px] text-btn-primary-text font-bold">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
