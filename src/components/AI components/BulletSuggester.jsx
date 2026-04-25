import React, { useState, useCallback } from "react";
import API from "../../api";
import "../../styles/aiAssistant.css";

/**
 * Inline Bullet Suggester
 * Rendered inside each Experience entry.
 * Generates 5 AI bullet points for the given position+company.
 * Clicking a suggestion appends it to the achievement points.
 */
const BulletSuggester = ({ position, company, existingPoints = [], onAddBullet }) => {
  const [loading, setLoading] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(null);

  const generate = useCallback(async () => {
    if (!position?.trim()) return;
    setLoading(true);
    setSuggestions([]);
    setError("");
    try {
      const res = await API.post("/api/ai-assistant/suggest-bullets", {
        position,
        company,
        existingPoints: existingPoints.filter(Boolean),
      });
      setSuggestions(res.data.bullets || []);
    } catch {
      setError("Could not generate suggestions. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, [position, company, existingPoints]);

  const handleAdd = (bullet) => {
    if (onAddBullet) onAddBullet(bullet);
    setSuggestions((prev) => prev.filter((b) => b !== bullet));
  };

  const handleCopy = (bullet, i) => {
    navigator.clipboard.writeText(bullet);
    setCopied(i);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div style={{ marginBottom: 6 }}>
      <button
        type="button"
        className="inline-ai-suggest-btn"
        onClick={generate}
        disabled={loading || !position?.trim()}
        title={!position?.trim() ? "Enter a position title first" : "Generate AI bullet points"}
      >
        {loading ? <span className="btn-spin" /> : "✨"}
        {loading ? "Generating…" : "AI Suggest Bullets"}
      </button>

      {error && (
        <div className="ai-error-banner" style={{ marginBottom: 8, fontSize: 12 }}>
          ⚠️ {error}
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="inline-suggestions-dropdown">
          {suggestions.map((bullet, i) => (
            <div key={i} className="inline-suggestion-item">
              <span>{bullet}</span>
              <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                <button
                  className="bullet-copy-btn"
                  style={{ fontSize: 10 }}
                  onClick={() => handleCopy(bullet, i)}
                >
                  {copied === i ? "✓" : "Copy"}
                </button>
                <button
                  className="bullet-use-btn"
                  style={{ fontSize: 10 }}
                  onClick={() => handleAdd(bullet)}
                  title="Add to your achievement points"
                >
                  + Use
                </button>
              </div>
              <span className="inline-add-icon" title="Add bullet">＋</span>
            </div>
          ))}
          <div style={{ padding: "8px 14px", fontSize: 10, color: "#475569", borderTop: "1px solid rgba(255,255,255,0.05)" }}>
            Click <strong>"+ Use"</strong> to add a bullet to your achievement list
          </div>
        </div>
      )}
    </div>
  );
};

export default BulletSuggester;
