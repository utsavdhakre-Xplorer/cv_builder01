import React, { useState, useCallback, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { pdf } from "@react-pdf/renderer";
import { Page, Text, View, Document, StyleSheet, Font } from "@react-pdf/renderer";
import API from "../api";
import "../../src/styles/pages styles/CoverLetter.css";

// ── PDF Document ──
const clStyles = StyleSheet.create({
  page: { padding: 60, fontFamily: "Helvetica", fontSize: 11, lineHeight: 1.6, color: "#1f2937" },
  name: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#1f2937", marginBottom: 2 },
  title: { fontSize: 13, color: "#2563eb", marginBottom: 14 },
  contact: { fontSize: 10, color: "#6b7280", marginBottom: 28, borderBottom: "1pt solid #e5e7eb", paddingBottom: 14 },
  date: { marginBottom: 14, color: "#374151" },
  greeting: { marginBottom: 14, fontFamily: "Helvetica-Bold" },
  section: { marginBottom: 12 },
  closing: { marginTop: 16 },
  signature: { marginTop: 24, fontFamily: "Helvetica-Bold" },
});

const CoverLetterPDF = ({ letter, formData, targetRole, targetCompany }) => {
  const { generalInfo = {} } = formData || {};
  return (
    <Document>
      <Page size="A4" style={clStyles.page}>
        <Text style={clStyles.name}>{generalInfo.name || ""}</Text>
        <Text style={clStyles.title}>{generalInfo.title || ""}</Text>
        <Text style={clStyles.contact}>
          {[generalInfo.email, generalInfo.phone, generalInfo.location].filter(Boolean).join("  •  ")}
        </Text>
        <Text style={clStyles.date}>{new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</Text>
        <Text style={clStyles.greeting}>
          Dear {letter?.hiringManagerName || "Hiring Manager"},
        </Text>
        <View style={clStyles.section}><Text>{letter?.opening || ""}</Text></View>
        <View style={clStyles.section}><Text>{letter?.body || ""}</Text></View>
        <View style={clStyles.closing}><Text>{letter?.closing || ""}</Text></View>
        <Text style={clStyles.signature}>{letter?.signature || generalInfo.name || ""}</Text>
      </Page>
    </Document>
  );
};

// ── Main Page ──
const TONES = ["professional", "enthusiastic", "formal", "concise", "creative"];

const CoverLetterBuilder = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cvId = searchParams.get('id');

  const [formData, setFormData] = useState(null);
  const [targetRole, setTargetRole] = useState("");
  const [targetCompany, setTargetCompany] = useState("");
  const [hiringManager, setHiringManager] = useState("");
  const [tone, setTone] = useState("professional");
  const [loading, setLoading] = useState(false);
  const [letter, setLetter] = useState(null);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (cvId) {
      API.get(`/api/cv/${cvId}`)
        .then((res) => {
          if (res.data && res.data.formData) {
            setFormData(res.data.formData);
          }
        })
        .catch(() => setError("Failed to load CV data."));
    }
  }, [cvId]);

  const generate = useCallback(async () => {
    if (!targetRole.trim()) { setError("Please enter the target role."); return; }
    setLoading(true);
    setError("");
    setLetter(null);
    try {
      const res = await API.post("/api/ai-assistant/cover-letter", {
        cvData: formData,
        targetRole,
        targetCompany,
        hiringManagerName: hiringManager,
        tone,
      });
      setLetter({ ...res.data, hiringManagerName: hiringManager });
    } catch {
      setError("Failed to generate. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [targetRole, targetCompany, hiringManager, tone, formData]);

  const downloadPDF = async () => {
    setDownloading(true);
    try {
      const blob = await pdf(
        <CoverLetterPDF letter={letter} formData={formData} targetRole={targetRole} targetCompany={targetCompany} />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `cover-letter-${targetRole.replace(/\s+/g, "-").toLowerCase()}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Failed to generate PDF.");
    } finally {
      setDownloading(false);
    }
  };

  const copyText = () => {
    if (!letter) return;
    const text = [
      `Dear ${letter.hiringManagerName || "Hiring Manager"},\n`,
      letter.opening,
      letter.body,
      letter.closing,
      letter.signature || formData?.generalInfo?.name || "",
    ].join("\n\n");
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="cl-page">
      <div className="cl-header">
        <button className="cl-back-btn" onClick={() => navigate(-1)}>← Back</button>
        <div className="cl-header-title">
          <h1>📄 Cover Letter Builder</h1>
          <p>AI-powered, matched to your CV</p>
        </div>
      </div>

      <div className="cl-layout">
        {/* Left: Form */}
        <div className="cl-form-panel">
          <div className="cl-form-card">
            <h3>Target Position</h3>
            <label>Role / Job Title *</label>
            <input
              type="text"
              placeholder="e.g. Senior Frontend Developer"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            />
            <label>Company Name</label>
            <input
              type="text"
              placeholder="e.g. Google, Startup Inc."
              value={targetCompany}
              onChange={(e) => setTargetCompany(e.target.value)}
            />
            <label>Hiring Manager Name (Optional)</label>
            <input
              type="text"
              placeholder="e.g. Jane Smith"
              value={hiringManager}
              onChange={(e) => setHiringManager(e.target.value)}
            />

            <label>Tone</label>
            <div className="cl-tone-row">
              {TONES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`cl-tone-chip ${tone === t ? "active" : ""}`}
                  onClick={() => setTone(t)}
                >
                  {t.charAt(0).toUpperCase() + t.slice(1)}
                </button>
              ))}
            </div>

            <div className="cl-cv-info">
              <span>✓ Using CV data: <strong>{formData?.generalInfo?.name || "—"}</strong></span>
              <span>{(formData?.experience?.length || 0)} exp · {(formData?.skills?.length || 0)} skills</span>
            </div>

            {error && <div className="cl-error">⚠️ {error}</div>}

            <button className="cl-generate-btn" onClick={generate} disabled={loading}>
              {loading ? <><span className="cl-spinner" /> Generating…</> : "✨ Generate Cover Letter"}
            </button>
          </div>
        </div>

        {/* Right: Preview */}
        <div className="cl-preview-panel">
          {!letter && !loading && (
            <div className="cl-empty-state">
              <div className="cl-empty-icon">✉️</div>
              <h3>Your cover letter will appear here</h3>
              <p>Fill in the job details and click Generate</p>
            </div>
          )}
          {loading && (
            <div className="cl-empty-state">
              <div style={{ fontSize: 40 }}>⏳</div>
              <h3>Writing your cover letter…</h3>
              <p>Gemini AI is crafting a personalized letter based on your CV</p>
            </div>
          )}
          {letter && (
            <div className="cl-letter-preview">
              <div className="cl-letter-actions">
                <button className="cl-action-btn secondary" onClick={copyText}>📋 Copy Text</button>
                <button className="cl-action-btn primary" onClick={downloadPDF} disabled={downloading}>
                  {downloading ? "Generating PDF…" : "⬇️ Download PDF"}
                </button>
              </div>

              {letter.subject && (
                <div className="cl-subject">
                  <strong>Subject:</strong> {letter.subject}
                </div>
              )}

              <div className="cl-letter-body">
                <p><strong>Dear {letter.hiringManagerName || "Hiring Manager"},</strong></p>
                <p>{letter.opening}</p>
                <div style={{ whiteSpace: "pre-line" }}>{letter.body}</div>
                <p>{letter.closing}</p>
                <p><strong>{letter.signature || formData?.generalInfo?.name || ""}</strong></p>
              </div>

              <button className="cl-regenerate" onClick={generate}>↻ Regenerate</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CoverLetterBuilder;
