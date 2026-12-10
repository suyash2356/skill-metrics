CREATE OR REPLACE FUNCTION public.can_view_profile(_viewer_id uuid, _profile_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  effective_viewer uuid;
BEGIN
  IF _profile_user_id IS NULL THEN
    RETURN false;
  END IF;

  IF coalesce(auth.role(), '') = 'service_role' THEN
    effective_viewer := _viewer_id;
  ELSE
    effective_viewer := auth.uid();
    IF _viewer_id IS DISTINCT FROM effective_viewer THEN
      RETURN false;
    END IF;
  END IF;

  IF effective_viewer = _profile_user_id THEN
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
    WHERE f.follower_id = effective_viewer
      AND f.following_id = _profile_user_id
      AND f.status = 'accepted'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.can_message_user(_sender_id uuid, _recipient_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role'
     AND (auth.uid() IS NULL OR _sender_id IS DISTINCT FROM auth.uid()) THEN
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

CREATE OR REPLACE FUNCTION public.is_admin(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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

CREATE OR REPLACE FUNCTION public.get_basic_profile_info(target_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role'
     AND NOT coalesce(public.can_view_profile(auth.uid(), target_user_id), false) THEN
    RETURN jsonb_build_object(
      'user_id', target_user_id,
      'full_name', 'Private User',
      'avatar_url', NULL,
      'is_private', true
    );
  END IF;

  SELECT jsonb_build_object(
    'user_id', p.user_id,
    'full_name', p.full_name,
    'avatar_url', p.avatar_url,
    'is_private', coalesce((
      SELECT up.profile_visibility = 'private'
      FROM public.user_preferences up
      WHERE up.user_id = target_user_id
    ), false)
  ) INTO result
  FROM public.profiles p
  WHERE p.user_id = target_user_id;

  RETURN coalesce(result, jsonb_build_object(
    'user_id', target_user_id,
    'full_name', 'Anonymous',
    'avatar_url', NULL,
    'is_private', false
  ));
END;
$$;

CREATE OR REPLACE FUNCTION public.get_post_author_info(_viewer_id uuid, _author_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role'
     AND NOT coalesce(public.can_view_profile(auth.uid(), _author_id), false) THEN
    RETURN jsonb_build_object(
      'full_name', 'Private User',
      'avatar_url', NULL,
      'title', NULL
    );
  END IF;

  SELECT jsonb_build_object(
    'full_name', p.full_name,
    'avatar_url', p.avatar_url,
    'title', p.title
  ) INTO result
  FROM public.profiles p
  WHERE p.user_id = _author_id;

  RETURN coalesce(result, jsonb_build_object(
    'full_name', 'Anonymous',
    'avatar_url', NULL,
    'title', NULL
  ));
END;
$$;

CREATE OR REPLACE FUNCTION public.get_profile_stats(target_user_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  post_count integer;
  roadmap_count integer;
  follower_count integer;
  following_count integer;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role'
     AND NOT coalesce(public.can_view_profile(auth.uid(), target_user_id), false) THEN
    RETURN jsonb_build_object(
      'post_count', 0,
      'roadmap_count', 0,
      'follower_count', 0,
      'following_count', 0,
      'is_private', true
    );
  END IF;

  SELECT count(*) INTO post_count FROM public.posts WHERE user_id = target_user_id;
  SELECT count(*) INTO roadmap_count FROM public.roadmaps WHERE user_id = target_user_id;
  SELECT count(*) INTO follower_count FROM public.followers WHERE following_id = target_user_id;
  SELECT count(*) INTO following_count FROM public.followers WHERE follower_id = target_user_id;

  RETURN jsonb_build_object(
    'post_count', post_count,
    'roadmap_count', roadmap_count,
    'follower_count', follower_count,
    'following_count', following_count,
    'is_private', false
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.search_profiles(search_query text, result_limit integer DEFAULT 10)
RETURNS TABLE(user_id uuid, full_name text, avatar_url text)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    p.user_id,
    CASE
      WHEN coalesce(auth.role(), '') = 'service_role'
        OR public.can_view_profile(auth.uid(), p.user_id)
      THEN p.full_name
      ELSE 'Private account'
    END AS full_name,
    CASE
      WHEN coalesce(auth.role(), '') = 'service_role'
        OR public.can_view_profile(auth.uid(), p.user_id)
      THEN p.avatar_url
      ELSE NULL
    END AS avatar_url
  FROM public.profiles p
  WHERE p.full_name ILIKE search_query || '%'
     OR p.full_name ILIKE '%' || search_query || '%'
  ORDER BY
    CASE WHEN p.full_name ILIKE search_query || '%' THEN 0 ELSE 1 END,
    p.full_name
  LIMIT result_limit;
$$;

CREATE OR REPLACE FUNCTION public.get_recommendations(user_id_input uuid, domain_input text DEFAULT NULL::text)
RETURNS TABLE(id uuid, title text, score numeric, reason text)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  has_interactions boolean;
BEGIN
  IF coalesce(auth.role(), '') <> 'service_role'
     AND (auth.uid() IS NULL OR user_id_input IS DISTINCT FROM auth.uid()) THEN
    RETURN;
  END IF;

  SELECT EXISTS (
    SELECT 1 FROM public.interactions_ml im
    WHERE im.user_id = user_id_input AND im.score > 0
  ) INTO has_interactions;

  IF has_interactions THEN
    RETURN QUERY
    SELECT r.id, r.title,
      (coalesce(sum(i.score), 0) + coalesce(r.weighted_rating, 0) * 0.5 + coalesce(r.total_ratings, 0) * 0.01)::numeric,
      'personalized'::text
    FROM public.resources r
    LEFT JOIN public.interactions_ml i ON i.item_id = r.id AND i.user_id = user_id_input
    WHERE r.is_active = true
      AND (domain_input IS NULL OR r.category ILIKE '%' || domain_input || '%' OR r.domain ILIKE '%' || domain_input || '%')
      AND r.id NOT IN (SELECT usr.resource_id FROM public.user_seen_resources usr WHERE usr.user_id = user_id_input)
    GROUP BY r.id, r.title, r.weighted_rating, r.total_ratings
    HAVING coalesce(sum(i.score), 0) >= 0
    ORDER BY 3 DESC, r.weighted_rating DESC NULLS LAST, r.total_ratings DESC NULLS LAST
    LIMIT 10;
  ELSE
    RETURN QUERY
    SELECT r.id, r.title,
      (coalesce(r.weighted_rating, 0) * 2 + coalesce(r.total_ratings, 0) * 0.05)::numeric,
      'popular_in_domain'::text
    FROM public.resources r
    WHERE r.is_active = true
      AND (domain_input IS NULL OR r.category ILIKE '%' || domain_input || '%' OR r.domain ILIKE '%' || domain_input || '%')
      AND r.difficulty = 'beginner'
    ORDER BY r.weighted_rating DESC NULLS LAST, r.total_ratings DESC NULLS LAST
    LIMIT 10;
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.send_follow_notification(p_followed_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  follower_name text;
BEGIN
  IF auth.uid() IS NULL OR p_followed_user_id IS NULL
     OR p_followed_user_id = auth.uid()
     OR NOT EXISTS (
       SELECT 1 FROM public.followers
       WHERE follower_id = auth.uid()
         AND following_id = p_followed_user_id
         AND status = 'accepted'
     ) THEN
    RETURN;
  END IF;

  SELECT full_name INTO follower_name FROM public.profiles WHERE user_id = auth.uid();
  follower_name := coalesce(follower_name, 'Someone');

  INSERT INTO public.notifications (user_id, type, title, body)
  VALUES (p_followed_user_id, 'follow', follower_name || ' started following you', 'You have a new follower!');
END;
$$;

CREATE OR REPLACE FUNCTION public.send_follow_accepted_notification(p_requester_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  accepter_name text;
BEGIN
  IF auth.uid() IS NULL OR p_requester_id IS NULL
     OR p_requester_id = auth.uid()
     OR NOT EXISTS (
       SELECT 1 FROM public.followers
       WHERE follower_id = p_requester_id
         AND following_id = auth.uid()
         AND status = 'accepted'
     ) THEN
    RETURN;
  END IF;

  SELECT full_name INTO accepter_name FROM public.profiles WHERE user_id = auth.uid();
  accepter_name := coalesce(accepter_name, 'Someone');

  INSERT INTO public.notifications (user_id, type, title, body)
  VALUES (p_requester_id, 'follow_accepted', accepter_name || ' accepted your follow request', 'You can now see their posts');
END;
$$;

CREATE OR REPLACE FUNCTION public.send_comment_notification(p_post_id uuid, p_post_owner_id uuid, p_post_title text, p_comment_text text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  commenter_id uuid;
  commenter_name text;
  actual_post_title text;
  actual_comment_text text;
  truncated_comment text;
BEGIN
  SELECT c.user_id, coalesce(p.title, ''), c.content
  INTO commenter_id, actual_post_title, actual_comment_text
  FROM public.comments c
  JOIN public.posts p ON p.id = c.post_id
  WHERE c.post_id = p_post_id
    AND p.user_id = p_post_owner_id
    AND p.moderation_status = 'approved'
    AND c.moderation_status = 'approved'
    AND c.content = p_comment_text
  ORDER BY c.created_at DESC
  LIMIT 1;

  IF commenter_id IS NULL OR commenter_id = p_post_owner_id THEN
    RETURN;
  END IF;

  SELECT full_name INTO commenter_name FROM public.profiles WHERE user_id = commenter_id;
  commenter_name := coalesce(commenter_name, 'Someone');
  truncated_comment := left(actual_comment_text, 100);
  IF length(actual_comment_text) > 100 THEN
    truncated_comment := truncated_comment || '...';
  END IF;

  INSERT INTO public.notifications (user_id, type, title, body)
  VALUES (
    p_post_owner_id,
    'comment',
    commenter_name || ' commented on your post',
    '"' || truncated_comment || '" on "' || actual_post_title || '"'
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.apply_event_to_resource_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  metric_bucket text;
  bucket_start timestamptz;
  already_counted boolean;
BEGIN
  IF NEW.subject_type <> 'resource' OR NEW.subject_id IS NULL
     OR NEW.event_type NOT IN ('open', 'impression', 'click', 'dwell') THEN
    RETURN NEW;
  END IF;

  metric_bucket := CASE
    WHEN NEW.event_type IN ('open', 'impression') THEN 'view'
    ELSE NEW.event_type::text
  END;
  bucket_start := date_trunc('day', NEW.occurred_at);

  PERFORM pg_advisory_xact_lock(hashtextextended(
    NEW.user_id::text || ':' || NEW.subject_id::text || ':' || metric_bucket || ':' || bucket_start::date::text,
    0
  ));

  SELECT EXISTS (
    SELECT 1
    FROM public.interaction_events e
    WHERE e.user_id = NEW.user_id
      AND e.subject_type = 'resource'
      AND e.subject_id = NEW.subject_id
      AND e.occurred_at >= bucket_start
      AND e.occurred_at < bucket_start + interval '1 day'
      AND e.id <> NEW.id
      AND (
        (metric_bucket = 'view' AND e.event_type IN ('open', 'impression'))
        OR (metric_bucket <> 'view' AND e.event_type::text = metric_bucket)
      )
  ) INTO already_counted;

  IF already_counted THEN
    RETURN NEW;
  END IF;

  INSERT INTO public.resource_stats (resource_id, view_count, click_count, total_dwell_ms)
  VALUES (
    NEW.subject_id,
    CASE WHEN NEW.event_type IN ('open', 'impression') THEN 1 ELSE 0 END,
    CASE WHEN NEW.event_type = 'click' THEN 1 ELSE 0 END,
    CASE WHEN NEW.event_type = 'dwell' THEN coalesce(NEW.dwell_ms, 0) ELSE 0 END
  )
  ON CONFLICT (resource_id) DO UPDATE SET
    view_count = resource_stats.view_count + EXCLUDED.view_count,
    click_count = resource_stats.click_count + EXCLUDED.click_count,
    total_dwell_ms = resource_stats.total_dwell_ms + EXCLUDED.total_dwell_ms,
    updated_at = now();

  RETURN NEW;
EXCEPTION WHEN foreign_key_violation THEN
  RETURN NEW;
END;
$$;

REVOKE INSERT ON TABLE public.interaction_events FROM PUBLIC, anon, authenticated;
DROP POLICY IF EXISTS "Users insert their own events" ON public.interaction_events;
DO $$
DECLARE
  partition record;
BEGIN
  FOR partition IN
    SELECT ns.nspname AS schema_name, rel.relname AS table_name
    FROM pg_inherits i
    JOIN pg_class rel ON rel.oid = i.inhrelid
    JOIN pg_namespace ns ON ns.oid = rel.relnamespace
    WHERE i.inhparent = 'public.interaction_events'::regclass
  LOOP
    EXECUTE format('REVOKE INSERT ON TABLE %I.%I FROM PUBLIC, anon, authenticated', partition.schema_name, partition.table_name);
    EXECUTE format('DROP POLICY IF EXISTS part_insert_own ON %I.%I', partition.schema_name, partition.table_name);
  END LOOP;
END;
$$;

DROP POLICY IF EXISTS "Auth users can upload resource files" ON storage.objects;
CREATE POLICY "Users can upload own resource files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'user-resources'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
);