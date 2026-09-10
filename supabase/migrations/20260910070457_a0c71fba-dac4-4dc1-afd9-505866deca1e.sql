CREATE TABLE public.approved_authors (
  name text PRIMARY KEY,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.approved_authors TO authenticated;
GRANT ALL ON public.approved_authors TO service_role;

ALTER TABLE public.approved_authors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can read approved authors"
  ON public.approved_authors FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

ALTER TABLE public.community_posts ADD COLUMN pending boolean NOT NULL DEFAULT false;
ALTER TABLE public.community_replies ADD COLUMN pending boolean NOT NULL DEFAULT false;

CREATE OR REPLACE FUNCTION public.hold_unapproved_author()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.approved_authors
    WHERE name = lower(btrim(NEW.author_name))
  ) THEN
    NEW.hidden = true;
    NEW.pending = true;
  END IF;
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.hold_unapproved_author() FROM anon, authenticated;

CREATE TRIGGER hold_unapproved_author_posts
  BEFORE INSERT ON public.community_posts
  FOR EACH ROW EXECUTE FUNCTION public.hold_unapproved_author();

CREATE TRIGGER hold_unapproved_author_replies
  BEFORE INSERT ON public.community_replies
  FOR EACH ROW EXECUTE FUNCTION public.hold_unapproved_author();

INSERT INTO public.approved_authors (name)
SELECT DISTINCT lower(btrim(author_name)) FROM public.community_posts WHERE hidden = false
ON CONFLICT DO NOTHING;

INSERT INTO public.approved_authors (name)
SELECT DISTINCT lower(btrim(author_name)) FROM public.community_replies WHERE hidden = false
ON CONFLICT DO NOTHING;