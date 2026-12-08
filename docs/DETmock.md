# Duolingo English Test (DET) Mock Suite Blueprint (`DETmock.md`)

> **Status**: Experimental Showcase Live ("Coming Soon" routes scaffolded) · **Reference Platform**: `https://lumetest.com`

---

## 1. Scope & Product Architecture
- **Platform Positioning**: Adaptive Reading/Listening + Timed Writing/Speaking Duolingo English Test preparation (~1 hour full mock + all **13 individual DET question types**).
- **SpellyCraft Synergy**: Directly extends SpellyCraft's existing **Is It English?** engine (`Read & Select`), **Word Gap Fill** C-Test engine (`Read & Complete` / `Fill in the Blanks`), **Dictation** TTS engine (`Listen & Type`), and **AI Assistance** rubric pipeline.

---

## 2. Route Map & Contextual Sidebar Architecture

### URL & SEO Strategy (`www.spellycraft.com/det-workspace/...`)
- **Subfolder URLs**:
  - Public indexable SEO hub: `https://www.spellycraft.com/det`
  - Authenticated DET workspace: `https://www.spellycraft.com/det-workspace/*`
  - Optional future promotional domain (`det.spellycraft.com`) configured as a **301/308 redirect** to `https://www.spellycraft.com/det` so Search Console ranking signals and Supabase `localStorage` auth sessions remain unified.

### Routes Overview
| Route | UI Title | Purpose |
| :--- | :--- | :--- |
| `/det` | DET Mock Hub (Public) | Indexable DET overview, 13-task format guide, link to workspace |
| `/det-workspace/dashboard` | **Overview** | Overall `10–160` gauge + Literacy, Comprehension, Conversation, Production subscores |
| `/det-workspace/full-mock` | Full Adaptive Mock | ~60-minute Computer Adaptive Test (`CAT`) + timed production prompts |
| `/det-workspace/reading-practice` | Reading Practice | Grouped drills for the 4 Reading task families |
| `/det-workspace/listening-practice` | Listening Practice | Grouped drills for Listen & Type + Interactive Listening |
| `/det-workspace/writing-practice` | Writing Practice | AI-scored photo description, interactive writing, and writing sample |
| `/det-workspace/speaking-practice` | Speaking Practice | Browser microphone recording drills across all 4 speaking formats |
| `/det-workspace/question-type-practice` | 13 Question Types | Dedicated launcher & bank for all 13 official DET task types |
| `/det-workspace/progress-report` | Progress Report | Subscore trajectory (`10–160`), per-task accuracy & response speed stats |
| `/det-workspace/global-score-board` | Global Score Board | Opt-in DET mock leaderboard & CEFR / IELTS / TOEFL concordance check |

### Contextual Sidebar Switch (`NavigationDock`)
- Selecting **DET Workspace** from SpellyCraft's **Exam Prep** sidebar group transitions the sidebar into **DET Navigation** with a top **`← Back to SpellyCraft`** button returning cleanly to `/workspace/dashboard`.

---

## 3. Complete 13 DET Question Types Matrix

### A. Adaptive Reading
1. **Read and Select** (`5s` per word): Real English word vs. plausible pseudoword binary (`Yes` / `No`) — directly powered by SpellyCraft's pseudoword engine + lexical deck.
2. **Fill in the Blanks** (`20s`): Sentence context containing one incomplete word with per-letter boxes.
3. **Read and Complete** (`3 min`): Academic C-Test paragraph where second halves of selected words are masked into individual editable letter boxes.
4. **Interactive Reading** (`7–8 min`, `6` sequential sub-questions on one passage):
   - Q1: Complete the Sentences (6 inline `<select>` blanks)
   - Q2: Complete the Passage (insert missing connecting sentence)
   - Q3–Q4: Highlight the Answer (click-select exact evidence span in passage)
   - Q5: Identify the Idea (4-option main theme)
   - Q6: Title the Passage (4-option best title)

### B. Adaptive Listening
5. **Listen and Type** (`60s`, **max `3` replays**): Audio playback (`1x` lock, remaining replay badge) + exact sentence transcription box.
6. **Interactive Listening** (`6m 30s` Listen & Complete/Respond + `75s` Summarize the Conversation): Multi-turn academic dialogue with `4–5` selectable responses + typed summary at the end.

### C. Timed Writing (`AI SCORING`)
7. **Write about the Photo** (`60s`): Single photo prompt + live word/paragraph counter (`min ~30–50w`).
8. **Interactive Writing** (`5 min` Part 1 + `3 min` Part 2 follow-up): Two-stage connected essay prompt.
9. **Writing Sample** (`30s` prep / `5 min` writing): Extended academic argument essay.

### D. Timed Speaking (`AI SCORING`)
10. **Speak about the Photo** (`20s` prep / `90s` record): Photo stimulus + Web `MediaRecorder` UI.
11. **Read, then Speak** (`20s` prep / `90s` record): Written topic card with `3–4` bullet points.
12. **Speaking Sample** (`30s` prep / `1–3 min` record): Open-ended extended talk.
13. **Interactive Speaking** (`6` turns, `35s` per turn): Simulated interviewer audio/text prompt per turn + live recording cadence.

---

## 4. Computer Adaptive Testing (CAT), Audio & Media Storage

### Lightweight Adaptive Algorithm (5 Difficulty Tiers)
- Tag every objective item (`Read & Select`, `Fill in the Blanks`, `Read & Complete`, `Listen & Type`, `Interactive Reading/Listening`) with `difficulty_tier` (`1` = CEFR A2 to `5` = CEFR C2).
- Start full mock at Tier `3` (`~100` scale). On each submission:
  - Accuracy `>= 80%` moves next item selection to `min(5, tier + 1)`.
  - Accuracy `< 50%` moves next item selection to `max(1, tier - 1)`.
  - Never repeat previously attempted `item_id`s for the same `user_id` (`ORDER BY` / exclusion set).

### Audio & Photo Asset Strategy
- **Listen & Type / Interactive Listening / Interactive Speaking prompts**:
  - Generate crisp single/multi-speaker audio via existing `spellycraft-server` Neural TTS (`POST /api/audio/synthesize`) cached as `48 kbps` Mono Opus/MP3 in **Cloudflare R2** or **Supabase Storage (`det-media`)** (or tiny sample clips in `public/audio/det/` with `preload="none"` so landing/app bundle weight stays `0 KB`).
- **Photo Prompts (`Write about the Photo`, `Speak about the Photo`)**: Optimized `.webp` (`<= 80 KB` each) stored in `public/images/det/` or R2/Supabase Storage.
- **Candidate Speaking Capture**: Browser `MediaRecorder` (`audio/webm;codecs=opus`) transcribed & scored ephemerally so free practice incurs zero recurring candidate audio storage bills.

---

## 5. Scoring (`10–160`), Subscores & Concordance Matrix

### DET Scoring Formulas
- **4 Integrated Subscores** (`10–160`, increments of `5`):
  - **Literacy** = Reading + Writing
  - **Comprehension** = Reading + Listening
  - **Conversation** = Speaking + Listening
  - **Production** = Speaking + Writing
- **Overall Score** = Average of the four subscores rounded up to the nearest `5` (`10–160`).
- **Writing & Speaking AI Rubric Bars** (`0–5` scale shown alongside inline grammar/lexis corrections): **Grammar**, **Vocabulary**, **Detail**, **Length & Relevance**.

### Reference Concordance Table (Included on `/det-workspace/global-score-board` & `/det`)
| DET (`10–160`) | CEFR | IELTS Band Estimate |
| :--- | :--- | :--- |
| `150–160` | C2 | `8.0–9.0` |
| `130–145` | C1 | `7.0–7.5` |
| `105–125` | B2 | `5.5–6.5` |
| `75–100` | B1 | `4.5–5.0` |
| `10–70` | A1–A2 | `<= 4.0` |

---

## 6. Proposed Supabase Schema (Future Migration)
- `det_items` (`id`, `task_type` `'read_and_select' .. 'interactive_speaking'`, `difficulty_tier` smallint `1..5`, `prompt_payload` jsonb, `media_url`, `answer_key` jsonb, `time_limit_seconds`)
- `det_attempts` (`id`, `user_id`, `mode` `'full_mock' | 'module' | 'question_type'`, `overall_score` smallint, `literacy` smallint, `comprehension` smallint, `conversation` smallint, `production` smallint, `started_at`, `completed_at`)
- `det_responses` (`id`, `attempt_id`, `item_id`, `response_payload` jsonb, `is_correct` boolean, `ai_feedback` jsonb, `elapsed_seconds`)
- **Security & RLS**: Per-user `auth.uid() = user_id` policies on `det_attempts` & `det_responses`; objective item grading executed server-side inside a `SECURITY DEFINER` RPC (`grade_det_response`) so `answer_key` never ships early to the client.
