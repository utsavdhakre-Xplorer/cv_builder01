import React, { useState, useCallback } from "react";
import API from "../../api";
import "../../styles/aiAssistant.css";

const TONES = [
  { value: "executive",   label: "Executive",   icon: "👔" },
  { value: "concise",     label: "Concise",     icon: "✂️" },
  { value: "technical",   label: "Technical",   icon: "⚙️" },
  { value: "creative",    label: "Creative",    icon: "🎨" },
  { value: "entry_level", label: "Entry Level", icon: "🌱" },
];

/**
 * Inline Tone Adjuster
 * Rendered inside the Summary section.
 * One-click tone rewriting with accept/discard preview.
 */
const InlineToneAdjuster = ({ currentText, onApply }) => {
  const [loading, setLoading] = useState(false);
  const [activeTone, setActiveTone] = useState(null);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState("");

  const rewrite = useCallback(
    async (tone) => {
      if (!currentText?.trim()) return;
      setLoading(true);
      setActiveTone(tone);
      setPreview(null);
      setError("");
      try {
        const res = await API.post("/api/ai-assistant/adjust-tone", {
          text: currentText,
          tone,
          section: "summary",
        });
        setPreview(res.data.rewritten);
      } catch {
        setError("AI rewrite failed. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [currentText]
  );

  const handleAccept = () => {
    if (preview && onApply) onApply(preview);
    setPreview(null);
    setActiveTone(null);
  };

  const handleReject = () => {
    setPreview(null);
    setActiveTone(null);
  };

  if (!currentText?.trim()) return null;

  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 12, color: "#64748b", marginBottom: 6, fontWeight: 600 }}>
        ✨ AI Tone Rewrite:
      </div>
      <div className="tone-btn-bar">
        {TONES.map((t) => (
          <button
            key={t.value}
            type="button"
            className={`tone-chip-btn ${loading && activeTone === t.value ? "loading" : ""}`}
            onClick={() => rewrite(t.value)}
            disabled={loading}
            title={`Rewrite in ${t.label} tone`}
          >
            {loading && activeTone === t.value ? (
              <span className="btn-spin" />
            ) : (
              t.icon
            )}{" "}
            {t.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="ai-error-banner" style={{ fontSize: 12, marginBottom: 8 }}>
          ⚠️ {error}
        </div>
      )}

      {preview && (
        <div className="tone-rewrite-preview">
          <div style={{ fontSize: 11, color: "#64748b", marginBottom: 6, fontWeight: 600, textTransform: "uppercase" }}>
            Preview · {TONES.find((t) => t.value === activeTone)?.label} Tone
          </div>
          <p>{preview}</p>
          <div className="tone-rewrite-preview-actions">
            <button className="tone-accept-btn" type="button" onClick={handleAccept}>
              ✓ Apply
            </button>
            <button className="tone-reject-btn" type="button" onClick={handleReject}>
              ✕ Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default InlineToneAdjuster;
