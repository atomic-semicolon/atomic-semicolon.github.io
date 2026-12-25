# Aman Bhuyan | Software Engineer & Applied AI Portfolio (`atomic;`)

[![GitHub Pages](https://img.shields.io/badge/Deploy-GitHub%20Pages-blue?style=flat-square&logo=github)](https://atomic-semicolon.github.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg?style=flat-square)](LICENSE)
[![HTML5 / CSS3 / JS](https://img.shields.io/badge/Stack-Vanilla%20JS%20%7C%20CSS3%20%7C%20HTML5-orange?style=flat-square)](https://developer.mozilla.org/)

An interactive, single-page personal portfolio styled like a warm editorial engineering notebook for **Aman Bhuyan** (`atomic-semicolon`): Software Engineer with 5 years of enterprise experience, AI Code Reasoning Auditor, and Master of Computing (Applied AI) candidate at NTU Singapore.

Designed to stay personal, human, and zero-dependency while giving recruiters, engineers, and collaborators a memorable way to explore career impact, architecture decisions, and background story.

---

## Highlights & Features

- **Warm Editorial x Engineering Notebook Design**: Matte charcoal **Slate** (default dark mode) and warm archival **Paper** (light mode) themes with subtle SVG paper grain, a drafting dot-grid backdrop, terracotta/amber/sage accents, and a hairline ink reading-progress bar. Theme choice persists in `localStorage`.
- **Toggleable Handwritten Margin Notes**: Personal pen-style annotations in **Caveat** paired with hand-drawn SVG arrows and underlines across the page. Visitors can toggle notes on or off from the navbar or mobile menu (`localStorage` persisted).
- **Editorial Masthead & Live Singapore Clock**: Top metadata strip showing availability, pronouns (`he/him`), coordinates, and live `SGT` time.
- **Taped Field-Note Terminal**: An interactive mini-shell styled like an index card held with masking tape. Supports `help`, `about`, `journey`, `langs`, `skills`, `experience`, `profilarr`, `events`, `note`, `theme`, `notes`, `contact`, `clear`, and a few light easter eggs (`hello`, `coffee`, `whoami`, `sudo hire`). Outputs are rendered safely using DOM text nodes.
- **Transit Log & Personal History**: Illustrated 4-chapter SVG route connecting **Assam** (roots), **Kolkata, West Bengal** (Akshar School, 2005-2015, Vice-Captain; Birla High School, 2015-2017, highest score in batch for computing), **Melbourne** (University of Melbourne & WEHI, 2018-2025), and **Singapore** (NTU Applied AI & Mercor, 2026-present).
- **Interactive Case Studies & Decision Trees**:
  - **Profilarr Automation**: Multi-stage pipeline with a 3-scenario simulator (*Clean upstream merge*, *Duplicate pattern collision*, *Schema drift / rename*) showing which branch activates, an illustrative YAML snippet, and margin commentary.
  - **WEHI Paper to .NET**: Interactive *Before / After / Why Razor Pages?* comparison detailing the workflow shift and architecture trade-offs behind saving 12+ manual labor and audit hours weekly.
  - **WEHI Cloud Recovery**: Branching decision tree covering the monolith audit, rejected managed-cloud path vs. Docker self-hosting, CI/CD cutover, and 10% Azure cost reduction.
- **Work Ledger & Progression Ladder**: Timeline highlighting Mercor and WEHI, including the 3-step promotion path from Graduate Software Developer to Software Engineer.
- **Searchable Toolbox Index**: Filterable by category (`Languages`, `Frameworks`, `Cloud & AI Tools`, `Data & BI`, `Practice`) with instant search, clean monospaced glyphs, and resume-backed context notes.
- **Education, Event Crew Stubs & Spoken Languages**: University degrees, Kolkata schooling highlights, perforated lanyard cards for event operations (`TEDxNTU`, `PAX AUS`, `TGX`, `Oz Comic-Con`), and an interactive greeting switcher for English, Assamese, Hindi, and Korean.
- **Stamped Correspondence Postcard**: One-click clipboard copy for email and phone with fallback handling and toast feedback.
- **Zero Build Step & Accessible**: Pure vanilla HTML5, CSS3, and ES6+ JavaScript with keyboard focus styles, skip link, ARIA attributes, and `prefers-reduced-motion` support.

---

## Typography & Palette

| Role | Font Family |
| :--- | :--- |
| **Editorial Headings & Serif Display** | [Fraunces](https://fonts.google.com/specimen/Fraunces) |
| **Body Copy** | [DM Sans](https://fonts.google.com/specimen/DM+Sans) |
| **Code, Index & Dates** | [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) |
| **Handwritten Margin Notes** | [Caveat](https://fonts.google.com/specimen/Caveat) |

---

## Repository Structure

```text
.
├── index.html               # Semantic markup, masthead, case studies, and sections
├── css/
│   └── styles.css           # Dual themes (Slate / Paper), notebook layout, and responsive rules
├── js/
│   └── script.js            # Terminal REPL, decision trees, filters, theme/notes persistence, and clock
├── Aman Bhuyan Resume.pdf   # Downloadable PDF resume linked from CTAs
└── README.md                # Project documentation
```

---

## Quick Start & Local Development

No package installation or build step required.

1. **Clone the repository**:
   ```bash
   git clone https://github.com/atomic-semicolon/atomic-semicolon.github.io.git
   cd atomic-semicolon.github.io
   ```

2. **Open in your browser**:
   Open `index.html` directly, or serve the folder locally:
   ```bash
   python3 -m http.server 8000
   ```

3. Visit `http://localhost:8000`.

---

## Deploying to GitHub Pages

1. Push this repository to GitHub (e.g. `<your-username>.github.io`).
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, pick `main` and `/ (root)`, and click **Save**.
4. Your site will be live at `https://<your-username>.github.io`.

---

## License

This project is open source and available under the [MIT License](LICENSE). Feel free to fork and adapt it into your own notebook.
