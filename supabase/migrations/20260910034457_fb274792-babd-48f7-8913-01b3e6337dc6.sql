CREATE TABLE public.community_replies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES public.community_posts(id) ON DELETE CASCADE,
  author_name text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX community_replies_post_id_created_at_idx
  ON public.community_replies (post_id, created_at);

GRANT SELECT, INSERT ON public.community_replies TO anon, authenticated;
GRANT ALL ON public.community_replies TO service_role;

ALTER TABLE public.community_replies ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read community replies"
  ON public.community_replies FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can add a community reply"
  ON public.community_replies FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(btrim(author_name)) BETWEEN 1 AND 60
    AND length(btrim(body)) BETWEEN 1 AND 1000
  );