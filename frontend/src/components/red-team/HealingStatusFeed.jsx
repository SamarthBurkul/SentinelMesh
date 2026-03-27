const HEALING_COLORS = {
  queued: "#f6c445",
  deploying: "#52c7ff",
  stabilized: "#36e7b6",
  monitoring: "#b18cff",
};

function HealingStatusFeed({ healingFeed }) {
  if (!healingFeed?.length) {
    return null;
  }

  return (
    <div className="glass-panel">
      <div className="red-team-eyebrow">Healing Loop</div>
      <h3 className="red-team-panel-title" style={{ marginTop: 6 }}>
        Response actions recommended after the simulation
      </h3>
      <div className="red-team-healing-list">
        {healingFeed.map((item) => (
          <div key={item.title} className="red-team-healing-row">
            <div
              className="red-team-healing-dot"
              style={{ background: HEALING_COLORS[item.status] || "#52c7ff" }}
            />
            <div style={{ flex: 1 }}>
              <strong>{item.title}</strong>
              <div className="red-team-muted" style={{ marginTop: 4 }}>
                Owner: {item.owner}
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span
                className="red-team-status-chip"
                style={{
                  color: HEALING_COLORS[item.status] || "#52c7ff",
                  borderColor: `${HEALING_COLORS[item.status] || "#52c7ff"}66`,
                  background: `${HEALING_COLORS[item.status] || "#52c7ff"}18`,
                }}
              >
                {item.status}
              </span>
              <div className="red-team-muted" style={{ marginTop: 6 }}>
                ETA {item.eta}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HealingStatusFeed;
