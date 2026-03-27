const SEVERITY_COLORS = {
  critical: "#ff5470",
  high: "#ff9f43",
  medium: "#f6c445",
  low: "#52c7ff",
};

function WeaknessReport({ weaknesses, recommendations, riskDelta, detections }) {
  if (!weaknesses?.length) {
    return null;
  }

  return (
    <div className="red-team-report-grid">
      <div className="glass-panel">
        <div className="red-team-eyebrow">Weakness Report</div>
        <div className="red-team-weakness-list">
          {weaknesses.map((item) => (
            <div key={item.title} className="red-team-weakness-card">
              <div style={{ display: "flex", justifyContent: "space-between", gap: 16, alignItems: "center" }}>
                <h3 className="red-team-panel-title" style={{ fontSize: 18, margin: 0 }}>
                  {item.title}
                </h3>
                <span
                  className="red-team-status-chip"
                  style={{
                    color: SEVERITY_COLORS[item.severity] || "#52c7ff",
                    borderColor: `${SEVERITY_COLORS[item.severity] || "#52c7ff"}66`,
                    background: `${SEVERITY_COLORS[item.severity] || "#52c7ff"}18`,
                  }}
                >
                  {item.severity}
                </span>
              </div>
              <p className="red-team-muted" style={{ margin: "10px 0 14px" }}>
                {item.impact}
              </p>
              <div className="red-team-report-detail">
                <span>Root Cause</span>
                <strong>{item.root_cause}</strong>
              </div>
              <div className="red-team-report-detail">
                <span>Affected Asset</span>
                <strong>{item.affected_asset}</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="red-team-right-rail">
        <div className="glass-panel">
          <div className="red-team-eyebrow">Risk Delta</div>
          <div className="red-team-risk-delta">
            <div>
              <span>Current</span>
              <strong>{riskDelta.current_score}</strong>
            </div>
            <div className="red-team-risk-arrow">→</div>
            <div>
              <span>After Top Fixes</span>
              <strong>{riskDelta.projected_score_after_top_fixes}</strong>
            </div>
          </div>
        </div>

        <div className="glass-panel">
          <div className="red-team-eyebrow">Top Fixes</div>
          <div className="red-team-recommendation-list">
            {recommendations.map((item) => (
              <div key={item} className="red-team-recommendation-item">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="glass-panel">
          <div className="red-team-eyebrow">Detection Matrix</div>
          <div className="red-team-detection-list">
            {detections.map((item) => (
              <div key={`${item.module}-${item.stage}`} className="red-team-detection-row">
                <div>
                  <strong>{item.module.replace(/_/g, " ")}</strong>
                  <span>{item.label}</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <strong style={{ color: item.verdict === "detected" ? "#36e7b6" : "#ff9f43" }}>
                    {item.confidence}%
                  </strong>
                  <span>{item.verdict}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default WeaknessReport;
