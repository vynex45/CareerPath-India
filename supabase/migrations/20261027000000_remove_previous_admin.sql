-- Revoke the previous account's admin role, retaining its regular account.
DELETE FROM public.user_roles AS roles
USING auth.users AS users
WHERE roles.user_id = users.id
  AND roles.role = 'admin'::public.app_role
  AND lower(users.email) = lower('ytshivam5818@gmail.com');
