function PolicyChatWindow({ messages, loading, input, onInputChange, onSubmit }) {
  return (
    <div className="policy-panel">
      <div className="policy-eyebrow">Conversation</div>
      <div className="policy-chat-list">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`policy-chat-bubble policy-chat-bubble--${message.role}`}
          >
            <div className="policy-eyebrow">{message.role === "user" ? "You" : "Policy Copilot"}</div>
            <p className="policy-copy" style={{ margin: "8px 0 0" }}>{message.text}</p>
          </div>
        ))}
        {loading && (
          <div className="policy-chat-bubble policy-chat-bubble--assistant">
            <div className="policy-eyebrow">Policy Copilot</div>
            <p className="policy-copy" style={{ margin: "8px 0 0" }}>Reviewing policy sources...</p>
          </div>
        )}
      </div>

      <form className="policy-chat-form" onSubmit={onSubmit}>
        <textarea
          className="policy-chat-input"
          value={input}
          onChange={(event) => onInputChange(event.target.value)}
          placeholder="Ask about MFA, incident response, phishing policy, patch SLAs, or supplier security..."
        />
        <button type="submit" className="policy-primary-btn" disabled={loading || !input.trim()}>
          {loading ? "Thinking..." : "Ask Policy Copilot"}
        </button>
      </form>
    </div>
  );
}

export default PolicyChatWindow;
