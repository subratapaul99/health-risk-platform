import { useState, useEffect, Suspense, lazy } from "react";
import { MessageSquareHeart, CalendarCheck2 } from "lucide-react";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import Sidebar from "./components/Sidebar.jsx";
import TopHeader from "./components/TopHeader.jsx";
import DashboardView from "./components/DashboardView.jsx";
import LifestyleGoalPlanner from "./components/LifestyleGoalPlanner.jsx";
import HistoryView from "./components/HistoryView.jsx";
import AboutView from "./components/AboutView.jsx";
import BatchView from "./components/BatchView.jsx";
import SimulationView from "./components/SimulationView.jsx";
import AdminView from "./components/AdminView.jsx";
import DocumentaryView from "./components/DocumentaryView.jsx";
import AuthModal from "./components/AuthModal.jsx";
import { ToastStack, useToasts } from "./components/Toast.jsx";
import {
  fetchHistory,
  fetchSystemStats,
  submitAssessment,
  logoutUser,
} from "./api.js";

const ChatAssistant = lazy(() => import("./components/ChatAssistant.jsx"));

const DEFAULT_USER_ID = "demo_user";

function AppShell() {
  const [view, setView] = useState("dashboard");
  const [result, setResult] = useState(null);
  const [latestAssessment, setLatestAssessment] = useState(null);
  const [history, setHistory] = useState([]);
  const [systemStats, setSystemStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");

  const { toasts, pushToast, dismissToast } = useToasts();

  const activeUserId = currentUser?.username || DEFAULT_USER_ID;

  // Load saved session, history, and system stats on mount
  useEffect(() => {
    let initialUser = DEFAULT_USER_ID;
    const savedUser = localStorage.getItem("health_user_info");
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        if (parsed?.username) initialUser = parsed.username;
      } catch {
        // ignore invalid localStorage data
      }
    }

    fetchHistory(initialUser)
      .then((h) => setHistory(h.history || []))
      .catch(() => {});

    fetchSystemStats()
      .then((stats) => setSystemStats(stats))
      .catch(() => {});
  }, []);

  async function handleSubmit(payload) {
    setLoading(true);
    try {
      const formattedPayload = { ...payload, user_id: activeUserId };
      const response = await submitAssessment(formattedPayload);
      setResult(response);
      setLatestAssessment(payload);

      const [h, stats] = await Promise.all([
        fetchHistory(activeUserId),
        fetchSystemStats().catch(() => null),
      ]);
      setHistory(h.history || []);
      if (stats) setSystemStats(stats);

      pushToast("Clinical assessment and SHAP attribution completed.", "success");
    } catch (err) {
      pushToast(err.response?.data?.detail || "Assessment submission failed.", "error");
    } finally {
      setLoading(false);
    }
  }

  function handleNavigate(id) {
    setView(id);
    setMobileNavOpen(false);
  }

  function handleAuthSuccess(user) {
    setCurrentUser(user);
    pushToast(`Welcome, ${user.full_name || user.username}!`, "success");
    fetchHistory(user.username)
      .then((h) => setHistory(h.history || []))
      .catch(() => {});
  }

  function handleLogout() {
    logoutUser();
    setCurrentUser(null);
    fetchHistory(DEFAULT_USER_ID)
      .then((h) => setHistory(h.history || []))
      .catch(() => {});
    pushToast("Signed out successfully.", "success");
  }

  return (
    <div className="layout">
      <Sidebar
        view={view}
        onNavigate={handleNavigate}
        mobileOpen={mobileNavOpen}
        collapsed={sidebarCollapsed}
        currentUser={currentUser}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      {mobileNavOpen && (
        <div className="sidebar-scrim no-print" onClick={() => setMobileNavOpen(false)} />
      )}

      <div className="app-workspace">
        <TopHeader
          sidebarCollapsed={sidebarCollapsed}
          onToggleDesktopSidebar={() => setSidebarCollapsed((c) => !c)}
          onToggleMobileNav={() => setMobileNavOpen((v) => !v)}
          onNavigate={handleNavigate}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthOpen(true)}
          history={history}
          result={result}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
        />

        <main className="main-content">
          {view === "dashboard" && (
            <DashboardView
              result={result}
              history={history}
              systemStats={systemStats}
              loading={loading}
              onSubmit={handleSubmit}
              onError={(msg) => pushToast(msg, "error")}
              userId={activeUserId}
              latestPayload={latestAssessment}
              searchQuery={searchQuery}
              onNavigateToSim={(vals) => {
                if (vals) setLatestAssessment(vals);
                handleNavigate("simulate");
              }}
              onNavigateToHistory={() => handleNavigate("history")}
            />
          )}

          {view === "careplan" && (
            <div className="view-page">
              <div className="view-header">
                <div>
                  <div className="breadcrumb-kicker">
                    Clinical Prevention · Active Patient: <strong>{activeUserId}</strong>
                  </div>
                  <h1>
                    <CalendarCheck2 size={24} />
                    90-Day Patient Risk-Reduction Care Plan
                  </h1>
                  <p>
                    Structured 3-phase metabolic recovery plan covering low-glycemic nutrition,
                    daily circadian routine, and personalized weekly exercise targets.
                  </p>
                </div>
              </div>
              <LifestyleGoalPlanner
                baselineResult={result}
                patientVitals={latestAssessment}
                userId={activeUserId}
                isStandaloneView={true}
                onLaunchSimulatorWithGoals={(vals) => {
                  if (vals) setLatestAssessment(vals);
                  handleNavigate("simulate");
                }}
              />
            </div>
          )}

          {view === "assistant" && (
            <div className="view-page">
              <div className="view-header">
                <div>
                  <div className="breadcrumb-kicker">Clinical Intelligence / AI Assistant</div>
                  <h1>
                    <MessageSquareHeart size={24} />
                    Clinical AI Health Assistant
                  </h1>
                  <p>
                    Interactive evidence-based clinical guidance aligned with the American Diabetes
                    Association (ADA) Standards of Care. Ask about nutrition, exercise, insulin
                    resistance, or lab tests.
                  </p>
                </div>
              </div>
              <Suspense fallback={<div className="panel">Loading Clinical AI Assistant...</div>}>
                <ChatAssistant
                  patientVitals={latestAssessment}
                  result={result}
                  userId={activeUserId}
                  onNavigateToSim={() => handleNavigate("simulate")}
                  isStandaloneView={true}
                />
              </Suspense>
            </div>
          )}

          {view === "simulate" && (
            <SimulationView
              latestAssessment={latestAssessment}
              onApplyToForm={(vals) => {
                setLatestAssessment(vals);
                setView("dashboard");
              }}
            />
          )}

          {view === "history" && (
            <HistoryView history={history} userId={activeUserId} />
          )}

          {view === "batch" && (
            <BatchView onError={(msg) => pushToast(msg, "error")} />
          )}

          {view === "admin" && <AdminView />}
          {view === "documentary" && <DocumentaryView />}
          {view === "about" && <AboutView />}
        </main>
      </div>

      {/* Global Floating AI Health Assistant */}
      {view !== "assistant" && (
        <Suspense fallback={null}>
          <ChatAssistant
            patientVitals={latestAssessment}
            result={result}
            userId={activeUserId}
            onNavigateToSim={() => handleNavigate("simulate")}
            isStandaloneView={false}
          />
        </Suspense>
      )}

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppShell />
    </ThemeProvider>
  );
}
