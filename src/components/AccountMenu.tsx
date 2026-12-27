import { useEffect, useRef, useState } from 'react';
import { Check, ChevronRight } from 'lucide-react';
import {
  MenuApiKeysIcon,
  MenuBillingIcon,
  MenuChangelogIcon,
  MenuConnectorsIcon,
  MenuContactSupportIcon,
  MenuDocumentationIcon,
  MenuInviteMembersIcon,
  MenuLogOutIcon,
  MenuReportBugIcon,
  MenuSettingsIcon,
  MenuSetupAgentsIcon,
  MenuUsageIcon,
  MenuWorkspaceIcon,
} from './Icons';

export interface AccountMenuProps {
  open: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  userName?: string;
  email?: string;
  initials?: string;
  activeOrg: string;
  organizations: string[];
  onSelectOrg: (org: string) => void;
  onAction: (action: string) => void;
}

interface MenuItemDef {
  id: string;
  label: string;
  description?: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  dividerBefore?: boolean;
  hasSubmenu?: boolean;
}

export function AccountMenu({
  open,
  onClose,
  anchorRef,
  userName = 'Poovarasan',
  email = 'you@lusor.ai',
  initials = 'PV',
  activeOrg,
  organizations,
  onSelectOrg,
  onAction,
}: AccountMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [glow, setGlow] = useState<{ top: number; height: number } | null>(null);
  const [orgSubOpen, setOrgSubOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      setGlow(null);
      setOrgSubOpen(false);
      return;
    }

    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        panelRef.current?.contains(target) ||
        anchorRef.current?.contains(target)
      ) {
        return;
      }
      onClose();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        if (orgSubOpen) {
          setOrgSubOpen(false);
        } else {
          onClose();
          anchorRef.current?.focus();
        }
      }
    };

    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, anchorRef, orgSubOpen]);

  if (!open) return null;

  const items: MenuItemDef[] = [
    {
      id: 'workspace',
      label: activeOrg,
      description: 'Workspace',
      icon: MenuWorkspaceIcon,
      hasSubmenu: organizations.length > 1,
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: MenuSettingsIcon,
      dividerBefore: true,
    },
    { id: 'usage', label: 'Usage', icon: MenuUsageIcon },
    { id: 'billing', label: 'Billing', icon: MenuBillingIcon },
    { id: 'connectors', label: 'Connectors', icon: MenuConnectorsIcon },
    { id: 'invite-members', label: 'Invite members', icon: MenuInviteMembersIcon },
    { id: 'api-keys', label: 'API keys', icon: MenuApiKeysIcon },
    {
      id: 'setup-for-agents',
      label: 'Setup for agents',
      icon: MenuSetupAgentsIcon,
      dividerBefore: true,
    },
    { id: 'report-bug', label: 'Report a bug', icon: MenuReportBugIcon },
    { id: 'documentation', label: 'Documentation', icon: MenuDocumentationIcon },
    { id: 'changelog', label: 'Changelog', icon: MenuChangelogIcon },
    {
      id: 'contact-support',
      label: 'Contact support',
      icon: MenuContactSupportIcon,
    },
    {
      id: 'log-out',
      label: 'Log out',
      icon: MenuLogOutIcon,
      dividerBefore: true,
    },
  ];

  const handleRowEnter = (e: React.MouseEvent<HTMLButtonElement>, isWorkspace: boolean) => {
    const el = e.currentTarget;
    setGlow({ top: el.offsetTop, height: el.offsetHeight });
    if (isWorkspace && organizations.length > 1) {
      setOrgSubOpen(true);
    } else {
      setOrgSubOpen(false);
    }
  };

  return (
    <div
      ref={panelRef}
      className="ui-dmc__panel ui-as-user-menu"
      role="menu"
      aria-label="Account"
      data-side="top"
      onMouseLeave={() => {
        setGlow(null);
      }}
    >
      <div className="ui-as-account">
        <span className="ui-as-user__initials" aria-hidden="true">
          {initials}
        </span>
        <span className="ui-as-account__text">
          <b>{userName}</b>
          {email && <small>{email}</small>}
        </span>
      </div>

      <div ref={listRef} className="ui-dmc__list">
        {glow && (
          <div
            className="ui-dmc__glow"
            style={{
              transform: `translateY(${glow.top}px)`,
              height: glow.height,
            }}
            aria-hidden="true"
          />
        )}

        {items.map((item) => {
          const Icon = item.icon;
          const isWorkspace = item.id === 'workspace';
          return (
            <div key={item.id} className="ui-dmc__group-wrap">
              {item.dividerBefore && (
                <div className="ui-dmc__divider" role="separator" />
              )}
              <button
                type="button"
                role="menuitem"
                className="ui-dmc__item"
                data-rich={item.description ? 'true' : undefined}
                data-open={isWorkspace && orgSubOpen ? 'true' : undefined}
                aria-haspopup={item.hasSubmenu ? 'menu' : undefined}
                aria-expanded={item.hasSubmenu ? orgSubOpen : undefined}
                onMouseEnter={(e) => handleRowEnter(e, isWorkspace)}
                onClick={() => {
                  if (isWorkspace && item.hasSubmenu) {
                    setOrgSubOpen((prev) => !prev);
                    return;
                  }
                  onAction(item.id);
                  onClose();
                }}
              >
                <span className="ui-dmc__icon">
                  <Icon />
                </span>
                {item.description ? (
                  <span className="ui-dmc__rich">
                    <span className="ui-dmc__label">{item.label}</span>
                    <span className="ui-dmc__desc">{item.description}</span>
                  </span>
                ) : (
                  <span className="ui-dmc__label">{item.label}</span>
                )}
                {item.hasSubmenu && (
                  <ChevronRight className="ui-dmc__sub-arrow" size={14} />
                )}
              </button>
            </div>
          );
        })}
      </div>

      {orgSubOpen && organizations.length > 1 && (
        <div
          className="ui-dmc__submenu"
          role="menu"
          aria-label="Switch workspace"
        >
          {organizations.map((org) => {
            const active = org === activeOrg;
            return (
              <button
                key={org}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                className="ui-dmc__item ui-dmc__sub-item"
                onClick={() => {
                  onSelectOrg(org);
                  setOrgSubOpen(false);
                  onClose();
                }}
              >
                <span className="ui-dmc__label">{org}</span>
                {active && <Check size={14} className="ui-dmc__check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
