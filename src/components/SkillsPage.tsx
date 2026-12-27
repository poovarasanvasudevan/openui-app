import { useRef, useState } from 'react';
import {
  parseAsBoolean,
  parseAsString,
  useQueryState,
} from 'nuqs';
import {
  BookOpen,
  Check,
  Code2,
  FileText,
  PenLine,
  Plus,
  Search,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  INITIAL_SKILLS,
  type SkillItem,
  type SkillTone,
} from '../data/resources';

const CATEGORIES = [
  'all',
  'Writing',
  'Research',
  'Engineering',
  'Data',
  'Documents',
] as const;

const TONE_VARS: Record<SkillTone, string> = {
  purple: 'var(--agk-c-purple)',
  orange: 'var(--agk-c-orange)',
  teal: 'var(--agk-c-teal)',
  blue: 'var(--agk-c-blue)',
  amber: 'var(--agk-c-amber)',
  pink: 'var(--agk-c-pink)',
  green: 'var(--agk-c-green)',
};

function CategoryIcon({ category }: { category: SkillItem['category'] }) {
  switch (category) {
    case 'Writing':
      return <PenLine size={14} />;
    case 'Research':
      return <BookOpen size={14} />;
    case 'Engineering':
      return <Code2 size={14} />;
    case 'Data':
      return <Table2 size={14} />;
    case 'Documents':
      return <FileText size={14} />;
    default:
      return <Sparkles size={14} />;
  }
}

interface SkillsPageProps {
  sidebarOpen: boolean;
}

export function SkillsPage({ sidebarOpen }: SkillsPageProps) {
  const [skills, setSkills] = useState<SkillItem[]>(INITIAL_SKILLS);
  const [search, setSearch] = useQueryState(
    'sq',
    parseAsString.withDefault('')
  );
  const [category, setCategory] = useQueryState(
    'cat',
    parseAsString.withDefault('all')
  );
  const [selectedId, setSelectedId] = useQueryState(
    'skill',
    parseAsString.withDefault('')
  );
  const [createOpen, setCreateOpen] = useQueryState(
    'new',
    parseAsBoolean.withDefault(false)
  );

  // Create modal state
  const [draftName, setDraftName] = useState('');
  const [draftCategory, setDraftCategory] =
    useState<SkillItem['category']>('Research');
  const [draftWhen, setDraftWhen] = useState('');
  const [draftSteps, setDraftSteps] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Detail panel edit state
  const [savedToast, setSavedToast] = useState<string | null>(null);
  const flash = (msg: string) => {
    setSavedToast(msg);
    setTimeout(() => setSavedToast(null), 2000);
  };

  const q = search.trim().toLowerCase();
  const matches = (item: SkillItem) => {
    const catOk = category === 'all' || item.category === category;
    if (!catOk) return false;
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.whenToUse.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  };

  const installed = skills.filter((s) => s.installed && matches(s));
  const discover = skills.filter((s) => !s.installed && matches(s));
  const selected = skills.find((s) => s.id === selectedId) ?? null;

  const toggleEnabled = (id: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s))
    );
  };

  const installSkill = (id: string) => {
    setSkills((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, installed: true, enabled: true } : s
      )
    );
    flash('Skill added to workspace');
  };

  const removeSkill = (id: string) => {
    setSkills((prev) =>
      prev.map((s) => (s.id === id ? { ...s, installed: false } : s))
    );
    void setSelectedId(null);
    flash('Skill removed');
  };

  const updateSelectedSteps = (text: string) => {
    if (!selected) return;
    const lines = text.split('\n');
    setSkills((prev) =>
      prev.map((s) => (s.id === selected.id ? { ...s, steps: lines } : s))
    );
  };

  const updateSelectedWhen = (text: string) => {
    if (!selected) return;
    setSkills((prev) =>
      prev.map((s) => (s.id === selected.id ? { ...s, whenToUse: text } : s))
    );
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      const titleMatch = content.match(/^#\s+(.+)$/m);
      setDraftName(
        titleMatch?.[1]?.trim() || file.name.replace(/\.(md|zip)$/i, '')
      );
      const lines = content
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#') && !l.startsWith('---'));
      setDraftWhen(lines[0] || '');
      setDraftSteps(lines.slice(1).join('\n'));
    };
    reader.readAsText(file);
  };

  const handleCreateSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const name = draftName.trim();
    if (!name) return;
    const newSkill: SkillItem = {
      id: `skill-${Date.now()}`,
      name,
      category: draftCategory,
      whenToUse:
        draftWhen.trim() || `Use when running ${name.toLowerCase()} workflows.`,
      steps: draftSteps
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      source: 'yours',
      tone: 'blue',
      enabled: true,
      installed: true,
      runs: 0,
      sparkline: [0, 0, 0, 0, 0, 0, 1],
      updatedAt: 'Just now',
    };
    setSkills((prev) => [newSkill, ...prev]);
    setDraftName('');
    setDraftWhen('');
    setDraftSteps('');
    void setCreateOpen(null);
    void setSelectedId(newSkill.id);
    flash(`Created skill “${name}”`);
  };

  const sourceLabel = (s: SkillItem) =>
    s.source === 'builtin'
      ? 'Built-in'
      : s.source === 'yours'
        ? 'Yours'
        : s.author
          ? `@${s.author}`
          : 'Community';

  return (
    <div className="res-frame">
      <div className="ui-agk">
        {/* Top 48px Header */}
        <header
          className={`ui-agk-head ${!sidebarOpen ? 'ui-agk-head--inset' : ''}`}
        >
          <h1 className="ui-agk-title">Skills</h1>
          <label className="ui-agk-search">
            <Search size={14} />
            <input
              type="search"
              placeholder="Search skills"
              aria-label="Search skills"
              value={search}
              onChange={(e) => void setSearch(e.target.value || null)}
            />
          </label>
          <button
            type="button"
            className="ui-agk-btn"
            onClick={() => void setCreateOpen(true)}
          >
            <Plus size={14} />
            <span>New skill</span>
          </button>
        </header>

        {/* Scrollable Body */}
        <div className="ui-agk-scroll">
          <div className="ui-agk-body">
            {/* Category Filter Chips */}
            <div
              className="ui-agk-chips"
              role="tablist"
              aria-label="Categories"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  onClick={() => void setCategory(cat === 'all' ? null : cat)}
                >
                  {cat === 'all' ? 'All' : cat}
                </button>
              ))}
            </div>

            {installed.length === 0 && discover.length === 0 ? (
              <div className="v2-section-empty" style={{ minHeight: 260 }}>
                <h2>No skill matches</h2>
                <p>Try other words or another category.</p>
                <button
                  type="button"
                  className="ui-agk-btn"
                  style={{ marginTop: 8 }}
                  onClick={() => {
                    void setSearch(null);
                    void setCategory(null);
                  }}
                >
                  Clear search
                </button>
              </div>
            ) : (
              <>
                {/* Installed Section */}
                <section className="ui-agk-sect" aria-label="Installed">
                  <h2 className="ui-agk-shead">
                    Installed
                    <span className="ui-agk-shead__n">{installed.length}</span>
                  </h2>

                  {installed.length === 0 ? (
                    <p className="ui-agk-shead__text">
                      Write what your agent should do or upload a SKILL.md.
                    </p>
                  ) : (
                    <ul className="ui-agk-tiles">
                      {installed.map((skill) => (
                        <li key={skill.id}>
                          <div
                            role="button"
                            tabIndex={0}
                            className="ui-agk-tile"
                            data-selected={
                              selected?.id === skill.id ? 'true' : undefined
                            }
                            onClick={() => void setSelectedId(skill.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                void setSelectedId(skill.id);
                              }
                            }}
                          >
                            <div className="ui-agk-tile__top">
                              <span
                                className="ui-agk-mark"
                                style={
                                  {
                                    '--agk-tone': TONE_VARS[skill.tone],
                                  } as React.CSSProperties
                                }
                              >
                                <CategoryIcon category={skill.category} />
                              </span>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={skill.enabled}
                                aria-label={`Toggle ${skill.name}`}
                                className="ui-switch"
                                data-on={skill.enabled ? 'true' : undefined}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  toggleEnabled(skill.id);
                                }}
                              >
                                <span className="ui-switch__thumb" />
                              </button>
                            </div>

                            <div>
                              <h3 className="ui-agk-tile__name">{skill.name}</h3>
                              <p className="ui-agk-tile__desc">
                                {skill.whenToUse}
                              </p>
                            </div>

                            <div className="ui-agk-tile__foot">
                              <span>{sourceLabel(skill)}</span>
                              <span>{skill.runs} runs</span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Discover Section */}
                {discover.length > 0 && (
                  <section className="ui-agk-sect" aria-label="Discover">
                    <h2 className="ui-agk-shead">
                      Discover
                      <span className="ui-agk-shead__n">{discover.length}</span>
                    </h2>
                    <p className="ui-agk-shead__text">
                      Skills others use – add one and your agent can do it right
                      away
                    </p>

                    <ul className="ui-agk-tiles">
                      {discover.map((skill) => (
                        <li key={skill.id}>
                          <div
                            role="button"
                            tabIndex={0}
                            className="ui-agk-tile"
                            data-selected={
                              selected?.id === skill.id ? 'true' : undefined
                            }
                            onClick={() => void setSelectedId(skill.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                void setSelectedId(skill.id);
                              }
                            }}
                          >
                            <div className="ui-agk-tile__top">
                              <span
                                className="ui-agk-mark"
                                style={
                                  {
                                    '--agk-tone': TONE_VARS[skill.tone],
                                  } as React.CSSProperties
                                }
                              >
                                <CategoryIcon category={skill.category} />
                              </span>

                              <button
                                type="button"
                                className="ui-agk-btn"
                                style={{ height: 24, padding: '0 8px', fontSize: 12 }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  installSkill(skill.id);
                                }}
                              >
                                <Plus size={12} />
                                Add
                              </button>
                            </div>

                            <div>
                              <h3 className="ui-agk-tile__name">{skill.name}</h3>
                              <p className="ui-agk-tile__desc">
                                {skill.whenToUse}
                              </p>
                            </div>

                            <div className="ui-agk-tile__foot">
                              <span>{sourceLabel(skill)}</span>
                              <span>{skill.runs.toLocaleString()} runs</span>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Right Skill Detail Panel */}
      {selected && (
        <aside className="res-panel" aria-label="Skill details">
          <div className="res-panel__head">
            <span className="res-panel__title">
              <span
                className="ui-agk-mark"
                style={
                  {
                    width: 22,
                    height: 22,
                    borderRadius: 5,
                    '--agk-tone': TONE_VARS[selected.tone],
                  } as React.CSSProperties
                }
              >
                <CategoryIcon category={selected.category} />
              </span>
              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selected.name}
              </span>
            </span>
            <button
              type="button"
              className="v2-icon-btn"
              aria-label="Close skill panel"
              onClick={() => void setSelectedId(null)}
            >
              <X size={15} />
            </button>
          </div>

          <div className="res-panel__body">
            <div className="res-panel__kv">
              <div className="res-panel__kv-row">
                <span>Category</span>
                <b>{selected.category}</b>
              </div>
              <div className="res-panel__kv-row">
                <span>Source</span>
                <b>{sourceLabel(selected)}</b>
              </div>
              <div className="res-panel__kv-row">
                <span>Updated</span>
                <b>{selected.updatedAt}</b>
              </div>
              {selected.installed && (
                <div className="res-panel__kv-row">
                  <span>Enabled</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={selected.enabled}
                    className="ui-switch"
                    data-on={selected.enabled ? 'true' : undefined}
                    onClick={() => toggleEnabled(selected.id)}
                  >
                    <span className="ui-switch__thumb" />
                  </button>
                </div>
              )}
            </div>

            {/* Runs sparkline */}
            <div className="res-panel__section">
              <span className="res-panel__section-label">
                Runs · {selected.runs.toLocaleString()}
              </span>
              <div className="ui-agk-spark">
                <div className="ui-agk-spark__bars">
                  {selected.sparkline.map((v, i) => {
                    const max = Math.max(...selected.sparkline, 1);
                    return (
                      <span
                        key={i}
                        style={{
                          height: `${Math.max(10, Math.round((v / max) * 100))}%`,
                        }}
                      />
                    );
                  })}
                </div>
                <div className="ui-agk-spark__axis">
                  <span>2 weeks ago</span>
                  <span>Today</span>
                </div>
              </div>
            </div>

            {/* When to use it */}
            <div className="res-panel__section">
              <span className="res-panel__section-label">When to use it</span>
              <textarea
                rows={3}
                className="settings-textarea"
                value={selected.whenToUse}
                onChange={(e) => updateSelectedWhen(e.target.value)}
              />
            </div>

            {/* SKILL.md Instructions */}
            <div className="res-panel__section">
              <span className="res-panel__section-label">
                Instructions (SKILL.md · one step per line)
              </span>
              <textarea
                className="ui-agk-steps"
                value={selected.steps.join('\n')}
                onChange={(e) => updateSelectedSteps(e.target.value)}
              />
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                marginTop: 'auto',
                paddingTop: 4,
              }}
            >
              {selected.installed ? (
                <>
                  <button
                    type="button"
                    className="ui-agk-btn ui-agk-btn--danger"
                    onClick={() => removeSkill(selected.id)}
                  >
                    <Trash2 size={13} />
                    Remove
                  </button>
                  <button
                    type="button"
                    className="ui-agk-btn ui-agk-btn--primary"
                    onClick={() => flash('Saved SKILL.md changes')}
                  >
                    <Check size={13} />
                    Save skill
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  className="ui-agk-btn ui-agk-btn--primary"
                  style={{ width: '100%' }}
                  onClick={() => installSkill(selected.id)}
                >
                  <Plus size={14} />
                  Add to workspace
                </button>
              )}
            </div>
          </div>
        </aside>
      )}

      {/* New Skill Modal */}
      {createOpen && (
        <div
          className="ui-agk-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Create skill"
          onClick={() => void setCreateOpen(null)}
        >
          <form
            className="ui-agk-modal"
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleCreateSkill}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <h2>Create skill</h2>
              <button
                type="button"
                className="v2-icon-btn"
                aria-label="Close"
                onClick={() => void setCreateOpen(null)}
              >
                <X size={15} />
              </button>
            </div>

            <div
              className="ui-agk-dropzone"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload(e.dataTransfer.files?.[0]);
              }}
            >
              <Upload size={16} style={{ color: 'var(--v2-ink-hint)' }} />
              <b>Drop a SKILL.md here</b>
              <small>or click to choose a file · .md or .zip</small>
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.zip"
                hidden
                onChange={(e) => handleFileUpload(e.target.files?.[0])}
              />
            </div>

            <div className="settings-grid-2">
              <div className="settings-field">
                <label htmlFor="sk-name">Name</label>
                <input
                  id="sk-name"
                  type="text"
                  required
                  className="settings-input"
                  placeholder="e.g. App store scraper"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                />
              </div>
              <div className="settings-field">
                <label htmlFor="sk-cat">Category</label>
                <select
                  id="sk-cat"
                  className="settings-select"
                  value={draftCategory}
                  onChange={(e) =>
                    setDraftCategory(e.target.value as SkillItem['category'])
                  }
                >
                  {CATEGORIES.filter((c) => c !== 'all').map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="settings-field">
              <label htmlFor="sk-when">When to use it</label>
              <input
                id="sk-when"
                type="text"
                className="settings-input"
                placeholder="Describe when your agent should invoke this skill"
                value={draftWhen}
                onChange={(e) => setDraftWhen(e.target.value)}
              />
            </div>

            <div className="settings-field">
              <label htmlFor="sk-steps">Instructions (one step per line)</label>
              <textarea
                id="sk-steps"
                rows={4}
                className="ui-agk-steps"
                placeholder="Open the target app&#10;Extract items and prices&#10;Export as CSV artifact"
                value={draftSteps}
                onChange={(e) => setDraftSteps(e.target.value)}
              />
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: 8,
                paddingTop: 4,
              }}
            >
              <button
                type="button"
                className="ui-agk-btn"
                onClick={() => void setCreateOpen(null)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="ui-agk-btn ui-agk-btn--primary"
              >
                Create skill
              </button>
            </div>
          </form>
        </div>
      )}

      {savedToast && (
        <div className="settings-toast" role="status">
          {savedToast}
        </div>
      )}
    </div>
  );
}
