CREATE OR REPLACE FUNCTION public.is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role'
     AND user_uuid IS DISTINCT FROM auth.uid() THEN
    RETURN false;
  END IF;

  RETURN EXISTS (
    SELECT 1 FROM public.admins WHERE user_id = user_uuid
  );
END;
$$;

REVOKE ALL ON FUNCTION public.send_comment_notification(uuid, uuid, text, text) FROM PUBLIC, anon, authenticated;