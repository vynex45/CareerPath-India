
-- SCHOLARSHIPS
CREATE TABLE public.scholarships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  provider text,
  category text,
  sector text DEFAULT 'government',
  amount_inr text,
  eligibility text,
  class_level text,
  state text,
  deadline date,
  apply_url text,
  description text,
  tags text[] DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.scholarships TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scholarships TO authenticated;
GRANT ALL ON public.scholarships TO service_role;
ALTER TABLE public.scholarships ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone views active scholarships" ON public.scholarships FOR SELECT USING (is_active = true);
CREATE POLICY "Admins manage scholarships" ON public.scholarships FOR ALL USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_scholarships_updated BEFORE UPDATE ON public.scholarships FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE INDEX ix_scholarships_deadline ON public.scholarships(deadline);
CREATE INDEX ix_scholarships_active ON public.scholarships(is_active);

-- GOVT JOBS
CREATE TABLE public.govt_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  organization text,
  category text,
  vacancies integer,
  qualification text,
  age_limit text,
  salary_range text,
  location text,
  apply_url text,
  notification_date date,
  last_date date,
  exam_date date,
  description text,
  tags text[] DEFAULT '{}',
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.govt_jobs TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.govt_jobs TO authenticated;
GRANT ALL ON public.govt_jobs TO service_role;
ALTER TABLE public.govt_jobs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone views active jobs" ON public.govt_jobs FOR SELECT USING (is_active = true);
CREATE POLICY "Admins manage jobs" ON public.govt_jobs FOR ALL USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER trg_govt_jobs_updated BEFORE UPDATE ON public.govt_jobs FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE INDEX ix_govt_jobs_last_date ON public.govt_jobs(last_date);

-- STUDY TASKS (planner)
CREATE TABLE public.study_tasks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  notes text,
  due_date date,
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.study_tasks TO authenticated;
GRANT ALL ON public.study_tasks TO service_role;
ALTER TABLE public.study_tasks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own tasks" ON public.study_tasks FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_study_tasks_updated BEFORE UPDATE ON public.study_tasks FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE INDEX ix_study_tasks_user ON public.study_tasks(user_id, done, due_date);

-- Seed a handful of scholarships and jobs so the pages aren't empty
INSERT INTO public.scholarships (slug, name, provider, category, sector, amount_inr, eligibility, class_level, state, deadline, apply_url, description) VALUES
('nsp-pre-matric', 'NSP Pre-Matric Scholarship', 'Ministry of Minority Affairs', 'Minority', 'government', 'Up to ₹10,650/yr', 'Class 1-10, minority community, family income < ₹1L', 'Class 1-10', 'All India', (now() + interval '60 days')::date, 'https://scholarships.gov.in', 'Central government scholarship for minority students in pre-matric classes.'),
('nsp-post-matric', 'NSP Post-Matric Scholarship', 'Ministry of Minority Affairs', 'Minority', 'government', 'Up to ₹20,000/yr', 'Class 11-PhD, minority community, family income < ₹2L', 'Class 11+', 'All India', (now() + interval '90 days')::date, 'https://scholarships.gov.in', 'Post-matric scholarship for minority students.'),
('inspire-scholarship', 'INSPIRE Scholarship (SHE)', 'DST, Govt. of India', 'Science', 'government', '₹80,000/yr', 'Top 1% in Class 12, pursuing B.Sc/Int. M.Sc in natural sciences', 'UG', 'All India', (now() + interval '120 days')::date, 'https://online-inspire.gov.in', '10,000 scholarships every year to attract talent to basic sciences.'),
('pmss', 'Prime Ministers Scholarship Scheme', 'Ministry of Defence', 'Defence', 'government', '₹2,500-3,000/month', 'Wards of ex-servicemen/serving personnel below Havildar rank', 'UG', 'All India', (now() + interval '45 days')::date, 'https://ksb.gov.in', 'Financial support for higher education of dependents of defence personnel.'),
('reliance-foundation-ug', 'Reliance Foundation UG Scholarship', 'Reliance Foundation', 'Merit-cum-Means', 'private', 'Up to ₹2,00,000', 'Class 12 pass with 60%+, family income < ₹15L', 'UG', 'All India', (now() + interval '30 days')::date, 'https://www.reliancefoundation.org', '5000 UG scholarships annually across all streams.'),
('kishore-vaigyanik', 'KVPY-like Fellowship', 'IISc/IISER', 'Science', 'government', '₹5,000-7,000/month', 'Class 11-12, B.Sc students with aptitude for research', 'UG', 'All India', (now() + interval '75 days')::date, 'https://iisc.ac.in', 'Encourages students to pursue research careers in science.'),
('cbse-single-girl', 'CBSE Merit Scholarship - Single Girl Child', 'CBSE', 'Girls', 'government', '₹500/month', 'Class 11-12, only girl child, min 60% in Class 10', 'Class 11-12', 'All India', (now() + interval '50 days')::date, 'https://cbse.gov.in', 'Recognition and encouragement for meritorious single girl students.'),
('tata-scholarship-cornell', 'Tata Scholarship for Cornell University', 'Tata Trusts', 'International', 'private', 'Full tuition + stipend', 'Admission to Cornell UG, Indian citizen, financial need', 'UG', 'All India', (now() + interval '180 days')::date, 'https://admissions.cornell.edu', 'Full-need scholarship for Indian students at Cornell.'),
('aicte-pragati', 'AICTE Pragati Scholarship for Girls', 'AICTE', 'Girls', 'government', '₹50,000/yr', 'Girl students in AICTE approved institutions, family income < ₹8L', 'UG/Diploma', 'All India', (now() + interval '65 days')::date, 'https://aicte-india.org', '5000 scholarships to encourage technical education for girls.'),
('aicte-saksham', 'AICTE Saksham Scholarship', 'AICTE', 'Differently Abled', 'government', '₹50,000/yr', 'Differently abled students in AICTE institutions, income < ₹8L', 'UG/Diploma', 'All India', (now() + interval '65 days')::date, 'https://aicte-india.org', 'Support for differently-abled students in technical education.'),
('sitaram-jindal', 'Sitaram Jindal Foundation Scholarship', 'Sitaram Jindal Foundation', 'Merit-cum-Means', 'private', '₹500-3,200/month', 'Class 11 to PG, meritorious students from low-income families', 'Class 11+', 'All India', (now() + interval '40 days')::date, 'https://sitaramjindalfoundation.org', 'Monthly financial assistance for meritorious needy students.'),
('go-clean-scholarship', 'HDFC Bank Parivartan ECSS', 'HDFC Bank', 'Merit-cum-Means', 'private', 'Up to ₹75,000', 'Class 1-PG affected by adverse socio-economic conditions', 'Class 1+', 'All India', (now() + interval '35 days')::date, 'https://buddy4study.com', 'Educational Crisis Scholarship Support Programme.'),
('legrand-empowering', 'Legrand Empowering Scholarship', 'Legrand India', 'Girls', 'private', '₹25,000', 'Girl students in Class 11-12 or ITI/Diploma, income < ₹6L', 'Class 11+', 'All India', (now() + interval '55 days')::date, 'https://buddy4study.com', 'Encouraging girls in STEM/technical fields.'),
('vidyasaarathi', 'Vidyasaarathi Scholarships', 'NSDL', 'Merit-cum-Means', 'private', 'Varies', 'Various eligibility across 100+ scholarships', 'All', 'All India', (now() + interval '70 days')::date, 'https://www.vidyasaarathi.co.in', 'Portal aggregating 100+ private scholarships.'),
('ongc-scholarship', 'ONGC Scholarship for Meritorious Students', 'ONGC', 'Merit-cum-Means', 'government', '₹48,000/yr', 'SC/ST/OBC students in Engg/MBA/Geology/Geophysics', 'UG/PG', 'All India', (now() + interval '85 days')::date, 'https://ongcindia.com', '2000 scholarships for meritorious SC/ST/OBC students.');

INSERT INTO public.govt_jobs (slug, title, organization, category, vacancies, qualification, age_limit, salary_range, location, apply_url, notification_date, last_date, exam_date, description) VALUES
('upsc-cse-2026', 'UPSC Civil Services Examination 2026', 'UPSC', 'Civil Services', 1000, 'Graduate in any discipline', '21-32 years', '₹56,100 - ₹2,50,000', 'All India', 'https://upsc.gov.in', (now() - interval '15 days')::date, (now() + interval '20 days')::date, (now() + interval '90 days')::date, 'Recruitment for IAS, IPS, IFS and other Group A/B services.'),
('ssc-cgl-2026', 'SSC CGL 2026', 'Staff Selection Commission', 'SSC', 17727, 'Graduate in any discipline', '18-32 years', '₹25,500 - ₹1,51,100', 'All India', 'https://ssc.nic.in', (now() - interval '10 days')::date, (now() + interval '25 days')::date, (now() + interval '80 days')::date, 'Combined Graduate Level exam for various Group B and C posts.'),
('ssc-chsl-2026', 'SSC CHSL 2026', 'Staff Selection Commission', 'SSC', 3712, 'Class 12 pass', '18-27 years', '₹19,900 - ₹81,100', 'All India', 'https://ssc.nic.in', (now() - interval '5 days')::date, (now() + interval '30 days')::date, (now() + interval '100 days')::date, 'Combined Higher Secondary Level exam for LDC, JSA, DEO posts.'),
('ibps-po-2026', 'IBPS PO XV 2026', 'IBPS', 'Banking', 4455, 'Graduate in any discipline', '20-30 years', '₹36,000 - ₹63,840', 'All India', 'https://ibps.in', (now() - interval '20 days')::date, (now() + interval '15 days')::date, (now() + interval '75 days')::date, 'Probationary Officer recruitment in public sector banks.'),
('ibps-clerk-2026', 'IBPS Clerk 2026', 'IBPS', 'Banking', 6035, 'Graduate in any discipline', '20-28 years', '₹19,900 - ₹47,920', 'All India', 'https://ibps.in', (now() - interval '18 days')::date, (now() + interval '18 days')::date, (now() + interval '85 days')::date, 'Clerical Cadre recruitment across 11 public sector banks.'),
('sbi-po-2026', 'SBI PO 2026', 'State Bank of India', 'Banking', 2000, 'Graduate in any discipline', '21-30 years', '₹41,960 - ₹63,840', 'All India', 'https://sbi.co.in/careers', (now() - interval '12 days')::date, (now() + interval '22 days')::date, (now() + interval '70 days')::date, 'Probationary Officer recruitment in SBI.'),
('rrb-ntpc-2026', 'RRB NTPC 2026', 'Railway Recruitment Board', 'Railway', 35208, 'Class 12/Graduate depending on post', '18-33 years', '₹19,900 - ₹35,400', 'All India', 'https://rrbcdg.gov.in', (now() - interval '25 days')::date, (now() + interval '10 days')::date, (now() + interval '95 days')::date, 'Non-Technical Popular Categories in Indian Railways.'),
('rrb-group-d-2026', 'RRB Group D 2026', 'Railway Recruitment Board', 'Railway', 103769, 'Class 10 / ITI', '18-33 years', '₹18,000 - ₹56,900', 'All India', 'https://rrbcdg.gov.in', (now() - interval '22 days')::date, (now() + interval '13 days')::date, (now() + interval '110 days')::date, 'Group D posts in Indian Railways.'),
('nda-i-2026', 'NDA & NA (I) 2026', 'UPSC', 'Defence', 400, 'Class 12 pass (PCM for Air Force/Navy)', '16.5-19.5 years', '₹56,100 (as Lt.)', 'All India', 'https://upsc.gov.in', (now() - interval '8 days')::date, (now() + interval '27 days')::date, (now() + interval '65 days')::date, 'National Defence Academy entrance for Army, Navy, Air Force.'),
('cds-i-2026', 'CDS (I) 2026', 'UPSC', 'Defence', 350, 'Graduate; Engg for IMA/AFA', '19-25 years', '₹56,100 (as Lt.)', 'All India', 'https://upsc.gov.in', (now() - interval '6 days')::date, (now() + interval '29 days')::date, (now() + interval '60 days')::date, 'Combined Defence Services for IMA, INA, AFA, OTA.'),
('ctet-jul-2026', 'CTET July 2026', 'CBSE', 'Teaching', 0, 'B.Ed with 50%+ in graduation', 'No upper limit', 'Eligibility test', 'All India', 'https://ctet.nic.in', (now() - interval '3 days')::date, (now() + interval '32 days')::date, (now() + interval '90 days')::date, 'Central Teacher Eligibility Test for primary/upper primary teachers.'),
('drdo-ceptam-2026', 'DRDO CEPTAM 2026', 'DRDO', 'PSU', 1900, 'Diploma/BE/BTech in relevant discipline', '18-28 years', '₹35,400 - ₹1,12,400', 'All India', 'https://drdo.gov.in', (now() - interval '14 days')::date, (now() + interval '21 days')::date, (now() + interval '78 days')::date, 'Centre for Personnel Talent Management recruitment.'),
('isro-scientist-2026', 'ISRO Scientist/Engineer 2026', 'ISRO', 'PSU', 300, 'BE/BTech with 65%+ in Mechanical/Electronics/CS', '18-28 years', '₹56,100 - ₹1,77,500', 'All India', 'https://isro.gov.in', (now() - interval '17 days')::date, (now() + interval '17 days')::date, (now() + interval '82 days')::date, 'Scientist/Engineer SC recruitment in ISRO centres.'),
('indian-army-tgc-2026', 'Indian Army TGC 145', 'Indian Army', 'Defence', 40, 'BE/BTech in engineering', '20-27 years', '₹56,100 (as Lt.)', 'All India', 'https://joinindianarmy.nic.in', (now() - interval '9 days')::date, (now() + interval '26 days')::date, NULL, 'Technical Graduate Course for permanent commission in Army.'),
('sail-mt-2026', 'SAIL MT (Technical) 2026', 'SAIL', 'PSU', 400, 'BE/BTech + GATE score', '18-28 years', '₹50,000 - ₹1,60,000', 'All India', 'https://sail.co.in', (now() - interval '11 days')::date, (now() + interval '24 days')::date, NULL, 'Management Trainee (Technical) recruitment through GATE.');
