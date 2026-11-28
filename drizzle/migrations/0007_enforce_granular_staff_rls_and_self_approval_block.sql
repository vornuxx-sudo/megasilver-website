CREATE OR REPLACE FUNCTION public.has_admin_permission(_user_id uuid, _permission text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND _user_id = auth.uid()
    AND public.has_role(auth.uid(), 'admin'::public.app_role)
    AND EXISTS (
      SELECT 1
      FROM public.admin_members am
      WHERE am.user_id = auth.uid()
        AND (
          am.role_level = 'owner'
          OR COALESCE((am.permissions ->> _permission)::boolean, false) = true
        )
    )
$$;

REVOKE EXECUTE ON FUNCTION public.has_admin_permission(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_admin_permission(uuid, text) TO authenticated, service_role;

-- Products: require explicit 'products' permission (or owner)
DROP POLICY IF EXISTS "Admins can insert products" ON public.products;
CREATE POLICY "Admins can insert products"
ON public.products
FOR INSERT
TO authenticated
WITH CHECK ((SELECT public.has_admin_permission((SELECT auth.uid()), 'products')));

DROP POLICY IF EXISTS "Admins can update products" ON public.products;
CREATE POLICY "Admins can update products"
ON public.products
FOR UPDATE
TO authenticated
USING ((SELECT public.has_admin_permission((SELECT auth.uid()), 'products')))
WITH CHECK ((SELECT public.has_admin_permission((SELECT auth.uid()), 'products')));

DROP POLICY IF EXISTS "Admins can delete products" ON public.products;
CREATE POLICY "Admins can delete products"
ON public.products
FOR DELETE
TO authenticated
USING ((SELECT public.has_admin_permission((SELECT auth.uid()), 'products')));

-- Store settings: require explicit 'settings' permission (or owner)
DROP POLICY IF EXISTS "Admins can update store settings" ON public.store_settings;
CREATE POLICY "Admins can update store settings"
ON public.store_settings
FOR UPDATE
TO authenticated
USING ((SELECT public.has_admin_permission((SELECT auth.uid()), 'settings')))
WITH CHECK ((SELECT public.has_admin_permission((SELECT auth.uid()), 'settings')));

-- Promotions: require explicit 'promotions' permission (or owner)
DROP POLICY IF EXISTS "Admins can insert promotions" ON public.promotions;
CREATE POLICY "Admins can insert promotions"
ON public.promotions
FOR INSERT
TO authenticated
WITH CHECK ((SELECT public.has_admin_permission((SELECT auth.uid()), 'promotions')));

DROP POLICY IF EXISTS "Admins can update promotions" ON public.promotions;
CREATE POLICY "Admins can update promotions"
ON public.promotions
FOR UPDATE
TO authenticated
USING ((SELECT public.has_admin_permission((SELECT auth.uid()), 'promotions')))
WITH CHECK ((SELECT public.has_admin_permission((SELECT auth.uid()), 'promotions')));

DROP POLICY IF EXISTS "Admins can delete promotions" ON public.promotions;
CREATE POLICY "Admins can delete promotions"
ON public.promotions
FOR DELETE
TO authenticated
USING ((SELECT public.has_admin_permission((SELECT auth.uid()), 'promotions')));

-- Orders: require 'orders' or 'payments' permission AND prevent self-approval/self-update
DROP POLICY IF EXISTS "Admins can update orders" ON public.orders;
CREATE POLICY "Admins can update orders"
ON public.orders
FOR UPDATE
TO authenticated
USING (
  (
    (SELECT public.has_admin_permission((SELECT auth.uid()), 'orders'))
    OR (SELECT public.has_admin_permission((SELECT auth.uid()), 'payments'))
  )
  AND (user_id IS DISTINCT FROM (SELECT auth.uid()))
)
WITH CHECK (
  (
    (SELECT public.has_admin_permission((SELECT auth.uid()), 'orders'))
    OR (SELECT public.has_admin_permission((SELECT auth.uid()), 'payments'))
  )
  AND (user_id IS DISTINCT FROM (SELECT auth.uid()))
);