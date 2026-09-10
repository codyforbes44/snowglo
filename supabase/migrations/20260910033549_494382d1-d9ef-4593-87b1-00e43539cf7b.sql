CREATE OR REPLACE FUNCTION public.increment_community_post_view(_post_id uuid)
RETURNS integer
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  new_count integer;
BEGIN
  UPDATE public.community_posts
    SET view_count = view_count + 1
    WHERE id = _post_id
    RETURNING view_count INTO new_count;
  RETURN new_count;
END;
$$;

GRANT UPDATE (view_count) ON public.community_posts TO anon, authenticated;

CREATE POLICY "Anyone can register a post view"
  ON public.community_posts
  FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);