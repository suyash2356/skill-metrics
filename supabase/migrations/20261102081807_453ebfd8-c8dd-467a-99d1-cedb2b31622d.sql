DROP POLICY IF EXISTS posts_admin_moderation_update ON public.posts;
CREATE POLICY posts_admin_moderation_update ON public.posts FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS comments_admin_moderation_update ON public.comments;
CREATE POLICY comments_admin_moderation_update ON public.comments FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS post_reports_admin_select ON public.post_reports;
CREATE POLICY post_reports_admin_select ON public.post_reports FOR SELECT TO authenticated USING (public.is_admin());
DROP POLICY IF EXISTS post_reports_admin_update ON public.post_reports;
CREATE POLICY post_reports_admin_update ON public.post_reports FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
DROP POLICY IF EXISTS post_reports_admin_delete ON public.post_reports;
CREATE POLICY post_reports_admin_delete ON public.post_reports FOR DELETE TO authenticated USING (public.is_admin());

CREATE OR REPLACE FUNCTION public.enforce_user_moderation_record_defaults()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF TG_TABLE_NAME = 'content_reports' THEN
    IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN NEW.status := 'open'; END IF;
  ELSIF TG_TABLE_NAME = 'moderation_appeals' THEN
    IF auth.role() <> 'service_role' AND NOT public.is_admin() THEN NEW.status := 'open'; END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS content_reports_force_open ON public.content_reports;
CREATE TRIGGER content_reports_force_open BEFORE INSERT ON public.content_reports FOR EACH ROW EXECUTE FUNCTION public.enforce_user_moderation_record_defaults();
DROP TRIGGER IF EXISTS moderation_appeals_force_open ON public.moderation_appeals;
CREATE TRIGGER moderation_appeals_force_open BEFORE INSERT ON public.moderation_appeals FOR EACH ROW EXECUTE FUNCTION public.enforce_user_moderation_record_defaults();
REVOKE EXECUTE ON FUNCTION public.enforce_user_moderation_record_defaults() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.hide_reported_content_at_threshold()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  threshold_count integer;
  active_reports integer;
BEGIN
  IF NEW.status <> 'open' THEN RETURN NEW; END IF;
  SELECT report_hide_threshold INTO threshold_count FROM public.moderation_settings WHERE id = 'default';
  threshold_count := COALESCE(threshold_count, 3);
  SELECT count(*) INTO active_reports FROM public.content_reports
    WHERE content_type = NEW.content_type AND content_id = NEW.content_id AND status = 'open';
  IF active_reports >= threshold_count THEN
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
DROP TRIGGER IF EXISTS content_reports_hide_at_threshold ON public.content_reports;
CREATE TRIGGER content_reports_hide_at_threshold AFTER INSERT ON public.content_reports FOR EACH ROW EXECUTE FUNCTION public.hide_reported_content_at_threshold();
REVOKE EXECUTE ON FUNCTION public.hide_reported_content_at_threshold() FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS post_media_admin_promotion_upload ON storage.objects;
CREATE POLICY post_media_admin_promotion_upload ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'post-media' AND public.is_admin());
