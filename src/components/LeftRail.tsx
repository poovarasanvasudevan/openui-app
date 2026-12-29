import { useRef, useState } from "react";
import { AccountMenu } from "./AccountMenu";
import {
  AgentsIcon,
  AnalyticsIcon,
  ContactIcon,
  IntegrationsIcon,
  LusorLogo,
  OverviewIcon,
  ProjectsIcon,
  ResourcesIcon,
  RoutinesIcon,
  SettingsIcon,
} from "./Icons";

export type NavSection =
  | "overview"
  | "agents"
  | "resources"
  | "projects"
  | "routines"
  | "analytics"
  | "integrations"
  | "contact"
  | "settings";

interface LeftRailProps {
  activeSection: NavSection;
  activeOrg: string;
  organizations: string[];
  onSelectOrg: (org: string) => void;
  onSelectSection: (section: NavSection) => void;
  onNewChat: () => void;
  onAccountAction: (action: string) => void;
}

const PRIMARY_ITEMS: {
  id: NavSection;
  label: string;
  icon: typeof OverviewIcon;
  disabled?: boolean;
}[] = [
  {
    id: "overview",
    label: "Overview · Coming soon",
    icon: OverviewIcon,
    disabled: true,
  },
  { id: "agents", label: "Agents", icon: AgentsIcon },
  { id: "resources", label: "Resources", icon: ResourcesIcon },
  { id: "projects", label: "Projects", icon: ProjectsIcon },
  { id: "routines", label: "Routines", icon: RoutinesIcon },
  { id: "analytics", label: "Analytics", icon: AnalyticsIcon },
];

export function LeftRail({
  activeSection,
  activeOrg,
  organizations,
  onSelectOrg,
  onSelectSection,
  onNewChat,
  onAccountAction,
}: LeftRailProps) {
  const [accountOpen, setAccountOpen] = useState(false);
  const avatarBtnRef = useRef<HTMLButtonElement>(null);

  return (
    <nav className="v2-rail" aria-label="Apps">
      <button
        type="button"
        className="v2-rail__logo"
        aria-label="Lusor home"
        onClick={onNewChat}
      >
        <LusorLogo size={24} />
      </button>

      <span className="v2-rail__line v2-rail__line--top" aria-hidden="true" />

      <div className="v2-rail__group">
        {PRIMARY_ITEMS.map(({ id, label, icon: Icon, disabled }) => (
          <button
            key={id}
            type="button"
            className="v2-rail__item"
            aria-label={disabled ? "Overview (coming soon)" : label}
            aria-current={activeSection === id ? "page" : undefined}
            aria-disabled={disabled ? "true" : undefined}
            onClick={() => {
              if (!disabled) onSelectSection(id);
            }}
          >
            <Icon />
            <span className="v2-rail__tooltip">{label}</span>
          </button>
        ))}

        <span
          className="v2-rail__line"
          style={{ margin: "4px 0" }}
          aria-hidden="true"
        />

        <button
          type="button"
          className="v2-rail__item"
          aria-label="Integrations"
          aria-current={activeSection === "integrations" ? "page" : undefined}
          onClick={() => onSelectSection("integrations")}
        >
          <IntegrationsIcon />
          <span className="v2-rail__tooltip">Integrations</span>
        </button>
      </div>

      <span className="v2-rail__spacer" />

      <div className="v2-rail__group">
        <button
          type="button"
          className="v2-rail__item"
          aria-label="Contact"
          aria-current={activeSection === "contact" ? "page" : undefined}
          onClick={() => onSelectSection("contact")}
        >
          <ContactIcon />
          <span className="v2-rail__tooltip">Contact</span>
        </button>
        <button
          type="button"
          className="v2-rail__item"
          aria-label="Settings"
          aria-current={activeSection === "settings" ? "page" : undefined}
          onClick={() => onSelectSection("settings")}
        >
          <SettingsIcon />
          <span className="v2-rail__tooltip">Settings</span>
        </button>

        <div className="v2-account">
          <button
            ref={avatarBtnRef}
            type="button"
            className="v2-rail__avatar-btn"
            aria-label="Account"
            aria-haspopup="menu"
            aria-expanded={accountOpen}
            onClick={() => setAccountOpen((prev) => !prev)}
          >
            <span className="v2-rail__avatar">
              <img
                src={`https://tse3.mm.bing.net/th/id/OIP.4R1b_kT6wzIPCNMnhD31bQAAAA?r=0&rs=1&pid=ImgDetMain&o=7&rm=3`}
                alt="User Avatar"
                width={24}
                className="v2-rail__avatar"
                height={24}
              />
            </span>
          </button>

          <AccountMenu
            open={accountOpen}
            onClose={() => setAccountOpen(false)}
            anchorRef={avatarBtnRef}
            activeOrg={activeOrg}
            organizations={organizations}
            onSelectOrg={onSelectOrg}
            onAction={onAccountAction}
          />
        </div>
      </div>
    </nav>
  );
}
