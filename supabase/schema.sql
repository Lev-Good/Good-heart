-- ============================================================
-- לב טוב דיגיטל (digital.levtov.uk) — Supabase Database Schema
-- הרץ קובץ זה פעם אחת ב-Supabase SQL Editor
-- ============================================================

-- 1. טבלת פוסטים בבלוג
CREATE TABLE IF NOT EXISTS public.posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content_html TEXT NOT NULL DEFAULT '',
  cover_image TEXT DEFAULT '',
  category TEXT NOT NULL DEFAULT 'כללי',
  tags TEXT[] NOT NULL DEFAULT '{}',
  reading_time INT NOT NULL DEFAULT 3,
  published BOOLEAN NOT NULL DEFAULT false,
  featured BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_posts_published_created ON public.posts (published, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_posts_slug ON public.posts (slug);

-- 2. טבלת לייקים ואימוג'ים לפוסטים
CREATE TABLE IF NOT EXISTS public.post_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_slug TEXT NOT NULL,
  emoji TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (post_slug, emoji, visitor_id)
);

CREATE INDEX IF NOT EXISTS idx_reactions_slug ON public.post_reactions (post_slug);

-- 3. טבלת תגובות (ציבוריות + פרטיות למחבר בלבד)
CREATE TABLE IF NOT EXISTS public.comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_slug TEXT NOT NULL,
  parent_id UUID REFERENCES public.comments(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  author_email TEXT DEFAULT '',
  content TEXT NOT NULL,
  is_private BOOLEAN NOT NULL DEFAULT false,
  is_author_reply BOOLEAN NOT NULL DEFAULT false,
  approved BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comments_slug_public ON public.comments (post_slug, is_private, approved, created_at ASC);

-- 4. טבלת מנויי התראות דפדפן (Web Push)
CREATE TABLE IF NOT EXISTS public.push_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint TEXT UNIQUE NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  user_agent TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================
-- Row Level Security (RLS)
-- ============================================================

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.post_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;

-- Posts policies
DROP POLICY IF EXISTS "Public can read published posts" ON public.posts;
CREATE POLICY "Public can read published posts"
  ON public.posts FOR SELECT
  USING (published = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can manage all posts" ON public.posts;
CREATE POLICY "Admin can manage all posts"
  ON public.posts FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- Reactions policies
DROP POLICY IF EXISTS "Anyone can read reactions" ON public.post_reactions;
CREATE POLICY "Anyone can read reactions"
  ON public.post_reactions FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "Anyone can insert reaction" ON public.post_reactions;
CREATE POLICY "Anyone can insert reaction"
  ON public.post_reactions FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can delete own reaction" ON public.post_reactions;
CREATE POLICY "Anyone can delete own reaction"
  ON public.post_reactions FOR DELETE
  USING (true);

-- Comments policies (הפרדה מלאה בין ציבורי לפרטי!)
DROP POLICY IF EXISTS "Public can read approved public comments" ON public.comments;
CREATE POLICY "Public can read approved public comments"
  ON public.comments FOR SELECT
  USING ((is_private = false AND approved = true) OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Anyone can submit comments" ON public.comments;
CREATE POLICY "Anyone can submit comments"
  ON public.comments FOR INSERT
  WITH CHECK (is_author_reply = false OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can manage all comments" ON public.comments;
CREATE POLICY "Admin can manage all comments"
  ON public.comments FOR UPDATE
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can delete comments" ON public.comments;
CREATE POLICY "Admin can delete comments"
  ON public.comments FOR DELETE
  USING (auth.role() = 'authenticated');

-- Push subscriptions policies
DROP POLICY IF EXISTS "Anyone can subscribe to push" ON public.push_subscriptions;
CREATE POLICY "Anyone can subscribe to push"
  ON public.push_subscriptions FOR INSERT
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admin can read and delete push subscriptions" ON public.push_subscriptions;
CREATE POLICY "Admin can read and delete push subscriptions"
  ON public.push_subscriptions FOR SELECT
  USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can delete stale push subscriptions" ON public.push_subscriptions;
CREATE POLICY "Admin can delete stale push subscriptions"
  ON public.push_subscriptions FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================
-- Storage Bucket לתמונות בבלוג
-- ============================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('blog-images', 'blog-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "Public can view blog images" ON storage.objects;
CREATE POLICY "Public can view blog images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'blog-images');

DROP POLICY IF EXISTS "Admin can upload blog images" ON storage.objects;
CREATE POLICY "Admin can upload blog images"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'blog-images' AND auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin can delete blog images" ON storage.objects;
CREATE POLICY "Admin can delete blog images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'blog-images' AND auth.role() = 'authenticated');
