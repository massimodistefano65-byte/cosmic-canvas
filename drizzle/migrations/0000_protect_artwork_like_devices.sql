DROP POLICY IF EXISTS "Anyone can read likes" ON public.artwork_likes;

REVOKE SELECT ON public.artwork_likes FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_artwork_like_state(
  _discipline text,
  _artwork_id text,
  _device_id text
)
RETURNS TABLE(total_count bigint, liked boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    COUNT(*)::bigint AS total_count,
    COALESCE(bool_or(al.device_id = _device_id), false) AS liked
  FROM public.artwork_likes AS al
  WHERE al.discipline = _discipline
    AND al.artwork_id = _artwork_id
    AND length(_discipline) BETWEEN 1 AND 64
    AND length(_artwork_id) BETWEEN 1 AND 128;
$$;

REVOKE ALL ON FUNCTION public.get_artwork_like_state(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_artwork_like_state(text, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.list_artwork_like_counts()
RETURNS TABLE(discipline text, artwork_id text, like_count bigint)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT
    al.discipline,
    al.artwork_id,
    COUNT(*)::bigint AS like_count
  FROM public.artwork_likes AS al
  GROUP BY al.discipline, al.artwork_id;
$$;

REVOKE ALL ON FUNCTION public.list_artwork_like_counts() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.list_artwork_like_counts() TO anon, authenticated;