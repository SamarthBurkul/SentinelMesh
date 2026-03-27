function QuickQuerySuggestions({ suggestions, onSelect }) {
  return (
    <div className="policy-suggestion-list">
      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          className="policy-suggestion-chip"
          onClick={() => onSelect(suggestion)}
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}

export default QuickQuerySuggestions;
