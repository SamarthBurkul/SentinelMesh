const SEVERITY_META = {
  critical: { color: "#ff5470", background: "rgba(255,84,112,0.14)", border: "rgba(255,84,112,0.4)" },
  high: { color: "#ff9f43", background: "rgba(255,159,67,0.14)", border: "rgba(255,159,67,0.4)" },
  medium: { color: "#52c7ff", background: "rgba(82,199,255,0.14)", border: "rgba(82,199,255,0.4)" },
  low: { color: "#36e7b6", background: "rgba(54,231,182,0.14)", border: "rgba(54,231,182,0.4)" },
};

function AlertSeverityBadge({ severity }) {
  const meta = SEVERITY_META[severity] || SEVERITY_META.medium;

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "6px 10px",
        borderRadius: 999,
        fontSize: 11,
        textTransform: "uppercase",
        letterSpacing: "0.08em",
        color: meta.color,
        background: meta.background,
        border: `1px solid ${meta.border}`,
      }}
    >
      {severity}
    </span>
  );
}

export default AlertSeverityBadge;
