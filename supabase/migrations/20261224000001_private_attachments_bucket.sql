-- =============================================================================
-- Rabeeb Codes Technologies — Client Management Portal
-- Make project-attachments bucket private so files require signed URLs
-- =============================================================================

UPDATE storage.buckets
SET public = false
WHERE id = 'project-attachments';

DROP POLICY IF EXISTS "project_attachments_read_authenticated" ON storage.objects;

CREATE POLICY "project_attachments_read_admin"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'project-attachments' AND public.is_admin());
