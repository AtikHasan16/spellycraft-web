BEGIN;

REVOKE ALL ON FUNCTION public.send_community_ticket_message(UUID, TEXT) FROM authenticated;
REVOKE ALL ON FUNCTION public.list_community_ticket_messages(UUID) FROM authenticated;
DROP FUNCTION IF EXISTS public.send_community_ticket_message(UUID, TEXT);
DROP FUNCTION IF EXISTS public.list_community_ticket_messages(UUID);
DROP TABLE IF EXISTS public.community_ticket_messages;

COMMIT;
