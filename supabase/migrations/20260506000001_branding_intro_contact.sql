-- Adds intro message and contact URL to the branded client page.
-- Run after 20260429000000_paid_features.sql.

ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_intro TEXT;
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_contact_url TEXT;

-- Update the branding lookup RPC to return the new fields.
-- Must DROP first because PostgreSQL can't change a function's return type in-place.
DROP FUNCTION IF EXISTS public.get_client_share_branding(TEXT);

CREATE FUNCTION public.get_client_share_branding(p_token TEXT)
RETURNS TABLE (
  user_id UUID,
  tag VARCHAR(20),
  client_page_title TEXT,
  client_page_logo_url TEXT,
  client_page_accent_color VARCHAR(7),
  client_page_pin VARCHAR(8),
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

REVOKE ALL ON FUNCTION public.get_client_share_branding(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_client_share_branding(TEXT) TO anon, authenticated;
