function HoneypotStatusGrid({ decoys }) {
  return (
    <div className="honeypot-grid">
      {decoys.map((decoy) => (
        <div key={decoy.id} className="honeypot-decoy-card">
          <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
            <div>
              <div className="honeypot-eyebrow">{decoy.id}</div>
              <h3 className="honeypot-card-title">{decoy.name}</h3>
            </div>
            <span className={`honeypot-chip honeypot-chip--${decoy.status}`}>{decoy.status}</span>
          </div>

          <p className="honeypot-copy" style={{ marginTop: 10 }}>{decoy.bait}</p>

          <div className="honeypot-detail-list">
            <div><span>Type</span><strong>{decoy.type.replace(/_/g, " ")}</strong></div>
            <div><span>Exposure</span><strong>{decoy.exposure}</strong></div>
            <div><span>Signal</span><strong>{decoy.risk_label}</strong></div>
            <div><span>Touches</span><strong>{decoy.interaction_count}</strong></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default HoneypotStatusGrid;
