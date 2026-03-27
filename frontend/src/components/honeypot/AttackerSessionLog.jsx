function AttackerSessionLog({ sessions }) {
  return (
    <div className="honeypot-panel">
      <div className="honeypot-eyebrow">Attacker Session Log</div>
      <div className="honeypot-session-list">
        {sessions.map((session) => (
          <div key={session.id} className="honeypot-session-card">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center" }}>
              <div>
                <div className="honeypot-eyebrow">{session.id}</div>
                <strong style={{ display: "block", marginTop: 6 }}>
                  {session.source_ip} via {session.protocol.toUpperCase()}
                </strong>
              </div>
              <span className={`honeypot-chip honeypot-chip--${session.severity}`}>{session.severity}</span>
            </div>

            <div className="honeypot-detail-list" style={{ marginTop: 14 }}>
              <div><span>Decoy</span><strong>{session.decoy_id}</strong></div>
              <div><span>Outcome</span><strong>{session.outcome.replace(/_/g, " ")}</strong></div>
            </div>

            <div className="honeypot-command-list">
              {session.commands.map((command) => (
                <span key={command} className="honeypot-command-chip">{command}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AttackerSessionLog;
