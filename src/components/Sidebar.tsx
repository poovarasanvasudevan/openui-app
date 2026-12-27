import {
  AppWindow,
  ChevronDown,
  FileSpreadsheet,
  Globe,
  Inbox,
  KeyRound,
  MessageSquare,
  Plus,
  Search,
  Smartphone,
  Sparkles,
  SquarePen,
} from 'lucide-react';
import { SidebarToggleIcon } from './Icons';

export interface ThreadSummary {
  id: string;
  title: string;
}

export type ResourceRouteId =
  | 'devices'
  | 'internet'
  | 'apps'
  | 'inbox'
  | 'vault'
  | 'skills'
  | 'sheets';

const RESOURCE_NAV: {
  id: ResourceRouteId;
  label: string;
  icon: typeof Smartphone;
}[] = [
  { id: 'devices', label: 'Devices', icon: Smartphone },
  { id: 'internet', label: 'Internet', icon: Globe },
  { id: 'apps', label: 'Apps', icon: AppWindow },
  { id: 'inbox', label: 'Inbox', icon: Inbox },
  { id: 'vault', label: 'Secrets', icon: KeyRound },
  { id: 'skills', label: 'Skills', icon: Sparkles },
  { id: 'sheets', label: 'Artifacts', icon: FileSpreadsheet },
];

interface SidebarProps {
  mode: 'agents' | 'resources';
  open: boolean;
  workspaceName: string;
  threads: ThreadSummary[];
  activeThreadId: string | null;
  activeResource: ResourceRouteId | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
  onSelectResource: (id: ResourceRouteId) => void;
}

export function Sidebar({
  mode,
  open,
  workspaceName,
  threads,
  activeThreadId,
  activeResource,
  searchQuery,
  onSearchChange,
  onClose,
  onNewChat,
  onSelectThread,
  onSelectResource,
}: SidebarProps) {
  const filtered = threads.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <aside
      className="v2-col"
      hidden={!open}
      aria-label={mode === 'resources' ? 'Resources' : 'Agents'}
    >
      <div className="v2-col__head">
        <button type="button" className="v2-ws-btn">
          <span>{workspaceName}</span>
          <ChevronDown size={13} style={{ opacity: 0.45 }} />
        </button>
        <button
          type="button"
          className="v2-icon-btn"
          aria-label="Collapse sidebar"
          onClick={onClose}
        >
          <SidebarToggleIcon />
        </button>
      </div>

      <div className="v2-search">
        <Search />
        <input
          type="text"
          className="v2-search__input"
          placeholder="Search"
          aria-label="Search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <span className="v2-search__kbd">⌘K</span>
      </div>

      {mode === 'resources' ? (
        <div className="v2-col__list">
          <button
            type="button"
            className="v2-row"
            onClick={() => onSelectResource('devices')}
          >
            <Plus />
            <span className="v2-row__text">New</span>
          </button>

          <div className="v2-col__group">
            <div className="v2-col__label">Resources</div>
            {RESOURCE_NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className="v2-row"
                aria-current={activeResource === id ? 'page' : undefined}
                onClick={() => onSelectResource(id)}
              >
                <Icon />
                <span className="v2-row__text">{label}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="v2-col__list">
          <button
            type="button"
            className="v2-row"
            aria-current={activeThreadId === null ? 'page' : undefined}
            onClick={onNewChat}
          >
            <SquarePen />
            <span className="v2-row__text">New chat</span>
          </button>

          <div className="v2-col__group">
            <div className="v2-col__label">Recent</div>
            {filtered.length === 0 ? (
              <div
                style={{
                  padding: '6px',
                  fontSize: 12.5,
                  color: 'var(--v2-ink-label)',
                }}
              >
                No matching threads
              </div>
            ) : (
              filtered.map((thread) => (
                <button
                  key={thread.id}
                  type="button"
                  className="v2-row"
                  aria-current={
                    activeThreadId === thread.id ? 'page' : undefined
                  }
                  onClick={() => onSelectThread(thread.id)}
                >
                  <MessageSquare />
                  <span className="v2-row__text">{thread.title}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </aside>
  );
}
