-- Tokenized client share links.
-- This replaces public user-id client URLs with short revocable tokens.

ALTER TABLE tasks ADD COLUMN IF NOT EXISTS client_requested_at TIMESTAMP WITH TIME ZONE;

CREATE TABLE IF NOT EXISTS client_share_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  token TEXT NOT NULL UNIQUE,
  tag VARCHAR(20) CHECK (tag IN ('personal', 'job1', 'job2', 'job3', 'other')),
  revoked_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  last_used_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_client_share_tokens_token
  ON client_share_tokens(token)
  WHERE revoked_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_client_share_tokens_user_tag
  ON client_share_tokens(user_id, tag, created_at DESC);

ALTER TABLE client_share_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own client share tokens" ON client_share_tokens;
CREATE POLICY "Users can view own client share tokens" ON client_share_tokens
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can create own client share tokens" ON client_share_tokens;
CREATE POLICY "Users can create own client share tokens" ON client_share_tokens
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own client share tokens" ON client_share_tokens;
CREATE POLICY "Users can update own client share tokens" ON client_share_tokens
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS update_client_share_tokens_updated_at ON client_share_tokens;
CREATE TRIGGER update_client_share_tokens_updated_at
  BEFORE UPDATE ON client_share_tokens
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Direct anonymous reads of client-visible tasks are no longer needed. Public
-- client pages now read through token-checking SECURITY DEFINER functions.
DROP POLICY IF EXISTS "Public can view client visible tasks" ON tasks;
DROP POLICY IF EXISTS "Anon can view client visible tasks" ON tasks;

CREATE OR REPLACE FUNCTION public.resolve_client_share_token(p_token TEXT)
RETURNS TABLE (
  user_id UUID,
  tag VARCHAR(20)
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  UPDATE public.client_share_tokens share
  SET last_used_at = NOW()
  WHERE share.token = p_token
    AND share.revoked_at IS NULL
    AND (share.expires_at IS NULL OR share.expires_at > NOW())
  RETURNING share.user_id, share.tag;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_client_share_branding(p_token TEXT)
RETURNS TABLE (
  user_id UUID,
  tag VARCHAR(20),
  client_page_title TEXT,
  client_page_logo_url TEXT,
  client_page_accent_color VARCHAR(7),
  client_page_pin VARCHAR(8)
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    share.user_id,
    share.tag,
    prefs.client_page_title,
    prefs.client_page_logo_url,
    prefs.client_page_accent_color,
    prefs.client_page_pin
  FROM public.client_share_tokens share
  LEFT JOIN public.user_preferences prefs ON prefs.user_id = share.user_id
  WHERE share.token = p_token
    AND share.revoked_at IS NULL
    AND (share.expires_at IS NULL OR share.expires_at > NOW())
  LIMIT 1;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_client_share_tasks(p_token TEXT)
RETURNS TABLE (
  id UUID,
  content TEXT,
  status_column VARCHAR(20),
  tag VARCHAR(20),
  waiting_on_client BOOLEAN,
  needs_client_input BOOLEAN,
  client_request_type VARCHAR(40),
  client_request_instructions TEXT,
  client_response TEXT,
  client_response_status VARCHAR(80),
  client_responded_at TIMESTAMP WITH TIME ZONE,
  client_requested_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    task.id,
    task.content,
    task.status_column,
    task.tag,
    task.waiting_on_client,
    task.needs_client_input,
    task.client_request_type,
    task.client_request_instructions,
    task.client_response,
    task.client_response_status,
    task.client_responded_at,
    task.client_requested_at,
    task.updated_at
  FROM public.client_share_tokens share
  JOIN public.tasks task ON task.user_id = share.user_id
  WHERE share.token = p_token
    AND share.revoked_at IS NULL
    AND (share.expires_at IS NULL OR share.expires_at > NOW())
    AND task.client_visible = TRUE
    AND (share.tag IS NULL OR task.tag = share.tag)
  ORDER BY task.updated_at DESC;
END;
$$;

CREATE OR REPLACE FUNCTION public.submit_client_task_response_for_share(
  p_token TEXT,
  p_task_id UUID,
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
  UPDATE public.tasks task
  SET
    client_response = LEFT(TRIM(COALESCE(p_response_text, '')), 5000),
    client_response_status = LEFT(TRIM(COALESCE(p_response_status, 'submitted')), 80),
    client_responded_at = NOW()
  FROM public.client_share_tokens share
  WHERE share.token = p_token
    AND share.revoked_at IS NULL
    AND (share.expires_at IS NULL OR share.expires_at > NOW())
    AND task.id = p_task_id
    AND task.user_id = share.user_id
    AND task.client_visible = TRUE
    AND (share.tag IS NULL OR task.tag = share.tag)
    AND COALESCE(task.needs_client_input, task.waiting_on_client, FALSE) = TRUE
    AND task.client_responded_at IS NULL
  RETURNING
    task.id,
    task.client_response,
    task.client_response_status,
    task.client_responded_at;
END;
$$;

REVOKE ALL ON FUNCTION public.resolve_client_share_token(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_client_share_branding(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_client_share_tasks(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.submit_client_task_response_for_share(TEXT, UUID, TEXT, TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.resolve_client_share_token(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_client_share_branding(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_client_share_tasks(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.submit_client_task_response_for_share(TEXT, UUID, TEXT, TEXT) TO anon, authenticated;
