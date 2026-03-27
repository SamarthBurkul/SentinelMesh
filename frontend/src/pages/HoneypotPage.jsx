import { useEffect, useState } from "react";

import AttackerSessionLog from "../components/honeypot/AttackerSessionLog";
import DeceptionRuleEditor from "../components/honeypot/DeceptionRuleEditor";
import HoneypotStatusGrid from "../components/honeypot/HoneypotStatusGrid";
import {
  getHoneypotDecoys,
  getHoneypotOverview,
  getHoneypotProfiles,
  getHoneypotRules,
  getHoneypotSessions,
  simulateHoneypotInteraction,
} from "../utils/api";

function StatCard({ label, value, helper }) {
  return (
    <div className="honeypot-stat-card">
      <div className="honeypot-eyebrow">{label}</div>
      <strong>{value}</strong>
      <span>{helper}</span>
    </div>
  );
}

export default function HoneypotPage() {
  const [overview, setOverview] = useState(null);
  const [decoys, setDecoys] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [rules, setRules] = useState([]);
  const [simulation, setSimulation] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      try {
        const [overviewRes, decoysRes, sessionsRes, profilesRes, rulesRes] = await Promise.all([
          getHoneypotOverview(),
          getHoneypotDecoys(),
          getHoneypotSessions(),
          getHoneypotProfiles(),
          getHoneypotRules(),
        ]);
        if (cancelled) return;
        setOverview(overviewRes);
        setDecoys(decoysRes.decoys || []);
        setSessions(sessionsRes.sessions || []);
        setProfiles(profilesRes.profiles || []);
        setRules(rulesRes.rules || []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const runSimulation = async () => {
    const response = await simulateHoneypotInteraction();
    setSimulation(response);
    setSessions((current) => [response.session, ...current]);
    setProfiles((current) => [response.profile, ...current.filter((item) => item.id !== response.profile.id)]);
  };

  return (
    <div className="honeypot-page">
      <style>{`
        .honeypot-page { color: #fff; display: flex; flex-direction: column; gap: 18px; font-family: 'Inter', 'Segoe UI', sans-serif; }
        .honeypot-title { margin: 0; font-family: 'Manrope', 'Segoe UI', sans-serif; }
        .honeypot-eyebrow { font-size: 11px; color: rgba(255,255,255,0.5); letter-spacing: 0.14em; text-transform: uppercase; }
        .honeypot-copy { color: rgba(255,255,255,0.66); line-height: 1.6; font-size: 13px; }
        .honeypot-panel { background: rgba(9,13,24,0.74); border: 1px solid rgba(255,255,255,0.08); border-radius: 22px; padding: 20px; backdrop-filter: blur(16px); }
        .honeypot-header { display: flex; justify-content: space-between; gap: 16px; align-items: flex-start; }
        .honeypot-primary-btn { padding: 12px 18px; border-radius: 14px; border: 1px solid rgba(82,199,255,0.28); background: linear-gradient(135deg, #52c7ff, #836fff); color: #06111f; font-family: 'Manrope', 'Segoe UI', sans-serif; font-weight: 700; cursor: pointer; }
        .honeypot-stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
        .honeypot-stat-card, .honeypot-decoy-card, .honeypot-rule-card, .honeypot-session-card, .honeypot-profile-card, .honeypot-sim-card { 
          /* Inherited from styles.css .glass-panel/.glow-panel */
          background: var(--panel, rgba(15, 23, 42, 0.65));
          border: 1px solid var(--panel-border, rgba(255, 255, 255, 0.05));
          border-radius: 20px;
          padding: 20px;
          backdrop-filter: blur(20px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }
        .honeypot-stat-card strong { font-size: 34px; font-family: 'Manrope', 'Segoe UI', sans-serif; display: block; margin-top: 8px; }
        .honeypot-stat-card span { color: rgba(255,255,255,0.54); font-size: 12px; }
        .honeypot-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 14px; }
        .honeypot-card-title { margin: 6px 0 0; font-family: 'Manrope', 'Segoe UI', sans-serif; font-size: 18px; }
        .honeypot-chip { display: inline-flex; align-items: center; justify-content: center; padding: 6px 10px; border-radius: 999px; font-size: 11px; text-transform: uppercase; border: 1px solid rgba(255,255,255,0.12); }
        .honeypot-chip--active, .honeypot-chip--enabled, .honeypot-chip--medium { color: #36e7b6; background: rgba(54,231,182,0.14); border-color: rgba(54,231,182,0.28); }
        .honeypot-chip--adaptive, .honeypot-chip--high { color: #ff9f43; background: rgba(255,159,67,0.14); border-color: rgba(255,159,67,0.28); }
        .honeypot-chip--critical { color: #ff5470; background: rgba(255,84,112,0.14); border-color: rgba(255,84,112,0.28); }
        .honeypot-detail-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 14px; }
        .honeypot-detail-list span { font-size: 11px; color: rgba(255,255,255,0.44); text-transform: uppercase; }
        .honeypot-detail-list strong { display: block; margin-top: 6px; }
        .honeypot-layout { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(340px, 0.9fr); gap: 16px; }
        .honeypot-stack { display: flex; flex-direction: column; gap: 16px; }
        .honeypot-rule-list, .honeypot-session-list, .honeypot-profile-list { display: flex; flex-direction: column; gap: 12px; margin-top: 14px; }
        .honeypot-rule-block { margin-top: 12px; }
        .honeypot-rule-block span { display: block; font-size: 11px; color: rgba(255,255,255,0.44); text-transform: uppercase; margin-bottom: 6px; }
        .honeypot-command-list { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
        .honeypot-command-chip { padding: 6px 10px; border-radius: 999px; background: rgba(82,199,255,0.08); border: 1px solid rgba(82,199,255,0.18); color: #dceeff; font-size: 11px; }
        .honeypot-profile-card strong { display: block; margin-top: 6px; }
        .honeypot-sim-card { border-color: rgba(82,199,255,0.22); background: linear-gradient(135deg, rgba(82,199,255,0.10), rgba(131,111,255,0.10)); }
        .honeypot-loading { min-height: 240px; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.55); }
        @media (max-width: 1100px) { .honeypot-stat-grid, .honeypot-layout, .honeypot-grid { grid-template-columns: 1fr; } }
        @media (max-width: 760px) { .honeypot-header { flex-direction: column; } }
      `}</style>

      <div className="honeypot-header">
        <div>
          <div className="honeypot-eyebrow">Honeypot Lab</div>
          <h1 className="honeypot-title" style={{ fontSize: 30, marginTop: 8, marginBottom: 8 }}>
            Deception assets, session observation, and attacker profiling
          </h1>
          <p className="honeypot-copy" style={{ margin: 0, maxWidth: 860 }}>
            This workspace turns decoy assets into high-signal detection points and shows how attackers
            behave when they touch deceptive infrastructure.
          </p>
        </div>
        <button className="honeypot-primary-btn" type="button" onClick={runSimulation}>
          Simulate Interaction
        </button>
      </div>

      {simulation && (
        <div className="honeypot-sim-card">
          <div className="honeypot-eyebrow">Latest Trigger</div>
          <strong style={{ display: "block", marginTop: 8, fontSize: 18 }}>{simulation.alert_message}</strong>
          <p className="honeypot-copy" style={{ marginTop: 8 }}>
            {simulation.profile.label} observed from {simulation.session.source_ip} against {simulation.decoy.name}.
          </p>
        </div>
      )}

      {loading ? (
        <div className="honeypot-panel honeypot-loading">Loading deception workspace...</div>
      ) : (
        <>
          <div className="honeypot-stat-grid">
            <StatCard label="Active Decoys" value={overview?.active_decoys ?? "--"} helper="Safe deceptive assets online" />
            <StatCard label="Sessions Today" value={overview?.sessions_today ?? "--"} helper="Observed attacker interactions" />
            <StatCard label="Triggered Traps" value={overview?.triggered_traps ?? "--"} helper="Total decoy touch events" />
            <StatCard label="High-Risk" value={overview?.high_risk_interactions ?? "--"} helper="Critical and high-signal sessions" />
          </div>

          <div className="honeypot-panel">
            <div className="honeypot-eyebrow">Decoy Assets</div>
            <HoneypotStatusGrid decoys={decoys} />
          </div>

          <div className="honeypot-layout">
            <div className="honeypot-stack">
              <AttackerSessionLog sessions={sessions} />
              <DeceptionRuleEditor rules={rules} />
            </div>

            <div className="honeypot-stack">
              <div className="honeypot-panel">
                <div className="honeypot-eyebrow">Attacker Profiles</div>
                <div className="honeypot-profile-list">
                  {profiles.map((profile) => (
                    <div key={profile.id} className="honeypot-profile-card">
                      <div className="honeypot-eyebrow">{profile.source_ip}</div>
                      <strong>{profile.label}</strong>
                      <p className="honeypot-copy" style={{ marginTop: 8 }}>{profile.behavior}</p>
                      <div className="honeypot-detail-list" style={{ marginTop: 12 }}>
                        <div><span>Confidence</span><strong>{profile.confidence}%</strong></div>
                        <div><span>Risk</span><strong>{profile.risk_summary}</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
