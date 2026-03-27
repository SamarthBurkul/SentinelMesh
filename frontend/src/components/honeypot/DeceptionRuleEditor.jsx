function DeceptionRuleEditor({ rules }) {
  return (
    <div className="honeypot-panel">
      <div className="honeypot-eyebrow">Deception Rules</div>
      <div className="honeypot-rule-list">
        {rules.map((rule) => (
          <div key={rule.id} className="honeypot-rule-card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
              <div>
                <div className="honeypot-eyebrow">{rule.id}</div>
                <strong style={{ display: "block", marginTop: 6 }}>{rule.name}</strong>
              </div>
              <span className={`honeypot-chip honeypot-chip--${rule.status}`}>{rule.status}</span>
            </div>
            <div className="honeypot-rule-block">
              <span>Trigger</span>
              <p className="honeypot-copy">{rule.trigger}</p>
            </div>
            <div className="honeypot-rule-block">
              <span>Action</span>
              <p className="honeypot-copy">{rule.action}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default DeceptionRuleEditor;
