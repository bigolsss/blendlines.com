-- Add client-visible request and response fields for public client updates.

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client_visible BOOLEAN DEFAULT FALSE;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS waiting_on_client BOOLEAN DEFAULT FALSE;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS needs_client_input BOOLEAN DEFAULT FALSE;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client_request_type VARCHAR(40);
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client_request_instructions TEXT;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client_response TEXT;
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client_response_status VARCHAR(80);
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client_responded_at TIMESTAMP WITH TIME ZONE;

UPDATE tasks
SET needs_client_input = TRUE
WHERE waiting_on_client = TRUE
  AND needs_client_input = FALSE;

CREATE INDEX IF NOT EXISTS idx_tasks_client_visible ON tasks(client_visible);
CREATE INDEX IF NOT EXISTS idx_tasks_waiting_on_client ON tasks(waiting_on_client);
CREATE INDEX IF NOT EXISTS idx_tasks_needs_client_input ON tasks(needs_client_input);

DROP POLICY IF EXISTS "Public can view client visible tasks" ON tasks;
CREATE POLICY "Public can view client visible tasks" ON tasks
  FOR SELECT
  TO anon, authenticated
  USING (client_visible = TRUE);

CREATE OR REPLACE FUNCTION public.submit_client_task_response(
  p_task_id UUID,
  p_owner_user_id UUID,
  p_response_text TEXT,
  p_response_status TEXT
)
RETURNS TABLE (
  id UUID,
  client_response TEXT,
  client_response_status VARCHAR(80),
  client_responded_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  UPDATE public.tasks
  SET
    client_response = LEFT(TRIM(COALESCE(p_response_text, '')), 5000),
    client_response_status = LEFT(TRIM(COALESCE(p_response_status, 'submitted')), 80),
    client_responded_at = NOW()
  WHERE tasks.id = p_task_id
    AND tasks.user_id = p_owner_user_id
    AND tasks.client_visible = TRUE
    AND COALESCE(tasks.needs_client_input, tasks.waiting_on_client, FALSE) = TRUE
    AND tasks.client_responded_at IS NULL
  RETURNING
    tasks.id,
    tasks.client_response,
    tasks.client_response_status,
    tasks.client_responded_at;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_client_task_response(UUID, UUID, TEXT, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_client_task_response(UUID, UUID, TEXT, TEXT) TO anon, authenticated;
