function PolicySourceCitation({ citation }) {
  return (
    <div className="policy-citation-card">
      <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}>
        <div>
          <div className="policy-eyebrow">{citation.source}</div>
          <strong style={{ display: "block", marginTop: 6 }}>{citation.title}</strong>
        </div>
        <span className="policy-citation-score">{citation.relevance}%</span>
      </div>
      <div className="policy-eyebrow" style={{ marginTop: 14 }}>
        {citation.section}
      </div>
      <p className="policy-copy" style={{ marginTop: 8 }}>{citation.snippet}</p>
      <div className="policy-file-path">{citation.path}</div>
    </div>
  );
}

export default PolicySourceCitation;
