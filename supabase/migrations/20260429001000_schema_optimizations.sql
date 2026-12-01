-- ============================================================
-- SCHEMA OPTIMIZATIONS
-- Run after 20260429000000_paid_features.sql.
-- Safe to run multiple times (all statements use IF NOT EXISTS / OR REPLACE).
-- ============================================================

-- ── 1. user_preferences: add missing columns ─────────────────
-- active_filters was referenced in code but never existed in DB.
-- Paid feature columns (used when PAID_FEATURES flags are enabled).
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS active_filters JSONB;
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_title TEXT;
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_logo_url TEXT;
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_accent_color VARCHAR(7);
-- PIN stored plain for now. Hash with pgcrypto before GA.
ALTER TABLE user_preferences ADD COLUMN IF NOT EXISTS client_page_pin VARCHAR(8);


-- ── 2. RLS fix: tighten client-visible task policy ───────────
-- Old policy exposed ALL client-visible tasks to ANY authenticated user.
-- Fix: anon-only (public pages), authenticated users already covered by
-- "Users can view own tasks".
DROP POLICY IF EXISTS "Public can view client visible tasks" ON tasks;
DROP POLICY IF EXISTS "Anon can view client visible tasks" ON tasks;

CREATE POLICY "Anon can view client visible tasks" ON tasks
  FOR SELECT TO anon
  USING (client_visible = TRUE);


-- ── 3. Better indexes ────────────────────────────────────────

-- Drop old single-column indexes that are now redundant with the composites below
-- (keep user_id and client_visible single-column indexes as they're still useful)

-- Main board query: user's non-archived tasks ordered by position
-- Replaces the basic idx_tasks_user_id for this specific pattern
CREATE INDEX IF NOT EXISTS idx_tasks_board_query
  ON tasks (user_id, status_column, position)
  WHERE archived = FALSE AND parent_id IS NULL;

-- Client page GET: user's client-visible tasks ordered by updated_at
CREATE INDEX IF NOT EXISTS idx_tasks_client_page
  ON tasks (user_id, updated_at DESC)
  WHERE client_visible = TRUE;

-- Polling for new responses (30-second interval on private board)
-- Partial index covers only the rows that matter
CREATE INDEX IF NOT EXISTS idx_tasks_open_client_requests
  ON tasks (user_id, client_responded_at)
  WHERE (needs_client_input = TRUE OR waiting_on_client = TRUE)
    AND client_responded_at IS NULL;

-- Subtask lookups (parent_id is already indexed, this adds user_id for joins)
CREATE INDEX IF NOT EXISTS idx_tasks_user_parent
  ON tasks (user_id, parent_id)
  WHERE parent_id IS NOT NULL;


-- ── 4. user_preferences RLS (add if missing) ─────────────────
-- Confirm table has RLS enabled and owner policy is in place.
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can manage own preferences" ON user_preferences;
CREATE POLICY "Users can manage own preferences" ON user_preferences
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);


-- ── 5. Update submit_client_task_response to handle re-opens ─
-- Original function blocks re-submission when client_responded_at IS NOT NULL.
-- The "Re-open" button on the private board clears client_responded_at,
-- so the guard remains correct: clients cannot re-submit until freelancer
-- explicitly re-opens the request.
-- No change needed — existing function is correct.


-- ── 6. Add updated_at trigger to user_preferences if missing ─
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_user_preferences_updated_at ON user_preferences;
CREATE TRIGGER update_user_preferences_updated_at
  BEFORE UPDATE ON user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


-- ── 7. Verify (run these SELECTs to confirm) ─────────────────
-- SELECT column_name FROM information_schema.columns
--   WHERE table_name = 'user_preferences' AND table_schema = 'public'
--   ORDER BY ordinal_position;
--
-- SELECT indexname, indexdef FROM pg_indexes
--   WHERE tablename = 'tasks' AND schemaname = 'public';
--
-- SELECT policyname, roles, cmd FROM pg_policies
--   WHERE tablename = 'tasks' AND schemaname = 'public';
