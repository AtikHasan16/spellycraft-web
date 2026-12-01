import assert from "node:assert/strict";
import test from "node:test";
import {
  getDrillPositionStorageKey,
  getNextDrillIndex,
  loadDrillPosition,
  saveDrillPosition,
} from "../src/utils/drillPosition.js";
import {
  recordFlashcardProgress,
  recordSpellingProgress,
} from "../src/services/progressService.js";

function createMemoryStorage() {
  const values = new Map();
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test("drill positions persist by drill type, user, and topic", () => {
  const storage = createMemoryStorage();
  saveDrillPosition("flashcard", "user-1", "Academic Words", 4, storage);
  saveDrillPosition("spelling", "user-1", "Academic Words", 2, storage);
  saveDrillPosition("flashcard", "user-2", "Academic Words", 1, storage);

  assert.equal(loadDrillPosition("flashcard", "user-1", "Academic Words", storage), 4);
  assert.equal(loadDrillPosition("spelling", "user-1", "Academic Words", storage), 2);
  assert.equal(loadDrillPosition("flashcard", "user-2", "Academic Words", storage), 1);
  assert.equal(loadDrillPosition("flashcard", "user-1", "Other Topic", storage), null);
  assert.equal(
    getDrillPositionStorageKey("flashcard", "user-1", "Academic Words"),
    "spellycraft-drill-position:v1:flashcard:user-1:Academic%20Words",
  );
});

test("next drill index advances past the saved answer and restarts completed corpora", () => {
  assert.equal(getNextDrillIndex(null, 5), 0);
  assert.equal(getNextDrillIndex(0, 5), 1);
  assert.equal(getNextDrillIndex(3, 5), 4);
  assert.equal(getNextDrillIndex(4, 5), 0);
  assert.equal(getNextDrillIndex(10, 5), 0);
  assert.equal(getNextDrillIndex(0, 0), 0);
});

test("invalid saved drill positions are ignored", () => {
  const storage = createMemoryStorage();
  storage.setItem(
    getDrillPositionStorageKey("spelling", "guest", "Academic Words"),
    "-1",
  );

  assert.equal(loadDrillPosition("spelling", null, "Academic Words", storage), null);
});

test("mistake practice does not overwrite corpus resume position", () => {
  // Corpus progress: learner answered through word 5 of 10 (lastIndex = 4).
  const corpusLastIndex = 4;
  const corpusWordCount = 10;
  const corpusResume = getNextDrillIndex(corpusLastIndex, corpusWordCount);
  assert.equal(corpusResume, 5);

  // Mistake practice: learner is on mistake index 1 of 3 mistakes.
  const mistakeIndex = 1;
  const mistakeCount = 3;
  const mistakeResume = getNextDrillIndex(mistakeIndex, mistakeCount);
  assert.equal(mistakeResume, 2);

  // The mistake-practice index must not be used as the corpus lastIndex.
  assert.notEqual(mistakeResume, corpusResume);
  // Corpus resume remains correct after mistake practice.
  assert.equal(getNextDrillIndex(corpusLastIndex, corpusWordCount), 5);
});

function createFakeSupabase({ initialSpellingLastIndex = 0, initialFlashcardLastIndex = 0, rpcMissing = false, readError = null } = {}) {
  const userId = "1b671a64-40d5-491e-99b0-da01ff1f3341";
  const tables = {
    spelling_progress: {
      user_id: userId,
      topic: "Academic Word List: Sublist A",
      mastered_words: ["alpha"],
      incorrect_words: ["beta", "gamma"],
      last_index: initialSpellingLastIndex,
    },
    flashcard_progress: {
      user_id: userId,
      topic: "Academic Word List: Sublist A",
      known_words: ["alpha"],
      unknown_words: ["beta"],
      forgot_words: [],
      last_index: initialFlashcardLastIndex,
    },
  };
  const rpcCalls = [];

  const client = {
    userId,
    rpcCalls,
    tables,
    auth: {
      async getUser() {
        return { data: { user: { id: userId } } };
      },
    },
    from(table) {
      let currentRow = tables[table];
      const filters = {};
      const query = {
        select() {
          return query;
        },
        eq(col, val) {
          filters[col] = val;
          return query;
        },
        async maybeSingle() {
          if (readError) return { data: null, error: readError };
          if (
            currentRow &&
            currentRow.user_id === filters.user_id &&
            currentRow.topic === filters.topic
          ) {
            return { data: { ...currentRow }, error: null };
          }
          return { data: null, error: null };
        },
        upsert(payload) {
          tables[table] = { ...payload };
          currentRow = tables[table];
          return {
            select() {
              return {
                async single() {
                  return { data: { ...currentRow }, error: null };
                },
              };
            },
          };
        },
      };
      return query;
    },
    async rpc(fnName, params) {
      rpcCalls.push({ fnName, params });
      if (rpcMissing) {
        return { data: null, error: { code: "PGRST202", message: "missing rpc" } };
      }
      if (fnName === "record_spelling_result") {
        const row = tables.spelling_progress;
        const mastered = new Set(row.mastered_words);
        const incorrect = new Set(row.incorrect_words);
        if (params.p_is_correct) {
          mastered.add(params.p_word);
          incorrect.delete(params.p_word);
        } else {
          incorrect.add(params.p_word);
          mastered.delete(params.p_word);
        }
        row.mastered_words = [...mastered];
        row.incorrect_words = [...incorrect];
        // Mirror the live Postgres RPC COALESCE(p_last_index, 0) behavior.
        row.last_index = Math.max(0, params.p_last_index ?? 0);
        return {
          data: {
            masteredWords: row.mastered_words,
            incorrectWords: row.incorrect_words,
            lastIndex: row.last_index,
          },
          error: null,
        };
      }
      if (fnName === "record_flashcard_result") {
        const row = tables.flashcard_progress;
        row.last_index = Math.max(0, params.p_last_index ?? 0);
        return {
          data: {
            knownWords: [...new Set([...row.known_words, params.p_word])],
            unknownWords: row.unknown_words,
            forgotWords: row.forgot_words,
            lastIndex: row.last_index,
          },
          error: null,
        };
      }
      throw new Error(`Unexpected RPC ${fnName}`);
    },
  };

  return client;
}

test("recordSpellingProgress preserves cloud corpus lastIndex when omitted during mistake practice", async () => {
  const client = createFakeSupabase({ initialSpellingLastIndex: 4 });

  // Mistake practice clears "beta" without passing lastIndex.
  const res = await recordSpellingProgress(
    {
      userId: client.userId,
      topic: "Academic Word List: Sublist A",
      word: "beta",
      isCorrect: true,
    },
    client,
  );

  assert.equal(client.rpcCalls[0].params.p_last_index, 4);
  assert.equal(res.data.data.lastIndex, 4);
  assert.equal(getNextDrillIndex(res.data.data.lastIndex, 10), 5);
});

test("completed corpus lastIndex is preserved across mistake practice so returning restarts at word 1", async () => {
  const client = createFakeSupabase({ initialSpellingLastIndex: 9 });

  const res = await recordSpellingProgress(
    {
      userId: client.userId,
      topic: "Academic Word List: Sublist A",
      word: "gamma",
      isCorrect: true,
    },
    client,
  );

  assert.equal(res.data.data.lastIndex, 9);
  assert.equal(getNextDrillIndex(res.data.data.lastIndex, 10), 0);
});

test("recordSpellingProgress updates lastIndex for normal full-corpus drill and fallback path preserves omitted lastIndex", async () => {
  const normalClient = createFakeSupabase({ initialSpellingLastIndex: 2 });
  const normalRes = await recordSpellingProgress(
    {
      userId: normalClient.userId,
      topic: "Academic Word List: Sublist A",
      word: "delta",
      isCorrect: true,
      lastIndex: 3,
    },
    normalClient,
  );
  assert.equal(normalRes.data.data.lastIndex, 3);

  const fallbackClient = createFakeSupabase({ initialSpellingLastIndex: 6, rpcMissing: true });
  const fallbackRes = await recordSpellingProgress(
    {
      userId: fallbackClient.userId,
      topic: "Academic Word List: Sublist A",
      word: "beta",
      isCorrect: true,
    },
    fallbackClient,
  );
  assert.equal(fallbackRes.data.data.lastIndex, 6);
});

test("recordFlashcardProgress preserves flashcard lastIndex when omitted by cross-mode clearing", async () => {
  const client = createFakeSupabase({ initialFlashcardLastIndex: 7 });

  const crossModeRes = await recordFlashcardProgress(
    {
      userId: client.userId,
      topic: "Academic Word List: Sublist A",
      word: "beta",
      status: "knew",
    },
    client,
  );
  assert.equal(crossModeRes.data.data.lastIndex, 7);

  const normalFlashcardRes = await recordFlashcardProgress(
    {
      userId: client.userId,
      topic: "Academic Word List: Sublist A",
      word: "gamma",
      status: "knew",
      lastIndex: 8,
    },
    client,
  );
  assert.equal(normalFlashcardRes.data.data.lastIndex, 8);
});

test("recordSpellingProgress fails rather than clobbering lastIndex when reading existing progress errors", async () => {
  const client = createFakeSupabase({
    initialSpellingLastIndex: 4,
    readError: new Error("network failure"),
  });

  await assert.rejects(
    () =>
      recordSpellingProgress(
        {
          userId: client.userId,
          topic: "Academic Word List: Sublist A",
          word: "beta",
          isCorrect: true,
        },
        client,
      ),
    /network failure/,
  );
  assert.equal(client.tables.spelling_progress.last_index, 4);
});
