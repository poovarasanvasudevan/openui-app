import { useEffect, useMemo, useRef, useState } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import {
  INTEGRATIONS_CATALOG,
  type IntegrationItem,
} from '../data/integrations';

interface IntegrationsCommandBarProps {
  open: boolean;
  connectedIds: Set<string>;
  onToggleConnect: (id: string) => void;
  onClose: () => void;
}

export function IntegrationsCommandBar({
  open,
  connectedIds,
  onToggleConnect,
  onClose,
}: IntegrationsCommandBarProps) {
  const [query, setQuery] = useQueryState(
    'iq',
    parseAsString.withDefault('')
  );
  const [selectedId, setSelectedId] = useQueryState(
    'app',
    parseAsString.withDefault(INTEGRATIONS_CATALOG[0].id)
  );
  const [swapTick, setSwapTick] = useState(0);
  const [pillPos, setPillPos] = useState<{ top: number; height: number } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return INTEGRATIONS_CATALOG;
    return INTEGRATIONS_CATALOG.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  const connectedList = useMemo(
    () => filtered.filter((item) => connectedIds.has(item.id)),
    [filtered, connectedIds]
  );

  const availableList = useMemo(
    () => filtered.filter((item) => !connectedIds.has(item.id)),
    [filtered, connectedIds]
  );

  const orderedItems = useMemo(
    () => [...connectedList, ...availableList],
    [connectedList, availableList]
  );

  const selected: IntegrationItem | null =
    orderedItems.find((item) => item.id === selectedId) ?? orderedItems[0] ?? null;

  const handleClose = () => {
    void setQuery(null);
    void setSelectedId(null);
    onClose();
  };

  useEffect(() => {
    if (!open) return;
    requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);

  useEffect(() => {
    if (!open || !selected) {
      setPillPos(null);
      return;
    }
    const el = rowRefs.current[selected.id];
    if (el) {
      setPillPos({ top: el.offsetTop, height: el.offsetHeight });
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [open, selected?.id, orderedItems.length]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (query) {
          void setQuery(null);
        } else {
          handleClose();
        }
        return;
      }
      if (!orderedItems.length) return;
      const curIdx = orderedItems.findIndex((i) => i.id === selected?.id);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = orderedItems[(curIdx + 1) % orderedItems.length];
        void setSelectedId(next.id);
        setSwapTick((t) => t + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev =
          orderedItems[(curIdx - 1 + orderedItems.length) % orderedItems.length];
        void setSelectedId(prev.id);
        setSwapTick((t) => t + 1);
      } else if (e.key === 'Enter' && selected) {
        e.preventDefault();
        onToggleConnect(selected.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, query, orderedItems, selected, onClose, onToggleConnect]);

  if (!open) return null;

  const isSelectedConnected = selected ? connectedIds.has(selected.id) : false;

  const handleSelect = (id: string) => {
    if (id !== selectedId) {
      void setSelectedId(id);
      setSwapTick((t) => t + 1);
    }
  };

  const renderRow = (item: IntegrationItem) => {
    const isSel = selected?.id === item.id;
    const isConn = connectedIds.has(item.id);
    return (
      <button
        key={item.id}
        ref={(el) => {
          rowRefs.current[item.id] = el;
        }}
        type="button"
        role="option"
        aria-selected={isSel}
        className="ui-ipc__item"
        onClick={() => handleSelect(item.id)}
      >
        <span className="ui-ipc__logo" data-tone="light">
          <img
            src={item.iconSrc}
            alt=""
            className="v2-ip__mark"
            draggable={false}
          />
        </span>
        <span className="ui-ipc__name">
          <b>{item.name}</b>
          <small>{isConn ? 'Connected' : item.category}</small>
        </span>
      </button>
    );
  };

  return (
    <div
      className="v2-ip"
      role="dialog"
      aria-modal="true"
      aria-label="Integrations"
    >
      <div
        className="v2-ip__backdrop"
        aria-hidden="true"
        onClick={handleClose}
      />

      <div className="v2-ip__card">
        <div
          className="ui-ipc"
          data-on={isSelectedConnected ? 'true' : undefined}
        >
          <div className="ui-ipc__card">
            {/* Top Command Bar Search */}
            <div className="ui-ipc__top">
              <svg
                className="ui-ipc__lens"
                viewBox="0 0 16 16"
                aria-hidden="true"
              >
                <circle cx="7.25" cy="7.25" r="4.75" />
                <path d="m13.5 13.5-2.9-2.9" />
              </svg>
              <label className="ui-ipc__search">
                <span className="ui-ipc__crumb">Integrations</span>
                <input
                  ref={inputRef}
                  type="text"
                  role="combobox"
                  aria-expanded="true"
                  aria-label="Search integrations"
                  placeholder="Search integrations"
                  value={query}
                  onChange={(e) => void setQuery(e.target.value || null)}
                />
              </label>
              <button
                type="button"
                className="ui-ipc__esc-btn"
                aria-label="Close integrations"
                onClick={handleClose}
              >
                <kbd>Esc</kbd>
              </button>
            </div>

            {/* Split 2-Column Body */}
            <div className="ui-ipc__body">
              <div
                ref={listRef}
                className="ui-ipc__list"
                role="listbox"
                aria-label="Available integrations"
              >
                {pillPos && (
                  <div
                    className="ui-ipc__pill"
                    style={{
                      transform: `translateY(${pillPos.top}px)`,
                      height: pillPos.height,
                    }}
                    aria-hidden="true"
                  />
                )}

                {orderedItems.length === 0 ? (
                  <p className="ui-ipc__empty">
                    No integrations match <b>“{query.trim()}”</b>
                  </p>
                ) : (
                  <>
                    {connectedList.length > 0 && (
                      <div className="ui-ipc__group">
                        <div className="ui-ipc__label">Connected</div>
                        {connectedList.map(renderRow)}
                      </div>
                    )}
                    {availableList.length > 0 && (
                      <div className="ui-ipc__group">
                        <div className="ui-ipc__label">Available</div>
                        {availableList.map(renderRow)}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Right Detail Pane */}
              <div className="ui-ipc__detail">
                {selected ? (
                  <>
                    <div className="ui-ipc__art">
                      <div className="ui-ipc__rings" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                      </div>
                      <span className="ui-ipc__tile ui-ipc__tile--app">
                        <img
                          src="/lusor-logo.png"
                          alt="Lusor"
                          className="v2-ip__app"
                          draggable={false}
                        />
                      </span>
                      <span className="ui-ipc__link" aria-hidden="true">
                        <svg viewBox="0 0 16 16">
                          <path d="M3 6h10m0 0-2.5-2.5M13 6l-2.5 2.5M13 10H3m0 0 2.5-2.5M3 10l2.5 2.5" />
                        </svg>
                      </span>
                      <span
                        key={`${selected.id}-${swapTick}`}
                        className="ui-ipc__tile ui-ipc__tile--brand ui-ipc__tile--swap"
                        data-tone="light"
                      >
                        <img
                          src={selected.iconSrc}
                          alt=""
                          className="v2-ip__mark"
                          draggable={false}
                        />
                      </span>
                    </div>

                    <div
                      key={`info-${selected.id}-${swapTick}`}
                      className="ui-ipc__info ui-ipc__info--swap"
                    >
                      <div className="ui-ipc__title">
                        <div>
                          <h3>Lusor + {selected.name}</h3>
                          <div className="ui-ipc__domain">
                            <span className="ui-ipc__host">
                              {selected.domain}
                            </span>
                            {isSelectedConnected && (
                              <span className="ui-ipc__state">Connected</span>
                            )}
                          </div>
                        </div>
                      </div>

                      <p className="ui-ipc__desc" title={selected.description}>
                        {selected.description}
                      </p>

                      <ul className="ui-ipc__features">
                        {selected.features.map((feat) => (
                          <li key={feat}>
                            <svg viewBox="0 0 16 16" aria-hidden="true">
                              <path d="m3.5 8.5 3 3 6-6.5" />
                            </svg>
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>

                      <div className="ui-ipc__actions">
                        <button
                          type="button"
                          className="ui-ipc__explore"
                          data-primary={!isSelectedConnected ? 'true' : undefined}
                          onClick={() => onToggleConnect(selected.id)}
                        >
                          {isSelectedConnected ? 'Disconnect' : 'Connect'}
                        </button>

                        <a
                          className="ui-ipc__explore ui-ipc__docs-link"
                          href="https://docs.lusor.ai"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Documentation
                          <svg viewBox="0 0 16 16" aria-hidden="true">
                            <path d="M6.5 4 10.5 8l-4 4" />
                          </svg>
                        </a>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="ui-ipc__empty ui-ipc__empty--detail">
                    Select an integration to view details
                  </div>
                )}
              </div>
            </div>

            {/* Footer with Keyboard Hints */}
            <div className="ui-ipc__foot">
              <div className="ui-ipc__hints">
                <span className="ui-ipc__hint">
                  <kbd>↑</kbd>
                  <kbd>↓</kbd>
                  <span>Navigate</span>
                </span>
                <span className="ui-ipc__hint">
                  <kbd>↵</kbd>
                  <span>{isSelectedConnected ? 'Disconnect' : 'Connect'}</span>
                </span>
              </div>
              <span className="ui-ipc__count">
                {connectedIds.size} connected
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
