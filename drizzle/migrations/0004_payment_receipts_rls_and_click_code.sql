-- Only admins can directly read or delete files in the private payment-receipts bucket
CREATE POLICY "Admins can view payment receipts"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'payment-receipts'
    AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

CREATE POLICY "Admins can delete payment receipts"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'payment-receipts'
    AND (SELECT public.has_role((SELECT auth.uid()), 'admin'::public.app_role))
  );

-- Backfill default Click transfer code (Aloqa Bank **1546) in store_settings.payment_details
UPDATE public.store_settings
SET payment_details = COALESCE(payment_details, '{}'::jsonb) || jsonb_build_object(
  'click_transfer_code', '50510053331244194954',
  'click_link', 'https://my.click.uz/',
  'card_label', 'Aloqa Bank **1546',
  'currency_display', 'so''m'
)
WHERE id = 1;
