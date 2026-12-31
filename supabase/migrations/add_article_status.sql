-- ============================================================================
-- Migration: add_article_status.sql
-- Adds editorial workflow status ('published' | 'draft') to public.articles
-- ============================================================================

ALTER TABLE public.articles
ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'published';

CREATE INDEX IF NOT EXISTS idx_articles_status_published
ON public.articles (status, "publishedAt" DESC);
