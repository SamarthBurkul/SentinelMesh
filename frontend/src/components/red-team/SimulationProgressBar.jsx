const STATUS_COLORS = {
  completed: "#ff7a18",
  partial: "#ffb347",
  detected: "#36e7b6",
  blocked: "#52c7ff",
};

function MetricCard({ label, value, color, helper }) {
  return (
    <div className="red-team-metric-card">
      <span className="red-team-eyebrow">{label}</span>
      <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
        <strong style={{ fontSize: 34, color }}>{value}%</strong>
      </div>
      <span className="red-team-muted">{helper}</span>
    </div>
  );
}

function SimulationProgressBar({ summary, timeline }) {
  if (!summary) {
    return null;
  }

  return (
    <div className="red-team-summary-grid">
      <MetricCard
        label="Attack Success"
        value={summary.attack_success_rate}
        color="#ff7a18"
        helper="How far the simulated attacker progressed"
      />
      <MetricCard
        label="Detection Coverage"
        value={summary.detection_coverage}
        color="#36e7b6"
        helper="How consistently SentinelMesh noticed each stage"
      />
      <MetricCard
        label="Response Readiness"
        value={summary.response_readiness}
        color="#52c7ff"
        helper="How prepared the response pipeline looks after detection"
      />

      <div className="glass-panel red-team-stage-panel">
        <div className="red-team-eyebrow">Attack Timeline Coverage</div>
        <div className="red-team-stage-list">
          {timeline.map((item) => (
            <div key={`${item.step}-${item.timestamp}`} className="red-team-stage-row">
              <div className="red-team-stage-meta">
                <span>{item.label}</span>
                <small>{item.timestamp}</small>
              </div>
              <div className="red-team-stage-bar-shell">
                <div
                  className="red-team-stage-bar-fill"
                  style={{
                    width: `${item.confidence || 32}%`,
                    background: STATUS_COLORS[item.status] || "#52c7ff",
                  }}
                />
              </div>
              <span
                className="red-team-status-chip"
                style={{
                  borderColor: `${STATUS_COLORS[item.status] || "#52c7ff"}66`,
                  color: STATUS_COLORS[item.status] || "#52c7ff",
                  background: `${STATUS_COLORS[item.status] || "#52c7ff"}14`,
                }}
              >
                {item.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default SimulationProgressBar;
