# Competitive Arena — design note

Status: proposal, no code. Adds a multiplayer section beside the solo workspace.
Nothing here changes existing solo flows.

---

## 1. What can actually be a fair duel

| Feature | Duel? | Why |
|---|---|---|
| Spelling dictation (`SpellingPage` + `SpellingDrillView`) | **Yes — ship this first** | Word set already lives in `vocabularies`; audio can come from `vocabularies.audio_url`; grading is one string compare. |
| Grammar quiz (`GrammarPage`) | Later | Timer + score already exist, but `grammar_questions.answer` is shipped to the client. Needs an answer-withholding RPC before it is competitive. |
| Is It English? | No (v1) | Deck is generated client-side from the dictionary API + confusables, so the two players never see the same deck. |
| Word Gap Fill | No (v1) | Passages are fetched live from Wikipedia; content is non-deterministic per player. |
| 3-Pass Reading (WPM) | No | WPM is self-paced, not scored. A "who finishes first" race rewards skimming. Needs a comprehension quiz to be a real contest. |
| Flashcards | No | Self-rated recall ("I knew it") cannot be scored against an opponent. |
| Quick Dictionary / Saved Words | No | Tools, no score. |
| AI vocabulary generation | No | Async, quota-bound, cost per call. |
| Library / uploads | No | Admin-flavoured workflow. |
| Community | No | It is where you *post* results, not where you compete. |

Ship **one** format. Spelling is the only one where the content, the audio and the
answer check already exist and are deterministic.

---

## 2. The two ways into a match

### 2.1 Random challenger

1. Player presses *Find an opponent* → `join_match_queue('spelling')` upserts one row in `match_queue` (`user_id` is the PK, so re-joining just refreshes `joined_at`).
2. Client polls `poll_match_queue()` every 2 s — same pattern as `NotificationBell`, no Realtime publication changes needed.
3. The RPC, in one transaction: picks the oldest other queued player in the same mode whose row is < 60 s old, `SELECT ... FOR UPDATE SKIP LOCKED`, creates `matches` + two `match_players` + N `match_rounds`, deletes both queue rows, returns `match_id`.
4. Both clients' next poll returns the same `match_id` and navigates to the duel.
5. After 90 s with no pairing the client stops polling and offers the invite-code path instead.

**Races and edges**

- Two players polling at the same instant: `FOR UPDATE SKIP LOCKED` plus delete-in-same-transaction means exactly one pairing wins; the loser's next poll pairs with the next arrival.
- Self-pairing: the RPC excludes `user_id = auth.uid()`.
- Stale queue rows (tab closed): the same RPC deletes rows older than 2 min, so no cron is needed.
- Cancel: `leave_match_queue()`.

### 2.2 Invite a friend

1. Host calls `create_invite('spelling')` → `matches` row with `status='pending'`, a 6-character code (unique index, `secureRandomUUID`-derived alphabet), `expires_at = now() + 30 min`, plus the host's `match_players` row.
2. Code is shared out of band (copy button, native share, chat).
3. Guest opens `/workspace/arena/join/:code` or types it → `accept_invite(code)`, which locks the match row `FOR UPDATE`, checks status/expiry/host ≠ guest, inserts the guest player, deals rounds, sets `status='active'`.
4. Host polls `get_match(id)` and sees the opponent appear.

**Races and edges**

- Two guests on one code: the row lock means the second gets *"this challenge is already taken"*.
- Guest re-submits: idempotent — already-joined returns the same `match_id`.
- Expired/claimed code: explicit error, UI offers *Create a new code*.
- Host backs out: `cancel_match(id)` (host + pending only); the guest's poll sees `cancelled`.
- Same person on two devices: `accept_invite` rejects `auth.uid() = host_id`.

### 2.3 Duel lifecycle (shared)

`pending → active → finished | cancelled | expired`

- Rounds are dealt once at activation: `round_count` words (10) from `vocabularies` where `target_tab = 'active'` **and** `audio_url IS NOT NULL`, `ORDER BY random()`.
- Both players answer each round independently; round 1 opens when the match goes `active`.
- A round closes when every player has answered **or** the 20 s deadline passes. No scheduler: `submit_match_answer` closes the round after the last answer, and `get_match` / `touch_match` lazily close rounds whose `deadline_at` has passed. This is the whole trick — the sweep runs on read.
- **Disconnect:** clients call `touch_match` every 10 s while on the duel screen. If an opponent's `last_seen_at` is > 30 s stale on read, the RPC marks them `forfeited` and the match `finished` with the other player winning.
- **Rematch:** `create_invite` with the opponent prefilled; they accept, new word set, new code.
- **Abandon mid-match:** same as disconnect — forfeit after 30 s. No penalty, no rating.

---

## 3. UI / UX

New dock entry **Arena** (`HiTrophy`) between Skills Lab and Resources. Solo modules stay exactly as they are.

| Screen | Route | Shape |
|---|---|---|
| Hub | `/workspace/arena` | Two large cards — *Find an opponent* / *Challenge a friend* — plus the last 5 results and one line: *"Solo practice is unchanged."* |
| Searching | `/workspace/arena/queue` | Pulsing radar (`animate-pulse`, `role="status"` + `sr-only`), elapsed clock, **Cancel**, and after 30 s a nudge toward the invite code. |
| Invite | `/workspace/arena/invite` | 6-char code in mono, copy + native share, expiry countdown, *waiting for your friend…* |
| Join | `/workspace/arena/join/:code?` | One input, auto-uppercase, validates on submit. |
| Duel | `/workspace/arena/match/:id` | Round `x / 10`; two player chips with live scores; timer ring; speaker button that plays `audio_url`; text input; **Submit**. |
| Round result | same screen | 1 s flash — green tick or the correct spelling — then next round. |
| Final | `/workspace/arena/match/:id` | Winner, score, per-round breakdown (word, your answer, ✓/✗), **Rematch**, **Back to Arena**. |
| History | `/workspace/arena` tab | Finished matches, newest first. |

Skeletons: reuse `SkeletonTileGrid` for the hub, `SkeletonListRows` for history; add one `SkeletonDuel` if the existing set does not fit.

Dark mode: use the existing tokens (`theme-card`, `plum/30`, `plum/20`) — no new colours.

---

## 4. Minimum schema

One migration: `20261203_competitive_arena.sql` + `_rollback.sql`.

```
matches
  id            uuid pk default gen_random_uuid()
  mode          text not null check (mode in ('spelling'))
  status        text not null default 'pending'
                check (status in ('pending','active','finished','cancelled','expired'))
  invite_code   text unique                      -- null for random matches
  host_id       uuid not null references profiles(id) on delete cascade
  round_count   int  not null default 10
  round_seconds int  not null default 20
  current_round int  not null default 0
  created_at    timestamptz default now()
  expires_at    timestamptz                      -- invite expiry + sweep
  finished_at   timestamptz

match_players
  match_id     uuid references matches(id) on delete cascade
  user_id      uuid references profiles(id) on delete cascade
  role         text check (role in ('host','guest'))
  score        int  not null default 0
  total_ms     int  not null default 0
  forfeited    boolean not null default false
  last_seen_at timestamptz default now()
  primary key (match_id, user_id)

match_rounds
  match_id    uuid
  round_index int
  vocab_id    uuid not null references vocabularies(id) on delete cascade
  started_at  timestamptz
  deadline_at timestamptz
  primary key (match_id, round_index)
  foreign key (match_id) references matches(id) on delete cascade

match_answers
  match_id    uuid
  round_index int
  user_id     uuid references profiles(id) on delete cascade
  answer      text
  is_correct  boolean
  elapsed_ms  int
  answered_at timestamptz default now()
  primary key (match_id, round_index, user_id)
  foreign key (match_id, round_index)
    references match_rounds(match_id, round_index) on delete cascade

match_queue
  user_id      uuid pk references profiles(id) on delete cascade
  mode         text not null
  joined_at    timestamptz default now()
  last_seen_at timestamptz default now()
```

Indexes: `matches(status, expires_at)`, `match_players(user_id)`, `match_queue(mode, joined_at)`.

### RLS

Every table: RLS on. **No client insert/update/delete policies at all** — all writes go
through `SECURITY DEFINER` RPCs, the same shape as `set_vocabulary_audio_url`.

Reading needs one helper to avoid a self-recursive policy on `match_players`:

```sql
create or replace function public.is_match_player(p_match uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.match_players
    where match_id = p_match and user_id = auth.uid()
  );
$$;
```

- `matches` / `match_rounds` / `match_answers`: select when `is_match_player(id)`.
- `match_players`: select when `is_match_player(match_id)`.
- `match_queue`: no select policy — the poll RPC handles it.

### RPCs

| RPC | Does |
|---|---|
| `join_match_queue(mode)` | Upsert own queue row. |
| `leave_match_queue()` | Delete own queue row. |
| `poll_match_queue()` | Pair atomically, sweep stale rows, return `match_id` or null. |
| `create_invite(mode)` | New pending match + code. |
| `accept_invite(code)` | Lock, validate, join, deal rounds, activate. |
| `get_match(id)` | State + players + current round (`audio_url`, **not** `vocab_id`, **not** the word) + whether I/they answered. |
| `submit_match_answer(id, round, text)` | Grade against `vocabularies.word`, write answer, bump score, advance round, return `{is_correct, correct_word, elapsed_ms}`. |
| `touch_match(id)` | Heartbeat + lazy deadline/forfeit sweep. |
| `cancel_match(id)` | Host, pending only. |
| `match_history(limit)` | Finished matches for the caller. |

### What not to store

- No copy of the word in `match_rounds` — derive from `vocab_id`; a copy drifts.
- No per-keystroke or replay data.
- No leaderboard table — compute from `match_players` on read (and see the warning below).
- No IP, device or user-agent.
- No write to `spelling_progress` / `grammar_progress` from a match. Cross-user writes are exactly the case that needs a `SECURITY DEFINER` RPC, and XP from duels is a separate decision.

---

## 5. Honest limits

**Answer leakage.** `get_match` withholding `vocab_id` is not enough on its own:
`vocabularies` is readable by any signed-in user, and `audio_url` is a public
`spelling-audio` object path, so a determined player can map the round's audio back
to the word. Closing this properly means signed, per-match audio URLs (new storage
policy) or streaming audio through the server (new backend route, against the
PostgREST-only rule). **So v1 is friendly and unranked — no ELO, no public
leaderboard, no "ranked" badge.** Say that in the UI.

**Timing.** `elapsed_ms` is computed from server `now()` at round start and at
submit, so it is not client-supplied. But a player who already knows the word can
submit in the first second. Same root cause as above.

**Score trust.** Because grading runs in the RPC, the client cannot post a fake
score — that part is genuinely solid. What it cannot fix is a player who read the
answer elsewhere.

**Audio and the TTS limiter.** Prefer the cached `audio_url` so a duel makes zero
`/api/audio/synthesize` calls. Ten words × 2 players in ~3 min would otherwise sit
close to the 30 req/min `ttsUserLimiter`, and replays would blow it.

**No cron.** Everything (queue sweep, invite expiry, round deadlines, forfeits) is
closed lazily on read. It is cheap and needs no new infrastructure, but a match
where *both* players close their tabs stays `active` until someone reads it again.

**Scope estimate.** One migration + rollback, one `matchService.js`, ~6 pages /
components, one dock entry, one route group. Grammar duels are a second increment
because they need an answer-withholding quiz RPC.
