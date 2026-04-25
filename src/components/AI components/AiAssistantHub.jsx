import React, { useState, useCallback } from "react";
import API from "../../api";
import "../../styles/aiAssistant.css";
import WritingQualityChecker from "./WritingQualityChecker.jsx";

// ──────────────────────────────────────────────
// Helper utilities
// ──────────────────────────────────────────────

function flattenCvToText(formData) {
  const lines = [];
  const { generalInfo, summary, experience, projects, skills, education } = formData || {};

  if (generalInfo?.name) lines.push(generalInfo.name);
  if (generalInfo?.title) lines.push(generalInfo.title);
  if (summary?.summary) lines.push(summary.summary);

  (skills || []).forEach((s) => s.skill && lines.push(s.skill));
  (experience || []).forEach((e) => {
    if (e.position) lines.push(e.position);
    if (e.company) lines.push(e.company);
    (e.achievements?.points || []).forEach((p) => p && lines.push(p));
  });
  (education || []).forEach((e) => {
    if (e.degree) lines.push(e.degree);
    if (e.school) lines.push(e.school);
  });
  (projects || []).forEach((p) => {
    if (p.title) lines.push(p.title);
    if (p.description) lines.push(p.description);
    (p.skillsUsed || []).forEach((s) => s && lines.push(s));
  });

  return lines.join(" ");
}

// ──────────────────────────────────────────────
// Sub-Panel: Keyword Matcher
// ──────────────────────────────────────────────
function KeywordMatcherPanel({ formData }) {
  const [jd, setJd] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const run = useCallback(async () => {
    if (!jd.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const cvText = flattenCvToText(formData);
      const res = await API.post("/api/ai-assistant/match-keywords", {
        jobDescription: jd,
        cvText,
      });
      setResult(res.data);
    } catch {
      setError("Failed to analyze keywords. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [jd, formData]);

  const scoreClass =
    !result ? "" : result.matchScore >= 70 ? "good" : result.matchScore >= 45 ? "mid" : "bad";

  return (
    <div className="ai-panel-card">
      <h3><span>🎯</span> ATS Keyword Matcher</h3>
      <p className="card-desc">
        Paste a job description to see how well your CV matches and which keywords you're missing.
      </p>
      <label>Job Description</label>
      <textarea
        rows={5}
        placeholder="Paste the full job description here…"
        value={jd}
        onChange={(e) => setJd(e.target.value)}
        style={{ minHeight: 110 }}
      />
      <button className="ai-generate-btn" onClick={run} disabled={loading || !jd.trim()}>
        {loading ? <span className="btn-spinner" /> : "⚡"}
        {loading ? "Analyzing…" : "Analyze Match"}
      </button>

      {error && <div className="ai-error-banner">⚠️ {error}</div>}

      {result && (
        <div className="ai-results-box" style={{ marginTop: 16 }}>
          {/* Score ring */}
          <div className="kw-score-ring">
            <div className={`kw-score-circle ${scoreClass}`}>
              {result.matchScore}
              <span style={{ fontSize: 12 }}>%</span>
            </div>
            <div>
              <div style={{ fontWeight: 700, color: "#e2e8f0", fontSize: 14 }}>ATS Match Score</div>
              <div className="kw-score-label">
                {result.matchScore >= 70 ? "🟢 Strong match" : result.matchScore >= 45 ? "🟡 Moderate match" : "🔴 Needs work"}
              </div>
              <div className="kw-score-summary" style={{ marginTop: 6 }}>{result.summary}</div>
            </div>
          </div>

          {/* Matched */}
          {(result.matchedKeywords || []).length > 0 && (
            <div className="kw-chip-group">
              <div className="kw-chip-group-label matched">✓ Matched Keywords ({result.matchedKeywords.length})</div>
              <div className="kw-chips">
                {result.matchedKeywords.map((kw) => (
                  <span key={kw} className="kw-chip matched">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Critical missing */}
          {(result.criticalMissing || []).length > 0 && (
            <div className="kw-chip-group">
              <div className="kw-chip-group-label critical">⚠ Critical Missing ({result.criticalMissing.length})</div>
              <div className="kw-chips">
                {result.criticalMissing.map((kw) => (
                  <span key={kw} className="kw-chip critical">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Missing */}
          {(result.missingKeywords || []).length > 0 && (
            <div className="kw-chip-group">
              <div className="kw-chip-group-label missing">✕ Missing Keywords ({result.missingKeywords.length})</div>
              <div className="kw-chips">
                {result.missingKeywords.map((kw) => (
                  <span key={kw} className="kw-chip missing">{kw}</span>
                ))}
              </div>
            </div>
          )}

          {/* Suggestions */}
          {(result.suggestions || []).length > 0 && (
            <div className="kw-suggestions">
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px", color: "#94a3b8", marginBottom: 8 }}>
                💡 Recommendations
              </div>
              {result.suggestions.map((s, i) => (
                <div key={i} className="kw-suggestion-item">
                  <span className="suggestion-icon">→</span>
                  <p>{s}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


// ──────────────────────────────────────────────
// Sub-Panel: Tone Adjuster (for hub, full version)
// ──────────────────────────────────────────────
const TONE_OPTIONS = [
  { value: "executive",   label: "Executive",   icon: "👔" },
  { value: "concise",     label: "Concise",     icon: "✂️" },
  { value: "technical",   label: "Technical",   icon: "⚙️" },
  { value: "creative",    label: "Creative",    icon: "🎨" },
  { value: "academic",    label: "Academic",    icon: "🎓" },
  { value: "entry_level", label: "Entry Level", icon: "🌱" },
];

function ToneAdjusterPanel({ formData }) {
  const [section, setSection] = useState("summary");
  const [tone, setTone] = useState("executive");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const sectionText = {
    summary: formData?.summary?.summary || "",
  };
  const currentText = sectionText[section] || "";

  const run = useCallback(async () => {
    if (!currentText.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await API.post("/api/ai-assistant/adjust-tone", {
        text: currentText,
        tone,
        section,
      });
      setResult(res.data.rewritten);
    } catch {
      setError("Failed to rewrite. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [currentText, tone, section]);

  return (
    <div className="ai-panel-card">
      <h3><span>🎭</span> Tone Adjuster</h3>
      <p className="card-desc">Rewrite your summary in a different professional style.</p>

      <label>Tone</label>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
        {TONE_OPTIONS.map((t) => (
          <button
            key={t.value}
            className={`tone-chip-btn ${tone === t.value ? "active" : ""}`}
            style={tone === t.value ? { background: "rgba(99,102,241,0.35)", borderColor: "rgba(99,102,241,0.7)", color: "#a5b4fc" } : {}}
            onClick={() => setTone(t.value)}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {!currentText.trim() && (
        <div className="ai-error-banner" style={{ marginBottom: 12 }}>
          ℹ️ Your Summary section is empty. Add some text there first.
        </div>
      )}

      {currentText.trim() && (
        <div style={{ marginBottom: 12, background: "rgba(0,0,0,0.2)", borderRadius: 8, padding: "10px 14px" }}>
          <div style={{ fontSize: 11, color: "#64748b", marginBottom: 4, fontWeight: 600, textTransform: "uppercase" }}>Current Text</div>
          <p style={{ margin: 0, fontSize: 13, color: "#94a3b8", lineHeight: 1.5 }}>{currentText.slice(0, 200)}{currentText.length > 200 ? "…" : ""}</p>
        </div>
      )}

      <button className="ai-generate-btn" onClick={run} disabled={loading || !currentText.trim()}>
        {loading ? <span className="btn-spinner" /> : "✏️"}
        {loading ? "Rewriting…" : "Rewrite Summary"}
      </button>

      {error && <div className="ai-error-banner">{error}</div>}

      {result && (
        <div className="ai-results-box" style={{ marginTop: 14 }}>
          <div className="rewrite-result"><p>{result}</p></div>
          <div className="rewrite-action-row">
            <button
              className="rewrite-apply-btn"
              onClick={() => { navigator.clipboard.writeText(result); }}
            >
              📋 Copy to Clipboard
            </button>
            <button className="rewrite-discard-btn" onClick={() => setResult(null)}>Discard</button>
          </div>
        </div>
      )}
    </div>
  );
}


// ──────────────────────────────────────────────
// Sub-Panel: Interview Prep
// ──────────────────────────────────────────────
function InterviewPrepPanel({ formData }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const run = useCallback(async () => {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await API.post("/api/ai-assistant/interview-prep", { cvData: formData });
      setResult(res.data);
    } catch {
      setError("Failed to generate prep guide. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [formData]);

  return (
    <div className="ai-panel-card">
      <h3><span>🎤</span> Interview Prep Generator</h3>
      <p className="card-desc">
        AI generates a personalized interview prep guide based on your specific CV — behavioral, technical, and project-based questions.
      </p>

      <button className="ai-generate-btn" onClick={run} disabled={loading}>
        {loading ? <span className="btn-spinner" /> : "🚀"}
        {loading ? "Generating your guide…" : "Generate Prep Guide"}
      </button>

      {error && <div className="ai-error-banner">⚠️ {error}</div>}

      {result && (
        <div className="ai-results-box" style={{ marginTop: 16 }}>
          {/* Key Strengths */}
          {(result.keyStrengths || []).length > 0 && (
            <>
              <div className="interview-section-title">💪 Your Key Strengths</div>
              <div className="interview-strength-chips">
                {result.keyStrengths.map((s, i) => <span key={i} className="strength-chip">{s}</span>)}
              </div>
            </>
          )}

          {/* Behavioral */}
          {(result.behavioralQuestions || []).length > 0 && (
            <>
              <div className="interview-section-title">🧠 Behavioral Questions (STAR)</div>
              {result.behavioralQuestions.map((q, i) => (
                <div key={i} className="interview-q-item">
                  <div className="q-text">Q{i + 1}. {q.question}</div>
                  {q.tip && <div className="q-meta">💡 {q.tip}</div>}
                </div>
              ))}
            </>
          )}

          {/* Technical */}
          {(result.technicalQuestions || []).length > 0 && (
            <>
              <div className="interview-section-title">⚙️ Technical Questions</div>
              {result.technicalQuestions.map((q, i) => (
                <div key={i} className="interview-q-item">
                  <div className="q-text">Q{i + 1}. {q.question}</div>
                  {q.topic && <div className="q-meta">Topic: {q.topic}</div>}
                </div>
              ))}
            </>
          )}

          {/* Project-specific */}
          {(result.projectQuestions || []).length > 0 && (
            <>
              <div className="interview-section-title">🗂️ Project-Specific Questions</div>
              {result.projectQuestions.map((q, i) => (
                <div key={i} className="interview-q-item">
                  <div className="q-text">Q{i + 1}. {q.question}</div>
                  {q.project && <div className="q-meta">Project: {q.project}</div>}
                </div>
              ))}
            </>
          )}

          {/* STAR examples */}
          {(result.starExamples || []).length > 0 && (
            <>
              <div className="interview-section-title">⭐ STAR Answer Frameworks</div>
              {result.starExamples.map((ex, i) => (
                <div key={i} className="interview-star-item">
                  <div className="star-situation">{ex.situation}</div>
                  <div className="star-answer">{ex.suggestedAnswer}</div>
                </div>
              ))}
            </>
          )}

          {/* Areas to prep */}
          {(result.areasToPrep || []).length > 0 && (
            <>
              <div className="interview-section-title">📚 Areas to Strengthen</div>
              <div className="interview-strength-chips">
                {result.areasToPrep.map((a, i) => <span key={i} className="prep-area-chip">{a}</span>)}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}


// ──────────────────────────────────────────────
// Sub-Panel: Experience Quantifier
// ──────────────────────────────────────────────
function QuantifierPanel({ formData, onApplyBullet }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const allBullets = (formData?.experience || []).flatMap((e) =>
    (e.achievements?.points || []).filter(Boolean)
  );

  const run = useCallback(async () => {
    if (!allBullets.length) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const res = await API.post("/api/ai-assistant/quantify", { bullets: allBullets.slice(0, 15) });
      setResult(res.data.suggestions || []);
    } catch {
      setError("Failed to quantify. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [allBullets]);

  return (
    <div className="ai-panel-card">
      <h3><span>📊</span> Experience Quantifier</h3>
      <p className="card-desc">
        AI identifies where to add measurable impact to your experience bullet points ({allBullets.length} bullets found).
      </p>

      {allBullets.length === 0 && (
        <div className="ai-error-banner">ℹ️ Add experience bullet points to use this feature.</div>
      )}

      <button className="ai-generate-btn" onClick={run} disabled={loading || allBullets.length === 0}>
        {loading ? <span className="btn-spinner" /> : "📈"}
        {loading ? "Analyzing bullets…" : "Quantify My Bullets"}
      </button>

      {error && <div className="ai-error-banner">⚠️ {error}</div>}

      {result && (
        <div className="ai-results-box" style={{ marginTop: 16 }}>
          <div className="ai-results-header">
            <span>{result.length} Suggestions</span>
          </div>
          {result.map((item, i) => (
            <div key={i} className="quant-item">
              <div className="quant-original">Original: "{item.original}"</div>
              <div className="quant-improved">✦ {item.improved}</div>
              <span className="quant-hint">💡 {item.hint}</span>
              <br />
              <button
                className="quant-apply-btn"
                onClick={() => { navigator.clipboard.writeText(item.improved); }}
              >
                📋 Copy improved version
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


// ──────────────────────────────────────────────
// Main AI Hub Component
// ──────────────────────────────────────────────
const TABS = [
  { id: "keywords",   label: "Keywords",    icon: "🎯" },
  { id: "tone",       label: "Tone",        icon: "🎭" },
  { id: "quantifier", label: "Quantifier",  icon: "📊" },
  { id: "writing",    label: "Quality",     icon: "✍️" },
  { id: "interview",  label: "Interview",   icon: "🎤" },
];

const AiAssistantHub = ({ formData }) => {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("keywords");

  return (
    <>
      {/* Floating Action Button */}
      <button className="ai-hub-fab" onClick={() => setOpen(true)} aria-label="Open AI Assistant">
        <span className="fab-icon">✨</span>
        AI Assistant
        <span className="fab-pulse" />
      </button>

      {/* Drawer + Overlay */}
      {open && (
        <>
          <div className="ai-hub-overlay" onClick={() => setOpen(false)} />
          <div className="ai-hub-drawer" role="dialog" aria-label="AI Writing Assistant">
            {/* Header */}
            <div className="ai-hub-header">
              <div className="ai-hub-header-title">
                <span className="hub-icon">🤖</span>
                <div>
                  <h2>AI Writing Assistant</h2>
                  <p>Powered by Gemini · 5 advanced tools</p>
                </div>
              </div>
              <button className="ai-hub-close-btn" onClick={() => setOpen(false)} aria-label="Close">✕</button>
            </div>

            {/* Tabs */}
            <div className="ai-hub-tabs">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  className={`ai-tab-btn ${activeTab === tab.id ? "active" : ""}`}
                  onClick={() => setActiveTab(tab.id)}
                >
                  <span className="tab-icon">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="ai-hub-content">
              {activeTab === "keywords"   && <KeywordMatcherPanel  formData={formData} />}
              {activeTab === "tone"       && <ToneAdjusterPanel    formData={formData} />}
              {activeTab === "quantifier" && <QuantifierPanel       formData={formData} />}
              {activeTab === "writing"    && <WritingQualityChecker formData={formData} />}
              {activeTab === "interview"  && <InterviewPrepPanel    formData={formData} />}
            </div>
          </div>
        </>
      )}
    </>
  );
};

export default AiAssistantHub;
