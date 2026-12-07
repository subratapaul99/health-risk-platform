import { useState, useRef, useEffect } from "react";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  MessageSquareHeart,
  ChevronRight,
  AlertTriangle,
  CheckCircle2,
  User,
  Sparkles,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

const QUICK_COMMANDS = [
  { id: "dashboard", title: "Clinical Analytics Overview", subtitle: "KPIs, Risk Trajectory & Intake" },
  { id: "careplan", title: "90-Day Patient Care Plan", subtitle: "Diet, daily routine, exercise & milestones" },
  { id: "assistant", title: "Clinical AI Health Assistant", subtitle: "ADA-aligned interactive guidance" },
  { id: "simulate", title: "What-If Counterfactual Simulator", subtitle: "Test glucose, BMI & BP reductions" },
  { id: "history", title: "Patient Risk Trajectory Log", subtitle: "Chronological screenings & CSV export" },
  { id: "batch", title: "Batch CSV Screening", subtitle: "Multi-patient cohort scoring" },
  { id: "admin", title: "ML Model Registry & Benchmarks", subtitle: "AUROC, AUPRC & Brier scores" },
  { id: "documentary", title: "Technical Documentation & Architecture", subtitle: "System architecture & pipeline" },
  { id: "about", title: "About Platform & Methodology", subtitle: "Clinical validation & dataset info" },
];

export default function TopHeader({
  sidebarCollapsed,
  onToggleDesktopSidebar,
  onToggleMobileNav,
  onNavigate,
  currentUser,
  onOpenAuth,
  history = [],
  result,
  searchQuery,
  onSearchChange,
}) {
  const { theme, toggleTheme } = useTheme();
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchWrapRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const filteredCommands = searchQuery.trim()
    ? QUICK_COMMANDS.filter(
        (cmd) =>
          cmd.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          cmd.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  // Build dynamic clinical notifications from real history + active result
  const notifications = [];
  if (result?.risk_band === "high") {
    notifications.push({
      id: "active-high",
      tone: "high",
      title: `High Risk Flagged (${(result.risk_score * 100).toFixed(1)}%)`,
      desc: "Immediate ADA lifestyle & confirmatory HbA1c recommended.",
    });
  } else if (result) {
    notifications.push({
      id: "active-ok",
      tone: "low",
      title: `Assessment Complete (${(result.risk_score * 100).toFixed(1)}%)`,
      desc: `SHAP attributions & personalized care plan ready.`,
    });
  }

  const highRiskCount = history.filter((h) => h.risk_band === "high").length;
  if (highRiskCount > 0) {
    notifications.push({
      id: "hist-high",
      tone: "moderate",
      title: `${highRiskCount} Historical High-Risk Screening${highRiskCount > 1 ? "s" : ""}`,
      desc: "Click to inspect longitudinal risk trajectory.",
      actionView: "history",
    });
  }
  if (notifications.length === 0) {
    notifications.push({
      id: "ready",
      tone: "low",
      title: "ML Inference Pipeline Online",
      desc: "Calibrated model (AUROC 0.851) ready for screening.",
      actionView: "admin",
    });
  }

  const displayName = currentUser?.full_name || currentUser?.username || "Dr. Subrata Paul";
  const displayRole = currentUser?.is_admin ? "Lead Admin" : currentUser ? "Clinician" : "Clinical Demo";
  const initials = displayName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0].toUpperCase())
    .join("");

  return (
    <header className="top-header no-print">
      <div className="top-header-left">
        <button
          type="button"
          className="header-icon-btn mobile-only-btn"
          onClick={onToggleMobileNav}
          aria-label="Open menu"
        >
          <Menu size={19} />
        </button>

        <button
          type="button"
          className="header-icon-btn desktop-only-btn"
          onClick={onToggleDesktopSidebar}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>

        <div className="header-search-wrap" ref={searchWrapRef}>
          <Search size={16} className="header-search-icon" />
          <input
            type="text"
            className="header-search-input"
            placeholder="Search screenings, biomarkers, or jump to module..."
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setSearchFocused(true);
            }}
          />
          {searchQuery && (
            <button
              type="button"
              className="header-search-clear"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}

          {searchFocused && filteredCommands.length > 0 && (
            <div className="header-search-dropdown">
              <div className="search-dropdown-label">Quick Navigation</div>
              {filteredCommands.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  className="search-dropdown-item"
                  onClick={() => {
                    onNavigate(cmd.id);
                    setSearchFocused(false);
                  }}
                >
                  <div>
                    <strong>{cmd.title}</strong>
                    <span>{cmd.subtitle}</span>
                  </div>
                  <ChevronRight size={15} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="top-header-right">
        <button
          type="button"
          className="header-icon-btn"
          onClick={() => onNavigate("assistant")}
          title="Open AI Health Assistant"
          aria-label="Open AI Health Assistant"
        >
          <MessageSquareHeart size={18} />
        </button>

        <button
          type="button"
          className="header-icon-btn"
          onClick={toggleTheme}
          title={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          aria-label="Toggle color theme"
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        <div className="header-notif-wrap" ref={notifRef}>
          <button
            type="button"
            className="header-icon-btn"
            onClick={() => setNotifOpen((v) => !v)}
            title="Clinical Alerts"
            aria-label="Clinical Alerts"
          >
            <Bell size={18} />
            {notifications.some((n) => n.tone === "high") && (
              <span className="notif-badge-dot" />
            )}
          </button>

          {notifOpen && (
            <div className="header-notif-popover">
              <div className="notif-popover-header">
                <strong>Clinical Alerts</strong>
                <span>{notifications.length} active</span>
              </div>
              <div className="notif-popover-list">
                {notifications.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className="notif-item"
                    onClick={() => {
                      if (item.actionView) onNavigate(item.actionView);
                      setNotifOpen(false);
                    }}
                  >
                    <span className={`notif-item-icon ${item.tone}`}>
                      {item.tone === "high" ? (
                        <AlertTriangle size={14} />
                      ) : item.tone === "moderate" ? (
                        <Sparkles size={14} />
                      ) : (
                        <CheckCircle2 size={14} />
                      )}
                    </span>
                    <div className="notif-item-text">
                      <strong>{item.title}</strong>
                      <span>{item.desc}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          className="header-profile-pill"
          onClick={onOpenAuth}
          title="Account & Session Settings"
        >
          <span className="header-avatar">
            {initials || <User size={15} />}
          </span>
          <span className="header-profile-meta">
            <strong>{displayName}</strong>
            <span>{displayRole}</span>
          </span>
        </button>
      </div>
    </header>
  );
}
