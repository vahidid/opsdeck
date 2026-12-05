import { Suspense, lazy, useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { Layers, Plus } from "lucide-react";
import { AppProvider, WorkspaceProvider, useApp, useWs } from "./context/app";
import { TerminalProvider } from "./context/terminals";
import { UpdateProvider } from "./context/update";
import { AppearanceProvider } from "./context/appearance";
import { TabCtx, TabsProvider, useTabs } from "./context/tabs";
import { sectionInfo, sectionOf } from "./lib/nav";
import { ConfirmProvider, ToastProvider, useToast } from "./components/overlay";
import { installDesktop, isDesktop } from "./lib/desktop";
import { Button, EmptyState, ErrorBox, Loading, cx } from "./components/ui";
import { ErrorBoundary, clearSavedTabs, homeUrl } from "./components/ErrorBoundary";
import { Boot } from "./pages/Boot";
import { CreateWorkspaceModal, Shell } from "./pages/Shell";
import { VPNCodePrompts } from "./components/VPNCode";
import { OverviewPage } from "./pages/Overview";
import { ResourcesPage } from "./pages/Resources";
import { VPNPage } from "./pages/VPN";
import { GitPage } from "./pages/git";
import { SkillsPage } from "./pages/Skills";
import { ScriptsPage } from "./pages/Scripts";
import { TerminalPage } from "./pages/Terminal";
import { DockerPage } from "./pages/docker";
import { KubernetesPage } from "./pages/kubernetes";
import { DatabasesPage } from "./pages/Databases";
import { DomainsPage } from "./pages/Domains";
import { CertificatesPage } from "./pages/Certificates";
import { DeploymentsPage } from "./pages/Deployments";
// the Ansible editor (CodeMirror, YAML) is loaded when it is opened
const AnsiblePage = lazy(() => import("./pages/ansible").then((m) => ({ default: m.AnsiblePage })));
// the topology map (elkjs, ~1 MB) is loaded when it is opened
const TopologyPage = lazy(() => import("./pages/topology").then((m) => ({ default: m.TopologyPage })));
import { LogsPage } from "./pages/Logs";
import { DocsPage } from "./pages/Docs";
import { VaultPage } from "./pages/Vault";
import { AgentPage } from "./pages/Agent";
import { ActivityPage } from "./pages/Activity";
import { AppSettingsPage } from "./pages/Settings";
import { ConnectorsPage } from "./pages/Connectors";
import { WorkspaceSettingsPage } from "./pages/WorkspaceSettings";

export function App() {
  return (
    <ErrorBoundary
      scope="app"
      onGoHome={() => window.location.assign(homeUrl())}
      onResetTabsAndHome={() => {
        clearSavedTabs();
        window.location.assign(homeUrl());
      }}
    >
    <AppearanceProvider>
    <ToastProvider>
      {isDesktop && <DesktopBridge />}
      <ConfirmProvider>
        <Boot>
          {(lock) => (
            <AppProvider onLock={lock}>
              <VPNCodePrompts />
              <UpdateProvider>
              <TerminalProvider>
                <BrowserRouter>
                  <TabsProvider>
                  <Shell>
                    <RouteErrorBoundary>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/settings" element={<AppSettingsPage />} />
                      <Route path="/connectors" element={<ConnectorsPage />} />
                      <Route path="/w/:ws/*" element={<WorkspaceRoutes />} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                    </RouteErrorBoundary>
                  </Shell>
                  </TabsProvider>
                </BrowserRouter>
              </TerminalProvider>
              </UpdateProvider>
            </AppProvider>
          )}
        </Boot>
      </ConfirmProvider>
    </ToastProvider>
    </AppearanceProvider>
    </ErrorBoundary>
  );
}

// A render error in a page keeps the shell (sidebar, tabs) usable; moving to
// another page clears it.
function RouteErrorBoundary({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <ErrorBoundary
      resetKey={location.pathname + location.search}
      onGoHome={() => navigate("/", { replace: true })}
      onResetTabsAndHome={() => {
        clearSavedTabs();
        navigate("/", { replace: true });
      }}
    >
      {children}
    </ErrorBoundary>
  );
}

// In the desktop app, web links open in the default browser and downloads
// are saved in the downloads folder (see lib/desktop).
function DesktopBridge() {
  const toast = useToast();
  useEffect(() => installDesktop((n) => toast[n.kind](n.title, n.detail)), [toast]);
  return null;
}

function Home() {
  const { workspaces, workspacesLoaded } = useApp();
  const [open, setOpen] = useState(false);
  if (!workspacesLoaded) return <Loading />;
  const last = (() => {
    try {
      return localStorage.getItem("opsdeck.lastWs");
    } catch {
      return null;
    }
  })();
  const target = workspaces.find((w) => w.name === last) ?? workspaces[0];
  if (target) return <Navigate to={`/w/${encodeURIComponent(target.name)}/overview`} replace />;
  return (
    <div className="flex-1 grid place-items-center">
      <EmptyState
        icon={<Layers />}
        title="Create your first workspace"
        action={
          <Button variant="primary" icon={<Plus className="size-4" />} onClick={() => setOpen(true)}>
            New workspace
          </Button>
        }
      >
        A workspace holds one project: its servers, networks and VPNs, clusters, panels, documentation and credentials — isolated
        from your other projects.
      </EmptyState>
      <CreateWorkspaceModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function WorkspaceRoutes() {
  const { ws = "" } = useParams();
  try {
    localStorage.setItem("opsdeck.lastWs", ws);
  } catch {
    /* ignore */
  }
  return (
    <WorkspaceProvider key={ws} name={ws}>
      <WorkspaceGate>
        <TabbedWorkspace ws={ws} />
      </WorkspaceGate>
    </WorkspaceProvider>
  );
}

// The routes of one tab. Background tabs have no catch-all redirect, so a
// stale tab can never navigate the window.
function workspaceRoutes(active: boolean) {
  return (
    <>
      <Route path="overview" element={<OverviewPage />} />
      <Route path="agent" element={<AgentPage />} />
      <Route path="agent/:sid" element={<AgentPage />} />
      <Route path="resources" element={<ResourcesPage />} />
      <Route
        path="topology"
        element={
          <Suspense fallback={<Loading />}>
            <TopologyPage />
          </Suspense>
        }
      />
      <Route path="vpn" element={<VPNPage />} />
      <Route path="git" element={<GitPage />} />
      <Route path="git/:repo" element={<GitPage />} />
      <Route path="terminal" element={<TerminalPage />} />
      <Route path="docker" element={<DockerPage />} />
      <Route path="kubernetes" element={<KubernetesPage />} />
      <Route path="databases" element={<DatabasesPage />} />
      <Route path="domains" element={<DomainsPage />} />
      <Route path="certificates" element={<CertificatesPage />} />
      <Route path="deployments" element={<DeploymentsPage />} />
      <Route
        path="ansible"
        element={
          <Suspense fallback={<Loading />}>
            <AnsiblePage />
          </Suspense>
        }
      />
      <Route path="logs" element={<LogsPage />} />
      <Route path="docs" element={<DocsPage />} />
      <Route path="skills" element={<SkillsPage />} />
      <Route path="scripts" element={<ScriptsPage />} />
      <Route path="vault" element={<VaultPage />} />
      <Route path="activity" element={<ActivityPage />} />
      <Route path="settings" element={<WorkspaceSettingsPage />} />
      {active && <Route path="*" element={<Navigate to="overview" replace />} />}
    </>
  );
}

// TabbedWorkspace keeps every open tab mounted (hidden when in the
// background) so agent streams, logs and forms keep their state; the active
// tab follows the URL.
function TabbedWorkspace({ ws }: { ws: string }) {
  const location = useLocation();
  const navigate = useNavigate();
  const tabs = useTabs();
  const prefix = `/w/${encodeURIComponent(ws)}/`;
  const rel = location.pathname.startsWith(prefix) ? location.pathname.slice(prefix.length) + location.search : "";
  useEffect(() => {
    if (rel && sectionInfo(rel)) tabs.sync(ws, rel);
  }, [ws, rel, tabs]);
  const { tabs: list, active } = tabs.get(ws);

  // Ctrl/⌘-click or middle-click on an in-app link opens it in a new tab.
  const intercept = (e: React.MouseEvent) => {
    const newTab = e.ctrlKey || e.metaKey || e.button === 1;
    if (!newTab) return;
    const a = (e.target as HTMLElement).closest("a[href]") as HTMLAnchorElement | null;
    const href = a?.getAttribute("href") ?? "";
    if (!href.startsWith(prefix) || a?.target === "_blank") return;
    e.preventDefault();
    e.stopPropagation();
    tabs.open(ws, href.slice(prefix.length), !e.shiftKey && e.button !== 1);
  };

  // Each tab has its own error boundary: a tab that fails to render (even a
  // hidden one) shows the error in place and leaves the other tabs alone.
  const goHome = (path: string) => (sectionOf(path) === "overview" ? navigate("/", { replace: true }) : tabs.show(ws, "overview"));

  return (
    <div className="flex-1 min-h-0 flex flex-col max-md:overflow-x-auto max-md:overflow-y-hidden" onClickCapture={intercept} onAuxClickCapture={intercept}>
      {list.map((t) => {
        const isActive = t.id === active;
        const [pathname, search = ""] = t.path.split("?");
        const loc = isActive ? location : { pathname: prefix + pathname, search: search ? "?" + search : "", hash: "", state: null, key: t.id };
        return (
          <div key={t.id} className={cx("flex-1 min-h-0 flex flex-col", !isActive && "hidden")}>
            <TabCtx.Provider value={{ ws, id: t.id, active: isActive }}>
              <ErrorBoundary
                scope="tab"
                resetKey={isActive ? location.pathname + location.search : t.path}
                onGoHome={() => goHome(t.path)}
                onCloseTab={() => tabs.close(ws, t.id)}
              >
                <Routes location={loc}>{workspaceRoutes(isActive)}</Routes>
              </ErrorBoundary>
            </TabCtx.Provider>
          </div>
        );
      })}
      {list.length === 0 && (
        <ErrorBoundary scope="tab" resetKey={location.pathname + location.search} onGoHome={() => goHome(rel)}>
          <Routes>{workspaceRoutes(true)}</Routes>
        </ErrorBoundary>
      )}
    </div>
  );
}

function WorkspaceGate({ children }: { children: React.ReactNode }) {
  const { workspace, loading, error, reload } = useWs();
  if (!workspace && loading) return <Loading />;
  if (!workspace && error) return <ErrorBox error={error} onRetry={() => void reload()} />;
  return <>{children}</>;
}
