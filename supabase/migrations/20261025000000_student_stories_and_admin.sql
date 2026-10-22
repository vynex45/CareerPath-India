-- Student stories are submitted with consent, reviewed by administrators, and
-- only shown publicly after they have been approved.
CREATE TABLE IF NOT EXISTS public.student_stories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  student_name text NOT NULL CHECK (char_length(btrim(student_name)) BETWEEN 1 AND 80),
  city text CHECK (city IS NULL OR char_length(city) <= 80),
  journey text NOT NULL CHECK (char_length(btrim(journey)) BETWEEN 1 AND 120),
  story text NOT NULL CHECK (char_length(btrim(story)) BETWEEN 20 AND 1200),
  consent_to_publish boolean NOT NULL DEFAULT false,
  is_published boolean NOT NULL DEFAULT false,
  is_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS student_stories_public_created_idx
  ON public.student_stories (created_at DESC)
  WHERE is_published = true AND is_verified = true;
CREATE INDEX IF NOT EXISTS student_stories_owner_created_idx
  ON public.student_stories (user_id, created_at DESC);

GRANT SELECT ON public.student_stories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.student_stories TO authenticated;

ALTER TABLE public.student_stories ENABLE ROW LEVEL SECURITY;

-- Ensure the policy helper exists with the app_role enum signature.
CREATE OR REPLACE FUNCTION public.has_role(
  _user_id uuid,
  _role public.app_role
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

DROP POLICY IF EXISTS "Public can read approved student stories" ON public.student_stories;
CREATE POLICY "Public can read approved student stories"
  ON public.student_stories FOR SELECT TO anon, authenticated
  USING (is_published = true AND is_verified = true);

DROP POLICY IF EXISTS "Students can read their own stories" ON public.student_stories;
CREATE POLICY "Students can read their own stories"
  ON public.student_stories FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Students can submit stories with consent" ON public.student_stories;
CREATE POLICY "Students can submit stories with consent"
  ON public.student_stories FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND consent_to_publish = true
    AND is_published = false
    AND is_verified = false
  );

DROP POLICY IF EXISTS "Admins manage student stories" ON public.student_stories;
CREATE POLICY "Admins manage student stories"
  ON public.student_stories FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

-- Define the shared timestamp trigger helper if earlier migrations have not
-- been applied to this Supabase project yet.
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

ALTER FUNCTION public.tg_set_updated_at()
  SECURITY INVOKER SET search_path = public;
REVOKE EXECUTE ON FUNCTION public.tg_set_updated_at()
  FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS student_stories_touch ON public.student_stories;
CREATE TRIGGER student_stories_touch
  BEFORE UPDATE ON public.student_stories
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Grant the requested account admin access when it already exists in Supabase Auth.
-- This only changes the role table; no password or credential is stored here.
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE lower(email) = lower('ytshivam5818@gmail.com')
ON CONFLICT (user_id, role) DO NOTHING;
