function SelectField({ label, value, onChange, options, disabled = false }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <span
        style={{
          fontSize: 11,
          letterSpacing: 1.4,
          color: "rgba(255,255,255,0.48)",
          textTransform: "uppercase",
        }}
      >
        {label}
      </span>
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        style={{
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.12)",
          borderRadius: 12,
          padding: "12px 14px",
          color: "#fff",
          colorScheme: "dark",
          fontFamily: "'Inter', 'Segoe UI', sans-serif",
          outline: "none",
        }}
      >
        {options.map((option) => (
          <option
            key={option.value}
            value={option.value}
            style={{
              background: "#141a2b",
              color: "#f5f7fb",
            }}
          >
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function RedTeamLaunchPanel({
  scenarios,
  selectedScenarioId,
  formState,
  onScenarioChange,
  onFieldChange,
  onLaunch,
  loading,
}) {
  const scenario = scenarios.find((item) => item.id === selectedScenarioId);

  return (
    <div className="glass-panel red-team-launch-panel">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 20, alignItems: "flex-start" }}>
        <div>
          <div className="red-team-eyebrow">Simulation Launcher</div>
          <h2 className="red-team-panel-title" style={{ marginBottom: 8 }}>
            Choose a campaign and pressure-test your defense stack
          </h2>
          <p className="red-team-muted" style={{ maxWidth: 720, margin: 0 }}>
            Safe, synthetic attack chains let us validate phishing, malware, vulnerability,
            alerting, and response readiness without executing real offensive actions.
          </p>
        </div>
        <button
          onClick={onLaunch}
          disabled={loading || !scenario}
          className="red-team-primary-btn"
          type="button"
        >
          {loading ? "Running Simulation..." : "Launch Simulation"}
        </button>
      </div>

      <div className="red-team-launch-grid">
        <SelectField
          label="Scenario"
          value={selectedScenarioId}
          onChange={(event) => onScenarioChange(event.target.value)}
          options={scenarios.map((item) => ({ value: item.id, label: item.name }))}
          disabled={loading}
        />

        <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <span className="red-team-field-label">Target Asset</span>
          <input
            value={formState.target_asset}
            onChange={(event) => onFieldChange("target_asset", event.target.value)}
            disabled={loading}
            className="red-team-input"
            placeholder="Finance Workstation"
          />
        </label>

        <SelectField
          label="Difficulty"
          value={formState.difficulty}
          onChange={(event) => onFieldChange("difficulty", event.target.value)}
          disabled={loading}
          options={[
            { value: "easy", label: "Easy / Defender Favored" },
            { value: "medium", label: "Medium / Balanced" },
            { value: "hard", label: "Hard / Attacker Favored" },
          ]}
        />

        <SelectField
          label="Simulation Mode"
          value={formState.mode}
          onChange={(event) => onFieldChange("mode", event.target.value)}
          disabled={loading}
          options={[
            { value: "safe_demo", label: "Safe Demo" },
            { value: "realistic_logic", label: "Realistic Logic" },
          ]}
        />

        <SelectField
          label="Objective"
          value={formState.objective}
          onChange={(event) => onFieldChange("objective", event.target.value)}
          disabled={loading}
          options={(scenario?.objective_options || []).map((item) => ({
            value: item,
            label: item.replace(/_/g, " "),
          }))}
        />

        <div className="red-team-scenario-card">
          <div className="red-team-field-label" style={{ marginBottom: 8 }}>
            Coverage Modules
          </div>
          <div className="red-team-module-list">
            {(scenario?.modules || []).map((item) => (
              <span key={item} className="red-team-module-chip">
                {item.replace(/_/g, " ")}
              </span>
            ))}
          </div>
        </div>
      </div>

      {scenario && (
        <div className="red-team-scenario-hero">
          <div>
            <div className="red-team-eyebrow">Selected Scenario</div>
            <h3 className="red-team-panel-title" style={{ marginTop: 6, marginBottom: 10 }}>
              {scenario.name}
            </h3>
            <p className="red-team-muted" style={{ margin: 0, maxWidth: 780 }}>
              {scenario.description}
            </p>
          </div>
          <div className="red-team-scenario-meta">
            <span>Recommended Target</span>
            <strong>{scenario.recommended_target}</strong>
            <span>Primary Asset Type</span>
            <strong>{scenario.default_target_type}</strong>
          </div>
        </div>
      )}
    </div>
  );
}

export default RedTeamLaunchPanel;
