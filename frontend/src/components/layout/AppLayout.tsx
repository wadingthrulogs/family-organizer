import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useSettings } from '../../hooks/useSettings';
import { useToday } from '../../hooks/useToday';
import { useAuth } from '../../hooks/useAuth';
import { useUserPreferences } from '../../hooks/useUserPreferences';
import { preloadRoute, preloadRoutesWhenIdle } from '../../routes/lazyPages';
import {
  ALL_NAV_ITEMS,
  DEFAULT_BOTTOM_TAB_KEYS,
  NAV_GROUPS,
  UTILITY_NAV_ITEMS,
  type NavItem,
} from './navItems';

/** Warm a route chunk as soon as a finger/pointer heads for its link. */
function preloadHandlers(item: NavItem) {
  const warm = () => preloadRoute(item.key);
  return { onPointerEnter: warm, onPointerDown: warm, onFocus: warm };
}

function isItemActive(item: NavItem, pathname: string) {
  return item.to === '/' ? pathname === '/' : pathname === item.to || pathname.startsWith(`${item.to}/`);
}

function ContentFallback() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-th-border border-t-btn-primary" />
    </div>
  );
}

export function AppLayout() {
  const { data: settings } = useSettings();
  const { user, logout } = useAuth();
  const { data: prefs } = useUserPreferences();
  const location = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const isDashboard = location.pathname === '/';
  const bgImageUrl = isDashboard ? prefs?.dashboardConfig?.preferences?.backgroundImageUrl : undefined;
  const bgOpacity = isDashboard ? (prefs?.dashboardConfig?.preferences?.backgroundOverlay ?? 1) : 0;
  const bgFit = isDashboard ? (prefs?.dashboardConfig?.preferences?.backgroundFit ?? 'cover') : 'cover';

  // A user-uploaded photo takes precedence over the theme's own background
  // (painted by body::before — see index.css).
  useEffect(() => {
    if (bgImageUrl) document.body.dataset.userBg = '';
    else delete document.body.dataset.userBg;
    return () => { delete document.body.dataset.userBg; };
  }, [bgImageUrl]);
  // Same frozen-at-mount trap the widgets had: with [] this header kept
  // showing whichever day the app was opened on.
  const dayKey = useToday();
  const formattedDate = useMemo(() => {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date());
  }, [dayKey]);
  const householdName = settings?.householdName?.trim() ? settings.householdName : 'Harbor Family';
  const hiddenTabs = settings?.hiddenTabs;
  const bottomTabKeys = prefs?.dashboardConfig?.preferences?.bottomTabKeys ?? DEFAULT_BOTTOM_TAB_KEYS;

  const { visibleGroups, visibleUtility, bottomTabs, moreGroups, moreUtility } = useMemo(() => {
    const isVisible = (item: NavItem) => !(hiddenTabs ?? []).includes(item.key);
    const inBottomBar = (item: NavItem) => bottomTabKeys.includes(item.key);
    const groups = NAV_GROUPS.map((group) => ({ ...group, items: group.items.filter(isVisible) })).filter(
      (group) => group.items.length > 0
    );
    const utility = UTILITY_NAV_ITEMS.filter(isVisible);
    return {
      visibleGroups: groups,
      visibleUtility: utility,
      bottomTabs: ALL_NAV_ITEMS.filter((item) => isVisible(item) && inBottomBar(item)),
      // Whatever isn't pinned to the bottom bar lives in the More sheet.
      moreGroups: groups
        .map((group) => ({ ...group, items: group.items.filter((item) => !inBottomBar(item)) }))
        .filter((group) => group.items.length > 0),
      moreUtility: utility.filter((item) => !inBottomBar(item)),
    };
  }, [hiddenTabs, bottomTabKeys]);

  const moreIsActive =
    [...moreGroups.flatMap((group) => group.items), ...moreUtility].some((item) =>
      isItemActive(item, location.pathname)
    );
  const hasMore = moreGroups.length > 0 || moreUtility.length > 0;

  const displayName = user?.username ?? 'User';
  const roleLabel = user?.role ? user.role.charAt(0) + user.role.slice(1).toLowerCase() : '';
  const initials = useMemo(() => {
    return displayName
      .split(/\s+/)
      .map((word) => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('') || 'U';
  }, [displayName]);

  // Close any open menu when the route changes.
  useEffect(() => {
    setMoreOpen(false);
    setAvatarMenuOpen(false);
  }, [location.pathname]);

  // Once the shell is up and the browser is idle, fetch the other pages'
  // code so tapping a tab swaps instantly instead of showing a spinner.
  const preloadKeys = useMemo(
    () => [...visibleGroups.flatMap((group) => group.items), ...visibleUtility].map((item) => item.key).join(','),
    [visibleGroups, visibleUtility]
  );
  useEffect(() => preloadRoutesWhenIdle(preloadKeys.split(',')), [preloadKeys]);

  const widthClass = isDashboard ? 'max-w-[1800px]' : 'max-w-6xl';

  return (
    <div className="page-root min-h-screen">
      {bgImageUrl && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            backgroundImage: `url(${bgImageUrl})`,
            backgroundSize: bgFit,
            backgroundPosition: 'center',
            opacity: bgOpacity,
            zIndex: 0,
          }}
        />
      )}
      {/* Solid background on purpose: backdrop-blur re-composites the whole
          strip on every scroll frame, which the Pi's GPU can't keep up with. */}
      <header className="sticky top-0 z-20 border-b border-th-border bg-page">
        {/* Always full width (not per-page) so the menu doesn't shift between pages. */}
        <div className="mx-auto flex max-w-[1800px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2">
          {/* Date — hidden on mobile */}
          <div className="hidden shrink-0 md:block">
            <p className="text-xs uppercase tracking-wide text-muted">Today</p>
            <p className="font-display text-lg leading-tight text-heading">{formattedDate}</p>
          </div>

          {/* Desktop nav — grouped; drops to its own row below xl */}
          <nav
            aria-label="Main"
            className="order-last hidden w-full items-center gap-1.5 overflow-x-auto md:flex xl:order-none xl:w-auto xl:flex-1 xl:justify-center"
          >
            {visibleGroups.map((group, index) => (
              <div key={group.key} role="group" aria-label={group.label} className="flex shrink-0 items-center gap-1.5">
                {index > 0 && <span aria-hidden="true" className="mx-1.5 h-6 w-px bg-th-border" />}
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    {...preloadHandlers(item)}
                    className={({ isActive }) =>
                      `inline-flex min-h-[48px] shrink-0 items-center gap-1.5 rounded-pill px-3.5 text-[0.95em] font-medium touch-manipulation ${
                        isActive ? 'bg-nav-active text-nav-active-text' : 'bg-nav-pill text-nav-pill-text'
                      }`
                    }
                  >
                    <span aria-hidden="true" className="leading-none">{item.icon}</span>
                    {item.label}
                  </NavLink>
                ))}
              </div>
            ))}
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            {/* Notifications / Settings — desktop only (mobile has them under More) */}
            {visibleUtility.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                aria-label={item.label}
                title={item.label}
                {...preloadHandlers(item)}
                className={({ isActive }) =>
                  `hidden h-12 w-12 items-center justify-center rounded-full text-lg touch-manipulation md:inline-flex ${
                    isActive ? 'bg-nav-active text-nav-active-text' : 'bg-nav-pill text-nav-pill-text'
                  }`
                }
              >
                <span aria-hidden="true">{item.icon}</span>
              </NavLink>
            ))}
            {/* Avatar — opens the account menu (who's signed in + sign out) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setAvatarMenuOpen((v) => !v)}
                className="flex h-12 w-12 items-center justify-center rounded-full bg-accent font-semibold text-btn-primary-text touch-manipulation"
                aria-label="Account menu"
                aria-haspopup="menu"
                aria-expanded={avatarMenuOpen}
              >
                {initials}
              </button>
              {avatarMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setAvatarMenuOpen(false)} />
                  <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-card border border-th-border bg-card shadow-soft">
                    <div className="flex items-center gap-3 border-b border-th-border px-4 py-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-btn-primary-text">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-heading">{displayName}</p>
                        <p className="truncate text-xs text-muted">{roleLabel} · {householdName}</p>
                      </div>
                    </div>
                    <NavLink
                      to="/settings?section=account"
                      role="menuitem"
                      onPointerDown={() => preloadRoute('settings')}
                      onClick={() => setAvatarMenuOpen(false)}
                      className="block px-4 py-3 text-sm text-secondary hover:bg-hover-bg"
                    >
                      Account settings
                    </NavLink>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => { setAvatarMenuOpen(false); logout(); }}
                      className="w-full border-t border-th-border-light px-4 py-3 text-left text-sm text-secondary hover:bg-hover-bg"
                    >
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </header>
      <main className={`mx-auto px-4 py-4 pb-[calc(6rem+env(safe-area-inset-bottom))] md:pb-4 ${widthClass}`}>
        {/* Suspense lives inside the shell so the header and nav stay put
            (and tappable) while a page's code loads. */}
        <Suspense fallback={<ContentFallback />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Mobile "More" sheet — everything not pinned to the bottom bar, grouped */}
      {moreOpen && (
        <div className="md:hidden">
          {/* Stops above the bottom bar so its tabs stay tappable while the sheet is open. */}
          <div
            className="fixed inset-x-0 top-0 z-40 bg-black/40"
            style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
            onClick={() => setMoreOpen(false)}
          />
          <div
            className="fixed inset-x-0 z-40 max-h-[70vh] overflow-y-auto rounded-t-2xl border-t border-th-border bg-card px-4 pb-4 pt-3 shadow-soft"
            style={{ bottom: 'calc(3.5rem + env(safe-area-inset-bottom))' }}
          >
            <div aria-hidden="true" className="mx-auto mb-3 h-1 w-10 rounded-full bg-th-border" />
            {[...moreGroups, ...(moreUtility.length > 0 ? [{ key: 'more', label: 'More', items: moreUtility }] : [])].map(
              (group) => (
                <div key={group.key} className="mb-3">
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">{group.label}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {group.items.map((item) => (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        {...preloadHandlers(item)}
                        onClick={() => setMoreOpen(false)}
                        className={({ isActive }) =>
                          `flex min-h-[64px] flex-col items-center justify-center gap-1 rounded-card border px-2 py-2 text-xs font-medium touch-manipulation ${
                            isActive ? 'border-accent text-accent' : 'border-th-border-light text-secondary'
                          }`
                        }
                      >
                        <span aria-hidden="true" className="text-xl leading-none">{item.icon}</span>
                        <span>{item.label}</span>
                      </NavLink>
                    ))}
                  </div>
                </div>
              )
            )}
          </div>
        </div>
      )}

      {/* Mobile bottom tab bar — visible only on small screens */}
      <nav
        aria-label="Main"
        className="fixed bottom-0 left-0 right-0 z-30 flex border-t border-th-border bg-page md:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        {bottomTabs.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            {...preloadHandlers(item)}
            className={({ isActive }) =>
              `flex min-h-[3.5rem] flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium touch-manipulation ${
                isActive && !moreOpen ? 'text-accent' : 'text-muted'
              }`
            }
            onClick={() => setMoreOpen(false)}
          >
            <span aria-hidden="true" className="text-lg leading-none">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}

        {hasMore && (
          <button
            type="button"
            onClick={() => setMoreOpen((v) => !v)}
            aria-expanded={moreOpen}
            className={`flex min-h-[3.5rem] flex-1 flex-col items-center justify-center gap-0.5 py-2 text-xs font-medium touch-manipulation ${
              moreOpen || moreIsActive ? 'text-accent' : 'text-muted'
            }`}
          >
            <span aria-hidden="true" className="text-lg leading-none">⋯</span>
            <span>More</span>
          </button>
        )}
      </nav>
    </div>
  );
}

export default AppLayout;
