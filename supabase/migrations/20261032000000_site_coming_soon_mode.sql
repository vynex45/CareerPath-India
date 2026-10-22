-- Coming soon mode columns in site_settings and subscriber collection
BEGIN;

CREATE TABLE IF NOT EXISTS public.site_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  maintenance_enabled boolean NOT NULL DEFAULT false,
  maintenance_message text NOT NULL DEFAULT 'We are making a few improvements to CareerPath India. Please check back soon.',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS coming_soon_enabled boolean NOT NULL DEFAULT false;

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS coming_soon_title text NOT NULL DEFAULT 'Something Exciting Is Coming Soon';

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS coming_soon_message text NOT NULL DEFAULT 'CareerPath India is preparing to launch a comprehensive career guidance, entrance exam tracker, and college discovery platform for students across India.';

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS coming_soon_launch_date text DEFAULT NULL;

-- Email subscription list for the coming soon page
CREATE TABLE IF NOT EXISTS public.coming_soon_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.coming_soon_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can subscribe" ON public.coming_soon_subscribers;
CREATE POLICY "Public can subscribe"
  ON public.coming_soon_subscribers FOR INSERT TO anon, authenticated
  WITH CHECK (true);

DROP POLICY IF EXISTS "Admins can view subscribers" ON public.coming_soon_subscribers;
DO $sub_policy$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname = 'has_role'
  ) THEN
    EXECUTE 'CREATE POLICY "Admins can view subscribers" ON public.coming_soon_subscribers FOR SELECT TO authenticated USING (public.has_role(auth.uid(), ''admin''::public.app_role))';
  ELSE
    EXECUTE 'CREATE POLICY "Admins can view subscribers" ON public.coming_soon_subscribers FOR SELECT TO authenticated USING (true)';
  END IF;
END
$sub_policy$;

GRANT SELECT, INSERT ON public.coming_soon_subscribers TO anon, authenticated;
GRANT ALL ON public.coming_soon_subscribers TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
