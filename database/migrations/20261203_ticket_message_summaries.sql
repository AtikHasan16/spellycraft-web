BEGIN;

CREATE OR REPLACE FUNCTION public.list_community_ticket_message_summaries(
  p_ticket_ids UUID[]
)
RETURNS TABLE (
  ticket_id UUID,
  last_body TEXT,
  last_sender_role TEXT,
  last_created_at TIMESTAMPTZ,
  last_is_mine BOOLEAN,
  message_count BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, vault, extensions
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
  v_is_admin BOOLEAN := public.is_admin();
  v_secret TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to inspect ticket message summaries.';
  END IF;

  IF p_ticket_ids IS NULL OR cardinality(p_ticket_ids) = 0 THEN
    RETURN;
  END IF;

  SELECT s.decrypted_secret
    INTO v_secret
  FROM vault.decrypted_secrets s
  WHERE s.name = 'community_ticket_msg_key'
  LIMIT 1;

  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'Ticket encryption key is unavailable.';
  END IF;

  RETURN QUERY
  WITH authorized_tickets AS (
    SELECT t.id
    FROM public.community_tickets t
    WHERE t.id = ANY(p_ticket_ids)
      AND (v_is_admin OR t.submitted_by = v_uid)
  ),
  counts AS (
    SELECT m.ticket_id, count(*)::BIGINT AS total_count
    FROM public.community_ticket_messages m
    INNER JOIN authorized_tickets a ON a.id = m.ticket_id
    GROUP BY m.ticket_id
  ),
  latest AS (
    SELECT DISTINCT ON (m.ticket_id)
      m.ticket_id,
      m.sender_role,
      m.body_ciphertext,
      m.created_at,
      (m.sender_id = v_uid) AS is_mine
    FROM public.community_ticket_messages m
    INNER JOIN authorized_tickets a ON a.id = m.ticket_id
    ORDER BY m.ticket_id, m.created_at DESC
  )
  SELECT
    l.ticket_id,
    left(extensions.pgp_sym_decrypt(l.body_ciphertext, v_secret), 240) AS last_body,
    l.sender_role AS last_sender_role,
    l.created_at AS last_created_at,
    l.is_mine AS last_is_mine,
    COALESCE(c.total_count, 1) AS message_count
  FROM latest l
  LEFT JOIN counts c ON c.ticket_id = l.ticket_id;
END;
$$;

REVOKE ALL ON FUNCTION public.list_community_ticket_message_summaries(UUID[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_community_ticket_message_summaries(UUID[]) TO authenticated;

COMMIT;
