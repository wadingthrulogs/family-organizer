import { useEffect, useState } from 'react';
import { useSettings, useUpdateSettingsMutation } from '../../hooks/useSettings';

export default function ServerSettings() {
  const { data } = useSettings();
  const updateSettings = useUpdateSettingsMutation();
  const [srvAppBaseUrl, setSrvAppBaseUrl] = useState('');
  const [srvGclientId, setSrvGclientId] = useState('');
  const [srvGclientSecret, setSrvGclientSecret] = useState('');
  const [srvOwApiKey, setSrvOwApiKey] = useState('');
  const [srvSmtpHost, setSrvSmtpHost] = useState('');
  const [srvSmtpPort, setSrvSmtpPort] = useState('');
  const [srvSmtpUser, setSrvSmtpUser] = useState('');
  const [srvSmtpPass, setSrvSmtpPass] = useState('');
  const [srvSmtpFrom, setSrvSmtpFrom] = useState('');
  const [srvVapidPub, setSrvVapidPub] = useState('');
  const [srvVapidPriv, setSrvVapidPriv] = useState('');
  const [srvSaving, setSrvSaving] = useState(false);
  const [srvNotice, setSrvNotice] = useState<{ tone: 'success' | 'error'; message: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    if (!data) return;
    if (data.appBaseUrl != null) setSrvAppBaseUrl(data.appBaseUrl);
    if (data.smtpHost != null) setSrvSmtpHost(data.smtpHost);
    if (data.smtpPort != null) setSrvSmtpPort(String(data.smtpPort));
    if (data.smtpUser != null) setSrvSmtpUser(data.smtpUser);
    if (data.smtpFrom != null) setSrvSmtpFrom(data.smtpFrom);
  }, [data]);

  return (
    <section>
      <h2 className="font-semibold text-heading">Server Configuration</h2>
      <p className="text-sm text-muted">API keys, SMTP, VAPID, and Google OAuth credentials.</p>
            <div className="mt-4 space-y-6">

              {/* App URL */}
              <div className="rounded-card border border-th-border-light p-4 space-y-3">
                <p className="text-sm font-semibold text-heading">App URL</p>
                <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                  App Base URL
                  <input
                    type="url"
                    className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                    value={srvAppBaseUrl}
                    onChange={(e) => setSrvAppBaseUrl(e.target.value)}
                    placeholder="https://your-organizer.example.com"
                  />
                </label>
                <p className="text-xs text-muted">Takes effect on next server restart.</p>
              </div>

              {/* Google OAuth */}
              <div className="rounded-card border border-th-border-light p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-heading">Google OAuth</p>
                  {(data?.googleClientId != null || data?.googleClientSecretSet) ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Credentials configured
                    </span>
                  ) : null}
                </div>
                <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                  Client ID
                  <input
                    type="text"
                    className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                    value={srvGclientId}
                    onChange={(e) => setSrvGclientId(e.target.value)}
                    placeholder={data?.googleClientId != null ? 'Leave blank to keep current' : 'Paste your OAuth client ID'}
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                  Client Secret
                  <input
                    type="password"
                    className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                    value={srvGclientSecret}
                    onChange={(e) => setSrvGclientSecret(e.target.value)}
                    placeholder={data?.googleClientSecretSet ? 'Leave blank to keep current' : 'Paste your client secret'}
                  />
                </label>

                {/* Required URIs for Google Cloud Console */}
                <div className="rounded-lg border border-th-border-light bg-th-page p-3 space-y-2">
                  <p className="text-xs font-semibold text-heading">Google Cloud Console — Required URIs</p>
                  {(() => {
                    const oauthBase = (srvAppBaseUrl || data?.appBaseUrl || '').replace(/\/$/, '');
                    if (!oauthBase) {
                      return <p className="text-xs text-muted">Set App Base URL above to generate these values.</p>;
                    }
                    const redirectUri = `${oauthBase}/api/v1/integrations/google/callback`;
                    const copyField = (key: string, value: string) => {
                      navigator.clipboard.writeText(value);
                      setCopiedField(key);
                      setTimeout(() => setCopiedField(null), 2000);
                    };
                    return (
                      <div className="space-y-2">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-form-label">Authorized JavaScript origins</span>
                          <div className="flex gap-2">
                            <input readOnly value={oauthBase} className="min-w-0 flex-1 rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary font-mono" />
                            <button type="button" onClick={() => copyField('origin', oauthBase)} className="shrink-0 rounded-lg border border-th-border px-3 py-2 text-xs font-semibold text-heading hover:bg-th-border transition-colors">
                              {copiedField === 'origin' ? '✓ Copied' : 'Copy'}
                            </button>
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <span className="text-xs font-semibold text-form-label">Authorized redirect URIs</span>
                          <div className="flex gap-2">
                            <input readOnly value={redirectUri} className="min-w-0 flex-1 rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary font-mono" />
                            <button type="button" onClick={() => copyField('redirect', redirectUri)} className="shrink-0 rounded-lg border border-th-border px-3 py-2 text-xs font-semibold text-heading hover:bg-th-border transition-colors">
                              {copiedField === 'redirect' ? '✓ Copied' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* Weather */}
              <div className="rounded-card border border-th-border-light p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-heading">Weather</p>
                  {data?.openweatherApiKeySet ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      API key configured
                    </span>
                  ) : null}
                </div>
                <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                  OpenWeather API Key
                  <input
                    type="password"
                    className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                    value={srvOwApiKey}
                    onChange={(e) => setSrvOwApiKey(e.target.value)}
                    placeholder={data?.openweatherApiKeySet ? 'Leave blank to keep current' : 'Paste your API key'}
                  />
                </label>
              </div>

              {/* SMTP */}
              <div className="rounded-card border border-th-border-light p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-heading">Email (SMTP)</p>
                  {data?.smtpPassSet ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      SMTP configured
                    </span>
                  ) : null}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                    Host
                    <input
                      type="text"
                      className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                      value={srvSmtpHost}
                      onChange={(e) => setSrvSmtpHost(e.target.value)}
                      placeholder="smtp.example.com"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                    Port
                    <input
                      type="number"
                      className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                      value={srvSmtpPort}
                      onChange={(e) => setSrvSmtpPort(e.target.value)}
                      placeholder="587"
                      min={1}
                      max={65535}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                    Username
                    <input
                      type="text"
                      className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                      value={srvSmtpUser}
                      onChange={(e) => setSrvSmtpUser(e.target.value)}
                      placeholder="user@example.com"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                    Password
                    <input
                      type="password"
                      className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                      value={srvSmtpPass}
                      onChange={(e) => setSrvSmtpPass(e.target.value)}
                      placeholder={data?.smtpPassSet ? 'Leave blank to keep current' : 'SMTP password'}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-form-label sm:col-span-2">
                    From address
                    <input
                      type="text"
                      className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                      value={srvSmtpFrom}
                      onChange={(e) => setSrvSmtpFrom(e.target.value)}
                      placeholder="Family Organizer <noreply@example.com>"
                    />
                  </label>
                </div>
              </div>

              {/* VAPID */}
              <div className="rounded-card border border-th-border-light p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-heading">Push Notifications (VAPID)</p>
                  {data?.pushVapidPublicKeySet ? (
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Keys configured
                    </span>
                  ) : null}
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                    Public Key
                    <input
                      type="password"
                      className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                      value={srvVapidPub}
                      onChange={(e) => setSrvVapidPub(e.target.value)}
                      placeholder={data?.pushVapidPublicKeySet ? 'Leave blank to keep current' : 'VAPID public key'}
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-xs font-semibold text-form-label">
                    Private Key
                    <input
                      type="password"
                      className="rounded-lg border border-th-border bg-th-input px-3 py-2 text-sm text-primary placeholder:text-faint font-mono"
                      value={srvVapidPriv}
                      onChange={(e) => setSrvVapidPriv(e.target.value)}
                      placeholder={data?.pushVapidPrivateKeySet ? 'Leave blank to keep current' : 'VAPID private key'}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-col gap-3">
              {srvNotice ? (
                <div
                  className={`rounded border px-3 py-2 text-sm ${srvNotice.tone === 'success' ? 'border-emerald-200 bg-emerald-50 text-emerald-700' : 'border-red-200 bg-red-50 text-red-700'}`}
                >
                  {srvNotice.message}
                </div>
              ) : null}
              <div className="flex justify-end">
                <button
                  type="button"
                  className="rounded-full bg-btn-primary px-6 py-2 text-sm text-btn-primary-text disabled:opacity-50"
                  disabled={srvSaving}
                  onClick={async () => {
                    setSrvSaving(true);
                    setSrvNotice(null);
                    try {
                      await updateSettings.mutateAsync({
                        appBaseUrl:        srvAppBaseUrl || null,
                        googleClientId:    srvGclientId || undefined,
                        googleClientSecret: srvGclientSecret || undefined,
                        openweatherApiKey: srvOwApiKey || undefined,
                        smtpHost:          srvSmtpHost || null,
                        smtpPort:          srvSmtpPort ? parseInt(srvSmtpPort, 10) : null,
                        smtpUser:          srvSmtpUser || null,
                        smtpPass:          srvSmtpPass || undefined,
                        smtpFrom:          srvSmtpFrom || null,
                        pushVapidPublicKey:  srvVapidPub || undefined,
                        pushVapidPrivateKey: srvVapidPriv || undefined,
                      });
                      // Clear write-only secret fields after save
                      setSrvGclientId('');
                      setSrvGclientSecret('');
                      setSrvOwApiKey('');
                      setSrvSmtpPass('');
                      setSrvVapidPub('');
                      setSrvVapidPriv('');
                      setSrvNotice({ tone: 'success', message: 'Server configuration saved.' });
                    } catch (err) {
                      setSrvNotice({
                        tone: 'error',
                        message: err instanceof Error ? err.message : 'Unable to save server configuration.',
                      });
                    } finally {
                      setSrvSaving(false);
                    }
                  }}
                >
                  {srvSaving ? 'Saving…' : 'Save server configuration'}
                </button>
              </div>
              </div>
            </div>
    </section>
  );
}
