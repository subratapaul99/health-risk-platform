import { useState } from "react";
import {
  ClipboardList,
  Gauge,
  Sparkles,
  Printer,
  Sliders,
  ShieldCheck,
  FileText,
  FileCheck2,
  HeartPulse,
  CalendarDays,
  ChevronDown,
  Download,
} from "lucide-react";
import AnalyticsOverview from "./AnalyticsOverview.jsx";
import RiskForm from "./RiskForm.jsx";
import RiskScoreCard from "./RiskScoreCard.jsx";
import ShapExplanation from "./ShapExplanation.jsx";
import RecommendationCard from "./RecommendationCard.jsx";
import MetabolicSyndromeCard from "./MetabolicSyndromeCard.jsx";
import LifestyleGoalPlanner from "./LifestyleGoalPlanner.jsx";
import ClinicalSoapNoteModal from "./ClinicalSoapNoteModal.jsx";
import BiomarkerRadarChart from "./BiomarkerRadarChart.jsx";
import ClinicalLabRequisitionModal from "./ClinicalLabRequisitionModal.jsx";
import { getHistoryExportCsvUrl } from "../api.js";

export default function DashboardView({
  result,
  history,
  systemStats,
  loading,
  onSubmit,
  onError,
  userId,
  onNavigateToSim,
  onNavigateToHistory,
  latestPayload,
  searchQuery = "",
}) {
  const [isSoapModalOpen, setIsSoapModalOpen] = useState(false);
  const [isLabModalOpen, setIsLabModalOpen] = useState(false);
  const [timeframe, setTimeframe] = useState("all");
  const [activeTab, setActiveTab] = useState("assessment");

  return (
    <div className="view-page saas-dashboard-page">
      {/* SaaS Top Subheader matching reference layout */}
      <div className="saas-page-header">
        <div>
          <div className="breadcrumb-kicker">
            Clinical Intelligence · Active Patient: <strong>{userId}</strong>
          </div>
          <h1 className="saas-page-title">Analytics</h1>
        </div>

        <div className="saas-page-actions no-print">
          <div className="timeframe-select-wrap">
            <CalendarDays size={14} />
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              aria-label="Timeframe filter"
            >
              <option value="all">All Visits</option>
              <option value="last10">Last 10</option>
              <option value="last5">Last 5</option>
            </select>
            <ChevronDown size={13} />
          </div>

          {result && (
            <>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setIsSoapModalOpen(true)}
              >
                <FileText size={14} />
                SOAP Note
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => setIsLabModalOpen(true)}
              >
                <FileCheck2 size={14} />
                Order Labs
              </button>
              <button
                type="button"
                className="ghost-btn"
                onClick={() => onNavigateToSim?.(latestPayload)}
              >
                <Sliders size={14} />
                What-If
              </button>
            </>
          )}

          {history.length > 0 ? (
            <a
              href={getHistoryExportCsvUrl(userId)}
              download
              target="_blank"
              rel="noreferrer"
              className="primary-cta-btn"
            >
              <Download size={14} />
              Export
            </a>
          ) : (
            <button
              type="button"
              className="primary-cta-btn"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              Export
            </button>
          )}
        </div>
      </div>

      {/* Reference-Matched Executive KPI Strip, Highlight Charts, Donut & Screenings Table */}
      <AnalyticsOverview
        result={result}
        history={history}
        systemStats={systemStats}
        latestPayload={latestPayload}
        userId={userId}
        timeframe={timeframe}
        searchQuery={searchQuery}
        onNavigateToSim={onNavigateToSim}
        onNavigateToHistory={onNavigateToHistory}
      />

      {/* Interactive Clinical Workspace Section */}
      <div className="workspace-section-header no-print">
        <div>
          <h2>Clinical Assessment & Explainability Workbench</h2>
          <p>
            Submit patient vitals or load a clinical case to compute calibrated diabetes probability,
            Shapley feature drivers, and ADA-aligned care guidance.
          </p>
        </div>

        <div className="workbench-tabs">
          <button
            type="button"
            className={`workbench-tab-btn ${activeTab === "assessment" ? "active" : ""}`}
            onClick={() => setActiveTab("assessment")}
          >
            <ClipboardList size={14} />
            Intake & SHAP
          </button>
          <button
            type="button"
            className={`workbench-tab-btn ${activeTab === "metabolic" ? "active" : ""}`}
            onClick={() => setActiveTab("metabolic")}
          >
            <HeartPulse size={14} />
            Metabolic & Radar
          </button>
          <button
            type="button"
            className={`workbench-tab-btn ${activeTab === "careplan" ? "active" : ""}`}
            onClick={() => setActiveTab("careplan")}
          >
            <ShieldCheck size={14} />
            90-Day Care Plan
          </button>
        </div>
      </div>

      {activeTab === "assessment" && (
        <>
          <div className="grid two-col">
            <div className="panel">
              <h2>
                <ClipboardList size={17} />
                Patient Assessment Intake
              </h2>
              <RiskForm
                userId={userId}
                onResult={onSubmit}
                onError={onError}
                initialValues={latestPayload}
              />
            </div>

            <div className="panel">
              <h2>
                <Gauge size={17} />
                Calibrated Risk Probability
              </h2>
              <RiskScoreCard result={result} loading={loading} />
            </div>
          </div>

          <div className="grid two-col" style={{ marginTop: 22 }}>
            <div className="panel">
              <h2>
                <Sparkles size={17} />
                Biomarker Attributions (SHAP Game Theory)
              </h2>
              <ShapExplanation result={result} loading={loading} />
            </div>

            <div className="panel">
              <h2>
                <ShieldCheck size={17} />
                Personalized Clinical Action Plan (ADA Guidelines)
              </h2>
              <RecommendationCard
                recommendations={result?.recommendations}
                riskBand={result?.risk_band}
              />
            </div>
          </div>
        </>
      )}

      {activeTab === "metabolic" && (
        <div className="metabolic-tab-stack">
          {latestPayload ? (
            <>
              <MetabolicSyndromeCard payload={latestPayload} />
              <div className="grid two-col" style={{ marginTop: 22 }}>
                <BiomarkerRadarChart payload={latestPayload} riskBand={result?.risk_band} />

                <div className="panel">
                  <h2>
                    <HeartPulse size={17} />
                    Endocrine & Cardiovascular Telemetry
                  </h2>
                  <p style={{ margin: "4px 0 16px", fontSize: 13, color: "var(--ink-muted)" }}>
                    Estimated co-occurring metabolic indices derived from physiological vitals.
                  </p>

                  <div className="cardio-metabolic-tiles">
                    <div className="bio-metric-tile">
                      <span className="bio-metric-label">HOMA-IR (Insulin Resistance)</span>
                      <span className="bio-metric-val">
                        {result?.homa_ir !== null && result?.homa_ir !== undefined
                          ? result.homa_ir
                          : "—"}
                      </span>
                      <span
                        className={`bio-metric-badge ${
                          !result?.homa_ir || result.homa_ir < 1.9
                            ? "badge-optimal"
                            : result.homa_ir <= 2.9
                            ? "badge-warning"
                            : "badge-danger"
                        }`}
                      >
                        {result?.homa_ir_status || "Optimal (< 1.9)"}
                      </span>
                    </div>

                    <div className="bio-metric-tile">
                      <span className="bio-metric-label">10-Yr ASCVD Cardiovascular</span>
                      <span className="bio-metric-val">
                        {result?.ascvd_10yr_risk !== null && result?.ascvd_10yr_risk !== undefined
                          ? `${(result.ascvd_10yr_risk * 100).toFixed(1)}%`
                          : "—"}
                      </span>
                      <span
                        className={`bio-metric-badge ${
                          !result?.ascvd_10yr_risk || result.ascvd_10yr_risk < 0.05
                            ? "badge-optimal"
                            : result.ascvd_10yr_risk < 0.2
                            ? "badge-warning"
                            : "badge-danger"
                        }`}
                      >
                        {result?.ascvd_band || "Low Risk (<5%)"}
                      </span>
                    </div>

                    <div className="bio-metric-tile">
                      <span className="bio-metric-label">Mean Arterial Pressure (MAP)</span>
                      <span className="bio-metric-val">
                        {result?.map_pressure ? `${result.map_pressure} mmHg` : "—"}
                      </span>
                      <span className="bio-metric-badge badge-optimal">
                        Norm: 70 - 100 mmHg
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="panel">
              <div className="empty-state">
                Run a patient assessment in the <strong>Intake & SHAP</strong> tab (or pick a Clinical Persona) to view ATP III Metabolic Syndrome scoring and the Biomarker Radar footprint.
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "careplan" && (
        <div className="careplan-tab-stack">
          <LifestyleGoalPlanner
            baselineResult={result}
            patientVitals={latestPayload}
            userId={userId}
            onLaunchSimulatorWithGoals={(vals) => onNavigateToSim?.(vals || latestPayload)}
          />
        </div>
      )}

      {/* SOAP Clinical Note Modal */}
      <ClinicalSoapNoteModal
        isOpen={isSoapModalOpen}
        onClose={() => setIsSoapModalOpen(false)}
        result={result}
        payload={latestPayload}
        userId={userId}
      />

      {/* Clinical Lab Requisition Modal */}
      <ClinicalLabRequisitionModal
        isOpen={isLabModalOpen}
        onClose={() => setIsLabModalOpen(false)}
        result={result}
        payload={latestPayload}
        userId={userId}
      />
    </div>
  );
}
