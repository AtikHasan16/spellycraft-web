# SpellyCraft — Linguistic Mastery Platform

> **Hear it. Spell it. Own it.**
> A focused orthography and auditory spelling mastery tool designed to test acoustic recall without visual bias, and achieve instinctive vocabulary retention.

**Live site:** [https://www.spellycraft.com](https://www.spellycraft.com)

---

## 📸 Screenshots

Captured from the live production deployment at a 1440×900 viewport. Local
development may render a newer or older build depending on the branch.

### 1. Landing page

![SpellyCraft landing page with the audio-first spelling lab preview](docs/screenshots/home.png)

The hero states the promise in plain terms — 2,000+ words with audio and
spelling practice — and the card on the right is a working preview of a spelling
lab session: a word is spoken, the learner types what they heard, and the live
correction shows the misspelling and the correct form side by side. Two entry
points: **Enter Workspace** for returning learners, **Start free practice** for
first-timers.

### 2. Sign in

![SpellyCraft sign-in page with Google and email options](docs/screenshots/login.png)

Google OAuth or email/password, with password reset inline. The right-hand panel
is branding rather than decoration: word mark, phonetic transcription
(`/ˈspel.i.kræft/`), part of speech, and a browser-speech preview of native
phonetics.

### 3. Pricing

![SpellyCraft pricing page showing the single free tier and feature grid](docs/screenshots/pricing.png)

One free tier, **$0 forever**, no subscriptions and no feature gates. The grid is
effectively the feature inventory: 2,000+ vocabulary words, natural audio for
every word, spelling practice, flashcards, random quizzes, personal vocabulary
uploads, AI vocabulary support, grammar assistant, the 3-Pass Reading Speed
Builder, Quick Dictionary Lookup, and Saved Word Cards.

### 4. Support — Donate tab

![SpellyCraft support page, Donate tab, showing impact cards and payment options](docs/screenshots/support-donate.png)

Where contributions go — neural voice audio, servers and database, new IELTS
content, and keeping the platform free — followed by international routes (Buy Me
a Coffee, PayPal) and Bangladesh mobile banking (bKash, Nagad, Rocket) with
one-tap copy buttons. Contributions are voluntary and unlock no extra lessons.

### 5. Support — Work with Us tab

![SpellyCraft support page, Work with Us tab, showing the volunteer programme](docs/screenshots/support-volunteer.png)

The volunteering hub: the mission and why help is needed, contributor benefits
(formal letter of appreciation, verified recommendation, featured profile,
priority for future paid roles), a compensation notice, contributor pathways,
and a login-free application form with a live editable message preview.

Both tabs share one URL and are deep-linkable (`?tab=donate` / `?tab=volunteer`),
and a half-filled application survives a tab switch because both panels stay
mounted.

To regenerate a capture on Windows with Chrome installed:

```bash
chrome --headless=new --window-size=1440,900 \
  --screenshot=docs/screenshots/home.png https://www.spellycraft.com/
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
| `/` | Landing page and product argument |
| `/pricing` | The free tier, stated in full |
| `/about` | Mission, who the tool is for, the team |
| `/resources` | Curated IELTS study documents, filterable by category |
| `/support-us` | Donate and volunteer, in two tabs |
| `/login`, `/register` | Authentication and onboarding |
| `/contact`, `/terms`, `/privacy` | Contact, legal, and privacy |
| `/dictionary` | Quick lookup entry point |

### The workspace (`/workspace/*`)

Everything behind sign-in lives in a distraction-free canvas with a floating
navigation dock rather than a persistent header:

- **Flashcard drill** — hear the word, spell it, then reveal a four-part study
  card: target word with part of speech, Bengali meaning, synonym tags, and an
  italicised academic usage example. "Practice incorrect only" isolates the
  misspellings.
- **Spelling practice** — dictation rounds with immediate correction and an
  accuracy history rather than a single score.
- **Grammar drills** — subject-verb agreement, appropriate prepositions, and a
  mixed master drill, each with the rule explanation shown the moment you answer.
- **Skills Lab** — the 3-Pass Reading Speed Builder: timed reading passes from
  140 toward 220+ WPM with a three-word eye-glide pacer, paragraph scope, and
  instant IPA dictionary popups on any word.
- **Saved Word Cards** — clean reference cards kept from reading passages and
  Quick Dictionary. Deliberately not flashcards, so reference use never inflates
  your review queue.
- **Library and uploads** — browse the curated corpus or import your own word
  lists; personal uploads stay separate from the official corpus.
- **Community** — feature requests, bug reports, and developer applications,
  with verified contributor profiles.
- **Profile and dashboard** — progress history, saved words, account settings.

### Design intent

The public pages lead with an editorial dark surface and a single accent colour;
the workspace strips the chrome back to one floating navigation dock so the only
thing on screen is the word being tested. Every interactive target is at least
44 px, and the typography floor is 16 px regardless of viewport.

---

## 🎨 Strict Aesthetic & Design System

SpellyCraft follows an intentional, minimalist design system tailored for academic focus:

- **Canvas / Background**: Pure White (`#FFFFFF`)
- **Primary / Active Accent**: Deep Muted Plum (`#6D4E56`)
- **Hover State**: `#5A3E45`
- **Text Primary**: Charcoal Body Dark (`#1F2937`)
- **Text Secondary**: Muted Label (`#6B7280`)
- **Card Outline**: Deep Muted Plum with 20% opacity (`rgba(109, 78, 86, 0.20)`), `rounded-xl`
- **Typography Floor**: Universal `Roboto` font with an absolute size floor of `>= 1rem` (`16px`) across all interactive text, badges, and inputs.
- **Zero Distraction Navigation**: No top headers or cluttered banners in the workspace canvas. Navigation is achieved via a floating vertical dock (desktop) and floating bottom nav (mobile).

---

## 🚀 Key Features

### 1. Authentication
- Sign in with Supabase Auth using Google or email/password.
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
- Inline IPA lookup while reading, without leaving the passage.
- Save any word as a clean reference card; saved cards are separate from the
  flashcard review queue.

### 7. Skills Lab — 3-Pass Reading Speed
- Timed reading passes that build from 140 toward 220+ WPM.
- Three-word eye-glide pacer, adjustable paragraph scope, and achieved-WPM
  reporting against the IELTS 200+ target.

### 8. AI Vocabulary Support
- Authenticated meaning and definition generation through a separate AI service,
  with per-user minute and daily quotas.
- Admin-only aggregated usage analytics, with prompt text and generated output
  kept out of the logs.

### 9. Community & Contribution
- Public board for feature requests and bug reports, plus developer applications
  and verified contributor profiles.
- A login-free volunteer programme for software and English-linguistics
  contributors, with an admin review queue.

### 10. Role-Gated Capabilities
- **General**: Access to vocabulary and grammar study modules, plus personal uploads.
- **Admin**: Access to administrative dashboards and corpus management.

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
  composes these behind the existing `useAuth()` interface.
- `src/services/` contains focused domain services (`vocabularyService.js`, `progressService.js`, `adminService.js`, `auditService.js`, `grammarService.js`, `studySessionService.js`). `apiClient.js` remains a compatibility facade.
- `src/features/` contains feature-specific UI (admin directory, user inspector, role changes, audit tables), while `src/components/` and `src/hooks/` hold reusable UI and interaction behavior.
- Application data flows from React screens directly to Supabase Auth/PostgREST, with row-level security enforcing access. Authenticated speech requests use the separate Express TTS service.

## 🏃 Getting Started

### Supabase database setup

- For an existing Supabase project, run [`database/security_policies.sql`](./database/security_policies.sql) in the Supabase SQL Editor to apply the RLS and role-protection changes. This migration does not insert seed data.
- For a new project, run [`database/schema.sql`](./database/schema.sql) first, then run the security migration. Its seed inserts are idempotent.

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
