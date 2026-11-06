CREATE OR REPLACE FUNCTION public.enforce_content_moderation_state()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  threshold_count integer;
  active_reports integer;
  content_changed boolean;
  moderation_changed boolean;
BEGIN
  IF auth.role() = 'service_role' OR public.is_admin() THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.moderation_status := 'pending';
    NEW.moderation_scores := NULL;
    NEW.moderation_reason := NULL;
    NEW.moderated_at := NULL;
    NEW.moderation_attempts := 0;
    RETURN NEW;
  END IF;

  IF TG_TABLE_NAME = 'posts' THEN
    content_changed := NEW.title IS DISTINCT FROM OLD.title
      OR NEW.content IS DISTINCT FROM OLD.content
      OR NEW.category IS DISTINCT FROM OLD.category
      OR NEW.tags IS DISTINCT FROM OLD.tags;
  ELSE
    content_changed := NEW.content IS DISTINCT FROM OLD.content;
  END IF;

  moderation_changed := NEW.moderation_status IS DISTINCT FROM OLD.moderation_status
    OR NEW.moderation_scores IS DISTINCT FROM OLD.moderation_scores
    OR NEW.moderation_reason IS DISTINCT FROM OLD.moderation_reason
    OR NEW.moderated_at IS DISTINCT FROM OLD.moderated_at
    OR NEW.moderation_attempts IS DISTINCT FROM OLD.moderation_attempts;

  IF moderation_changed THEN
    IF NOT content_changed
       AND OLD.moderation_status IS DISTINCT FROM 'hidden'
       AND NEW.moderation_status = 'hidden'
       AND NEW.moderation_reason = 'report_threshold' THEN
      SELECT report_hide_threshold INTO threshold_count
      FROM public.moderation_settings WHERE id = 'default';
      threshold_count := COALESCE(threshold_count, 3);
      SELECT count(*) INTO active_reports
      FROM public.content_reports
      WHERE content_type = CASE WHEN TG_TABLE_NAME = 'posts' THEN 'post' ELSE 'comment' END
        AND content_id = NEW.id AND status = 'open';
      IF active_reports >= threshold_count
         AND NEW.moderation_scores IS NOT DISTINCT FROM OLD.moderation_scores
         AND NEW.moderation_attempts IS NOT DISTINCT FROM OLD.moderation_attempts THEN
        RETURN NEW;
      END IF;
    END IF;
    RAISE EXCEPTION 'Only administrators can change moderation state';
  END IF;

  IF content_changed THEN
    NEW.moderation_status := 'pending';
    NEW.moderation_scores := NULL;
    NEW.moderation_reason := NULL;
    NEW.moderated_at := NULL;
    NEW.moderation_attempts := 0;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.enforce_content_moderation_state() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.hide_reported_content_at_threshold()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  threshold_count integer;
  active_reports integer;
  author_id uuid;
BEGIN
  IF NEW.status <> 'open' THEN RETURN NEW; END IF;
  SELECT report_hide_threshold INTO threshold_count FROM public.moderation_settings WHERE id = 'default';
  threshold_count := COALESCE(threshold_count, 3);
  SELECT count(*) INTO active_reports FROM public.content_reports
    WHERE content_type = NEW.content_type AND content_id = NEW.content_id AND status = 'open';
  IF active_reports >= threshold_count AND NEW.content_type IN ('post', 'comment') THEN
    IF NEW.content_type = 'post' THEN
      SELECT user_id INTO author_id FROM public.posts WHERE id = NEW.content_id;
      UPDATE public.posts SET moderation_status = 'hidden', moderation_reason = 'report_threshold', moderated_at = now()
      WHERE id = NEW.content_id AND moderation_status <> 'hidden';
    ELSE
      SELECT user_id INTO author_id FROM public.comments WHERE id = NEW.content_id;
      UPDATE public.comments SET moderation_status = 'hidden', moderation_reason = 'report_threshold', moderated_at = now()
      WHERE id = NEW.content_id AND moderation_status <> 'hidden';
    END IF;
    INSERT INTO public.moderation_events
      (content_type, content_id, user_id, rule_flags, auto_decision, final_decision, model_version)
    VALUES
      (NEW.content_type, NEW.content_id, author_id,
       jsonb_build_object('report_threshold_reached', active_reports), 'review', 'hidden', 'reports-v1');
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.hide_reported_content_at_threshold() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.record_content_for_moderation()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.moderation_events
    (content_type, content_id, user_id, rule_flags, auto_decision, model_version)
  VALUES
    (TG_ARGV[0], NEW.id, NEW.user_id, jsonb_build_object('manual_review_required', true), 'review', 'manual-review-v1');
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.record_content_for_moderation() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS posts_record_moderation_event ON public.posts;
CREATE TRIGGER posts_record_moderation_event AFTER INSERT ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.record_content_for_moderation('post');
DROP TRIGGER IF EXISTS comments_record_moderation_event ON public.comments;
CREATE TRIGGER comments_record_moderation_event AFTER INSERT ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.record_content_for_moderation('comment');

CREATE OR REPLACE FUNCTION public.notify_approved_post_comment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  post_owner uuid;
  post_title text;
BEGIN
  IF NEW.post_id IS NULL OR NEW.moderation_status <> 'approved'
     OR OLD.moderation_status = 'approved' THEN
    RETURN NEW;
  END IF;
  SELECT user_id, title INTO post_owner, post_title FROM public.posts WHERE id = NEW.post_id;
  IF post_owner IS NOT NULL AND post_owner <> NEW.user_id THEN
    PERFORM public.send_comment_notification(NEW.post_id, post_owner, COALESCE(post_title, ''), NEW.content);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.notify_approved_post_comment() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS comments_notify_only_after_approval ON public.comments;
CREATE TRIGGER comments_notify_only_after_approval AFTER UPDATE OF moderation_status ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.notify_approved_post_comment();