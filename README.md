# ThesisHub — Master's Thesis Topic & Supervisor Workspace

A Notion-inspired, responsive UI/UX prototype grounded in **Group 09's Interim Report** (WAAD themes, barriers `B1`–`B10`, 21 interaction design requirements, and primary personas **Elena Novak** and **Lea Keller**).

## Key Features

- **Natural-Language Topic & Research Team Matcher (`Ask & Match`)**: Describe a broad interest in plain English or Italian (e.g. *"LLMs and medical data"* or *"sustainability, digital business and AI"*). Ranks matching USI Lugano & Swiss partner labs (IDSIA, ETH Zurich, EPFL) by topical fit and live slot capacity, and scaffolds feasible 1-semester research questions.
- **Mock University Scraper (`Sync university pages`)**: Simulates indexing public faculty portals (`usi.ch`, `idsia.ch`, `inf.ethz.ch`, `nlp.epfl.ch`) to surface newly posted topics and updated slot counts without a live backend.
- **Open Topics & Labs Database**: Notion-style Table and Cards views with keyword, university, method, and open-slot filters, plus Notion Side-Peek drawers with a **Feasibility & Scope Graphic**, starter literature, and consent-tagged past theses.
- **Shortlist & Side-by-Side Comparison**: Compare saved topics on feasibility, data readiness, supervisor reply speed, skills, and deadlines.
- **Interactive Campus & Swiss Map**: Switch between an interactive **USI Lugano Campus Map** (Campus Ovest & Campus Est buildings/labs) and the **Swiss Partner Network** (Lugano, ETH Zurich, EPFL).
- **Outreach Tracker & Quick Questions**: Structured contact composer with lab-specific etiquette tips, status tracking (`Draft` / `Sent` / `Read` / `Accepted` / `Declined`), and low-friction quick questions.
- **Thesis Guide Pages**: Concrete-date **Timeline & Deadlines** (with `.ics` calendar export and contextual university services), verified **Rules & Formats** FAQ, and opt-in **Peers & Past Theses**.
- **Demo Persona Switcher**: Flip between **Elena Novak** (MSc AI, USI) and **Lea Keller** (Interdisciplinary MSc) directly from the sidebar or top bar.

## Run Locally

```bash
npm install
npm run dev
```

## Run Automated UI Edge-Case Tests

Tests Desktop (`1280×800`), Tablet (`768×1024`), and Mobile (`390×844`) viewports for zero horizontal overflow, touch input sizing, empty/zero-match/ultra-long/Italian NL queries, form validation + focus restoration, rapid shortlist toggles, map filtering, and idempotent scraper sync:

```bash
npm run build
npm run test:e2e
```
