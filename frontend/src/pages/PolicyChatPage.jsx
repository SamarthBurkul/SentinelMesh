import { useEffect, useState } from "react";

import PolicyChatWindow from "../components/policy-chat/PolicyChatWindow";
import PolicySourceCitation from "../components/policy-chat/PolicySourceCitation";
import QuickQuerySuggestions from "../components/policy-chat/QuickQuerySuggestions";
import { askPolicyQuestion, getPolicySources } from "../utils/api";

const QUICK_SUGGESTIONS = [
  "Do we require MFA for finance applications?",
  "What should we do after a phishing-related credential compromise?",
  "Which policy area covers malware containment?",
  "Draft a policy clause for quarterly access reviews.",
  "What guidance applies to third-party supplier security?",
];

export default function PolicyChatPage() {
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      role: "assistant",
      text: "Ask me about policy requirements, incident response expectations, control mapping, or draft language. I’ll answer with citations from the current policy corpus.",
    },
  ]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [answer, setAnswer] = useState(null);
  const [sources, setSources] = useState([]);

  useEffect(() => {
    let cancelled = false;
    async function loadSources() {
      try {
        const response = await getPolicySources();
        if (!cancelled) setSources(response.sources || []);
      } catch (error) {
        if (!cancelled) setSources([]);
      }
    }
    loadSources();
    return () => {
      cancelled = true;
    };
  }, []);

  const runQuery = async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((current) => [
      ...current,
      { id: `u-${Date.now()}`, role: "user", text: trimmed },
    ]);
    setQuery("");
    setLoading(true);

    try {
      const response = await askPolicyQuestion(trimmed);
      setAnswer(response);
      setMessages((current) => [
        ...current,
        { id: `a-${Date.now()}`, role: "assistant", text: response.answer },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="policy-page">
      <style>{`
        .policy-page { color: #fff; display: flex; flex-direction: column; gap: 18px; font-family: 'Inter', 'Segoe UI', sans-serif; }
        .policy-title { margin: 0; font-family: 'Manrope', 'Segoe UI', sans-serif; }
        .policy-eyebrow { font-size: 11px; color: rgba(255,255,255,0.5); letter-spacing: 0.14em; text-transform: uppercase; }
        .policy-copy { color: rgba(255,255,255,0.66); line-height: 1.6; font-size: 13px; }
        .policy-layout { display: grid; grid-template-columns: minmax(0, 1.35fr) minmax(320px, 0.9fr); gap: 16px; }
        .policy-panel { /* Inherited from styles.css .glass-panel/.glow-panel */ }
        .policy-suggestion-list { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 20px; }
        .policy-suggestion-chip { border: 1px solid rgba(255, 255, 255, 0.1); background: rgba(15, 23, 42, 0.4); color: #dceeff; border-radius: 999px; padding: 10px 18px; cursor: pointer; font-family: 'Inter', 'Segoe UI', sans-serif; transition: all 0.2s; }
        .policy-suggestion-chip:hover { background: rgba(127, 93, 255, 0.15); border-color: rgba(127, 93, 255, 0.4); box-shadow: 0 0 15px rgba(127, 93, 255, 0.2); }
        .policy-primary-btn { padding: 12px 24px; border-radius: 14px; border: none; background: linear-gradient(135deg, #52c7ff, #836fff); color: #07111d; font-family: 'Manrope', 'Segoe UI', sans-serif; font-weight: 800; cursor: pointer; transition: transform 0.2s; }
        .policy-primary-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(131, 111, 255, 0.4); }
        .policy-chat-list { display: flex; flex-direction: column; gap: 16px; margin-top: 18px; max-height: 520px; overflow-y: auto; padding-right: 8px; }
        .policy-chat-bubble { border-radius: 20px; padding: 18px; max-width: 90%; line-height: 1.5; font-size: 14px; }
        .policy-chat-bubble--assistant { background: rgba(15, 23, 42, 0.5); border: 1px solid rgba(255, 255, 255, 0.05); align-self: flex-start; }
        .policy-chat-bubble--user { background: rgba(127, 93, 255, 0.15); border: 1px solid rgba(127, 93, 255, 0.3); align-self: flex-end; color: #fff; }
        .policy-chat-form { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 16px; margin-top: 24px; align-items: end; }
        .policy-chat-input { min-height: 110px; resize: vertical; padding: 18px; border-radius: 18px; border: 1px solid rgba(255, 255, 255, 0.1); background: rgba(15, 23, 42, 0.8); color: #f5f7fb; font-family: 'Inter', 'Segoe UI', sans-serif; outline: none; font-size: 15px; }
        .policy-chat-input:focus { border-color: #7f5dff; box-shadow: 0 0 15px rgba(127, 93, 255, 0.2); }
        .policy-citation-column { display: flex; flex-direction: column; gap: 16px; }
        .policy-citation-card { padding: 20px; border-radius: 20px; background: rgba(15, 23, 42, 0.6); border: 1px solid rgba(255, 255, 255, 0.05); }
        .policy-citation-score { display: inline-flex; align-items: center; justify-content: center; min-width: 56px; height: 32px; border-radius: 999px; background: rgba(0, 245, 255, 0.1); border: 1px solid rgba(0, 245, 255, 0.3); color: #00F5FF; font-size: 12px; font-weight: 700; }
        .policy-file-path { margin-top: 12px; font-size: 11px; color: rgba(255,255,255,0.42); word-break: break-all; opacity: 0.7; }
        .policy-chip-row { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 14px; }
        .policy-info-chip { padding: 7px 14px; border-radius: 999px; background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.1); color: #dce4f4; font-size: 12px; }
        .policy-draft-box { margin-top: 16px; padding: 20px; border-radius: 20px; background: rgba(127, 93, 255, 0.08); border: 1px solid rgba(127, 93, 255, 0.2); }
        .policy-source-list { display: flex; flex-direction: column; gap: 12px; margin-top: 14px; }
        .policy-source-item { padding: 16px; border-radius: 18px; background: rgba(15, 23, 42, 0.5); border: 1px solid rgba(255, 255, 255, 0.05); }
        @media (max-width: 1100px) { .policy-layout, .policy-chat-form { grid-template-columns: 1fr; } }
      `}</style>

      <div>
        <div className="policy-eyebrow">AI Policy Copilot</div>
        <h1 className="policy-title" style={{ fontSize: 30, marginTop: 8, marginBottom: 8 }}>
          Citation-backed policy guidance and drafting
        </h1>
        <p className="policy-copy" style={{ margin: 0, maxWidth: 880 }}>
          Ask about access control, incident response, phishing, malware, supplier security, or policy
          drafting. The copilot answers with cited source snippets and related controls.
        </p>
      </div>

      <div className="policy-panel">
        <div className="policy-eyebrow">Quick Prompts</div>
        <QuickQuerySuggestions suggestions={QUICK_SUGGESTIONS} onSelect={runQuery} />
      </div>

      <div className="policy-layout">
        <PolicyChatWindow
          messages={messages}
          loading={loading}
          input={query}
          onInputChange={setQuery}
          onSubmit={(event) => {
            event.preventDefault();
            runQuery(query);
          }}
        />

        <div className="policy-citation-column">
          <div className="policy-panel">
            <div className="policy-eyebrow">Answer Workspace</div>
            {answer ? (
              <>
                <div className="policy-chip-row">
                  <span className="policy-info-chip">Confidence {answer.confidence}%</span>
                  {answer.related_controls.map((control) => (
                    <span key={control} className="policy-info-chip">{control}</span>
                  ))}
                </div>

                <div className="policy-draft-box">
                  <div className="policy-eyebrow">Draft Policy Language</div>
                  <p className="policy-copy" style={{ marginTop: 8 }}>{answer.draft_text}</p>
                </div>

                <div style={{ marginTop: 18 }}>
                  <div className="policy-eyebrow">Recommended Actions</div>
                  <div className="policy-source-list">
                    {answer.recommended_actions.map((item) => (
                      <div key={item} className="policy-source-item">
                        {item}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <p className="policy-copy" style={{ marginTop: 14 }}>
                Run a question to see confidence, related controls, draft language, and action guidance.
              </p>
            )}
          </div>

          <div className="policy-panel">
            <div className="policy-eyebrow">Citations</div>
            {answer?.citations?.length ? (
              <div className="policy-citation-column" style={{ marginTop: 14 }}>
                {answer.citations.map((citation) => (
                  <PolicySourceCitation key={`${citation.policy_id}-${citation.section}`} citation={citation} />
                ))}
              </div>
            ) : (
              <p className="policy-copy" style={{ marginTop: 14 }}>
                Relevant policy excerpts will appear here after you ask a question.
              </p>
            )}
          </div>

          <div className="policy-panel">
            <div className="policy-eyebrow">Corpus Sources</div>
            <div className="policy-source-list">
              {sources.map((source) => (
                <div key={source.id} className="policy-source-item">
                  <strong>{source.title}</strong>
                  <div className="policy-copy" style={{ marginTop: 6 }}>
                    {source.source} | {source.section_count} sections
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
