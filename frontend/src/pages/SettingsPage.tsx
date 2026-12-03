import { useSearchParams } from 'react-router-dom';
import { useSettings } from '../hooks/useSettings';
import { useAuth } from '../hooks/useAuth';
import UserManagement from '../components/UserManagement';
import CommuteSettings from '../components/settings/CommuteSettings';
import GeneralSettings from '../components/settings/GeneralSettings';
import ThemeSettings from '../components/settings/ThemeSettings';
import NavigationSettings from '../components/settings/NavigationSettings';
import WeatherSettings from '../components/settings/WeatherSettings';
import GoogleCalendarSettings from '../components/settings/GoogleCalendarSettings';
import ServerSettings from '../components/settings/ServerSettings';
import BackupSettings from '../components/settings/BackupSettings';
import GuestDisplaySettings from '../components/settings/GuestDisplaySettings';

interface SectionDef {
  key: string;
  label: string;
  desc: string;
  icon: string;
}

interface SectionGroup {
  label: string;
  sections: SectionDef[];
}

function buildGroups(isAdmin: boolean): SectionGroup[] {
  const groups: SectionGroup[] = [
    {
      label: 'You',
      sections: [
        { key: 'appearance', label: 'Appearance', desc: 'Color theme', icon: '🎨' },
        { key: 'navigation', label: 'Menu & tabs', desc: 'Phone bottom bar, which tabs show', icon: '🧭' },
        ...(isAdmin ? [] : [{ key: 'account', label: 'Account', desc: 'Change your password', icon: '👤' }]),
      ],
    },
    {
      label: 'Household',
      sections: [
        { key: 'general', label: 'General', desc: 'Name, timezone, quiet hours', icon: '🏠' },
        { key: 'weather', label: 'Weather', desc: 'Location and units', icon: '⛅' },
        { key: 'commute', label: 'Commute', desc: 'Home address and route ETAs', icon: '🚗' },
        { key: 'google', label: 'Google Calendar', desc: 'Connected accounts and sync', icon: '📅' },
        { key: 'guest', label: 'Guest display', desc: 'Wi-Fi QR, reading list, display PIN', icon: '🛋️' },
      ],
    },
  ];
  if (isAdmin) {
    groups.push({
      label: 'Admin',
      sections: [
        { key: 'account', label: 'Users', desc: 'Members, roles, passwords', icon: '👥' },
        { key: 'server', label: 'Server', desc: 'API keys, email, push, OAuth', icon: '🔧' },
        { key: 'backup', label: 'Backup', desc: 'Export or restore data', icon: '💾' },
      ],
    });
  }
  return groups;
}

/** Section shown on wide screens when none is picked (phones show the list instead). */
const DEFAULT_SECTION = 'general';

function SectionBody({ sectionKey, isAdmin }: { sectionKey: string; isAdmin: boolean }) {
  switch (sectionKey) {
    case 'appearance':
      return <ThemeSettings />;
    case 'navigation':
      return <NavigationSettings isAdmin={isAdmin} />;
    case 'account':
      return <UserManagement />;
    case 'weather':
      return <WeatherSettings />;
    case 'commute':
      return <CommuteSettings />;
    case 'google':
      return <GoogleCalendarSettings />;
    case 'guest':
      return <GuestDisplaySettings />;
    case 'server':
      return <ServerSettings />;
    case 'backup':
      return <BackupSettings />;
    default:
      return <GeneralSettings isAdmin={isAdmin} />;
  }
}

function SettingsPage() {
  const { data, isLoading, isError, error, refetch } = useSettings();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const isAdmin = user?.role === 'ADMIN';

  const groups = buildGroups(isAdmin);
  const validKeys = groups.flatMap((group) => group.sections.map((section) => section.key));
  const requested = searchParams.get('section') ?? (searchParams.get('google') ? 'google' : null);
  // null = nothing picked: phones show the section list, wide screens the default section.
  const pickedKey = requested && validKeys.includes(requested) ? requested : null;
  const activeKey = pickedKey ?? DEFAULT_SECTION;

  const selectSection = (key: string | null) => {
    const next = new URLSearchParams(searchParams);
    if (key) next.set('section', key);
    else next.delete('section');
    setSearchParams(next);
  };

  const loadError = isError ? (error instanceof Error ? error.message : 'Unable to load settings right now.') : null;

  if (isLoading && !data) {
    return (
      <div className="rounded-card bg-card p-6 shadow-soft">
        <div className="h-5 w-1/3 animate-pulse rounded bg-skeleton-bright" />
        <div className="mt-2 h-3 w-1/2 animate-pulse rounded bg-hover-bg" />
        <div className="mt-6 space-y-3">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="h-12 animate-pulse rounded bg-hover-bg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-card bg-card p-4 shadow-soft md:p-6">
      <h1 className={`mb-4 font-display text-2xl text-heading md:mb-6 ${pickedKey ? 'hidden md:block' : ''}`}>Settings</h1>

      {loadError ? (
        <div className="mb-4 flex items-center justify-between rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          <span>{loadError}</span>
          <button type="button" onClick={() => refetch()} className="rounded-full border border-red-700 px-3 py-1 text-xs font-semibold">
            Retry
          </button>
        </div>
      ) : null}

      <div className="md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8">
        {/* Section list: the whole screen on phones (until a section is picked), a sidebar on wider screens */}
        <nav aria-label="Settings sections" className={pickedKey ? 'hidden md:block' : 'block'}>
          {groups.map((group) => (
            <div key={group.label} className="mb-5">
              <p className="mb-1.5 px-1 text-xs font-semibold uppercase tracking-wide text-muted">{group.label}</p>
              <ul className="space-y-1.5 md:space-y-0.5">
                {group.sections.map((section) => {
                  const isActive = section.key === activeKey;
                  return (
                    <li key={section.key}>
                      <button
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => selectSection(section.key)}
                        className={`flex min-h-[48px] w-full items-center gap-3 rounded-card border border-th-border px-4 py-2.5 text-left touch-manipulation md:border-transparent md:px-3 md:py-2 ${
                          isActive ? 'md:bg-nav-active md:text-nav-active-text' : 'md:hover:bg-hover-bg'
                        }`}
                      >
                        <span aria-hidden="true" className="text-lg leading-none">{section.icon}</span>
                        <span className="min-w-0 flex-1">
                          <span className={`block text-sm font-medium ${isActive ? 'text-heading md:text-inherit' : 'text-heading'}`}>
                            {section.label}
                          </span>
                          <span className="block text-xs text-muted md:hidden">{section.desc}</span>
                        </span>
                        <span aria-hidden="true" className="text-lg text-muted md:hidden">›</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Only the selected section is mounted, so nothing else fetches or re-renders. */}
        <div className={`min-w-0 ${pickedKey ? 'block' : 'hidden md:block'}`}>
          <button
            type="button"
            className="mb-3 flex min-h-[44px] items-center gap-1 pr-4 text-sm text-muted md:hidden"
            onClick={() => selectSection(null)}
          >
            ‹ Settings
          </button>
          <SectionBody key={activeKey} sectionKey={activeKey} isAdmin={isAdmin} />
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
