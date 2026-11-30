-- 1. Staff / Admin Members with granular permissions (Owner, Admin, Developer)
CREATE TABLE IF NOT EXISTS public.admin_members (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role_level TEXT NOT NULL CHECK (role_level IN ('owner', 'admin', 'developer')),
  permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
  granted_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.admin_members TO authenticated;
GRANT ALL ON public.admin_members TO service_role;

ALTER TABLE public.admin_members ENABLE ROW LEVEL SECURITY;

-- Helper to check if a user is an owner (security definer, self-check or service_role)
CREATE OR REPLACE FUNCTION public.is_owner(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_members
    WHERE user_id = _user_id
      AND role_level = 'owner'
  )
$$;

REVOKE EXECUTE ON FUNCTION public.is_owner(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_owner(UUID) TO authenticated, service_role;

CREATE POLICY "Staff can view own membership and owners view all"
  ON public.admin_members FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.is_owner((SELECT auth.uid()))));

CREATE POLICY "Owners can insert admin members"
  ON public.admin_members FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.is_owner((SELECT auth.uid()))));

CREATE POLICY "Owners can update admin members"
  ON public.admin_members FOR UPDATE TO authenticated
  USING ((SELECT public.is_owner((SELECT auth.uid()))))
  WITH CHECK ((SELECT public.is_owner((SELECT auth.uid()))));

CREATE POLICY "Owners can delete admin members"
  ON public.admin_members FOR DELETE TO authenticated
  USING ((SELECT public.is_owner((SELECT auth.uid()))));

-- 2. Admin Activity Logs (append-only audit trail)
CREATE TABLE IF NOT EXISTS public.admin_activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID NOT NULL,
  actor_email TEXT NOT NULL,
  actor_role TEXT NOT NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS admin_activity_logs_created_idx
  ON public.admin_activity_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS admin_activity_logs_actor_idx
  ON public.admin_activity_logs (actor_id, created_at DESC);

GRANT SELECT, INSERT ON public.admin_activity_logs TO authenticated;
GRANT ALL ON public.admin_activity_logs TO service_role;

ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view activity logs"
  ON public.admin_activity_logs FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins can insert activity logs"
  ON public.admin_activity_logs FOR INSERT TO authenticated
  WITH CHECK (
    actor_id = (SELECT auth.uid())
    AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

-- 3. Site Version History (for Preview / Publish / Restore Previous Version)
CREATE TABLE IF NOT EXISTS public.site_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  version_number INTEGER NOT NULL,
  label TEXT NOT NULL,
  site_content JSONB NOT NULL,
  settings_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb,
  published_by UUID,
  published_by_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS site_versions_created_idx
  ON public.site_versions (created_at DESC);

GRANT SELECT, INSERT ON public.site_versions TO authenticated;
GRANT ALL ON public.site_versions TO service_role;

ALTER TABLE public.site_versions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view site versions"
  ON public.site_versions FOR SELECT TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

CREATE POLICY "Admins can insert site versions"
  ON public.site_versions FOR INSERT TO authenticated
  WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role)));

-- 4. Server-only login rate limits table
CREATE TABLE IF NOT EXISTS public.auth_rate_limits (
  identifier TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT ALL ON public.auth_rate_limits TO service_role;
ALTER TABLE public.auth_rate_limits ENABLE ROW LEVEL SECURITY;

-- 5. Additive columns on store_settings for Draft/Publish, Themes & Payment details
ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS draft_site_content JSONB,
  ADD COLUMN IF NOT EXISTS saved_themes JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS payment_details JSONB NOT NULL DEFAULT '{"card_number":"","card_holder":"","click_link":"","click_transfer_code":"","payme_note":"","currency_display":"so''m"}'::jsonb,
  ADD COLUMN IF NOT EXISTS published_version INTEGER NOT NULL DEFAULT 1;

-- 6. Additive columns on orders for Customer Account link, Payment Receipts & Delivery ETA
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id UUID,
  ADD COLUMN IF NOT EXISTS payment_receipt_path TEXT,
  ADD COLUMN IF NOT EXISTS payment_reviewed_by TEXT,
  ADD COLUMN IF NOT EXISTS payment_reviewed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS payment_rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS estimated_delivery_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS orders_user_id_created_idx
  ON public.orders (user_id, created_at DESC);

-- Merge SELECT policy on orders so customers can read their own orders and admins read all
DROP POLICY IF EXISTS "Admins can view orders" ON public.orders;
CREATE POLICY "Admins and order owners can view orders"
  ON public.orders FOR SELECT TO authenticated
  USING (
    user_id = (SELECT auth.uid())
    OR (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

-- Allow order owners to view their own order items as well
DROP POLICY IF EXISTS "Admins can view order items" ON public.order_items;
CREATE POLICY "Admins and order owners can view order items"
  ON public.order_items FOR SELECT TO authenticated
  USING (
    (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
    OR order_id IN (SELECT id FROM public.orders WHERE user_id = (SELECT auth.uid()))
  );

-- 7. Trigger to automatically grant Owner role ONLY to the two explicitly authorized owner emails
CREATE OR REPLACE FUNCTION public.assign_authorized_owner_on_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT := lower(coalesce(NEW.email, ''));
BEGIN
  IF v_email IN ('ilhomov123456@gmail.com', 'bek19881015772@gmail.com') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.id, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;

    INSERT INTO public.admin_members (user_id, email, role_level, permissions)
    VALUES (
      NEW.id,
      v_email,
      'owner',
      jsonb_build_object(
        'products', true,
        'orders', true,
        'customers', true,
        'payments', true,
        'promotions', true,
        'design', true,
        'content', true,
        'settings', true,
        'staff', true,
        'logs', true,
        'developer_tools', true
      )
    )
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_assign_authorized_owner ON auth.users;
CREATE TRIGGER trg_assign_authorized_owner
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.assign_authorized_owner_on_signup();
