# SpellyCraft — Complete User & Project Manual

**Platform:** [https://www.spellycraft.com](https://www.spellycraft.com)  
**Repository:** [github.com/AtikHasan16/spellycraft-web](https://github.com/AtikHasan16/spellycraft-web)

---

## Part I — User & Feature Manual

### 1. Account Access, Themes & Navigation

| Feature | How It Works |
|---|---|
| **Sign In / Registration** | Visit `/login` or `/register` (50/50 studio layout). Sign in with **Google OAuth** or Email & Password with Turnstile anti-bot check, OTP verification, and password recovery. Registration accepts `@gmail.com` addresses. |
| **Color Palettes** | Switch anytime via **Theme** in the public navbar, auth corner, or workspace sidebar: *System*, *Light Daylight* (`#4a2c33` accent), *Plum Night* (default `#53323a` accent), *Charcoal Black*, and *Midnight Slate*. |
| **Desktop Workspace Dock** | Expand or collapse the left rail; search routes at the top; expand any group (*Practice*, *Mock Exams*, *Skills Lab*, *Library & Community*, *Administration*). When groups overflow vertically, click the **Up/Down arrow buttons** to scroll cleanly without a visible scrollbar. |
| **Mobile Navigation** | Screens `< 768px` use a floating bottom bar (**Home, Cards, Grammar, Skills, Saved, Menu**) paired with the circular **Quick Dictionary** search trigger (`>= 44px` touch targets, icons-only below `390px` so search never clips). |
| **Installable PWA** | Use **Install app** in the footer or browser menu to install SpellyCraft offline-ready without an app store. |

---

### 2. Free Public Tools (No Sign-In Required)

1. **Public English Dictionary (`/dictionary`)**: Search any English word for IPA phonetic transcription, spoken pronunciation audio, primary definitions, synonyms, antonyms, and contextual examples.
2. **Study Resource Library (`/resources`)**: Browse shared academic word packs, audio-linked printables, and official portals (British Council IELTS, IDP IELTS, Duolingo English Test, Cambridge Dictionary, Oxford Learner's, Academic Word List, Etymonline).
3. **Public IELTS & DET Mock Showcases (`/ielts/*`, `/det/*`)**: Explore section-by-section previews for Cambridge 15–20 + 5 original IELTS mocks (`full-mock`, `listening-mock`, `reading-mock`, `writing-mock`, `speaking-mock`, `listening-question-type`, `reading-question-type`) and Duolingo English Test formats (`full-mock`, `reading-practice`, `listening-practice`, `writing-practice`, `speaking-practice`, `question-type-practice`).
4. **Latest Features Drawer (9-Dot Button)**: Click the `3x3` bento icon on the right side of the public navbar to open the **Latest Features** drawer with a periodic auto-rotating studio spotlight and release history (`v3.2.0` onward).
5. **Pricing & Support (`/pricing`, `/support-us`)**: All core learning features are `$0 / forever`. `/support-us` hosts optional **Donate** and login-free **Work with Us** volunteer application tabs.

---

### 3. Core Workspace Study Modules

#### A. Vocabulary Flashcards (`/workspace/flashcard`)
- **Blind Audio Recall**: SpellyCraft plays pronunciation first without displaying the letters so your ear maps directly to spelling.
- **Reveal Card (4 Layers)**: Target word + Part of Speech, localized native meaning (selectable preferred language), synonym pills, and an italicized academic usage sentence.
- **Category Strip & Mistake Filter**: Step through topic tabs cleanly with `<` / `>` arrows; toggle **Practice Incorrect Only** to isolate misspellings.

#### B. Spelling Practice (`/workspace/spelling`)
- **Acoustic Dictation**: Listen to natural speech and type the exact spelling with per-letter feedback and live streak/accuracy logs.
- **Targeted Retry**: Missed items move straight into a dedicated mistake queue until mastered.

#### C. Grammar Studio (`/workspace/grammar` & `/workspace/grammar/lesson/:topicId`)
- Structured micro-lessons covering **Subject-Verb Agreement**, **Appropriate Prepositions**, modifiers, parallelism, and punctuation, followed by mixed timed drills with immediate rule explanations.

#### D. Skills Lab (`/workspace/skills/:moduleId`)
- **3-Pass Reading Speed (`/workspace/skills/reading-speed`)**:
  - *Pass 1 (Untimed Read)*: Read Wikipedia, scientific, or pasted academic articles smoothly and flag tricky words.
  - *Pass 2 (Vocab Unlock)*: Click any word for inline IPA/audio Quick Dictionary lookup and save it to your reference bank.
  - *Pass 3 (Speed Glide)*: 3-word optical eye-glide pacer building from `140` toward `220+` IELTS-level WPM (up to 10-minute sessions).
- **Is It English? (`/workspace/skills/is-it-english`)**: High-speed Yes/No lexical judgment decks pitting real academic vocabulary against calibrated pseudowords (keyboard shortcuts `Y` / `N`).
- **Word Gap Fill (`/workspace/skills/gap-fill`)**: Interactive C-test segmented letter tiles (`bel[i][e][v][e][s]`) and whole-word completion inside connected academic passages.

#### E. Saved Words, Uploads & Progress Dashboard
- **Saved Word Cards (`/workspace/saved-words`)**: Reference cards collected from Reading Passages and Quick Dictionary searches stay separate from Flashcard mastery queues.
- **Study Uploads (`/workspace/upload`)**: Import private CSV/TSV word sets cleanly (isolated from the public corpus, voiced via browser Speech Synthesis).
- **Dashboard (`/workspace/dashboard`)**: Radial **Speedometer** telemetry dials (*Lexical Mastery*, *Corpus Coverage*, *Retention Index*), daily streaks badge, module launchers, and searchable **Corpus Sets Progress Directory**.
- **Community & AI Help (`/workspace/community`, `/help`)**: Submit feature requests or bug reports with encrypted maintainer threads, or ask the AI Assistant vocabulary/grammar questions within per-user daily quotas.

#### F. Experimental Exam Workspaces (`/ielts-workspace/*`, `/det-workspace/*`)
Switching into an exam workspace seamlessly swaps the sidebar navigation to that exam's dedicated full-width dashboard and displays a **Back to SpellyCraft** shortcut:
- **IELTS Workspace**: *Academic | General Training* switcher, Cambridge 15–20 + SpellyCraft 01–05 chips, 4-skill Bento preview, and question-type matrices (Coming Soon badges active while full audio packs roll out).
- **DET Workspace**: `10–160` integrated score dial (*Literacy, Comprehension, Conversation, Production*), 13 isolated question-type cards, and adaptive tier preview.

---

## Part II — Project & Engineering Manual

### 1. System Architecture

SpellyCraft operates across two sibling git repositories under `E:\SpellyCraft` (no root `.git` or root `package.json`):

| Repository | Stack | Responsibility |
|---|---|---|
| `spellycraft-web/` | React 19, Vite 8, Tailwind CSS v4, DaisyUI v5, React Router | SPA frontend talking directly to Supabase Auth & PostgREST (`anon` key + strict RLS). |
| `spellycraft-server/` | Express (`PORT=5000`), `node-edge-tts`, mounted `ai-service/` | Authenticated rate-limited `POST /api/tts` speech synthesis and `/api/ai/*` definition/meaning/chat endpoints (`service_role` never used in frontend). |

---

### 2. Directory & Layer Map (`spellycraft-web`)

| Path | Ownership |
|---|---|
| `src/App.jsx` | Router composition (`LandingPage` statically imported; workspace routes gated by `ProtectedRoute`; `<PublicRouteLoader />` for delayed public chunk loading). |
| `src/auth/` & `src/context/` | `AuthContext`, `ThemeContext`, OAuth/OTP/recovery hooks. |
| `src/services/` | Domain PostgREST & RPC clients (`vocabularyService`, `progressService`, `dictionaryService`, `savedWordsService`, `adminService`, `aiService`, `speechTts`). |
| `src/features/mock/` | Distinct wide dashboards (`IeltsMockWorkspaceView`, `DetMockWorkspaceView`). |
| `src/components/` | Shared primitives (`PublicNavbar`, `PublicFeaturesDrawer`, `NavigationDock`, `WorkspaceLayout`, `MinimalFooter`, `Skeletons`, `CategoryFilterBar`, `QuickDictionaryLookup`). |
| `src/utils/pageSeo.js` | Single source of truth for route metadata, `robots` directives (`index, follow` vs `noindex, nofollow`), canonicals, and sitemap routes. |
| `scripts/` | Build-time SEO generators (`generate-sitemap.js`, `generate-seo-pages.js`) and `scan-secrets.mjs`. |
| `database/` | Base schema (`schema.sql`), RLS policies (`security_policies.sql`), and paired `YYYYMMDD_<name>.sql` / `_rollback.sql` migrations. |

---

### 3. Security, Database & Auth Boundaries

1. **RLS-First Data Access**: All browser queries use the Supabase `anon` key directly against Postgres RLS policies. Neither frontend nor TTS backend holds a `service_role` key.
2. **Signed Server RPCs**: Cross-user writes or AI/audio inserts go through `SECURITY DEFINER` Postgres functions (`SET search_path`, revoked from `PUBLIC`/`anon`, authenticated by `AI_BACKEND_SIGNING_SECRET`).
3. **Secrets & Env Rules**: Never commit `.env*`; configure only `.env.example` keys. Never expose LLM/TTS keys via `VITE_*`.
4. **Input & Output Safety**: HTML exports use `escapeHtml`; links validate host origins; CSP headers live in `vercel.json`; random deck shuffling uses `secureShuffle` / `secureRandomUUID` (`src/utils/cryptoRandom.js`) instead of `Math.random()`.

---

### 4. SEO & Pre-Render Build Pipeline

Running `npm run build` inside `spellycraft-web/` executes three chained steps:
1. `node scripts/generate-sitemap.js`: Writes `public/sitemap.xml` from `INDEXABLE_PAGE_PATHS` (`24` public URLs including `/`, `/dictionary`, `/ielts/*`, `/det/*`, `/resources`, `/pricing`, `/about`, `/contact`, `/support-us`, `/terms`, `/privacy`).
2. `vite build`: Compiles optimized chunks into `dist/`.
3. `node scripts/generate-seo-pages.js`: Emits `dist/<route>/index.html` (`71` routes) with per-route `<title>`, `<meta name="description">`, `<meta name="robots">`, Open Graph / Twitter tags (`logo192.png`), canonical link, and semantic `<main data-seo-fallback="true">` HTML for first-wave crawling before React mounts.
4. Homepage `index.html` includes `@graph` JSON-LD defining `WebSite`, `Organization`, and `WebApplication` schemas.

---

### 5. Local Setup & Verification Commands

#### Prerequisites
Node.js LTS, npm, and a configured Supabase project (`database/schema.sql` + `database/security_policies.sql` + migrations in `database/README.md`).

#### Frontend (`spellycraft-web/`)
```bash
cd spellycraft-web
cp .env.example .env      # fill Supabase URL, anon key, Turnstile sitekey
npm install
npm run dev               # Vite dev server on :5173
```

#### Speech & AI Service (`spellycraft-server/`)
```bash
cd spellycraft-server
cp .env.example .env      # fill Supabase URL/anon key, AI keys & signing secret
npm install
npm run dev               # Express TTS + AI routes on :5000 (dev:ai for standalone AI)
```

#### Pre-Merge Quality Gate (Mandatory in `spellycraft-web/`)
```bash
npm run lint
npm test                  # 125+ node --test checks + SEO & load tests
npm run security:scan
npm run build             # verify zero errors & inspect git status on sitemap.xml
```

---

### 6. Troubleshooting Quick Reference

| Symptom | Cause & Resolution |
|---|---|
| `AI_SERVICE_NOT_CONFIGURED (503)` | AI provider env vars missing in `spellycraft-server/.env`; TTS stays online while AI routes wait on config. |
| Turnstile widget blocked on localhost | Ad-blockers or sandboxed headless browsers may abort `challenges.cloudflare.com`; test in a standard browser session with domain allowed. |
| Sidebar bottom links clipped | Check you are on latest `NavigationDock.jsx` where overflowing expanded groups display Up/Down arrow scroll buttons. |
| Dark mode card turns stark white | Verify components use `.theme-card`, `.theme-card-soft`, or `.theme-card-accent` instead of unmapped raw Tailwind white backgrounds. |
| Google Search Console shows *Page with redirect* | Intentional HTTP -> HTTPS and non-www -> `www.spellycraft.com` canonical redirects; leave untouched. |
