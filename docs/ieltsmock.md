# IELTS Mock Suite Architecture Blueprint (`ieltsmock.md`)

> **Status**: Experimental Showcase Live ("Coming Soon" routes scaffolded) · **Reference Platform**: `https://ieltsly.ai`

---

## 1. Scope & Mock Inventory
- **Cambridge Tests**: Cambridge IELTS **15, 16, 17, 18, 19, 20** (`6 books × 4 tests = 24 complete mocks`, **Academic + General Training Reading/Writing tracks**).
- **Unique Original Mocks**: **5 SpellyCraft Original Full Mocks** (`SC-IELTS-01` to `SC-IELTS-05`) calibrated to current CD IELTS difficulty for public marketing previews, SEO indexing, and copyright-safe promotional testing.
- **Individual Skill & Question-Type Drills**: Standalone part-based and question-type drills extracted cleanly from every mock.

---

## 2. Route Map & Contextual Sidebar Architecture

### URL & SEO Strategy (`www.spellycraft.com/ielts-workspace/...` vs `ielts.spellycraft.com`)
- **Recommendation**: Host all routes on the main origin (`www.spellycraft.com/ielts` for public SEO landing/previews and `www.spellycraft.com/ielts-workspace/*` for authenticated practice).
  - **Why**:
    1. **Google Search Console & Domain Authority**: Google indexes `ielts.spellycraft.com` as an independent property, splitting backlinks. Subfolders inherit SpellyCraft's primary domain trust immediately.
    2. **Shared Supabase Auth (`localStorage`)**: Browser `localStorage` is isolated per origin; moving to a subdomain logs learners out unless Supabase cookies are re-architected for `.spellycraft.com`.
    3. **Promo Subdomains Later**: If you want `ielts.spellycraft.com` for ads or offline campaigns, configure a **301/308 redirect** in Vercel (`ielts.spellycraft.com/:path* -> https://www.spellycraft.com/ielts/:path*`).
  - **Copyright Hygiene**: Expose `/ielts` and the **5 Unique Original Mocks** publicly for search indexing (`index, follow`), while keeping Cambridge 15–20 datasets authenticated (`noindex, nofollow`).

### Workspace & Public Routes
| Route | UI Title | Purpose |
| :--- | :--- | :--- |
| `/ielts` | IELTS Mock Hub (Public) | Indexable overview linking into `/ielts-workspace/dashboard` |
| `/ielts-workspace/dashboard` | **Overview** | 4-skill band gauges, target vs. current band, weakest question types, recent mocks |
| `/ielts-workspace/full-mock` | Full Mock Exam | 4-module sequential test (~2h 45m) with **Practice Mode** vs. **Real CD IELTS Mode** |
| `/ielts-workspace/listening-mock` | Listening Mock | Part 1–4 full sections (`40Q`, `30m`), Cambridge 15–20 + 5 original |
| `/ielts-workspace/reading-mock` | Reading Mock | Academic & GT 3-passage mocks (`40Q`, `60m`) with resizable split-screen |
| `/ielts-workspace/writing-mock` | Writing Mock | Task 1 (`150w+`, chart/map/letter) & Task 2 (`250w+`, essay) + AI rubric |
| `/ielts-workspace/speaking-mock` | Speaking Mock | 3-part live room: Part 1 Interview, Part 2 Cue Card (`1m prep / 2m talk`), Part 3 Discussion |
| `/ielts-workspace/listening-question-type` | Listening Question Types | Targeted drills across all 11 Listening formats |
| `/ielts-workspace/reading-question-type` | Reading Question Types | Targeted drills across all 10+ Reading formats |
| `/ielts-workspace/progress-report` | Progress Report | Per-module band trend, per-question-type accuracy matrix, mistake review |
| `/ielts-workspace/global-score-board` | Global Score Board | Opt-in ranked candidate leaderboard & percentile benchmarks |

### Contextual Sidebar Switch (`NavigationDock`)
- Main SpellyCraft sidebar displays an **Exam Prep** group (`IELTS Workspace`, `DET Workspace`).
- Entering `/ielts-workspace/*` transitions the left sidebar (`animate-tab-enter`) to **IELTS Navigation** with a pinned **`← Back to SpellyCraft`** button returning to `/workspace/dashboard`.

---

## 3. Question Types Supported

### Listening (11 Types)
1. Form Completion
2. Note Completion
3. Table Completion
4. Flow-chart Completion
5. Summary Completion
6. Sentence Completion
7. Short-Answer Questions
8. Multiple Choice (Single Answer)
9. Multiple Choice (Multiple Answers)
10. Matching Features / Categories
11. Plan / Map / Diagram Labelling

### Reading (Academic & General Training)
1. True / False / Not Given (`T/F/NG`) & Yes / No / Not Given (`Y/N/NG`)
2. Matching Headings
3. Matching Information (Paragraph Location)
4. Matching Features
5. Matching Sentence Endings
6. Multiple Choice (Single & Multiple)
7. Summary / Note / Table / Flow-chart Completion
8. Diagram Label Completion
9. Sentence Completion & Short-Answer Questions

### Writing & Speaking
- **Writing Task 1 (Academic)**: Line Graph, Bar Chart, Pie Chart, Table, Process Diagram, Map, Mixed Visuals.
- **Writing Task 1 (GT)**: Formal, Semi-formal, Informal Letters.
- **Writing Task 2**: Opinion, Discussion, Advantages/Disadvantages, Problem-Solution, Two-Part Essays.
- **Speaking**: Part 1 Interview -> Part 2 Cue Card (countdown prep + talk) -> Part 3 Abstract Discussion.

---

## 4. Audio Storage, Page-Load Safety & Streaming Strategy

### Does storing MP3s in `public/audio/...` slow down initial site load?
- **No — Zero bytes are downloaded on site entry.** Files inside `spellycraft-web/public/audio/...` are **not** bundled into Vite's JS chunks and only fetch when `<audio>` mounts on an active Listening screen.
- Using `<audio preload="none">` with Vercel/CDN **HTTP `206 Partial Content` byte-range streaming**, opening a Listening test streams only small (~64–256 KB) playback chunks on demand—users do **not** download the entire archive up front.

### Storage Ceiling & Recommended Hybrid Split
| Stage | Audio Count | Approx. Size (64 kbps Mono MP3/Opus) | Recommended Storage |
| :--- | :--- | :--- | :--- |
| Experimental Showcase / 5 Original Mocks | 20 sections (~5 min each) | ~35–50 MB | `public/audio/ielts/` or `spellycraft-server` Neural TTS + Cloudflare R2 |
| Full Cambridge 15–20 (24 tests × 4 parts) | 96–116 tracks | ~400 MB–900 MB | **Cloudflare R2** (`0` egress cost) or **Supabase Storage** public bucket `mock-audio` |
| Premium / Custom Generated Audio | Dynamic | Grows over time | **Cloudflare R2 / Supabase Storage** (`audio_url` in Postgres) |

- **Encoding Target**: Convert Listening MP3s to **48–64 kbps Mono (`24 kHz`)** speech-optimized Opus/MP3 (`~2.4 MB` per 5-minute track).
- **Practice vs. Real CD IELTS Audio Controls**:
  - *Practice Mode*: Seek bar, `0.85x / 1.0x / 1.25x` speed selector, and synced clickable Transcript (`transcript_segments` JSONB timestamps).
  - *Exam Mode*: Transcript & seek bar disabled, `1.0x` locked, single playback + candidate volume slider.

---

## 5. UI Patterns & SpellyCraft Component Reuse
- **Resizable Split-Screen Reading & Writing**: Reuse SpellyCraft's vertical `role="separator"` splitter from `ReadingSpeedBuilder.jsx`, **Geist** (`.font-reading`) passage typography, `80%–160%` zoom, passage text highlighting, `QuickDictionaryLookup` inline save-to-cards, and compact half-circle gauges (`SpeedometerGauge`) on Overview.
- **Pre-Test Mode Toggle**: `Practice Mode` (untimed/timed + transcript + dictionary) vs. `Real CD IELTS Exam Mode` (dark header, Candidate ID, countdown, auto-submit, `Mark for Review` palette).
- **AI Scoring (via `aiService` / Supabase Edge Function — keeping `spellycraft-server` strictly TTS-only)**:
  - Writing evaluated across **TA/TR, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy** (`0–9` per criterion + highlighted sentence fixes).
  - Speaking captured via browser `MediaRecorder` -> ephemeral transcript + **Fluency, Lexical Resource, Grammar, Pronunciation** band estimates (avoid permanent raw audio storage for free users unless opted-in).

---

## 6. Proposed Supabase Schema (Future Migration)
- `ielts_mocks` (`id`, `slug`, `source` `'cambridge_15'..'cambridge_20' | 'spellycraft_original'`, `track` `'academic' | 'gt'`, `title`, `is_public_preview`, `published_at`)
- `ielts_sections` (`id`, `mock_id`, `skill` `'listening' | 'reading' | 'writing' | 'speaking'`, `part_number`, `title`, `passage_or_prompt` jsonb, `audio_url`, `transcript_segments` jsonb, `duration_seconds`)
- `ielts_questions` (`id`, `section_id`, `question_number`, `question_type`, `prompt` jsonb, `options` jsonb, `answer_key` jsonb, `evidence_locator` text)
- `ielts_attempts` (`id`, `user_id`, `mock_id`, `mode` `'practice' | 'exam'`, `skill_scope`, `answers` jsonb, `scores` jsonb, `overall_band` numeric(2,1), `completed_at`)
- **Security & RLS**: Answer keys (`answer_key`) should only be returned after submission via a `SECURITY DEFINER` grading RPC (`grade_ielts_attempt`) rather than exposed directly on unsubmitted `SELECT`, and `global-score-board` reads from an anonymized `SECURITY DEFINER` view/RPC exposing only opt-in display name & band metrics.
