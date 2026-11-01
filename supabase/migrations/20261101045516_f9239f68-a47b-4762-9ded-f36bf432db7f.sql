-- Preserve all existing post and comment visibility while placing new/edit content into manual review.
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS moderation_status text;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS moderation_scores jsonb;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS moderation_reason text;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS moderated_at timestamptz;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS moderation_attempts integer;
UPDATE public.posts SET moderation_status = 'approved' WHERE moderation_status IS NULL;
UPDATE public.posts SET moderation_attempts = 0 WHERE moderation_attempts IS NULL;
ALTER TABLE public.posts ALTER COLUMN moderation_status SET DEFAULT 'pending';
ALTER TABLE public.posts ALTER COLUMN moderation_status SET NOT NULL;
ALTER TABLE public.posts ALTER COLUMN moderation_attempts SET DEFAULT 0;
ALTER TABLE public.posts ALTER COLUMN moderation_attempts SET NOT NULL;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.posts'::regclass AND conname = 'posts_moderation_status_valid') THEN
    ALTER TABLE public.posts ADD CONSTRAINT posts_moderation_status_valid CHECK (moderation_status IN ('pending','approved','rejected','needs_review','hidden'));
  END IF;
END $$;

ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS moderation_status text;
ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS moderation_scores jsonb;
ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS moderation_reason text;
ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS moderated_at timestamptz;
ALTER TABLE public.comments ADD COLUMN IF NOT EXISTS moderation_attempts integer;
UPDATE public.comments SET moderation_status = 'approved' WHERE moderation_status IS NULL;
UPDATE public.comments SET moderation_attempts = 0 WHERE moderation_attempts IS NULL;
ALTER TABLE public.comments ALTER COLUMN moderation_status SET DEFAULT 'pending';
ALTER TABLE public.comments ALTER COLUMN moderation_status SET NOT NULL;
ALTER TABLE public.comments ALTER COLUMN moderation_attempts SET DEFAULT 0;
ALTER TABLE public.comments ALTER COLUMN moderation_attempts SET NOT NULL;
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'public.comments'::regclass AND conname = 'comments_moderation_status_valid') THEN
    ALTER TABLE public.comments ADD CONSTRAINT comments_moderation_status_valid CHECK (moderation_status IN ('pending','approved','rejected','needs_review','hidden'));
  END IF;
END $$;

-- Moderation configuration, event audit, reports, appeals, and admin-managed block lists.
CREATE TABLE IF NOT EXISTS public.moderation_settings (
  id text PRIMARY KEY DEFAULT 'default',
  auto_approve_enabled boolean NOT NULL DEFAULT false,
  auto_reject_enabled boolean NOT NULL DEFAULT false,
  reject_threshold numeric NOT NULL DEFAULT 0.85,
  approve_threshold numeric NOT NULL DEFAULT 0.10,
  report_hide_threshold integer NOT NULL DEFAULT 3,
  max_submissions_per_hour integer NOT NULL DEFAULT 30,
  strike_limit integer NOT NULL DEFAULT 3,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT moderation_settings_singleton CHECK (id = 'default'),
  CONSTRAINT moderation_settings_reject_threshold_valid CHECK (reject_threshold >= 0 AND reject_threshold <= 1),
  CONSTRAINT moderation_settings_approve_threshold_valid CHECK (approve_threshold >= 0 AND approve_threshold <= 1),
  CONSTRAINT moderation_settings_report_threshold_valid CHECK (report_hide_threshold >= 1),
  CONSTRAINT moderation_settings_submission_limit_valid CHECK (max_submissions_per_hour >= 1),
  CONSTRAINT moderation_settings_strike_limit_valid CHECK (strike_limit >= 1)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.moderation_settings TO authenticated;
GRANT ALL ON public.moderation_settings TO service_role;
ALTER TABLE public.moderation_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS moderation_settings_admin_only ON public.moderation_settings;
CREATE POLICY moderation_settings_admin_only ON public.moderation_settings FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
INSERT INTO public.moderation_settings (id) VALUES ('default') ON CONFLICT (id) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.moderation_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL,
  content_id uuid NOT NULL,
  user_id uuid,
  text_scores jsonb,
  image_scores jsonb,
  rule_flags jsonb NOT NULL DEFAULT '{}'::jsonb,
  auto_decision text,
  final_decision text,
  reviewed_by uuid,
  model_version text,
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT moderation_events_content_type_valid CHECK (content_type IN ('post','comment','resource','user_resource','profile','community','message')),
  CONSTRAINT moderation_events_auto_decision_valid CHECK (auto_decision IS NULL OR auto_decision IN ('approve','reject','review','error')),
  CONSTRAINT moderation_events_final_decision_valid CHECK (final_decision IS NULL OR final_decision IN ('approve','reject','review','hidden','restore'))
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.moderation_events TO authenticated;
GRANT ALL ON public.moderation_events TO service_role;
ALTER TABLE public.moderation_events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS moderation_events_admin_only ON public.moderation_events;
CREATE POLICY moderation_events_admin_only ON public.moderation_events FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE IF NOT EXISTS public.blocked_domains (
  domain text PRIMARY KEY,
  reason text,
  added_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blocked_domains TO authenticated;
GRANT ALL ON public.blocked_domains TO service_role;
ALTER TABLE public.blocked_domains ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS blocked_domains_admin_only ON public.blocked_domains;
CREATE POLICY blocked_domains_admin_only ON public.blocked_domains FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE IF NOT EXISTS public.blocked_terms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  term text NOT NULL UNIQUE,
  severity text NOT NULL DEFAULT 'mild',
  language text NOT NULL DEFAULT 'en',
  added_by uuid,
  added_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT blocked_terms_severity_valid CHECK (severity IN ('mild','severe'))
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.blocked_terms TO authenticated;
GRANT ALL ON public.blocked_terms TO service_role;
ALTER TABLE public.blocked_terms ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS blocked_terms_admin_only ON public.blocked_terms;
CREATE POLICY blocked_terms_admin_only ON public.blocked_terms FOR ALL TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE IF NOT EXISTS public.content_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id uuid NOT NULL,
  content_type text NOT NULL,
  content_id uuid NOT NULL,
  reason text NOT NULL,
  details text,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT content_reports_type_valid CHECK (content_type IN ('post','comment','resource','profile','community','message')),
  CONSTRAINT content_reports_status_valid CHECK (status IN ('open','reviewed','resolved','dismissed')),
  CONSTRAINT content_reports_reporter_content_unique UNIQUE (reporter_id, content_type, content_id)
);
GRANT SELECT, INSERT, UPDATE ON public.content_reports TO authenticated;
GRANT ALL ON public.content_reports TO service_role;
ALTER TABLE public.content_reports ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS content_reports_owner_insert ON public.content_reports;
CREATE POLICY content_reports_owner_insert ON public.content_reports FOR INSERT TO authenticated WITH CHECK (reporter_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS content_reports_owner_or_admin_read ON public.content_reports;
CREATE POLICY content_reports_owner_or_admin_read ON public.content_reports FOR SELECT TO authenticated USING (reporter_id = (SELECT auth.uid()) OR public.is_admin());
DROP POLICY IF EXISTS content_reports_admin_update ON public.content_reports;
CREATE POLICY content_reports_admin_update ON public.content_reports FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE TABLE IF NOT EXISTS public.moderation_appeals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  content_type text NOT NULL,
  content_id uuid NOT NULL,
  message text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT moderation_appeals_type_valid CHECK (content_type IN ('post','comment','resource','user_resource')),
  CONSTRAINT moderation_appeals_status_valid CHECK (status IN ('open','reviewed','resolved','dismissed'))
);
GRANT SELECT, INSERT, UPDATE ON public.moderation_appeals TO authenticated;
GRANT ALL ON public.moderation_appeals TO service_role;
ALTER TABLE public.moderation_appeals ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS moderation_appeals_owner_insert ON public.moderation_appeals;
CREATE POLICY moderation_appeals_owner_insert ON public.moderation_appeals FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS moderation_appeals_owner_or_admin_read ON public.moderation_appeals;
CREATE POLICY moderation_appeals_owner_or_admin_read ON public.moderation_appeals FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()) OR public.is_admin());
DROP POLICY IF EXISTS moderation_appeals_admin_update ON public.moderation_appeals;
CREATE POLICY moderation_appeals_admin_update ON public.moderation_appeals FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Authenticated users cannot assign their own review state or write scores.
CREATE OR REPLACE FUNCTION public.enforce_content_moderation_state()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  IF NEW.moderation_status IS DISTINCT FROM OLD.moderation_status
     OR NEW.moderation_scores IS DISTINCT FROM OLD.moderation_scores
     OR NEW.moderation_reason IS DISTINCT FROM OLD.moderation_reason
     OR NEW.moderated_at IS DISTINCT FROM OLD.moderated_at
     OR NEW.moderation_attempts IS DISTINCT FROM OLD.moderation_attempts THEN
    RAISE EXCEPTION 'Only administrators can change moderation state';
  END IF;
  IF TG_TABLE_NAME = 'posts' AND (NEW.title IS DISTINCT FROM OLD.title OR NEW.content IS DISTINCT FROM OLD.content OR NEW.category IS DISTINCT FROM OLD.category OR NEW.tags IS DISTINCT FROM OLD.tags) THEN
    NEW.moderation_status := 'pending'; NEW.moderation_scores := NULL; NEW.moderation_reason := NULL; NEW.moderated_at := NULL;
  ELSIF TG_TABLE_NAME = 'comments' AND (NEW.content IS DISTINCT FROM OLD.content) THEN
    NEW.moderation_status := 'pending'; NEW.moderation_scores := NULL; NEW.moderation_reason := NULL; NEW.moderated_at := NULL;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS posts_enforce_moderation_state ON public.posts;
CREATE TRIGGER posts_enforce_moderation_state BEFORE INSERT OR UPDATE ON public.posts FOR EACH ROW EXECUTE FUNCTION public.enforce_content_moderation_state();
DROP TRIGGER IF EXISTS comments_enforce_moderation_state ON public.comments;
CREATE TRIGGER comments_enforce_moderation_state BEFORE INSERT OR UPDATE ON public.comments FOR EACH ROW EXECUTE FUNCTION public.enforce_content_moderation_state();

-- RLS preserves existing profile visibility and owner access, and adds approval gating.
DROP POLICY IF EXISTS posts_select_visibility ON public.posts;
CREATE POLICY posts_select_visibility ON public.posts FOR SELECT TO public
USING (
  (user_id = (SELECT auth.uid()))
  OR public.is_admin()
  OR (
    moderation_status = 'approved'
    AND (
      NOT EXISTS (SELECT 1 FROM public.user_preferences up WHERE up.user_id = posts.user_id AND up.profile_visibility = 'private')
      OR EXISTS (SELECT 1 FROM public.followers f WHERE f.following_id = posts.user_id AND f.follower_id = (SELECT auth.uid()) AND f.status = 'accepted')
    )
  )
);
DROP POLICY IF EXISTS comments_select_with_privacy ON public.comments;
CREATE POLICY comments_select_with_privacy ON public.comments FOR SELECT TO public
USING (
  user_id = (SELECT auth.uid())
  OR public.is_admin()
  OR (
    moderation_status = 'approved'
    AND post_id IS NOT NULL
    AND EXISTS (
      SELECT 1 FROM public.posts p
      WHERE p.id = comments.post_id
        AND p.moderation_status = 'approved'
        AND public.can_view_profile((SELECT auth.uid()), p.user_id)
    )
  )
);

CREATE INDEX IF NOT EXISTS idx_posts_moderation_status_created ON public.posts (moderation_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_comments_moderation_status_created ON public.comments (moderation_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_events_content ON public.moderation_events (content_type, content_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_moderation_events_user_created ON public.moderation_events (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_reports_status_created ON public.content_reports (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_content_reports_content ON public.content_reports (content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_moderation_appeals_status_created ON public.moderation_appeals (status, created_at DESC);
