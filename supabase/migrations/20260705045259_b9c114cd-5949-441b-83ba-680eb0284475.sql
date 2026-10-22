
CREATE TABLE public.careers_live (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_name text,
  category text NOT NULL,
  sub_category text,
  sector text NOT NULL DEFAULT 'both',
  emoji text,
  hero_image_url text,
  tagline text,
  description text,
  daily_responsibilities text[] NOT NULL DEFAULT '{}',
  work_environment text,
  physical_requirement text,
  work_life_balance smallint,
  remote_friendly boolean NOT NULL DEFAULT false,
  women_friendly boolean NOT NULL DEFAULT true,
  future_proof boolean NOT NULL DEFAULT false,
  ai_automation_risk text NOT NULL DEFAULT 'medium',
  demand_score smallint NOT NULL DEFAULT 50,
  min_education text NOT NULL DEFAULT 'Graduate',
  required_subjects text[] NOT NULL DEFAULT '{}',
  required_skills text[] NOT NULL DEFAULT '{}',
  tags text[] NOT NULL DEFAULT '{}',
  qualifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  courses jsonb NOT NULL DEFAULT '[]'::jsonb,
  certifications jsonb NOT NULL DEFAULT '[]'::jsonb,
  entrance_exams jsonb NOT NULL DEFAULT '[]'::jsonb,
  eligibility text,
  top_colleges jsonb NOT NULL DEFAULT '{"government":[],"private":[]}'::jsonb,
  scholarships jsonb NOT NULL DEFAULT '[]'::jsonb,
  fees_inr text,
  duration text,
  roadmap jsonb NOT NULL DEFAULT '[]'::jsonb,
  salary jsonb NOT NULL DEFAULT '{}'::jsonb,
  promotion_path text[] NOT NULL DEFAULT '{}',
  recruiters jsonb NOT NULL DEFAULT '{"government":[],"private":[]}'::jsonb,
  faqs jsonb NOT NULL DEFAULT '[]'::jsonb,
  related_slugs text[] NOT NULL DEFAULT '{}',
  videos jsonb NOT NULL DEFAULT '[]'::jsonb,
  books jsonb NOT NULL DEFAULT '[]'::jsonb,
  news_url text,
  seo_title text,
  seo_description text,
  is_active boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.careers_live TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.careers_live TO authenticated;
GRANT ALL ON public.careers_live TO service_role;

ALTER TABLE public.careers_live ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read active careers" ON public.careers_live
  FOR SELECT TO anon, authenticated
  USING (is_active = true OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admin insert careers" ON public.careers_live
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admin update careers" ON public.careers_live
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admin delete careers" ON public.careers_live
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_careers_live_updated_at
  BEFORE UPDATE ON public.careers_live
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE INDEX careers_live_category_idx ON public.careers_live (category);
CREATE INDEX careers_live_sector_idx ON public.careers_live (sector);
CREATE INDEX careers_live_min_education_idx ON public.careers_live (min_education);
CREATE INDEX careers_live_demand_idx ON public.careers_live (demand_score DESC);
CREATE INDEX careers_live_tags_gin ON public.careers_live USING gin (tags);
CREATE INDEX careers_live_skills_gin ON public.careers_live USING gin (required_skills);
CREATE INDEX careers_live_fts_idx ON public.careers_live
  USING gin (to_tsvector('simple', coalesce(name,'') || ' ' || coalesce(short_name,'') || ' ' || coalesce(tagline,'') || ' ' || coalesce(description,'')));
