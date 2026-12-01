-- Allow custom tags on tasks and client_share_tokens, add Google Drive links,
-- due_date, and is_milestone columns to tasks, and expose custom tag labels
-- and task fields to public client share RPCs.

-- 1. Relax hardcoded tag CHECK constraints and widen tag columns to VARCHAR(32)
ALTER TABLE public.tasks DROP CONSTRAINT IF EXISTS tasks_tag_check;
ALTER TABLE public.tasks ALTER COLUMN tag TYPE VARCHAR(32);

ALTER TABLE public.client_share_tokens DROP CONSTRAINT IF EXISTS client_share_tokens_tag_check;
ALTER TABLE public.client_share_tokens ALTER COLUMN tag TYPE VARCHAR(32);

-- 2. Add task metadata columns if not present
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS position DOUBLE PRECISION DEFAULT 1000;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS google_drive_links TEXT[] DEFAULT '{}'::TEXT[];
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS due_date DATE;
ALTER TABLE public.tasks ADD COLUMN IF NOT EXISTS is_milestone BOOLEAN DEFAULT FALSE;

-- 3. Update resolve_client_share_token return type for widened tag column
DROP FUNCTION IF EXISTS public.resolve_client_share_token(TEXT);

CREATE FUNCTION public.resolve_client_share_token(p_token TEXT)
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

-- 4. Update get_client_share_branding to return custom tag_label and TEXT pin hash
DROP FUNCTION IF EXISTS public.get_client_share_branding(TEXT);

CREATE FUNCTION public.get_client_share_branding(p_token TEXT)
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

-- 5. Update get_client_share_tasks to include google_drive_links, due_date, is_milestone
DROP FUNCTION IF EXISTS public.get_client_share_tasks(TEXT);

CREATE FUNCTION public.get_client_share_tasks(p_token TEXT)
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

REVOKE ALL ON FUNCTION public.resolve_client_share_token(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_client_share_branding(TEXT) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.get_client_share_tasks(TEXT) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.resolve_client_share_token(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_client_share_branding(TEXT) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_client_share_tasks(TEXT) TO anon, authenticated;
