CREATE SCHEMA IF NOT EXISTS private;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION private.can_view_profile(_profile_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  viewer_id uuid := auth.uid();
BEGIN
  IF _profile_user_id IS NULL THEN
    RETURN false;
  END IF;

  IF viewer_id = _profile_user_id THEN
    RETURN true;
  END IF;

  IF coalesce((
    SELECT up.profile_visibility = 'public'
    FROM public.user_preferences up
    WHERE up.user_id = _profile_user_id
  ), true) THEN
    RETURN true;
  END IF;

  RETURN EXISTS (
    SELECT 1
    FROM public.followers f
    WHERE f.follower_id = viewer_id
      AND f.following_id = _profile_user_id
      AND f.status = 'accepted'
  );
END;
$$;
REVOKE ALL ON FUNCTION private.can_view_profile(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.can_view_profile(uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_view_profile(_viewer_id uuid, _profile_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, private, pg_temp
AS $$
  SELECT CASE
    WHEN _viewer_id IS DISTINCT FROM auth.uid() THEN false
    ELSE private.can_view_profile(_profile_user_id)
  END
$$;
REVOKE ALL ON FUNCTION public.can_view_profile(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_view_profile(uuid, uuid) TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.can_message_user(_sender_id uuid, _recipient_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF auth.uid() IS NULL OR _sender_id IS DISTINCT FROM auth.uid() THEN
    RETURN false;
  END IF;

  RETURN _sender_id = _recipient_id
    OR (
      EXISTS (
        SELECT 1 FROM public.followers
        WHERE follower_id = _sender_id
          AND following_id = _recipient_id
          AND status = 'accepted'
      )
      AND EXISTS (
        SELECT 1 FROM public.followers
        WHERE follower_id = _recipient_id
          AND following_id = _sender_id
          AND status = 'accepted'
      )
    );
END;
$$;
REVOKE ALL ON FUNCTION public.can_message_user(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_message_user(uuid, uuid) TO authenticated, service_role;