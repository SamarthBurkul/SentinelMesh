function HoneypotPage() {
	return (
		<div className="glow-panel" style={{ padding: "1.5rem" }}>
			<h2 style={{ marginTop: 0 }}>Honeypot Lab</h2>
			<p style={{ color: "var(--muted)" }}>
				Track decoy deployments, attacker sessions, and automated reconfiguration here.
			</p>
		</div>
	);
}

export default HoneypotPage;
