ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS media_paths text[] NOT NULL DEFAULT '{}'::text[];

DROP POLICY IF EXISTS "Authenticated users can upload post media" ON storage.objects;
DROP POLICY IF EXISTS post_media_authenticated_upload ON storage.objects;

DROP POLICY IF EXISTS quarantine_upload_own_folder ON storage.objects;
CREATE POLICY quarantine_upload_own_folder ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'uploads-quarantine' AND (storage.foldername(name))[1] = (SELECT auth.uid())::text);
DROP POLICY IF EXISTS quarantine_read_own_or_admin ON storage.objects;
CREATE POLICY quarantine_read_own_or_admin ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'uploads-quarantine' AND ((storage.foldername(name))[1] = (SELECT auth.uid())::text OR public.is_admin()));
DROP POLICY IF EXISTS quarantine_update_own_or_admin ON storage.objects;
CREATE POLICY quarantine_update_own_or_admin ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'uploads-quarantine' AND ((storage.foldername(name))[1] = (SELECT auth.uid())::text OR public.is_admin()))
WITH CHECK (bucket_id = 'uploads-quarantine' AND ((storage.foldername(name))[1] = (SELECT auth.uid())::text OR public.is_admin()));
DROP POLICY IF EXISTS quarantine_delete_own_or_admin ON storage.objects;
CREATE POLICY quarantine_delete_own_or_admin ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'uploads-quarantine' AND ((storage.foldername(name))[1] = (SELECT auth.uid())::text OR public.is_admin()));
