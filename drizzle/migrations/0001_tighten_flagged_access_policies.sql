DROP POLICY IF EXISTS "staff read perms" ON public.role_permissions;
CREATE POLICY "staff read perms" ON public.role_permissions
  FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "finance update shipments" ON public.shipments;
CREATE POLICY "finance update shipments" ON public.shipments
  FOR UPDATE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['finance']::public.app_role[]))
  WITH CHECK (public.has_any_role(auth.uid(), ARRAY['finance']::public.app_role[]));

DROP POLICY IF EXISTS "admin profile update" ON public.profiles;
CREATE POLICY "admin profile update" ON public.profiles
  FOR UPDATE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY[]::public.app_role[]))
  WITH CHECK (public.has_any_role(auth.uid(), ARRAY[]::public.app_role[]));

DROP POLICY IF EXISTS "company read" ON public.company_settings;
CREATE POLICY "company staff read" ON public.company_settings
  FOR SELECT TO authenticated
  USING (public.is_staff(auth.uid()));

DROP POLICY IF EXISTS "company write" ON public.company_settings;
CREATE POLICY "company write" ON public.company_settings
  FOR UPDATE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY[]::public.app_role[]))
  WITH CHECK (public.has_any_role(auth.uid(), ARRAY[]::public.app_role[]));

REVOKE SELECT ON public.company_settings FROM anon;

CREATE OR REPLACE VIEW public.public_company_settings
  WITH (security_barrier = true)
AS
SELECT company_name, tagline, email, phone
FROM public.company_settings
WHERE id = 1;

GRANT SELECT ON public.public_company_settings TO anon, authenticated;