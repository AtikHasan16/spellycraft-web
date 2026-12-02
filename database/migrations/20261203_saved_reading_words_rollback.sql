BEGIN;

DROP POLICY IF EXISTS "Users delete their own saved reading words" ON public.saved_reading_words;
DROP POLICY IF EXISTS "Users update their own saved reading words" ON public.saved_reading_words;
DROP POLICY IF EXISTS "Users save their own reading words" ON public.saved_reading_words;
DROP POLICY IF EXISTS "Users read their own saved reading words" ON public.saved_reading_words;

DROP TRIGGER IF EXISTS saved_reading_words_set_updated_at ON public.saved_reading_words;
DROP FUNCTION IF EXISTS public.set_saved_reading_words_updated_at();

DROP INDEX IF EXISTS public.idx_saved_reading_words_user_created;
DROP INDEX IF EXISTS public.idx_saved_reading_words_user_normalized;
DROP TABLE IF EXISTS public.saved_reading_words;

COMMIT;
