import { useEffect, useMemo, useState } from "react";

import AlertDetailDrawer from "../components/alerts/AlertDetailDrawer";
import AlertNotificationBell from "../components/alerts/AlertNotificationBell";
import AlertSeverityBadge from "../components/alerts/AlertSeverityBadge";
import { getAlerts, getAlertIncidents, getAlertSummary } from "../utils/api";

function StatCard({ label, value, helper }) {
  return (
    <div className="alerts-stat-card">
      <div className="alerts-eyebrow">{label}</div>
      <strong>{value}</strong>
      <span>{helper}</span>
    </div>
  );
}

function AlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [summary, setSummary] = useState(null);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    severity: "all",
    status: "all",
    source: "all",
    query: "",
  });

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);
      try {
        const [alertsRes, summaryRes, incidentsRes] = await Promise.all([
          getAlerts(),
          getAlertSummary(),
          getAlertIncidents(),
        ]);

        if (cancelled) return;
        setAlerts(alertsRes.alerts || []);
        setSummary(summaryRes);
        setIncidents(incidentsRes.incidents || []);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const filteredAlerts = useMemo(() => {
    return alerts.filter((alert) => {
      const matchesSeverity = filters.severity === "all" || alert.severity === filters.severity;
      const matchesStatus = filters.status === "all" || alert.status === filters.status;
      const matchesSource = filters.source === "all" || alert.source_module === filters.source;
      const query = filters.query.trim().toLowerCase();
      const matchesQuery =
        !query ||
        alert.title.toLowerCase().includes(query) ||
        alert.asset.toLowerCase().includes(query) ||
        alert.id.toLowerCase().includes(query);
      return matchesSeverity && matchesStatus && matchesSource && matchesQuery;
    });
  }, [alerts, filters]);

  const openCount = alerts.filter((alert) => alert.status === "open").length;

  const updateStatus = (alertId, status) => {
    setAlerts((current) =>
      current.map((alert) => (alert.id === alertId ? { ...alert, status } : alert))
    );
    setSelectedAlert((current) => (current && current.id === alertId ? { ...current, status } : current));
  };

  return (
    <div className="alerts-page">
      <style>{`
        .alerts-page { color: #fff; display: flex; flex-direction: column; gap: 18px; font-family: 'Inter', 'Segoe UI', sans-serif; }
        .alerts-title { margin: 0; font-family: 'Manrope', 'Segoe UI', sans-serif; }
        .alerts-eyebrow, .alerts-muted-label { font-size: 11px; color: rgba(255,255,255,0.5); letter-spacing: 0.14em; text-transform: uppercase; }
        .alerts-copy { color: rgba(255,255,255,0.66); line-height: 1.6; font-size: 13px; }
        .alerts-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
        .alerts-top-right { display: flex; align-items: center; gap: 14px; }
        .alerts-bell-shell { position: relative; width: 56px; height: 56px; border-radius: 18px; display: flex; align-items: center; justify-content: center; background: rgba(82,199,255,0.12); border: 1px solid rgba(82,199,255,0.24); color: #9de9ff; }
        .alerts-bell-dot { position: absolute; top: 10px; right: 11px; width: 8px; height: 8px; border-radius: 50%; background: #ff5470; box-shadow: 0 0 12px rgba(255,84,112,0.8); }
        .alerts-bell-count { position: absolute; bottom: 8px; right: 10px; font-size: 11px; color: #fff; }
        .alerts-grid { display: grid; grid-template-columns: minmax(0, 1.5fr) minmax(320px, 0.9fr); gap: 16px; }
        .alerts-panel { /* Inherited from styles.css */ }
        .alerts-stat-grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px; }
        .alerts-stat-card { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 18px; display: flex; flex-direction: column; gap: 8px; }
        .alerts-stat-card strong { font-size: 34px; color: #fff; font-family: 'Manrope', 'Segoe UI', sans-serif; }
        .alerts-stat-card span { color: rgba(255,255,255,0.54); font-size: 12px; }
        .alerts-filters { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 12px; margin-top: 18px; }
        .alerts-input, .alerts-select { width: 100%; padding: 12px 14px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12); background: #1a2032; color: #f5f7fb; font-family: 'Inter', 'Segoe UI', sans-serif; outline: none; }
        .alerts-select option { background: #141a2b; color: #f5f7fb; }
        .alerts-list { display: flex; flex-direction: column; gap: 12px; margin-top: 20px; }
        .alerts-row { background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); border-radius: 18px; padding: 16px; display: grid; grid-template-columns: minmax(0, 1.2fr) auto auto; gap: 14px; align-items: center; cursor: pointer; }
        .alerts-row:hover { border-color: rgba(82,199,255,0.24); transform: translateY(-1px); }
        .alerts-row-meta { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
        .alerts-chip { display: inline-flex; align-items: center; justify-content: center; padding: 6px 10px; border-radius: 999px; background: rgba(82,199,255,0.12); border: 1px solid rgba(82,199,255,0.22); color: #9de9ff; font-size: 11px; text-transform: uppercase; }
        .alerts-side-stack { display: flex; flex-direction: column; gap: 16px; }
        .alerts-incident-list { display: flex; flex-direction: column; gap: 12px; margin-top: 14px; }
        .alerts-incident-card { padding: 14px; border-radius: 16px; background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.06); }
        .alerts-incident-card strong { display: block; margin-top: 4px; margin-bottom: 8px; }
        .alerts-detail-block { margin-top: 22px; }
        .alerts-indicator-list { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
        .alerts-indicator-chip { padding: 6px 10px; border-radius: 999px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1); color: #dce4f4; font-size: 12px; }
        .alerts-action-btn { padding: 10px 12px; border-radius: 12px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.05); color: #fff; cursor: pointer; font-family: 'Inter', 'Segoe UI', sans-serif; }
        .alerts-drawer-backdrop { position: fixed; inset: 0; background: rgba(4,7,15,0.72); backdrop-filter: blur(8px); display: flex; justify-content: flex-end; z-index: 1100; }
        .alerts-drawer { width: min(520px, 100vw); height: 100vh; overflow-y: auto; background: #0d1220; border-left: 1px solid rgba(255,255,255,0.08); padding: 22px; }
        .alerts-drawer-actions { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 24px; }
        .alerts-loading { min-height: 240px; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,0.55); }
        @media (max-width: 1100px) { .alerts-grid, .alerts-stat-grid, .alerts-filters { grid-template-columns: 1fr; } }
        @media (max-width: 760px) { .alerts-header, .alerts-top-right, .alerts-row { grid-template-columns: 1fr; display: grid; } }
      `}</style>

      <div className="alerts-header">
        <div>
          <div className="alerts-eyebrow">Alert Center</div>
          <h1 className="alerts-title" style={{ marginTop: 8, fontSize: 30 }}>
            Unified triage and incident workflow
          </h1>
          <p className="alerts-copy" style={{ maxWidth: 860, marginBottom: 0 }}>
            Pull phishing, malware, vulnerability, honeypot, risk, and red-team signals into one
            operational queue so analysts can prioritize, correlate, and act.
          </p>
        </div>
        <div className="alerts-top-right">
          <AlertNotificationBell count={openCount} />
          <div className="alerts-panel" style={{ padding: 14 }}>
            <div className="alerts-eyebrow">Queue Health</div>
            <strong style={{ display: "block", fontSize: 22, marginTop: 6 }}>{openCount} open</strong>
          </div>
        </div>
      </div>

      <div className="alerts-stat-grid">
        <StatCard label="Open Alerts" value={summary?.open_alerts ?? "--"} helper="Needs analyst attention" />
        <StatCard label="Critical Alerts" value={summary?.critical_alerts ?? "--"} helper="Highest urgency items" />
        <StatCard label="Incidents Today" value={summary?.incidents_today ?? "--"} helper="Grouped correlated threads" />
        <StatCard label="Mean Response" value={summary?.mean_response_minutes ?? "--"} helper="Minutes to analyst action" />
      </div>

      <div className="alerts-grid">
        <div className="alerts-panel">
          <div className="alerts-eyebrow">Live Feed</div>
          <div className="alerts-filters">
            <input
              className="alerts-input"
              placeholder="Search by ID, title, or asset"
              value={filters.query}
              onChange={(event) => setFilters((current) => ({ ...current, query: event.target.value }))}
            />
            <select
              className="alerts-select"
              value={filters.severity}
              onChange={(event) => setFilters((current) => ({ ...current, severity: event.target.value }))}
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <select
              className="alerts-select"
              value={filters.status}
              onChange={(event) => setFilters((current) => ({ ...current, status: event.target.value }))}
            >
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="false_positive">False Positive</option>
            </select>
            <select
              className="alerts-select"
              value={filters.source}
              onChange={(event) => setFilters((current) => ({ ...current, source: event.target.value }))}
            >
              <option value="all">All Modules</option>
              {[...new Set(alerts.map((alert) => alert.source_module))].map((source) => (
                <option key={source} value={source}>
                  {source.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="alerts-loading">Loading alert feed...</div>
          ) : (
            <div className="alerts-list">
              {filteredAlerts.map((alert) => (
                <div key={alert.id} className="alerts-row" onClick={() => setSelectedAlert(alert)}>
                  <div>
                    <div className="alerts-eyebrow">{alert.id}</div>
                    <h3 className="alerts-title" style={{ fontSize: 18, marginTop: 8, marginBottom: 6 }}>
                      {alert.title}
                    </h3>
                    <p className="alerts-copy" style={{ margin: 0 }}>
                      {alert.summary}
                    </p>
                    <div className="alerts-row-meta">
                      <span className="alerts-chip">{alert.asset}</span>
                      <span className="alerts-chip">{alert.source_module.replace(/_/g, " ")}</span>
                      <span className="alerts-chip">{alert.status.replace(/_/g, " ")}</span>
                    </div>
                  </div>
                  <AlertSeverityBadge severity={alert.severity} />
                  <div style={{ textAlign: "right" }}>
                    <strong style={{ display: "block", fontSize: 20 }}>{alert.confidence}%</strong>
                    <span className="alerts-muted-label">confidence</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="alerts-side-stack">
          <div className="alerts-panel">
            <div className="alerts-eyebrow">Incident Threads</div>
            <div className="alerts-incident-list">
              {incidents.map((incident) => (
                <div key={incident.id} className="alerts-incident-card">
                  <div className="alerts-eyebrow">{incident.id}</div>
                  <strong>{incident.headline}</strong>
                  <div className="alerts-copy" style={{ marginBottom: 8 }}>
                    {incident.asset} | {incident.alert_count} correlated alerts
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <AlertSeverityBadge severity={incident.severity} />
                    <span className="alerts-chip">{incident.status}</span>
                    {incident.source_modules.map((module) => (
                      <span key={module} className="alerts-chip">
                        {module.replace(/_/g, " ")}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="alerts-panel">
            <div className="alerts-eyebrow">Analyst Workflow</div>
            <div className="alerts-copy" style={{ marginTop: 12 }}>
              Use the alert drawer to acknowledge, move alerts into investigation, resolve, or mark
              them as false positives. This gives the page a clear triage loop instead of being just a list.
            </div>
          </div>
        </div>
      </div>

      <AlertDetailDrawer
        alert={selectedAlert}
        onClose={() => setSelectedAlert(null)}
        onStatusChange={updateStatus}
      />
    </div>
  );
}

export default AlertsPage;
