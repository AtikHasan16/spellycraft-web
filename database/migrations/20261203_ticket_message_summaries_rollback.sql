BEGIN;

REVOKE ALL ON FUNCTION public.list_community_ticket_message_summaries(UUID[]) FROM PUBLIC, anon, authenticated;
DROP FUNCTION IF EXISTS public.list_community_ticket_message_summaries(UUID[]);

COMMIT;
