import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  useGoogleConnectMutation,
  useGoogleDisconnectMutation,
  useGoogleIntegration,
  useGoogleSyncMutation,
  useGoogleFullSyncMutation,
  useGoogleSyncAllMutation,
} from '../../hooks/useGoogleIntegration';

export default function GoogleCalendarSettings() {
  const {
    data: integration,
    isLoading: integrationLoading,
    isError: integrationError,
    error: integrationErrorValue,
    refetch: refetchIntegration,
    isFetching: integrationFetching,
  } = useGoogleIntegration();
  const connectGoogle = useGoogleConnectMutation();
  const disconnectGoogle = useGoogleDisconnectMutation();
  const syncGoogle = useGoogleSyncMutation();
  const fullSyncGoogle = useGoogleFullSyncMutation();
  const syncAllGoogle = useGoogleSyncAllMutation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [integrationNotice, setIntegrationNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);

  const googleParam = searchParams.get('google');
  const googleReason = searchParams.get('reason');

  // Landing back here from the Google OAuth redirect: show the outcome, then
  // tidy the URL (keeping this section selected).
  useEffect(() => {
    if (!googleParam) {
      return;
    }
    setIntegrationNotice({
      tone: googleParam === 'connected' ? 'success' : 'error',
      message: googleParam === 'connected' ? 'Google Calendar connected. Events will begin syncing shortly.' : mapGoogleReason(googleReason),
    });
    const next = new URLSearchParams(searchParams);
    next.delete('google');
    next.delete('reason');
    next.set('section', 'google');
    setSearchParams(next, { replace: true });
  }, [googleParam, googleReason, searchParams, setSearchParams]);

  const handleGoogleConnect = async (loginHint?: string) => {
    try {
      const url = await connectGoogle.mutateAsync({ loginHint });
      window.location.assign(url);
    } catch (err) {
      setIntegrationNotice({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to start Google authorization.',
      });
    }
  };

  const handleGoogleDisconnect = async (accountId: number, email: string) => {
    const confirmed = window.confirm(`Disconnect ${email}? Events will stop syncing but remain visible.`);
    if (!confirmed) {
      return;
    }
    try {
      await disconnectGoogle.mutateAsync(accountId);
      setIntegrationNotice({ tone: 'success', message: `${email} disconnected.` });
    } catch (err) {
      setIntegrationNotice({
        tone: 'error',
        message: err instanceof Error ? err.message : 'Unable to disconnect Google right now.',
      });
    }
  };

  const extractApiErrorMessage = (err: unknown, fallback: string): string => {
    const apiMsg = (err as { response?: { data?: { error?: { message?: string } } } })?.response?.data?.error?.message;
    if (apiMsg) return apiMsg;
    return err instanceof Error ? err.message : fallback;
  };

  const handleGoogleSync = async (accountId: number) => {
    try {
      const result = await syncGoogle.mutateAsync(accountId);
      setIntegrationNotice({ tone: 'success', message: result?.message ?? 'Sync completed.' });
      await refetchIntegration();
    } catch (err) {
      setIntegrationNotice({
        tone: 'error',
        message: extractApiErrorMessage(err, 'Unable to sync Google Calendar.'),
      });
    }
  };

  const handleGoogleFullSync = async (accountId: number) => {
    try {
      const result = await fullSyncGoogle.mutateAsync(accountId);
      setIntegrationNotice({ tone: 'success', message: result?.message ?? 'Full re-sync complete.' });
      await refetchIntegration();
    } catch (err) {
      setIntegrationNotice({
        tone: 'error',
        message: extractApiErrorMessage(err, 'Unable to run full re-sync.'),
      });
    }
  };

  const integrationLoadError = integrationError
    ? integrationErrorValue instanceof Error
      ? integrationErrorValue.message
      : 'Unable to load Google integration right now.'
    : null;
  const googleAccounts = integration?.accounts ?? [];
  const googleConnected = googleAccounts.length > 0;
  const connecting = connectGoogle.isPending;
  const disconnecting = disconnectGoogle.isPending;
  const syncing = syncGoogle.isPending || syncAllGoogle.isPending || fullSyncGoogle.isPending;

  return (
      <section>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold text-heading">Google Calendar</h2>
            <p className="text-sm text-muted">Keep the family board in sync with Google.</p>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span
              className={`rounded-full border px-3 py-1 text-xs font-semibold ${googleConnected ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-th-border bg-hover-bg text-secondary'}`}
            >
              {googleConnected ? `${googleAccounts.length} account${googleAccounts.length > 1 ? 's' : ''} connected` : 'Not connected'}
            </span>
            {integrationFetching ? <span className="text-faint">Refreshing…</span> : null}
            <button
              type="button"
              className="rounded-full border border-th-border px-4 py-1.5 text-xs font-medium text-heading"
              onClick={() => handleGoogleConnect()}
              disabled={connecting}
            >
              {connecting ? 'Preparing…' : googleConnected ? 'Add Google Account' : 'Connect Google'}
            </button>
          </div>
        </div>
        {integrationNotice ? (
          <div
            className={`mt-4 rounded border px-3 py-2 text-sm ${integrationNotice.tone === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}
          >
            {integrationNotice.message}
          </div>
        ) : null}
        {integrationLoadError ? (
          <div className="mt-4 flex items-center justify-between rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
            <span>{integrationLoadError}</span>
            <button
              type="button"
              className="rounded-full border border-red-600 px-3 py-1 text-xs font-semibold"
              onClick={() => refetchIntegration()}
            >
              Retry
            </button>
          </div>
        ) : null}
        {integrationLoading ? (
          <div className="mt-4 space-y-3">
            {[0, 1].map((skeleton) => (
              <div key={skeleton} className="h-12 animate-pulse rounded-card bg-hover-bg" />
            ))}
          </div>
        ) : googleAccounts.length > 0 ? (
          <div className="mt-4 space-y-4">
            {googleAccounts.map((account) => {
              const authNeeded = account.lastSyncError === 'invalid_grant';
              const otherSyncError = account.lastSyncError && !authNeeded;
              return (
              <div key={account.id} className="rounded-card border border-th-border-light p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-heading">{account.email}</p>
                    {account.displayName ? <p className="text-xs text-muted">{account.displayName}</p> : null}
                    <p className="text-xs text-faint">Last sync: {formatSyncTimestamp(account.lastSyncedAt)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="rounded-full border border-th-border px-3 py-1 text-xs"
                      onClick={() => handleGoogleSync(account.id)}
                      disabled={syncing}
                    >
                      {syncing ? 'Syncing…' : 'Sync'}
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-th-border px-3 py-1 text-xs"
                      onClick={() => handleGoogleFullSync(account.id)}
                      disabled={syncing}
                      title="Clears sync tokens and re-fetches every event from Google. Use this to repair drift or remove stale events."
                    >
                      {fullSyncGoogle.isPending ? 'Re-syncing…' : 'Force full re-sync'}
                    </button>
                    <button
                      type="button"
                      className="rounded-full border border-red-200 px-3 py-1 text-xs text-red-600"
                      onClick={() => handleGoogleDisconnect(account.id, account.email)}
                      disabled={disconnecting}
                    >
                      {disconnecting ? 'Removing…' : 'Disconnect'}
                    </button>
                  </div>
                </div>
                {authNeeded ? (
                  <div className="mt-3 rounded-card border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    <p className="font-semibold">Reauthorization required</p>
                    <p className="mt-1">
                      Google revoked the sync token for this account (last error{' '}
                      {formatSyncTimestamp(account.lastSyncErrorAt)}). Sync has been failing — calendar data is stale.
                      Disconnect this account and reconnect it to issue a fresh refresh token.
                    </p>
                  </div>
                ) : otherSyncError ? (
                  <div className="mt-3 rounded-card border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    <p className="font-semibold">Last sync failed</p>
                    <p className="mt-1">
                      Error <span className="font-mono">{account.lastSyncError}</span> at{' '}
                      {formatSyncTimestamp(account.lastSyncErrorAt)}. Try Sync or Force full re-sync.
                    </p>
                  </div>
                ) : null}
                {account.calendars.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {account.calendars.map((calendar) => (
                      <li key={calendar.id} className="flex items-center justify-between rounded border border-th-border-light px-3 py-2">
                        <p className="text-sm text-heading">{calendar.displayName}</p>
                        {calendar.colorHex ? (
                          <span className="h-3 w-3 rounded-full" style={{ backgroundColor: calendar.colorHex }} title={calendar.colorHex} />
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 text-xs text-muted">No calendars found for this account.</p>
                )}
              </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted">
            Connect to Google Calendar to pull everyone&apos;s existing events into the Organizer timeline.
          </p>
        )}
        {googleAccounts.length > 1 ? (
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="button"
              className="rounded-full border border-th-border px-5 py-2 text-sm"
              onClick={async () => {
                try {
                  const result = await syncAllGoogle.mutateAsync();
                  setIntegrationNotice({ tone: 'success', message: result?.message ?? 'All accounts synced.' });
                  await refetchIntegration();
                } catch (err) {
                  setIntegrationNotice({
                    tone: 'error',
                    message: extractApiErrorMessage(err, 'Unable to sync all accounts.'),
                  });
                }
              }}
              disabled={syncing}
            >
              {syncing ? 'Syncing…' : 'Sync All'}
            </button>
          </div>
        ) : null}
      </section>
  );
}

function formatSyncTimestamp(value?: string | null) {
  if (!value) {
    return 'pending';
  }
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  } catch {
    return 'pending';
  }
}

function mapGoogleReason(code?: string | null) {
  switch (code) {
    case 'state_mismatch':
      return 'We could not verify the Google response. Try again.';
    case 'missing_code':
      return 'Google did not send a verification code. Please try again.';
    case 'missing_refresh_token':
      return 'Google did not grant long-lived access. Try reconnecting and accept the permissions prompt.';
    default:
      return 'Unable to connect to Google Calendar right now.';
  }
}
