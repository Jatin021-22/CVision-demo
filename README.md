# 🎓 ResumeIQ — Smart ATS Resume Analyzer

> A professional React application that analyzes resumes for ATS compatibility, provides keyword breakdowns, section audits, improvement suggestions, and downloadable HTML reports — all without a backend or database.

---

## 📸 What You'll Build

- **ATS Score (0–100)** with animated ring visualization  
- **Keyword analysis** across 6 categories (150+ keywords)  
- **Section checklist** — detects missing resume sections  
- **Prioritized suggestions** — High/Medium/Low impact improvements  
- **Downloadable HTML report** — shareable, styled report  
- **Local history** — last 5 analyses saved via localStorage  
- **PDF + TXT support** — powered by PDF.js  

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| UI Framework | React 18 |
| Styling | Custom CSS (CSS Variables + Google Fonts) |
| PDF Parsing | PDF.js (CDN) |
| Report Export | HTML Blob download |
| History | localStorage |
| Build Tool | Create React App |

---

## 📁 Project Structure

```
resume-analyzer/
├── public/
│   └── index.html          # HTML shell + PDF.js CDN
├── src/
│   ├── App.js              # Main app + all UI components
│   ├── App.css             # Full design system + styles
│   ├── index.js            # React entry point
│   └── utils/
│       ├── analyzer.js     # ATS scoring engine (150+ keywords)
│       ├── fileReader.js   # PDF/TXT text extraction
│       └── reportGenerator.js  # HTML report builder
└── package.json
```

---

## ⚡ Step-by-Step Setup

### Step 1 — Prerequisites

Make sure you have these installed on your system:

**Node.js (v16 or higher)**
```bash
node --version   # Should show v16.x.x or higher
npm --version    # Should show 8.x.x or higher
```

If not installed → Download from: https://nodejs.org/en/download

---

### Step 2 — Extract the Project

If you received a ZIP file:
1. Right-click the ZIP → **Extract All** (Windows) or double-click (Mac)
2. Choose a destination folder (e.g., `Desktop/resume-analyzer`)
3. Open your terminal / command prompt

---

### Step 3 — Navigate to the Project Folder

```bash
# Windows (Command Prompt or PowerShell)
cd Desktop\resume-analyzer

# Mac / Linux (Terminal)
cd ~/Desktop/resume-analyzer
```

Verify you're in the right place:
```bash
ls       # Mac/Linux: should show src, public, package.json
dir      # Windows: same
```

---

### Step 4 — Install Dependencies

```bash
npm install
```

⏳ This downloads React and all required packages. Takes 1–3 minutes depending on internet speed.

You'll see output like:
```
added 1487 packages in 2m
```

> **If you get an error:** Try `npm install --legacy-peer-deps`

---

### Step 5 — Start the Development Server

```bash
npm start
```

The app will automatically open at: **http://localhost:3000**

You'll see in the terminal:
```
Compiled successfully!

You can now view resume-analyzer in the browser.
  Local:            http://localhost:3000
```

---

### Step 6 — Use the App

1. **Drag & drop** or **browse** to upload your resume (PDF or TXT)
2. Wait ~1 second for analysis
3. View your **ATS Score**, **Keywords**, **Sections**, and **Suggestions**
4. Click **Download Report** to save an HTML report
5. Upload different resumes — history is saved automatically

---

## 🏗️ Build for Production

To create an optimized production build:

```bash
npm run build
```

This creates a `build/` folder. You can:
- Deploy it to **Netlify**: drag the `build/` folder to netlify.com/drop
- Deploy to **Vercel**: `npx vercel --prod`
- Host on **GitHub Pages** with `gh-pages` package

---

## 🔧 Customization Guide

### Add Your Own Keywords

Open `src/utils/analyzer.js` and find `KEYWORD_CATEGORIES`:

```js
technical: {
  keywords: [
    // Add your own keywords here ↓
    "your-keyword", "another-skill",
    ...existing keywords
  ]
}
```

### Change the Scoring Weights

Each category has a `weight` property (they add up to ~100):

```js
technical:  { weight: 25 }   // Technical skills worth 25 pts
softSkills: { weight: 15 }   // Soft skills worth 15 pts
// etc.
```

### Change Colors / Fonts

Open `src/App.css` and edit the `:root` variables:

```css
:root {
  --accent: #7c6af7;     /* Purple accent — change to your brand color */
  --ink:    #1c1a2e;     /* Main text color */
  --surface: #f9f7f4;    /* Background color */
}
```

---

## 🐛 Common Issues

| Problem | Solution |
|---------|----------|
| `node: command not found` | Install Node.js from nodejs.org |
| `npm install` fails | Try `npm install --legacy-peer-deps` |
| Port 3000 already in use | Run `npm start` and accept the prompt to use port 3001 |
| PDF shows "could not be extracted" | Upload a `.txt` copy of your resume instead |
| Blank page after build | Make sure `"homepage": "."` is in package.json |

---

## 🔒 Privacy Notice

> **All processing is 100% local.** Your resume content never leaves your browser.  
> No servers, no databases, no accounts required.  
> History is saved only to your browser's localStorage and can be cleared anytime.

---

## 📄 License

MIT License — Free for personal and educational use.

---

## 🙌 Credits

Built with React · PDF.js · Google Fonts (Fraunces + DM Sans)  
ATS scoring methodology based on industry resume best practices.
