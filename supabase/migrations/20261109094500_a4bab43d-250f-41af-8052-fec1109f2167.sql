CREATE OR REPLACE FUNCTION public.record_admin_moderation_decision()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.is_admin()
     OR NEW.moderation_status IS NOT DISTINCT FROM OLD.moderation_status
     OR NEW.moderation_status NOT IN ('approved', 'rejected', 'hidden') THEN
    RETURN NEW;
  END IF;
  INSERT INTO public.moderation_events
    (content_type, content_id, user_id, rule_flags, auto_decision, final_decision, reviewed_by, model_version)
  VALUES
    (CASE WHEN TG_TABLE_NAME = 'posts' THEN 'post' ELSE 'comment' END,
     NEW.id, NEW.user_id, jsonb_build_object('source', 'administrator_review'), 'review',
     CASE NEW.moderation_status WHEN 'approved' THEN 'approve' WHEN 'rejected' THEN 'reject' ELSE 'hidden' END,
     auth.uid(), 'manual-review-v1');
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.record_admin_moderation_decision() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS posts_record_admin_decision ON public.posts;
CREATE TRIGGER posts_record_admin_decision AFTER UPDATE OF moderation_status ON public.posts
FOR EACH ROW EXECUTE FUNCTION public.record_admin_moderation_decision();
DROP TRIGGER IF EXISTS comments_record_admin_decision ON public.comments;
CREATE TRIGGER comments_record_admin_decision AFTER UPDATE OF moderation_status ON public.comments
FOR EACH ROW EXECUTE FUNCTION public.record_admin_moderation_decision();