-- =============================================
-- MIGRATION: ADD POSITION COLUMN TO TASKS TABLE
-- =============================================
--
-- HOW TO APPLY THIS MIGRATION:
-- 1. Log in to your Supabase dashboard
-- 2. Navigate to the SQL Editor
-- 3. Create a new query
-- 4. Copy and paste the entire contents of this file
-- 5. Run the query
--
-- This migration will:
-- - Add the position column to the tasks table if it doesn't exist
-- - Create an index for faster sorting
-- - Initialize position values for existing tasks
--
-- After applying this migration, the task reordering functionality should work correctly.
--
-- Add position column to tasks table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'tasks'
        AND column_name = 'position'
    ) THEN
        ALTER TABLE tasks ADD COLUMN position FLOAT;
    END IF;
END $$;

-- Create index for position column for faster sorting
CREATE INDEX IF NOT EXISTS idx_tasks_position ON tasks(position);

-- Update existing tasks to have sequential positions within their columns
-- This ensures existing tasks have valid position values
DO $$
DECLARE
    col_name VARCHAR;
BEGIN
    -- For each status column, update positions
    FOR col_name IN SELECT DISTINCT status_column FROM tasks LOOP
        WITH numbered_tasks AS (
            SELECT id, ROW_NUMBER() OVER (ORDER BY created_at) AS row_num
            FROM tasks
            WHERE status_column = col_name
        )
        UPDATE tasks t
        SET position = nt.row_num
        FROM numbered_tasks nt
        WHERE t.id = nt.id AND t.position IS NULL;
    END LOOP;
END $$;
