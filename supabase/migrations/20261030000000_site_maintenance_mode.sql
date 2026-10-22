-- Persistent site-wide maintenance control managed from the admin console.
BEGIN;

CREATE TABLE IF NOT EXISTS public.site_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  maintenance_enabled boolean NOT NULL DEFAULT false,
  maintenance_message text NOT NULL DEFAULT 'We are making a few improvements to CareerPath India. Please check back soon.',
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Keep this migration safe for a table created earlier with only some columns.
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS maintenance_enabled boolean NOT NULL DEFAULT false;
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS maintenance_message text NOT NULL DEFAULT 'We are making a few improvements to CareerPath India. Please check back soon.';
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_settings TO authenticated;
GRANT ALL ON public.site_settings TO service_role;

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read maintenance settings" ON public.site_settings;
CREATE POLICY "Public can read maintenance settings"
  ON public.site_settings FOR SELECT TO anon, authenticated
  USING (true);

-- Reuse the app's existing admin role helper, with an explicit enum cast.
DO $maintenance_policy$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'has_role'
      AND p.pronargs = 2
      AND p.proargtypes[0] = 'uuid'::regtype
      AND p.proargtypes[1] = to_regtype('public.app_role')
  ) THEN
    EXECUTE 'DROP POLICY IF EXISTS "Admins manage maintenance settings" ON public.site_settings';
    EXECUTE $policy$
      CREATE POLICY "Admins manage maintenance settings"
      ON public.site_settings FOR ALL TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role))
      WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
  ELSE
    RAISE EXCEPTION 'Admin role setup is missing. Apply the user_roles and has_role SQL before enabling maintenance mode.';
  END IF;
END
$maintenance_policy$;

CREATE OR REPLACE FUNCTION public.set_site_settings_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $maintenance_trigger$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$maintenance_trigger$;

DROP TRIGGER IF EXISTS trg_site_settings_updated_at ON public.site_settings;
CREATE TRIGGER trg_site_settings_updated_at
  BEFORE UPDATE ON public.site_settings
  FOR EACH ROW EXECUTE FUNCTION public.set_site_settings_updated_at();

INSERT INTO public.site_settings (id, maintenance_enabled, maintenance_message)
VALUES (
  true,
  false,
  'We are making a few improvements to CareerPath India. Please check back soon.'
)
ON CONFLICT (id) DO NOTHING;

NOTIFY pgrst, 'reload schema';
COMMIT;
