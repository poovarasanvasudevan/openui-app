import "./styles/base.css";

import { useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from "react-router";
import { parseAsBoolean, parseAsString, useQueryState } from "nuqs";
import { SidebarToggleIcon } from "./components/Icons";
import { LeftRail, type NavSection } from "./components/LeftRail";
import {
  Sidebar,
  type ResourceRouteId,
  type ThreadSummary,
} from "./components/Sidebar";
import { Composer, MODELS, type ModelOption } from "./components/Composer";
import { SuggestionChips } from "./components/SuggestionChips";
import { IntegrationsCommandBar } from "./components/IntegrationsCommandBar";
import {
  SETTINGS_TABS,
  SettingsPage,
  type SettingsTab,
} from "./components/SettingsPage";
import { SkillsPage } from "./components/SkillsPage";
import {
  AppsPage,
  ArtifactsPage,
  DevicesPage,
  InboxPage,
  InternetPage,
  SecretsPage,
} from "./components/ResourcesPages";
import { INTEGRATIONS_CATALOG } from "./data/integrations";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  modelName?: string;
}

interface Thread extends ThreadSummary {
  messages: ChatMessage[];
}

const SECTION_DESCRIPTIONS: Record<
  Exclude<NavSection, "agents" | "settings" | "integrations">,
  { title: string; subtitle: string }
> = {
  overview: {
    title: "Overview",
    subtitle: "Workspace summary and agent activity overview (coming soon).",
  },
  resources: {
    title: "Resources",
    subtitle: "Manage connected devices, credentials, and extracted artifacts.",
  },
  projects: {
    title: "Projects",
    subtitle: "Organize app maps, schemas, and agent workflows by project.",
  },
  routines: {
    title: "Routines",
    subtitle: "Schedule recurring mobile automations and price monitors.",
  },
  analytics: {
    title: "Analytics",
    subtitle: "Track run success rates, latency, and token usage.",
  },
  contact: {
    title: "Contact & Support",
    subtitle: "Reach the Lusor team for onboarding or enterprise support.",
  },
};

function SectionEmptyPage({
  section,
}: {
  section: Exclude<NavSection, "agents" | "settings" | "integrations">;
}) {
  const { title, subtitle } = SECTION_DESCRIPTIONS[section];
  return (
    <div className="v2-section-empty">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

interface AgentsViewProps {
  threads: Thread[];
  inputValue: string;
  onInputChange: (v: string) => void;
  onSubmit: (activeThreadId: string | null) => void;
  selectedModel: ModelOption;
  onSelectModel: (m: ModelOption) => void;
  extendedThinking: boolean;
  onToggleThinking: () => void;
  onOpenIntegrations: () => void;
}

function AgentsView({
  threads,
  inputValue,
  onInputChange,
  onSubmit,
  selectedModel,
  onSelectModel,
  extendedThinking,
  onToggleThinking,
  onOpenIntegrations,
}: AgentsViewProps) {
  const { threadId } = useParams<{ threadId?: string }>();
  const activeThread = threadId
    ? (threads.find((t) => t.id === threadId) ?? null)
    : null;

  if (threadId && !activeThread) {
    return <Navigate to="/agents" replace />;
  }

  if (activeThread) {
    return (
      <div className="v2-chat">
        <div className="v2-chat__messages">
          <div className="v2-chat__inner">
            {activeThread.messages.map((msg) => (
              <div key={msg.id} className={`v2-msg v2-msg--${msg.role}`}>
                {msg.role === "assistant" && msg.modelName && (
                  <div className="v2-msg__meta">{msg.modelName}</div>
                )}
                <div className="v2-msg__bubble">{msg.content}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="v2-chat__dock">
          <Composer
            value={inputValue}
            onChange={onInputChange}
            onSubmit={() => onSubmit(activeThread.id)}
            selectedModel={selectedModel}
            onSelectModel={onSelectModel}
            extendedThinking={extendedThinking}
            onToggleThinking={onToggleThinking}
            onOpenIntegrations={onOpenIntegrations}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="v2-nc-main">
      <div className="ui-as-start">
        <h1 className="ui-as-start__title">What do you want to do?</h1>
        <div className="ui-as-start__composer">
          <Composer
            value={inputValue}
            onChange={onInputChange}
            onSubmit={() => onSubmit(null)}
            selectedModel={selectedModel}
            onSelectModel={onSelectModel}
            extendedThinking={extendedThinking}
            onToggleThinking={onToggleThinking}
            onOpenIntegrations={onOpenIntegrations}
          />
        </div>
        <SuggestionChips onPick={(prompt) => onInputChange(prompt)} />
      </div>
    </div>
  );
}

function SettingsRouteView({
  workspaceName,
  onWorkspaceNameChange,
}: {
  workspaceName: string;
  onWorkspaceNameChange: (name: string) => void;
}) {
  const { tab } = useParams<{ tab?: string }>();
  const navigate = useNavigate();

  const validTab = SETTINGS_TABS.includes(tab as SettingsTab)
    ? (tab as SettingsTab)
    : null;

  if (!validTab) {
    return <Navigate to="/settings/general" replace />;
  }

  return (
    <SettingsPage
      activeTab={validTab}
      onSelectTab={(nextTab) => navigate(`/settings/${nextTab}`)}
      onBackToApp={() => navigate("/agents")}
      workspaceName={workspaceName}
      onWorkspaceNameChange={onWorkspaceNameChange}
    />
  );
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();

  // URL query-based state managed by nuqs
  const [sidebarOpen, setSidebarOpen] = useQueryState(
    "sidebar",
    parseAsBoolean.withDefault(false),
  );
  const [searchQuery, setSearchQuery] = useQueryState(
    "q",
    parseAsString.withDefault(""),
  );
  const [integrationsOpen, setIntegrationsOpen] = useQueryState(
    "integrations",
    parseAsBoolean.withDefault(false),
  );
  const [modelId, setModelId] = useQueryState(
    "model",
    parseAsString.withDefault(MODELS[0].id),
  );
  const [extendedThinking, setExtendedThinking] = useQueryState(
    "thinking",
    parseAsBoolean.withDefault(true),
  );
  const [activeOrg, setActiveOrg] = useQueryState(
    "org",
    parseAsString.withDefault("Default"),
  );

  const organizations = ["Default", "Personal"];
  const selectedModel = MODELS.find((m) => m.id === modelId) ?? MODELS[0];

  const [inputValue, setInputValue] = useState("");
  const [connectedIds, setConnectedIds] = useState<Set<string>>(
    () =>
      new Set(
        INTEGRATIONS_CATALOG.filter((i) => i.defaultConnected).map((i) => i.id),
      ),
  );
  const [threads, setThreads] = useState<Thread[]>([
    {
      id: "thread-1",
      title: "Scrape catalog prices",
      messages: [
        {
          id: "m1",
          role: "user",
          content: "Scrape structured product listings from my mobile app.",
        },
        {
          id: "m2",
          role: "assistant",
          modelName: "DeepSeek V4.1 Flash",
          content:
            "Ready to inspect the mobile app. Select a target device or provide the package name to start mapping product screens.",
        },
      ],
    },
  ]);

  // Derive active rail section, active resource tab, and active thread ID from the URL path
  const pathname = location.pathname;
  const isSettings = pathname.startsWith("/settings");
  const activeThreadMatch = pathname.match(/^\/agents\/([^/]+)/);
  const activeThreadId = activeThreadMatch ? activeThreadMatch[1] : null;

  const RESOURCE_ROUTES: ResourceRouteId[] = [
    "devices",
    "internet",
    "apps",
    "inbox",
    "vault",
    "skills",
    "sheets",
  ];
  const activeResource: ResourceRouteId | null =
    RESOURCE_ROUTES.find(
      (r) => pathname === `/${r}` || pathname.startsWith(`/${r}/`),
    ) ?? null;
  const isResources = activeResource !== null;

  const activeSection: NavSection = (() => {
    if (integrationsOpen) return "integrations";
    if (pathname.startsWith("/settings")) return "settings";
    if (isResources || pathname.startsWith("/resources")) return "resources";
    if (pathname.startsWith("/projects")) return "projects";
    if (pathname.startsWith("/routines")) return "routines";
    if (pathname.startsWith("/analytics")) return "analytics";
    if (pathname.startsWith("/contact")) return "contact";
    return "agents";
  })();

  const handleNewChat = () => {
    setInputValue("");
    navigate("/agents");
  };

  const handleSubmit = (currentThreadId: string | null) => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      role: "user",
      content: trimmed,
    };

    const assistantMsg: ChatMessage = {
      id: `msg-${Date.now()}-a`,
      role: "assistant",
      modelName: selectedModel.name,
      content: `Queued with ${selectedModel.name}${
        extendedThinking ? " (extended thinking)" : ""
      }. Connect a mobile device or target app to execute: “${trimmed}”.`,
    };

    if (currentThreadId) {
      setThreads((prev) =>
        prev.map((t) =>
          t.id === currentThreadId
            ? { ...t, messages: [...t.messages, userMsg, assistantMsg] }
            : t,
        ),
      );
    } else {
      const newThread: Thread = {
        id: `thread-${Date.now()}`,
        title: trimmed.length > 36 ? `${trimmed.slice(0, 36)}…` : trimmed,
        messages: [userMsg, assistantMsg],
      };
      setThreads((prev) => [newThread, ...prev]);
      navigate(`/agents/${newThread.id}`);
    }

    setInputValue("");
  };

  const handleAccountAction = (action: string) => {
    switch (action) {
      case "settings":
        navigate("/settings/general");
        break;
      case "usage":
        navigate("/settings/usage");
        break;
      case "billing":
        navigate("/settings/billing");
        break;
      case "invite-members":
        navigate("/settings/members");
        break;
      case "api-keys":
        navigate("/settings/api-keys");
        break;
      case "connectors":
        void setIntegrationsOpen(true);
        break;
      case "contact-support":
        navigate("/contact");
        break;
      case "documentation":
      case "setup-for-agents":
        window.open("https://docs.lusor.ai", "_blank", "noopener,noreferrer");
        break;
      case "changelog":
        window.open(
          "https://lusor.ai/changelog",
          "_blank",
          "noopener,noreferrer",
        );
        break;
      default:
        break;
    }
  };

  const handleSelectSection = (section: NavSection) => {
    if (section === "integrations") {
      void setIntegrationsOpen(true);
      return;
    }
    if (section === "settings") {
      navigate("/settings/general");
      return;
    }
    if (section === "resources") {
      navigate("/devices?sidebar=true");
      return;
    }
    navigate(`/${section}`);
  };

  const handleToggleConnect = (id: string) => {
    setConnectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="v2-shell" data-settings={isSettings ? "true" : undefined}>
      <LeftRail
        activeSection={activeSection}
        activeOrg={activeOrg}
        organizations={organizations}
        onSelectOrg={(org) => void setActiveOrg(org)}
        onSelectSection={handleSelectSection}
        onNewChat={handleNewChat}
        onAccountAction={handleAccountAction}
      />

      {!isSettings && (
        <Sidebar
          mode={isResources ? "resources" : "agents"}
          open={sidebarOpen}
          workspaceName={activeOrg}
          threads={threads}
          activeThreadId={activeThreadId}
          activeResource={activeResource}
          searchQuery={searchQuery}
          onSearchChange={(val) => void setSearchQuery(val || null)}
          onClose={() => void setSidebarOpen(null)}
          onNewChat={handleNewChat}
          onSelectThread={(id) => navigate(`/agents/${id}`)}
          onSelectResource={(resId) =>
            navigate(`/${resId}${sidebarOpen ? "?sidebar=true" : ""}`)
          }
        />
      )}

      <main className="v2-main">
        {!isSettings && !sidebarOpen && (
          <div className="v2-main__topbar">
            <button
              type="button"
              className="v2-icon-btn"
              aria-label="Open sidebar"
              onClick={() => void setSidebarOpen(true)}
            >
              <SidebarToggleIcon />
            </button>
          </div>
        )}

        <Routes>
          <Route path="/" element={<Navigate to="/agents" replace />} />
          <Route
            path="/agents"
            element={
              <AgentsView
                threads={threads}
                inputValue={inputValue}
                onInputChange={setInputValue}
                onSubmit={handleSubmit}
                selectedModel={selectedModel}
                onSelectModel={(m) => void setModelId(m.id)}
                extendedThinking={extendedThinking}
                onToggleThinking={() =>
                  void setExtendedThinking(!extendedThinking)
                }
                onOpenIntegrations={() => void setIntegrationsOpen(true)}
              />
            }
          />
          <Route
            path="/agents/:threadId"
            element={
              <AgentsView
                threads={threads}
                inputValue={inputValue}
                onInputChange={setInputValue}
                onSubmit={handleSubmit}
                selectedModel={selectedModel}
                onSelectModel={(m) => void setModelId(m.id)}
                extendedThinking={extendedThinking}
                onToggleThinking={() =>
                  void setExtendedThinking(!extendedThinking)
                }
                onOpenIntegrations={() => void setIntegrationsOpen(true)}
              />
            }
          />
          <Route
            path="/resources"
            element={<Navigate to="/devices?sidebar=true" replace />}
          />
          <Route
            path="/devices"
            element={<DevicesPage sidebarOpen={sidebarOpen} />}
          />
          <Route
            path="/internet"
            element={<InternetPage sidebarOpen={sidebarOpen} />}
          />
          <Route
            path="/apps"
            element={<AppsPage sidebarOpen={sidebarOpen} />}
          />
          <Route
            path="/inbox"
            element={<InboxPage sidebarOpen={sidebarOpen} />}
          />
          <Route
            path="/vault"
            element={<SecretsPage sidebarOpen={sidebarOpen} />}
          />
          <Route
            path="/skills"
            element={<SkillsPage sidebarOpen={sidebarOpen} />}
          />
          <Route
            path="/sheets"
            element={<ArtifactsPage sidebarOpen={sidebarOpen} />}
          />
          <Route
            path="/projects"
            element={<SectionEmptyPage section="projects" />}
          />
          <Route
            path="/routines"
            element={<SectionEmptyPage section="routines" />}
          />
          <Route
            path="/analytics"
            element={<SectionEmptyPage section="analytics" />}
          />
          <Route
            path="/contact"
            element={<SectionEmptyPage section="contact" />}
          />
          <Route
            path="/settings"
            element={<Navigate to="/settings/general" replace />}
          />
          <Route
            path="/settings/:tab"
            element={
              <SettingsRouteView
                workspaceName={activeOrg}
                onWorkspaceNameChange={(name) => void setActiveOrg(name)}
              />
            }
          />
          <Route path="*" element={<Navigate to="/agents" replace />} />
        </Routes>
      </main>

      <IntegrationsCommandBar
        open={integrationsOpen}
        connectedIds={connectedIds}
        onToggleConnect={handleToggleConnect}
        onClose={() => void setIntegrationsOpen(null)}
      />
    </div>
  );
}
