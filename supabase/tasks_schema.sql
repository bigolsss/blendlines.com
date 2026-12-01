-- Create tasks table for storing user tasks
CREATE TABLE IF NOT EXISTS tasks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  status_column VARCHAR(20) NOT NULL CHECK (status_column IN ('tasks', 'waiting', 'doing', 'done')),
  tag VARCHAR(32),
  parent_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
  is_collapsed BOOLEAN DEFAULT FALSE,
  position DOUBLE PRECISION DEFAULT 1000,
  archived BOOLEAN DEFAULT FALSE,
  client_visible BOOLEAN DEFAULT FALSE,
  waiting_on_client BOOLEAN DEFAULT FALSE,
  needs_client_input BOOLEAN DEFAULT FALSE,
  client_request_type VARCHAR(40),
  client_request_instructions TEXT,
  client_response TEXT,
  client_response_status VARCHAR(80),
  client_responded_at TIMESTAMP WITH TIME ZONE,
  client_requested_at TIMESTAMP WITH TIME ZONE,
  google_drive_links TEXT[] DEFAULT '{}'::TEXT[],
  due_date DATE,
  is_milestone BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status_column ON tasks(status_column);
CREATE INDEX IF NOT EXISTS idx_tasks_parent_id ON tasks(parent_id);
CREATE INDEX IF NOT EXISTS idx_tasks_client_visible ON tasks(client_visible);
CREATE INDEX IF NOT EXISTS idx_tasks_waiting_on_client ON tasks(waiting_on_client);
CREATE INDEX IF NOT EXISTS idx_tasks_needs_client_input ON tasks(needs_client_input);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
DROP TRIGGER IF EXISTS update_tasks_updated_at ON tasks;
CREATE TRIGGER update_tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Enable Row Level Security
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- Authenticated users see only their own tasks
DROP POLICY IF EXISTS "Users can view own tasks" ON tasks;
CREATE POLICY "Users can view own tasks" ON tasks
  FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own tasks" ON tasks;
CREATE POLICY "Users can insert own tasks" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own tasks" ON tasks;
CREATE POLICY "Users can update own tasks" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own tasks" ON tasks;
CREATE POLICY "Users can delete own tasks" ON tasks
  FOR DELETE USING (auth.uid() = user_id);

-- Client-visible tasks are served to public clients through token-checking
-- SECURITY DEFINER functions below, not through direct anonymous SELECT.
DROP POLICY IF EXISTS "Public can view client visible tasks" ON tasks;
DROP POLICY IF EXISTS "Anon can view client visible tasks" ON tasks;

CREATE TABLE IF NOT EXISTS client_share_tokens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  token TEXT NOT NULL UNIQUE,
  tag VARCHAR(32),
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

-- Public response function only writes response fields on open client requests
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

-- ─────────────────────────────────────────────
-- user_preferences table
-- ─────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS user_preferences (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  tag_config JSONB,
  active_filters JSONB,
  -- Paid features (PAID_FEATURES flags in lib/features.ts)
  client_page_title TEXT,
  client_page_logo_url TEXT,
  client_page_accent_color VARCHAR(7),
  client_page_pin TEXT,
  client_page_intro TEXT,
  client_page_contact_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own preferences" ON user_preferences;
CREATE POLICY "Users can manage own preferences" ON user_preferences
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON user_preferences;
CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION public.resolve_client_share_token(p_token TEXT)
RETURNS TABLE (
  user_id UUID,
  tag VARCHAR(32)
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
  tag VARCHAR(32),
  tag_label TEXT,
  client_page_title TEXT,
  client_page_logo_url TEXT,
  client_page_accent_color VARCHAR(7),
  client_page_pin TEXT,
  client_page_intro TEXT,
  client_page_contact_url TEXT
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
    CASE
      WHEN share.tag IS NOT NULL AND prefs.tag_config IS NOT NULL
      THEN prefs.tag_config -> share.tag ->> 'label'
      ELSE NULL
    END AS tag_label,
    prefs.client_page_title,
    prefs.client_page_logo_url,
    prefs.client_page_accent_color,
    prefs.client_page_pin,
    prefs.client_page_intro,
    prefs.client_page_contact_url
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
  tag VARCHAR(32),
  waiting_on_client BOOLEAN,
  needs_client_input BOOLEAN,
  client_request_type VARCHAR(40),
  client_request_instructions TEXT,
  client_response TEXT,
  client_response_status VARCHAR(80),
  client_responded_at TIMESTAMP WITH TIME ZONE,
  client_requested_at TIMESTAMP WITH TIME ZONE,
  google_drive_links TEXT[],
  due_date DATE,
  is_milestone BOOLEAN,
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
    COALESCE(task.google_drive_links, '{}'::TEXT[]),
    task.due_date,
    COALESCE(task.is_milestone, FALSE),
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
