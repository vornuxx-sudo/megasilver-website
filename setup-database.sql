
-- ===== 0000_create_mega_silver_schema.sql =====
-- 1. Roles enum & user_roles table
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own roles"
ON public.user_roles FOR SELECT TO authenticated
USING (user_id = (SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- 2. Categories
CREATE TABLE public.categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name_uz text NOT NULL,
  name_ru text NOT NULL,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.categories TO authenticated;
GRANT ALL ON public.categories TO service_role;

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view categories"
ON public.categories FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert categories"
ON public.categories FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update categories"
ON public.categories FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete categories"
ON public.categories FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 3. Products
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text UNIQUE NOT NULL,
  slug text UNIQUE NOT NULL,
  category_id uuid REFERENCES public.categories(id) ON DELETE SET NULL,
  name_uz text NOT NULL,
  name_ru text NOT NULL,
  description_uz text NOT NULL DEFAULT '',
  description_ru text NOT NULL DEFAULT '',
  price_uzs bigint NOT NULL CHECK (price_uzs >= 0),
  original_price_uzs bigint CHECK (original_price_uzs IS NULL OR original_price_uzs >= 0),
  metal_type text NOT NULL CHECK (metal_type IN ('925_sterling_silver', 'gold_tone_925_silver', 'gold_plated_925_silver')),
  weight_grams numeric(6,2),
  available_sizes text[] NOT NULL DEFAULT '{}',
  stock_quantity int NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  is_available boolean NOT NULL DEFAULT true,
  is_featured boolean NOT NULL DEFAULT false,
  is_bestseller boolean NOT NULL DEFAULT false,
  is_new_arrival boolean NOT NULL DEFAULT false,
  badges text[] NOT NULL DEFAULT '{}',
  hallmark_info text,
  care_instructions_uz text,
  care_instructions_ru text,
  exchange_eligible boolean NOT NULL DEFAULT true,
  popularity_score int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX products_category_id_idx ON public.products (category_id);
CREATE INDEX products_created_at_idx ON public.products (created_at DESC);

GRANT SELECT ON public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.products TO authenticated;
GRANT ALL ON public.products TO service_role;

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view products"
ON public.products FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert products"
ON public.products FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update products"
ON public.products FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete products"
ON public.products FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 4. Product Images
CREATE TABLE public.product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  url text NOT NULL,
  storage_path text,
  alt_uz text,
  alt_ru text,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX product_images_product_id_idx ON public.product_images (product_id, sort_order);

GRANT SELECT ON public.product_images TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_images TO authenticated;
GRANT ALL ON public.product_images TO service_role;

ALTER TABLE public.product_images ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product images"
ON public.product_images FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert product images"
ON public.product_images FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update product images"
ON public.product_images FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete product images"
ON public.product_images FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 5. Product Variants
CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size_label text NOT NULL,
  stock_quantity int NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  sku_suffix text,
  UNIQUE (product_id, size_label)
);

CREATE INDEX product_variants_product_id_idx ON public.product_variants (product_id);

GRANT SELECT ON public.product_variants TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.product_variants TO authenticated;
GRANT ALL ON public.product_variants TO service_role;

ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view product variants"
ON public.product_variants FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admins can insert product variants"
ON public.product_variants FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update product variants"
ON public.product_variants FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete product variants"
ON public.product_variants FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 6. Customers
CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text NOT NULL,
  telegram_username text,
  telegram_user_id bigint,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX customers_phone_idx ON public.customers (phone);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.customers TO authenticated;
GRANT ALL ON public.customers TO service_role;

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view customers"
ON public.customers FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can insert customers"
ON public.customers FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update customers"
ON public.customers FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete customers"
ON public.customers FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 7. Promotions
CREATE TABLE public.promotions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric(12,2) NOT NULL CHECK (discount_value > 0),
  min_order_uzs bigint NOT NULL DEFAULT 0,
  max_uses int,
  used_count int NOT NULL DEFAULT 0,
  expires_at timestamptz,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.promotions TO authenticated;
GRANT ALL ON public.promotions TO service_role;

ALTER TABLE public.promotions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view promotions"
ON public.promotions FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can insert promotions"
ON public.promotions FOR INSERT TO authenticated
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update promotions"
ON public.promotions FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete promotions"
ON public.promotions FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 8. Orders
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  idempotency_key text UNIQUE,
  customer_id uuid REFERENCES public.customers(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  telegram_username text,
  telegram_user_id bigint,
  delivery_region text NOT NULL,
  delivery_method text NOT NULL CHECK (delivery_method IN ('samarkand_courier', 'samarkand_pickup', 'regional_delivery')),
  delivery_address text NOT NULL,
  delivery_fee_uzs bigint NOT NULL DEFAULT 0,
  instructions text,
  payment_method text NOT NULL CHECK (payment_method IN ('naqd', 'click', 'payme')),
  payment_status text NOT NULL DEFAULT 'pending_confirmation',
  promo_code text,
  subtotal_uzs bigint NOT NULL,
  discount_uzs bigint NOT NULL DEFAULT 0,
  total_uzs bigint NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'confirmed', 'processing', 'shipping', 'delivered', 'cancelled')),
  source text NOT NULL DEFAULT 'web' CHECK (source IN ('web', 'telegram_mini_app')),
  telegram_notified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX orders_created_at_idx ON public.orders (created_at DESC);
CREATE INDEX orders_status_idx ON public.orders (status);
CREATE INDEX orders_customer_id_idx ON public.orders (customer_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.orders TO authenticated;
GRANT ALL ON public.orders TO service_role;

ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view orders"
ON public.orders FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update orders"
ON public.orders FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete orders"
ON public.orders FOR DELETE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 9. Order Items
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  product_name_uz text NOT NULL,
  product_name_ru text NOT NULL,
  product_image text,
  selected_size text,
  unit_price_uzs bigint NOT NULL,
  quantity int NOT NULL CHECK (quantity > 0),
  line_total_uzs bigint NOT NULL
);

CREATE INDEX order_items_order_id_idx ON public.order_items (order_id);
CREATE INDEX order_items_product_id_idx ON public.order_items (product_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.order_items TO authenticated;
GRANT ALL ON public.order_items TO service_role;

ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view order items"
ON public.order_items FOR SELECT TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 10. Store Settings
CREATE TABLE public.store_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name text NOT NULL DEFAULT 'Mega Silver | SEREBRO 925',
  phone text NOT NULL DEFAULT '+998 97 612 77 72',
  instagram_handle text NOT NULL DEFAULT '@mega_silver_uz',
  instagram_url text NOT NULL DEFAULT 'https://instagram.com/mega_silver_uz',
  telegram_contact text NOT NULL DEFAULT 'mega_silver_uz',
  city text NOT NULL DEFAULT 'Samarkand, Uzbekistan',
  delivery_fees jsonb NOT NULL DEFAULT '{"samarkand_courier": null, "samarkand_pickup": 0, "regional_delivery": null}'::jsonb,
  delivery_descriptions_uz jsonb NOT NULL DEFAULT '{"samarkand_courier": "Samarqand shahri bo''ylab kuryer orqali yetkazib berish (tarif menejer tomonidan tasdiqlanadi)", "samarkand_pickup": "Samarqand shahridagi do''kondan olib ketish (bepul)", "regional_delivery": "O''zbekiston viloyatlariga pochta/kuryer orqali yetkazib berish (tarif tasdiqlanadi)"}'::jsonb,
  delivery_descriptions_ru jsonb NOT NULL DEFAULT '{"samarkand_courier": "Курьерская доставка по г. Самарканд (стоимость подтверждается менеджером)", "samarkand_pickup": "Самовывоз из бутика в Самарканде (бесплатно)", "regional_delivery": "Доставка по регионам Узбекистана (стоимость уточняется менеджером)"}'::jsonb,
  payment_options jsonb NOT NULL DEFAULT '{"naqd": true, "click": true, "payme": true}'::jsonb,
  default_language text NOT NULL DEFAULT 'uz' CHECK (default_language IN ('uz', 'ru')),
  exchange_policy_uz text NOT NULL DEFAULT 'Eski 925 probali kumush taqinchoqlaringizni yangi kolleksiyamizdagi mahsulotlarga almashtirishingiz mumkin. Og''irlik va baholash Samarqanddagi do''konimizda yoki menejer bilan kelishilgan holda amalga oshiriladi.',
  exchange_policy_ru text NOT NULL DEFAULT 'Вы можете обменять старые украшения из серебра 925 пробы на изделия из нашей новой коллекции. Взвешивание и оценка проводятся в нашем бутике в Самарканде или по согласованию с менеджером.',
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.store_settings TO anon, authenticated;
GRANT UPDATE, INSERT ON public.store_settings TO authenticated;
GRANT ALL ON public.store_settings TO service_role;

ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view store settings"
ON public.store_settings FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Admins can update store settings"
ON public.store_settings FOR UPDATE TO authenticated
USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')))
WITH CHECK ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 11. Storage policies for product-images bucket
CREATE POLICY "Admins can upload product images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can update product images"
ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can delete product images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

CREATE POLICY "Admins can read product images storage"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'product-images' AND (SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- 12. Initial Store Settings row
INSERT INTO public.store_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;

-- 13. Initial Categories
INSERT INTO public.categories (slug, name_uz, name_ru, sort_order) VALUES
  ('uzuklar', 'Uzuklar', 'Кольца', 1),
  ('brasletlar', 'Brasletlar', 'Браслеты', 2),
  ('sirgalar', 'Sirg''alar', 'Серьги', 3),
  ('komplektlar', 'Komplektlar', 'Комплекты', 4),
  ('zanjirlar', 'Zanjirlar', 'Цепочки', 5),
  ('sovga-qutilari', 'Sovg''a qutilari', 'Подарочные коробки', 6);

-- 14. Initial Curated 925 Silver Catalog
WITH cats AS (
  SELECT id, slug FROM public.categories
),
inserted_products AS (
  INSERT INTO public.products (
    sku, slug, category_id, name_uz, name_ru, description_uz, description_ru,
    price_uzs, original_price_uzs, metal_type, weight_grams, available_sizes,
    stock_quantity, is_available, is_featured, is_bestseller, is_new_arrival,
    badges, hallmark_info, care_instructions_uz, care_instructions_ru, exchange_eligible, popularity_score
  ) VALUES
  (
    'MS-RNG-001', 'solitaire-925-uzuk', (SELECT id FROM cats WHERE slug = 'uzuklar'),
    'Solitaire 925 Kumush Uzuk', 'Кольцо Solitaire из серебра 925',
    'Klassik va nafis 925 probali kumush uzuk. Kundalik kiyish va maxsus marosimlar uchun ideal tanlov.',
    'Классическое элегантное кольцо из серебра 925 пробы. Идеально подходит для повседневного образа и особых случаев.',
    480000, 560000, '925_sterling_silver', 3.40, ARRAY['16', '17', '18', '19'],
    12, true, true, true, true,
    ARRAY['925 Serebro', 'Yangi', 'Chegirma'], '925',
    'Atir va kimyoviy vositalardan saqlang. Yumshoq mato bilan artib, alohida qutida saqlang.',
    'Избегайте контакта с парфюмом и бытовой химией. Протирайте мягкой салфеткой и храните в отдельной шкатулке.',
    true, 95
  ),
  (
    'MS-RNG-002', 'aurelia-oltin-rang-uzuk', (SELECT id FROM cats WHERE slug = 'uzuklar'),
    'Aurelia Oltin Rang 925 Uzuk', 'Кольцо Aurelia в золотом оттенке 925',
    'Nozik oltin rangli 925 probali kumush uzuk. Nafis chiziqlar va yengil yaltiroqlik uyg''unligi.',
    'Изящное кольцо из серебра 925 пробы в золотом оттенке. Гармония тонких линий и деликатного сияния.',
    540000, NULL, 'gold_tone_925_silver', 2.90, ARRAY['16', '17', '18'],
    8, true, true, false, true,
    ARRAY['925 Serebro', 'Oltin rang', 'Yangi'], '925',
    'Suv va parfyumeriyadan ehtiyot qiling. Foydalangandan so''ng quruq mato bilan tozalang.',
    'Берегите от влаги и парфюмерии. После носки аккуратно протирайте сухой тканью.',
    true, 82
  ),
  (
    'MS-BRC-001', 'minimal-cuff-925-braslet', (SELECT id FROM cats WHERE slug = 'brasletlar'),
    'Minimal 925 Kumush Braslet', 'Браслет Minimal из серебра 925',
    'Zamonaviy minimalist uslubdagi 925 probali kumush braslet. Qo''lda qulay turadi va har qanday obrazni boyitadi.',
    'Современный минималистичный браслет из серебра 925 пробы. Комфортно сидит на запястье и дополняет любой образ.',
    850000, 950000, '925_sterling_silver', 11.20, ARRAY['17cm', '18cm', '19cm', '20cm'],
    9, true, true, true, false,
    ARRAY['925 Serebro', 'Sotuvda', 'Chegirma'], '925',
    'Sport va hammom vaqtida yechib qo''ying. Maxsus kumush matosi bilan parvarish qiling.',
    'Снимайте во время спорта и водных процедур. Ухаживайте специальной салфеткой для серебра.',
    true, 98
  ),
  (
    'MS-EAR-001', 'sculptural-hoop-925-sirga', (SELECT id FROM cats WHERE slug = 'sirgalar'),
    'Sculptural Hoop 925 Sirg''a', 'Серьги-кольца Sculptural 925',
    'Silliq yuzali zamonaviy halqa sirg''alar. Yengil vazni tufayli kun bo''yi qulay taqiladi.',
    'Современные серьги-кольца с зеркальной полировкой. Легкий вес обеспечивает комфорт в течение всего дня.',
    420000, NULL, '925_sterling_silver', 4.60, ARRAY[]::text[],
    15, true, true, true, true,
    ARRAY['925 Serebro', 'Yangi', 'Sotuvda'], '925',
    'Nam joylarda saqlamang, har foydalanishdan keyin quruq mato bilan arting.',
    'Не храните во влажных помещениях, протирайте сухой салфеткой после каждого использования.',
    true, 89
  ),
  (
    'MS-SET-001', 'samarkand-elegance-komplekt', (SELECT id FROM cats WHERE slug = 'komplektlar'),
    'Samarkand Elegance 925 Komplekt', 'Комплект Samarkand Elegance 925',
    'Marjon, sirg''a va uzukdan iborat hashamatli 925 kumush komplekt. Sovg''a va tantanalar uchun mukammal to''plam.',
    'Роскошный комплект из серебра 925 пробы: колье, серьги и кольцо. Безупречный выбор для подарка и торжества.',
    1650000, 1890000, '925_sterling_silver', 18.50, ARRAY['16', '17', '18', '19'],
    5, true, true, true, false,
    ARRAY['925 Serebro', 'Chegirma', 'Sotuvda'], '925',
    'Har bir buyumni alohida baxmal qutida saqlang.',
    'Храните каждое изделие отдельно в бархатной шкатулке.',
    true, 100
  ),
  (
    'MS-CHN-001', 'milano-snake-925-zanjir', (SELECT id FROM cats WHERE slug = 'zanjirlar'),
    'Milano Snake 925 Kumush Zanjir', 'Цепочка Milano Snake из серебра 925',
    'Silliq to''qilgan 925 probali kumush zanjir. Yolg''iz holda ham, kulon bilan ham nafis ko''rinadi.',
    'Гладкая цепочка плетения снейк из серебра 925 пробы. Элегантно смотрится как самостоятельно, так и с подвеской.',
    690000, NULL, '925_sterling_silver', 8.80, ARRAY['45cm', '50cm', '55cm'],
    10, true, false, true, false,
    ARRAY['925 Serebro', 'Sotuvda'], '925',
    'Bukilib qolmasligi uchun tekis holatda qutida saqlang.',
    'Храните в расправленном виде в шкатулке, избегая заломов.',
    true, 86
  ),
  (
    'MS-BRC-002', 'lumiere-gold-plated-braslet', (SELECT id FROM cats WHERE slug = 'brasletlar'),
    'Lumière Oltin Qoplamali 925 Braslet', 'Браслет Lumière с позолотой 925',
    'Oltin qoplamali 925 probali kumush nozik zanjir braslet. Issiq shampan jilosi bilan ajralib turadi.',
    'Тонкий цепочный браслет из серебра 925 пробы с позолотой. Отличается теплым оттенком шампанского золота.',
    720000, NULL, 'gold_plated_925_silver', 6.10, ARRAY['17cm', '18cm', '19cm', '21cm'],
    6, true, false, false, true,
    ARRAY['925 Serebro', 'Oltin rang', 'Yangi'], '925',
    'Oltin qoplamani asrash uchun suv, atir va krem tegishidan saqlang.',
    'Для сохранения позолоты избегайте контакта с водой, парфюмом и кремами.',
    true, 74
  ),
  (
    'MS-BOX-001', 'obsidian-velvet-sovga-qutisi', (SELECT id FROM cats WHERE slug = 'sovga-qutilari'),
    'Obsidian Velvet Sovg''a Qutisi', 'Подарочная шкатулка Obsidian Velvet',
    'Mega Silver firma dizaynidagi qora baxmal sovg''a qutisi va shampan rangli lenta.',
    'Фирменная черная бархатная подарочная шкатулка Mega Silver с атласной лентой оттенка шампань.',
    120000, NULL, '925_sterling_silver', NULL, ARRAY[]::text[],
    25, true, false, false, false,
    ARRAY['Sotuvda'], NULL,
    'Quruq joyda saqlang.',
    'Хранить в сухом месте.',
    false, 60
  )
  RETURNING id, slug
)
INSERT INTO public.product_images (product_id, url, alt_uz, alt_ru, sort_order)
SELECT id,
  CASE slug
    WHEN 'solitaire-925-uzuk' THEN '/images/catalog/prod-ring-silver.jpg'
    WHEN 'aurelia-oltin-rang-uzuk' THEN '/images/catalog/prod-ring-gold.jpg'
    WHEN 'minimal-cuff-925-braslet' THEN '/images/catalog/prod-bracelet-silver.jpg'
    WHEN 'sculptural-hoop-925-sirga' THEN '/images/catalog/prod-earrings-silver.jpg'
    WHEN 'samarkand-elegance-komplekt' THEN '/images/catalog/prod-set-luxury.jpg'
    WHEN 'milano-snake-925-zanjir' THEN '/images/catalog/prod-chain-silver.jpg'
    WHEN 'lumiere-gold-plated-braslet' THEN '/images/catalog/prod-bracelet-silver.jpg'
    WHEN 'obsidian-velvet-sovga-qutisi' THEN '/images/catalog/prod-giftbox.jpg'
  END,
  slug, slug, 0
FROM inserted_products;


-- ===== 0001_add_cms_and_english_support.sql =====
ALTER TABLE public.store_settings
  ADD COLUMN IF NOT EXISTS site_content jsonb NOT NULL DEFAULT '{}'::jsonb;

ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS name_en text;

ALTER TABLE public.products
  ADD COLUMN IF NOT EXISTS name_en text,
  ADD COLUMN IF NOT EXISTS description_en text;

UPDATE public.categories SET name_en = CASE slug
  WHEN 'uzuklar' THEN 'Rings'
  WHEN 'brasletlar' THEN 'Bracelets'
  WHEN 'sirgalar' THEN 'Earrings'
  WHEN 'komplektlar' THEN 'Sets'
  WHEN 'zanjirlar' THEN 'Chains'
  WHEN 'sovga-qutilari' THEN 'Gift Boxes'
  ELSE name_uz
END WHERE name_en IS NULL;

UPDATE public.products SET name_en = CASE slug
  WHEN 'solitaire-925-uzuk' THEN 'Solitaire 925 Sterling Silver Ring'
  WHEN 'aurelia-oltin-rang-uzuk' THEN 'Aurelia Gold-Tone 925 Silver Ring'
  WHEN 'minimal-cuff-925-braslet' THEN 'Minimal 925 Sterling Silver Bracelet'
  WHEN 'sculptural-hoop-925-sirga' THEN 'Sculptural Hoop 925 Silver Earrings'
  WHEN 'samarkand-elegance-komplekt' THEN 'Samarkand Elegance 925 Silver Set'
  WHEN 'milano-snake-925-zanjir' THEN 'Milano Snake 925 Silver Chain'
  WHEN 'lumiere-gold-plated-braslet' THEN 'Lumière Gold-Plated 925 Bracelet'
  WHEN 'obsidian-velvet-sovga-qutisi' THEN 'Obsidian Velvet Luxury Gift Box'
  ELSE name_uz
END WHERE name_en IS NULL;


-- ===== 0002_restrict_has_role_to_self.sql =====
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    auth.uid() IS NOT NULL
    AND _user_id = auth.uid()
    AND EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role = _role
    )
$$;

REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

-- ===== 0003_owner_control_center_schema.sql =====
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


-- ===== 0004_payment_receipts_rls_and_click_code.sql =====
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


-- ===== 0005_add_store_builder_tables.sql =====
CREATE TABLE IF NOT EXISTS public.store_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title_uz text NOT NULL,
  title_ru text NOT NULL,
  title_en text NOT NULL,
  meta_description text NOT NULL DEFAULT '',
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  draft_sections jsonb,
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.store_pages TO anon, authenticated;
GRANT ALL ON public.store_pages TO service_role;

ALTER TABLE public.store_pages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Published store pages are publicly readable"
  ON public.store_pages
  FOR SELECT
  TO anon, authenticated
  USING (is_published = true);

CREATE TABLE IF NOT EXISTS public.store_media (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  folder text NOT NULL DEFAULT 'general',
  storage_path text NOT NULL UNIQUE,
  url text NOT NULL,
  mime_type text NOT NULL DEFAULT 'image/jpeg',
  size_bytes integer NOT NULL DEFAULT 0,
  alt_text text NOT NULL DEFAULT '',
  uploaded_by_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.store_media TO anon, authenticated;
GRANT ALL ON public.store_media TO service_role;

ALTER TABLE public.store_media ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Store media metadata is publicly readable"
  ON public.store_media
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE TABLE IF NOT EXISTS public.section_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  section_type text NOT NULL,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_by_email text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.section_templates TO service_role;

ALTER TABLE public.section_templates ENABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS store_pages_slug_idx ON public.store_pages (slug);
CREATE INDEX IF NOT EXISTS store_media_folder_idx ON public.store_media (folder);


-- ===== 0006_restrict_store_media_select_to_admins.sql =====
DROP POLICY IF EXISTS "Store media metadata is publicly readable" ON public.store_media;

REVOKE SELECT ON public.store_media FROM anon;

CREATE POLICY "Admins can view store media metadata"
  ON public.store_media
  FOR SELECT
  TO authenticated
  USING ((SELECT public.has_role((SELECT auth.uid()), 'admin')));

-- ===== 0007_enforce_granular_staff_rls_and_self_approval_block.sql =====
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
