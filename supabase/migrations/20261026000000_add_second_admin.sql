-- Add the requested existing Supabase Auth account to the admin role.
-- This is idempotent and does not create or change any login credentials.
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE lower(email) = lower('shivamjagtap2329@gmail.com')
ON CONFLICT (user_id, role) DO NOTHING;
