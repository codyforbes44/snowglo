CREATE TABLE public.community_posts (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  author_name text NOT NULL,
  body text NOT NULL,
  media_path text,
  media_type text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.community_posts TO anon;
GRANT SELECT, INSERT ON public.community_posts TO authenticated;
GRANT ALL ON public.community_posts TO service_role;

ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read community posts"
  ON public.community_posts FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can add a community post"
  ON public.community_posts FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(btrim(author_name)) BETWEEN 1 AND 60
    AND length(btrim(body)) BETWEEN 1 AND 2000
    AND (media_type IS NULL OR media_type IN ('image', 'video'))
  );

CREATE INDEX community_posts_created_at_idx ON public.community_posts (created_at DESC);

CREATE POLICY "Anyone can upload community media"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'community-media');

CREATE POLICY "Anyone can read community media"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'community-media');