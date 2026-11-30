-- seed-admin-and-catalog.sql
-- Run AFTER setup-database.sql, in the Supabase SQL Editor. Safe to re-run.
-- 1) Grants admin to ilhomov123456@gmail.com (the account must have signed up first).
-- 2) Seeds categories + products only when public.products is empty.

DO $seed$
DECLARE
  v_uid uuid;
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE lower(email) = 'ilhomov123456@gmail.com';
  IF v_uid IS NULL THEN
    RAISE NOTICE 'User ilhomov123456@gmail.com not found: sign up on the site first, then re-run this script.';
  ELSE
    INSERT INTO public.user_roles (user_id, role) VALUES (v_uid, 'admin'::public.app_role)
    ON CONFLICT (user_id, role) DO NOTHING;

    INSERT INTO public.admin_members (user_id, email, role_level, permissions)
    VALUES (v_uid, 'ilhomov123456@gmail.com', 'admin', jsonb_build_object(
      'products', true, 'orders', true, 'customers', true, 'payments', true, 'promotions', true,
      'design', true, 'content', true, 'settings', true, 'staff', false, 'logs', true, 'developer_tools', false))
    ON CONFLICT (user_id) DO NOTHING;
  END IF;
END;
$seed$;

DO $seed$
BEGIN
  IF EXISTS (SELECT 1 FROM public.products) THEN
    RAISE NOTICE 'products table not empty: skipping catalog seed.';
    RETURN;
  END IF;

INSERT INTO public.categories (slug, name_uz, name_ru, sort_order) VALUES
  ('uzuklar', 'Uzuklar', 'Кольца', 1),
  ('brasletlar', 'Brasletlar', 'Браслеты', 2),
  ('sirgalar', 'Sirg''alar', 'Серьги', 3),
  ('komplektlar', 'Komplektlar', 'Комплекты', 4),
  ('zanjirlar', 'Zanjirlar', 'Цепочки', 5),
  ('sovga-qutilari', 'Sovg''a qutilari', 'Подарочные коробки', 6)
  ON CONFLICT (slug) DO NOTHING;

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
END;
$seed$;
