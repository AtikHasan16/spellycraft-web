BEGIN;

CREATE TABLE IF NOT EXISTS public.saved_reading_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL DEFAULT auth.uid()
    REFERENCES auth.users(id) ON DELETE CASCADE,
  word TEXT NOT NULL CHECK (char_length(btrim(word)) BETWEEN 1 AND 120),
  normalized_word TEXT NOT NULL CHECK (char_length(btrim(normalized_word)) BETWEEN 1 AND 120),
  part_of_speech TEXT CHECK (char_length(part_of_speech) <= 64),
  ipa TEXT CHECK (char_length(ipa) <= 120),
  english_meaning TEXT NOT NULL CHECK (char_length(btrim(english_meaning)) BETWEEN 1 AND 1000),
  preferred_language_code TEXT NOT NULL DEFAULT 'en' CHECK (
    preferred_language_code IN ('en', 'bn', 'zh', 'hi', 'es', 'ar', 'fr', 'pt', 'id', 'ur')
  ),
  preferred_meaning TEXT CHECK (char_length(preferred_meaning) <= 500),
  synonyms TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(synonyms) <= 12),
  antonyms TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(antonyms) <= 12),
  example_sentence TEXT CHECK (char_length(example_sentence) <= 600),
  context_sentence TEXT CHECK (char_length(context_sentence) <= 600),
  source_title TEXT CHECK (char_length(source_title) <= 200),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_saved_reading_words_user_normalized
  ON public.saved_reading_words (user_id, normalized_word);

CREATE INDEX IF NOT EXISTS idx_saved_reading_words_user_created
  ON public.saved_reading_words (user_id, created_at DESC);

CREATE OR REPLACE FUNCTION public.set_saved_reading_words_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = pg_catalog
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS saved_reading_words_set_updated_at ON public.saved_reading_words;
CREATE TRIGGER saved_reading_words_set_updated_at
  BEFORE UPDATE ON public.saved_reading_words
  FOR EACH ROW EXECUTE FUNCTION public.set_saved_reading_words_updated_at();

ALTER TABLE public.saved_reading_words ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.saved_reading_words FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.saved_reading_words TO authenticated;
REVOKE ALL ON FUNCTION public.set_saved_reading_words_updated_at() FROM PUBLIC, anon, authenticated;

CREATE POLICY "Users read their own saved reading words"
  ON public.saved_reading_words FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));

CREATE POLICY "Users save their own reading words"
  ON public.saved_reading_words FOR INSERT TO authenticated
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users update their own saved reading words"
  ON public.saved_reading_words FOR UPDATE TO authenticated
  USING (user_id = (SELECT auth.uid()))
  WITH CHECK (user_id = (SELECT auth.uid()));

CREATE POLICY "Users delete their own saved reading words"
  ON public.saved_reading_words FOR DELETE TO authenticated
  USING (user_id = (SELECT auth.uid()));

COMMIT;
