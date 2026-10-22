-- CareerPath India: live scholarship directory
-- Source and availability checked against NSP AY 2026-27 on 2026-10-22:
-- https://scholarships.gov.in/iver/All-Scholarships
-- Listings below are active on NSP with student application deadlines of
-- 2026-10-31. Amounts are left NULL rather than guessing award values.

BEGIN;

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
