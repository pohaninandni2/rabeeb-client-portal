-- =============================================================================
-- Rabeeb Codes Technologies — Client Management Portal
-- Storage Bucket & Realtime Notifications Migration
-- =============================================================================

-- 1. Create Supabase Storage bucket for project attachments (5 MB limit)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'project-attachments',
  'project-attachments',
  true,
  5242880,
  ARRAY[
    'application/pdf',
    'image/png',
    'image/jpeg',
    'image/webp',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
ON CONFLICT (id) DO UPDATE
SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Storage RLS Policies for project-attachments
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'project_attachments_read_authenticated'
  ) THEN
    CREATE POLICY "project_attachments_read_authenticated"
      ON storage.objects FOR SELECT
      TO authenticated
      USING (bucket_id = 'project-attachments');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'project_attachments_insert_admin'
  ) THEN
    CREATE POLICY "project_attachments_insert_admin"
      ON storage.objects FOR INSERT
      TO authenticated
      WITH CHECK (bucket_id = 'project-attachments' AND public.is_admin());
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND policyname = 'project_attachments_delete_admin'
  ) THEN
    CREATE POLICY "project_attachments_delete_admin"
      ON storage.objects FOR DELETE
      TO authenticated
      USING (bucket_id = 'project-attachments' AND public.is_admin());
  END IF;
END $$;

-- 2. Enable Supabase Realtime for notifications table
DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
EXCEPTION
  WHEN duplicate_object THEN NULL;
END $$;

-- 3. Notify all admins automatically when a new client signs up
CREATE OR REPLACE FUNCTION public.notify_admins_on_client_signup()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role = 'client' THEN
    INSERT INTO public.notifications (user_id, title, message)
    SELECT
      p.id,
      'New Client Signed Up',
      COALESCE(NULLIF(NEW.full_name, ''), NEW.email) || ' has created a client account.'
    FROM public.profiles p
    WHERE p.role = 'admin';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_client_profile_created_notify ON public.profiles;
CREATE TRIGGER on_client_profile_created_notify
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_admins_on_client_signup();
