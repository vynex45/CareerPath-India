
-- Roles
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM ('admin','student');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own roles read" ON public.user_roles;
CREATE POLICY "own roles read" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

-- Exams
CREATE TABLE IF NOT EXISTS public.exams_live (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_name text,
  board text NOT NULL,             -- NTA, UPSC, SSC, IBPS, RRB, State PSC, Other
  category text NOT NULL,          -- Engineering, Medical, Defence, Government, Banking, Railway, Law, Design, Commerce, Scholarship, Other
  description text,
  eligibility text,
  official_url text,
  apply_url text,
  notification_date date,
  registration_start date,
  registration_end date,
  exam_date date,
  result_date date,
  status text NOT NULL DEFAULT 'upcoming', -- upcoming | registration_open | registration_closed | ongoing | result_declared
  priority text NOT NULL DEFAULT 'Medium', -- High | Medium | Low
  tags text[] NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.exams_live TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.exams_live TO authenticated;
GRANT ALL ON public.exams_live TO service_role;

ALTER TABLE public.exams_live ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public read active exams" ON public.exams_live;
CREATE POLICY "public read active exams" ON public.exams_live
  FOR SELECT USING (is_active = true OR public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "admin insert exams" ON public.exams_live;
CREATE POLICY "admin insert exams" ON public.exams_live
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "admin update exams" ON public.exams_live;
CREATE POLICY "admin update exams" ON public.exams_live
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

DROP POLICY IF EXISTS "admin delete exams" ON public.exams_live;
CREATE POLICY "admin delete exams" ON public.exams_live
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE INDEX IF NOT EXISTS exams_live_exam_date_idx ON public.exams_live (exam_date);
CREATE INDEX IF NOT EXISTS exams_live_category_idx ON public.exams_live (category);
CREATE INDEX IF NOT EXISTS exams_live_board_idx ON public.exams_live (board);

DROP TRIGGER IF EXISTS trg_exams_live_updated ON public.exams_live;
CREATE TRIGGER trg_exams_live_updated BEFORE UPDATE ON public.exams_live
FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
