-- State/Category Personalization, Import-Ready Cutoffs, Deadlines & WhatsApp Alert Subscriptions
BEGIN;

-- 1. User personalization columns on profiles (non-breaking, nullable/defaulted)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS preferred_state text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS quota_preference text NOT NULL DEFAULT 'home-state',
  ADD COLUMN IF NOT EXISTS reservation_category text NOT NULL DEFAULT 'general',
  ADD COLUMN IF NOT EXISTS is_pwd boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS income_bracket text NOT NULL DEFAULT 'all';

-- 2. Structured College Cutoffs table (import-ready for real CSV/JSON JoSAA/MCC/CET data)
CREATE TABLE IF NOT EXISTS public.college_cutoffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  college_slug text NOT NULL,
  program text NOT NULL,
  exam text NOT NULL,
  year integer NOT NULL,
  round text NOT NULL,
  category text NOT NULL CHECK (category IN ('general', 'obc-ncl', 'ews', 'sc', 'st')),
  pwd boolean NOT NULL DEFAULT false,
  quota text NOT NULL CHECK (quota IN ('home-state', 'all-india')),
  metric_label text NOT NULL DEFAULT 'Closing Rank',
  closing_value text NOT NULL,
  source_url text NOT NULL,
  last_updated date NOT NULL DEFAULT CURRENT_DATE,
  is_sample boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_college_cutoffs_lookup
  ON public.college_cutoffs (college_slug, category, quota, pwd);

ALTER TABLE public.college_cutoffs ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read college cutoffs" ON public.college_cutoffs;
CREATE POLICY "Public can read college cutoffs"
  ON public.college_cutoffs FOR SELECT TO anon, authenticated
  USING (true);

GRANT SELECT ON public.college_cutoffs TO anon, authenticated;
GRANT ALL ON public.college_cutoffs TO service_role;

-- 3. WhatsApp Alert Subscriptions (minimal privacy-first data: phone + preferences + explicit consent)
CREATE TABLE IF NOT EXISTS public.whatsapp_alert_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  phone_e164 text NOT NULL UNIQUE,
  is_verified boolean NOT NULL DEFAULT false,
  consent_given boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  preferred_state text DEFAULT NULL,
  reservation_category text NOT NULL DEFAULT 'general',
  is_pwd boolean NOT NULL DEFAULT false,
  default_offsets integer[] NOT NULL DEFAULT ARRAY[7, 3, 1],
  subscribed boolean NOT NULL DEFAULT true,
  unsubscribed_at timestamptz DEFAULT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.whatsapp_alert_subscriptions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own WhatsApp subscription" ON public.whatsapp_alert_subscriptions;
CREATE POLICY "Users can manage own WhatsApp subscription"
  ON public.whatsapp_alert_subscriptions FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE ON public.whatsapp_alert_subscriptions TO authenticated;
GRANT ALL ON public.whatsapp_alert_subscriptions TO service_role;

-- 4. Short-lived OTP challenges for +91 phone verification
CREATE TABLE IF NOT EXISTS public.whatsapp_otp_challenges (
  phone_e164 text PRIMARY KEY,
  otp_hash text NOT NULL,
  expires_at timestamptz NOT NULL,
  attempts integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.whatsapp_otp_challenges ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.whatsapp_otp_challenges TO service_role;

-- 5. Scheduled Deadline Reminders with strict dedupe_key & retry tracking
CREATE TABLE IF NOT EXISTS public.deadline_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid REFERENCES public.whatsapp_alert_subscriptions(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  phone_e164 text NOT NULL,
  item_id text NOT NULL,
  item_title text NOT NULL,
  item_kind text NOT NULL,
  due_date date NOT NULL,
  offset_days integer NOT NULL CHECK (offset_days IN (7, 3, 1)),
  remind_at timestamptz NOT NULL,
  official_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'failed', 'cancelled')),
  attempts integer NOT NULL DEFAULT 0,
  next_retry_at timestamptz DEFAULT NULL,
  last_error text DEFAULT NULL,
  sent_at timestamptz DEFAULT NULL,
  dedupe_key text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_deadline_reminders_due
  ON public.deadline_reminders (status, remind_at);

ALTER TABLE public.deadline_reminders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Users can manage own deadline reminders" ON public.deadline_reminders;
CREATE POLICY "Users can manage own deadline reminders"
  ON public.deadline_reminders FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.deadline_reminders TO authenticated;
GRANT ALL ON public.deadline_reminders TO service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
