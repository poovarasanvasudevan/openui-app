import {
  ChevronDown,
  MessageSquare,
  Search,
  SquarePen,
} from 'lucide-react';
import { SidebarToggleIcon } from './Icons';

export interface ThreadSummary {
  id: string;
  title: string;
}

interface SidebarProps {
  open: boolean;
  threads: ThreadSummary[];
  activeThreadId: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onClose: () => void;
  onNewChat: () => void;
  onSelectThread: (id: string) => void;
}

export function Sidebar({
  open,
  threads,
  activeThreadId,
  searchQuery,
  onSearchChange,
  onClose,
  onNewChat,
  onSelectThread,
}: SidebarProps) {
  const filtered = threads.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <aside className="v2-col" hidden={!open} aria-label="Workspace sidebar">
      <div className="v2-col__head">
        <button type="button" className="v2-ws-btn">
          <span>Default</span>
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
          aria-label="Search threads"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <span className="v2-search__kbd">⌘K</span>
      </div>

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
                aria-current={activeThreadId === thread.id ? 'page' : undefined}
                onClick={() => onSelectThread(thread.id)}
              >
                <MessageSquare />
                <span className="v2-row__text">{thread.title}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </aside>
  );
}
