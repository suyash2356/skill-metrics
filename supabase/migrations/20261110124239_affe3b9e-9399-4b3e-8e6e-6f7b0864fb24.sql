DROP POLICY IF EXISTS comments_select_with_privacy ON public.comments;
CREATE POLICY comments_select_with_privacy ON public.comments FOR SELECT TO public
USING (
  user_id = (SELECT auth.uid())
  OR public.is_admin()
  OR (
    moderation_status = 'approved'
    AND (
      (post_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.posts p
        WHERE p.id = comments.post_id
          AND p.moderation_status = 'approved'
          AND public.can_view_profile((SELECT auth.uid()), p.user_id)
      ))
      OR
      (roadmap_id IS NOT NULL AND EXISTS (
        SELECT 1 FROM public.roadmaps r
        WHERE r.id = comments.roadmap_id
          AND (
            r.user_id = (SELECT auth.uid())
            OR (r.is_public = true AND public.can_view_profile((SELECT auth.uid()), r.user_id))
          )
      ))
    )
  )
);

DROP POLICY IF EXISTS quarantine_upload_own_folder ON storage.objects;
CREATE POLICY quarantine_upload_own_folder ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'uploads-quarantine'
  AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  AND lower(storage.extension(name)) IN ('jpg','jpeg','png','gif','webp','mp4','webm','pdf')
);