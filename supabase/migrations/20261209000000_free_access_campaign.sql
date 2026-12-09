-- 3-Month Free Access Campaign configuration and participant tracking
BEGIN;

CREATE TABLE IF NOT EXISTS public.site_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id = true),
  maintenance_enabled boolean NOT NULL DEFAULT false,
  maintenance_message text NOT NULL DEFAULT 'We are making a few improvements to CareerPath India. Please check back soon.',
  coming_soon_enabled boolean NOT NULL DEFAULT false,
  coming_soon_title text NOT NULL DEFAULT 'Something Exciting Is Coming Soon',
  coming_soon_message text NOT NULL DEFAULT 'CareerPath India is preparing to launch a comprehensive career guidance, entrance exam tracker, and college discovery platform for students across India.',
  coming_soon_launch_date text DEFAULT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Campaign columns on site_settings (defaulting to deployment time -> +3 calendar months)
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS free_campaign_enabled boolean NOT NULL DEFAULT true;

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS free_campaign_start_date timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS free_campaign_end_date timestamptz NOT NULL DEFAULT (now() + interval '3 months');

ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS free_campaign_expired_message text NOT NULL DEFAULT 'Our 3-Month Free Access Campaign has ended. Choose a plan below to continue accessing CareerPath India premium features — you have not been charged automatically.';

INSERT INTO public.site_settings (
  id,
  free_campaign_enabled,
  free_campaign_start_date,
  free_campaign_end_date
)
VALUES (
  true,
  true,
  now(),
  now() + interval '3 months'
)
ON CONFLICT (id) DO NOTHING;

-- Track registered users who access platform features during the free campaign
CREATE TABLE IF NOT EXISTS public.free_campaign_access_logs (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  first_accessed_at timestamptz NOT NULL DEFAULT now(),
  last_accessed_at timestamptz NOT NULL DEFAULT now(),
  access_count integer NOT NULL DEFAULT 1
);

ALTER TABLE public.free_campaign_access_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can read own campaign access" ON public.free_campaign_access_logs;
CREATE POLICY "Users can read own campaign access"
  ON public.free_campaign_access_logs FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can insert own campaign access" ON public.free_campaign_access_logs;
CREATE POLICY "Users can insert own campaign access"
  ON public.free_campaign_access_logs FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own campaign access" ON public.free_campaign_access_logs;
CREATE POLICY "Users can update own campaign access"
  ON public.free_campaign_access_logs FOR UPDATE TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DO $campaign_admin_policy$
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
    EXECUTE 'DROP POLICY IF EXISTS "Admins can view all campaign access" ON public.free_campaign_access_logs';
    EXECUTE $policy$
      CREATE POLICY "Admins can view all campaign access"
      ON public.free_campaign_access_logs FOR SELECT TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
  END IF;
END
$campaign_admin_policy$;

GRANT SELECT, INSERT, UPDATE ON public.free_campaign_access_logs TO authenticated;
GRANT ALL ON public.free_campaign_access_logs TO service_role;

-- Admin-only RPC to monitor users utilizing free access during the campaign
CREATE OR REPLACE FUNCTION public.admin_get_campaign_stats()
RETURNS TABLE (
  total_registered_users bigint,
  new_users_during_campaign bigint,
  active_users_during_campaign bigint,
  tracked_campaign_users bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requesting_user uuid := auth.uid();
  c_start timestamptz;
  c_end timestamptz;
BEGIN
  IF requesting_user IS NULL
    OR NOT public.has_role(requesting_user, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  SELECT free_campaign_start_date, free_campaign_end_date
  INTO c_start, c_end
  FROM public.site_settings
  WHERE id = true;

  IF c_start IS NULL THEN
    c_start := now();
  END IF;
  IF c_end IS NULL THEN
    c_end := c_start + interval '3 months';
  END IF;

  RETURN QUERY
  SELECT
    (SELECT count(*) FROM auth.users)::bigint AS total_registered_users,
    (
      SELECT count(*) FROM auth.users
      WHERE created_at >= c_start AND created_at <= c_end
    )::bigint AS new_users_during_campaign,
    (
      SELECT count(*) FROM auth.users
      WHERE (last_sign_in_at >= c_start AND last_sign_in_at <= c_end)
         OR (created_at >= c_start AND created_at <= c_end)
    )::bigint AS active_users_during_campaign,
    (
      SELECT count(*) FROM public.free_campaign_access_logs
      WHERE last_accessed_at >= c_start AND last_accessed_at <= c_end
    )::bigint AS tracked_campaign_users;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_get_campaign_stats()
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_get_campaign_stats()
  TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
