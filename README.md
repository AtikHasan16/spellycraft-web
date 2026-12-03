# SpellyCraft — Linguistic Mastery Platform

> **Hear it. Spell it. Own it.**
> A focused orthography and auditory spelling mastery tool designed to test acoustic recall without visual bias, and achieve instinctive vocabulary retention.

**Live site:** [https://www.spellycraft.com](https://www.spellycraft.com)

---

## 📸 Screenshots

Captured from the live production deployment at a 1440×900 viewport. The deployed
build ships in its dark palette; every screen also has a light palette (see
[Theming](#-theming--design-system)).

### 1. Landing page

![SpellyCraft landing page with the multi-mode practice preview](docs/screenshots/home.jpg)

The hero states the promise in plain terms — ear-to-spelling recall across 2,000+
academic words, segmented word tiles inside real passages, 210+ WPM fluency, and
grammar — with three buttons: **Enter Workspace** for returning learners,
**Create Free Account** for first-timers, and **Hear Sample** to audition the
voice before signing up. The card on the right is a working preview of the four
practice modes — Dictation, Gap Fill, 3-Pass Reading, and Is It English? — so a
visitor can switch modes and read what each one trains without leaving the page.

The section below it, *"Fixing a word is not the same as knowing it,"* is the
product argument: spell-check red underlines hide recurring errors, while active
retrieval changes how you hear, spell, read, and recognise words under time
pressure.

### 2. Public dictionary

![SpellyCraft public dictionary with IPA lookup and reserved sponsor slots](docs/screenshots/dictionary.jpg)

A login-free English dictionary and audio lookup: type a word (or tap a featured
term) to get IPA transcription, speech pronunciation, definitions, synonyms, and
antonyms. It doubles as the quick-lookup surface for words you meet outside the
workspace, with a "save words inside workspace" hand-off for signed-in learners.
The three bordered blocks labelled *Ad Showcase* are reserved partner placements
(728×90 leaderboard, 300×250 medium rectangle, native content card) — fixed-height
and layout-shift-safe, so a sponsor unit can never push the dictionary around.

### 3. Sign in

![SpellyCraft sign-in page with Google and email options](docs/screenshots/login.jpg)

Google OAuth or email/password, with an inline "forgot password?" flow. The
right-hand panel is a rotating feature carousel rather than decoration: each
slide is a real product mock (waveform pronunciation card, spell-the-tiles card,
timed reading card, headword study card) with a caption explaining the feature it
depicts. The footer carries the installable-app entry point alongside the normal
links.

### 4. Pricing

![SpellyCraft pricing page showing the single free tier and feature grid](docs/screenshots/pricing.jpg)

One tier, **$0 / forever**, no subscriptions and no feature gates. The grid is
effectively the feature inventory: 2,000+ vocabulary words, natural audio for
every word, spelling practice, flashcards, random quizzes, personal vocabulary
uploads, AI vocabulary support, grammar assistant, the 3-Pass Reading Speed
Builder (Wikipedia / scientific articles / pasted passages, up to 220+ WPM), Word
Gap Fill & Is It English?, Quick Dictionary Lookup, and Saved Word Cards.

### 5. Support — Donate tab

![SpellyCraft support page, Donate tab, showing impact cards and payment options](docs/screenshots/support-donate.jpg)

Where contributions go — neural voice audio, servers and database, new IELTS
content, and keeping the platform free — followed by international routes (Buy Me
a Coffee, PayPal) and Bangladesh mobile banking (bKash, Nagad, Rocket) with
one-tap copy buttons (the account numbers are placeholders in this capture).
Contributions are voluntary and unlock no extra lessons.

### 6. Support — Work with Us tab

![SpellyCraft support page, Work with Us tab, showing the volunteer programme](docs/screenshots/support-volunteer.jpg)

The volunteering hub: the mission and why help is needed, contributor benefits
(formal letter of appreciation, verified recommendation, featured profile,
priority for future paid roles), a compensation notice, contributor pathways, and
a login-free application form with a live editable message preview.

Both tabs share one URL and are deep-linkable (`?tab=donate` / `?tab=volunteer`),
and a half-filled application survives a tab switch because both panels stay
mounted.

To regenerate a capture, headless Chrome writes PNG; the files committed here are
the same captures re-encoded to JPEG (~88 quality) to keep the repo small:

```bash
chrome --headless=new --window-size=1440,900 \
  --screenshot=home.png https://www.spellycraft.com/
```

---

## 🎯 Pedagogical Philosophy

Traditional vocabulary flashcards display the word first, inducing cognitive visual bias. **SpellyCraft** flips this dynamic entirely:

1. **Zero Distraction**: Absence of visual cues forces purely auditory-orthographic neuro-mapping.
2. **Acoustic Accuracy**: Calibrated speech synthesis enunciations covering high-friction phonemic transitions.
3. **Systematic Retention**: Spaced repetition, instant pedagogical rule explanations, and target-incorrect practice.

---

## 🧭 Product Tour

### Public surface

| Route | Purpose |
|---|---|
| `/` | Landing page and product argument, with a live mode preview |
| `/dictionary` | Public IPA / audio dictionary and word lookup |
| `/pricing` | The free tier, stated in full |
| `/about` | Mission, who the tool is for, the team |
| `/resources` | Free study library; curated documents appear here once published |
| `/support-us` | Donate and volunteer, in two tabs |
| `/login`, `/register` | Authentication and onboarding |
| `/contact`, `/terms`, `/privacy` | Contact, legal, and privacy |
| `/help` | Help assistant |

### The workspace (`/workspace/*`)

Everything behind sign-in lives in a distraction-free canvas with a floating
navigation dock rather than a persistent header:

- **Flashcard drill** — hear the word, spell it, then reveal a four-part study
  card: target word with part of speech, Bengali meaning, synonym tags, and an
  italicised academic usage example. "Practice incorrect only" isolates the
  misspellings.
- **Spelling practice** — dictation rounds with immediate per-letter correction
  and an accuracy history rather than a single score.
- **Grammar drills** — subject-verb agreement, appropriate prepositions, and a
  mixed master drill, each with the rule explanation shown the moment you answer.
- **Skills Lab** — three tabbed trainers, each remembering its last tab per user:
  - **3-Pass Reading Speed** — timed passes from 140 toward 220+ WPM with a
    three-word eye-glide pacer, adjustable paragraph scope, and achieved-WPM
    reporting against the IELTS 200+ target.
  - **Is It English?** — fast yes/no discrimination between real words and
    pseudo-words, using timed decks tuned to your word count and difficulty.
  - **Word Gap Fill** — complete partial-letter word tiles inside connected prose.
- **Saved Word Cards** — clean reference cards kept from reading passages and
  Quick Dictionary. Deliberately not flashcards, so reference use never inflates
  your review queue.
- **Library and uploads** — browse the curated corpus or import your own word
  lists; personal uploads stay separate from the official corpus and play through
  browser speech synthesis.
- **Community** — feature requests, bug reports, and developer applications, with
  verified contributor profiles and shareable release changelogs.
- **Profile and dashboard** — progress history, mastery dials, saved words,
  account settings.
- **Admin** — user directory and roles, corpus and vocabulary monitor with bulk
  uploads, community moderation, volunteer requests, and AI usage analytics.

### Design intent

The public pages lead with a dark editorial surface and a single accent colour;
the workspace strips the chrome back to one floating navigation dock so the only
thing on screen is the word being tested. Every interactive target is at least
44 px, and the typography floor is 16 px regardless of viewport.

---

## 🎨 Theming & Design System

SpellyCraft uses Tailwind v4 `@theme` tokens mapped to CSS variables, so a single
class set renders correctly in every palette. Five user-selectable preferences
are stored in `localStorage` and applied before first paint:

| Preference | Look |
|---|---|
| System | Follows the OS appearance |
| Light Daylight | Crisp white canvas, plum accent |
| Plum Night | Soft plum twilight (the default public look) |
| Charcoal Black | Minimal monochrome `#121212` |
| Midnight Slate | Onyx / jet black with blue-slate accents |

Brand tokens are constant across palettes; only the surface layer changes:

- **Primary / Active Accent**: Deep Muted Plum (`#6D4E56`)
- **Hover State**: `#5A3E45`
- **Accent Tint**: `rgba(109, 78, 86, 0.08)` (`plum-light`)
- **Accent Border**: `rgba(109, 78, 86, 0.20)` (`plum-border`)
- **Text Primary**: `--text-primary` (`#1F2937` in light, inverted in dark)
- **Text Secondary**: `--text-muted` (`#6B7280` in light)
- **Surfaces**: `--surface-nav`, `--surface-hero`, `--surface-section`,
  `--surface-1`, `--surface-card-soft`, `--surface-card-accent`
- **Typography Floor**: Universal `Roboto` with an absolute floor of `>= 1rem`
  (`16px`) across interactive text, badges, and inputs.
- **Zero Distraction Navigation**: No top headers or cluttered banners in the
  workspace canvas. Navigation is a floating vertical dock (desktop) and floating
  bottom nav (mobile), with the theme switcher docked beside it.

The theme is a preference, not a style fork: components use `theme-*` utilities
(`theme-card`, `theme-badge`, `theme-floating-panel`, …) instead of hard-coded
backgrounds, which is why the same JSX renders in all five palettes.

---

## 🚀 Key Features

### 1. Authentication
- Sign in with Supabase Auth using Google or email/password, with OTP and
  password-reset flows.
- User profile and role information is stored in Supabase; database access is governed by row-level security policies.

### 2. Auditory Vocabulary Flashcards
- **Front Side (Recall)**: Web Speech API pronunciation trigger with interactive waveform visualization and keyboard-friendly text spelling submission.
- **Back Side (Study Card)**: 4-row structured pedagogical layout:
  1. Target Word + Part of Speech (POS)
  2. Bengali Meaning
  3. Synonym Tags
  4. Italicized Academic Usage Example
- **Practice Incorrect Only**: Instantly isolates misspellings for targeted drills.

### 3. Spelling & Dictation Practice
- Hear a word, type it, and get immediate per-letter correction feedback.
- Accuracy is tracked in the mastery history so repeat sessions target weak words.

### 4. Grammar Drills
- Modules for high-frequency patterns including **Subject-Verb Agreement**, **Appropriate Prepositions**, and **Mixed Master Drill**.
- Instant rule explanations displayed immediately upon answer selection.

### 5. Vocabulary Library & Personal Uploads
- A curated 2,000+ word academic corpus organised by topic and destination tab.
- Bulk sheet imports for administrators, plus personal uploads for learners.
- User-uploaded words play through browser speech synthesis by default and are
  never mixed into the official corpus.

### 6. Quick Dictionary & Saved Word Cards
- Public IPA, audio, and definition lookup, with the same lookup available inline
  while reading.
- Save any word as a clean reference card; saved cards are separate from the
  flashcard review queue.

### 7. Skills Lab
- **3-Pass Reading Speed** — timed passes building from 140 toward 220+ WPM, a
  three-word eye-glide pacer, and achieved-WPM reporting against the IELTS target.
- **Is It English?** — timed real-word vs pseudo-word discrimination.
- **Word Gap Fill** — segmented letter completion inside connected passages.

### 8. AI Vocabulary Support
- Authenticated meaning and definition generation through a separate AI service,
  with per-user minute and daily quotas.
- Admin-only aggregated usage analytics, with prompt text and generated output
  kept out of the logs.

### 9. Community & Contribution
- Public board for feature requests and bug reports, plus developer applications
  and verified contributor profiles.
- Ticket chat with encrypted messaging between members and maintainers.
- A login-free volunteer programme for software and English-linguistics
  contributors, with an admin review queue and an admin notification bell.

### 10. Role-Gated Capabilities
- **General**: Access to vocabulary and grammar study modules, plus personal uploads.
- **Admin**: Access to administrative dashboards and corpus management.

### 11. Installable Web App
- A web manifest and service worker make the site installable from the browser
  ("Install app" in the footer) without a separate store listing.

---

## 🛠️ Tech Stack

### Frontend (`spellycraft-web`)
- **React 19** + **Vite 8**
- **Tailwind CSS v4** (`@tailwindcss/vite`) + **DaisyUI v5**
- **React Router**
- **React Icons** (filled Heroicons `hi2`)
- **Supabase Auth and Postgres** (direct client access protected by RLS)

### Backend services (`server`)
- **Express.js** and **node-edge-tts** for server-side speech generation
- TTS is an authenticated, rate-limited service. A separately launched AI
  process provides authenticated vocabulary meaning/definition generation and
  admin-only aggregated usage analytics.
- Normal application data access uses Supabase PostgREST with RLS; there are no
  general-purpose CRUD routes or service-role credentials.

---

## Architecture & Data Contracts

For the complete technical specification of the system topology, single-pipeline data contract, database RPCs, security boundary model, and caching architecture, see **[`docs/architecture.md`](./docs/architecture.md)**.

- `src/App.jsx` owns route composition. Route screens are lazy-loaded and have
  loading and render-error fallbacks.
- `src/auth/` owns session/profile synchronization and focused sign-in, OTP,
  password-reset, and account-action hooks. `src/context/AuthContext.jsx`
  composes these behind the existing `useAuth()` interface; `ThemeContext`
  handles palette preference and pre-paint application.
- `src/services/` contains focused domain services (`vocabularyService.js`, `progressService.js`, `adminService.js`, `auditService.js`, `grammarService.js`, `studySessionService.js`). `apiClient.js` remains a compatibility facade.
- `src/features/` contains feature-specific UI (admin directory, user inspector,
  role changes, audit tables, Skills Lab trainers, community surfaces), while
  `src/components/` and `src/hooks/` hold reusable UI and interaction behavior.
- Application data flows from React screens directly to Supabase Auth/PostgREST, with row-level security enforcing access. Authenticated speech requests use the separate Express TTS service.

---

## 🏃 Getting Started

### Supabase database setup

- For an existing Supabase project, run [`database/security_policies.sql`](./database/security_policies.sql) in the Supabase SQL Editor to apply the RLS and role-protection changes. This migration does not insert seed data.
- For a new project, run [`database/schema.sql`](./database/schema.sql) first, then run the security migration. Its seed inserts are idempotent.
- Feature migrations live in [`database/migrations/`](./database/migrations/), each with a matching `*_rollback.sql`. See [`database/README.md`](./database/README.md) for the apply order.

### 1. Start the Backend Server

```bash
cd ../server
npm install
npm run dev
# Server will run on http://localhost:5000
```

### 2. Start the Frontend Client

```bash
npm install
npm run dev
# Vite client will run on http://localhost:5173
```

Configure frontend values from `.env.example` and the TTS service values from
`../server/.env.example`. The service needs the Supabase anon key to verify
sessions, not a service-role key. Public landing-page audio uses browser speech
synthesis; authenticated workspace audio uses the TTS service.

To enable AI vocabulary definitions, run `npm run dev:ai` from the backend
directory, configure `VITE_AI_BACKEND_URL` in the frontend and the AI provider
settings in the backend environment, and apply the AI migration described in
[`database/README.md`](./database/README.md).

### Verification before a pull request

```bash
npm run lint && npm test && npm run security:scan && npm run build
```
