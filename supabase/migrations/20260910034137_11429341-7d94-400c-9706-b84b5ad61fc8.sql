DROP POLICY IF EXISTS "Anyone can register a post view" ON public.community_posts;
REVOKE UPDATE ON public.community_posts FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.increment_community_post_view(_post_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  new_count integer;
BEGIN
  UPDATE public.community_posts
    SET view_count = view_count + 1
    WHERE id = _post_id
    RETURNING view_count INTO new_count;
  RETURN new_count;
END;
$function$;

REVOKE ALL ON FUNCTION public.increment_community_post_view(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.increment_community_post_view(uuid) TO anon, authenticated;