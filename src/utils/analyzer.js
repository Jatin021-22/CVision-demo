// ─── ATS Keywords by Category ───────────────────────────────────────────────
export const KEYWORD_CATEGORIES = {
  technical: {
    label: "Technical Skills",
    icon: "⚙️",
    weight: 25,
    keywords: [
      "javascript","typescript","python","java","c++","c#","go","rust","swift",
      "kotlin","react","angular","vue","node","express","django","flask","spring",
      "sql","nosql","mongodb","postgresql","mysql","redis","docker","kubernetes",
      "aws","azure","gcp","git","ci/cd","restful","graphql","microservices",
      "machine learning","deep learning","tensorflow","pytorch","data science",
      "html","css","sass","webpack","api","linux","agile","devops","terraform",
    ],
  },
  softSkills: {
    label: "Soft Skills",
    icon: "🤝",
    weight: 15,
    keywords: [
      "leadership","communication","teamwork","problem-solving","analytical",
      "critical thinking","collaboration","adaptability","creativity","initiative",
      "time management","attention to detail","project management","strategic",
      "mentoring","negotiation","presentation","stakeholder","cross-functional",
    ],
  },
  action: {
    label: "Action Verbs",
    icon: "⚡",
    weight: 20,
    keywords: [
      "developed","designed","implemented","led","managed","created","built",
      "optimized","improved","achieved","delivered","launched","engineered",
      "architected","collaborated","mentored","analyzed","increased","reduced",
      "deployed","automated","migrated","integrated","maintained","coordinated",
      "spearheaded","established","streamlined","accelerated","transformed",
    ],
  },
  education: {
    label: "Education",
    icon: "🎓",
    weight: 15,
    keywords: [
      "bachelor","master","phd","degree","university","college","gpa","cgpa",
      "certification","certified","coursework","diploma","graduate","undergraduate",
      "b.tech","m.tech","b.e","m.e","b.sc","m.sc","mba","bca","mca",
    ],
  },
  experience: {
    label: "Experience Markers",
    icon: "💼",
    weight: 15,
    keywords: [
      "years","experience","intern","internship","full-time","part-time",
      "contract","freelance","remote","hybrid","senior","junior","mid-level",
      "associate","principal","architect","engineer","developer","analyst",
      "consultant","specialist","manager","director","lead","staff",
    ],
  },
  metrics: {
    label: "Quantified Impact",
    icon: "📊",
    weight: 10,
    keywords: [
      "%","percent","million","billion","$","revenue","growth","users","clients",
      "team","projects","reduced","increased","saved","generated","processed",
    ],
  },
};

// ─── Section Checklist ───────────────────────────────────────────────────────
export const RESUME_SECTIONS = [
  { id: "contact",    label: "Contact Info",      patterns: ["email","phone","linkedin","github","address","@"], weight: 8 },
  { id: "summary",    label: "Professional Summary", patterns: ["summary","objective","profile","about","overview"], weight: 7 },
  { id: "experience", label: "Work Experience",   patterns: ["experience","employment","work history","career","professional"], weight: 15 },
  { id: "education",  label: "Education",         patterns: ["education","academic","qualification","degree","university","college"], weight: 10 },
  { id: "skills",     label: "Skills Section",    patterns: ["skills","technologies","tools","competencies","expertise","proficiencies"], weight: 10 },
  { id: "projects",   label: "Projects",          patterns: ["project","portfolio","case study","built","developed"], weight: 8 },
  { id: "achievements", label: "Achievements",   patterns: ["achievement","award","honor","recognition","certification","certified"], weight: 7 },
];

// ─── Core Analyzer ───────────────────────────────────────────────────────────
export function analyzeResume(text) {
  const lower = text.toLowerCase();
  const words  = lower.split(/\s+/);
  const wordCount = words.length;

  // 1. Keyword scoring per category
  const categoryScores = {};
  let totalKeywordScore = 0;

  for (const [key, cat] of Object.entries(KEYWORD_CATEGORIES)) {
    const found   = cat.keywords.filter(kw => lower.includes(kw));
    const ratio   = Math.min(found.length / Math.max(cat.keywords.length * 0.25, 1), 1);
    const score   = Math.round(ratio * cat.weight);
    categoryScores[key] = { found, total: cat.keywords.length, score, maxScore: cat.weight, label: cat.label, icon: cat.icon };
    totalKeywordScore += score;
  }

  // 2. Section detection
  const sectionResults = RESUME_SECTIONS.map(sec => {
    const present = sec.patterns.some(p => lower.includes(p));
    return { ...sec, present };
  });
  const sectionScore = sectionResults
    .filter(s => s.present)
    .reduce((acc, s) => acc + s.weight, 0);
  const maxSectionScore = RESUME_SECTIONS.reduce((a, s) => a + s.weight, 0);

  // 3. Length score (ideal: 300–700 words)
  let lengthScore = 0;
  if (wordCount >= 300 && wordCount <= 700) lengthScore = 5;
  else if (wordCount >= 150 && wordCount < 300) lengthScore = 3;
  else if (wordCount > 700 && wordCount <= 1000) lengthScore = 3;
  else if (wordCount > 1000) lengthScore = 1;

  // 4. Email / phone present bonus
  const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text);
  const hasPhone = /(\+?\d[\d\s\-().]{7,}\d)/.test(text);
  const contactBonus = (hasEmail ? 2 : 0) + (hasPhone ? 1 : 0);

  // 5. Bullets / structure
  const bulletLines  = (text.match(/^[\s]*[•\-\*►▪◦→]\s/gm) || []).length;
  const bulletScore  = Math.min(bulletLines / 8, 1) * 3;

  // 6. Total ATS score
  const rawScore = totalKeywordScore + (sectionScore / maxSectionScore) * 20 + lengthScore + contactBonus + bulletScore;
  const atsScore = Math.min(Math.round(rawScore), 100);

  // 7. Grade
  let grade, gradeColor;
  if (atsScore >= 85) { grade = "Excellent"; gradeColor = "#22c55e"; }
  else if (atsScore >= 70) { grade = "Good"; gradeColor = "#84cc16"; }
  else if (atsScore >= 55) { grade = "Average"; gradeColor = "#f59e0b"; }
  else if (atsScore >= 40) { grade = "Below Average"; gradeColor = "#f97316"; }
  else { grade = "Needs Work"; gradeColor = "#ef4444"; }

  // 8. Suggestions
  const suggestions = buildSuggestions({
    categoryScores, sectionResults, wordCount, hasEmail, hasPhone, bulletLines, atsScore,
  });

  return {
    atsScore, grade, gradeColor,
    wordCount,
    categoryScores,
    sectionResults,
    suggestions,
    hasEmail, hasPhone,
    bulletLines,
  };
}

// ─── Suggestion Engine ────────────────────────────────────────────────────────
function buildSuggestions({ categoryScores, sectionResults, wordCount, hasEmail, hasPhone, bulletLines, atsScore }) {
  const suggestions = [];

  // Sections missing
  sectionResults.filter(s => !s.present).forEach(s => {
    suggestions.push({
      type: "error",
      category: "Structure",
      title: `Missing: ${s.label}`,
      detail: `Add a clearly labeled "${s.label}" section. ATS parsers rely on recognizable headings.`,
      impact: "High",
    });
  });

  // Keyword gaps
  for (const [, cat] of Object.entries(categoryScores)) {
    const ratio = cat.score / cat.maxScore;
    if (ratio < 0.35 && cat.maxScore >= 15) {
      const missing = Object.values(KEYWORD_CATEGORIES)
        .find(c => c.label === cat.label)
        ?.keywords.filter(k => !cat.found.includes(k))
        .slice(0, 5) || [];
      suggestions.push({
        type: "warning",
        category: cat.label,
        title: `Low ${cat.label} density`,
        detail: `Consider adding relevant terms like: ${missing.join(", ")}.`,
        impact: "Medium",
      });
    }
  }

  // Contact info
  if (!hasEmail) suggestions.push({ type: "error", category: "Contact", title: "No email detected", detail: "Include a professional email address at the top of your resume.", impact: "High" });
  if (!hasPhone) suggestions.push({ type: "warning", category: "Contact", title: "No phone number detected", detail: "Recruiters often prefer direct contact. Add a phone number.", impact: "Medium" });

  // Word count
  if (wordCount < 200) suggestions.push({ type: "error", category: "Content", title: "Resume too short", detail: `Only ${wordCount} words found. Aim for 300–600 words for best ATS performance.`, impact: "High" });
  if (wordCount > 1000) suggestions.push({ type: "warning", category: "Content", title: "Resume may be too long", detail: `${wordCount} words detected. Consider condensing to 1–2 pages (under 800 words).`, impact: "Medium" });

  // Bullets
  if (bulletLines < 5) suggestions.push({ type: "tip", category: "Format", title: "Use more bullet points", detail: "Bullet points improve ATS readability. Each job role should have 3–5 impact-driven bullets.", impact: "Medium" });

  // Quantification
  if (categoryScores.metrics?.found.length < 2) suggestions.push({ type: "tip", category: "Impact", title: "Add quantified achievements", detail: 'Use numbers to prove impact: "Reduced load time by 40%", "Led team of 8 engineers".', impact: "High" });

  // Positive if score is high
  if (atsScore >= 80) suggestions.push({ type: "success", category: "Overall", title: "Strong ATS Compatibility", detail: "Your resume is well-optimized for Applicant Tracking Systems. Keep tailoring for each job description.", impact: "Info" });

  return suggestions;
}
