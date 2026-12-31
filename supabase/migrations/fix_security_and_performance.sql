-- ============================================================================
-- Migration: fix_security_and_performance.sql
-- Fixes Supabase Security & Performance Advisor warnings safely & idempotently:
--   1. Set immutable empty search_path on public.is_staff() and use (select auth.uid())
--   2. Revoke PUBLIC and anon execute privileges on public.is_staff()
--   3. Add index on public.articles(author_id) for the unindexed foreign key
-- ============================================================================

-- 1. Recreate public.is_staff() with immutable search_path = ''
CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = (SELECT auth.uid())
      AND role IN ('admin', 'editor', 'staff')
  );
$$;

-- 2. Restrict EXECUTE on SECURITY DEFINER function to authenticated & service_role
REVOKE ALL ON FUNCTION public.is_staff() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.is_staff() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff() TO service_role;

-- 3. Index foreign key on public.articles(author_id) if column exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'articles'
      AND column_name = 'author_id'
  ) THEN
    CREATE INDEX IF NOT EXISTS idx_articles_author_id ON public.articles (author_id);
  END IF;
END $$;
