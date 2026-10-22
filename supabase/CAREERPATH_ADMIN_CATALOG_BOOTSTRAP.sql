-- CareerPath India admin catalog bootstrap for Supabase SQL Editor

-- Safe to rerun: career/exam slugs already present are preserved; scholarship seed slugs are refreshed from the project catalog.

-- Student stories are intentionally not seeded; they should come from real student submissions.

BEGIN;

-- Create the career catalog table first. This SQL file can be used on a fresh
-- Supabase project where the original migrations have not been applied yet.
CREATE TABLE IF NOT EXISTS public.careers_live (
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

-- Create the live exam table used by the exams page and admin editor.
CREATE TABLE IF NOT EXISTS public.exams_live (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  short_name text,
  board text NOT NULL,
  category text NOT NULL,
  description text,
  eligibility text,
  official_url text,
  apply_url text,
  notification_date date,
  registration_start date,
  registration_end date,
  exam_date date,
  result_date date,
  status text NOT NULL DEFAULT 'upcoming',
  priority text NOT NULL DEFAULT 'Medium',
  tags text[] NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.careers_live, public.exams_live TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.careers_live, public.exams_live TO authenticated;
GRANT ALL ON public.careers_live, public.exams_live TO service_role;
ALTER TABLE public.careers_live ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams_live ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.set_catalog_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $catalog_trigger$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$catalog_trigger$;

DROP TRIGGER IF EXISTS trg_careers_live_updated_at ON public.careers_live;
CREATE TRIGGER trg_careers_live_updated_at
  BEFORE UPDATE ON public.careers_live
  FOR EACH ROW EXECUTE FUNCTION public.set_catalog_updated_at();
DROP TRIGGER IF EXISTS trg_exams_live_updated ON public.exams_live;
CREATE TRIGGER trg_exams_live_updated
  BEFORE UPDATE ON public.exams_live
  FOR EACH ROW EXECUTE FUNCTION public.set_catalog_updated_at();

CREATE INDEX IF NOT EXISTS careers_live_category_idx ON public.careers_live (category);
CREATE INDEX IF NOT EXISTS careers_live_sector_idx ON public.careers_live (sector);
CREATE INDEX IF NOT EXISTS careers_live_min_education_idx ON public.careers_live (min_education);
CREATE INDEX IF NOT EXISTS careers_live_demand_idx ON public.careers_live (demand_score DESC);
CREATE INDEX IF NOT EXISTS careers_live_tags_gin ON public.careers_live USING gin (tags);
CREATE INDEX IF NOT EXISTS careers_live_skills_gin ON public.careers_live USING gin (required_skills);
CREATE INDEX IF NOT EXISTS exams_live_exam_date_idx ON public.exams_live (exam_date);
CREATE INDEX IF NOT EXISTS exams_live_category_idx ON public.exams_live (category);
CREATE INDEX IF NOT EXISTS exams_live_board_idx ON public.exams_live (board);

-- Reuse the app's existing role helper for admin-only writes and inactive rows.
DO $catalog_policies$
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
    EXECUTE 'DROP POLICY IF EXISTS "public read active careers" ON public.careers_live';
    EXECUTE 'DROP POLICY IF EXISTS "admin insert careers" ON public.careers_live';
    EXECUTE 'DROP POLICY IF EXISTS "admin update careers" ON public.careers_live';
    EXECUTE 'DROP POLICY IF EXISTS "admin delete careers" ON public.careers_live';
    EXECUTE $policy$
      CREATE POLICY "public read active careers" ON public.careers_live
      FOR SELECT TO anon, authenticated
      USING (is_active = true OR public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
    EXECUTE $policy$
      CREATE POLICY "admin insert careers" ON public.careers_live
      FOR INSERT TO authenticated
      WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
    EXECUTE $policy$
      CREATE POLICY "admin update careers" ON public.careers_live
      FOR UPDATE TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role))
      WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
    EXECUTE $policy$
      CREATE POLICY "admin delete careers" ON public.careers_live
      FOR DELETE TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
    EXECUTE 'DROP POLICY IF EXISTS "public read active exams" ON public.exams_live';
    EXECUTE 'DROP POLICY IF EXISTS "admin insert exams" ON public.exams_live';
    EXECUTE 'DROP POLICY IF EXISTS "admin update exams" ON public.exams_live';
    EXECUTE 'DROP POLICY IF EXISTS "admin delete exams" ON public.exams_live';
    EXECUTE $policy$
      CREATE POLICY "public read active exams" ON public.exams_live
      FOR SELECT TO anon, authenticated
      USING (is_active = true OR public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
    EXECUTE $policy$
      CREATE POLICY "admin insert exams" ON public.exams_live
      FOR INSERT TO authenticated
      WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
    EXECUTE $policy$
      CREATE POLICY "admin update exams" ON public.exams_live
      FOR UPDATE TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role))
      WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
    EXECUTE $policy$
      CREATE POLICY "admin delete exams" ON public.exams_live
      FOR DELETE TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
  ELSE
    RAISE EXCEPTION 'CareerPath admin role setup is missing. Apply the user_roles and has_role SQL before running this catalog bootstrap.';
  END IF;
END
$catalog_policies$;

-- Career directory seed (original set)

-- Generated from src/data/careers.ts.
-- Re-run with: node scripts/generate-career-seed.mjs
-- Conflict handling preserves any existing admin-managed career record.
INSERT INTO public.careers_live (slug, name, category, sector, emoji, tagline, description, min_education, required_skills, courses, salary, demand_score, future_proof, ai_automation_risk, promotion_path, roadmap, related_slugs, tags, seo_title, seo_description)
VALUES
  ('software-engineer', 'Software Engineer', 'engineering', 'both', '💻', 'Build the apps and systems millions use.', 'Software engineers design, build and maintain the apps, websites and platforms that power modern life — from UPI to Netflix.', 'Graduate', ARRAY['Problem solving', 'DSA', 'JavaScript / Python', 'Git', 'System design']::text[], '["B.Tech CSE","BCA","MCA","CS50 (free)"]'::jsonb, '{"entry":"₹6L – ₹60L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 11 (PCM)', 'Class 12 (PCM)', 'JEE / CET', 'B.Tech CSE / BCA', 'Internships', 'Software Engineer']::text[], '[{"title":"Class 11 (PCM)","when":"Step 1"},{"title":"Class 12 (PCM)","when":"Step 2"},{"title":"JEE / CET","when":"Step 3"},{"title":"B.Tech CSE / BCA","when":"Step 4"},{"title":"Internships","when":"Step 5"},{"title":"Software Engineer","when":"Step 6"}]'::jsonb, ARRAY['ai-engineer', 'data-scientist', 'cybersecurity-analyst', 'robotics-engineer']::text[], ARRAY['engineering', 'Problem solving', 'DSA', 'JavaScript / Python', 'Git', 'System design']::text[], 'Software Engineer career guide in India', 'Build the apps and systems millions use.'),
  ('ai-engineer', 'AI Engineer', 'engineering', 'both', '🤖', 'Train models that see, read and reason.', 'AI engineers build machine learning systems — from chatbots to medical imaging — using Python, deep learning and large datasets.', 'Graduate', ARRAY['Python', 'Linear algebra', 'PyTorch', 'Statistics', 'MLOps']::text[], '["B.Tech AI/ML","Andrew Ng ML","fast.ai"]'::jsonb, '{"entry":"₹10L – ₹80L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 11 (PCM)', 'Class 12 (PCM)', 'JEE', 'B.Tech CSE / AI', 'ML projects', 'AI Engineer']::text[], '[{"title":"Class 11 (PCM)","when":"Step 1"},{"title":"Class 12 (PCM)","when":"Step 2"},{"title":"JEE","when":"Step 3"},{"title":"B.Tech CSE / AI","when":"Step 4"},{"title":"ML projects","when":"Step 5"},{"title":"AI Engineer","when":"Step 6"}]'::jsonb, ARRAY['software-engineer', 'data-scientist', 'cybersecurity-analyst', 'robotics-engineer']::text[], ARRAY['engineering', 'Python', 'Linear algebra', 'PyTorch', 'Statistics', 'MLOps']::text[], 'AI Engineer career guide in India', 'Train models that see, read and reason.'),
  ('data-scientist', 'Data Scientist', 'engineering', 'both', '📈', 'Turn raw data into business decisions.', 'Use statistics, code and storytelling to answer business questions with data.', 'Graduate', ARRAY['Python', 'SQL', 'Statistics', 'Pandas', 'Communication']::text[], '["B.Tech CSE","B.Sc Statistics","IIT-M BS in Data Science"]'::jsonb, '{"entry":"₹8L – ₹50L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCM/PCB)', 'B.Sc / B.Tech', 'SQL + Python', 'Internship', 'Data Scientist']::text[], '[{"title":"Class 12 (PCM/PCB)","when":"Step 1"},{"title":"B.Sc / B.Tech","when":"Step 2"},{"title":"SQL + Python","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"Data Scientist","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'cybersecurity-analyst', 'robotics-engineer']::text[], ARRAY['engineering', 'Python', 'SQL', 'Statistics', 'Pandas', 'Communication']::text[], 'Data Scientist career guide in India', 'Turn raw data into business decisions.'),
  ('cybersecurity-analyst', 'Cybersecurity Analyst', 'engineering', 'both', '🛡️', 'Defend systems, networks and people.', 'Protect organisations from cyber attacks by monitoring, investigating and hardening their systems.', 'Graduate', ARRAY['Networking', 'Linux', 'Cryptography', 'SIEM tools', 'Threat modeling']::text[], '["B.Tech CSE (Cyber)","CEH","CompTIA Security+"]'::jsonb, '{"entry":"₹6L – ₹35L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCM)', 'B.Tech / BCA', 'Certifications (CEH, OSCP)', 'SOC analyst', 'Senior security roles']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"B.Tech / BCA","when":"Step 2"},{"title":"Certifications (CEH, OSCP)","when":"Step 3"},{"title":"SOC analyst","when":"Step 4"},{"title":"Senior security roles","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'robotics-engineer']::text[], ARRAY['engineering', 'Networking', 'Linux', 'Cryptography', 'SIEM tools', 'Threat modeling']::text[], 'Cybersecurity Analyst career guide in India', 'Defend systems, networks and people.'),
  ('robotics-engineer', 'Robotics Engineer', 'engineering', 'both', '🦾', 'Build machines that move and think.', 'Combine mechanical, electronics and AI skills to design robots for manufacturing, agriculture and defence.', 'Graduate', ARRAY['Embedded systems', 'ROS', 'Control systems', 'C++', 'CAD']::text[], '["B.Tech Mechatronics","M.Tech Robotics","Coursera Robotics Specialization"]'::jsonb, '{"entry":"₹7L – ₹40L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'JEE', 'B.Tech Mech / Electronics', 'Robotics specialisation', 'Robotics Engineer']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"JEE","when":"Step 2"},{"title":"B.Tech Mech / Electronics","when":"Step 3"},{"title":"Robotics specialisation","when":"Step 4"},{"title":"Robotics Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Embedded systems', 'ROS', 'Control systems', 'C++', 'CAD']::text[], 'Robotics Engineer career guide in India', 'Build machines that move and think.'),
  ('doctor-mbbs', 'Doctor (MBBS)', 'medical', 'both', '🩺', 'Diagnose, treat and care for patients.', 'An MBBS doctor is the first point of medical care — leading toward specialisations like surgery, paediatrics or cardiology.', 'Graduate', ARRAY['Biology', 'Clinical reasoning', 'Empathy', 'Stamina', 'Communication']::text[], '["MBBS","MD/MS","DM/MCh super-specialisation"]'::jsonb, '{"entry":"₹6L – ₹40L+ / year"}'::jsonb, 90, false, 'medium', ARRAY['Class 11 (PCB)', 'Class 12 (PCB)', 'NEET UG', 'MBBS (5.5 yrs)', 'Internship', 'MD/MS specialisation']::text[], '[{"title":"Class 11 (PCB)","when":"Step 1"},{"title":"Class 12 (PCB)","when":"Step 2"},{"title":"NEET UG","when":"Step 3"},{"title":"MBBS (5.5 yrs)","when":"Step 4"},{"title":"Internship","when":"Step 5"},{"title":"MD/MS specialisation","when":"Step 6"}]'::jsonb, ARRAY['dentist', 'physiotherapist']::text[], ARRAY['medical', 'Biology', 'Clinical reasoning', 'Empathy', 'Stamina', 'Communication']::text[], 'Doctor (MBBS) career guide in India', 'Diagnose, treat and care for patients.'),
  ('dentist', 'Dentist', 'medical', 'both', '🦷', 'Care for oral health and smiles.', 'Diagnose and treat issues of teeth, gums and jaws; many dentists run their own clinics.', 'Graduate', ARRAY['Biology', 'Manual dexterity', 'Patient care', 'Business basics']::text[], '["BDS","MDS"]'::jsonb, '{"entry":"₹4L – ₹25L / year"}'::jsonb, 80, false, 'medium', ARRAY['Class 12 (PCB)', 'NEET UG', 'BDS (5 yrs)', 'Internship', 'MDS / Practice']::text[], '[{"title":"Class 12 (PCB)","when":"Step 1"},{"title":"NEET UG","when":"Step 2"},{"title":"BDS (5 yrs)","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"MDS / Practice","when":"Step 5"}]'::jsonb, ARRAY['doctor-mbbs', 'physiotherapist']::text[], ARRAY['medical', 'Biology', 'Manual dexterity', 'Patient care', 'Business basics']::text[], 'Dentist career guide in India', 'Care for oral health and smiles.'),
  ('physiotherapist', 'Physiotherapist', 'medical', 'both', '🤸', 'Help people move and recover.', 'Treat injuries and chronic conditions using exercise and manual therapy.', 'Graduate', ARRAY['Anatomy', 'Empathy', 'Communication', 'Exercise science']::text[], '["BPT","MPT"]'::jsonb, '{"entry":"₹3L – ₹15L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCB)', 'BPT (4 yrs)', 'Internship', 'MPT', 'Practice / hospitals']::text[], '[{"title":"Class 12 (PCB)","when":"Step 1"},{"title":"BPT (4 yrs)","when":"Step 2"},{"title":"Internship","when":"Step 3"},{"title":"MPT","when":"Step 4"},{"title":"Practice / hospitals","when":"Step 5"}]'::jsonb, ARRAY['doctor-mbbs', 'dentist']::text[], ARRAY['medical', 'Anatomy', 'Empathy', 'Communication', 'Exercise science']::text[], 'Physiotherapist career guide in India', 'Help people move and recover.'),
  ('chartered-accountant', 'Chartered Accountant (CA)', 'commerce', 'both', '📒', 'The trusted financial expert of Indian business.', 'CAs audit, advise on tax, and manage finances for companies, startups and individuals.', 'Graduate', ARRAY['Accounting', 'Tax law', 'Excel', 'Analytical thinking', 'Ethics']::text[], '["CA (ICAI)","B.Com alongside CA"]'::jsonb, '{"entry":"₹7L – ₹40L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (Commerce)', 'CA Foundation', 'CA Intermediate', 'Articleship (3 yrs)', 'CA Final']::text[], '[{"title":"Class 12 (Commerce)","when":"Step 1"},{"title":"CA Foundation","when":"Step 2"},{"title":"CA Intermediate","when":"Step 3"},{"title":"Articleship (3 yrs)","when":"Step 4"},{"title":"CA Final","when":"Step 5"}]'::jsonb, ARRAY['company-secretary', 'investment-banker']::text[], ARRAY['commerce', 'Accounting', 'Tax law', 'Excel', 'Analytical thinking', 'Ethics']::text[], 'Chartered Accountant (CA) career guide in India', 'The trusted financial expert of Indian business.'),
  ('company-secretary', 'Company Secretary (CS)', 'commerce', 'both', '📜', 'Guide companies through law and governance.', 'CS professionals ensure companies follow corporate law and good governance practices.', 'Graduate', ARRAY['Corporate law', 'Communication', 'Attention to detail']::text[], '["CS (ICSI)"]'::jsonb, '{"entry":"₹5L – ₹25L / year"}'::jsonb, 80, false, 'medium', ARRAY['Class 12', 'CSEET', 'CS Executive', 'CS Professional', 'Training']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"CSEET","when":"Step 2"},{"title":"CS Executive","when":"Step 3"},{"title":"CS Professional","when":"Step 4"},{"title":"Training","when":"Step 5"}]'::jsonb, ARRAY['chartered-accountant', 'investment-banker']::text[], ARRAY['commerce', 'Corporate law', 'Communication', 'Attention to detail']::text[], 'Company Secretary (CS) career guide in India', 'Guide companies through law and governance.'),
  ('investment-banker', 'Investment Banker', 'commerce', 'both', '💼', 'Help businesses raise capital and merge.', 'Advise companies on IPOs, mergers and large-scale financing.', 'Graduate', ARRAY['Finance', 'Modelling', 'Communication', 'Long hours discipline']::text[], '["MBA Finance","CFA"]'::jsonb, '{"entry":"₹15L – ₹1Cr+ / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'B.Com / BBA / Engg', 'MBA (Tier 1)', 'Analyst → Associate → VP']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"B.Com / BBA / Engg","when":"Step 2"},{"title":"MBA (Tier 1)","when":"Step 3"},{"title":"Analyst → Associate → VP","when":"Step 4"}]'::jsonb, ARRAY['chartered-accountant', 'company-secretary']::text[], ARRAY['commerce', 'Finance', 'Modelling', 'Communication', 'Long hours discipline']::text[], 'Investment Banker career guide in India', 'Help businesses raise capital and merge.'),
  ('ias-officer', 'IAS Officer', 'government', 'government', '🏛️', 'Run districts. Shape policy.', 'Indian Administrative Service officers lead districts, ministries and government programmes.', 'Graduate', ARRAY['General awareness', 'Writing', 'Discipline', 'Leadership']::text[], '["Any bachelor''s degree","UPSC coaching"]'::jsonb, '{"entry":"₹6L – ₹25L / year + perks"}'::jsonb, 90, false, 'medium', ARRAY['Graduation (any)', 'UPSC Prelims', 'UPSC Mains', 'Interview', 'LBSNAA training']::text[], '[{"title":"Graduation (any)","when":"Step 1"},{"title":"UPSC Prelims","when":"Step 2"},{"title":"UPSC Mains","when":"Step 3"},{"title":"Interview","when":"Step 4"},{"title":"LBSNAA training","when":"Step 5"}]'::jsonb, ARRAY['ips-officer', 'ssc-cgl-officer', 'bank-po', 'teacher-educator']::text[], ARRAY['government', 'General awareness', 'Writing', 'Discipline', 'Leadership']::text[], 'IAS Officer career guide in India', 'Run districts. Shape policy.'),
  ('ips-officer', 'IPS Officer', 'government', 'government', '👮', 'Lead police forces and law enforcement.', 'Indian Police Service officers lead law enforcement at district and state levels.', 'Graduate', ARRAY['Physical fitness', 'Leadership', 'Decision-making', 'Integrity']::text[], '["Any bachelor''s degree"]'::jsonb, '{"entry":"₹6L – ₹25L / year + perks"}'::jsonb, 90, false, 'medium', ARRAY['Graduation', 'UPSC CSE', 'Sardar Vallabhbhai Patel Academy', 'Posting']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"UPSC CSE","when":"Step 2"},{"title":"Sardar Vallabhbhai Patel Academy","when":"Step 3"},{"title":"Posting","when":"Step 4"}]'::jsonb, ARRAY['ias-officer', 'ssc-cgl-officer', 'bank-po', 'teacher-educator']::text[], ARRAY['government', 'Physical fitness', 'Leadership', 'Decision-making', 'Integrity']::text[], 'IPS Officer career guide in India', 'Lead police forces and law enforcement.'),
  ('ssc-cgl-officer', 'SSC CGL Officer', 'government', 'government', '📝', 'Stable central government roles.', 'Recruits Group B and C officers to ministries like Income Tax, CBI and Audit.', 'Graduate', ARRAY['Quant', 'English', 'Reasoning', 'GK']::text[], '["Any bachelor''s degree"]'::jsonb, '{"entry":"₹4L – ₹12L / year"}'::jsonb, 90, false, 'medium', ARRAY['Graduation', 'SSC CGL Tier 1-4', 'Posting']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"SSC CGL Tier 1-4","when":"Step 2"},{"title":"Posting","when":"Step 3"}]'::jsonb, ARRAY['ias-officer', 'ips-officer', 'bank-po', 'teacher-educator']::text[], ARRAY['government', 'Quant', 'English', 'Reasoning', 'GK']::text[], 'SSC CGL Officer career guide in India', 'Stable central government roles.'),
  ('bank-po', 'Bank Probationary Officer', 'government', 'government', '🏦', 'Officer-level banking career.', 'Join SBI / IBPS public sector banks as a managerial trainee.', 'Graduate', ARRAY['Quant', 'English', 'Reasoning', 'Banking awareness']::text[], '["Any bachelor''s degree"]'::jsonb, '{"entry":"₹6L – ₹14L / year"}'::jsonb, 90, false, 'medium', ARRAY['Graduation', 'IBPS / SBI PO exam', 'Interview', 'Posting']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"IBPS / SBI PO exam","when":"Step 2"},{"title":"Interview","when":"Step 3"},{"title":"Posting","when":"Step 4"}]'::jsonb, ARRAY['ias-officer', 'ips-officer', 'ssc-cgl-officer', 'teacher-educator']::text[], ARRAY['government', 'Quant', 'English', 'Reasoning', 'Banking awareness']::text[], 'Bank Probationary Officer career guide in India', 'Officer-level banking career.'),
  ('youtuber-creator', 'YouTuber / Content Creator', 'creative', 'both', '🎥', 'Build an audience and a brand.', 'Create videos, reels and long-form content; monetise through ads, brand deals and your own products.', 'Graduate', ARRAY['Storytelling', 'Editing', 'On-camera', 'SEO', 'Consistency']::text[], '["Free YouTube Creator Academy","Editing (Premiere / CapCut)"]'::jsonb, '{"entry":"Variable — ₹0 – ₹1Cr+ / year"}'::jsonb, 80, true, 'medium', ARRAY['School / college', 'Pick a niche', 'Publish weekly', 'Monetise (AdSense, brands)', 'Build products']::text[], '[{"title":"School / college","when":"Step 1"},{"title":"Pick a niche","when":"Step 2"},{"title":"Publish weekly","when":"Step 3"},{"title":"Monetise (AdSense, brands)","when":"Step 4"},{"title":"Build products","when":"Step 5"}]'::jsonb, ARRAY['graphic-designer', 'animator', 'ux-designer']::text[], ARRAY['creative', 'Storytelling', 'Editing', 'On-camera', 'SEO', 'Consistency']::text[], 'YouTuber / Content Creator career guide in India', 'Build an audience and a brand.'),
  ('graphic-designer', 'Graphic Designer', 'creative', 'both', '🖌️', 'Make ideas visible.', 'Design logos, posters, social media and brand systems for companies and creators.', 'Graduate', ARRAY['Typography', 'Layout', 'Figma', 'Illustrator', 'Color theory']::text[], '["B.Des","NID / NIFT","Coursera Graphic Design"]'::jsonb, '{"entry":"₹3L – ₹15L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (any)', 'B.Des / BFA / self-taught', 'Portfolio', 'Internships', 'Designer']::text[], '[{"title":"Class 12 (any)","when":"Step 1"},{"title":"B.Des / BFA / self-taught","when":"Step 2"},{"title":"Portfolio","when":"Step 3"},{"title":"Internships","when":"Step 4"},{"title":"Designer","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'animator', 'ux-designer']::text[], ARRAY['creative', 'Typography', 'Layout', 'Figma', 'Illustrator', 'Color theory']::text[], 'Graphic Designer career guide in India', 'Make ideas visible.'),
  ('animator', 'Animator / VFX Artist', 'creative', 'both', '✨', 'Bring stories to life.', 'Work in films, OTT shows, gaming and ads — from 2D motion graphics to high-end VFX.', 'Graduate', ARRAY['Drawing', 'After Effects', 'Blender / Maya', 'Storyboarding']::text[], '["B.Des Animation","WWI","MAAC"]'::jsonb, '{"entry":"₹3L – ₹20L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'Animation diploma / B.Des', 'Reel', 'Studio job', 'Senior artist']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"Animation diploma / B.Des","when":"Step 2"},{"title":"Reel","when":"Step 3"},{"title":"Studio job","when":"Step 4"},{"title":"Senior artist","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'graphic-designer', 'ux-designer']::text[], ARRAY['creative', 'Drawing', 'After Effects', 'Blender / Maya', 'Storyboarding']::text[], 'Animator / VFX Artist career guide in India', 'Bring stories to life.'),
  ('startup-founder', 'Startup Founder', 'business', 'both', '🚀', 'Build a company from zero.', 'Solve a real problem, build a product, find customers, raise funding and scale.', 'Graduate', ARRAY['Sales', 'Product', 'Storytelling', 'Resilience', 'Hiring']::text[], '["Y Combinator Startup School (free)","MBA (optional)"]'::jsonb, '{"entry":"Variable — high risk, high reward"}'::jsonb, 80, true, 'medium', ARRAY['Skill up', 'Find a problem worth solving', 'Build MVP', 'Get first users', 'Raise / bootstrap']::text[], '[{"title":"Skill up","when":"Step 1"},{"title":"Find a problem worth solving","when":"Step 2"},{"title":"Build MVP","when":"Step 3"},{"title":"Get first users","when":"Step 4"},{"title":"Raise / bootstrap","when":"Step 5"}]'::jsonb, ARRAY[]::text[], ARRAY['business', 'Sales', 'Product', 'Storytelling', 'Resilience', 'Hiring']::text[], 'Startup Founder career guide in India', 'Build a company from zero.'),
  ('research-scientist', 'Research Scientist', 'science', 'both', '🔬', 'Push the frontier of knowledge.', 'Conduct original research in physics, biology, chemistry or computer science — at labs like ISRO, TIFR or IISc.', 'Graduate', ARRAY['Curiosity', 'Math', 'Writing', 'Patience']::text[], '["IISc BS","IISER","PhD programmes"]'::jsonb, '{"entry":"₹6L – ₹25L / year"}'::jsonb, 65, false, 'medium', ARRAY['Class 12 (PCM/PCB)', 'B.Sc / B.Tech', 'M.Sc / M.Tech', 'PhD', 'Postdoc / Lab']::text[], '[{"title":"Class 12 (PCM/PCB)","when":"Step 1"},{"title":"B.Sc / B.Tech","when":"Step 2"},{"title":"M.Sc / M.Tech","when":"Step 3"},{"title":"PhD","when":"Step 4"},{"title":"Postdoc / Lab","when":"Step 5"}]'::jsonb, ARRAY[]::text[], ARRAY['science', 'Curiosity', 'Math', 'Writing', 'Patience']::text[], 'Research Scientist career guide in India', 'Push the frontier of knowledge.'),
  ('lawyer', 'Lawyer', 'law', 'both', '⚖️', 'Advocate, advise, argue.', 'Represent individuals and companies; specialise in corporate law, criminal law or IP.', 'Graduate', ARRAY['Reading', 'Reasoning', 'Writing', 'Public speaking']::text[], '["BA LLB","LLM","NLS / NALSAR / NLU Delhi"]'::jsonb, '{"entry":"₹5L – ₹50L+ / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'CLAT / LSAT', '5-yr integrated LLB', 'Internships', 'Litigation / firms']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"CLAT / LSAT","when":"Step 2"},{"title":"5-yr integrated LLB","when":"Step 3"},{"title":"Internships","when":"Step 4"},{"title":"Litigation / firms","when":"Step 5"}]'::jsonb, ARRAY[]::text[], ARRAY['law', 'Reading', 'Reasoning', 'Writing', 'Public speaking']::text[], 'Lawyer career guide in India', 'Advocate, advise, argue.'),
  ('ux-designer', 'UX Designer', 'creative', 'both', '🧭', 'Design products people love to use.', 'Research user needs and design clear, beautiful product flows in Figma.', 'Graduate', ARRAY['User research', 'Figma', 'Visual design', 'Writing']::text[], '["B.Des","Coursera Google UX"]'::jsonb, '{"entry":"₹6L – ₹35L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'B.Des / self-taught', 'Portfolio', 'Internship', 'Designer']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"B.Des / self-taught","when":"Step 2"},{"title":"Portfolio","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"Designer","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'graphic-designer', 'animator']::text[], ARRAY['creative', 'User research', 'Figma', 'Visual design', 'Writing']::text[], 'UX Designer career guide in India', 'Design products people love to use.'),
  ('teacher-educator', 'Teacher / Educator', 'government', 'government', '🎓', 'Shape the next generation.', 'Teach at schools, coaching institutes or online platforms; impactful and increasingly well-paid.', 'Graduate', ARRAY['Subject mastery', 'Communication', 'Patience']::text[], '["B.Ed","M.Ed"]'::jsonb, '{"entry":"₹3L – ₹40L+ / year (online)"}'::jsonb, 90, true, 'medium', ARRAY['Graduation', 'B.Ed / subject mastery', 'CTET / TET', 'School / online']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"B.Ed / subject mastery","when":"Step 2"},{"title":"CTET / TET","when":"Step 3"},{"title":"School / online","when":"Step 4"}]'::jsonb, ARRAY['ias-officer', 'ips-officer', 'ssc-cgl-officer', 'bank-po']::text[], ARRAY['government', 'Subject mastery', 'Communication', 'Patience']::text[], 'Teacher / Educator career guide in India', 'Shape the next generation.'),
  ('pilot', 'Commercial Pilot', 'engineering', 'both', '✈️', 'Fly across India and the world.', 'Operate commercial aircraft for airlines like IndiGo, Air India and Vistara.', 'Graduate', ARRAY['Physics', 'Quick decisions', 'Calm under pressure']::text[], '["CPL (Commercial Pilot License)"]'::jsonb, '{"entry":"₹15L – ₹90L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'DGCA medical', 'CPL training (~2 yrs)', 'Type rating', 'Airline']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"DGCA medical","when":"Step 2"},{"title":"CPL training (~2 yrs)","when":"Step 3"},{"title":"Type rating","when":"Step 4"},{"title":"Airline","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Physics', 'Quick decisions', 'Calm under pressure']::text[], 'Commercial Pilot career guide in India', 'Fly across India and the world.'),
  ('architect', 'Architect', 'engineering', 'both', '🏗️', 'Design buildings and cities.', 'Combine art, engineering and people-skills to design homes, offices and public spaces.', 'Graduate', ARRAY['Drawing', 'AutoCAD', '3D modelling', 'Design thinking']::text[], '["B.Arch","M.Arch"]'::jsonb, '{"entry":"₹4L – ₹25L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'NATA / JEE Paper 2', 'B.Arch (5 yrs)', 'Internship', 'Practice']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"NATA / JEE Paper 2","when":"Step 2"},{"title":"B.Arch (5 yrs)","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"Practice","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Drawing', 'AutoCAD', '3D modelling', 'Design thinking']::text[], 'Architect career guide in India', 'Design buildings and cities.')
ON CONFLICT (slug) DO NOTHING;

-- Career directory seed (additional roles)

-- Generated from src/data/careers.ts.
-- Re-run with: node scripts/generate-career-seed.mjs supabase/migrations/20261022000000_seed_more_careers.sql
-- Conflict handling preserves any existing admin-managed career record.
INSERT INTO public.careers_live (slug, name, category, sector, emoji, tagline, description, min_education, required_skills, courses, salary, demand_score, future_proof, ai_automation_risk, promotion_path, roadmap, related_slugs, tags, seo_title, seo_description)
VALUES
  ('software-engineer', 'Software Engineer', 'engineering', 'both', '💻', 'Build the apps and systems millions use.', 'Software engineers design, build and maintain the apps, websites and platforms that power modern life — from UPI to Netflix.', 'Graduate', ARRAY['Problem solving', 'DSA', 'JavaScript / Python', 'Git', 'System design']::text[], '["B.Tech CSE","BCA","MCA","CS50 (free)"]'::jsonb, '{"entry":"₹6L – ₹60L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 11 (PCM)', 'Class 12 (PCM)', 'JEE / CET', 'B.Tech CSE / BCA', 'Internships', 'Software Engineer']::text[], '[{"title":"Class 11 (PCM)","when":"Step 1"},{"title":"Class 12 (PCM)","when":"Step 2"},{"title":"JEE / CET","when":"Step 3"},{"title":"B.Tech CSE / BCA","when":"Step 4"},{"title":"Internships","when":"Step 5"},{"title":"Software Engineer","when":"Step 6"}]'::jsonb, ARRAY['ai-engineer', 'data-scientist', 'cybersecurity-analyst', 'robotics-engineer']::text[], ARRAY['engineering', 'Problem solving', 'DSA', 'JavaScript / Python', 'Git', 'System design']::text[], 'Software Engineer career guide in India', 'Build the apps and systems millions use.'),
  ('ai-engineer', 'AI Engineer', 'engineering', 'both', '🤖', 'Train models that see, read and reason.', 'AI engineers build machine learning systems — from chatbots to medical imaging — using Python, deep learning and large datasets.', 'Graduate', ARRAY['Python', 'Linear algebra', 'PyTorch', 'Statistics', 'MLOps']::text[], '["B.Tech AI/ML","Andrew Ng ML","fast.ai"]'::jsonb, '{"entry":"₹10L – ₹80L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 11 (PCM)', 'Class 12 (PCM)', 'JEE', 'B.Tech CSE / AI', 'ML projects', 'AI Engineer']::text[], '[{"title":"Class 11 (PCM)","when":"Step 1"},{"title":"Class 12 (PCM)","when":"Step 2"},{"title":"JEE","when":"Step 3"},{"title":"B.Tech CSE / AI","when":"Step 4"},{"title":"ML projects","when":"Step 5"},{"title":"AI Engineer","when":"Step 6"}]'::jsonb, ARRAY['software-engineer', 'data-scientist', 'cybersecurity-analyst', 'robotics-engineer']::text[], ARRAY['engineering', 'Python', 'Linear algebra', 'PyTorch', 'Statistics', 'MLOps']::text[], 'AI Engineer career guide in India', 'Train models that see, read and reason.'),
  ('data-scientist', 'Data Scientist', 'engineering', 'both', '📈', 'Turn raw data into business decisions.', 'Use statistics, code and storytelling to answer business questions with data.', 'Graduate', ARRAY['Python', 'SQL', 'Statistics', 'Pandas', 'Communication']::text[], '["B.Tech CSE","B.Sc Statistics","IIT-M BS in Data Science"]'::jsonb, '{"entry":"₹8L – ₹50L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCM/PCB)', 'B.Sc / B.Tech', 'SQL + Python', 'Internship', 'Data Scientist']::text[], '[{"title":"Class 12 (PCM/PCB)","when":"Step 1"},{"title":"B.Sc / B.Tech","when":"Step 2"},{"title":"SQL + Python","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"Data Scientist","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'cybersecurity-analyst', 'robotics-engineer']::text[], ARRAY['engineering', 'Python', 'SQL', 'Statistics', 'Pandas', 'Communication']::text[], 'Data Scientist career guide in India', 'Turn raw data into business decisions.'),
  ('cybersecurity-analyst', 'Cybersecurity Analyst', 'engineering', 'both', '🛡️', 'Defend systems, networks and people.', 'Protect organisations from cyber attacks by monitoring, investigating and hardening their systems.', 'Graduate', ARRAY['Networking', 'Linux', 'Cryptography', 'SIEM tools', 'Threat modeling']::text[], '["B.Tech CSE (Cyber)","CEH","CompTIA Security+"]'::jsonb, '{"entry":"₹6L – ₹35L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCM)', 'B.Tech / BCA', 'Certifications (CEH, OSCP)', 'SOC analyst', 'Senior security roles']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"B.Tech / BCA","when":"Step 2"},{"title":"Certifications (CEH, OSCP)","when":"Step 3"},{"title":"SOC analyst","when":"Step 4"},{"title":"Senior security roles","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'robotics-engineer']::text[], ARRAY['engineering', 'Networking', 'Linux', 'Cryptography', 'SIEM tools', 'Threat modeling']::text[], 'Cybersecurity Analyst career guide in India', 'Defend systems, networks and people.'),
  ('robotics-engineer', 'Robotics Engineer', 'engineering', 'both', '🦾', 'Build machines that move and think.', 'Combine mechanical, electronics and AI skills to design robots for manufacturing, agriculture and defence.', 'Graduate', ARRAY['Embedded systems', 'ROS', 'Control systems', 'C++', 'CAD']::text[], '["B.Tech Mechatronics","M.Tech Robotics","Coursera Robotics Specialization"]'::jsonb, '{"entry":"₹7L – ₹40L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'JEE', 'B.Tech Mech / Electronics', 'Robotics specialisation', 'Robotics Engineer']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"JEE","when":"Step 2"},{"title":"B.Tech Mech / Electronics","when":"Step 3"},{"title":"Robotics specialisation","when":"Step 4"},{"title":"Robotics Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Embedded systems', 'ROS', 'Control systems', 'C++', 'CAD']::text[], 'Robotics Engineer career guide in India', 'Build machines that move and think.'),
  ('doctor-mbbs', 'Doctor (MBBS)', 'medical', 'both', '🩺', 'Diagnose, treat and care for patients.', 'An MBBS doctor is the first point of medical care — leading toward specialisations like surgery, paediatrics or cardiology.', 'Graduate', ARRAY['Biology', 'Clinical reasoning', 'Empathy', 'Stamina', 'Communication']::text[], '["MBBS","MD/MS","DM/MCh super-specialisation"]'::jsonb, '{"entry":"₹6L – ₹40L+ / year"}'::jsonb, 90, false, 'medium', ARRAY['Class 11 (PCB)', 'Class 12 (PCB)', 'NEET UG', 'MBBS (5.5 yrs)', 'Internship', 'MD/MS specialisation']::text[], '[{"title":"Class 11 (PCB)","when":"Step 1"},{"title":"Class 12 (PCB)","when":"Step 2"},{"title":"NEET UG","when":"Step 3"},{"title":"MBBS (5.5 yrs)","when":"Step 4"},{"title":"Internship","when":"Step 5"},{"title":"MD/MS specialisation","when":"Step 6"}]'::jsonb, ARRAY['dentist', 'physiotherapist', 'registered-nurse', 'pharmacist']::text[], ARRAY['medical', 'Biology', 'Clinical reasoning', 'Empathy', 'Stamina', 'Communication']::text[], 'Doctor (MBBS) career guide in India', 'Diagnose, treat and care for patients.'),
  ('dentist', 'Dentist', 'medical', 'both', '🦷', 'Care for oral health and smiles.', 'Diagnose and treat issues of teeth, gums and jaws; many dentists run their own clinics.', 'Graduate', ARRAY['Biology', 'Manual dexterity', 'Patient care', 'Business basics']::text[], '["BDS","MDS"]'::jsonb, '{"entry":"₹4L – ₹25L / year"}'::jsonb, 80, false, 'medium', ARRAY['Class 12 (PCB)', 'NEET UG', 'BDS (5 yrs)', 'Internship', 'MDS / Practice']::text[], '[{"title":"Class 12 (PCB)","when":"Step 1"},{"title":"NEET UG","when":"Step 2"},{"title":"BDS (5 yrs)","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"MDS / Practice","when":"Step 5"}]'::jsonb, ARRAY['doctor-mbbs', 'physiotherapist', 'registered-nurse', 'pharmacist']::text[], ARRAY['medical', 'Biology', 'Manual dexterity', 'Patient care', 'Business basics']::text[], 'Dentist career guide in India', 'Care for oral health and smiles.'),
  ('physiotherapist', 'Physiotherapist', 'medical', 'both', '🤸', 'Help people move and recover.', 'Treat injuries and chronic conditions using exercise and manual therapy.', 'Graduate', ARRAY['Anatomy', 'Empathy', 'Communication', 'Exercise science']::text[], '["BPT","MPT"]'::jsonb, '{"entry":"₹3L – ₹15L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCB)', 'BPT (4 yrs)', 'Internship', 'MPT', 'Practice / hospitals']::text[], '[{"title":"Class 12 (PCB)","when":"Step 1"},{"title":"BPT (4 yrs)","when":"Step 2"},{"title":"Internship","when":"Step 3"},{"title":"MPT","when":"Step 4"},{"title":"Practice / hospitals","when":"Step 5"}]'::jsonb, ARRAY['doctor-mbbs', 'dentist', 'registered-nurse', 'pharmacist']::text[], ARRAY['medical', 'Anatomy', 'Empathy', 'Communication', 'Exercise science']::text[], 'Physiotherapist career guide in India', 'Help people move and recover.'),
  ('chartered-accountant', 'Chartered Accountant (CA)', 'commerce', 'both', '📒', 'The trusted financial expert of Indian business.', 'CAs audit, advise on tax, and manage finances for companies, startups and individuals.', 'Graduate', ARRAY['Accounting', 'Tax law', 'Excel', 'Analytical thinking', 'Ethics']::text[], '["CA (ICAI)","B.Com alongside CA"]'::jsonb, '{"entry":"₹7L – ₹40L / year"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (Commerce)', 'CA Foundation', 'CA Intermediate', 'Articleship (3 yrs)', 'CA Final']::text[], '[{"title":"Class 12 (Commerce)","when":"Step 1"},{"title":"CA Foundation","when":"Step 2"},{"title":"CA Intermediate","when":"Step 3"},{"title":"Articleship (3 yrs)","when":"Step 4"},{"title":"CA Final","when":"Step 5"}]'::jsonb, ARRAY['company-secretary', 'investment-banker', 'financial-analyst', 'actuary']::text[], ARRAY['commerce', 'Accounting', 'Tax law', 'Excel', 'Analytical thinking', 'Ethics']::text[], 'Chartered Accountant (CA) career guide in India', 'The trusted financial expert of Indian business.'),
  ('company-secretary', 'Company Secretary (CS)', 'commerce', 'both', '📜', 'Guide companies through law and governance.', 'CS professionals ensure companies follow corporate law and good governance practices.', 'Graduate', ARRAY['Corporate law', 'Communication', 'Attention to detail']::text[], '["CS (ICSI)"]'::jsonb, '{"entry":"₹5L – ₹25L / year"}'::jsonb, 80, false, 'medium', ARRAY['Class 12', 'CSEET', 'CS Executive', 'CS Professional', 'Training']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"CSEET","when":"Step 2"},{"title":"CS Executive","when":"Step 3"},{"title":"CS Professional","when":"Step 4"},{"title":"Training","when":"Step 5"}]'::jsonb, ARRAY['chartered-accountant', 'investment-banker', 'financial-analyst', 'actuary']::text[], ARRAY['commerce', 'Corporate law', 'Communication', 'Attention to detail']::text[], 'Company Secretary (CS) career guide in India', 'Guide companies through law and governance.'),
  ('investment-banker', 'Investment Banker', 'commerce', 'both', '💼', 'Help businesses raise capital and merge.', 'Advise companies on IPOs, mergers and large-scale financing.', 'Graduate', ARRAY['Finance', 'Modelling', 'Communication', 'Long hours discipline']::text[], '["MBA Finance","CFA"]'::jsonb, '{"entry":"₹15L – ₹1Cr+ / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'B.Com / BBA / Engg', 'MBA (Tier 1)', 'Analyst → Associate → VP']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"B.Com / BBA / Engg","when":"Step 2"},{"title":"MBA (Tier 1)","when":"Step 3"},{"title":"Analyst → Associate → VP","when":"Step 4"}]'::jsonb, ARRAY['chartered-accountant', 'company-secretary', 'financial-analyst', 'actuary']::text[], ARRAY['commerce', 'Finance', 'Modelling', 'Communication', 'Long hours discipline']::text[], 'Investment Banker career guide in India', 'Help businesses raise capital and merge.'),
  ('ias-officer', 'IAS Officer', 'government', 'government', '🏛️', 'Run districts. Shape policy.', 'Indian Administrative Service officers lead districts, ministries and government programmes.', 'Graduate', ARRAY['General awareness', 'Writing', 'Discipline', 'Leadership']::text[], '["Any bachelor''s degree","UPSC coaching"]'::jsonb, '{"entry":"₹6L – ₹25L / year + perks"}'::jsonb, 90, false, 'medium', ARRAY['Graduation (any)', 'UPSC Prelims', 'UPSC Mains', 'Interview', 'LBSNAA training']::text[], '[{"title":"Graduation (any)","when":"Step 1"},{"title":"UPSC Prelims","when":"Step 2"},{"title":"UPSC Mains","when":"Step 3"},{"title":"Interview","when":"Step 4"},{"title":"LBSNAA training","when":"Step 5"}]'::jsonb, ARRAY['ips-officer', 'ssc-cgl-officer', 'bank-po', 'teacher-educator']::text[], ARRAY['government', 'General awareness', 'Writing', 'Discipline', 'Leadership']::text[], 'IAS Officer career guide in India', 'Run districts. Shape policy.'),
  ('ips-officer', 'IPS Officer', 'government', 'government', '👮', 'Lead police forces and law enforcement.', 'Indian Police Service officers lead law enforcement at district and state levels.', 'Graduate', ARRAY['Physical fitness', 'Leadership', 'Decision-making', 'Integrity']::text[], '["Any bachelor''s degree"]'::jsonb, '{"entry":"₹6L – ₹25L / year + perks"}'::jsonb, 90, false, 'medium', ARRAY['Graduation', 'UPSC CSE', 'Sardar Vallabhbhai Patel Academy', 'Posting']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"UPSC CSE","when":"Step 2"},{"title":"Sardar Vallabhbhai Patel Academy","when":"Step 3"},{"title":"Posting","when":"Step 4"}]'::jsonb, ARRAY['ias-officer', 'ssc-cgl-officer', 'bank-po', 'teacher-educator']::text[], ARRAY['government', 'Physical fitness', 'Leadership', 'Decision-making', 'Integrity']::text[], 'IPS Officer career guide in India', 'Lead police forces and law enforcement.'),
  ('ssc-cgl-officer', 'SSC CGL Officer', 'government', 'government', '📝', 'Stable central government roles.', 'Recruits Group B and C officers to ministries like Income Tax, CBI and Audit.', 'Graduate', ARRAY['Quant', 'English', 'Reasoning', 'GK']::text[], '["Any bachelor''s degree"]'::jsonb, '{"entry":"₹4L – ₹12L / year"}'::jsonb, 90, false, 'medium', ARRAY['Graduation', 'SSC CGL Tier 1-4', 'Posting']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"SSC CGL Tier 1-4","when":"Step 2"},{"title":"Posting","when":"Step 3"}]'::jsonb, ARRAY['ias-officer', 'ips-officer', 'bank-po', 'teacher-educator']::text[], ARRAY['government', 'Quant', 'English', 'Reasoning', 'GK']::text[], 'SSC CGL Officer career guide in India', 'Stable central government roles.'),
  ('bank-po', 'Bank Probationary Officer', 'government', 'government', '🏦', 'Officer-level banking career.', 'Join SBI / IBPS public sector banks as a managerial trainee.', 'Graduate', ARRAY['Quant', 'English', 'Reasoning', 'Banking awareness']::text[], '["Any bachelor''s degree"]'::jsonb, '{"entry":"₹6L – ₹14L / year"}'::jsonb, 90, false, 'medium', ARRAY['Graduation', 'IBPS / SBI PO exam', 'Interview', 'Posting']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"IBPS / SBI PO exam","when":"Step 2"},{"title":"Interview","when":"Step 3"},{"title":"Posting","when":"Step 4"}]'::jsonb, ARRAY['ias-officer', 'ips-officer', 'ssc-cgl-officer', 'teacher-educator']::text[], ARRAY['government', 'Quant', 'English', 'Reasoning', 'Banking awareness']::text[], 'Bank Probationary Officer career guide in India', 'Officer-level banking career.'),
  ('youtuber-creator', 'YouTuber / Content Creator', 'creative', 'both', '🎥', 'Build an audience and a brand.', 'Create videos, reels and long-form content; monetise through ads, brand deals and your own products.', 'Graduate', ARRAY['Storytelling', 'Editing', 'On-camera', 'SEO', 'Consistency']::text[], '["Free YouTube Creator Academy","Editing (Premiere / CapCut)"]'::jsonb, '{"entry":"Variable — ₹0 – ₹1Cr+ / year"}'::jsonb, 80, true, 'medium', ARRAY['School / college', 'Pick a niche', 'Publish weekly', 'Monetise (AdSense, brands)', 'Build products']::text[], '[{"title":"School / college","when":"Step 1"},{"title":"Pick a niche","when":"Step 2"},{"title":"Publish weekly","when":"Step 3"},{"title":"Monetise (AdSense, brands)","when":"Step 4"},{"title":"Build products","when":"Step 5"}]'::jsonb, ARRAY['graphic-designer', 'animator', 'ux-designer', 'journalist']::text[], ARRAY['creative', 'Storytelling', 'Editing', 'On-camera', 'SEO', 'Consistency']::text[], 'YouTuber / Content Creator career guide in India', 'Build an audience and a brand.'),
  ('graphic-designer', 'Graphic Designer', 'creative', 'both', '🖌️', 'Make ideas visible.', 'Design logos, posters, social media and brand systems for companies and creators.', 'Graduate', ARRAY['Typography', 'Layout', 'Figma', 'Illustrator', 'Color theory']::text[], '["B.Des","NID / NIFT","Coursera Graphic Design"]'::jsonb, '{"entry":"₹3L – ₹15L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (any)', 'B.Des / BFA / self-taught', 'Portfolio', 'Internships', 'Designer']::text[], '[{"title":"Class 12 (any)","when":"Step 1"},{"title":"B.Des / BFA / self-taught","when":"Step 2"},{"title":"Portfolio","when":"Step 3"},{"title":"Internships","when":"Step 4"},{"title":"Designer","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'animator', 'ux-designer', 'journalist']::text[], ARRAY['creative', 'Typography', 'Layout', 'Figma', 'Illustrator', 'Color theory']::text[], 'Graphic Designer career guide in India', 'Make ideas visible.'),
  ('animator', 'Animator / VFX Artist', 'creative', 'both', '✨', 'Bring stories to life.', 'Work in films, OTT shows, gaming and ads — from 2D motion graphics to high-end VFX.', 'Graduate', ARRAY['Drawing', 'After Effects', 'Blender / Maya', 'Storyboarding']::text[], '["B.Des Animation","WWI","MAAC"]'::jsonb, '{"entry":"₹3L – ₹20L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'Animation diploma / B.Des', 'Reel', 'Studio job', 'Senior artist']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"Animation diploma / B.Des","when":"Step 2"},{"title":"Reel","when":"Step 3"},{"title":"Studio job","when":"Step 4"},{"title":"Senior artist","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'graphic-designer', 'ux-designer', 'journalist']::text[], ARRAY['creative', 'Drawing', 'After Effects', 'Blender / Maya', 'Storyboarding']::text[], 'Animator / VFX Artist career guide in India', 'Bring stories to life.'),
  ('startup-founder', 'Startup Founder', 'business', 'both', '🚀', 'Build a company from zero.', 'Solve a real problem, build a product, find customers, raise funding and scale.', 'Graduate', ARRAY['Sales', 'Product', 'Storytelling', 'Resilience', 'Hiring']::text[], '["Y Combinator Startup School (free)","MBA (optional)"]'::jsonb, '{"entry":"Variable — high risk, high reward"}'::jsonb, 80, true, 'medium', ARRAY['Skill up', 'Find a problem worth solving', 'Build MVP', 'Get first users', 'Raise / bootstrap']::text[], '[{"title":"Skill up","when":"Step 1"},{"title":"Find a problem worth solving","when":"Step 2"},{"title":"Build MVP","when":"Step 3"},{"title":"Get first users","when":"Step 4"},{"title":"Raise / bootstrap","when":"Step 5"}]'::jsonb, ARRAY['product-manager', 'digital-marketer', 'human-resources-manager']::text[], ARRAY['business', 'Sales', 'Product', 'Storytelling', 'Resilience', 'Hiring']::text[], 'Startup Founder career guide in India', 'Build a company from zero.'),
  ('research-scientist', 'Research Scientist', 'science', 'both', '🔬', 'Push the frontier of knowledge.', 'Conduct original research in physics, biology, chemistry or computer science — at labs like ISRO, TIFR or IISc.', 'Graduate', ARRAY['Curiosity', 'Math', 'Writing', 'Patience']::text[], '["IISc BS","IISER","PhD programmes"]'::jsonb, '{"entry":"₹6L – ₹25L / year"}'::jsonb, 65, false, 'medium', ARRAY['Class 12 (PCM/PCB)', 'B.Sc / B.Tech', 'M.Sc / M.Tech', 'PhD', 'Postdoc / Lab']::text[], '[{"title":"Class 12 (PCM/PCB)","when":"Step 1"},{"title":"B.Sc / B.Tech","when":"Step 2"},{"title":"M.Sc / M.Tech","when":"Step 3"},{"title":"PhD","when":"Step 4"},{"title":"Postdoc / Lab","when":"Step 5"}]'::jsonb, ARRAY['environmental-scientist']::text[], ARRAY['science', 'Curiosity', 'Math', 'Writing', 'Patience']::text[], 'Research Scientist career guide in India', 'Push the frontier of knowledge.'),
  ('lawyer', 'Lawyer', 'law', 'both', '⚖️', 'Advocate, advise, argue.', 'Represent individuals and companies; specialise in corporate law, criminal law or IP.', 'Graduate', ARRAY['Reading', 'Reasoning', 'Writing', 'Public speaking']::text[], '["BA LLB","LLM","NLS / NALSAR / NLU Delhi"]'::jsonb, '{"entry":"₹5L – ₹50L+ / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'CLAT / LSAT', '5-yr integrated LLB', 'Internships', 'Litigation / firms']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"CLAT / LSAT","when":"Step 2"},{"title":"5-yr integrated LLB","when":"Step 3"},{"title":"Internships","when":"Step 4"},{"title":"Litigation / firms","when":"Step 5"}]'::jsonb, ARRAY['legal-advisor']::text[], ARRAY['law', 'Reading', 'Reasoning', 'Writing', 'Public speaking']::text[], 'Lawyer career guide in India', 'Advocate, advise, argue.'),
  ('ux-designer', 'UX Designer', 'creative', 'both', '🧭', 'Design products people love to use.', 'Research user needs and design clear, beautiful product flows in Figma.', 'Graduate', ARRAY['User research', 'Figma', 'Visual design', 'Writing']::text[], '["B.Des","Coursera Google UX"]'::jsonb, '{"entry":"₹6L – ₹35L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12', 'B.Des / self-taught', 'Portfolio', 'Internship', 'Designer']::text[], '[{"title":"Class 12","when":"Step 1"},{"title":"B.Des / self-taught","when":"Step 2"},{"title":"Portfolio","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"Designer","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'graphic-designer', 'animator', 'journalist']::text[], ARRAY['creative', 'User research', 'Figma', 'Visual design', 'Writing']::text[], 'UX Designer career guide in India', 'Design products people love to use.'),
  ('teacher-educator', 'Teacher / Educator', 'government', 'government', '🎓', 'Shape the next generation.', 'Teach at schools, coaching institutes or online platforms; impactful and increasingly well-paid.', 'Graduate', ARRAY['Subject mastery', 'Communication', 'Patience']::text[], '["B.Ed","M.Ed"]'::jsonb, '{"entry":"₹3L – ₹40L+ / year (online)"}'::jsonb, 90, true, 'medium', ARRAY['Graduation', 'B.Ed / subject mastery', 'CTET / TET', 'School / online']::text[], '[{"title":"Graduation","when":"Step 1"},{"title":"B.Ed / subject mastery","when":"Step 2"},{"title":"CTET / TET","when":"Step 3"},{"title":"School / online","when":"Step 4"}]'::jsonb, ARRAY['ias-officer', 'ips-officer', 'ssc-cgl-officer', 'bank-po']::text[], ARRAY['government', 'Subject mastery', 'Communication', 'Patience']::text[], 'Teacher / Educator career guide in India', 'Shape the next generation.'),
  ('pilot', 'Commercial Pilot', 'engineering', 'both', '✈️', 'Fly across India and the world.', 'Operate commercial aircraft for airlines like IndiGo, Air India and Vistara.', 'Graduate', ARRAY['Physics', 'Quick decisions', 'Calm under pressure']::text[], '["CPL (Commercial Pilot License)"]'::jsonb, '{"entry":"₹15L – ₹90L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'DGCA medical', 'CPL training (~2 yrs)', 'Type rating', 'Airline']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"DGCA medical","when":"Step 2"},{"title":"CPL training (~2 yrs)","when":"Step 3"},{"title":"Type rating","when":"Step 4"},{"title":"Airline","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Physics', 'Quick decisions', 'Calm under pressure']::text[], 'Commercial Pilot career guide in India', 'Fly across India and the world.'),
  ('architect', 'Architect', 'engineering', 'both', '🏗️', 'Design buildings and cities.', 'Combine art, engineering and people-skills to design homes, offices and public spaces.', 'Graduate', ARRAY['Drawing', 'AutoCAD', '3D modelling', 'Design thinking']::text[], '["B.Arch","M.Arch"]'::jsonb, '{"entry":"₹4L – ₹25L / year"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'NATA / JEE Paper 2', 'B.Arch (5 yrs)', 'Internship', 'Practice']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"NATA / JEE Paper 2","when":"Step 2"},{"title":"B.Arch (5 yrs)","when":"Step 3"},{"title":"Internship","when":"Step 4"},{"title":"Practice","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Drawing', 'AutoCAD', '3D modelling', 'Design thinking']::text[], 'Architect career guide in India', 'Design buildings and cities.'),
  ('cloud-engineer', 'Cloud Engineer', 'engineering', 'both', '☁️', 'Build reliable services on cloud platforms.', 'Design, deploy and maintain cloud infrastructure, keeping applications secure, available and ready to scale.', 'Graduate', ARRAY['Linux', 'Networking', 'AWS / Azure / GCP', 'Terraform', 'Security']::text[], '["Computer science / IT degree","AWS, Azure or Google Cloud learning paths","Linux and networking fundamentals"]'::jsonb, '{"entry":"₹7L – ₹70L / year (varies by experience)"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCM / vocational)', 'B.Tech / BCA / relevant degree', 'Linux and networking', 'Cloud projects and certification', 'Cloud Engineer']::text[], '[{"title":"Class 12 (PCM / vocational)","when":"Step 1"},{"title":"B.Tech / BCA / relevant degree","when":"Step 2"},{"title":"Linux and networking","when":"Step 3"},{"title":"Cloud projects and certification","when":"Step 4"},{"title":"Cloud Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Linux', 'Networking', 'AWS / Azure / GCP', 'Terraform', 'Security']::text[], 'Cloud Engineer career guide in India', 'Build reliable services on cloud platforms.'),
  ('devops-engineer', 'DevOps Engineer', 'engineering', 'both', '🔄', 'Help teams ship software safely and often.', 'Automate software delivery, infrastructure and monitoring so development teams can release reliable products faster.', 'Graduate', ARRAY['Linux', 'Git', 'CI/CD', 'Docker', 'Cloud platforms', 'Monitoring']::text[], '["Computer science / IT degree","Cloud fundamentals","Docker and Kubernetes practice"]'::jsonb, '{"entry":"₹7L – ₹70L / year (varies by experience)"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCM / vocational)', 'Computer science / IT degree or equivalent skills', 'Learn Linux, Git and scripting', 'Build CI/CD and cloud projects', 'DevOps Engineer']::text[], '[{"title":"Class 12 (PCM / vocational)","when":"Step 1"},{"title":"Computer science / IT degree or equivalent skills","when":"Step 2"},{"title":"Learn Linux, Git and scripting","when":"Step 3"},{"title":"Build CI/CD and cloud projects","when":"Step 4"},{"title":"DevOps Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Linux', 'Git', 'CI/CD', 'Docker', 'Cloud platforms', 'Monitoring']::text[], 'DevOps Engineer career guide in India', 'Help teams ship software safely and often.'),
  ('data-engineer', 'Data Engineer', 'engineering', 'both', '🗄️', 'Build the pipelines behind useful data.', 'Create the systems that collect, clean and deliver data for analytics, products and machine-learning teams.', 'Graduate', ARRAY['SQL', 'Python', 'Data modelling', 'ETL', 'Cloud data tools']::text[], '["Computer science / data engineering degree","SQL and Python","Cloud data engineering learning paths"]'::jsonb, '{"entry":"₹6L – ₹60L / year (varies by experience)"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCM / commerce with maths)', 'B.Tech / B.Sc / relevant degree', 'Learn SQL and Python', 'Build data pipeline projects', 'Data Engineer']::text[], '[{"title":"Class 12 (PCM / commerce with maths)","when":"Step 1"},{"title":"B.Tech / B.Sc / relevant degree","when":"Step 2"},{"title":"Learn SQL and Python","when":"Step 3"},{"title":"Build data pipeline projects","when":"Step 4"},{"title":"Data Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'SQL', 'Python', 'Data modelling', 'ETL', 'Cloud data tools']::text[], 'Data Engineer career guide in India', 'Build the pipelines behind useful data.'),
  ('renewable-energy-engineer', 'Renewable Energy Engineer', 'engineering', 'both', '🌱', 'Design cleaner ways to generate and use power.', 'Plan and improve solar, wind, storage and other clean-energy systems for utilities, manufacturers and project developers.', 'Graduate', ARRAY['Electrical fundamentals', 'Energy systems', 'CAD', 'Data analysis', 'Project planning']::text[], '["Electrical / mechanical engineering","Energy engineering","Solar and wind systems"]'::jsonb, '{"entry":"₹5L – ₹20L / year (indicative; varies by role)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'B.Tech in electrical / mechanical / energy engineering', 'Build energy modelling skills', 'Intern with a project or utility', 'Renewable Energy Engineer']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"B.Tech in electrical / mechanical / energy engineering","when":"Step 2"},{"title":"Build energy modelling skills","when":"Step 3"},{"title":"Intern with a project or utility","when":"Step 4"},{"title":"Renewable Energy Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Electrical fundamentals', 'Energy systems', 'CAD', 'Data analysis', 'Project planning']::text[], 'Renewable Energy Engineer career guide in India', 'Design cleaner ways to generate and use power.'),
  ('civil-engineer', 'Civil Engineer', 'engineering', 'both', '🏢', 'Plan and build the places people depend on.', 'Design and deliver buildings, roads, water systems and other infrastructure while balancing safety, cost and environmental needs.', 'Graduate', ARRAY['Structural basics', 'AutoCAD', 'Site management', 'Surveying', 'Communication']::text[], '["B.Tech / B.E. Civil Engineering","M.Tech specialisations","CAD and project planning"]'::jsonb, '{"entry":"₹4L – ₹25L / year (varies by experience)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'B.Tech / B.E. in Civil Engineering', 'Site or design internship', 'Build a project portfolio', 'Civil Engineer']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"B.Tech / B.E. in Civil Engineering","when":"Step 2"},{"title":"Site or design internship","when":"Step 3"},{"title":"Build a project portfolio","when":"Step 4"},{"title":"Civil Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Structural basics', 'AutoCAD', 'Site management', 'Surveying', 'Communication']::text[], 'Civil Engineer career guide in India', 'Plan and build the places people depend on.'),
  ('electronics-engineer', 'Electronics Engineer', 'engineering', 'both', '🔌', 'Turn circuits and signals into working products.', 'Develop and test electronic hardware, embedded systems and communication products used in devices, vehicles and industry.', 'Graduate', ARRAY['Circuit design', 'Embedded C', 'Microcontrollers', 'Testing', 'Signal basics']::text[], '["B.Tech Electronics / ECE","Embedded systems","VLSI and communications"]'::jsonb, '{"entry":"₹4L – ₹25L / year (varies by experience)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCM)', 'B.Tech / B.E. in ECE or Electronics', 'Build hardware projects', 'Complete an industry internship', 'Electronics Engineer']::text[], '[{"title":"Class 12 (PCM)","when":"Step 1"},{"title":"B.Tech / B.E. in ECE or Electronics","when":"Step 2"},{"title":"Build hardware projects","when":"Step 3"},{"title":"Complete an industry internship","when":"Step 4"},{"title":"Electronics Engineer","when":"Step 5"}]'::jsonb, ARRAY['software-engineer', 'ai-engineer', 'data-scientist', 'cybersecurity-analyst']::text[], ARRAY['engineering', 'Circuit design', 'Embedded C', 'Microcontrollers', 'Testing', 'Signal basics']::text[], 'Electronics Engineer career guide in India', 'Turn circuits and signals into working products.'),
  ('registered-nurse', 'Nurse', 'medical', 'both', '🩹', 'Provide skilled, compassionate patient care.', 'Assess patients, support treatment and coordinate care with doctors and other health professionals in hospitals and community settings.', 'Graduate', ARRAY['Patient care', 'Communication', 'Clinical observation', 'Teamwork', 'Calm decision-making']::text[], '["B.Sc Nursing","General Nursing and Midwifery","Post-basic nursing programmes"]'::jsonb, '{"entry":"₹2.5L – ₹15L / year (varies by role and employer)"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (PCB or eligible route)', 'Recognised nursing programme', 'Complete required clinical training', 'Meet current registration requirements', 'Nurse']::text[], '[{"title":"Class 12 (PCB or eligible route)","when":"Step 1"},{"title":"Recognised nursing programme","when":"Step 2"},{"title":"Complete required clinical training","when":"Step 3"},{"title":"Meet current registration requirements","when":"Step 4"},{"title":"Nurse","when":"Step 5"}]'::jsonb, ARRAY['doctor-mbbs', 'dentist', 'physiotherapist', 'pharmacist']::text[], ARRAY['medical', 'Patient care', 'Communication', 'Clinical observation', 'Teamwork', 'Calm decision-making']::text[], 'Nurse career guide in India', 'Provide skilled, compassionate patient care.'),
  ('pharmacist', 'Pharmacist', 'medical', 'both', '💊', 'Help people use medicines safely and correctly.', 'Dispense medicines, explain their safe use and support medication services in pharmacies, hospitals and the pharmaceutical industry.', 'Graduate', ARRAY['Pharmacology', 'Accuracy', 'Patient communication', 'Medicine safety', 'Record keeping']::text[], '["D.Pharm","B.Pharm","Pharm.D"]'::jsonb, '{"entry":"₹2.5L – ₹18L / year (varies by role and employer)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (PCB / PCM)', 'Recognised pharmacy qualification', 'Complete required practical training', 'Meet current registration requirements', 'Pharmacist']::text[], '[{"title":"Class 12 (PCB / PCM)","when":"Step 1"},{"title":"Recognised pharmacy qualification","when":"Step 2"},{"title":"Complete required practical training","when":"Step 3"},{"title":"Meet current registration requirements","when":"Step 4"},{"title":"Pharmacist","when":"Step 5"}]'::jsonb, ARRAY['doctor-mbbs', 'dentist', 'physiotherapist', 'registered-nurse']::text[], ARRAY['medical', 'Pharmacology', 'Accuracy', 'Patient communication', 'Medicine safety', 'Record keeping']::text[], 'Pharmacist career guide in India', 'Help people use medicines safely and correctly.'),
  ('psychologist-counsellor', 'Psychologist / Counsellor', 'medical', 'both', '🧠', 'Support mental wellbeing through evidence-informed care.', 'Listen to people, understand their needs and provide psychological support in education, community, workplace or appropriately qualified clinical settings.', 'Graduate', ARRAY['Active listening', 'Psychology', 'Empathy', 'Ethics', 'Clear documentation']::text[], '["BA / BSc Psychology","MA / MSc Psychology","Role-specific supervised training"]'::jsonb, '{"entry":"₹3L – ₹25L / year (varies by qualification and setting)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (any stream)', 'Bachelor''s degree in Psychology', 'Postgraduate study and supervised practice', 'Meet role-specific professional requirements', 'Psychology / counselling role']::text[], '[{"title":"Class 12 (any stream)","when":"Step 1"},{"title":"Bachelor''s degree in Psychology","when":"Step 2"},{"title":"Postgraduate study and supervised practice","when":"Step 3"},{"title":"Meet role-specific professional requirements","when":"Step 4"},{"title":"Psychology / counselling role","when":"Step 5"}]'::jsonb, ARRAY['doctor-mbbs', 'dentist', 'physiotherapist', 'registered-nurse']::text[], ARRAY['medical', 'Active listening', 'Psychology', 'Empathy', 'Ethics', 'Clear documentation']::text[], 'Psychologist / Counsellor career guide in India', 'Support mental wellbeing through evidence-informed care.'),
  ('financial-analyst', 'Financial Analyst', 'commerce', 'both', '📉', 'Use numbers to explain business and investment choices.', 'Study financial statements, markets and business performance to help organisations and clients make informed decisions.', 'Graduate', ARRAY['Accounting', 'Excel', 'Financial modelling', 'Research', 'Communication']::text[], '["B.Com","BBA Finance","Economics / finance degree","Financial modelling"]'::jsonb, '{"entry":"₹4L – ₹30L / year (varies by experience)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (commerce / maths helpful)', 'B.Com / BBA / Economics degree', 'Learn accounting and financial modelling', 'Complete internships and case projects', 'Financial Analyst']::text[], '[{"title":"Class 12 (commerce / maths helpful)","when":"Step 1"},{"title":"B.Com / BBA / Economics degree","when":"Step 2"},{"title":"Learn accounting and financial modelling","when":"Step 3"},{"title":"Complete internships and case projects","when":"Step 4"},{"title":"Financial Analyst","when":"Step 5"}]'::jsonb, ARRAY['chartered-accountant', 'company-secretary', 'investment-banker', 'actuary']::text[], ARRAY['commerce', 'Accounting', 'Excel', 'Financial modelling', 'Research', 'Communication']::text[], 'Financial Analyst career guide in India', 'Use numbers to explain business and investment choices.'),
  ('actuary', 'Actuary', 'commerce', 'both', '📐', 'Measure risk with mathematics and evidence.', 'Use probability, statistics and financial models to help insurers, pensions and businesses understand long-term risk.', 'Graduate', ARRAY['Mathematics', 'Statistics', 'Risk modelling', 'Programming', 'Attention to detail']::text[], '["B.Sc Mathematics","B.Sc Statistics","Actuarial science","Professional actuarial examinations"]'::jsonb, '{"entry":"₹5L – ₹45L / year (varies by exam progress and experience)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (maths strongly recommended)', 'Degree in Mathematics / Statistics / related field', 'Complete professional actuarial examinations', 'Gain supervised industry experience', 'Actuary']::text[], '[{"title":"Class 12 (maths strongly recommended)","when":"Step 1"},{"title":"Degree in Mathematics / Statistics / related field","when":"Step 2"},{"title":"Complete professional actuarial examinations","when":"Step 3"},{"title":"Gain supervised industry experience","when":"Step 4"},{"title":"Actuary","when":"Step 5"}]'::jsonb, ARRAY['chartered-accountant', 'company-secretary', 'investment-banker', 'financial-analyst']::text[], ARRAY['commerce', 'Mathematics', 'Statistics', 'Risk modelling', 'Programming', 'Attention to detail']::text[], 'Actuary career guide in India', 'Measure risk with mathematics and evidence.'),
  ('product-manager', 'Product Manager', 'business', 'both', '🧩', 'Turn customer needs into products teams can deliver.', 'Set product priorities, understand users and coordinate design, engineering and business teams from idea through launch.', 'Graduate', ARRAY['User research', 'Prioritisation', 'Communication', 'Analytics', 'Product strategy']::text[], '["Business / technology degree","Product discovery and analytics","Project portfolio"]'::jsonb, '{"entry":"₹10L – ₹85L / year (varies by experience and company)"}'::jsonb, 90, true, 'medium', ARRAY['Class 12 (any stream)', 'Degree in a relevant field', 'Build customer and analytics skills', 'Start in product, business or engineering roles', 'Product Manager']::text[], '[{"title":"Class 12 (any stream)","when":"Step 1"},{"title":"Degree in a relevant field","when":"Step 2"},{"title":"Build customer and analytics skills","when":"Step 3"},{"title":"Start in product, business or engineering roles","when":"Step 4"},{"title":"Product Manager","when":"Step 5"}]'::jsonb, ARRAY['startup-founder', 'digital-marketer', 'human-resources-manager']::text[], ARRAY['business', 'User research', 'Prioritisation', 'Communication', 'Analytics', 'Product strategy']::text[], 'Product Manager career guide in India', 'Turn customer needs into products teams can deliver.'),
  ('digital-marketer', 'Digital Marketing Specialist', 'business', 'both', '📣', 'Help the right people discover useful products.', 'Plan and measure campaigns across search, social media, content and email to grow awareness and customer engagement.', 'Graduate', ARRAY['SEO', 'Content', 'Analytics', 'Advertising platforms', 'Writing']::text[], '["Marketing / communications degree","SEO and web analytics","Content and paid media"]'::jsonb, '{"entry":"₹3L – ₹25L / year (varies by specialisation)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (any stream)', 'Degree or practical digital-marketing training', 'Build campaigns and a portfolio', 'Complete an internship', 'Digital Marketing Specialist']::text[], '[{"title":"Class 12 (any stream)","when":"Step 1"},{"title":"Degree or practical digital-marketing training","when":"Step 2"},{"title":"Build campaigns and a portfolio","when":"Step 3"},{"title":"Complete an internship","when":"Step 4"},{"title":"Digital Marketing Specialist","when":"Step 5"}]'::jsonb, ARRAY['startup-founder', 'product-manager', 'human-resources-manager']::text[], ARRAY['business', 'SEO', 'Content', 'Analytics', 'Advertising platforms', 'Writing']::text[], 'Digital Marketing Specialist career guide in India', 'Help the right people discover useful products.'),
  ('human-resources-manager', 'Human Resources Manager', 'business', 'both', '🤝', 'Help people and organisations do their best work.', 'Support hiring, learning, employee relations and workplace practices while helping an organisation build effective teams.', 'Graduate', ARRAY['Communication', 'Recruitment', 'Employee relations', 'Organisation', 'Data literacy']::text[], '["BBA / BA / B.Com","MBA / PGDM in Human Resources","Employment and people analytics"]'::jsonb, '{"entry":"₹4L – ₹35L / year (varies by experience)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (any stream)', 'Bachelor''s degree', 'Start in recruiting or HR operations', 'Build employee and business knowledge', 'Human Resources Manager']::text[], '[{"title":"Class 12 (any stream)","when":"Step 1"},{"title":"Bachelor''s degree","when":"Step 2"},{"title":"Start in recruiting or HR operations","when":"Step 3"},{"title":"Build employee and business knowledge","when":"Step 4"},{"title":"Human Resources Manager","when":"Step 5"}]'::jsonb, ARRAY['startup-founder', 'product-manager', 'digital-marketer']::text[], ARRAY['business', 'Communication', 'Recruitment', 'Employee relations', 'Organisation', 'Data literacy']::text[], 'Human Resources Manager career guide in India', 'Help people and organisations do their best work.'),
  ('journalist', 'Journalist', 'creative', 'both', '📰', 'Find, verify and explain stories that matter.', 'Research issues, interview sources and produce accurate reporting for digital, print, audio or broadcast audiences.', 'Graduate', ARRAY['Writing', 'Research', 'Interviewing', 'Fact checking', 'Multimedia']::text[], '["BA Journalism and Mass Communication","Digital journalism","Audio / video reporting"]'::jsonb, '{"entry":"₹3L – ₹20L / year (varies by medium and experience)"}'::jsonb, 65, true, 'medium', ARRAY['Class 12 (any stream)', 'Journalism / communications degree or training', 'Publish reported work', 'Complete newsroom internships', 'Journalist']::text[], '[{"title":"Class 12 (any stream)","when":"Step 1"},{"title":"Journalism / communications degree or training","when":"Step 2"},{"title":"Publish reported work","when":"Step 3"},{"title":"Complete newsroom internships","when":"Step 4"},{"title":"Journalist","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'graphic-designer', 'animator', 'ux-designer']::text[], ARRAY['creative', 'Writing', 'Research', 'Interviewing', 'Fact checking', 'Multimedia']::text[], 'Journalist career guide in India', 'Find, verify and explain stories that matter.'),
  ('filmmaker-video-producer', 'Filmmaker / Video Producer', 'creative', 'both', '🎬', 'Shape an idea into a film or video people remember.', 'Develop concepts, plan shoots and coordinate crews and post-production for films, branded content, documentaries or online video.', 'Graduate', ARRAY['Storytelling', 'Planning', 'Camera basics', 'Editing', 'Collaboration']::text[], '["Film / media production","Editing and cinematography","Documentary and digital video"]'::jsonb, '{"entry":"Project-based; varies widely by experience and production"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (any stream)', 'Learn production and editing', 'Make short projects', 'Build a showreel and collaborate', 'Filmmaker / Video Producer']::text[], '[{"title":"Class 12 (any stream)","when":"Step 1"},{"title":"Learn production and editing","when":"Step 2"},{"title":"Make short projects","when":"Step 3"},{"title":"Build a showreel and collaborate","when":"Step 4"},{"title":"Filmmaker / Video Producer","when":"Step 5"}]'::jsonb, ARRAY['youtuber-creator', 'graphic-designer', 'animator', 'ux-designer']::text[], ARRAY['creative', 'Storytelling', 'Planning', 'Camera basics', 'Editing', 'Collaboration']::text[], 'Filmmaker / Video Producer career guide in India', 'Shape an idea into a film or video people remember.'),
  ('defence-officer', 'Defence Officer', 'government', 'government', '🎖️', 'Lead teams in service of the country.', 'Serve as a commissioned officer in the armed forces, leading people and operations after meeting the requirements of a current entry route.', 'Graduate', ARRAY['Leadership', 'Discipline', 'Fitness', 'Teamwork', 'Decision-making']::text[], '["NDA / graduate entry preparation","Service academy training","Leadership and fitness"]'::jsonb, '{"entry":"Government pay and allowances vary by rank and entry route"}'::jsonb, 80, false, 'medium', ARRAY['Class 12 or graduation (route dependent)', 'Check current official armed-forces notifications', 'Complete the selection and medical process', 'Complete academy training', 'Defence Officer']::text[], '[{"title":"Class 12 or graduation (route dependent)","when":"Step 1"},{"title":"Check current official armed-forces notifications","when":"Step 2"},{"title":"Complete the selection and medical process","when":"Step 3"},{"title":"Complete academy training","when":"Step 4"},{"title":"Defence Officer","when":"Step 5"}]'::jsonb, ARRAY['ias-officer', 'ips-officer', 'ssc-cgl-officer', 'bank-po']::text[], ARRAY['government', 'Leadership', 'Discipline', 'Fitness', 'Teamwork', 'Decision-making']::text[], 'Defence Officer career guide in India', 'Lead teams in service of the country.'),
  ('environmental-scientist', 'Environmental Scientist', 'science', 'both', '🌍', 'Use science to understand and improve the environment.', 'Collect and interpret environmental data, assess impacts and help communities, companies and public agencies make evidence-based plans.', 'Graduate', ARRAY['Ecology', 'Field sampling', 'Statistics', 'GIS', 'Scientific writing']::text[], '["B.Sc Environmental Science","Ecology / Earth sciences","GIS and environmental assessment"]'::jsonb, '{"entry":"₹4L – ₹20L / year (varies by specialisation)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 (science)', 'B.Sc Environmental Science / related field', 'Build field and data skills', 'Consider postgraduate specialisation', 'Environmental Scientist']::text[], '[{"title":"Class 12 (science)","when":"Step 1"},{"title":"B.Sc Environmental Science / related field","when":"Step 2"},{"title":"Build field and data skills","when":"Step 3"},{"title":"Consider postgraduate specialisation","when":"Step 4"},{"title":"Environmental Scientist","when":"Step 5"}]'::jsonb, ARRAY['research-scientist']::text[], ARRAY['science', 'Ecology', 'Field sampling', 'Statistics', 'GIS', 'Scientific writing']::text[], 'Environmental Scientist career guide in India', 'Use science to understand and improve the environment.'),
  ('legal-advisor', 'Legal Advisor', 'law', 'both', '📜', 'Help people and organisations make sound legal decisions.', 'Research laws, review agreements and explain legal options to companies, public bodies or clients within the professional scope of the role.', 'Graduate', ARRAY['Legal research', 'Writing', 'Contract review', 'Reasoning', 'Confidentiality']::text[], '["BA LLB / BBA LLB","LLB after graduation","LLM specialisation"]'::jsonb, '{"entry":"₹5L – ₹40L+ / year (varies by specialisation)"}'::jsonb, 80, true, 'medium', ARRAY['Class 12 or graduation', 'Complete a recognised law degree', 'Build research and drafting experience', 'Meet role-specific professional requirements', 'Legal Advisor']::text[], '[{"title":"Class 12 or graduation","when":"Step 1"},{"title":"Complete a recognised law degree","when":"Step 2"},{"title":"Build research and drafting experience","when":"Step 3"},{"title":"Meet role-specific professional requirements","when":"Step 4"},{"title":"Legal Advisor","when":"Step 5"}]'::jsonb, ARRAY['lawyer']::text[], ARRAY['law', 'Legal research', 'Writing', 'Contract review', 'Reasoning', 'Confidentiality']::text[], 'Legal Advisor career guide in India', 'Help people and organisations make sound legal decisions.')
ON CONFLICT (slug) DO NOTHING;

-- Base exam directory seed

INSERT INTO public.exams_live (slug, name, short_name, board, category, description, eligibility, official_url, apply_url, status, priority, tags)
VALUES
  ('jee-main', 'JEE Main', 'JEE Main', 'NTA', 'Engineering', 'Gateway to NITs, IIITs and a qualifier for JEE Advanced (IITs).', 'Class 12 with PCM, no age limit.', 'https://jeemain.nta.nic.in', 'https://jeemain.nta.nic.in', 'upcoming', 'High', ARRAY['Level: UG', 'Schedule: Twice a year — January & April', 'Class 11 & 12 NCERT', 'PCM']::text[]),
  ('jee-advanced', 'JEE Advanced', 'JEE Advanced', 'Other', 'Engineering', 'Gateway to all IITs in India.', 'Top ~2.5L JEE Main scorers; max 2 attempts in consecutive years.', 'https://jeeadv.ac.in', 'https://jeeadv.ac.in', 'upcoming', 'Medium', ARRAY['Level: UG', 'Schedule: Usually in May–June', 'Class 11 & 12', 'Beyond NCERT depth']::text[]),
  ('neet-ug', 'NEET UG', 'NEET UG', 'NTA', 'Medical', 'Single entrance for MBBS / BDS across India.', 'Class 12 with PCB. Min 17 years at admission.', 'https://neet.nta.nic.in', 'https://neet.nta.nic.in', 'upcoming', 'High', ARRAY['Level: UG', 'Schedule: Once a year — May', 'NCERT Class 11 & 12 PCB']::text[]),
  ('cuet-ug', 'CUET UG', 'CUET UG', 'NTA', 'Engineering', 'Common entrance for Central Universities (DU, JNU, BHU…).', 'Class 12 pass.', 'https://cuet.nta.nic.in', 'https://cuet.nta.nic.in', 'upcoming', 'High', ARRAY['Level: UG', 'Schedule: May–June', 'NCERT Class 12']::text[]),
  ('mht-cet', 'MHT CET', 'MHT CET', 'Other', 'Engineering', 'Entrance for engineering, pharmacy and agriculture colleges in Maharashtra.', 'Class 12 PCM / PCB.', 'https://cetcell.mahacet.org', 'https://cetcell.mahacet.org', 'upcoming', 'Medium', ARRAY['Level: UG', 'Schedule: April–May', 'Maharashtra State Board 11 & 12']::text[]),
  ('upsc-cse', 'UPSC Civil Services', 'UPSC Civil Services', 'UPSC', 'Government', 'Selects IAS, IPS, IFS and other Group A officers.', 'Graduation in any stream. Age 21–32 (relaxations apply).', 'https://upsc.gov.in', 'https://upsc.gov.in', 'upcoming', 'High', ARRAY['Level: Govt', 'Schedule: Prelims: May / June', 'GS I–IV', 'Optional subject', 'Essay', 'Current affairs']::text[]),
  ('ssc-cgl', 'SSC CGL', 'SSC CGL', 'Other', 'Government', 'Recruits Group B/C officers to central ministries.', 'Bachelor''s degree. Age 18–32.', 'https://ssc.nic.in', 'https://ssc.nic.in', 'upcoming', 'Medium', ARRAY['Level: Govt', 'Schedule: Notification: usually April', 'Quant', 'English', 'Reasoning', 'GK']::text[]),
  ('cat', 'CAT', 'CAT', 'Other', 'Management', 'Gateway to IIMs and most top MBA programmes in India.', 'Bachelor''s with ≥50% (45% reserved).', 'https://iimcat.ac.in', 'https://iimcat.ac.in', 'upcoming', 'Medium', ARRAY['Level: PG', 'Schedule: November', 'Quant', 'Verbal & RC', 'Data Interpretation & LR']::text[]),
  ('gate', 'GATE', 'GATE', 'Other', 'Engineering', 'Entry to M.Tech at IITs/NITs and PSU jobs.', 'Final-year UG or postgraduate.', 'https://gate.iitm.ac.in', 'https://gate.iitm.ac.in', 'upcoming', 'Medium', ARRAY['Level: PG', 'Schedule: February', 'Engineering / Science subject', 'Aptitude']::text[]),
  ('clat', 'CLAT', 'CLAT', 'Other', 'Law', 'Entrance for India''s 24 National Law Universities (NLUs).', 'Class 12 pass.', 'https://consortiumofnlus.ac.in', 'https://consortiumofnlus.ac.in', 'upcoming', 'Medium', ARRAY['Level: UG', 'Schedule: December', 'Reading comprehension', 'Legal aptitude', 'Logical reasoning']::text[])
ON CONFLICT (slug) DO NOTHING;

-- Additional exam seed

INSERT INTO public.exams_live (slug, name, short_name, board, category, description, eligibility, official_url, apply_url, status, priority, tags)
VALUES
  ('jee-main', 'JEE Main', 'JEE Main', 'NTA', 'Engineering', 'Gateway to NITs, IIITs and a qualifier for JEE Advanced (IITs).', 'Class 12 with PCM, no age limit.', 'https://jeemain.nta.nic.in', 'https://jeemain.nta.nic.in', 'upcoming', 'High', ARRAY['Level: UG', 'Schedule: Twice a year — January & April', 'Class 11 & 12 NCERT', 'PCM']::text[]),
  ('jee-advanced', 'JEE Advanced', 'JEE Advanced', 'Other', 'Engineering', 'Gateway to all IITs in India.', 'Top ~2.5L JEE Main scorers; max 2 attempts in consecutive years.', 'https://jeeadv.ac.in', 'https://jeeadv.ac.in', 'upcoming', 'Medium', ARRAY['Level: UG', 'Schedule: Usually in May–June', 'Class 11 & 12', 'Beyond NCERT depth']::text[]),
  ('neet-ug', 'NEET UG', 'NEET UG', 'NTA', 'Medical', 'Single entrance for MBBS / BDS across India.', 'Class 12 with PCB. Min 17 years at admission.', 'https://neet.nta.nic.in', 'https://neet.nta.nic.in', 'upcoming', 'High', ARRAY['Level: UG', 'Schedule: Once a year — May', 'NCERT Class 11 & 12 PCB']::text[]),
  ('cuet-ug', 'CUET UG', 'CUET UG', 'NTA', 'Engineering', 'Common entrance for Central Universities (DU, JNU, BHU…).', 'Class 12 pass.', 'https://cuet.nta.nic.in', 'https://cuet.nta.nic.in', 'upcoming', 'High', ARRAY['Level: UG', 'Schedule: May–June', 'NCERT Class 12']::text[]),
  ('mht-cet', 'MHT CET', 'MHT CET', 'Other', 'Engineering', 'Entrance for engineering, pharmacy and agriculture colleges in Maharashtra.', 'Class 12 PCM / PCB.', 'https://cetcell.mahacet.org', 'https://cetcell.mahacet.org', 'upcoming', 'Medium', ARRAY['Level: UG', 'Schedule: April–May', 'Maharashtra State Board 11 & 12']::text[]),
  ('upsc-cse', 'UPSC Civil Services', 'UPSC Civil Services', 'UPSC', 'Government', 'Selects IAS, IPS, IFS and other Group A officers.', 'Graduation in any stream. Age 21–32 (relaxations apply).', 'https://upsc.gov.in', 'https://upsc.gov.in', 'upcoming', 'High', ARRAY['Level: Govt', 'Schedule: Prelims: May / June', 'GS I–IV', 'Optional subject', 'Essay', 'Current affairs']::text[]),
  ('ssc-cgl', 'SSC CGL', 'SSC CGL', 'Other', 'Government', 'Recruits Group B/C officers to central ministries.', 'Bachelor''s degree. Age 18–32.', 'https://ssc.nic.in', 'https://ssc.nic.in', 'upcoming', 'Medium', ARRAY['Level: Govt', 'Schedule: Notification: usually April', 'Quant', 'English', 'Reasoning', 'GK']::text[]),
  ('cat', 'CAT', 'CAT', 'Other', 'Management', 'Gateway to IIMs and most top MBA programmes in India.', 'Bachelor''s with ≥50% (45% reserved).', 'https://iimcat.ac.in', 'https://iimcat.ac.in', 'upcoming', 'Medium', ARRAY['Level: PG', 'Schedule: November', 'Quant', 'Verbal & RC', 'Data Interpretation & LR']::text[]),
  ('gate', 'GATE', 'GATE', 'Other', 'Engineering', 'Entry to M.Tech at IITs/NITs and PSU jobs.', 'Final-year UG or postgraduate.', 'https://gate.iitm.ac.in', 'https://gate.iitm.ac.in', 'upcoming', 'Medium', ARRAY['Level: PG', 'Schedule: February', 'Engineering / Science subject', 'Aptitude']::text[]),
  ('clat', 'CLAT', 'CLAT', 'Other', 'Law', 'Entrance for India''s 24 National Law Universities (NLUs).', 'Class 12 pass.', 'https://consortiumofnlus.ac.in', 'https://consortiumofnlus.ac.in', 'upcoming', 'Medium', ARRAY['Level: UG', 'Schedule: December', 'Reading comprehension', 'Legal aptitude', 'Logical reasoning']::text[])
ON CONFLICT (slug) DO NOTHING;

-- Current scholarship directory schema, access policies, and live listings

-- CareerPath India: live scholarship directory
-- Source and availability checked against NSP AY 2026-27 on 2026-10-22:
-- https://scholarships.gov.in/iver/All-Scholarships
-- Listings below are active on NSP with student application deadlines of
-- 2026-10-31. Amounts are left NULL rather than guessing award values.

CREATE TABLE IF NOT EXISTS public.scholarships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  provider text,
  category text,
  sector text NOT NULL DEFAULT 'government',
  amount_inr text,
  eligibility text,
  class_level text,
  state text,
  deadline date,
  apply_url text,
  description text,
  tags text[] NOT NULL DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Fill optional columns when a partially-created table already exists.
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS provider text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS category text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS sector text NOT NULL DEFAULT 'government';
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS amount_inr text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS eligibility text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS class_level text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS state text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS deadline date;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS apply_url text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS description text;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS tags text[] NOT NULL DEFAULT '{}';
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS is_active boolean NOT NULL DEFAULT true;
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE public.scholarships ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.scholarships TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.scholarships TO authenticated;
GRANT ALL ON public.scholarships TO service_role;

ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone views active scholarships" ON public.scholarships;
CREATE POLICY "Anyone views active scholarships"
  ON public.scholarships FOR SELECT TO anon, authenticated
  USING (is_active = true);

-- Add admin write access only when the app's established has_role helper exists.
DROP POLICY IF EXISTS "Admins manage scholarships" ON public.scholarships;
DO $$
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
    EXECUTE $policy$
      CREATE POLICY "Admins manage scholarships"
      ON public.scholarships FOR ALL TO authenticated
      USING (public.has_role(auth.uid(), 'admin'::public.app_role))
      WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role))
    $policy$;
  END IF;
END
$$;

CREATE OR REPLACE FUNCTION public.set_scholarships_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_scholarships_updated ON public.scholarships;
CREATE TRIGGER trg_scholarships_updated
  BEFORE UPDATE ON public.scholarships
  FOR EACH ROW EXECUTE FUNCTION public.set_scholarships_updated_at();

CREATE INDEX IF NOT EXISTS ix_scholarships_deadline ON public.scholarships(deadline);
CREATE INDEX IF NOT EXISTS ix_scholarships_active ON public.scholarships(is_active);

-- Retire the old sample rows, whose dates, award amounts, or eligibility were
-- placeholders. This only changes these known sample slugs.
UPDATE public.scholarships
SET is_active = false
WHERE slug IN (
  'nsp-pre-matric', 'nsp-post-matric', 'inspire-scholarship', 'pmss',
  'reliance-foundation-ug', 'kishore-vaigyanik', 'cbse-single-girl',
  'tata-scholarship-cornell', 'aicte-pragati', 'aicte-saksham',
  'sitaram-jindal', 'go-clean-scholarship', 'legrand-empowering',
  'vidyasaarathi', 'ongc-scholarship'
);

INSERT INTO public.scholarships
  (slug, name, provider, category, sector, amount_inr, eligibility,
   class_level, state, deadline, apply_url, description, tags, is_active)
VALUES
  ('pm-scholarship-state-police-2026',
   'Prime Minister''s Scholarship Scheme for Wards of States/UTs Police Personnel Martyred During Terror/Naxal Attacks',
   'Ministry of Home Affairs · National Scholarship Portal', 'Terror/Naxal-affected police families · merit', 'government', NULL,
   'For the applicant group stated in the official scheme notice. Verify the current specifications.',
   'Higher education', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 application window is listed as open on NSP. One Time Registration (OTR) is required.', ARRAY['NSP','2026-27','merit'], true),
  ('pm-scholarship-capf-ar-2026',
   'Prime Minister''s Scholarship Scheme for CAPFs and Assam Rifles',
   'Ministry of Home Affairs · National Scholarship Portal', 'CAPF and Assam Rifles families · merit', 'government', NULL,
   'For the applicant group stated in the official scheme notice. Verify the current specifications.',
   'Higher education', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 application window is listed as open on NSP. One Time Registration (OTR) is required.', ARRAY['NSP','2026-27','merit'], true),
  ('aicte-swanath-degree-2026',
   'AICTE Swanath Scholarship Scheme — Technical Degree',
   'All India Council for Technical Education · NSP', 'Technical education · welfare', 'government', NULL,
   'Check the current AICTE scheme specifications for the eligible applicant group.',
   'Technical degree', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','AICTE'], true),
  ('pm-usp-jk-ladakh-renewal-2026',
   'PM-USP Special Scholarship Scheme for Jammu, Kashmir and Ladakh — Renewal',
   'All India Council for Technical Education · NSP', 'Jammu, Kashmir and Ladakh · renewal', 'government', NULL,
   'Renewal applications only for eligible continuing beneficiaries; verify official conditions.',
   'Higher education · renewal', 'Jammu, Kashmir and Ladakh', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'NSP lists the AY 2026–27 renewal window as open. This is a renewal listing, not a fresh-application claim.', ARRAY['NSP','2026-27','renewal'], true),
  ('aicte-pragati-degree-2026',
   'AICTE Pragati Scholarship for Girl Students — Technical Degree',
   'All India Council for Technical Education · NSP', 'Girls in technical education', 'government', NULL,
   'Check the current AICTE scheme specifications for applicant eligibility.',
   'Technical degree', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','AICTE'], true),
  ('aicte-pragati-diploma-2026',
   'AICTE Pragati Scholarship for Girl Students — Technical Diploma',
   'All India Council for Technical Education · NSP', 'Girls in technical education', 'government', NULL,
   'Check the current AICTE scheme specifications for applicant eligibility.',
   'Technical diploma', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','AICTE'], true),
  ('aicte-saksham-diploma-2026',
   'AICTE Saksham Scholarship for Specially Abled Students — Technical Diploma',
   'All India Council for Technical Education · NSP', 'Students with disabilities · technical education', 'government', NULL,
   'Check the current AICTE scheme specifications for applicant eligibility.',
   'Technical diploma', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 welfare scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','AICTE'], true),
  ('aicte-saksham-degree-2026',
   'AICTE Saksham Scholarship for Specially Abled Students — Technical Degree',
   'All India Council for Technical Education · NSP', 'Students with disabilities · technical education', 'government', NULL,
   'Check the current AICTE scheme specifications for applicant eligibility.',
   'Technical degree', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 welfare scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','AICTE'], true),
  ('aicte-swanath-diploma-2026',
   'AICTE Swanath Scholarship Scheme — Technical Diploma',
   'All India Council for Technical Education · NSP', 'Technical education · welfare', 'government', NULL,
   'Check the current AICTE scheme specifications for the eligible applicant group.',
   'Technical diploma', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','AICTE'], true),
  ('ugc-postgraduate-2026',
   'National Scholarship for Post Graduate Studies',
   'University Grants Commission · NSP', 'Postgraduate', 'government', NULL,
   'Check the UGC scheme specifications for current eligibility and course conditions.',
   'Postgraduate', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 UGC scheme is listed as open on NSP. One Time Registration (OTR) is required.', ARRAY['NSP','2026-27','UGC'], true),
  ('ishan-uday-2026',
   'Ishan Uday Special Scholarship Scheme for the North Eastern Region',
   'University Grants Commission · NSP', 'North Eastern Region', 'government', NULL,
   'Check the UGC scheme specifications for current domicile, course and applicant conditions.',
   'Undergraduate', 'North Eastern Region', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 UGC scheme is listed as open on NSP. One Time Registration (OTR) is required.', ARRAY['NSP','2026-27','UGC'], true),
  ('beedi-cine-post-matric-2026',
   'Education Assistance for Wards of Beedi, Cine, IOMC and LSDM Workers — Post-Matric',
   'Ministry of Labour and Employment · NSP', 'Workers'' families · post-matric', 'government', NULL,
   'Check the ministry scheme specifications for eligible worker categories and student conditions.',
   'Post-matric', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 welfare scheme is listed as open on NSP. Confirm eligible worker categories in the official notice.', ARRAY['NSP','2026-27','Labour'], true),
  ('beedi-cine-pre-matric-2026',
   'Education Assistance for Wards of Beedi, Cine, IOMC and LSDM Workers — Pre-Matric',
   'Ministry of Labour and Employment · NSP', 'Workers'' families · pre-matric', 'government', NULL,
   'Check the ministry scheme specifications for eligible worker categories and student conditions.',
   'Pre-matric', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 welfare scheme is listed as open on NSP. Confirm eligible worker categories in the official notice.', ARRAY['NSP','2026-27','Labour'], true),
  ('pm-yasasvi-school-renewal-2026',
   'PM YASASVI Top Class Education in Schools — Renewal',
   'Department of Social Justice and Empowerment · NSP', 'OBC, EBC and DNT · renewal', 'government', NULL,
   'Renewal applications only for eligible continuing beneficiaries; verify official conditions.',
   'School · renewal', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'NSP lists the AY 2026–27 renewal window as open. This is a renewal listing, not a fresh-application claim.', ARRAY['NSP','2026-27','renewal'], true),
  ('pm-yasasvi-college-2026',
   'PM YASASVI Top Class Education in College for OBC, EBC and DNT Students',
   'Department of Social Justice and Empowerment · NSP', 'OBC, EBC and DNT · college', 'government', NULL,
   'Check the official PM YASASVI specifications for category, institution and income conditions.',
   'College', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility and institution rules in the official notice.', ARRAY['NSP','2026-27','PM-YASASVI'], true),
  ('national-renewable-energy-fellowship-2026',
   'National Renewable Energy Fellowship Scheme',
   'Ministry of New and Renewable Energy · NSP', 'Renewable energy', 'government', NULL,
   'Check the official scheme specifications for course and applicant eligibility.',
   'Higher education', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','MNRE'], true),
  ('isi-kolkata-stipend-2026',
   'Stipend Scheme for Undergraduate and Postgraduate Studies at Indian Statistical Institute, Kolkata',
   'Ministry of Statistics and Programme Implementation · NSP', 'ISI Kolkata', 'government', NULL,
   'Check the official scheme specifications and ISI course requirements.',
   'Undergraduate and postgraduate', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','ISI'], true),
  ('icar-nts-ug-2026',
   'ICAR National Talent Scholarship — Undergraduate',
   'Indian Council of Agricultural Research · NSP', 'Agriculture · undergraduate', 'government', NULL,
   'Check the ICAR scheme specifications for eligible programmes and applicant conditions.',
   'Undergraduate', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','ICAR'], true),
  ('icar-pgs-2026',
   'ICAR Post Graduate Scholarship',
   'Indian Council of Agricultural Research · NSP', 'Agriculture · postgraduate', 'government', NULL,
   'Check the ICAR scheme specifications for eligible programmes and applicant conditions.',
   'Postgraduate', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','ICAR'], true),
  ('icar-nts-pg-2026',
   'ICAR National Talent Scholarship — Postgraduate',
   'Indian Council of Agricultural Research · NSP', 'Agriculture · postgraduate', 'government', NULL,
   'Check the ICAR scheme specifications for eligible programmes and applicant conditions.',
   'Postgraduate', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','ICAR'], true),
  ('icar-jrf-srf-2026',
   'ICAR Junior and Senior Research Fellowships',
   'Indian Council of Agricultural Research · NSP', 'Agriculture · research', 'government', NULL,
   'Check the ICAR scheme specifications for eligible research programmes and applicant conditions.',
   'Research', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','ICAR'], true),
  ('top-class-sc-students-2026',
   'Central Sector Scholarship for Top Class Education for SC Students',
   'Department of Social Justice and Empowerment · NSP', 'Scheduled Caste · higher education', 'government', NULL,
   'Check the official scheme specifications for category, institution and income conditions.',
   'Higher education', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scheme is listed as open on NSP. Confirm eligibility and institution rules in the official notice.', ARRAY['NSP','2026-27','SC'], true),
  ('free-coaching-sc-obc-pmcares-2026',
   'Free Coaching for SC, OBC and PM CARES Children Scheme Beneficiaries',
   'Department of Social Justice and Empowerment · NSP', 'SC, OBC and PM CARES beneficiaries', 'government', NULL,
   'Check the official scheme specifications for category and applicant conditions.',
   'Coaching support', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 application window is listed as open on NSP. This is coaching assistance, not a cash award listing.', ARRAY['NSP','2026-27','coaching'], true),
  ('disability-pre-matric-2026',
   'Pre-Matric Scholarship for Students with Disabilities',
   'Department of Empowerment of Persons with Disabilities · NSP', 'Students with disabilities · pre-matric', 'government', NULL,
   'Check the official scheme specifications for disability, class and income conditions.',
   'Pre-matric', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 welfare scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','disability'], true),
  ('disability-post-matric-2026',
   'Post-Matric Scholarship for Students with Disabilities',
   'Department of Empowerment of Persons with Disabilities · NSP', 'Students with disabilities · post-matric', 'government', NULL,
   'Check the official scheme specifications for disability, course and income conditions.',
   'Post-matric', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 welfare scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','disability'], true),
  ('disability-top-class-2026',
   'Scholarship for Top Class Education for Students with Disabilities',
   'Department of Empowerment of Persons with Disabilities · NSP', 'Students with disabilities · higher education', 'government', NULL,
   'Check the official scheme specifications for disability, institution and income conditions.',
   'Higher education', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 welfare scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','disability'], true),
  ('nmms-2026',
   'National Means Cum Merit Scholarship',
   'Department of School Education and Literacy · NSP', 'School students · merit', 'government', NULL,
   'Check the official scheme specifications for class, merit and income conditions.',
   'School', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 application window is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','school'], true),
  ('pm-usp-csss-renewal-2026',
   'PM-USP Central Sector Scholarship for College and University Students — Renewal',
   'Department of Higher Education · NSP', 'College and university · renewal', 'government', NULL,
   'Renewal applications only for eligible continuing beneficiaries; verify official conditions.',
   'College and university · renewal', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'NSP lists the AY 2026–27 renewal window as open. This is a renewal listing, not a fresh-application claim.', ARRAY['NSP','2026-27','renewal'], true),
  ('st-top-class-higher-education-2026',
   'National Fellowship and Scholarship for Higher Education of ST Students',
   'Ministry of Tribal Affairs · NSP', 'Scheduled Tribe · higher education', 'government', NULL,
   'Check the official scheme specifications for category, institution and course conditions.',
   'Higher education', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 scholarship scheme is listed as open on NSP. Confirm eligibility in the official notice.', ARRAY['NSP','2026-27','ST'], true),
  ('nec-merit-renewal-2026',
   'NEC Merit Scholarship for Higher Professional Courses — Renewal',
   'North Eastern Council · NSP', 'North Eastern Region · renewal', 'government', NULL,
   'Renewal applications only for eligible continuing beneficiaries; verify official conditions.',
   'Higher professional courses · renewal', 'North Eastern Region', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'NSP lists the AY 2026–27 renewal window as open. This is a renewal listing, not a fresh-application claim.', ARRAY['NSP','2026-27','renewal'], true),
  ('pm-scholarship-railways-2026',
   'Prime Minister''s Scholarship Scheme for Ministry of Railways',
   'Ministry of Railways · NSP', 'Railway families · merit', 'government', NULL,
   'Check the official scheme specifications for the eligible applicant group and course conditions.',
   'Higher education', 'All India', DATE '2026-10-31', 'https://scholarships.gov.in/iver/All-Scholarships',
   'AY 2026–27 application window is listed as open on NSP. One Time Registration (OTR) is required.', ARRAY['NSP','2026-27','Railways'], true)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  provider = EXCLUDED.provider,
  category = EXCLUDED.category,
  sector = EXCLUDED.sector,
  amount_inr = EXCLUDED.amount_inr,
  eligibility = EXCLUDED.eligibility,
  class_level = EXCLUDED.class_level,
  state = EXCLUDED.state,
  deadline = EXCLUDED.deadline,
  apply_url = EXCLUDED.apply_url,
  description = EXCLUDED.description,
  tags = EXCLUDED.tags,
  is_active = EXCLUDED.is_active,
  updated_at = now();

-- Enable Supabase Realtime for administrator edits where the publication exists.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime')
     AND NOT EXISTS (
       SELECT 1 FROM pg_publication_tables
       WHERE pubname = 'supabase_realtime'
         AND schemaname = 'public'
         AND tablename = 'scholarships'
     ) THEN
    EXECUTE 'ALTER PUBLICATION supabase_realtime ADD TABLE public.scholarships';
  END IF;
END
$$;

NOTIFY pgrst, 'reload schema';

COMMIT;
