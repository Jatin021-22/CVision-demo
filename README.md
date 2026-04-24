# 🎓 ResumeIQ — Smart ATS Resume Analyzer

<div align="center">

🚀 **Frontend-based ATS Resume Analyzer built with React — fast, intelligent, and fully browser-powered**

<br/>

<p><b>No backend. No database. Just pure client-side intelligence.</b></p>

<br/>

![React](https://img.shields.io/badge/React-Frontend-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![JavaScript](https://img.shields.io/badge/JavaScript-Logic-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![PDF.js](https://img.shields.io/badge/PDF.js-Parsing-red?style=for-the-badge)
![Status](https://img.shields.io/badge/Status-Live-success?style=for-the-badge)

<br/>

[Overview](#-overview) · [Features](#-features) · [Tech Stack](#-tech-stack) · [Setup](#-setup) · [Project Structure](#-project-structure) · [Customization](#-customization) · [Deployment](#-deployment)

</div>

---

# 🧠 Overview

**ResumeIQ** is a modern React-based ATS Resume Analyzer that evaluates resumes directly in the browser.

It helps users:
- 📊 Calculate ATS score (0–100)
- 🔍 Analyze keywords across multiple categories
- 🧱 Detect missing resume sections
- 💡 Get improvement suggestions
- 📄 Generate downloadable HTML reports

> Built as a lightweight alternative to backend-heavy AI systems, focusing on speed and usability.

---

# ✨ Features

## 🔍 Core Features

| Feature | Description |
|--------|------------|
| 📊 ATS Score | Dynamic score with animated visualization |
| 🔑 Keyword Analysis | 150+ keywords across 6 categories |
| 🧱 Section Detection | Finds missing sections |
| 💡 Suggestions Engine | High / Medium / Low priority improvements |
| 📄 Report Export | Download styled HTML report |
| 🕘 Local History | Stores last 5 analyses using localStorage |
| 📂 File Support | PDF & TXT parsing using PDF.js |

---

## ⚡ Performance Highlights

- ⚡ Instant analysis (~1–2 seconds)
- 🧠 Rule-based intelligent scoring
- 🔒 100% client-side processing
- 🚫 No data leaves the browser

---

# 🛠️ Tech Stack

| Layer | Technology |
|------|-----------|
| UI Framework | React 18 |
| Styling | Custom CSS |
| Parsing | PDF.js |
| Storage | localStorage |
| Build Tool | Create React App |

---

# 📁 Project Structure

```
resume-analyzer/
├── public/
│   └── index.html
├── src/
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── utils/
│       ├── analyzer.js
│       ├── fileReader.js
│       └── reportGenerator.js
└── package.json
```

---

# ⚙️ Setup

## 1. Clone Repository

```bash
git clone https://github.com/jatin021-22/resume-analyzer-demo-react.git
cd resume-analyzer-demo-react
```

---

## 2. Install Dependencies

```bash
npm install
```

---

## 3. Run Project

```bash
npm start
```

👉 App runs on: http://localhost:3000

---

# 🚀 How It Works

1. Upload resume (PDF/TXT)
2. System extracts text
3. Keywords + sections analyzed
4. ATS score generated
5. Suggestions provided
6. Optional HTML report download

---

# 🎯 Customization

## Add Keywords

Edit:
```
src/utils/analyzer.js
```

Add:
```js
"your-skill", "new-keyword"
```

---

## Change Scoring

```js
technical: { weight: 25 }
```

---

## Change Theme

Edit:
```
src/App.css
```

```css
:root {
  --accent: #7c6af7;
}
```

---

# 🚀 Deployment

---

# 🔒 Privacy

- ✅ 100% client-side processing  
- ❌ No backend  
- ❌ No database  
- 🔐 No external data storage  

---

---

# 📄 License

MIT License

---

# 💡 Author

**Jatin Prajapati**

---

<div align="center">

⭐ Star this repo if you like it!

</div>
