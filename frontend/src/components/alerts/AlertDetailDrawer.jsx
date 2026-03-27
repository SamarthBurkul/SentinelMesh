import AlertSeverityBadge from "./AlertSeverityBadge";

function DetailRow({ label, value }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 16,
        padding: "10px 0",
        borderBottom: "1px solid rgba(255,255,255,0.06)",
      }}
    >
      <span className="alerts-muted-label">{label}</span>
      <strong style={{ color: "#fff", textAlign: "right" }}>{value}</strong>
    </div>
  );
}

function AlertDetailDrawer({ alert, onClose, onStatusChange }) {
  if (!alert) return null;

  return (
    <div className="alerts-drawer-backdrop" onClick={onClose}>
      <aside className="alerts-drawer" onClick={(event) => event.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
          <div>
            <div className="alerts-eyebrow">Alert Detail</div>
            <h2 className="alerts-title" style={{ marginTop: 8, fontSize: 22 }}>
              {alert.title}
            </h2>
          </div>
          <button className="alerts-action-btn" onClick={onClose} type="button">
            Close
          </button>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <AlertSeverityBadge severity={alert.severity} />
          <span className="alerts-chip">{alert.status.replace(/_/g, " ")}</span>
          <span className="alerts-chip">{alert.source_module.replace(/_/g, " ")}</span>
        </div>

        <p className="alerts-copy" style={{ marginTop: 18 }}>
          {alert.summary}
        </p>

        <div className="alerts-detail-block">
          <div className="alerts-eyebrow">Context</div>
          <DetailRow label="Asset" value={alert.asset} />
          <DetailRow label="Owner" value={alert.owner} />
          <DetailRow label="Confidence" value={`${alert.confidence}%`} />
          <DetailRow label="Incident" value={alert.incident_id} />
          <DetailRow label="Type" value={alert.type.replace(/_/g, " ")} />
        </div>

        <div className="alerts-detail-block">
          <div className="alerts-eyebrow">Why It Fired</div>
          <p className="alerts-copy">{alert.reason}</p>
        </div>

        <div className="alerts-detail-block">
          <div className="alerts-eyebrow">Indicators</div>
          <div className="alerts-indicator-list">
            {alert.indicators.map((indicator) => (
              <span key={indicator} className="alerts-indicator-chip">
                {indicator}
              </span>
            ))}
          </div>
        </div>

        <div className="alerts-detail-block">
          <div className="alerts-eyebrow">Recommended Action</div>
          <p className="alerts-copy">{alert.recommended_action}</p>
        </div>

        <div className="alerts-drawer-actions">
          {["acknowledged", "in_progress", "resolved", "false_positive"].map((status) => (
            <button
              key={status}
              type="button"
              className="alerts-action-btn"
              onClick={() => onStatusChange(alert.id, status)}
            >
              Mark {status.replace(/_/g, " ")}
            </button>
          ))}
        </div>
      </aside>
    </div>
  );
}

export default AlertDetailDrawer;
