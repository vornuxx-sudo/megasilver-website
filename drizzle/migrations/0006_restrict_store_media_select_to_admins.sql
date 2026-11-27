DROP POLICY IF EXISTS "Store media metadata is publicly readable" ON public.store_media;

REVOKE SELECT ON public.store_media FROM anon;

CREATE POLICY "Admins can view store media metadata"
  ON public.store_media
  FOR SELECT
  TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));