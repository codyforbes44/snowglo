ALTER TABLE public.community_posts
  ADD COLUMN IF NOT EXISTS hidden boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pinned boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.community_replies
  ADD COLUMN IF NOT EXISTS hidden boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

DROP POLICY IF EXISTS "Anyone can read community posts" ON public.community_posts;
CREATE POLICY "Anyone can read visible community posts"
  ON public.community_posts FOR SELECT
  TO anon, authenticated
  USING (hidden = false);

DROP POLICY IF EXISTS "Anyone can read community replies" ON public.community_replies;
CREATE POLICY "Anyone can read visible community replies"
  ON public.community_replies FOR SELECT
  TO anon, authenticated
  USING (hidden = false);

CREATE TABLE IF NOT EXISTS public.blocked_authors (
  name text PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.blocked_authors TO service_role;
ALTER TABLE public.blocked_authors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read blocked authors"
  ON public.blocked_authors FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.reject_blocked_author()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.blocked_authors
    WHERE lower(name) = lower(btrim(NEW.author_name))
  ) THEN
    RAISE EXCEPTION 'This name is not allowed to post.';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS reject_blocked_author_posts ON public.community_posts;
CREATE TRIGGER reject_blocked_author_posts
  BEFORE INSERT ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.reject_blocked_author();

DROP TRIGGER IF EXISTS reject_blocked_author_replies ON public.community_replies;
CREATE TRIGGER reject_blocked_author_replies
  BEFORE INSERT ON public.community_replies
  FOR EACH ROW EXECUTE FUNCTION public.reject_blocked_author();

DROP TRIGGER IF EXISTS update_community_posts_updated_at ON public.community_posts;
CREATE TRIGGER update_community_posts_updated_at
  BEFORE UPDATE ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS update_community_replies_updated_at ON public.community_replies;
CREATE TRIGGER update_community_replies_updated_at
  BEFORE UPDATE ON public.community_replies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();