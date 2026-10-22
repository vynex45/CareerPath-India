-- Admin-only user directory and guarded admin-role management.
-- Auth identities remain in auth.users; this migration exposes only the
-- minimum fields needed by the admin console through protected RPCs.

CREATE OR REPLACE FUNCTION public.admin_list_users(
  _query text DEFAULT '',
  _limit integer DEFAULT 50,
  _offset integer DEFAULT 0
)
RETURNS TABLE (
  user_id uuid,
  email text,
  is_verified boolean,
  created_at timestamptz,
  last_sign_in_at timestamptz,
  is_admin boolean,
  total_count bigint,
  admin_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requesting_user uuid := auth.uid();
BEGIN
  IF requesting_user IS NULL
    OR NOT public.has_role(requesting_user, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  IF _limit IS NULL OR _limit < 1 OR _limit > 100
    OR _offset IS NULL OR _offset < 0 THEN
    RAISE EXCEPTION 'Invalid user directory page' USING ERRCODE = '22023';
  END IF;

  RETURN QUERY
  WITH directory AS (
    SELECT
      users.id AS user_id,
      users.email::text AS email,
      (users.email_confirmed_at IS NOT NULL OR users.phone_confirmed_at IS NOT NULL) AS is_verified,
      users.created_at,
      users.last_sign_in_at,
      EXISTS (
        SELECT 1
        FROM public.user_roles AS roles
        WHERE roles.user_id = users.id
          AND roles.role = 'admin'::public.app_role
      ) AS is_admin
    FROM auth.users AS users
    WHERE coalesce(trim(_query), '') = ''
      OR position(lower(trim(_query)) IN lower(coalesce(users.email, ''))) > 0
      OR position(lower(trim(_query)) IN users.id::text) > 0
  )
  SELECT
    directory.user_id,
    directory.email,
    directory.is_verified,
    directory.created_at,
    directory.last_sign_in_at,
    directory.is_admin,
    count(*) OVER () AS total_count,
    count(*) FILTER (WHERE directory.is_admin) OVER () AS admin_count
  FROM directory
  ORDER BY directory.created_at DESC, directory.user_id DESC
  LIMIT _limit
  OFFSET _offset;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_list_users(text, integer, integer)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_users(text, integer, integer)
  TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_user_admin(
  _target_user_id uuid,
  _make_admin boolean
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  requesting_user uuid := auth.uid();
  admin_total bigint;
BEGIN
  IF requesting_user IS NULL
    OR NOT public.has_role(requesting_user, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  IF _target_user_id IS NULL OR _make_admin IS NULL THEN
    RAISE EXCEPTION 'A user and access change are required' USING ERRCODE = '22023';
  END IF;

  -- Serialize role changes so two simultaneous removals cannot remove every admin.
  PERFORM pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtext('careerpath_admin_role_changes')::bigint
  );

  IF NOT public.has_role(requesting_user, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Admin access required' USING ERRCODE = '42501';
  END IF;

  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = _target_user_id) THEN
    RAISE EXCEPTION 'User account not found' USING ERRCODE = 'P0002';
  END IF;

  IF _make_admin THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_target_user_id, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;
  ELSE
    IF requesting_user = _target_user_id THEN
      RAISE EXCEPTION 'You cannot remove your own administrator access' USING ERRCODE = '42501';
    END IF;

    IF EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = _target_user_id AND role = 'admin'::public.app_role
    ) THEN
      SELECT count(*) INTO admin_total
      FROM public.user_roles
      WHERE role = 'admin'::public.app_role;

      IF admin_total <= 1 THEN
        RAISE EXCEPTION 'At least one administrator must remain' USING ERRCODE = '23514';
      END IF;

      DELETE FROM public.user_roles
      WHERE user_id = _target_user_id
        AND role = 'admin'::public.app_role;
    END IF;
  END IF;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_user_admin(uuid, boolean)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_user_admin(uuid, boolean)
  TO authenticated;
