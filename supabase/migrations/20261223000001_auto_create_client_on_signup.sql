-- =============================================================================
-- Rabeeb Codes Technologies — Client Management Portal
-- Auto-create & link public.clients row when a new client signs up
-- =============================================================================

CREATE OR REPLACE FUNCTION public.auto_create_client_from_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.role = 'client' THEN
    INSERT INTO public.clients (user_id, name, email, status)
    VALUES (
      NEW.id,
      COALESCE(NULLIF(trim(NEW.full_name), ''), split_part(NEW.email, '@', 1)),
      NEW.email,
      'active'
    )
    ON CONFLICT (email) DO UPDATE
      SET user_id = COALESCE(public.clients.user_id, EXCLUDED.user_id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_client_profile_auto_create_client ON public.profiles;
CREATE TRIGGER on_client_profile_auto_create_client
  AFTER INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_create_client_from_profile();

-- Backfill existing client profiles so they appear in Clients list immediately
INSERT INTO public.clients (user_id, name, email, status)
SELECT
  p.id,
  COALESCE(NULLIF(trim(p.full_name), ''), split_part(p.email, '@', 1)),
  p.email,
  'active'
FROM public.profiles p
WHERE p.role = 'client'
ON CONFLICT (email) DO UPDATE
  SET user_id = COALESCE(public.clients.user_id, EXCLUDED.user_id);
