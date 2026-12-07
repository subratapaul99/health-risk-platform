import {
  ShieldPlus,
  LayoutDashboard,
  Sliders,
  History,
  FileSpreadsheet,
  Server,
  BookOpen,
  Info,
  Moon,
  Sun,
  User,
  LogOut,
  MessageSquareHeart,
  LogIn,
  CalendarCheck2,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext.jsx";

const PRIMARY_NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "careplan", label: "90-Day Care Plan", icon: CalendarCheck2 },
  { id: "assistant", label: "AI Assistant", icon: MessageSquareHeart },
  { id: "simulate", label: "What-If Simulator", icon: Sliders },
  { id: "history", label: "Risk Trajectory", icon: History },
  { id: "batch", label: "Batch Screening", icon: FileSpreadsheet },
];

const SYSTEM_NAV = [
  { id: "admin", label: "Model Registry", icon: Server },
  { id: "documentary", label: "Technical Docs", icon: BookOpen },
  { id: "about", label: "About Platform", icon: Info },
];

export default function Sidebar({
  view,
  onNavigate,
  mobileOpen,
  collapsed = false,
  currentUser,
  onOpenAuth,
  onLogout,
}) {
  const { theme, toggleTheme } = useTheme();

  return (
    <aside className={`sidebar ${mobileOpen ? "open" : ""} ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-brand" title="HealthRisk AI — Clinical Analytics">
        <div className="brand-logo-mark">
          <ShieldPlus size={19} strokeWidth={2.2} />
        </div>
        {!collapsed && (
          <div className="brand-text-group">
            <span className="brand-title">HealthRisk AI</span>
            <span className="brand-subtitle">Clinical Suite v2.2</span>
          </div>
        )}
      </div>

      <div className="sidebar-scroll-area">
        {!collapsed && <div className="sidebar-section-label">Clinical Workspace</div>}
        <nav className="sidebar-nav">
          {PRIMARY_NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`sidebar-nav-item ${view === id ? "active" : ""}`}
              onClick={() => onNavigate(id)}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} strokeWidth={2} />
              {!collapsed && <span>{label}</span>}
            </button>
          ))}
        </nav>

        {!collapsed && <div className="sidebar-section-label" style={{ marginTop: 18 }}>Intelligence & Docs</div>}
        <nav className="sidebar-nav" style={{ flex: "none" }}>
          {SYSTEM_NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`sidebar-nav-item ${view === id ? "active" : ""}`}
              onClick={() => onNavigate(id)}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} strokeWidth={2} />
              {!collapsed && <span>{label}</span>}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar-footer">
        <button
          className="sidebar-nav-item"
          onClick={toggleTheme}
          title={collapsed ? (theme === "light" ? "Dark Mode" : "Light Mode") : undefined}
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          {!collapsed && <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>}
        </button>

        {currentUser ? (
          <button
            className="sidebar-nav-item sidebar-logout-item"
            onClick={onLogout}
            title={collapsed ? "Sign Out" : undefined}
          >
            <LogOut size={18} />
            {!collapsed && <span>Logout ({currentUser.username})</span>}
          </button>
        ) : (
          <button
            className="sidebar-nav-item"
            onClick={onOpenAuth}
            title={collapsed ? "Sign In" : undefined}
          >
            <LogIn size={18} />
            {!collapsed && <span>Sign In / Demo</span>}
          </button>
        )}
      </div>
    </aside>
  );
}
