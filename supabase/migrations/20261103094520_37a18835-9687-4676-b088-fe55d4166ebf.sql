CREATE OR REPLACE FUNCTION public.enforce_content_moderation_state()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF current_setting('app.moderation_system_update', true) = 'on' OR auth.role() = 'service_role' OR public.is_admin() THEN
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
  IF NEW.moderation_status IS DISTINCT FROM OLD.moderation_status
     OR NEW.moderation_scores IS DISTINCT FROM OLD.moderation_scores
     OR NEW.moderation_reason IS DISTINCT FROM OLD.moderation_reason
     OR NEW.moderated_at IS DISTINCT FROM OLD.moderated_at
     OR NEW.moderation_attempts IS DISTINCT FROM OLD.moderation_attempts THEN
    RAISE EXCEPTION 'Only administrators can change moderation state';
  END IF;
  IF TG_TABLE_NAME = 'posts' AND (NEW.title IS DISTINCT FROM OLD.title OR NEW.content IS DISTINCT FROM OLD.content OR NEW.category IS DISTINCT FROM OLD.category OR NEW.tags IS DISTINCT FROM OLD.tags) THEN
    NEW.moderation_status := 'pending'; NEW.moderation_scores := NULL; NEW.moderation_reason := NULL; NEW.moderated_at := NULL;
  ELSIF TG_TABLE_NAME = 'comments' AND NEW.content IS DISTINCT FROM OLD.content THEN
    NEW.moderation_status := 'pending'; NEW.moderation_scores := NULL; NEW.moderation_reason := NULL; NEW.moderated_at := NULL;
  END IF;
  RETURN NEW;
END $$;
CREATE OR REPLACE FUNCTION public.hide_reported_content_at_threshold()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE threshold_count integer; active_reports integer;
BEGIN
  IF NEW.status <> 'open' THEN RETURN NEW; END IF;
  SELECT report_hide_threshold INTO threshold_count FROM public.moderation_settings WHERE id = 'default';
  threshold_count := COALESCE(threshold_count, 3);
  SELECT count(*) INTO active_reports FROM public.content_reports WHERE content_type = NEW.content_type AND content_id = NEW.content_id AND status = 'open';
  IF active_reports >= threshold_count THEN
    PERFORM set_config('app.moderation_system_update', 'on', true);
    IF NEW.content_type = 'post' THEN
      UPDATE public.posts SET moderation_status = 'hidden', moderation_reason = 'report_threshold', moderated_at = now() WHERE id = NEW.content_id;
    ELSIF NEW.content_type = 'comment' THEN
      UPDATE public.comments SET moderation_status = 'hidden', moderation_reason = 'report_threshold', moderated_at = now() WHERE id = NEW.content_id;
    END IF;
    INSERT INTO public.moderation_events (content_type, content_id, user_id, rule_flags, auto_decision, final_decision, model_version)
      SELECT NEW.content_type, NEW.content_id, CASE WHEN NEW.content_type = 'post' THEN p.user_id ELSE c.user_id END,
        jsonb_build_object('report_threshold_reached', active_reports), 'review', 'hidden', 'reports-v1'
      FROM (SELECT 1) seed
      LEFT JOIN public.posts p ON NEW.content_type = 'post' AND p.id = NEW.content_id
      LEFT JOIN public.comments c ON NEW.content_type = 'comment' AND c.id = NEW.content_id;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.enforce_content_moderation_state() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.hide_reported_content_at_threshold() FROM PUBLIC, anon, authenticated;