import { useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Globe,
  Image as ImageIcon,
  KeyRound,
  Plus,
  RefreshCw,
  Search,
  Smartphone,
  Upload,
  Wifi,
  X,
} from 'lucide-react';
import {
  INITIAL_APPS,
  INITIAL_ARTIFACTS,
  INITIAL_DEVICES,
  INITIAL_INBOX,
  INITIAL_PROXIES,
  INITIAL_SECRETS,
} from '../data/resources';

interface PageProps {
  sidebarOpen: boolean;
}

/* ============================================================
   1. DEVICES PAGE (/devices)
   ============================================================ */
export function DevicesPage({ sidebarOpen }: PageProps) {
  const [devices, setDevices] = useState(INITIAL_DEVICES);
  const [search, setSearch] = useQueryState('dq', parseAsString.withDefault(''));
  const [filter, setFilter] = useQueryState('df', parseAsString.withDefault('all'));
  const [selectedId, setSelectedId] = useQueryState(
    'device',
    parseAsString.withDefault(INITIAL_DEVICES[0].id)
  );
  const [toast, setToast] = useState<string | null>(null);
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const filtered = devices.filter((d) => {
    const fOk =
      filter === 'all' ||
      (filter === 'Cloud' && d.kind === 'Cloud') ||
      (filter === 'iOS' && d.platform === 'iOS') ||
      (filter === 'Android' && d.platform === 'Android');
    if (!fOk) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.name.toLowerCase().includes(q) ||
      d.osVersion.toLowerCase().includes(q) ||
      (d.agentName ?? '').toLowerCase().includes(q)
    );
  });

  const selected = devices.find((d) => d.id === selectedId) ?? null;

  const handleAddDevice = () => {
    const next = {
      id: `dev-${Date.now()}`,
      name: `Cloud iPhone 16 #${devices.length + 1}`,
      platform: 'iOS' as const,
      osVersion: 'iOS 26.1',
      kind: 'Cloud' as const,
      status: 'Ready' as const,
      agentName: null,
      internet: "The phone's own connection",
      wifiPaired: true,
      installedApps: ['Safari', 'Settings'],
      runsToday: 0,
    };
    setDevices((prev) => [next, ...prev]);
    void setSelectedId(next.id);
    flash('Provisioned new cloud device');
  };

  return (
    <div className="res-frame">
      <div className="ui-agk">
        <header className={`ui-agk-head ${!sidebarOpen ? 'ui-agk-head--inset' : ''}`}>
          <h1 className="ui-agk-title">Devices</h1>
          <label className="ui-agk-search">
            <Search size={14} />
            <input
              type="search"
              placeholder="Search devices"
              value={search}
              onChange={(e) => void setSearch(e.target.value || null)}
            />
          </label>
          <button type="button" className="ui-agk-btn" onClick={handleAddDevice}>
            <Plus size={14} />
            <span>Add device</span>
          </button>
        </header>

        <div className="ui-agk-scroll">
          <div className="ui-agk-body">
            <div className="ui-agk-chips" role="tablist" aria-label="Device filters">
              {(['all', 'Cloud', 'iOS', 'Android'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab}
                  onClick={() => void setFilter(tab === 'all' ? null : tab)}
                >
                  {tab === 'all' ? 'All' : tab}
                </button>
              ))}
            </div>

            <div className="dev-grid">
              {filtered.map((dev) => (
                <button
                  key={dev.id}
                  type="button"
                  className="dev-card"
                  data-selected={selected?.id === dev.id ? 'true' : undefined}
                  onClick={() => void setSelectedId(dev.id)}
                >
                  <div className="dev-card__stage">
                    <div className="dev-phone-mock">
                      <div className="dev-phone-mock__screen">
                        <span className="dev-phone-mock__notch" />
                        <span
                          className="dev-phone-mock__dot"
                          style={{
                            background:
                              dev.status === 'Running'
                                ? '#0070d6'
                                : dev.status === 'Ready'
                                  ? '#16a34a'
                                  : '#a8a29e',
                          }}
                        />
                        <span style={{ fontSize: 9, color: 'rgba(0,0,0,0.45)' }}>
                          {dev.platform}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="dev-card__info">
                    <div className="dev-card__title-row">
                      <b>{dev.name}</b>
                      <span
                        className={`ui-agk-badge ${
                          dev.status === 'Running'
                            ? 'ui-agk-badge--blue'
                            : dev.status === 'Ready'
                              ? 'ui-agk-badge--green'
                              : ''
                        }`}
                      >
                        {dev.status}
                      </span>
                    </div>
                    <span className="dev-card__sub">
                      {dev.osVersion} · {dev.kind}
                    </span>
                    <span className="dev-card__sub">
                      {dev.agentName ? `Agent: ${dev.agentName}` : 'No agent attached'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {selected && (
        <aside className="res-panel" aria-label="Device details">
          <div className="res-panel__head">
            <span className="res-panel__title">
              <Smartphone size={15} />
              <span>{selected.name}</span>
            </span>
            <button
              type="button"
              className="v2-icon-btn"
              aria-label="Close device panel"
              onClick={() => void setSelectedId(null)}
            >
              <X size={15} />
            </button>
          </div>
          <div className="res-panel__body">
            <div className="res-panel__kv">
              <div className="res-panel__kv-row">
                <span>Status</span>
                <b>{selected.status}</b>
              </div>
              <div className="res-panel__kv-row">
                <span>Device</span>
                <b>
                  {selected.osVersion} ({selected.kind})
                </b>
              </div>
              <div className="res-panel__kv-row">
                <span>Agent</span>
                <b>{selected.agentName ?? 'None'}</b>
              </div>
              <div className="res-panel__kv-row">
                <span>Internet</span>
                <b>{selected.internet}</b>
              </div>
              <div className="res-panel__kv-row">
                <span>Wi-Fi pairing (iOS 26)</span>
                <b>{selected.wifiPaired ? 'Paired' : 'Not paired'}</b>
              </div>
            </div>

            <div className="res-panel__section">
              <span className="res-panel__section-label">
                Installed apps ({selected.installedApps.length})
              </span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {selected.installedApps.map((app) => (
                  <span key={app} className="ui-agk-badge">
                    {app}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              <button
                type="button"
                className="ui-agk-btn ui-agk-btn--primary"
                style={{ flex: 1 }}
                onClick={() => flash(`Connected agent to ${selected.name}`)}
              >
                Connect your agent
              </button>
              <button
                type="button"
                className="ui-agk-btn"
                onClick={() => flash('Device reset queued (5–10 min)')}
              >
                <RefreshCw size={13} />
              </button>
            </div>
          </div>
        </aside>
      )}
      {toast && <div className="settings-toast">{toast}</div>}
    </div>
  );
}

/* ============================================================
   2. INTERNET PAGE (/internet)
   ============================================================ */
export function InternetPage({ sidebarOpen }: PageProps) {
  const [proxies, setProxies] = useState(INITIAL_PROXIES);
  const [selectedId, setSelectedId] = useQueryState(
    'proxy',
    parseAsString.withDefault(INITIAL_PROXIES[0].id)
  );
  const [toast, setToast] = useState<string | null>(null);
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };
  const selected = proxies.find((p) => p.id === selectedId) ?? null;

  const rotateIp = (id: string) => {
    const oct = Math.floor(20 + Math.random() * 200);
    setProxies((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, ipv4: `198.51.100.${oct}` } : p
      )
    );
    flash('IP address rotated');
  };

  return (
    <div className="res-frame">
      <div className="ui-agk">
        <header className={`ui-agk-head ${!sidebarOpen ? 'ui-agk-head--inset' : ''}`}>
          <h1 className="ui-agk-title">Internet</h1>
          <button
            type="button"
            className="ui-agk-btn"
            style={{ marginLeft: 'auto' }}
            onClick={() => flash('SOCKS5 / residential proxy wizard opened')}
          >
            <Plus size={14} />
            <span>Add internet</span>
          </button>
        </header>

        <div className="ui-agk-scroll">
          <div className="ui-agk-body">
            <section className="ui-agk-sect">
              <h2 className="ui-agk-shead">
                Connections
                <span className="ui-agk-shead__n">{proxies.length}</span>
              </h2>
              <p className="ui-agk-shead__text">
                Connect your agent&apos;s phone to the internet with residential or SOCKS5 endpoints.
              </p>

              <ul className="ui-agk-tiles">
                {proxies.map((px) => (
                  <li key={px.id}>
                    <button
                      type="button"
                      className="ui-agk-tile"
                      style={{ width: '100%' }}
                      data-selected={selected?.id === px.id ? 'true' : undefined}
                      onClick={() => void setSelectedId(px.id)}
                    >
                      <div className="ui-agk-tile__top">
                        <span
                          className="ui-agk-mark"
                          style={{ '--agk-tone': 'var(--agk-c-blue)' } as React.CSSProperties}
                        >
                          <Globe size={14} />
                        </span>
                        <span className="ui-agk-badge ui-agk-badge--green">
                          {px.status}
                        </span>
                      </div>
                      <div>
                        <h3 className="ui-agk-tile__name">{px.nickname}</h3>
                        <p className="ui-agk-tile__desc">
                          {px.city}, {px.state} · {px.ipv4}
                        </p>
                      </div>
                      <div className="ui-agk-tile__foot">
                        <span>{px.type}</span>
                        <span>
                          {px.phones.length
                            ? `${px.phones.length} phone`
                            : 'Not used by any phone.'}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>

      {selected && (
        <aside className="res-panel" aria-label="Proxy details">
          <div className="res-panel__head">
            <span className="res-panel__title">
              <Wifi size={15} />
              <span>{selected.nickname}</span>
            </span>
            <button
              type="button"
              className="v2-icon-btn"
              onClick={() => void setSelectedId(null)}
            >
              <X size={15} />
            </button>
          </div>
          <div className="res-panel__body">
            <div className="res-panel__section">
              <span className="res-panel__section-label">IP Address &amp; Location</span>
              <div className="res-panel__kv">
                <div className="res-panel__kv-row">
                  <span>Region</span>
                  <b>{selected.region}</b>
                </div>
                <div className="res-panel__kv-row">
                  <span>State &amp; City</span>
                  <b>
                    {selected.state}, {selected.city}
                  </b>
                </div>
                <div className="res-panel__kv-row">
                  <span>IPv4</span>
                  <b className="settings-mono">{selected.ipv4}</b>
                </div>
                <div className="res-panel__kv-row">
                  <span>ASN</span>
                  <b>{selected.asn}</b>
                </div>
              </div>
            </div>

            <div className="res-panel__section">
              <span className="res-panel__section-label">Smart GPS &amp; Timezone</span>
              <div className="res-panel__kv">
                <div className="res-panel__kv-row">
                  <span>Sync mode</span>
                  <b>Automatically follows IP</b>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
              <button
                type="button"
                className="ui-agk-btn"
                style={{ flex: 1 }}
                onClick={() => {
                  navigator.clipboard?.writeText(selected.endpoint).catch(() => {});
                  flash('Copied to the clipboard.');
                }}
              >
                <Copy size={13} />
                Copy endpoint
              </button>
              <button
                type="button"
                className="ui-agk-btn ui-agk-btn--primary"
                onClick={() => rotateIp(selected.id)}
              >
                <RefreshCw size={13} />
                Rotate IP
              </button>
            </div>
          </div>
        </aside>
      )}
      {toast && <div className="settings-toast">{toast}</div>}
    </div>
  );
}

/* ============================================================
   3. APPS PAGE (/apps)
   ============================================================ */
export function AppsPage({ sidebarOpen }: PageProps) {
  const [apps, setApps] = useState(INITIAL_APPS);
  const [search, setSearch] = useQueryState('aq', parseAsString.withDefault(''));
  const [cat, setCat] = useQueryState('acat', parseAsString.withDefault('all'));

  const q = search.trim().toLowerCase();
  const filtered = apps.filter((a) => {
    const cOk =
      cat === 'all' ||
      (cat === 'Installed' ? a.installed : a.category === cat);
    if (!cOk) return false;
    if (!q) return true;
    return (
      a.name.toLowerCase().includes(q) || a.bundleId.toLowerCase().includes(q)
    );
  });

  const toggleInstall = (id: string) => {
    setApps((prev) =>
      prev.map((a) =>
        a.id === id
          ? {
              ...a,
              installed: !a.installed,
              devices: !a.installed ? ['Cloud iPhone 16 Pro'] : [],
            }
          : a
      )
    );
  };

  return (
    <div className="res-frame">
      <div className="ui-agk">
        <header className={`ui-agk-head ${!sidebarOpen ? 'ui-agk-head--inset' : ''}`}>
          <h1 className="ui-agk-title">Apps</h1>
          <label className="ui-agk-search">
            <Search size={14} />
            <input
              type="search"
              placeholder="Search mobile apps"
              value={search}
              onChange={(e) => void setSearch(e.target.value || null)}
            />
          </label>
        </header>

        <div className="ui-agk-scroll">
          <div className="ui-agk-body">
            <div className="ui-agk-chips" role="tablist">
              {(['all', 'Installed', 'Commerce', 'Productivity', 'Social', 'Utilities'] as const).map(
                (c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={cat === c}
                    onClick={() => void setCat(c === 'all' ? null : c)}
                  >
                    {c === 'all' ? 'All' : c}
                  </button>
                )
              )}
            </div>

            <ul className="ui-agk-tiles">
              {filtered.map((app) => (
                <li key={app.id}>
                  <div className="ui-agk-tile" style={{ cursor: 'default' }}>
                    <div className="ui-agk-tile__top">
                      <span
                        className="ui-agk-mark"
                        style={{ background: app.color, color: '#fff', fontWeight: 600, fontSize: 12 }}
                      >
                        {app.name.charAt(0)}
                      </span>
                      <button
                        type="button"
                        className={`ui-agk-btn ${
                          app.installed ? '' : 'ui-agk-btn--primary'
                        }`}
                        style={{ height: 24, padding: '0 9px', fontSize: 12 }}
                        onClick={() => toggleInstall(app.id)}
                      >
                        {app.installed ? 'Uninstall' : 'Install'}
                      </button>
                    </div>
                    <div>
                      <h3 className="ui-agk-tile__name">{app.name}</h3>
                      <p className="ui-agk-tile__desc settings-mono">
                        {app.bundleId}
                      </p>
                    </div>
                    <div className="ui-agk-tile__foot">
                      <span>v{app.version}</span>
                      <span>
                        {app.devices.length
                          ? `${app.devices.length} device${app.devices.length > 1 ? 's' : ''}`
                          : app.category}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   4. INBOX PAGE (/inbox)
   ============================================================ */
export function InboxPage({ sidebarOpen }: PageProps) {
  const [messages, setMessages] = useState(INITIAL_INBOX);
  const [filter, setFilter] = useQueryState('if', parseAsString.withDefault('all'));
  const [selectedId, setSelectedId] = useQueryState(
    'msg',
    parseAsString.withDefault(INITIAL_INBOX[0].id)
  );
  const [copied, setCopied] = useState(false);

  const filtered = messages.filter(
    (m) => filter === 'all' || m.channel === filter
  );
  const selected = filtered.find((m) => m.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="res-frame">
      <div className="ui-agk">
        <header className={`ui-agk-head ${!sidebarOpen ? 'ui-agk-head--inset' : ''}`}>
          <h1 className="ui-agk-title">Inbox</h1>
          <div className="ui-agk-chips" style={{ margin: 0, marginLeft: 8 }}>
            {(['all', 'SMS', 'Email'] as const).map((f) => (
              <button
                key={f}
                type="button"
                aria-selected={filter === f}
                onClick={() => void setFilter(f === 'all' ? null : f)}
              >
                {f === 'all' ? 'All' : f}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="ui-agk-btn"
            style={{ marginLeft: 'auto' }}
          >
            <Plus size={14} />
            <span>Get SMS number</span>
          </button>
        </header>

        <div className="inbox-split">
          <div className="inbox-list">
            {filtered.map((m) => (
              <button
                key={m.id}
                type="button"
                className="inbox-row"
                aria-selected={selected?.id === m.id}
                onClick={() => void setSelectedId(m.id)}
              >
                <div className="inbox-row__top">
                  <b>{m.sender}</b>
                  <span>{m.receivedAt}</span>
                </div>
                <div className="inbox-row__sub">{m.subject}</div>
              </button>
            ))}
          </div>

          {selected && (
            <div className="inbox-detail">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: 16, fontWeight: 500, color: 'var(--v2-ink)' }}>
                    {selected.subject}
                  </h2>
                  <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--v2-ink-hint)' }}>
                    From {selected.sender} via {selected.channel} · {selected.receivedAt}
                  </p>
                </div>
                <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12.5 }}>
                  <span>Share with agent</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={selected.sharedWithAgent}
                    className="ui-switch"
                    data-on={selected.sharedWithAgent ? 'true' : undefined}
                    onClick={() =>
                      setMessages((prev) =>
                        prev.map((item) =>
                          item.id === selected.id
                            ? { ...item, sharedWithAgent: !item.sharedWithAgent }
                            : item
                        )
                      )
                    }
                  >
                    <span className="ui-switch__thumb" />
                  </button>
                </label>
              </div>

              {selected.code && (
                <div className="inbox-otp-box">
                  <strong>{selected.code}</strong>
                  <button
                    type="button"
                    className="ui-agk-btn"
                    onClick={() => {
                      navigator.clipboard?.writeText(selected.code!).catch(() => {});
                      setCopied(true);
                      setTimeout(() => setCopied(false), 1500);
                    }}
                  >
                    {copied ? <Check size={13} /> : <Copy size={13} />}
                    {copied ? 'Copied' : 'Copy code'}
                  </button>
                </div>
              )}

              <div className="ui-sg-card" style={{ padding: 16, marginTop: 0 }}>
                <p style={{ margin: 0, fontSize: 13.5, lineHeight: '21px', color: 'var(--v2-ink)' }}>
                  {selected.body}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   5. SECRETS PAGE (/vault)
   ============================================================ */
export function SecretsPage({ sidebarOpen }: PageProps) {
  const [secrets, setSecrets] = useState(INITIAL_SECRETS);
  const [search, setSearch] = useQueryState('vq', parseAsString.withDefault(''));
  const [selectedId, setSelectedId] = useQueryState(
    'secret',
    parseAsString.withDefault(INITIAL_SECRETS[0].id)
  );
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const filtered = secrets.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.name.toLowerCase().includes(q) || s.appScope.toLowerCase().includes(q)
    );
  });

  const selected = secrets.find((s) => s.id === selectedId) ?? null;

  return (
    <div className="res-frame">
      <div className="ui-agk">
        <header className={`ui-agk-head ${!sidebarOpen ? 'ui-agk-head--inset' : ''}`}>
          <h1 className="ui-agk-title">Secrets</h1>
          <label className="ui-agk-search">
            <Search size={14} />
            <input
              type="search"
              placeholder="Search secrets"
              value={search}
              onChange={(e) => void setSearch(e.target.value || null)}
            />
          </label>
          <button
            type="button"
            className="ui-agk-btn"
            onClick={() => {
              const next = {
                id: `sec-${Date.now()}`,
                name: 'New App Credential',
                appScope: 'Any app',
                updatedAt: 'Just now',
                phones: [],
                fields: [
                  { key: 'Username', value: 'user@example.com', masked: false },
                  { key: 'Password', value: '••••••••••••', masked: true },
                ],
              };
              setSecrets((prev) => [next, ...prev]);
              void setSelectedId(next.id);
            }}
          >
            <Plus size={14} />
            <span>Add secret</span>
          </button>
        </header>

        <div className="ui-agk-scroll">
          <div className="ui-agk-body">
            <p className="ui-agk-shead__text" style={{ margin: 0 }}>
              Encrypted and stored securely. Agents type credentials directly without reading raw values.
            </p>
            <ul className="ui-agk-tiles">
              {filtered.map((sec) => (
                <li key={sec.id}>
                  <button
                    type="button"
                    className="ui-agk-tile"
                    style={{ width: '100%' }}
                    data-selected={selected?.id === sec.id ? 'true' : undefined}
                    onClick={() => void setSelectedId(sec.id)}
                  >
                    <div className="ui-agk-tile__top">
                      <span
                        className="ui-agk-mark"
                        style={{ '--agk-tone': 'var(--agk-c-amber)' } as React.CSSProperties}
                      >
                        <KeyRound size={14} />
                      </span>
                      <span className="ui-agk-badge">{sec.appScope}</span>
                    </div>
                    <div>
                      <h3 className="ui-agk-tile__name">{sec.name}</h3>
                      <p className="ui-agk-tile__desc">
                        {sec.fields.length} encrypted fields
                      </p>
                    </div>
                    <div className="ui-agk-tile__foot">
                      <span>Last Updated {sec.updatedAt}</span>
                      <span>{sec.phones.length || 'No'} phones</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {selected && (
        <aside className="res-panel" aria-label="Secret details">
          <div className="res-panel__head">
            <span className="res-panel__title">
              <KeyRound size={15} />
              <span>{selected.name}</span>
            </span>
            <button
              type="button"
              className="v2-icon-btn"
              onClick={() => void setSelectedId(null)}
            >
              <X size={15} />
            </button>
          </div>
          <div className="res-panel__body">
            <div className="res-panel__section">
              <span className="res-panel__section-label">Fields</span>
              <div className="res-panel__kv">
                {selected.fields.map((f) => {
                  const key = `${selected.id}-${f.key}`;
                  const show = !f.masked || !!revealed[key];
                  return (
                    <div key={f.key} className="res-panel__kv-row">
                      <span>{f.key}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                        <b className="settings-mono">
                          {show ? (f.masked ? 's3cr3t_demo_key' : f.value) : f.value}
                        </b>
                        {f.masked && (
                          <button
                            type="button"
                            className="v2-icon-btn"
                            style={{ width: 22, height: 22 }}
                            onClick={() =>
                              setRevealed((prev) => ({ ...prev, [key]: !prev[key] }))
                            }
                          >
                            {show ? <EyeOff size={12} /> : <Eye size={12} />}
                          </button>
                        )}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}

/* ============================================================
   6. ARTIFACTS PAGE (/sheets)
   ============================================================ */
export function ArtifactsPage({ sidebarOpen }: PageProps) {
  const [search, setSearch] = useQueryState('sq', parseAsString.withDefault(''));
  const [kind, setKind] = useQueryState('kind', parseAsString.withDefault('all'));
  const [selectedId, setSelectedId] = useQueryState(
    'artifact',
    parseAsString.withDefault(INITIAL_ARTIFACTS[0].id)
  );

  const filtered = INITIAL_ARTIFACTS.filter((a) => {
    const kOk = kind === 'all' || a.kind === kind;
    if (!kOk) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || a.agent.toLowerCase().includes(q);
  });

  const selected = filtered.find((a) => a.id === selectedId) ?? filtered[0] ?? null;

  return (
    <div className="res-frame">
      <div className="ui-agk">
        <header className={`ui-agk-head ${!sidebarOpen ? 'ui-agk-head--inset' : ''}`}>
          <h1 className="ui-agk-title">Artifacts</h1>
          <label className="ui-agk-search">
            <Search size={14} />
            <input
              type="search"
              placeholder="Search artifacts"
              value={search}
              onChange={(e) => void setSearch(e.target.value || null)}
            />
          </label>
          <button type="button" className="ui-agk-btn">
            <Upload size={14} />
            <span>Upload files</span>
          </button>
        </header>

        <div className="ui-agk-scroll">
          <div className="ui-agk-body">
            <div className="ui-agk-chips" role="tablist">
              {(['all', 'CSV', 'JSON', 'IMG'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  role="tab"
                  aria-selected={kind === k}
                  onClick={() => void setKind(k === 'all' ? null : k)}
                >
                  {k === 'all' ? 'All' : k}
                </button>
              ))}
            </div>

            <ul className="ui-agk-tiles">
              {filtered.map((art) => (
                <li key={art.id}>
                  <button
                    type="button"
                    className="ui-agk-tile"
                    style={{ width: '100%' }}
                    data-selected={selected?.id === art.id ? 'true' : undefined}
                    onClick={() => void setSelectedId(art.id)}
                  >
                    <div className="ui-agk-tile__top">
                      <span
                        className="ui-agk-mark"
                        style={{
                          '--agk-tone':
                            art.kind === 'IMG'
                              ? 'var(--agk-c-pink)'
                              : 'var(--agk-c-teal)',
                        } as React.CSSProperties}
                      >
                        {art.kind === 'IMG' ? (
                          <ImageIcon size={14} />
                        ) : (
                          <FileSpreadsheet size={14} />
                        )}
                      </span>
                      <span className="ui-agk-badge">{art.kind}</span>
                    </div>
                    <div>
                      <h3 className="ui-agk-tile__name">{art.name}</h3>
                      <p className="ui-agk-tile__desc">From {art.agent}</p>
                    </div>
                    <div className="ui-agk-tile__foot">
                      <span>{art.size}</span>
                      <span>{art.createdAt}</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>

            {selected && (
              <section className="ui-sg-card" style={{ overflow: 'hidden', marginTop: 0 }}>
                <div
                  style={{
                    padding: '10px 14px',
                    borderBottom: '0.5px solid rgba(0,0,0,0.06)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <b style={{ fontSize: 13, fontWeight: 500 }}>{selected.name}</b>
                  <span style={{ fontSize: 12, color: 'var(--v2-ink-hint)' }}>
                    {selected.size} · {selected.createdAt}
                  </span>
                </div>
                <table className="art-table">
                  <thead>
                    <tr>
                      {selected.preview[0].map((col) => (
                        <th key={col}>{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {selected.preview.slice(1).map((row, idx) => (
                      <tr key={idx}>
                        {row.map((cell, ci) => (
                          <td key={ci}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
