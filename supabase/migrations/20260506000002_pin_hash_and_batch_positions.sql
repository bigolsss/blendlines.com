-- Security: widen PIN column to hold bcrypt hashes (60 chars) and wipe
-- any plaintext values stored before hashing was introduced.
-- Performance: single-statement batch position update via RPC.

ALTER TABLE user_preferences ALTER COLUMN client_page_pin TYPE TEXT;
UPDATE user_preferences SET client_page_pin = NULL WHERE client_page_pin IS NOT NULL;

-- Replaces N individual UPDATE queries when reordering tasks.
CREATE OR REPLACE FUNCTION public.batch_update_task_positions(
  p_user_id UUID,
  p_updates JSONB
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR auth.uid() <> p_user_id THEN
    RAISE EXCEPTION 'Unauthorized position update';
  END IF;

  UPDATE public.tasks
  SET position = (update_item->>'position')::double precision
  FROM jsonb_array_elements(p_updates) AS update_item
  WHERE public.tasks.id = (update_item->>'id')::uuid
    AND public.tasks.user_id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.batch_update_task_positions(UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.batch_update_task_positions(UUID, JSONB) TO authenticated;
