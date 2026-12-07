CREATE OR REPLACE FUNCTION public.contains_blocked_content(p_content text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  blocked_word text;
  normalized_content text;
  normalized_word text;
BEGIN
  normalized_content := ' ' || regexp_replace(lower(coalesce(p_content, '')), '[^[:alnum:]]+', ' ', 'g') || ' ';

  FOR blocked_word IN
    SELECT DISTINCT candidate
    FROM (
      SELECT unnest(ARRAY[
        'fuck', 'shit', 'ass', 'bitch', 'damn', 'crap', 'dick', 'pussy',
        'nigger', 'faggot', 'retard', 'slut', 'whore', 'bastard',
        'porn', 'xxx', 'nude', 'naked', 'sex video', 'hentai'
      ]::text[]) AS candidate
      UNION ALL
      SELECT term AS candidate
      FROM public.blocked_terms
      WHERE nullif(btrim(term), '') IS NOT NULL
    ) AS terms
  LOOP
    normalized_word := ' ' || regexp_replace(lower(btrim(blocked_word)), '[^[:alnum:]]+', ' ', 'g') || ' ';
    IF normalized_word <> '  ' AND position(normalized_word IN normalized_content) > 0 THEN
      RETURN true;
    END IF;
  END LOOP;

  RETURN false;
END;
$$;
REVOKE ALL ON FUNCTION public.contains_blocked_content(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.contains_blocked_content(text) TO service_role;

CREATE OR REPLACE FUNCTION public.check_user_resource_content()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  combined_text text;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role' AND NOT public.is_admin() THEN
    IF TG_OP = 'INSERT' THEN
      NEW.status := 'pending';
      NEW.is_active := false;
      NEW.moderation_note := NULL;
    ELSE
      IF NEW.status IS DISTINCT FROM OLD.status
         OR NEW.is_active IS DISTINCT FROM OLD.is_active
         OR NEW.moderation_note IS DISTINCT FROM OLD.moderation_note THEN
        RAISE EXCEPTION 'Only administrators can change resource review status';
      END IF;

      IF NEW.title IS DISTINCT FROM OLD.title OR NEW.description IS DISTINCT FROM OLD.description THEN
        NEW.status := 'pending';
        NEW.is_active := false;
        NEW.moderation_note := NULL;
      END IF;
    END IF;

    combined_text := coalesce(NEW.title, '') || ' ' || coalesce(NEW.description, '');
    IF public.contains_blocked_content(combined_text) THEN
      NEW.status := 'flagged';
      NEW.is_active := false;
      NEW.moderation_note := 'Auto-flagged by content filter';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.flag_post_comment_blocked_terms()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  content_to_check text;
BEGIN
  IF coalesce(auth.role(), '') = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'posts' THEN
    content_to_check := coalesce(NEW.title, '') || ' ' || coalesce(NEW.content, '') || ' ' || coalesce(array_to_string(NEW.tags, ' '), '');
  ELSE
    content_to_check := coalesce(NEW.content, '');
  END IF;

  IF public.contains_blocked_content(content_to_check) THEN
    NEW.moderation_status := 'needs_review';
    NEW.moderation_reason := 'Auto-flagged by content filter';
    NEW.moderation_scores := jsonb_build_object('content_filter', 'flagged');
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.flag_post_comment_blocked_terms() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS posts_zzzz_content_filter ON public.posts;
CREATE TRIGGER posts_zzzz_content_filter
BEFORE INSERT OR UPDATE ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.flag_post_comment_blocked_terms();

DROP TRIGGER IF EXISTS comments_zzzz_content_filter ON public.comments;
CREATE TRIGGER comments_zzzz_content_filter
BEFORE INSERT OR UPDATE ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.flag_post_comment_blocked_terms();

DROP POLICY IF EXISTS "Authenticated users can create conversations" ON public.conversations;
CREATE POLICY "Users can create conversations for themselves"
ON public.conversations FOR INSERT TO authenticated
WITH CHECK (created_by = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.find_or_create_conversation(_user1 uuid, _user2 uuid)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  conv_id uuid;
BEGIN
  IF auth.uid() IS NULL OR NOT (auth.uid() = _user1 OR auth.uid() = _user2) THEN
    RAISE EXCEPTION 'You can only create a conversation that includes your own account';
  END IF;

  IF NOT public.can_message_user(_user1, _user2) THEN
    RAISE EXCEPTION 'Users must be mutual followers to message each other';
  END IF;

  SELECT c.id INTO conv_id
  FROM public.conversations c
  JOIN public.conversation_participants cp1 ON cp1.conversation_id = c.id AND cp1.user_id = _user1
  JOIN public.conversation_participants cp2 ON cp2.conversation_id = c.id AND cp2.user_id = _user2
  WHERE coalesce(c.is_group, false) = false
    AND (SELECT count(*) FROM public.conversation_participants cp WHERE cp.conversation_id = c.id) = 2
  LIMIT 1;

  IF conv_id IS NOT NULL THEN
    RETURN conv_id;
  END IF;

  INSERT INTO public.conversations (is_group, created_by)
  VALUES (false, auth.uid())
  RETURNING id INTO conv_id;

  INSERT INTO public.conversation_participants (conversation_id, user_id) VALUES (conv_id, _user1);
  INSERT INTO public.conversation_participants (conversation_id, user_id) VALUES (conv_id, _user2);

  RETURN conv_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.leave_group(_conversation_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _is_group boolean;
  _remaining_admins integer;
BEGIN
  SELECT is_group INTO _is_group FROM public.conversations WHERE id = _conversation_id;
  IF coalesce(_is_group, false) = false THEN
    RAISE EXCEPTION 'Not a group conversation';
  END IF;

  IF auth.uid() IS NULL OR NOT EXISTS (
    SELECT 1 FROM public.conversation_participants
    WHERE conversation_id = _conversation_id AND user_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'You must be a member of this group to leave it';
  END IF;

  SELECT count(*) INTO _remaining_admins
  FROM public.conversation_participants
  WHERE conversation_id = _conversation_id AND role = 'admin' AND user_id <> auth.uid();

  IF _remaining_admins = 0 THEN
    UPDATE public.conversation_participants
    SET role = 'admin'
    WHERE id = (
      SELECT id FROM public.conversation_participants
      WHERE conversation_id = _conversation_id AND user_id <> auth.uid()
      ORDER BY joined_at ASC
      LIMIT 1
    );
  END IF;

  DELETE FROM public.conversation_participants
  WHERE conversation_id = _conversation_id AND user_id = auth.uid();
END;
$$;

DROP POLICY IF EXISTS "System can insert participants" ON public.conversation_participants;
DROP POLICY IF EXISTS "Users can update own participation" ON public.conversation_participants;
CREATE POLICY "Users can update their own read marker"
ON public.conversation_participants FOR UPDATE TO authenticated
USING (user_id = (SELECT auth.uid()))
WITH CHECK (user_id = (SELECT auth.uid()));
REVOKE UPDATE ON public.conversation_participants FROM PUBLIC, anon, authenticated;
GRANT UPDATE (last_read_at) ON public.conversation_participants TO authenticated;

DROP POLICY IF EXISTS followers_insert_owner_check ON public.followers;
CREATE POLICY followers_insert_public_or_accepted
ON public.followers FOR INSERT TO authenticated
WITH CHECK (
  follower_id = (SELECT auth.uid())
  AND following_id <> (SELECT auth.uid())
  AND status = 'accepted'
  AND public.can_view_profile((SELECT auth.uid()), following_id)
);

DROP POLICY IF EXISTS "Anyone can view user resource ratings" ON public.user_resource_ratings;
CREATE POLICY "Users can view their own resource ratings"
ON public.user_resource_ratings FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Signed-in users can read post engagement" ON public.post_engagement;
CREATE POLICY "Users can read their own post engagement"
ON public.post_engagement FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "read index" ON public.search_index;
CREATE POLICY "Authenticated users can read visible search entries"
ON public.search_index FOR SELECT TO authenticated
USING (
  split_part(key, ':', 1) <> 'post'
  OR EXISTS (
    SELECT 1 FROM public.posts p
    WHERE p.id::text = split_part(search_index.key, ':', 2)
      AND p.moderation_status = 'approved'
      AND public.can_view_profile((SELECT auth.uid()), p.user_id)
  )
);

DROP POLICY IF EXISTS "read edges" ON public.search_edges;
CREATE POLICY "Authenticated users can read visible search edges"
ON public.search_edges FOR SELECT TO authenticated
USING (
  (split_part(src, ':', 1) <> 'post' OR EXISTS (
    SELECT 1 FROM public.posts p
    WHERE p.id::text = split_part(search_edges.src, ':', 2)
      AND p.moderation_status = 'approved'
      AND public.can_view_profile((SELECT auth.uid()), p.user_id)
  ))
  AND
  (split_part(dst, ':', 1) <> 'post' OR EXISTS (
    SELECT 1 FROM public.posts p
    WHERE p.id::text = split_part(search_edges.dst, ':', 2)
      AND p.moderation_status = 'approved'
      AND public.can_view_profile((SELECT auth.uid()), p.user_id)
  ))
);

CREATE OR REPLACE FUNCTION public.require_encrypted_text_messages()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  message_payload jsonb;
BEGIN
  IF coalesce(auth.role(), '') = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'UPDATE'
     AND NEW.content IS NOT DISTINCT FROM OLD.content
     AND NEW.message_type IS NOT DISTINCT FROM OLD.message_type THEN
    RETURN NEW;
  END IF;

  IF NEW.message_type = 'text' AND NOT coalesce(NEW.is_deleted, false) THEN
    IF NEW.content IS NULL THEN
      RAISE EXCEPTION 'Text messages must be encrypted before sending';
    END IF;

    BEGIN
      message_payload := NEW.content::jsonb;
    EXCEPTION WHEN others THEN
      RAISE EXCEPTION 'Text messages must be encrypted before sending';
    END;

    IF message_payload->>'type' IS DISTINCT FROM 'e2ee'
       OR message_payload->>'v' IS DISTINCT FROM '1' THEN
      RAISE EXCEPTION 'Text messages must be encrypted before sending';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.require_encrypted_text_messages() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS messages_require_encrypted_text ON public.messages;
CREATE TRIGGER messages_require_encrypted_text
BEFORE INSERT OR UPDATE ON public.messages
FOR EACH ROW EXECUTE FUNCTION public.require_encrypted_text_messages();