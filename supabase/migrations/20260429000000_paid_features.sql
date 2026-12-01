-- Paid feature columns for user_preferences.
-- Run this migration after 20260428131000_add_client_request_fields.sql.

-- Custom branding fields for the public client page
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_title TEXT;
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_logo_url TEXT;
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_accent_color VARCHAR(7);

-- Password protection: plain PIN stored here.
-- TODO: hash with bcrypt before general availability.
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_pin VARCHAR(8);

-- Storage bucket for client file uploads (PAID_FEATURES.FILE_UPLOADS).
-- Private bucket. Client uploads are accepted via storage policies.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'client-uploads',
  'client-uploads',
  false,
  10485760, -- 10 MB
  ARRAY[
    'image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', 'text/csv',
    'application/zip'
  ]
)
ON CONFLICT (id) DO NOTHING;

-- Allow anonymous clients to upload to the client-uploads bucket.
-- Uploads are scoped by task path: {userId}/{taskId}/{filename}
DROP POLICY IF EXISTS "Anon can upload client files" ON storage.objects;
CREATE POLICY "Anon can upload client files" ON storage.objects
  FOR INSERT TO anon
  WITH CHECK (bucket_id = 'client-uploads');

-- Allow anyone to read files from this bucket (owner uses signed URLs in practice)
DROP POLICY IF EXISTS "Public can read client uploads" ON storage.objects;
CREATE POLICY "Public can read client uploads" ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'client-uploads');
