export async function downloadReport(analysisResult, fileName) {
  const { atsScore, grade, gradeColor, wordCount, categoryScores, sectionResults, suggestions } = analysisResult;

  const doc = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>ATS Resume Report</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=DM+Sans:wght@300;400;500;600&display=swap');
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family:'DM Sans',sans-serif; background:#f8f7f4; color:#1a1a2e; padding:40px; }
  .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:32px; padding-bottom:24px; border-bottom:2px solid #e8e4dc; }
  .logo { font-family:'DM Serif Display',serif; font-size:22px; color:#1a1a2e; }
  .logo span { color:#7c6af7; }
  .meta { font-size:12px; color:#888; text-align:right; }
  .score-hero { background:linear-gradient(135deg,#f0eeff,#fff9f0); border-radius:20px; padding:32px; margin-bottom:24px; display:flex; align-items:center; gap:32px; }
  .score-circle { width:120px; height:120px; border-radius:50%; border:6px solid ${gradeColor}; display:flex; flex-direction:column; align-items:center; justify-content:center; flex-shrink:0; }
  .score-num { font-family:'DM Serif Display',serif; font-size:42px; color:${gradeColor}; line-height:1; }
  .score-label { font-size:11px; color:#888; text-transform:uppercase; letter-spacing:1px; }
  .score-info h2 { font-family:'DM Serif Display',serif; font-size:28px; margin-bottom:8px; }
  .score-info p { color:#666; font-size:14px; line-height:1.6; }
  .badge { display:inline-block; padding:4px 14px; background:${gradeColor}20; color:${gradeColor}; border-radius:20px; font-size:13px; font-weight:600; margin-top:8px; }
  .section { background:#fff; border-radius:16px; padding:24px; margin-bottom:20px; border:1px solid #ece8e0; }
  .section h3 { font-family:'DM Serif Display',serif; font-size:18px; margin-bottom:16px; color:#1a1a2e; }
  .cat-grid { display:grid; grid-template-columns:1fr 1fr 1fr; gap:12px; }
  .cat-item { background:#f8f7f4; border-radius:12px; padding:14px; }
  .cat-item .icon { font-size:18px; margin-bottom:6px; }
  .cat-item .name { font-size:12px; color:#888; margin-bottom:4px; }
  .cat-item .val { font-size:18px; font-weight:600; color:#1a1a2e; }
  .bar { background:#eee; border-radius:4px; height:6px; margin-top:8px; }
  .bar-fill { height:6px; border-radius:4px; background:${gradeColor}; }
  .sec-grid { display:grid; grid-template-columns:1fr 1fr; gap:8px; }
  .sec-item { display:flex; align-items:center; gap:8px; padding:10px 14px; border-radius:10px; font-size:13px; }
  .sec-item.present { background:#f0fdf4; color:#166534; }
  .sec-item.missing  { background:#fef2f2; color:#991b1b; }
  .sug-item { padding:14px; border-radius:12px; margin-bottom:10px; }
  .sug-item.error   { background:#fef2f2; border-left:4px solid #ef4444; }
  .sug-item.warning { background:#fffbeb; border-left:4px solid #f59e0b; }
  .sug-item.tip     { background:#eff6ff; border-left:4px solid #3b82f6; }
  .sug-item.success { background:#f0fdf4; border-left:4px solid #22c55e; }
  .sug-title { font-size:13px; font-weight:600; margin-bottom:4px; }
  .sug-detail { font-size:12px; color:#555; line-height:1.5; }
  .footer { text-align:center; font-size:11px; color:#aaa; margin-top:32px; }
</style>
</head>
<body>
<div class="header">
  <div class="logo">Resume<span>IQ</span></div>
  <div class="meta">
    <div>File: ${fileName}</div>
    <div>Generated: ${new Date().toLocaleDateString("en-IN", { day:"numeric", month:"long", year:"numeric" })}</div>
    <div>Word count: ${wordCount}</div>
  </div>
</div>

<div class="score-hero">
  <div class="score-circle">
    <div class="score-num">${atsScore}</div>
    <div class="score-label">/ 100</div>
  </div>
  <div class="score-info">
    <h2>ATS Compatibility Score</h2>
    <p>Your resume has been analyzed across 6 key dimensions including keyword density, section structure, contact information, and quantified achievements.</p>
    <div class="badge">${grade}</div>
  </div>
</div>

<div class="section">
  <h3>📊 Keyword Analysis</h3>
  <div class="cat-grid">
    ${Object.values(categoryScores).map(cat => `
    <div class="cat-item">
      <div class="icon">${cat.icon}</div>
      <div class="name">${cat.label}</div>
      <div class="val">${cat.found.length} <span style="font-size:12px;font-weight:400;color:#888">/ ~${Math.round(cat.total * 0.25)} target</span></div>
      <div class="bar"><div class="bar-fill" style="width:${Math.min(cat.score/cat.maxScore*100,100)}%"></div></div>
    </div>`).join("")}
  </div>
</div>

<div class="section">
  <h3>📋 Section Checklist</h3>
  <div class="sec-grid">
    ${sectionResults.map(s => `
    <div class="sec-item ${s.present ? "present" : "missing"}">
      ${s.present ? "✅" : "❌"} ${s.label}
    </div>`).join("")}
  </div>
</div>

<div class="section">
  <h3>💡 Improvement Suggestions (${suggestions.length})</h3>
  ${suggestions.map(s => `
  <div class="sug-item ${s.type}">
    <div class="sug-title">[${s.impact}] ${s.title}</div>
    <div class="sug-detail">${s.detail}</div>
  </div>`).join("")}
</div>

<div class="footer">Generated by ResumeIQ — ATS Resume Analyzer · For personal use only</div>
</body>
</html>`;

  const blob = new Blob([doc], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `Resume_analysis_Report_${Date.now()}.html`;
  a.click();
  URL.revokeObjectURL(url);
}
