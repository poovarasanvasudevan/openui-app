import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import {
  ComposerPlusIcon,
  ComposerSendIcon,
  ConnectedAppImg,
  ModelBadge,
  ModelChevronIcon,
  ThinkingBulbIcon,
} from './Icons';

export interface ModelOption {
  id: string;
  name: string;
  subtitle: string;
  provider: 'deepseek' | 'anthropic' | 'openai' | 'google';
}

export const MODELS: ModelOption[] = [
  {
    id: 'deepseek-v4.1-flash',
    name: 'DeepSeek V4.1 Flash',
    subtitle: 'Quickest to completion',
    provider: 'deepseek',
  },
  {
    id: 'claude-opus-5-5',
    name: 'Claude Opus 5.5',
    subtitle: 'Best for complex tasks',
    provider: 'anthropic',
  },
  {
    id: 'gpt-6.1-sol',
    name: 'GPT-6.1 Sol',
    subtitle: 'Great mix of speed and intelligence',
    provider: 'openai',
  },
  {
    id: 'gemini-2.5-pro',
    name: 'Gemini 2.5 Pro',
    subtitle: 'Long-context multimodal extraction',
    provider: 'google',
  },
];

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  selectedModel: ModelOption;
  onSelectModel: (model: ModelOption) => void;
  extendedThinking: boolean;
  onToggleThinking: () => void;
  onOpenIntegrations: () => void;
}

export function Composer({
  value,
  onChange,
  onSubmit,
  selectedModel,
  onSelectModel,
  extendedThinking,
  onToggleThinking,
  onOpenIntegrations,
}: ComposerProps) {
  const [modelOpen, setModelOpen] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(44, Math.min(el.scrollHeight, 220))}px`;
  }, [value]);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setModelOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, []);

  const canSend = value.trim().length > 0;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (canSend) onSubmit();
    }
  };

  return (
    <div
      ref={containerRef}
      className="ui-ccc"
      role="region"
      aria-label="Message composer"
    >
      <div className="ui-ccc__card">
        <textarea
          ref={textareaRef}
          className="ui-ccc__textarea"
          aria-label="Message"
          placeholder="Reply, @ for context"
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
        />

        <div className="ui-ccc__bar">
          <div className="ui-ccc__bar-left">
            <button
              type="button"
              className="ui-ccc__add"
              aria-label="Add"
              title="Add context or attachment"
              onClick={() => {
                onChange(value ? `${value} @` : '@');
                textareaRef.current?.focus();
              }}
            >
              <ComposerPlusIcon />
            </button>
          </div>

          <div className="ui-ccc__bar-right">
            <div className="ui-mdpc" data-open={modelOpen ? 'true' : undefined}>
              <button
                type="button"
                className="ui-mdpc__trigger"
                aria-label={`Model: ${selectedModel.name}${
                  extendedThinking ? ', extended thinking' : ''
                }`}
                aria-expanded={modelOpen}
                onClick={() => {
                  setModelOpen((prev) => !prev);
                }}
              >
                <span className="ui-mdpc__glyph">
                  <ModelBadge provider={selectedModel.provider} size={12} />
                </span>
                <span>{selectedModel.name}</span>
                {extendedThinking && (
                  <span className="ui-mdpc__flag" title="Extended thinking enabled">
                    <ThinkingBulbIcon size={14} />
                  </span>
                )}
                <ModelChevronIcon className="ui-mdpc__chev" />
              </button>

              {modelOpen && (
                <div className="ui-mdpc__pop" role="menu">
                  {MODELS.map((model) => {
                    const active = model.id === selectedModel.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        className="ui-mdpc__option"
                        data-active={active ? 'true' : undefined}
                        onClick={() => {
                          onSelectModel(model);
                          setModelOpen(false);
                        }}
                      >
                        <div className="ui-mdpc__option-left">
                          <span className="ui-mdpc__glyph">
                            <ModelBadge provider={model.provider} size={14} />
                          </span>
                          <div>
                            <div className="ui-mdpc__option-name">
                              {model.name}
                            </div>
                            <div className="ui-mdpc__option-sub">
                              {model.subtitle}
                            </div>
                          </div>
                        </div>
                        {active && <Check size={14} />}
                      </button>
                    );
                  })}

                  <div className="ui-mdpc__divider" />

                  <button
                    type="button"
                    className="ui-mdpc__toggle"
                    onClick={onToggleThinking}
                  >
                    <span
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
                    >
                      <span className="ui-mdpc__flag">
                        <ThinkingBulbIcon size={14} />
                      </span>
                      Extended thinking
                    </span>
                    <span
                      className="ui-switch"
                      data-on={extendedThinking ? 'true' : undefined}
                    >
                      <span className="ui-switch__thumb" />
                    </span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              className="ui-ccc__send"
              aria-label="Send message"
              disabled={!canSend}
              data-ready={canSend ? 'true' : undefined}
              onClick={onSubmit}
            >
              <ComposerSendIcon />
            </button>
          </div>
        </div>
      </div>

      <div className="v2-nc__tray">
        <button
          type="button"
          className="v2-nc__apps"
          aria-label="Connected apps"
          onClick={() => {
            setModelOpen(false);
            onOpenIntegrations();
          }}
        >
          <span className="v2-nc__app-label">
            <span>Connected apps</span>
            <span className="v2-nc__tiles" aria-hidden="true">
              <span>
                <ConnectedAppImg app="google" size={12} />
              </span>
              <span>
                <ConnectedAppImg app="slack" size={12} />
              </span>
              <span>
                <ConnectedAppImg app="gmail" size={12} />
              </span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}
