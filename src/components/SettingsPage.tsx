import { useState } from 'react';
import {
  parseAsBoolean,
  parseAsString,
  parseAsStringLiteral,
  useQueryState,
} from 'nuqs';
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Info,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  ModelBadge,
  SettingsApiKeysIcon,
  SettingsBillingIcon,
  SettingsGeneralIcon,
  SettingsMembersIcon,
  SettingsModelsIcon,
  SettingsPrivacyIcon,
  SettingsProfileIcon,
  SettingsUsageIcon,
} from './Icons';

export const SETTINGS_TABS = [
  'profile',
  'privacy',
  'general',
  'members',
  'models',
  'billing',
  'usage',
  'api-keys',
] as const;

export type SettingsTab = (typeof SETTINGS_TABS)[number];

interface SettingsPageProps {
  activeTab: SettingsTab;
  onSelectTab: (tab: SettingsTab) => void;
  onBackToApp: () => void;
  workspaceName: string;
  onWorkspaceNameChange: (name: string) => void;
}

const NAV_GROUPS: {
  label: string;
  items: {
    id: SettingsTab;
    label: string;
    icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  }[];
}[] = [
  {
    label: 'Personal',
    items: [
      { id: 'profile', label: 'Profile', icon: SettingsProfileIcon },
      { id: 'privacy', label: 'Privacy', icon: SettingsPrivacyIcon },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { id: 'general', label: 'General', icon: SettingsGeneralIcon },
      { id: 'members', label: 'Members', icon: SettingsMembersIcon },
      { id: 'models', label: 'Models', icon: SettingsModelsIcon },
      { id: 'billing', label: 'Billing', icon: SettingsBillingIcon },
      { id: 'usage', label: 'Usage', icon: SettingsUsageIcon },
      { id: 'api-keys', label: 'API Keys', icon: SettingsApiKeysIcon },
    ],
  },
];

const ROLES = [
  'Engineering',
  'Design',
  'Product',
  'Marketing',
  'Sales',
  'Operations',
  'Other',
];

const CATALOG_MODELS = [
  {
    id: 'deepseek-v4.1-flash',
    name: 'DeepSeek V4.1 Flash',
    subtitle: 'Quickest to completion · $0.30 / 1M input',
    provider: 'deepseek' as const,
  },
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    subtitle: 'Best for complex tasks · $4.00 / 1M input',
    provider: 'anthropic' as const,
  },
  {
    id: 'claude-sonnet-5-5',
    name: 'Claude Sonnet 5.5',
    subtitle: 'Balanced speed and coding · $2.00 / 1M input',
    provider: 'anthropic' as const,
  },
  {
    id: 'gpt-6.1-sol',
    name: 'GPT-6.1 Sol',
    subtitle: 'Great mix of speed and intelligence',
    provider: 'openai' as const,
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    subtitle: 'Long-context multimodal extraction',
    provider: 'google' as const,
  },
];

interface MemberRow {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Member';
  access: string;
  usagePct: number;
  credits: number;
  initials: string;
}

interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
}

export function SettingsPage({
  activeTab,
  onSelectTab,
  onBackToApp,
  workspaceName,
  onWorkspaceNameChange,
}: SettingsPageProps) {
  const [toast, setToast] = useState<string | null>(null);
  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  };

  // Profile state
  const [firstName, setFirstName] = useState('Poovarasan');
  const [lastName, setLastName] = useState('Vasudevan');
  const [userRole, setUserRole] = useState('Engineering');
  const [timezone, setTimezone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  );
  const [weekStart, setWeekStart] = useState<'Monday' | 'Sunday' | 'Saturday'>('Monday');
  const [personalContext, setPersonalContext] = useState('');

  // Privacy state
  const [analyticsOn, setAnalyticsOn] = useState(true);
  const [emailsOn, setEmailsOn] = useState(true);
  const [sessions, setSessions] = useState([
    { id: 's-1', name: 'Brave on macOS', location: 'Chennai, IN', current: true },
    { id: 's-2', name: 'Lusor Mobile Bridge (iPhone)', location: 'Chennai, IN', current: false },
  ]);

  // General state
  const [wsName, setWsName] = useState(workspaceName);
  const [wsSlug, setWsSlug] = useState('default');
  const [companyContext, setCompanyContext] = useState('');

  // Members state (URL query synced via nuqs)
  const [memberSearch, setMemberSearch] = useQueryState(
    'memberSearch',
    parseAsString.withDefault('')
  );
  const [inviteOpen, setInviteOpen] = useQueryState(
    'invite',
    parseAsBoolean.withDefault(false)
  );
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Member' | 'Admin'>('Member');
  const [members, setMembers] = useState<MemberRow[]>([
    {
      id: 'm-1',
      name: 'Poovarasan Vasudevan',
      email: 'you@lusor.ai',
      role: 'Admin',
      access: workspaceName,
      usagePct: 68,
      credits: 248,
      initials: 'PV',
    },
    {
      id: 'm-2',
      name: 'Alex Morgan',
      email: 'alex@acme.com',
      role: 'Member',
      access: workspaceName,
      usagePct: 24,
      credits: 86,
      initials: 'AM',
    },
  ]);

  // Models state
  const [defaultAgentModel, setDefaultAgentModel] = useState('deepseek-v4.1-flash');
  const [defaultImageModel, setDefaultImageModel] = useState('gpt-image-1');
  const [enabledModels, setEnabledModels] = useState<Record<string, boolean>>({
    'deepseek-v4.1-flash': true,
    'claude-opus-5-5': true,
    'claude-sonnet-5-5': true,
    'gpt-6.1-sol': true,
    'gemini-2.5-pro': true,
  });

  // Billing state (URL query synced via nuqs)
  const [billingCycle, setBillingCycle] = useQueryState(
    'cycle',
    parseAsStringLiteral(['monthly', 'annual'] as const).withDefault('annual')
  );
  const [overagesOn, setOveragesOn] = useState(false);
  const [billingEmail, setBillingEmail] = useState('billing@lusor.ai');
  const [billingAddress, setBillingAddress] = useState('42 Market St, San Francisco, CA');

  // Usage state (URL query synced via nuqs)
  const [usageWindow, setUsageWindow] = useQueryState(
    'window',
    parseAsStringLiteral(['7d', '30d', '90d'] as const).withDefault('30d')
  );

  // API Keys state
  const [newKeyName, setNewKeyName] = useState('');
  const [justCreatedKey, setJustCreatedKey] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([
    {
      id: 'k-1',
      name: 'Default Agent Runner',
      prefix: 'lsr_live_9f3a••••••••82c1',
      createdAt: 'Dec 20, 2026',
    },
  ]);

  const filteredMembers = members.filter((m) => {
    const q = memberSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      m.name.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      m.role.toLowerCase().includes(q)
    );
  });

  const handleInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const email = inviteEmail.trim();
    if (!email) return;
    const base = email.split('@')[0] || 'User';
    setMembers((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        name: base,
        email,
        role: inviteRole,
        access: workspaceName,
        usagePct: 0,
        credits: 0,
        initials: base.slice(0, 2).toUpperCase(),
      },
    ]);
    setInviteEmail('');
    void setInviteOpen(null);
    flash(`Invite sent to ${email}`);
  };

  const handleCreateKey = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newKeyName.trim();
    if (!name) return;
    const seg = Math.random().toString(16).slice(2, 10);
    const fullSecret = `lsr_live_${seg}_${Math.random().toString(16).slice(2, 14)}`;
    setJustCreatedKey(fullSecret);
    setApiKeys((prev) => [
      {
        id: `k-${Date.now()}`,
        name,
        prefix: `lsr_live_${seg.slice(0, 4)}••••••••${fullSecret.slice(-4)}`,
        createdAt: 'Just now',
      },
      ...prev,
    ]);
    setNewKeyName('');
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const usageBars =
    usageWindow === '7d'
      ? [18, 32, 24, 48, 41, 29, 56]
      : usageWindow === '30d'
        ? [12, 28, 34, 22, 45, 38, 62, 51, 30, 44, 58, 49]
        : [22, 40, 55, 48, 72, 64, 80, 68, 52, 76, 84, 70];

  const companyTokens = Math.ceil(companyContext.trim().length / 4);
  const personalTokens = Math.ceil(personalContext.trim().length / 4);

  return (
    <div className="settings-shell">
      {/* Left Settings Sidebar */}
      <aside className="settings-side" aria-label="Settings navigation">
        <button type="button" className="settings-back" onClick={onBackToApp}>
          <ArrowLeft size={14} />
          <span>Settings</span>
        </button>

        <div className="settings-side__nav">
          {NAV_GROUPS.map((group) => (
            <div key={group.label} className="settings-side__group">
              <div className="settings-side__label">{group.label}</div>
              {group.items.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  className="settings-side__item"
                  aria-current={activeTab === id ? 'page' : undefined}
                  onClick={() => onSelectTab(id)}
                >
                  <Icon />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      </aside>

      {/* Right Settings Main Canvas */}
      <section className="settings-main" aria-label="Settings content">
        <div className="ui-as-page ui-sg">
          {/* ================= PROFILE ================= */}
          {activeTab === 'profile' && (
            <>
              <h1 className="ui-as-page-title">Profile</h1>
              <p className="ui-as-page-sub">Manage your personal details.</p>

              <p className="ui-sp-note">
                <Info size={14} />
                <span>Your name, email and picture come from your sign-in.</span>
              </p>

              <section className="ui-sg-card" aria-label="Profile">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Profile picture</b>
                    <small>PNG, JPEG or GIF, under 10 MB</small>
                  </span>
                  <span className="ui-sg-control">
                    <span className="ui-sp-avatar">
                      {firstName.charAt(0)}
                      {lastName.charAt(0)}
                    </span>
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => flash('Profile picture upload coming soon')}
                    >
                      <Upload size={13} />
                      Upload
                    </button>
                  </span>
                </div>

                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>First name</b>
                  </span>
                  <input
                    type="text"
                    className="settings-input ui-sg-field"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    onBlur={() => flash('Profile updated')}
                  />
                </div>

                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Last name</b>
                  </span>
                  <input
                    type="text"
                    className="settings-input ui-sg-field"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    onBlur={() => flash('Profile updated')}
                  />
                </div>

                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Role</b>
                    <small>Helps tailor suggestions to your work</small>
                  </span>
                  <select
                    className="settings-select ui-sg-field"
                    value={userRole}
                    onChange={(e) => {
                      setUserRole(e.target.value);
                      flash('Role updated');
                    }}
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Email</b>
                  </span>
                  <span className="ui-sg-control ui-sg-control--field">
                    <input
                      type="email"
                      readOnly
                      className="settings-input settings-input--quiet"
                      value="you@lusor.ai"
                    />
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => flash('Managed by your sign-in provider')}
                    >
                      Change
                    </button>
                  </span>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Time preferences</h2>
                <p>Used for reminders, schedules and reports.</p>
              </header>
              <section className="ui-sg-card" aria-label="Time preferences">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Timezone</b>
                  </span>
                  <select
                    className="settings-select ui-sg-field"
                    value={timezone}
                    onChange={(e) => {
                      setTimezone(e.target.value);
                      flash('Timezone updated');
                    }}
                  >
                    {[
                      timezone,
                      'Asia/Kolkata',
                      'Europe/Vienna',
                      'Europe/London',
                      'America/New_York',
                      'America/Los_Angeles',
                      'Asia/Tokyo',
                    ]
                      .filter((v, i, a) => a.indexOf(v) === i)
                      .map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                  </select>
                </div>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Start week on</b>
                  </span>
                  <select
                    className="settings-select ui-sg-field"
                    value={weekStart}
                    onChange={(e) => {
                      setWeekStart(
                        e.target.value as 'Monday' | 'Sunday' | 'Saturday'
                      );
                      flash('Start of week updated');
                    }}
                  >
                    <option value="Monday">Monday</option>
                    <option value="Sunday">Sunday</option>
                    <option value="Saturday">Saturday</option>
                  </select>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Personal context</h2>
                <p>
                  Describe what you do and how you work, so the assistant can adapt
                  to you.
                </p>
              </header>
              <section className="ui-sg-card ui-sg-context-card">
                <textarea
                  rows={4}
                  className="settings-textarea settings-textarea--borderless"
                  placeholder="e.g. I test iOS & Android checkout flows and prefer concise JSON tables…"
                  value={personalContext}
                  onChange={(e) => setPersonalContext(e.target.value)}
                />
                <div className="ui-sg-context-foot">
                  <span>{personalTokens} / 500 tokens</span>
                  <button
                    type="button"
                    className="settings-btn settings-btn--primary"
                    onClick={() => flash('Personal context saved')}
                  >
                    Save
                  </button>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Password</h2>
              </header>
              <section className="ui-sg-card">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Password</b>
                    <small>Signed in with SSO / magic link</small>
                  </span>
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => flash('Password setup link sent')}
                  >
                    Set password
                  </button>
                </div>
              </section>
            </>
          )}

          {/* ================= PRIVACY ================= */}
          {activeTab === 'privacy' && (
            <>
              <h1 className="ui-as-page-title">Privacy</h1>
              <p className="ui-as-page-sub">
                Decide what you share and where you&apos;re signed in.
              </p>

              <header className="ui-sg-head">
                <h2>History and recordings</h2>
                <p>
                  What Lusor keeps of the workspace&apos;s tasks. Your plan sets it –{' '}
                  <button
                    type="button"
                    className="ui-spv-link"
                    onClick={() => onSelectTab('billing')}
                  >
                    see Billing
                  </button>
                  .
                </p>
              </header>
              <section className="ui-sg-card" aria-label="History and recordings">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Task history</b>
                    <small>Chats, tool calls, and extracted artifacts</small>
                  </span>
                  <span className="settings-pill">30 days</span>
                </div>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Recording replays</b>
                    <small>Screen frames captured while an agent controls a device</small>
                  </span>
                  <span className="settings-pill">14 days</span>
                </div>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Typed secrets</b>
                    <small>Passwords and 2FA codes entered via 1Password or vault</small>
                  </span>
                  <span className="settings-pill">Never stored</span>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Data and cookies</h2>
                <p>
                  Changes apply on all your devices. Your chats and files are never
                  shared with ad partners.
                </p>
              </header>
              <section className="ui-sg-card" aria-label="Data and cookies">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Product analytics</b>
                    <small>Share anonymized feature usage to improve Lusor</small>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={analyticsOn}
                    className="ui-switch"
                    data-on={analyticsOn ? 'true' : undefined}
                    onClick={() => {
                      setAnalyticsOn((v) => !v);
                      flash(`Product analytics ${!analyticsOn ? 'on' : 'off'}`);
                    }}
                  >
                    <span className="ui-switch__thumb" />
                  </button>
                </div>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Emails</b>
                    <small>Release notes, tips, and workspace notifications</small>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={emailsOn}
                    className="ui-switch"
                    data-on={emailsOn ? 'true' : undefined}
                    onClick={() => {
                      setEmailsOn((v) => !v);
                      flash(`Emails ${!emailsOn ? 'on' : 'off'}`);
                    }}
                  >
                    <span className="ui-switch__thumb" />
                  </button>
                </div>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Cookies on this browser</b>
                    <small>Choose which cookies this device may keep</small>
                  </span>
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => flash('Essential cookies only')}
                  >
                    Manage cookies
                  </button>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Signed-in devices</h2>
                <p>Sessions currently active on your account.</p>
              </header>
              <section className="ui-sg-card" aria-label="Signed-in devices">
                {sessions.map((sess) => (
                  <div key={sess.id} className="ui-sg-row">
                    <span className="ui-sg-label">
                      <b>
                        {sess.name}
                        {sess.current && (
                          <span className="settings-pill settings-pill--inline">
                            This device
                          </span>
                        )}
                      </b>
                      <small>{sess.location}</small>
                    </span>
                    {!sess.current && (
                      <button
                        type="button"
                        className="settings-btn"
                        onClick={() => {
                          setSessions((prev) =>
                            prev.filter((item) => item.id !== sess.id)
                          );
                          flash(`${sess.name} signed out`);
                        }}
                      >
                        Sign out
                      </button>
                    )}
                  </div>
                ))}
              </section>

              <header className="ui-sg-head">
                <h2>Your data</h2>
              </header>
              <section className="ui-sg-card">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Export data</b>
                    <small>Request a copy of your chats, runs, and artifacts</small>
                  </span>
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => flash('Data export request queued')}
                  >
                    Export data
                  </button>
                </div>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Delete all chats</b>
                    <small>Permanently remove all conversation history</small>
                  </span>
                  <button
                    type="button"
                    className="settings-btn settings-btn--danger"
                    onClick={() => flash('No chats to delete')}
                  >
                    Delete all chats
                  </button>
                </div>
              </section>
            </>
          )}

          {/* ================= GENERAL ================= */}
          {activeTab === 'general' && (
            <>
              <h1 className="ui-as-page-title">General</h1>
              <p className="ui-as-page-sub">Set up the basics of your workspace.</p>

              <section className="ui-sg-card" aria-label="Workspace">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Workspace icon</b>
                    <small>Square, PNG or JPEG, up to 512 KB</small>
                  </span>
                  <span className="ui-sg-control">
                    <span className="ui-sg-icon" aria-hidden="true">
                      {(wsName.trim().charAt(0) || 'D').toUpperCase()}
                    </span>
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => flash('Workspace icon upload coming soon')}
                    >
                      <Upload size={13} />
                      Upload
                    </button>
                  </span>
                </div>

                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Workspace name</b>
                    <small>Shown in the sidebar and in invites</small>
                  </span>
                  <input
                    type="text"
                    className="settings-input ui-sg-field"
                    value={wsName}
                    onChange={(e) => setWsName(e.target.value)}
                    onBlur={() => {
                      const clean = wsName.trim() || 'Default';
                      setWsName(clean);
                      onWorkspaceNameChange(clean);
                      flash('Workspace updated');
                    }}
                  />
                </div>

                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Workspace URL</b>
                    <small>Changing it breaks links people have saved</small>
                  </span>
                  <div className="settings-url-wrap ui-sg-field">
                    <span className="settings-url-prefix">app.lusor.ai/</span>
                    <input
                      type="text"
                      className="settings-input settings-input--inline"
                      value={wsSlug}
                      onChange={(e) => setWsSlug(e.target.value)}
                      onBlur={() => flash('Workspace URL updated')}
                    />
                  </div>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Company context</h2>
                <p>
                  Shared instructions and terminology available to every agent in
                  this workspace.
                </p>
              </header>
              <section className="ui-sg-card ui-sg-context-card">
                <textarea
                  rows={4}
                  className="settings-textarea settings-textarea--borderless"
                  placeholder="Describe your product, test accounts, or formatting standards…"
                  value={companyContext}
                  onChange={(e) => setCompanyContext(e.target.value)}
                />
                <div className="ui-sg-context-foot">
                  <span>{companyTokens} tokens</span>
                  <button
                    type="button"
                    className="settings-btn settings-btn--primary"
                    onClick={() => flash('Company context saved')}
                  >
                    Save
                  </button>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Danger zone</h2>
              </header>
              <section className="ui-sg-card">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Delete workspace</b>
                    <small>
                      Permanently delete {wsName}, its agents, and all saved data.
                    </small>
                  </span>
                  <button
                    type="button"
                    className="settings-btn settings-btn--danger"
                    onClick={() => flash('Workspace deletion requires admin confirmation')}
                  >
                    Delete workspace
                  </button>
                </div>
              </section>
            </>
          )}

          {/* ================= MEMBERS ================= */}
          {activeTab === 'members' && (
            <>
              <h1 className="ui-as-page-title">Members &amp; workspaces</h1>
              <p className="ui-as-page-sub">
                Invite people to {workspaceName}, manage roles, and track seat usage.
              </p>

              <div className="settings-stats-grid" style={{ marginTop: 20 }}>
                <div className="settings-stat-card">
                  <span>Members</span>
                  <strong>{members.length}</strong>
                  <small>Active in workspace</small>
                </div>
                <div className="settings-stat-card">
                  <span>Seats</span>
                  <strong>{members.length} / 5</strong>
                  <small>Included in plan</small>
                </div>
                <div className="settings-stat-card">
                  <span>Admins</span>
                  <strong>{members.filter((m) => m.role === 'Admin').length}</strong>
                  <small>Can invite, remove and bill</small>
                </div>
              </div>

              <div className="ui-smb-toolbar">
                <div className="ui-smb-search">
                  <Search size={14} />
                  <input
                    type="text"
                    placeholder="Search members"
                    value={memberSearch}
                    onChange={(e) => void setMemberSearch(e.target.value || null)}
                  />
                </div>
                <div className="settings-btn-group">
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => flash('Exported members CSV')}
                  >
                    <Download size={13} />
                    Export
                  </button>
                  <button
                    type="button"
                    className="settings-btn settings-btn--primary"
                    onClick={() => void setInviteOpen(inviteOpen ? null : true)}
                  >
                    <Plus size={14} />
                    Invite members
                  </button>
                </div>
              </div>

              {inviteOpen && (
                <form className="ui-sg-card ui-smb-invite" onSubmit={handleInvite}>
                  <input
                    type="email"
                    className="settings-input"
                    placeholder="Invite to the workspace (email@company.com)"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                  />
                  <select
                    className="settings-select settings-select--compact"
                    value={inviteRole}
                    onChange={(e) =>
                      setInviteRole(e.target.value as 'Member' | 'Admin')
                    }
                  >
                    <option value="Member">Member</option>
                    <option value="Admin">Admin</option>
                  </select>
                  <button
                    type="submit"
                    className="settings-btn settings-btn--primary"
                  >
                    Send invite
                  </button>
                </form>
              )}

              <section className="ui-sg-card ui-smb-table" role="table" aria-label="Members">
                <div className="ui-smb-tr ui-smb-tr--head" role="row">
                  <span role="columnheader">Name</span>
                  <span role="columnheader">Role</span>
                  <span role="columnheader">Access</span>
                  <span role="columnheader">Usage</span>
                  <span role="columnheader" aria-label="Actions" />
                </div>
                {filteredMembers.map((m) => (
                  <div key={m.id} className="ui-smb-tr" role="row">
                    <span className="ui-smb-person">
                      <span className="settings-member-avatar">{m.initials}</span>
                      <span className="ui-smb-person__text">
                        <b>{m.name}</b>
                        <small>{m.email}</small>
                      </span>
                    </span>
                    <span>
                      <span className="settings-pill">{m.role}</span>
                    </span>
                    <span className="ui-smb-access">{m.access}</span>
                    <span className="ui-smb-usage">
                      <span className="ui-smb-usage__bar">
                        <span style={{ width: `${m.usagePct}%` }} />
                      </span>
                      <small>{m.credits}</small>
                    </span>
                    <span>
                      {m.id !== 'm-1' && (
                        <button
                          type="button"
                          className="settings-btn settings-btn--danger"
                          onClick={() => {
                            setMembers((prev) =>
                              prev.filter((row) => row.id !== m.id)
                            );
                            flash(`Removed ${m.name}`);
                          }}
                        >
                          Remove
                        </button>
                      )}
                    </span>
                  </div>
                ))}
              </section>
            </>
          )}

          {/* ================= MODELS ================= */}
          {activeTab === 'models' && (
            <>
              <h1 className="ui-as-page-title">Models</h1>
              <p className="ui-as-page-sub">
                Choose which models the chat&apos;s model picker shows and which one
                new tasks start on.
              </p>

              <header className="ui-sg-head">
                <h2>Defaults</h2>
              </header>
              <section className="ui-sg-card" aria-label="Defaults">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Agent model</b>
                    <small>
                      Every new task starts with it. A task can pick another one
                      from the list.
                    </small>
                  </span>
                  <select
                    className="settings-select ui-sg-field"
                    value={defaultAgentModel}
                    onChange={(e) => {
                      setDefaultAgentModel(e.target.value);
                      setEnabledModels((prev) => ({
                        ...prev,
                        [e.target.value]: true,
                      }));
                      flash('Default agent model updated');
                    }}
                  >
                    {CATALOG_MODELS.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Image model</b>
                    <small>Used when someone asks for a picture</small>
                  </span>
                  <select
                    className="settings-select ui-sg-field"
                    value={defaultImageModel}
                    onChange={(e) => {
                      setDefaultImageModel(e.target.value);
                      flash('Default image model updated');
                    }}
                  >
                    <option value="gpt-image-1">GPT Image 1</option>
                    <option value="imagen-4">Imagen 4</option>
                    <option value="flux-pro">FLUX.1 Pro</option>
                  </select>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Hosted models</h2>
                <p>Hosted by Lusor&apos;s best provider for it.</p>
              </header>
              <section className="ui-sg-card" aria-label="Hosted models">
                {CATALOG_MODELS.map((m) => {
                  const isOn = !!enabledModels[m.id];
                  const isDef = defaultAgentModel === m.id;
                  return (
                    <div key={m.id} className="ui-sg-row">
                      <span className="settings-model-info">
                        <span className="settings-model-tile">
                          <ModelBadge provider={m.provider} size={14} />
                        </span>
                        <span className="ui-sg-label">
                          <b>
                            {m.name}
                            {isDef && (
                              <span className="settings-pill settings-pill--inline">
                                Default
                              </span>
                            )}
                          </b>
                          <small>{m.subtitle}</small>
                        </span>
                      </span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        disabled={isDef}
                        className="ui-switch"
                        data-on={isOn ? 'true' : undefined}
                        onClick={() => {
                          setEnabledModels((prev) => ({
                            ...prev,
                            [m.id]: !prev[m.id],
                          }));
                          flash(`${m.name} ${!isOn ? 'enabled' : 'hidden'}`);
                        }}
                      >
                        <span className="ui-switch__thumb" />
                      </button>
                    </div>
                  );
                })}
              </section>

              <header className="ui-sg-head">
                <h2>Custom model</h2>
                <p>Bring your own OpenAI-compatible endpoint or gateway.</p>
              </header>
              <section className="ui-sg-card">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Add a custom model</b>
                    <small>Connect an OpenRouter, Azure, or self-hosted model</small>
                  </span>
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => flash('Custom model configuration coming soon')}
                  >
                    <Plus size={14} />
                    Add model
                  </button>
                </div>
              </section>
            </>
          )}

          {/* ================= BILLING ================= */}
          {activeTab === 'billing' && (
            <>
              <h1 className="ui-as-page-title">Billing</h1>
              <p className="ui-as-page-sub">
                See your plan, what you pay and what you&apos;ve used.
              </p>

              <div className="settings-grid-2" style={{ marginTop: 22 }}>
                <section className="ui-sg-card settings-bill-card">
                  <span className="settings-bill-eyebrow">Current plan</span>
                  <div className="settings-bill-val">Starter</div>
                  <p className="settings-bill-sub">
                    1,000 credits / month · 248 used so far
                  </p>
                  <div className="settings-btn-group">
                    <button
                      type="button"
                      className="settings-btn settings-btn--primary"
                      onClick={() => flash('Opening plan upgrade…')}
                    >
                      Explore plans
                    </button>
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => onSelectTab('members')}
                    >
                      Manage members
                    </button>
                  </div>
                </section>

                <section className="ui-sg-card settings-bill-card">
                  <span className="settings-bill-eyebrow">Upcoming bill</span>
                  <div className="settings-bill-val">$0.00</div>
                  <p className="settings-bill-sub">
                    Next billing cycle starts Jan 1, 2027
                  </p>
                  <div className="settings-btn-group">
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => flash('Credit pack checkout opened')}
                    >
                      Buy credits
                    </button>
                  </div>
                </section>
              </div>

              <section className="ui-sg-card" style={{ marginTop: 12 }}>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Overages</b>
                    <small>
                      Allow paid usage beyond the limits included in your plan.
                    </small>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-label="Overages"
                    aria-checked={overagesOn}
                    className="ui-switch"
                    data-on={overagesOn ? 'true' : undefined}
                    onClick={() => {
                      setOveragesOn((v) => !v);
                      flash(`Overages ${!overagesOn ? 'enabled' : 'disabled'}`);
                    }}
                  >
                    <span className="ui-switch__thumb" />
                  </button>
                </div>
              </section>

              <div className="settings-plans-head">
                <header className="ui-sg-head" style={{ marginTop: 0 }}>
                  <h2>Plans &amp; add-ons</h2>
                  <p>Change your plan any time – we prorate the difference.</p>
                </header>
                <div className="settings-seg" role="tablist" aria-label="Billing cycle">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={billingCycle === 'monthly'}
                    className="settings-seg__btn"
                    onClick={() => void setBillingCycle('monthly')}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={billingCycle === 'annual'}
                    className="settings-seg__btn"
                    onClick={() => void setBillingCycle('annual')}
                  >
                    Annual <span className="settings-seg__badge">-20%</span>
                  </button>
                </div>
              </div>

              <div className="settings-plans-grid">
                {[
                  {
                    name: 'Starter',
                    price: '$0',
                    desc: 'For individuals exploring mobile agents.',
                    features: ['1,000 credits / mo', '1 connected device', '30-day history'],
                    current: true,
                  },
                  {
                    name: 'Pro',
                    price: billingCycle === 'annual' ? '$39' : '$49',
                    desc: 'For power users automating daily workflows.',
                    features: ['15,000 credits / mo', '5 cloud phones', 'Priority support'],
                    current: false,
                  },
                  {
                    name: 'Team',
                    price: billingCycle === 'annual' ? '$119' : '$149',
                    desc: 'Shared workspaces, API keys, and audit logs.',
                    features: ['60,000 credits / mo', 'Unlimited devices', 'Dedicated Slack'],
                    current: false,
                  },
                ].map((plan) => (
                  <article key={plan.name} className="settings-plan-card">
                    <div className="settings-plan-card__head">
                      <h3>{plan.name}</h3>
                      {plan.current && <span className="settings-pill">Current plan</span>}
                    </div>
                    <div className="settings-plan-card__price">
                      <strong>{plan.price}</strong>
                      <span>/ month</span>
                    </div>
                    <p>{plan.desc}</p>
                    <ul>
                      {plan.features.map((f) => (
                        <li key={f}>
                          <Check size={13} />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      className={`settings-btn ${
                        plan.current ? '' : 'settings-btn--primary'
                      }`}
                      disabled={plan.current}
                      onClick={() => flash(`Selected ${plan.name} plan`)}
                    >
                      {plan.current ? 'Current plan' : `Upgrade to ${plan.name}`}
                    </button>
                  </article>
                ))}
              </div>

              <section className="ui-sg-card" style={{ marginTop: 12 }}>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Enterprise</b>
                    <small>
                      Custom limits, dedicated cloud phone pools, SSO, and SLA.
                    </small>
                  </span>
                  <button
                    type="button"
                    className="settings-btn"
                    onClick={() => flash('Contacting Lusor sales…')}
                  >
                    Contact sales
                  </button>
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>Billing details</h2>
                <p>Where the invoices go and how they&apos;re paid.</p>
              </header>
              <section className="ui-sg-card">
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Email</b>
                    <small>Receipts and monthly invoices</small>
                  </span>
                  <input
                    type="email"
                    className="settings-input ui-sg-field"
                    value={billingEmail}
                    onChange={(e) => setBillingEmail(e.target.value)}
                    onBlur={() => flash('Billing email saved')}
                  />
                </div>
                <div className="ui-sg-row">
                  <span className="ui-sg-label">
                    <b>Address</b>
                    <small>Shown on every invoice</small>
                  </span>
                  <input
                    type="text"
                    className="settings-input ui-sg-field"
                    value={billingAddress}
                    onChange={(e) => setBillingAddress(e.target.value)}
                    onBlur={() => flash('Billing address saved')}
                  />
                </div>
              </section>
            </>
          )}

          {/* ================= USAGE ================= */}
          {activeTab === 'usage' && (
            <>
              <div className="settings-plans-head" style={{ marginTop: 0 }}>
                <div>
                  <h1 className="ui-as-page-title">Usage</h1>
                  <p className="ui-as-page-sub">
                    Track credit consumption, agent runs, and device minutes.
                  </p>
                </div>
                <div className="settings-seg" role="tablist" aria-label="Usage window">
                  {(['7d', '30d', '90d'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      role="tab"
                      aria-selected={usageWindow === w}
                      className="settings-seg__btn"
                      onClick={() => void setUsageWindow(w)}
                    >
                      {w === '7d' ? '7 days' : w === '30d' ? '30 days' : '90 days'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="settings-stats-grid" style={{ marginTop: 20 }}>
                <div className="settings-stat-card">
                  <span>Credits used</span>
                  <strong>248 / 1,000</strong>
                  <div className="settings-bar">
                    <div className="settings-bar__fill" style={{ width: '24.8%' }} />
                  </div>
                </div>
                <div className="settings-stat-card">
                  <span>Agent runs</span>
                  <strong>{usageWindow === '7d' ? 11 : usageWindow === '30d' ? 34 : 96}</strong>
                  <small>97.1% completion rate</small>
                </div>
                <div className="settings-stat-card">
                  <span>Cloud phone time</span>
                  <strong>
                    {usageWindow === '7d' ? '38m' : usageWindow === '30d' ? '1h 42m' : '4h 55m'}
                  </strong>
                  <small>Across 2 devices</small>
                </div>
              </div>

              <header className="ui-sg-head">
                <h2>Daily activity</h2>
                <p>Credits consumed per period.</p>
              </header>
              <section className="ui-sg-card ui-usage-chart-card">
                <div className="ui-usage-bars" aria-label="Usage chart">
                  {usageBars.map((val, idx) => (
                    <div key={idx} className="ui-usage-bar-col">
                      <div
                        className="ui-usage-bar-fill"
                        style={{ height: `${Math.min(100, val)}%` }}
                        title={`${val} credits`}
                      />
                    </div>
                  ))}
                </div>
              </section>

              <header className="ui-sg-head">
                <h2>By model</h2>
              </header>
              <section className="ui-sg-card">
                {[
                  { name: 'DeepSeek V4.1 Flash', provider: 'deepseek' as const, credits: 162, pct: 65 },
                  { name: 'Claude Opus 5.5', provider: 'anthropic' as const, credits: 58, pct: 23 },
                  { name: 'GPT-6.1 Sol', provider: 'openai' as const, credits: 28, pct: 12 },
                ].map((row) => (
                  <div key={row.name} className="ui-sg-row">
                    <span className="settings-model-info">
                      <span className="settings-model-tile">
                        <ModelBadge provider={row.provider} size={14} />
                      </span>
                      <span className="ui-sg-label">
                        <b>{row.name}</b>
                        <small>{row.pct}% of total credits</small>
                      </span>
                    </span>
                    <span className="settings-metric">{row.credits} credits</span>
                  </div>
                ))}
              </section>
            </>
          )}

          {/* ================= API KEYS ================= */}
          {activeTab === 'api-keys' && (
            <>
              <h1 className="ui-as-page-title">API Keys</h1>
              <p className="ui-as-page-sub">
                Only workspace admins and members can manage API keys.
              </p>

              {justCreatedKey && (
                <section className="ui-sg-card settings-new-key-banner" role="status">
                  <b>Copy this key now. You won&apos;t see it again.</b>
                  <div className="settings-new-key-row">
                    <input
                      type="text"
                      readOnly
                      className="settings-input settings-mono"
                      value={justCreatedKey}
                    />
                    <button
                      type="button"
                      className="settings-btn"
                      onClick={() => copyText(justCreatedKey, 'new-key')}
                    >
                      {copiedId === 'new-key' ? <Check size={13} /> : <Copy size={13} />}
                      {copiedId === 'new-key' ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      className="settings-btn settings-btn--primary"
                      onClick={() => setJustCreatedKey(null)}
                    >
                      Done
                    </button>
                  </div>
                </section>
              )}

              <header className="ui-sg-head">
                <h2>Workspace keys</h2>
                <p>Use workspace keys to trigger agents and read artifacts via API.</p>
              </header>

              <form className="ui-sg-card ui-smb-invite" onSubmit={handleCreateKey}>
                <input
                  type="text"
                  className="settings-input"
                  placeholder="Key name (e.g. CI QA Runner)"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                />
                <button type="submit" className="settings-btn settings-btn--primary">
                  <Plus size={14} />
                  Create key
                </button>
              </form>

              <section className="ui-sg-card">
                {apiKeys.length === 0 ? (
                  <div className="ui-sg-row">
                    <span className="ui-sg-label">
                      <small>No active API keys in this workspace.</small>
                    </span>
                  </div>
                ) : (
                  apiKeys.map((k) => (
                    <div key={k.id} className="ui-sg-row">
                      <span className="ui-sg-label">
                        <b>{k.name}</b>
                        <small className="settings-mono">
                          {k.prefix} · Created {k.createdAt}
                        </small>
                      </span>
                      <span className="settings-btn-group">
                        <button
                          type="button"
                          className="settings-btn"
                          onClick={() => copyText(k.prefix, k.id)}
                        >
                          {copiedId === k.id ? (
                            <>
                              <Check size={13} /> Copied
                            </>
                          ) : (
                            <>
                              <Copy size={13} /> Copy
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="settings-btn settings-btn--danger"
                          aria-label={`Revoke ${k.name}`}
                          onClick={() => {
                            setApiKeys((prev) =>
                              prev.filter((item) => item.id !== k.id)
                            );
                            flash(`Revoked ${k.name}`);
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      </span>
                    </div>
                  ))
                )}
              </section>
            </>
          )}
        </div>
      </section>

      {toast && (
        <div className="settings-toast" role="status">
          {toast}
        </div>
      )}
    </div>
  );
}
