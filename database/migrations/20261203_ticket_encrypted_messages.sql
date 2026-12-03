BEGIN;

-- Ensure a dedicated AES-256 encryption key exists in Supabase Vault (never exposed to client code)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM vault.secrets WHERE name = 'community_ticket_msg_key'
  ) THEN
    PERFORM vault.create_secret(
      encode(extensions.gen_random_bytes(32), 'hex'),
      'community_ticket_msg_key',
      'Server-side symmetric key for encrypted support/suggestion ticket communications'
    );
  END IF;
END
$$;

CREATE TABLE IF NOT EXISTS public.community_ticket_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id UUID NOT NULL REFERENCES public.community_tickets(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('reporter', 'admin')),
  body_ciphertext BYTEA NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ticket_messages_ticket_created
  ON public.community_ticket_messages (ticket_id, created_at ASC);

ALTER TABLE public.community_ticket_messages ENABLE ROW LEVEL SECURITY;

-- Raw table is never directly exposed via PostgREST; all reads/writes go through authorized encryption RPCs
REVOKE ALL ON TABLE public.community_ticket_messages FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Ticket participants and admins can view own thread metadata"
  ON public.community_ticket_messages;
CREATE POLICY "Ticket participants and admins can view own thread metadata"
  ON public.community_ticket_messages FOR SELECT TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.community_tickets t
      WHERE t.id = ticket_id AND t.submitted_by = (SELECT auth.uid())
    )
  );

CREATE OR REPLACE FUNCTION public.send_community_ticket_message(
  p_ticket_id UUID,
  p_body TEXT
)
RETURNS TABLE (
  id UUID,
  ticket_id UUID,
  sender_role TEXT,
  body TEXT,
  created_at TIMESTAMPTZ,
  is_mine BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, vault, extensions
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
  v_is_admin BOOLEAN := public.is_admin();
  v_owner UUID;
  v_status TEXT;
  v_title TEXT;
  v_clean_body TEXT := btrim(COALESCE(p_body, ''));
  v_role TEXT;
  v_secret TEXT;
  v_inserted public.community_ticket_messages%ROWTYPE;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to send ticket messages.';
  END IF;

  IF char_length(v_clean_body) < 1 OR char_length(v_clean_body) > 2000 THEN
    RAISE EXCEPTION 'Message must be between 1 and 2,000 characters.';
  END IF;

  SELECT t.submitted_by, t.status, t.title
    INTO v_owner, v_status, v_title
  FROM public.community_tickets t
  WHERE t.id = p_ticket_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support ticket not found.';
  END IF;

  IF NOT v_is_admin AND v_owner <> v_uid THEN
    RAISE EXCEPTION 'Not authorized to message on this ticket.';
  END IF;

  IF v_status NOT IN ('pending', 'active') THEN
    RAISE EXCEPTION 'Messaging is only available while a ticket is open.';
  END IF;

  v_role := CASE WHEN v_is_admin AND v_owner <> v_uid THEN 'admin' ELSE 'reporter' END;

  SELECT s.decrypted_secret
    INTO v_secret
  FROM vault.decrypted_secrets s
  WHERE s.name = 'community_ticket_msg_key'
  LIMIT 1;

  IF v_secret IS NULL THEN
    RAISE EXCEPTION 'Ticket encryption key is unavailable.';
  END IF;

  INSERT INTO public.community_ticket_messages (
    ticket_id,
    sender_id,
    sender_role,
    body_ciphertext
  )
  VALUES (
    p_ticket_id,
    v_uid,
    v_role,
    extensions.pgp_sym_encrypt(v_clean_body, v_secret, 'cipher-algo=aes256')
  )
  RETURNING * INTO v_inserted;

  -- Log a non-sensitive metadata notification (plaintext is never written to notifications)
  IF v_role = 'reporter' THEN
    BEGIN
      INSERT INTO public.admin_notifications (
        category, title, body, link_tab, source_table, source_id
      )
      VALUES (
        'community',
        'Encrypted ticket message',
        left('New encrypted reply on ticket: ' || v_title, 400),
        'community',
        'community_ticket_messages',
        v_inserted.id
      )
      ON CONFLICT (source_table, source_id) DO NOTHING;
    EXCEPTION WHEN OTHERS THEN
      NULL;
    END;
  END IF;

  RETURN QUERY
  SELECT
    v_inserted.id,
    v_inserted.ticket_id,
    v_inserted.sender_role,
    v_clean_body,
    v_inserted.created_at,
    TRUE;
END;
$$;

CREATE OR REPLACE FUNCTION public.list_community_ticket_messages(
  p_ticket_id UUID
)
RETURNS TABLE (
  id UUID,
  ticket_id UUID,
  sender_role TEXT,
  body TEXT,
  created_at TIMESTAMPTZ,
  is_mine BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, public, vault, extensions
AS $$
DECLARE
  v_uid UUID := (SELECT auth.uid());
  v_is_admin BOOLEAN := public.is_admin();
  v_owner UUID;
  v_secret TEXT;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Authentication required to read ticket messages.';
  END IF;

  SELECT t.submitted_by
    INTO v_owner
  FROM public.community_tickets t
  WHERE t.id = p_ticket_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Support ticket not found.';
  END IF;

  IF NOT v_is_admin AND v_owner <> v_uid THEN
    RAISE EXCEPTION 'Not authorized to view this ticket thread.';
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
  SELECT
    m.id,
    m.ticket_id,
    m.sender_role,
    extensions.pgp_sym_decrypt(m.body_ciphertext, v_secret) AS body,
    m.created_at,
    (m.sender_id = v_uid) AS is_mine
  FROM public.community_ticket_messages m
  WHERE m.ticket_id = p_ticket_id
  ORDER BY m.created_at ASC;
END;
$$;

REVOKE ALL ON FUNCTION public.send_community_ticket_message(UUID, TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.list_community_ticket_messages(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.send_community_ticket_message(UUID, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.list_community_ticket_messages(UUID) TO authenticated;

COMMIT;
