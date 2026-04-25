import "dotenv/config";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

function getModel() {
  return genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    generationConfig: { responseMimeType: "application/json" },
  });
}

// ─────────────────────────────────────────────
// 1. BULLET POINT SUGGESTER
// ─────────────────────────────────────────────
export const suggestBullets = async (req, res) => {
  try {
    const { position, company, existingPoints = [] } = req.body;
    if (!position) return res.status(400).json({ error: "position is required" });

    const model = getModel();
    const prompt = `
You are an expert resume writer. Generate 5 strong, concise, achievement-oriented resume bullet points for the role below.

Role: "${position}"${company ? ` at "${company}"` : ""}
${existingPoints.length ? `Existing bullets (avoid repeating): ${existingPoints.join(" | ")}` : ""}

Rules:
- Start each bullet with a strong action verb (e.g., Led, Developed, Optimized, Reduced, Increased)
- Include quantifiable impact where plausible (%, $, time saved, team size, etc.)
- Be concise (max 20 words each)
- No vague phrases like "responsible for" or "helped with"
- Return JSON: { "bullets": ["...", "...", "...", "...", "..."] }
`;
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    res.json({ bullets: parsed.bullets || [] });
  } catch (err) {
    console.error("suggestBullets error:", err);
    res.status(500).json({ error: "Failed to generate bullet points" });
  }
};

// ─────────────────────────────────────────────
// 2. TONE ADJUSTER
// ─────────────────────────────────────────────
export const adjustTone = async (req, res) => {
  try {
    const { text, tone, section = "summary" } = req.body;
    if (!text || !tone) return res.status(400).json({ error: "text and tone are required" });

    const toneDescriptions = {
      executive: "senior executive, authoritative, results-driven, strategic, confident",
      concise: "brief, punchy, impactful — max 2-3 sentences, no fluff",
      academic: "formal, scholarly, precise, detailed, third-person optional",
      creative: "engaging, personality-driven, memorable, slightly informal",
      technical: "technical, precise, jargon-appropriate, metrics-focused",
      entry_level: "enthusiastic, growth-oriented, highlight potential and willingness to learn",
    };

    const model = getModel();
    const prompt = `
You are a professional resume editor. Rewrite the following resume ${section} in a "${tone}" tone.

Tone description: ${toneDescriptions[tone] || tone}

Original text:
"${text}"

Rules:
- Preserve all factual information (names, dates, titles, metrics)
- Do NOT add invented facts or metrics
- Return JSON: { "rewritten": "..." }
`;
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    res.json({ rewritten: parsed.rewritten || "" });
  } catch (err) {
    console.error("adjustTone error:", err);
    res.status(500).json({ error: "Failed to adjust tone" });
  }
};

// ─────────────────────────────────────────────
// 3. KEYWORD MATCHER / SKILL GAP ANALYZER
// ─────────────────────────────────────────────
export const matchKeywords = async (req, res) => {
  try {
    const { jobDescription, cvText } = req.body;
    if (!jobDescription || !cvText) {
      return res.status(400).json({ error: "jobDescription and cvText are required" });
    }

    const model = getModel();
    const prompt = `
You are an ATS (Applicant Tracking System) and resume expert.

Analyze the job description against the candidate's CV text and return a structured analysis.

Job Description:
"""
${jobDescription}
"""

CV Text:
"""
${cvText}
"""

Return JSON with this exact structure:
{
  "matchScore": <number 0-100>,
  "matchedKeywords": ["keyword1", "keyword2", ...],
  "missingKeywords": ["keyword1", "keyword2", ...],
  "criticalMissing": ["must-have keywords missing"],
  "suggestions": ["actionable tip 1", "actionable tip 2", ...],
  "summary": "1-2 sentence overall assessment"
}

Rules:
- matchScore: realistic ATS compatibility percentage
- matchedKeywords: important words/skills from JD present in CV
- missingKeywords: important JD keywords not found in CV
- criticalMissing: keywords marked as required/essential in the JD that are absent
- suggestions: specific, actionable improvements (max 5)
`;
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    res.json(parsed);
  } catch (err) {
    console.error("matchKeywords error:", err);
    res.status(500).json({ error: "Failed to analyze keywords" });
  }
};

// ─────────────────────────────────────────────
// 4. EXPERIENCE QUANTIFIER
// ─────────────────────────────────────────────
export const quantifyExperience = async (req, res) => {
  try {
    const { bullets = [] } = req.body;
    if (!bullets.length) return res.status(400).json({ error: "bullets array is required" });

    const model = getModel();
    const prompt = `
You are a resume expert specializing in quantifying achievements.

Analyze each bullet point and suggest how to add measurable impact or metrics.

Bullets:
${bullets.map((b, i) => `${i + 1}. "${b}"`).join("\n")}

Return JSON:
{
  "suggestions": [
    {
      "original": "original bullet text",
      "improved": "improved bullet with metrics",
      "hint": "short explanation of the change (e.g., 'Added team size + time metric')"
    }
  ]
}

Rules:
- Only suggest plausible, realistic metrics (use placeholders like [X%], [N users], [$Xk] if unknown)
- If a bullet already has strong metrics, note it as "already quantified"
- Keep every bullet under 22 words
`;
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    res.json({ suggestions: parsed.suggestions || [] });
  } catch (err) {
    console.error("quantifyExperience error:", err);
    res.status(500).json({ error: "Failed to quantify experience" });
  }
};

// ─────────────────────────────────────────────
// 5. INTERVIEW PREP GENERATOR
// ─────────────────────────────────────────────
export const generateInterviewPrep = async (req, res) => {
  try {
    const { cvData } = req.body;
    if (!cvData) return res.status(400).json({ error: "cvData is required" });

    const { generalInfo, experience = [], projects = [], skills = [], summary } = cvData;

    const model = getModel();
    const prompt = `
You are a senior technical interviewer and career coach.

Based on this candidate's resume data, generate a targeted interview preparation guide.

Candidate:
- Name: ${generalInfo?.name || "Candidate"}
- Title: ${generalInfo?.title || "Professional"}
- Summary: ${summary?.summary || "N/A"}
- Experience: ${experience.map(e => `${e.position} at ${e.company}`).join(", ") || "N/A"}
- Projects: ${projects.map(p => p.title).join(", ") || "N/A"}
- Skills: ${skills.map(s => s.skill).join(", ") || "N/A"}

Generate a JSON response:
{
  "behavioralQuestions": [
    { "question": "...", "tip": "brief answer strategy tip" }
  ],
  "technicalQuestions": [
    { "question": "...", "topic": "related skill/technology" }
  ],
  "projectQuestions": [
    { "question": "...", "project": "which project it targets" }
  ],
  "starExamples": [
    { "situation": "scenario from their experience", "suggestedAnswer": "how to frame it using STAR method" }
  ],
  "keyStrengths": ["strength1", "strength2", "strength3"],
  "areasToPrep": ["area1", "area2"]
}

Rules:
- Generate 3-4 behavioral questions using STAR method
- Generate 4-5 technical questions based on their actual listed skills
- Generate 2-3 project-specific questions
- Provide 2 STAR example frameworks from their real experience
- Be specific to THIS candidate, not generic
`;
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    res.json(parsed);
  } catch (err) {
    console.error("generateInterviewPrep error:", err);
    res.status(500).json({ error: "Failed to generate interview prep" });
  }
};

// ─────────────────────────────────────────────
// 6. COVER LETTER GENERATOR
// ─────────────────────────────────────────────
export const generateCoverLetter = async (req, res) => {
  try {
    const { cvData, targetRole, targetCompany, tone = "professional", hiringManagerName = "" } = req.body;
    if (!cvData || !targetRole) return res.status(400).json({ error: "cvData and targetRole are required" });

    const { generalInfo, experience = [], skills = [], summary } = cvData;

    const model = getModel();
    const prompt = `
You are a professional cover letter writer.

Write a compelling, personalized cover letter based on the candidate's CV data.

Candidate:
- Name: ${generalInfo?.name || "Candidate"}
- Email: ${generalInfo?.email || ""}
- Phone: ${generalInfo?.phone || ""}
- Current Title: ${generalInfo?.title || ""}
- Summary: ${summary?.summary || ""}
- Key Skills: ${skills.slice(0, 10).map(s => s.skill).join(", ")}
- Recent Experience: ${experience.slice(0, 2).map(e => `${e.position} at ${e.company}`).join("; ")}

Target:
- Role: ${targetRole}
- Company: ${targetCompany || "the company"}
- Hiring Manager: ${hiringManagerName || "Hiring Manager"}
- Tone: ${tone}

Return JSON:
{
  "subject": "Email subject line",
  "opening": "Opening paragraph (2-3 sentences)",
  "body": "Main body paragraphs (3-4 paragraphs showing fit, achievements, motivation)",
  "closing": "Closing paragraph with call to action",
  "signature": "Professional sign-off"
}

Rules:
- Be specific to THIS candidate's actual experience
- Do NOT invent facts not in the CV
- Match the requested tone (${tone})
- Total letter should be ~300-400 words
- Use strong action verbs and quantified achievements where possible
`;
    const result = await model.generateContent(prompt);
    const parsed = JSON.parse(result.response.text());
    res.json(parsed);
  } catch (err) {
    console.error("generateCoverLetter error:", err);
    res.status(500).json({ error: "Failed to generate cover letter" });
  }
};

// ─────────────────────────────────────────────
// 7. DOCX EXPORT
// ─────────────────────────────────────────────
export const exportDocx = async (req, res) => {
  try {
    const { formData, cvName = "resume" } = req.body;
    if (!formData) return res.status(400).json({ error: "formData is required" });

    const { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer, BorderStyle, TableRow, TableCell, Table, WidthType } = await import("docx");

    const { generalInfo = {}, summary = {}, experience = [], education = [], skills = [], projects = [], languages = [], hobbies = [] } = formData;

    const makeHeading = (text) => new Paragraph({
      text,
      heading: HeadingLevel.HEADING_2,
      spacing: { before: 240, after: 120 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "2563eb" } }
    });

    const makeParagraph = (text, bold = false, color = "000000") => new Paragraph({
      children: [new TextRun({ text: text || "", bold, color })],
      spacing: { after: 80 },
    });

    const makeSection = (items) => items.filter(Boolean);

    const children = [
      // Header
      new Paragraph({ children: [new TextRun({ text: generalInfo.name || "", bold: true, size: 48, color: "1f2937" })], alignment: AlignmentType.CENTER }),
      new Paragraph({ children: [new TextRun({ text: generalInfo.title || "", size: 26, color: "2563eb" })], alignment: AlignmentType.CENTER }),
      new Paragraph({
        children: [
          new TextRun({ text: [generalInfo.email, generalInfo.phone, generalInfo.location].filter(Boolean).join("  |  "), size: 20, color: "374151" })
        ],
        alignment: AlignmentType.CENTER,
        spacing: { after: 200 }
      }),
    ];

    // Summary
    if (summary?.summary) {
      children.push(makeHeading("Professional Summary"));
      children.push(makeParagraph(summary.summary));
    }

    // Experience
    if (experience.length > 0) {
      children.push(makeHeading("Work Experience"));
      experience.forEach(e => {
        children.push(makeParagraph(`${e.position} | ${e.company}`, true, "1f2937"));
        if (e.startDate || e.endDate) children.push(makeParagraph(`${e.startDate || ""} – ${e.endDate || "Present"}`, false, "6b7280"));
        if (e.location) children.push(makeParagraph(e.location, false, "6b7280"));
        (e.achievements?.points || []).filter(Boolean).forEach(p => {
          children.push(new Paragraph({ children: [new TextRun({ text: `• ${p}`, size: 22 })], spacing: { after: 60 } }));
        });
      });
    }

    // Education
    if (education.length > 0) {
      children.push(makeHeading("Education"));
      education.forEach(e => {
        children.push(makeParagraph(`${e.degree} — ${e.school}`, true, "1f2937"));
        if (e.startDate || e.endDate) children.push(makeParagraph(`${e.startDate || ""} – ${e.endDate || "Present"}`, false, "6b7280"));
      });
    }

    // Skills
    if (skills.length > 0) {
      children.push(makeHeading("Skills"));
      const skillText = skills.map(s => s.skill).filter(Boolean).join(" • ");
      children.push(makeParagraph(skillText));
    }

    // Projects
    if (projects.length > 0) {
      children.push(makeHeading("Projects"));
      projects.forEach(p => {
        children.push(makeParagraph(p.title, true, "1f2937"));
        if (p.description) children.push(makeParagraph(p.description));
        if (p.skillsUsed?.length) children.push(makeParagraph(`Tech: ${p.skillsUsed.join(", ")}`, false, "6b7280"));
      });
    }

    // Languages
    if (languages.length > 0) {
      children.push(makeHeading("Languages"));
      languages.forEach(l => {
        if (l.language) children.push(makeParagraph(`${l.language}${l.proficiency ? ` — ${l.proficiency}` : ""}`));
      });
    }

    const doc = new Document({
      sections: [{ children }],
    });

    const buffer = await Packer.toBuffer(doc);
    res.setHeader("Content-Disposition", `attachment; filename="${cvName}.docx"`);
    res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    res.send(buffer);
  } catch (err) {
    console.error("exportDocx error:", err);
    res.status(500).json({ error: "Failed to export DOCX" });
  }
};
