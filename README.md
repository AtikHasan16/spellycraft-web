# SpellyCraft

> **Hear it. Spell it. Own it.**  
> Acoustic spelling recall, academic flashcards, 3-Pass reading fluency, grammar drills, and IELTS & Duolingo English Test mock studios — free for learners worldwide.

**Live Platform:** [spellycraft.com](https://www.spellycraft.com) · **Complete Manual:** [User & Project Manual](docs/MANUAL.md) · **Google Doc Manual:** [Open Manual](https://docs.google.com/document/d/1mHvugMn-veHAtA-4LRcKvcobQEPN1nFZ5xgoDayfIcc/edit)

---

## Visual Product Tour (`v3.2.0`)

### Hero Showcase & Decorative Frosted Navbar

SpellyCraft launches directly into its full-screen acoustic spelling studio with a curved-ribbon navbar, 9-dot **Latest Features** spotlight drawer, and 5 live color palettes (*Light Daylight*, *Plum Night*, *Charcoal Black*, *Midnight Slate*, *System*).

| Dark Plum (Default) | Light Daylight (`1920×1080` Glass Bar) |
|---|---|
| ![SpellyCraft Dark Plum Landing Hero](docs/screenshots/home.png) | ![SpellyCraft Light Daylight Navbar](docs/screenshots/navbar-light.png) |

### Sticky Split-Screen Feature Deck

Scroll through interactive previews across IELTS Reading split-screen, IELTS Listening audio scrubbers, DET adaptive tasks, and acoustic spelling.

![Sticky Split-Screen Feature Deck](docs/screenshots/feature-deck.png)

### Experimental Exam Studios — IELTS & Duolingo English Test (DET)

| IELTS Academic & GT Studio (`/ielts`) | DET Adaptive Mock Studio (`/det`) |
|---|---|
| ![IELTS Academic and GT Mock Studio](docs/screenshots/ielts.png) | ![Duolingo English Test Mock Studio](docs/screenshots/det.png) |

### Open IPA Dictionary & 50/50 Studio Authentication

| Public Dictionary & Phonetics (`/dictionary`) | Full-Page 50/50 Login & Register (`/login`) |
|---|---|
| ![Public IPA Dictionary Lookup](docs/screenshots/dictionary.png) | ![50/50 Split Auth Screen](docs/screenshots/login.png) |

### Free Forever Philosophy & Theme-Aware Scroll Footer

| Pricing — $0 / Forever (`/pricing`) | Gradient Footer & Scroll Wordmark |
|---|---|
| ![Free Pricing Plans](docs/screenshots/pricing.png) | ![Theme-Aware Gradient Studio Footer](docs/screenshots/footer.png) |

---

## Workspace Engines At a Glance

| Module | Route | What You Train |
|---|---|---|
| **Flashcards** | `/workspace/flashcard` | Blind pronunciation recall -> 4-row card (word + POS, native meaning, synonyms, example) + *Mistakes Only*. |
| **Spelling** | `/workspace/spelling` | Acoustic dictation from neural speech with letter-level correction & streak tracking. |
| **Grammar** | `/workspace/grammar` | Focused micro-lessons + timed syntax drills with instant rule explanations. |
| **Skills Lab** | `/workspace/skills/*` | **3-Pass Reading Speed** (`140 -> 220+` WPM), **Is It English?** pseudoword rounds, & **Word Gap Fill** C-tests. |
| **Library & Uploads** | `/workspace/upload`, `/saved-words` | Personal CSV/TSV word banks & reference cards separate from flashcard queues. |
| **IELTS / DET Workspaces** | `/ielts-workspace/*`, `/det-workspace/*` | Full-width exam dashboards with contextual sidebar switching *(Coming Soon previews)*. |

---

## System Architecture

```mermaid
flowchart LR
  SPA["spellycraft-web<br/>React 19 · Vite 8 · Tailwind v4"] -->|Anon Key + RLS| SB["Supabase<br/>Auth · PostgREST · Storage · Signed RPCs"]
  SPA -->|JWT Bearer Token| SRV["spellycraft-server (:5000)<br/>Express TTS · node-edge-tts"]
  SRV -->|Mounted /api/ai/*| AI["AI Service<br/>Gemini · NVIDIA NIM"]
  AI -->|Signed RPC| SB
```

- **Zero `service_role` in Client or TTS:** All normal app reads/writes use browser PostgREST + Postgres Row-Level Security (`anon` key).
- **Pre-Rendered First-Wave SEO:** `npm run build` compiles `24` indexable routes into `public/sitemap.xml` and injects semantic fallback HTML across `71` built route pages plus `@graph` `WebSite` / `Organization` JSON-LD.

---

## Quick Start

```bash
# 1. Speech & AI backend (optional locally; public hero uses Web Speech)
cd spellycraft-server && cp .env.example .env && npm install && npm run dev

# 2. Frontend web app
cd spellycraft-web && cp .env.example .env && npm install && npm run dev
```

### Verification Gate

```bash
cd spellycraft-web
npm run lint && npm test && npm run security:scan && npm run build
```

---

## Documentation Index

| Document | Contents |
|---|---|
| **[docs/MANUAL.md](docs/MANUAL.md)** | Complete **User Manual & Project Guide** (feature walkthroughs, routes, RLS rules, troubleshooting) |
| **[docs/architecture.md](docs/architecture.md)** | System topology, RPC contracts, caching, & security boundary model |
| **[docs/ieltsmock.md](docs/ieltsmock.md)** | Cambridge 15–20 + 5 original IELTS mocks, 21+ question types & audio streaming plan |
| **[docs/DETmock.md](docs/DETmock.md)** | Adaptive Duolingo English Test (`10–160` scale) & 13 task specifications |
| **[docs/runbook.md](docs/runbook.md)** | Production operations, monitoring, & incident steps |
| **[database/README.md](database/README.md)** | Schema setup & migration apply order |
