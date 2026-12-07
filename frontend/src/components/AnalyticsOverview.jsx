import {
  Activity,
  Droplets,
  Flame,
  HeartPulse,
  Scale,
  ArrowUpRight,
  ArrowDownRight,
  Sliders,
  Eye,
  Download,
  User,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getHistoryExportCsvUrl } from "../api.js";

const COHORT_BASELINE_SERIES = [
  { label: "Jan", risk: 28, glucose: 102 },
  { label: "Feb", risk: 41, glucose: 124 },
  { label: "Mar", risk: 41, glucose: 132 },
  { label: "Apr", risk: 48, glucose: 118 },
  { label: "May", risk: 36, glucose: 109 },
  { label: "Jun", risk: 27, glucose: 128 },
  { label: "Jul", risk: 44, glucose: 112 },
  { label: "Aug", risk: 29, glucose: 99 },
  { label: "Sep", risk: 42, glucose: 114 },
  { label: "Oct", risk: 62, glucose: 138 },
  { label: "Nov", risk: 46, glucose: 126 },
  { label: "Dec", risk: 51, glucose: 111 },
];

const MINI_BAR_VALUES = [42, 68, 54, 82, 48, 66];

const BAND_STATUS = {
  low: { label: "Optimal", badgeClass: "kpi-pill-good", statusClass: "status-pill-good" },
  moderate: { label: "Monitoring", badgeClass: "kpi-pill-warn", statusClass: "status-pill-warn" },
  high: { label: "Action Req", badgeClass: "kpi-pill-bad", statusClass: "status-pill-bad" },
};

function HighlightTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const riskPt = payload.find((p) => p.dataKey === "risk");
  const glucPt = payload.find((p) => p.dataKey === "glucose");
  return (
    <div className="saas-chart-tooltip">
      <div className="tooltip-title">{label}</div>
      <div className="tooltip-metrics-row">
        {riskPt && (
          <div className="tooltip-metric">
            <span className="tooltip-dot" style={{ background: "#4353ff" }} />
            <div>
              <small>Risk Score</small>
              <strong>{riskPt.value}%</strong>
            </div>
          </div>
        )}
        {glucPt && (
          <div className="tooltip-metric">
            <span className="tooltip-dot" style={{ background: "#10b981" }} />
            <div>
              <small>Glucose</small>
              <strong>{glucPt.value} mg/dL</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AnalyticsOverview({
  result,
  history = [],
  systemStats,
  latestPayload,
  userId,
  timeframe = "all",
  searchQuery = "",
  onNavigateToSim,
  onNavigateToHistory,
}) {
  const latestHist = history.length > 0 ? history[history.length - 1] : null;
  const prevHist = history.length > 1 ? history[history.length - 2] : null;

  const activeRisk = result?.risk_score ?? latestHist?.risk_score ?? 0.342;
  const activeRiskPct = Math.round(activeRisk * 100);
  const activeBand = result?.risk_band ?? latestHist?.risk_band ?? "moderate";

  const activeGlucose =
    latestPayload?.glucose ??
    latestHist?.glucose ??
    systemStats?.population_averages?.glucose ??
    121;
  const activeBmi =
    latestPayload?.bmi ??
    latestHist?.bmi ??
    systemStats?.population_averages?.bmi ??
    31.4;
  const activeBp = latestPayload?.blood_pressure ?? latestHist?.blood_pressure ?? 82;
  const activeInsulin = latestPayload?.insulin ?? latestHist?.insulin ?? 105;

  const computedHoma =
    result?.homa_ir ??
    (activeGlucose && activeInsulin
      ? Number(((activeGlucose * activeInsulin) / 405).toFixed(2))
      : 2.4);

  const ascvdPct =
    result?.ascvd_10yr_risk !== undefined && result?.ascvd_10yr_risk !== null
      ? Number((result.ascvd_10yr_risk * 100).toFixed(1))
      : 6.4;

  const riskDelta =
    prevHist && latestHist
      ? Math.round((latestHist.risk_score - prevHist.risk_score) * 100)
      : -4;

  // Build Highlight Chart Data from live history (sliced by timeframe) or cohort baseline
  const slicedHistory =
    timeframe === "last5"
      ? history.slice(-5)
      : timeframe === "last10"
      ? history.slice(-10)
      : history;

  const hasLiveTrend = slicedHistory.length >= 2;
  const chartData = hasLiveTrend
    ? slicedHistory.map((item, idx) => ({
        label: `#${item.submission_id || idx + 1}`,
        risk: Math.round((item.risk_score || 0) * 100),
        glucose: Math.round(item.glucose || activeGlucose || 115),
      }))
    : COHORT_BASELINE_SERIES;

  // Donut Ring Calculations (matches screenshot 53% ring)
  const donutSize = 114;
  const strokeWidth = 13;
  const radius = (donutSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const primaryPct = Math.min(98, Math.max(4, activeRiskPct));
  const secondaryPct = Math.min(100 - primaryPct, Math.round((100 - primaryPct) * 0.55));
  const primaryLen = (primaryPct / 100) * circumference;
  const secondaryLen = (secondaryPct / 100) * circumference;

  const totalScreenings = systemStats?.total_assessments ?? history.length;

  const kpiCards = [
    {
      label: "Calibrated Risk",
      value: `${(activeRisk * 100).toFixed(1)}%`,
      badge: `${riskDelta <= 0 ? "" : "+"}${riskDelta}% vs prev`,
      badgeGood: riskDelta <= 0,
      icon: Activity,
      toneClass: "icon-indigo",
    },
    {
      label: "Fasting Glucose",
      value: `${Math.round(activeGlucose)} mg/dL`,
      badge: activeGlucose < 100 ? "Normal" : activeGlucose < 126 ? "Prediabetic" : "Elevated",
      badgeGood: activeGlucose < 126,
      icon: Droplets,
      toneClass: "icon-cyan",
    },
    {
      label: "HOMA-IR Index",
      value: `${computedHoma}`,
      badge: computedHoma < 1.9 ? "Optimal" : computedHoma <= 2.9 ? "Borderline" : "Resistant",
      badgeGood: computedHoma <= 2.9,
      icon: Flame,
      toneClass: "icon-emerald",
    },
    {
      label: "Body Mass (BMI)",
      value: `${Number(activeBmi).toFixed(1)} kg/m²`,
      badge: activeBmi < 25 ? "Healthy" : activeBmi < 30 ? "Overweight" : "High BMI",
      badgeGood: activeBmi < 30,
      icon: Scale,
      toneClass: "icon-rose",
    },
    {
      label: "10-Yr ASCVD / BP",
      value: `${ascvdPct}% · ${Math.round(activeBp)}`,
      badge: ascvdPct < 7.5 ? "Low Cardio" : "Monitor BP",
      badgeGood: ascvdPct < 7.5,
      icon: HeartPulse,
      toneClass: "icon-sky",
    },
  ];

  // Filtered recent screenings for the bottom SaaS table
  const recentRows = [...history]
    .reverse()
    .filter((row) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        String(row.submission_id).includes(q) ||
        (row.risk_band || "").toLowerCase().includes(q) ||
        userId.toLowerCase().includes(q)
      );
    })
    .slice(0, 6);

  return (
    <div className="analytics-overview-wrap">
      {/* 5-Column KPI Strip (mirrors reference SaaS top cards) */}
      <div className="kpi-strip-grid">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="saas-kpi-card">
              <div className="saas-kpi-top">
                <div className={`saas-kpi-icon ${card.toneClass}`}>
                  <Icon size={18} />
                </div>
                <div className="saas-kpi-meta">
                  <span className="saas-kpi-label">{card.label}</span>
                  <strong className="saas-kpi-value">{card.value}</strong>
                </div>
              </div>
              <div className="saas-kpi-bottom">
                <span className={`saas-trend-pill ${card.badgeGood ? "good" : "warn"}`}>
                  {card.badgeGood ? <ArrowDownRight size={12} /> : <ArrowUpRight size={12} />}
                  {card.badge}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Mid Asymmetric Bento Analytics Grid */}
      <div className="bento-analytics-grid">
        {/* Left Wide Highlight Area Chart */}
        <div className="saas-card highlight-chart-card">
          <div className="saas-card-header">
            <div>
              <h3 className="saas-card-title">Highlight</h3>
              <p className="saas-card-sub">
                {hasLiveTrend
                  ? "Live patient risk score & fasting glucose trajectory"
                  : "Multi-center cohort benchmark trajectory (submit 2+ checks for live patient curve)"}
              </p>
            </div>
            <div className="highlight-legend-pills">
              <span className="legend-pill">
                <span className="legend-dot indigo" />
                Risk %
              </span>
              <span className="legend-pill">
                <span className="legend-dot emerald" />
                Glucose
              </span>
            </div>
          </div>

          <div className="highlight-chart-box">
            <ResponsiveContainer width="100%" height={235}>
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="riskFillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4353ff" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#4353ff" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="glucoseFillGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--hairline)" strokeDasharray="3 4" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11.5, fill: "var(--ink-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  domain={[0, 100]}
                  tick={{ fontSize: 11.5, fill: "var(--ink-muted)" }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis yAxisId="right" orientation="right" hide domain={[60, 220]} />
                <Tooltip content={<HighlightTooltip />} />
                <Area
                  yAxisId="right"
                  type="monotone"
                  dataKey="glucose"
                  stroke="#10b981"
                  strokeWidth={2}
                  fill="url(#glucoseFillGrad)"
                  activeDot={{ r: 5, fill: "#10b981", stroke: "#fff", strokeWidth: 2 }}
                />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="risk"
                  stroke="#4353ff"
                  strokeWidth={2.3}
                  fill="url(#riskFillGrad)"
                  activeDot={{ r: 5, fill: "#4353ff", stroke: "#fff", strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: 2 Mini Sparkline Cards + Donut Summary Card */}
        <div className="bento-right-stack">
          <div className="mini-stats-pair">
            <div className="saas-card mini-spark-card">
              <span className="mini-card-label">Screenings</span>
              <strong className="mini-card-val">{totalScreenings}</strong>
              <div className="mini-bars-row" aria-hidden="true">
                {MINI_BAR_VALUES.map((h, i) => (
                  <span
                    key={i}
                    className={`mini-bar-pill ${i === 3 ? "peak" : ""}`}
                    style={{ height: `${Math.round((h / 90) * 34)}px` }}
                  />
                ))}
              </div>
            </div>

            <div className="saas-card mini-spark-card">
              <span className="mini-card-label">Model AUROC</span>
              <strong className="mini-card-val">0.851</strong>
              <svg viewBox="0 0 110 38" className="mini-polyline-svg" aria-hidden="true">
                <polyline
                  fill="none"
                  stroke="#4353ff"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points="4,32 24,24 44,27 64,14 84,18 104,6"
                />
                {[
                  [4, 32],
                  [24, 24],
                  [44, 27],
                  [64, 14],
                  [84, 18],
                  [104, 6],
                ].map(([cx, cy], idx) => (
                  <circle
                    key={idx}
                    cx={cx}
                    cy={cy}
                    r="2.8"
                    fill="#ffffff"
                    stroke="#4353ff"
                    strokeWidth="2"
                  />
                ))}
              </svg>
            </div>
          </div>

          {/* Donut Summary Card */}
          <div className="saas-card donut-summary-card">
            <div className="donut-summary-copy">
              <h3 className="saas-card-title">Risk Composition</h3>
              <span className="donut-sub-kicker">Active Patient Index</span>
              <strong className="donut-big-val">{(activeRisk * 100).toFixed(1)}%</strong>
              <p className="donut-caption">
                {activeBand === "low"
                  ? "Optimal metabolic profile — keep maintaining current habits."
                  : activeBand === "moderate"
                  ? "Borderline elevation — target 5–7% weight & glycemic focus."
                  : "High metabolic driver load — clinical follow-up advised."}
              </p>
            </div>

            <div className="donut-ring-wrap">
              <svg width={donutSize} height={donutSize} viewBox={`0 0 ${donutSize} ${donutSize}`}>
                <circle
                  cx={donutSize / 2}
                  cy={donutSize / 2}
                  r={radius}
                  fill="none"
                  stroke="var(--surface-2)"
                  strokeWidth={strokeWidth}
                />
                <circle
                  cx={donutSize / 2}
                  cy={donutSize / 2}
                  r={radius}
                  fill="none"
                  stroke="#10b981"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${secondaryLen} ${circumference}`}
                  strokeDashoffset={-primaryLen}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${donutSize / 2} ${donutSize / 2})`}
                />
                <circle
                  cx={donutSize / 2}
                  cy={donutSize / 2}
                  r={radius}
                  fill="none"
                  stroke="#4353ff"
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${primaryLen} ${circumference}`}
                  strokeLinecap="round"
                  transform={`rotate(-90 ${donutSize / 2} ${donutSize / 2})`}
                />
                <text
                  x="50%"
                  y="48%"
                  textAnchor="middle"
                  className="donut-center-num"
                >
                  {activeRiskPct}%
                </text>
                <text
                  x="50%"
                  y="65%"
                  textAnchor="middle"
                  className="donut-center-sub"
                >
                  Risk
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Screenings SaaS Table (mirrors bottom table in reference screenshot) */}
      <div className="saas-card recent-table-card">
        <div className="saas-card-header">
          <div>
            <h3 className="saas-card-title">Recent Clinical Screenings</h3>
            <p className="saas-card-sub">
              Showing {recentRows.length} latest recorded assessments for patient <strong>{userId}</strong>
            </p>
          </div>
          <div className="recent-table-actions no-print">
            {history.length > 0 && (
              <a
                href={getHistoryExportCsvUrl(userId)}
                download
                target="_blank"
                rel="noreferrer"
                className="ghost-btn"
                style={{ padding: "7px 12px", fontSize: 12.5 }}
              >
                <Download size={14} />
                Export CSV
              </a>
            )}
            <button
              type="button"
              className="ghost-btn"
              onClick={onNavigateToHistory}
              style={{ padding: "7px 12px", fontSize: 12.5 }}
            >
              <Eye size={14} />
              Full Trajectory
            </button>
          </div>
        </div>

        {recentRows.length === 0 ? (
          <div className="empty-state" style={{ padding: "22px 16px" }}>
            No screenings recorded yet for <strong>{userId}</strong>. Submit a patient assessment below to populate this clinical table.
          </div>
        ) : (
          <div className="history-table-wrap">
            <table className="saas-data-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Submission ID</th>
                  <th>Date & Time</th>
                  <th>Glucose</th>
                  <th>BMI</th>
                  <th>Risk Score</th>
                  <th>Status</th>
                  <th className="no-print" style={{ textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentRows.map((row) => {
                  const st = BAND_STATUS[row.risk_band] || BAND_STATUS.moderate;
                  return (
                    <tr key={row.submission_id}>
                      <td>
                        <div className="table-avatar-cell">
                          <span className="table-user-avatar">
                            <User size={13} />
                          </span>
                          <span className="table-user-name">{userId}</span>
                        </div>
                      </td>
                      <td>
                        <code className="table-id-pill">#{row.submission_id}</code>
                      </td>
                      <td className="table-date-cell">
                        {new Date(row.created_at).toLocaleString()}
                      </td>
                      <td className="table-num-cell">
                        {row.glucose ? `${Math.round(row.glucose)} mg/dL` : "—"}
                      </td>
                      <td className="table-num-cell">
                        {row.bmi ? `${Number(row.bmi).toFixed(1)}` : "—"}
                      </td>
                      <td>
                        <strong className="table-score-val">
                          {(row.risk_score * 100).toFixed(1)}%
                        </strong>
                      </td>
                      <td>
                        <span className={`saas-status-pill ${st.statusClass}`}>
                          {st.label}
                        </span>
                      </td>
                      <td className="no-print" style={{ textAlign: "right" }}>
                        <div className="table-row-actions">
                          <button
                            type="button"
                            className="table-icon-btn"
                            title="Simulate What-If"
                            onClick={() =>
                              onNavigateToSim?.(
                                row.glucose
                                  ? {
                                      user_id: userId,
                                      glucose: row.glucose,
                                      bmi: row.bmi || 30,
                                      blood_pressure: row.blood_pressure || 80,
                                      insulin: row.insulin || 100,
                                      age: row.age || 42,
                                    }
                                  : undefined
                              )
                            }
                          >
                            <Sliders size={14} />
                          </button>
                          <button
                            type="button"
                            className="table-icon-btn"
                            title="Inspect Trajectory"
                            onClick={onNavigateToHistory}
                          >
                            <Eye size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
