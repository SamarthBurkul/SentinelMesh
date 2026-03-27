import { useEffect, useState } from "react";
import { AlertTriangle, Crosshair, Radar, ShieldCheck } from "lucide-react";

import HealingStatusFeed from "../components/red-team/HealingStatusFeed";
import RedTeamLaunchPanel from "../components/red-team/RedTeamLaunchPanel";
import SimulationProgressBar from "../components/red-team/SimulationProgressBar";
import WeaknessReport from "../components/red-team/WeaknessReport";
import { getRedTeamScenarios, runRedTeamSimulation } from "../utils/api";

const RESULT_META = {
  success: { label: "Attacker Advantage", color: "#ff5470" },
  partial_success: { label: "Contested Outcome", color: "#ff9f43" },
  blocked: { label: "Defender Advantage", color: "#36e7b6" },
};

const RISK_META = {
  critical: { label: "Critical Risk", color: "#ff5470", icon: AlertTriangle },
  high: { label: "High Risk", color: "#ff9f43", icon: Crosshair },
  medium: { label: "Moderate Risk", color: "#52c7ff", icon: ShieldCheck },
};

function ResultHero({ result }) {
  if (!result) {
    return null;
  }

  const outcomeMeta = RESULT_META[result.summary.overall_result] || RESULT_META.partial_success;
  const riskMeta = RISK_META[result.summary.risk_level] || RISK_META.medium;
  const RiskIcon = riskMeta.icon;

  return (
    <div className="red-team-hero-grid">
      <div className="glass-panel red-team-hero-card">
        <div style={{ display: "flex", justifyContent: "space-between", gap: 20, alignItems: "flex-start" }}>
          <div>
            <div className="red-team-eyebrow">Latest Run</div>
            <h2 className="red-team-panel-title" style={{ marginTop: 6, marginBottom: 8 }}>
              {result.scenario.name}
            </h2>
            <p className="red-team-muted" style={{ margin: 0 }}>
              Target: {result.scenario.target_asset} | Objective: {result.scenario.objective.replace(/_/g, " ")}
            </p>
          </div>
          <div
            className="red-team-badge-large"
            style={{ color: outcomeMeta.color, borderColor: `${outcomeMeta.color}66` }}
          >
            {outcomeMeta.label}
          </div>
        </div>

        <div className="red-team-outcome-strip">
          <div>
            <span>Simulation ID</span>
            <strong>{result.simulation_id}</strong>
          </div>
          <div>
            <span>Mode</span>
            <strong>{result.scenario.mode.replace(/_/g, " ")}</strong>
          </div>
          <div>
            <span>Difficulty</span>
            <strong>{result.scenario.difficulty}</strong>
          </div>
        </div>
      </div>

      <div className="glass-panel red-team-risk-card">
        <div className="red-team-eyebrow">Exposure Snapshot</div>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 10 }}>
          <div
            style={{
              width: 54,
              height: 54,
              borderRadius: 16,
              background: `${riskMeta.color}1c`,
              border: `1px solid ${riskMeta.color}55`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <RiskIcon color={riskMeta.color} />
          </div>
          <div>
            <div className="red-team-panel-title" style={{ margin: 0, fontSize: 22 }}>
              {riskMeta.label}
            </div>
            <p className="red-team-muted" style={{ margin: "4px 0 0" }}>
              The campaign exposed the most pressure around {result.scenario.target_asset}.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function Timeline({ timeline }) {
  if (!timeline?.length) {
    return null;
  }

  return (
    <div className="glass-panel">
      <div className="red-team-eyebrow">Attack Timeline</div>
      <h3 className="red-team-panel-title" style={{ marginTop: 6 }}>
        Stage-by-stage view of the simulated campaign
      </h3>

      <div className="red-team-timeline-list">
        {timeline.map((item) => (
          <div key={`${item.step}-${item.timestamp}`} className="red-team-timeline-row">
            <div className="red-team-timeline-time">{item.timestamp}</div>
            <div className="red-team-timeline-line">
              <div className={`red-team-timeline-node red-team-timeline-node--${item.status}`} />
            </div>
            <div className="red-team-timeline-content">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
                <strong>{item.label}</strong>
                <span className={`red-team-status-chip red-team-status-chip--${item.status}`}>
                  {item.status}
                </span>
              </div>
              <p className="red-team-muted" style={{ margin: "8px 0 0" }}>
                {item.details}
              </p>
              <div className="red-team-timeline-meta">
                <span>Module: {item.module ? item.module.replace(/_/g, " ") : "none"}</span>
                <span>Confidence: {item.confidence ? `${item.confidence}%` : "n/a"}</span>
                <span>Response: {item.response_delay_s ? `${item.response_delay_s}s` : "missed"}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="glass-panel red-team-empty-state">
      <Radar size={42} color="#52c7ff" />
      <h3 className="red-team-panel-title" style={{ marginBottom: 8 }}>
        No simulation has been launched yet
      </h3>
      <p className="red-team-muted" style={{ maxWidth: 620, textAlign: "center", margin: 0 }}>
        Pick a scenario above, set the target and difficulty, and we’ll generate a safe red-team
        campaign with detection coverage, weakness analysis, and remediation guidance.
      </p>
    </div>
  );
}

export default function RedTeamPage() {
  const [scenarios, setScenarios] = useState([]);
  const [selectedScenarioId, setSelectedScenarioId] = useState("");
  const [formState, setFormState] = useState({
    target_asset: "",
    difficulty: "medium",
    mode: "safe_demo",
    objective: "",
  });
  const [loading, setLoading] = useState(false);
  const [bootLoading, setBootLoading] = useState(true);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadScenarios() {
      setBootLoading(true);
      try {
        const response = await getRedTeamScenarios();
        if (cancelled) return;

        const loadedScenarios = response.scenarios || [];
        setScenarios(loadedScenarios);

        if (loadedScenarios.length > 0) {
          const first = loadedScenarios[0];
          setSelectedScenarioId(first.id);
          setFormState((current) => ({
            ...current,
            target_asset: first.recommended_target,
            objective: first.objective_options[0],
          }));
        }
      } catch (err) {
        if (!cancelled) {
          setError("Unable to load red-team scenarios right now.");
        }
      } finally {
        if (!cancelled) {
          setBootLoading(false);
        }
      }
    }

    loadScenarios();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleScenarioChange = (scenarioId) => {
    const scenario = scenarios.find((item) => item.id === scenarioId);
    setSelectedScenarioId(scenarioId);
    if (!scenario) return;

    setFormState((current) => ({
      ...current,
      target_asset: scenario.recommended_target,
      objective: scenario.objective_options[0],
    }));
  };

  const handleFieldChange = (field, value) => {
    setFormState((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleLaunch = async () => {
    if (!selectedScenarioId) return;

    setLoading(true);
    setError("");

    try {
      const response = await runRedTeamSimulation({
        scenario_id: selectedScenarioId,
        target_asset: formState.target_asset,
        difficulty: formState.difficulty,
        mode: formState.mode,
        objective: formState.objective,
      });
      setResult(response);
    } catch (err) {
      setError(err.response?.data?.detail || "Red-team simulation failed to run.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="red-team-page">
      <style>{`
        .red-team-page { display: flex; flex-direction: column; gap: 20px; color: #fff; font-family: 'Inter', 'Segoe UI', sans-serif; }
        .glass-panel { /* Style inherited from styles.css */ }
        .red-team-panel-title { margin: 0; font-family: 'Manrope', 'Segoe UI', sans-serif; font-weight: 700; letter-spacing: 0.01em; }
        .red-team-eyebrow, .red-team-field-label { font-size: 11px; color: rgba(255,255,255,0.48); text-transform: uppercase; letter-spacing: 0.14em; }
        .red-team-muted { color: rgba(255,255,255,0.6); font-size: 12px; line-height: 1.6; }
        .red-team-primary-btn { border: 1px solid rgba(82, 199, 255, 0.48); background: linear-gradient(135deg, #52c7ff, #836fff); color: #04111f; padding: 12px 18px; border-radius: 14px; cursor: pointer; font-family: 'Manrope', 'Segoe UI', sans-serif; font-weight: 700; box-shadow: 0 18px 40px rgba(82, 199, 255, 0.24); }
        .red-team-primary-btn:disabled { cursor: not-allowed; opacity: 0.6; box-shadow: none; }
        .red-team-input { background: rgba(255,255,255,0.05); border: 1px solid rgba(255,255,255,0.12); border-radius: 12px; padding: 12px 14px; color: #fff; font-family: 'Inter', 'Segoe UI', sans-serif; outline: none; }
        .red-team-input:focus, .red-team-launch-panel select:focus { border-color: rgba(82, 199, 255, 0.5); box-shadow: 0 0 0 4px rgba(82, 199, 255, 0.08); }
        .red-team-launch-panel select { background-color: #1a2032; color: #f5f7fb; }
        .red-team-launch-panel option { background: #141a2b; color: #f5f7fb; }
        .red-team-launch-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 24px; }
        .red-team-scenario-card, .red-team-scenario-hero, .red-team-metric-card, .red-team-stage-panel, .red-team-weakness-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 18px; }
        .red-team-scenario-hero { margin-top: 20px; display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: center; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); padding: 24px; border-radius: 18px; }
        .red-team-module-list { display: flex; flex-wrap: wrap; gap: 8px; }
        .red-team-module-chip, .red-team-status-chip, .red-team-badge-large { display: inline-flex; align-items: center; justify-content: center; border-radius: 999px; padding: 6px 12px; font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; border: 1px solid rgba(255,255,255,0.12); }
        .red-team-module-chip { color: #9de9ff; background: rgba(82, 199, 255, 0.12); border-color: rgba(82, 199, 255, 0.25); }
        .red-team-scenario-meta { min-width: 220px; display: grid; gap: 8px; color: rgba(255,255,255,0.52); font-size: 11px; text-transform: uppercase; }
        .red-team-scenario-meta strong { color: #fff; font-size: 13px; }
        .red-team-hero-grid { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(320px, 0.8fr); gap: 16px; }
        .red-team-outcome-strip, .red-team-risk-delta, .red-team-timeline-meta { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
        .red-team-outcome-strip { margin-top: 18px; }
        .red-team-outcome-strip span, .red-team-risk-delta span, .red-team-timeline-meta span, .red-team-detection-row span, .red-team-report-detail span { font-size: 11px; color: rgba(255,255,255,0.44); text-transform: uppercase; letter-spacing: 0.08em; }
        .red-team-outcome-strip strong, .red-team-risk-delta strong, .red-team-report-detail strong, .red-team-detection-row strong { display: block; margin-top: 6px; color: #fff; font-size: 13px; }
        .red-team-summary-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; }
        .red-team-stage-panel { grid-column: 1 / -1; }
        .red-team-stage-list, .red-team-healing-list, .red-team-detection-list, .red-team-recommendation-list, .red-team-weakness-list, .red-team-timeline-list { display: flex; flex-direction: column; gap: 12px; margin-top: 18px; }
        .red-team-stage-row, .red-team-healing-row, .red-team-detection-row { display: grid; grid-template-columns: minmax(0, 1fr) minmax(120px, 1.2fr) auto; gap: 14px; align-items: center; }
        .red-team-stage-meta { display: flex; flex-direction: column; gap: 4px; }
        .red-team-stage-meta span, .red-team-healing-row strong, .red-team-detection-row strong { color: #fff; font-size: 13px; }
        .red-team-stage-meta small { color: rgba(255,255,255,0.45); }
        .red-team-stage-bar-shell { width: 100%; height: 10px; border-radius: 999px; overflow: hidden; background: rgba(255,255,255,0.08); }
        .red-team-stage-bar-fill { height: 100%; border-radius: inherit; box-shadow: 0 0 18px currentColor; }
        .red-team-report-grid { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(320px, 0.9fr); gap: 16px; }
        .red-team-right-rail { display: flex; flex-direction: column; gap: 16px; }
        .red-team-report-detail { display: flex; justify-content: space-between; gap: 16px; padding-top: 12px; border-top: 1px solid rgba(255,255,255,0.06); }
        .red-team-recommendation-item { padding: 12px 14px; border-radius: 14px; background: rgba(82, 199, 255, 0.08); border: 1px solid rgba(82, 199, 255, 0.14); color: rgba(255,255,255,0.78); font-size: 12px; line-height: 1.5; }
        .red-team-risk-delta { align-items: center; margin-top: 16px; }
        .red-team-risk-arrow { display: flex; align-items: center; justify-content: center; font-size: 28px; color: #52c7ff; }
        .red-team-healing-row { grid-template-columns: auto minmax(0, 1fr) auto; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.06); }
        .red-team-healing-row:last-child { border-bottom: none; padding-bottom: 0; }
        .red-team-healing-dot { width: 12px; height: 12px; border-radius: 50%; margin-top: 4px; box-shadow: 0 0 14px currentColor; }
        .red-team-timeline-row { display: grid; grid-template-columns: 70px 24px minmax(0, 1fr); gap: 16px; align-items: start; }
        .red-team-timeline-time { color: #9de9ff; font-size: 12px; padding-top: 3px; }
        .red-team-timeline-line { position: relative; min-height: 100%; display: flex; justify-content: center; }
        .red-team-timeline-line::before { content: ""; position: absolute; top: 16px; bottom: -16px; width: 2px; background: rgba(255,255,255,0.1); }
        .red-team-timeline-row:last-child .red-team-timeline-line::before { display: none; }
        .red-team-timeline-node { width: 14px; height: 14px; border-radius: 50%; border: 2px solid transparent; position: relative; z-index: 1; margin-top: 2px; }
        .red-team-timeline-node--completed { background: #ff7a18; box-shadow: 0 0 18px rgba(255,122,24,0.5); }
        .red-team-timeline-node--partial { background: #ffb347; box-shadow: 0 0 18px rgba(255,179,71,0.5); }
        .red-team-timeline-node--detected { background: #36e7b6; box-shadow: 0 0 18px rgba(54,231,182,0.5); }
        .red-team-timeline-node--blocked { background: #52c7ff; box-shadow: 0 0 18px rgba(82,199,255,0.5); }
        .red-team-timeline-content { padding-bottom: 18px; }
        .red-team-status-chip--completed { color: #ff7a18; border-color: rgba(255,122,24,0.4); background: rgba(255,122,24,0.12); }
        .red-team-status-chip--partial { color: #ffb347; border-color: rgba(255,179,71,0.4); background: rgba(255,179,71,0.12); }
        .red-team-status-chip--detected { color: #36e7b6; border-color: rgba(54,231,182,0.4); background: rgba(54,231,182,0.12); }
        .red-team-status-chip--blocked { color: #52c7ff; border-color: rgba(82,199,255,0.4); background: rgba(82,199,255,0.12); }
        .red-team-empty-state { min-height: 220px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; text-align: center; }
        .red-team-banner { display: flex; justify-content: space-between; gap: 16px; align-items: center; padding: 18px 20px; border-radius: 18px; border: 1px solid rgba(255, 159, 67, 0.24); background: linear-gradient(135deg, rgba(255,159,67,0.12), rgba(255,84,112,0.08)); }
        @media (max-width: 1100px) { .red-team-launch-grid, .red-team-summary-grid, .red-team-report-grid, .red-team-hero-grid { grid-template-columns: 1fr; } .red-team-scenario-hero, .red-team-outcome-strip, .red-team-risk-delta { grid-template-columns: 1fr; display: grid; } }
        @media (max-width: 760px) { .red-team-stage-row, .red-team-detection-row, .red-team-timeline-row { grid-template-columns: 1fr; } .red-team-healing-row { grid-template-columns: auto 1fr; } .red-team-banner { flex-direction: column; align-items: flex-start; } }
      `}</style>

      <div>
        <div className="red-team-eyebrow">Red Team Operations</div>
        <h1 className="red-team-panel-title" style={{ fontSize: 30, marginTop: 8, marginBottom: 8 }}>
          Safe attack simulation and defense readiness scoring
        </h1>
        <p className="red-team-muted" style={{ margin: 0, maxWidth: 820 }}>
          This workspace turns SentinelMesh into a controlled adversary emulator so we can test
          phishing, malware, vulnerability, alerting, and response posture in one narrative flow.
        </p>
      </div>

      {error && (
        <div className="red-team-banner">
          <div>
            <div className="red-team-eyebrow">Simulation Notice</div>
            <strong style={{ display: "block", marginTop: 6 }}>{error}</strong>
          </div>
        </div>
      )}

      <RedTeamLaunchPanel
        scenarios={scenarios}
        selectedScenarioId={selectedScenarioId}
        formState={formState}
        onScenarioChange={handleScenarioChange}
        onFieldChange={handleFieldChange}
        onLaunch={handleLaunch}
        loading={loading || bootLoading}
      />

      {bootLoading ? (
        <div className="glass-panel red-team-empty-state">
          <Radar size={42} color="#52c7ff" />
          <h3 className="red-team-panel-title">Loading scenario catalog...</h3>
        </div>
      ) : result ? (
        <>
          <ResultHero result={result} />
          <SimulationProgressBar summary={result.summary} timeline={result.timeline} />
          <Timeline timeline={result.timeline} />
          <WeaknessReport
            weaknesses={result.weaknesses}
            recommendations={result.recommendations}
            riskDelta={result.risk_delta}
            detections={result.detections}
          />
          <HealingStatusFeed healingFeed={result.healing_feed} />
        </>
      ) : (
        <EmptyState />
      )}
    </div>
  );
}
