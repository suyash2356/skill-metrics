DROP POLICY IF EXISTS "Anyone can view ratings" ON public.resource_ratings;
CREATE POLICY "Users can view their own ratings"
ON public.resource_ratings FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Anyone can view votes" ON public.resource_votes;
CREATE POLICY "Users can view their own votes"
ON public.resource_votes FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Anyone can view helpful votes" ON public.resource_review_helpful;
CREATE POLICY "Users can view their own helpful votes"
ON public.resource_review_helpful FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "Anyone can view reviews" ON public.resource_reviews;
CREATE POLICY "Users can view reviews with profile visibility"
ON public.resource_reviews FOR SELECT TO authenticated
USING (public.can_view_profile((SELECT auth.uid()), user_id));

DO $$
BEGIN
  IF public.contains_blocked_content('This is a class on statistics') THEN
    RAISE EXCEPTION 'Content filter false-positive check failed';
  END IF;
  IF NOT public.contains_blocked_content('sex video') THEN
    RAISE EXCEPTION 'Content filter blocked-phrase check failed';
  END IF;
END;
$$;