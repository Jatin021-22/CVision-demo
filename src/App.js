import React, { useState, useRef, useCallback, useEffect } from "react";
import { analyzeResume } from "./utils/analyzer";
import { extractTextFromFile, formatFileSize } from "./utils/fileReader";
import { downloadReport } from "./utils/reportGenerator";
import FeedbackModal from "./components/FeedbackModal";
import "./App.css";

// ─── Dark Mode Hook ───────────────────────────────────────────────────────────
function useDarkMode() {
  const [dark, setDark] = useState(() => {
    try { return localStorage.getItem("riq_theme") === "dark"; } catch { return false; }
  });
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    try { localStorage.setItem("riq_theme", dark ? "dark" : "light"); } catch {}
  }, [dark]);
  return [dark, setDark];
}

// ─── Score Ring ───────────────────────────────────────────────────────────────
function ScoreRing({ score, grade, gradeColor }) {
  const r = 58;
  const circ = 2 * Math.PI * r;
  const [animScore, setAnimScore] = useState(0);
  const [dash, setDash] = useState(circ);

  useEffect(() => {
    let start = null;
    const duration = 1400;
    const animate = (ts) => {
      if (!start) start = ts;
      const prog = Math.min((ts - start) / duration, 1);
      const ease = 1 - Math.pow(1 - prog, 4);
      setAnimScore(Math.round(ease * score));
      setDash(circ - ease * (score / 100) * circ);
      if (prog < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [score, circ]);

  return (
    <div className="score-ring-wrap">
      <svg width="148" height="148" viewBox="0 0 148 148">
        <defs>
          <filter id="glow-ring" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>
        <circle cx="74" cy="74" r={r} fill="none" stroke="var(--ring-track)" strokeWidth="10"/>
        <circle cx="74" cy="74" r={r} fill="none" stroke={gradeColor} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={dash} strokeLinecap="round"
          transform="rotate(-90 74 74)" filter="url(#glow-ring)"
          style={{ transition: "stroke-dashoffset 0.04s linear" }}/>
      </svg>
      <div className="score-ring-inner">
        <span className="score-number">{animScore}</span>
        <span className="score-max">/100</span>
        <span className="score-grade" style={{ color: gradeColor }}>{grade}</span>
      </div>
    </div>
  );
}

// ─── Animated Loading Screen ──────────────────────────────────────────────────
const LOAD_STEPS = [
  { label: "Reading document structure…",  pct: 15 },
  { label: "Extracting text content…",     pct: 30 },
  { label: "Scanning keyword density…",    pct: 52 },
  { label: "Detecting resume sections…",   pct: 68 },
  { label: "Calculating ATS score…",       pct: 82 },
  { label: "Generating suggestions…",      pct: 94 },
  { label: "Finalizing your report…",      pct: 100 },
];

function LoadingScreen() {
  const [step, setStep] = useState(0);
  const [pct, setPct]   = useState(0);

  useEffect(() => {
    let idx = 0;
    const tick = () => {
      if (idx >= LOAD_STEPS.length) return;
      setStep(idx);
      const target = LOAD_STEPS[idx].pct;
      let cur = idx === 0 ? 0 : LOAD_STEPS[idx - 1].pct;
      const interval = setInterval(() => {
        cur += 1; setPct(cur);
        if (cur >= target) { clearInterval(interval); idx++; setTimeout(tick, 280); }
      }, 16);
    };
    tick();
  }, []);

  return (
    <div className="loading-screen">
      <div className="loading-card glass">
        <div className="orb-container">
          <div className="orb-ring r1"/>
          <div className="orb-ring r2"/>
          <div className="orb-ring r3"/>
          <div className="orb-core">✦</div>
        </div>
        <h2 className="loading-title">Analyzing Resume</h2>
        <p className="loading-step-text">{LOAD_STEPS[Math.min(step, LOAD_STEPS.length - 1)].label}</p>
        <div className="loading-bar-wrap">
          <div className="loading-bar-track">
            <div className="loading-bar-fill" style={{ width: `${pct}%` }}/>
            <div className="loading-bar-shine" style={{ left: `${pct}%` }}/>
          </div>
          <span className="loading-pct">{pct}%</span>
        </div>
        <div className="loading-dots">
          <span/><span/><span/>
        </div>
      </div>
    </div>
  );
}

// ─── Category Bar ─────────────────────────────────────────────────────────────
function CategoryBar({ data, delay = 0 }) {
  const [width, setWidth] = useState(0);
  const pct = Math.min(Math.round((data.score / data.maxScore) * 100), 100);
  const color = pct >= 70 ? "#4ade80" : pct >= 40 ? "#fbbf24" : "#f87171";

  useEffect(() => {
    const t = setTimeout(() => setWidth(pct), 150 + delay);
    return () => clearTimeout(t);
  }, [pct, delay]);

  return (
    <div className="cat-bar-item glass-sm" style={{ animationDelay: `${delay}ms` }}>
      <div className="cat-bar-header">
        <span className="cat-icon">{data.icon}</span>
        <span className="cat-label">{data.label}</span>
        <span className="cat-count">{data.found.length} found</span>
      </div>
      <div className="cat-bar-track">
        <div className="cat-bar-fill" style={{ width: `${width}%`, background: color, boxShadow: `0 0 8px ${color}55` }}/>
      </div>
      <div className="cat-bar-footer">
        <span className="cat-found">{data.found.slice(0, 4).join(", ")}{data.found.length > 4 ? ` +${data.found.length - 4}` : ""}</span>
        <span className="cat-pct" style={{ color }}>{pct}%</span>
      </div>
    </div>
  );
}

// ─── Suggestion Card ──────────────────────────────────────────────────────────
const SUGGEST_META = {
  error:   { dot: "#ef4444", badge: "#fee2e2", badgeText: "#b91c1c", accent: "#ef4444" },
  warning: { dot: "#f59e0b", badge: "#fef3c7", badgeText: "#92400e", accent: "#f59e0b" },
  tip:     { dot: "#6366f1", badge: "#e0e7ff", badgeText: "#3730a3", accent: "#6366f1" },
  success: { dot: "#22c55e", badge: "#dcfce7", badgeText: "#166534", accent: "#22c55e" },
};

function SuggestionCard({ s, idx }) {
  const m = SUGGEST_META[s.type] || SUGGEST_META.tip;
  return (
    <div className="suggest-card glass-sm" style={{ borderLeftColor: m.accent, animationDelay: `${idx * 0.07}s` }}>
      <div className="suggest-dot" style={{ background: m.dot, boxShadow: `0 0 10px ${m.dot}80` }}/>
      <div className="suggest-body">
        <div className="suggest-top">
          <span className="suggest-title">{s.title}</span>
          <span className="suggest-badge" style={{ background: m.badge, color: m.badgeText }}>{s.impact}</span>
        </div>
        <p className="suggest-detail">{s.detail}</p>
        <span className="suggest-cat">{s.category}</span>
      </div>
    </div>
  );
}

// ─── Upload Zone ──────────────────────────────────────────────────────────────
function UploadZone({ onFile }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef();

  const handle = useCallback((file) => {
    if (file && (file.type === "application/pdf" || file.name.endsWith(".txt"))) onFile(file);
  }, [onFile]);

  return (
    <div
      className={`upload-zone glass ${drag ? "drag-over" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files[0]); }}
      onClick={() => inputRef.current.click()}
    >
      <input ref={inputRef} type="file" accept=".pdf,.txt" hidden onChange={(e) => handle(e.target.files[0])}/>
      <div className={`upload-icon-bg ${drag ? "active" : ""}`}/>
      <div className="upload-icon-wrap">
        <span className="upload-icon-main">{drag ? "📂" : "📄"}</span>
        <div className="upload-icon-ring"/>
      </div>
      <div className="upload-title">{drag ? "Release to analyze!" : "Drop your resume here"}</div>
      <div className="upload-sub">PDF or TXT · Max 5 MB · Instant analysis</div>
      <button className="upload-btn" type="button">
        Browse Files
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M5 12h14M12 5l7 7-7 7"/>
        </svg>
      </button>
    </div>
  );
}

// ─── History Panel ────────────────────────────────────────────────────────────
function HistoryPanel({ history, onSelect, onClear }) {
  if (!history.length) return null;
  return (
    <div className="history-panel glass">
      <div className="history-header">
        <span className="history-heading">⏱ Recent Analyses</span>
        <button onClick={onClear} className="history-clear">Clear all</button>
      </div>
      {history.map((h, i) => (
        <div key={i} className="history-item" onClick={() => onSelect(h)}>
          <div className="history-icon">📄</div>
          <div className="history-info">
            <div className="history-name">{h.fileName}</div>
            <div className="history-date">{new Date(h.ts).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</div>
          </div>
          <div className="history-score" style={{ color: h.result.gradeColor }}>
            {h.result.atsScore}<span>/100</span>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Dark Mode Toggle ─────────────────────────────────────────────────────────
function DarkToggle({ dark, setDark }) {
  return (
    <button className={`dark-toggle ${dark ? "on" : ""}`} onClick={() => setDark(d => !d)} aria-label="Toggle dark mode">
      <span className="dt-track">
        <span className="dt-thumb">
          <span className="dt-icon">{dark ? "🌙" : "☀️"}</span>
        </span>
      </span>
    </button>
  );
}

// ─── Stat Pill ────────────────────────────────────────────────────────────────
function StatPill({ icon, label, value }) {
  return (
    <div className="stat-pill glass-sm">
      <span className="sp-icon">{icon}</span>
      <div><div className="sp-val">{value}</div><div className="sp-label">{label}</div></div>
    </div>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────
function LandingPage({ onStart, history, onSelectHistory, onClearHistory }) {
  const uploadRef = useRef();

  const scrollToUpload = () => {
    uploadRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const FEATURES = [
    { icon: "🎯", title: "ATS Score 0–100", desc: "Instant compatibility rating across keyword density, structure, format, and contact info." },
    { icon: "🔍", title: "Keyword Scanner", desc: "150+ keywords checked across 6 categories: technical, soft skills, action verbs, and more." },
    { icon: "📋", title: "Section Audit", desc: "Verifies all 7 critical resume sections are present with headings ATS systems recognize." },
    { icon: "💡", title: "Smart Suggestions", desc: "Prioritized High / Medium improvements with specific, actionable guidance for each issue." },
    { icon: "📊", title: "HTML Report", desc: "Download a beautifully styled report to share with mentors or track progress over time." },
    { icon: "🔒", title: "100% Private", desc: "Everything runs in your browser. No servers, no uploads, no accounts. Your data stays yours." },
  ];

  const STATS = [
    { value: "150+", label: "Keywords Checked" },
    { value: "6",    label: "Skill Categories" },
    { value: "7",    label: "Section Checks" },
    { value: "< 3s", label: "Analysis Time" },
  ];

  return (
    <div className="landing">
      {/* ─── HERO ─── */}
      <section className="hero-section">
        <div className="hero-glow-1"/><div className="hero-glow-2"/>
        <div className="hero-content">
          <div className="hero-badge-row">
            <span className="hero-badge">✦ AI-Powered ATS Analyzer</span>
          </div>
          <h1 className="hero-title">
            Beat the ATS.
            <br/>
            <span className="hero-gradient">Land the Interview.</span>
          </h1>
          <p className="hero-sub">
            Upload your resume and get an instant ATS compatibility score, deep keyword
            analysis, and actionable suggestions — all in under 3 seconds, entirely in your browser.
          </p>
          <div className="hero-actions">
            <button className="hero-cta" onClick={scrollToUpload}>
              Analyze My Resume
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </button>
            <p className="hero-cta-note">No sign-up · No upload · Instant results</p>
          </div>
          <div className="hero-stats-row">
            {STATS.map((s, i) => (
              <div key={i} className="hero-stat glass-sm">
                <div className="hs-val">{s.value}</div>
                <div className="hs-lbl">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Preview card */}
        <div className="hero-preview glass">
          <div className="preview-bar">
            <span className="pd r"/><span className="pd y"/><span className="pd g"/>
            <span className="preview-title-text">ResumeIQ · Sample Analysis</span>
          </div>
          <div className="preview-score-area">
            <div className="preview-ring-wrap">
              <svg width="96" height="96" viewBox="0 0 96 96">
                <circle cx="48" cy="48" r="38" fill="none" stroke="var(--ring-track)" strokeWidth="7"/>
                <circle cx="48" cy="48" r="38" fill="none" stroke="#7c6af7" strokeWidth="7"
                  strokeDasharray="238.76" strokeDashoffset="52.5"
                  strokeLinecap="round" transform="rotate(-90 48 48)"
                  style={{filter:"drop-shadow(0 0 8px #7c6af7aa)"}}/>
              </svg>
              <div className="preview-ring-inner"><span className="prn">78</span><span className="prg">Good</span></div>
            </div>
            <div className="preview-meta">
              <div className="pm-row"><span className="pm-label">Words</span><span className="pm-val">482</span></div>
              <div className="pm-row"><span className="pm-label">Sections</span><span className="pm-val">6/7</span></div>
              <div className="pm-row"><span className="pm-label">Email</span><span className="pm-val" style={{color:"#4ade80"}}>✓</span></div>
            </div>
          </div>
          <div className="preview-bars-list">
            {[["⚙️ Technical", 72, "#4ade80"], ["🤝 Soft Skills", 44, "#fbbf24"], ["⚡ Actions", 65, "#4ade80"], ["📊 Metrics", 22, "#f87171"]].map(([l, v, c], i) => (
              <div key={i} className="pb-row" style={{animationDelay:`${i*0.12}s`}}>
                <span className="pb-label">{l}</span>
                <div className="pb-track"><div className="pb-fill" style={{width:`${v}%`,background:c}}/></div>
                <span className="pb-pct" style={{color:c}}>{v}%</span>
              </div>
            ))}
          </div>
          <div className="preview-suggest">
            <span className="ps-dot" style={{background:"#ef4444"}}/>
            <span className="ps-text">Missing: Achievements section detected</span>
          </div>
        </div>
      </section>

      {/* ─── FEATURES ─── */}
      <section className="features-section">
        <div className="section-eyebrow">What We Analyze</div>
        <h2 className="section-title">Everything your resume needs to win</h2>
        <div className="feature-grid">
          {FEATURES.map((f, i) => (
            <div key={i} className="feature-card glass-sm" style={{animationDelay:`${i*0.08}s`}}>
              <div className="fc-icon-wrap"><span className="fc-icon">{f.icon}</span></div>
              <div className="fc-title">{f.title}</div>
              <div className="fc-desc">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ─── HOW IT WORKS ─── */}
      <section className="how-section">
        <div className="section-eyebrow">Process</div>
        <h2 className="section-title">Three steps to a better resume</h2>
        <div className="how-steps">
          {[
            { n: "01", icon: "📤", title: "Upload", desc: "Drop your PDF or TXT resume file into the analyzer box below." },
            { n: "02", icon: "🧠", title: "Analyze", desc: "Engine scans 150+ keywords, 7 sections, and format signals in seconds." },
            { n: "03", icon: "🚀", title: "Improve", desc: "Get a scored report with prioritized fixes tailored to your specific resume." },
          ].map((s, i) => (
            <div key={i} className="how-step glass-sm">
              <div className="how-num">{s.n}</div>
              <div className="how-icon">{s.icon}</div>
              <div className="how-title">{s.title}</div>
              <div className="how-desc">{s.desc}</div>
              {i < 2 && <div className="how-connector"><div className="how-line"/><span className="how-arrow">›</span></div>}
            </div>
          ))}
        </div>
      </section>

      {/* ─── UPLOAD ─── */}
      <section className="upload-section" ref={uploadRef}>
        <div className="section-eyebrow">Get Started — It's Free</div>
        <h2 className="section-title">Upload your resume now</h2>
        <p className="section-sub">PDF or TXT · Results in under 3 seconds · No signup required</p>
        <UploadZone onFile={onStart}/>
      </section>

      {/* ─── HISTORY ─── */}
      {history.length > 0 && (
        <section className="history-section">
          <HistoryPanel history={history} onSelect={onSelectHistory} onClear={onClearHistory}/>
        </section>
      )}
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────
function Dashboard({ result, file, onReset, onDownload, downloading }) {
  const [activeTab, setActiveTab] = useState("overview");

  const tabs = [
    { id: "overview",    label: "Overview" },
    { id: "keywords",    label: "Keywords" },
    { id: "sections",    label: "Sections" },
    { id: "suggestions", label: `Suggestions (${result.suggestions.length})` },
  ];

  return (
    <div className="dashboard">
      {/* Score Hero */}
      <div className="dashboard-hero glass">
        <div className="dh-left">
          <ScoreRing score={result.atsScore} grade={result.grade} gradeColor={result.gradeColor}/>
          <div className="dh-stats">
            <StatPill icon="📝" label="Words"    value={result.wordCount}/>
            <StatPill icon="📋" label="Sections" value={`${result.sectionResults.filter(s=>s.present).length}/${result.sectionResults.length}`}/>
            <StatPill icon="📧" label="Email"    value={result.hasEmail ? "✓" : "✗"}/>
            <StatPill icon="•"  label="Bullets"  value={result.bulletLines}/>
          </div>
        </div>
        <div className="dh-divider"/>
        <div className="dh-right">
          <div className="dh-file glass-sm">
            <span className="dh-file-icon">📄</span>
            <div>
              <div className="dh-file-name">{file?.name || "Resume"}</div>
              <div className="dh-file-meta">{file ? formatFileSize(file.size) : ""} · Analyzed just now</div>
            </div>
          </div>
          <p className="dh-summary">
            {result.atsScore >= 80
              ? "🎉 Excellent — your resume is strong. A few tweaks can push it to the top tier."
              : result.atsScore >= 60
              ? "👍 Good foundation. Address the suggestions below to reliably pass ATS filters."
              : "⚠️ Several gaps detected. Follow the prioritized suggestions to boost your score significantly."}
          </p>
          <div className="dh-actions">
            <button className="download-btn" onClick={onDownload} disabled={downloading}>
              {downloading ? "⏳ Generating…" : "⬇ Download Report"}
            </button>
            <button className="ghost-btn" onClick={onReset}>← Analyze New</button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs glass-sm">
        {tabs.map(t => (
          <button key={t.id} className={`tab-btn ${activeTab === t.id ? "active" : ""}`} onClick={() => setActiveTab(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Panel */}
      <div className="tab-content glass">
        {activeTab === "overview" && (
          <div className="panel-anim panel-overview">
            <div className="overview-grid">
              {Object.values(result.categoryScores).map((cat, i) => (
                <CategoryBar key={i} data={cat} delay={i * 80}/>
              ))}
            </div>
            <div className="overview-sections">
              <h3 className="panel-title">Section Checklist</h3>
              <div className="section-pills">
                {result.sectionResults.map((s, i) => (
                  <div key={i} className={`section-pill ${s.present ? "present" : "missing"}`}>
                    {s.present ? "✅" : "❌"} {s.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "keywords" && (
          <div className="panel-anim panel-keywords">
            {Object.values(result.categoryScores).map((cat, ci) => (
              <div key={ci} className="kw-category">
                <div className="kw-cat-header">
                  <span>{cat.icon} {cat.label}</span>
                  <span className="kw-cat-score">{cat.found.length} found · {Math.round(cat.score / cat.maxScore * 100)}%</span>
                </div>
                <div className="kw-chips">
                  {cat.found.map((kw, i) => <span key={i} className="kw-chip">{kw}</span>)}
                  {cat.found.length === 0 && <span className="kw-empty">No keywords detected in this category</span>}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "sections" && (
          <div className="panel-anim panel-sections">
            {result.sectionResults.map((s, i) => (
              <div key={i} className={`sec-row glass-sm ${s.present ? "present" : "missing"}`} style={{ animationDelay: `${i * 0.06}s` }}>
                <div className="sec-status">{s.present ? "✅" : "❌"}</div>
                <div className="sec-info">
                  <div className="sec-name">{s.label}</div>
                  <div className="sec-patterns">Detected via: {s.patterns.slice(0, 3).join(", ")}</div>
                </div>
                <div className="sec-weight" style={{ color: s.present ? "#4ade80" : "#f87171" }}>+{s.weight} pts</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "suggestions" && (
          <div className="panel-anim panel-suggestions">
            {result.suggestions.length === 0 ? (
              <div className="no-suggestions">🎉 Outstanding! No significant issues found. Your resume is well-optimized.</div>
            ) : result.suggestions.map((s, i) => <SuggestionCard key={i} s={s} idx={i}/>)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── App Root ─────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark]         = useDarkMode();
  const [page, setPage]         = useState("landing");
  const [file, setFile]         = useState(null);
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState("");
  const [downloading, setDownloading] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [history, setHistory] = useState(() => {
    try { return JSON.parse(localStorage.getItem("riq_history") || "[]"); } catch { return []; }
  });

  const handleFile = async (f) => {
    setFile(f); setError(""); setPage("loading");
    try {
      const [text] = await Promise.all([
        extractTextFromFile(f),
        new Promise(r => setTimeout(r, 2800)),
      ]);
      if (!text || text.trim().length < 50) throw new Error("Content too short or unreadable. Try a .txt file.");
      const analysis = analyzeResume(text);
      setResult(analysis);
      const entry = { fileName: f.name, fileSize: f.size, ts: Date.now(), result: analysis };
      setHistory(prev => {
        const updated = [entry, ...prev.slice(0, 4)];
        localStorage.setItem("riq_history", JSON.stringify(updated));
        return updated;
      });
      setPage("result");
    } catch (e) {
      setError(e.message);
      setPage("landing");
    }
  };

  const handleDownload = async () => {
    if (!result) return;
    setDownloading(true);
    await downloadReport(result, file?.name || "resume");
    setDownloading(false);
  };

  const reset = () => { setFile(null); setResult(null); setError(""); setPage("landing"); };

  return (
    <div className="app">
      <div className="bg-blob b1"/><div className="bg-blob b2"/><div className="bg-blob b3"/>
      <div className="bg-noise"/>

      {/* Navbar */}
      <nav className="navbar glass">
        <div className="nav-brand" onClick={reset} style={{ cursor: "pointer" }}>
          <div className="nav-logo-mark"><span>R</span></div>
          <span className="nav-wordmark">Resume<strong>IQ</strong></span>
        </div>
        <div className="nav-center">
          {page === "result" && result && (
            <div className="nav-score-chip" style={{ color: result.gradeColor }}>
              ● {result.atsScore}/100 · {result.grade}
            </div>
          )}
        </div>
        <div className="nav-right">
          <DarkToggle dark={dark} setDark={setDark}/>
          {page === "result" && (
            <button className="nav-new-btn" onClick={reset}>← New Resume</button>
          )}
        </div>
      </nav>

      <main className="main">
        {page === "landing" && (
          <LandingPage
            onStart={handleFile}
            history={history}
            onSelectHistory={(h) => { setResult(h.result); setFile({ name: h.fileName, size: h.fileSize }); setPage("result"); }}
            onClearHistory={() => { setHistory([]); localStorage.removeItem("riq_history"); }}
          />
        )}
        {page === "loading" && <LoadingScreen/>}
        {page === "result" && result && (
          <Dashboard result={result} file={file} onReset={reset} onDownload={handleDownload} downloading={downloading}/>
        )}
        {error && page === "landing" && <div className="global-error">⚠️ {error}</div>}
      </main>

      {/* Floating Feedback Button */}
      <button className="feedback-fab" onClick={() => setShowFeedback(true)}>
        <span className="fab-pulse" />
        💬 Feedback
      </button>

      {/* Feedback Modal */}
      {showFeedback && <FeedbackModal onClose={() => setShowFeedback(false)} />}

      <footer className="footer">
        <div className="footer-inner">
          <span className="footer-brand">ResumeIQ</span>
          <span className="footer-sep">·</span>
          <span>All analysis runs locally · No data uploaded · No accounts needed</span>
        </div>
      </footer>
    </div>
  );
}
