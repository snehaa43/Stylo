-- ============================================================================
-- Stylo Stage B Migration: Private Supabase Storage Bucket & Policies
-- Source of truth: Stylo PRD v1.0 (§9.2, §12.1)
-- Path convention: {user_id}/{folder}/{uuid}.{ext}
--   folders: wardrobe | outfit-check | smart-buy
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'stylo-media',
  'stylo-media',
  FALSE,
  5242880, -- 5 MB
  ARRAY['image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = FALSE,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

-- Users may read, upload, update, and delete ONLY inside their own {auth.uid()}/ prefix
DROP POLICY IF EXISTS "Users read own stylo-media objects" ON storage.objects;
CREATE POLICY "Users read own stylo-media objects"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'stylo-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "Users upload own stylo-media objects" ON storage.objects;
CREATE POLICY "Users upload own stylo-media objects"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'stylo-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "Users update own stylo-media objects" ON storage.objects;
CREATE POLICY "Users update own stylo-media objects"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'stylo-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  )
  WITH CHECK (
    bucket_id = 'stylo-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );

DROP POLICY IF EXISTS "Users delete own stylo-media objects" ON storage.objects;
CREATE POLICY "Users delete own stylo-media objects"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'stylo-media'
    AND (storage.foldername(name))[1] = (SELECT auth.uid())::text
  );
