import React, { useMemo, useState } from "react";

// ── Clichés and Passive Voice Database ──
const CLICHES = [
  "responsible for", "team player", "hard worker", "detail-oriented",
  "go-getter", "results-driven", "go the extra mile", "think outside the box",
  "synergy", "leverage", "passionate about", "motivated", "dynamic",
  "proactive", "self-starter", "multitasker", "fast-paced environment",
  "wear many hats", "best practices", "take ownership", "innovative",
  "cutting-edge", "proven track record", "strong work ethic",
  "excellent communication skills", "people person",
];

const PASSIVE_PATTERNS = [
  /\bwas (made|done|completed|created|built|developed|implemented|used|written|managed|handled|performed)\b/gi,
  /\bwere (made|done|completed|created|built|helped|implemented|used|managed)\b/gi,
  /\bbeen (responsible|tasked|assigned|expected)\b/gi,
  /\bwas responsible for\b/gi,
];

const WEAK_VERBS = ["helped", "worked on", "assisted with", "was involved in", "participated in", "contributed to"];

function analyzeText(text) {
  if (!text) return { cliches: [], passives: [], weakVerbs: [], score: 100, wordCount: 0 };

  const lower = text.toLowerCase();
  const words = text.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  const foundCliches = CLICHES.filter((c) => lower.includes(c));
  const passiveMatches = [];
  PASSIVE_PATTERNS.forEach((re) => {
    const matches = text.match(re);
    if (matches) passiveMatches.push(...matches);
  });
  const foundWeak = WEAK_VERBS.filter((v) => lower.includes(v));

  const deductions = foundCliches.length * 8 + passiveMatches.length * 6 + foundWeak.length * 5;
  const score = Math.max(0, 100 - deductions);

  return { cliches: foundCliches, passives: [...new Set(passiveMatches)], weakVerbs: foundWeak, score, wordCount };
}

function ScoreMeter({ score }) {
  const color = score >= 80 ? "#10b981" : score >= 55 ? "#f59e0b" : "#ef4444";
  const label = score >= 80 ? "Strong ✓" : score >= 55 ? "Needs Work" : "Weak ✗";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
      <div style={{
        width: 64, height: 64, borderRadius: "50%",
        border: `4px solid ${color}`,
        display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
        fontSize: 18, fontWeight: 800, color,
      }}>
        {score}
      </div>
      <div>
        <div style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>Writing Quality</div>
        <div style={{ fontSize: 13, color }}>{label}</div>
      </div>
    </div>
  );
}

function IssueChip({ text, type }) {
  const colors = {
    cliche:  { bg: "#fef3c7", border: "#fcd34d", text: "#92400e" },
    passive: { bg: "#fee2e2", border: "#fca5a5", text: "#b91c1c" },
    weak:    { bg: "#ede9fe", border: "#c4b5fd", text: "#5b21b6" },
  };
  const c = colors[type] || colors.cliche;
  return (
    <span style={{
      display: "inline-block", padding: "3px 10px",
      background: c.bg, border: `1px solid ${c.border}`,
      borderRadius: 20, fontSize: 12, color: c.text, fontWeight: 500,
      margin: "2px 3px",
    }}>
      "{text}"
    </span>
  );
}

const WritingQualityChecker = ({ formData }) => {
  const [expanded, setExpanded] = useState(false);

  const allText = useMemo(() => {
    const parts = [];
    if (formData?.summary?.summary) parts.push(formData.summary.summary);
    (formData?.experience || []).forEach((e) => {
      (e.achievements?.points || []).forEach((p) => p && parts.push(p));
    });
    return parts.join(". ");
  }, [formData]);

  const analysis = useMemo(() => analyzeText(allText), [allText]);

  if (!allText.trim()) {
    return (
      <div className="ai-panel-card">
        <h3>✍️ Writing Quality</h3>
        <p className="card-desc">Add a summary or experience bullets to analyze writing quality.</p>
      </div>
    );
  }

  return (
    <div className="ai-panel-card">
      <h3>✍️ Writing Quality Checker</h3>
      <p className="card-desc">
        Detects clichés, passive voice, and weak verbs in your CV. Analyzed {analysis.wordCount} words.
      </p>

      <ScoreMeter score={analysis.score} />

      {analysis.cliches.length === 0 && analysis.passives.length === 0 && analysis.weakVerbs.length === 0 ? (
        <div style={{ padding: "12px 16px", background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, color: "#166534", fontSize: 14 }}>
          ✨ Excellent! No major writing issues found.
        </div>
      ) : (
        <>
          {analysis.cliches.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#92400e", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                ⚠️ Clichés ({analysis.cliches.length})
              </div>
              {analysis.cliches.map((c) => <IssueChip key={c} text={c} type="cliche" />)}
            </div>
          )}
          {analysis.passives.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#b91c1c", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                ✗ Passive Voice ({analysis.passives.length})
              </div>
              {analysis.passives.map((p) => <IssueChip key={p} text={p} type="passive" />)}
            </div>
          )}
          {analysis.weakVerbs.length > 0 && (
            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#5b21b6", marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.4px" }}>
                ⚡ Weak Verbs ({analysis.weakVerbs.length})
              </div>
              {analysis.weakVerbs.map((v) => <IssueChip key={v} text={v} type="weak" />)}
            </div>
          )}

          <div style={{ fontSize: 12, color: "#6b7280", marginTop: 8, padding: "10px 12px", background: "rgba(0,0,0,0.04)", borderRadius: 8 }}>
            💡 <strong>Tip:</strong> Replace with strong action verbs: Built, Designed, Led, Reduced, Increased, Delivered, Automated, Optimized.
          </div>
        </>
      )}
    </div>
  );
};

export default WritingQualityChecker;
